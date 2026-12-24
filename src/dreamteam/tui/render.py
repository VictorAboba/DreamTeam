"""Pure renderers of the terminal UI (docs/TUI.md §3).

Inputs are dicts as returned by the hub API plus a RenderContext; outputs are rich renderables (printed
above the input box through `to_ansi`) or, for the bottom area, prompt_toolkit formatted text. Nothing
here does I/O, and no event payload, however malformed, makes a renderer raise. `ToolPairs` is the one
stateful helper: it keeps tool results under their calls in a printed feed. The pure text helpers (clean,
first_name, fmt_cost, tool_call_text, _who...) and RenderContext's base live in dreamteam/eventtext.py, whose
one-line event texts the HTTP API sends (docs/SPEC.md §21.6)."""

from __future__ import annotations

import json
import logging
import re
import time
import unicodedata
from dataclasses import dataclass
from io import StringIO
from typing import Any, Callable, Iterable

from prompt_toolkit.utils import get_cwidth
from rich import box
from rich.console import Console, Group, RenderableType
from rich.markdown import Heading, Markdown
from rich.measure import Measurement
from rich.padding import Padding
from rich.panel import Panel
from rich.segment import Segment
from rich.syntax import Syntax
from rich.table import Table
from rich.text import Text

from .. import prompts, roles
from ..eventtext import (_ANSI, _TASK_SYMBOL, TOOL_CALL_CHARS, TextContext, _clock, _comment_head, _committed_text,
                         _crew_size, _d, _deps_reason, _deps_word, _echo_target, _first_line, _float, _int,
                         _job_result, _list, _names, _post_author, _post_symbol, _post_updated_text, _reason, _recipients_text,
                         _review_text, _session_run, _status_label, _subscription_text, _via_text, _vote_text,
                         _wake_summary, _who, clean, first_name, fmt_cost, fmt_elapsed, tool_call_text)
from ..models import API_VIA, USER
from . import theme

log = logging.getLogger(__name__)

VERBOSITY = ("quiet", "normal", "verbose")
SPINNER_FRAMES = theme.SPINNER_FRAMES_UNICODE  # ping-pong like Claude Code
SPINNER_FRAMES_ASCII = theme.SPINNER_FRAMES_ASCII

# every bus event type the server emits (SPEC §9), plus launcher and client pseudo events
EVENT_TYPES = (
    "task.created", "task.updated", "task.comment", "message.sent", "notification", "goal.set",
    "goal.completed", "goal.reopened", "agent.hired", "agent.retired", "agent.status", "agent.activity",
    "agent.compacted", "agent.usage", "file.changed", "file.locked", "file.unlocked", "trigger.created",
    "trigger.fired", "trigger.deleted", "mcp.created", "mcp.status", "swarm.paused", "swarm.resumed",
    "swarm.wrap_up", "swarm.limits", "trace.started", "trace.span", "trace.finished", "job.started", "job.ended",
    "job.silent", "skill.attached", "skill.detached", "skill.proposed", "skill.library", "skill.deps",
    "session.started", "session.stopped", "sessions.changed", "post.created", "post.updated", "post.comment",
    "post.vote", "subscription.changed", "files.committed", "_connection",
)
ACTIVITY_KINDS = ("wake", "thinking", "text", "tool_call", "tool_result", "error", "nudge", "compacted")

HOUSEKEEPING_TOOLS = frozenset({"wait", "wait_for_events"})   # their calls and results show only in verbose
# Tools whose effect has its own line (the message, the task, the goal panel, the team change): in normal
# verbosity their successful calls would only repeat it ("⏺ Анна → вам …" + "send_message(…) ⎿ Sent message #2").
ECHOED_TOOLS = frozenset({"send_message", "task_claim", "task_create", "task_complete", "task_comment",
                          "goal_complete", "hire_agent", "retire_agent", "post_create", "post_update", "comment"})
# a thread session's tools whose effect shows in verbose only (docs/SPEC.md §22.8): their calls and results too
VERBOSE_TOOLS = frozenset({"subscribe", "unsubscribe", "vote"})
TOOL_HOLD = 1.0           # ToolPairs: a call waits this long for its result before it is printed alone
RESULT_LINES = 20         # tool result lines in verbose
THINKING_LINES = 12
MAX_FILE_LINES = 2000     # /cat: longer files are cut (the hub caps the size too)


@dataclass(kw_only=True)
class RenderContext(TextContext):
    """eventtext.TextContext (the language, the symbols, the viewer: what the shared helpers read) plus the
    verbosity and the terminal's width. Keyword arguments only, as its base."""
    lang: str = "ru"
    verbosity: str = "normal"
    width: int = 100
    unicode: bool = True          # False -> ASCII symbols (symbols.SYMBOLS_ASCII)
    me: str = "user"
    # the type of the last post.created / post.comment / post.updated event rendered: the user's f_mention right
    # after a post.updated (a mention the edit added; the edit has no highlighted line) is printed (_ev_notification)
    last_post_event: str = ""

    @property
    def quiet(self) -> bool:
        return self.verbosity == "quiet"

    @property
    def verbose(self) -> bool:
        return self.verbosity == "verbose"


# ---- small helpers (clean, first_name, fmt_cost, _who... come from eventtext) --------------------
def _clip_lines(ctx: RenderContext, value: Any, max_lines: int) -> tuple[str, int]:
    """The first `max_lines` non-trailing lines of `value` and how many lines were left out."""
    lines = clean(value).strip("\n").splitlines()
    while lines and not lines[-1].strip():
        lines.pop()
    if max_lines <= 0 or len(lines) <= max_lines:
        return "\n".join(lines), 0
    return "\n".join(lines[:max_lines]), len(lines) - max_lines


def fmt_tokens(n: Any) -> str:
    """Token counts the way Claude Code prints them: 310, 4.2k, 123k, 1.3M."""
    n = max(0, _int(n))
    if n < 1000:
        return str(n)
    k = n / 1000
    if k < 99.95:
        return f"{k:.1f}k"
    if k < 999.5:
        return f"{k:.0f}k"
    return f"{n / 1_000_000:.1f}M"


def fmt_ms(ms: Any) -> str:
    ms = max(0, _int(ms))
    if ms < 1000:
        return f"{ms}ms"
    if ms < 60_000:
        return f"{ms / 1000:.1f}s"
    return fmt_elapsed(ms / 1000)


def _ago(ctx: RenderContext, ts: Any) -> str:
    value = _float(ts)
    if value <= 0:
        return "-"
    delta = max(0, int(time.time() - value))
    if delta < 60:
        return ctx.t("just_now")
    if delta < 3600:
        return ctx.t("min_ago", n=delta // 60)
    if delta < 86400:
        return ctx.t("h_ago", n=delta // 3600)
    return ctx.t("d_ago", n=delta // 86400)


# ---- ASCII fallback -------------------------------------------------------------------------------
def _ascii_char(ch: str) -> str | None:
    code = ord(ch)
    if 0x2500 <= code <= 0x257F:  # box drawing
        name = unicodedata.name(ch, "")
        if "HORIZONTAL" in name and "VERTICAL" not in name:
            return "-"
        if "VERTICAL" in name and "HORIZONTAL" not in name:
            return "|"
        return "+"
    if 0x2580 <= code <= 0x259F:  # block elements (markdown quotes)
        return "|"
    return None


_ASCII_MAP: dict[int, str] = {ord(k): v for k, v in {
    "—": "-", "–": "-", "−": "-", "…": ".", "→": ">", "←": "<", "↑": "^", "↓": "v", "↳": ">", "↻": "~",
    "·": "-", "•": "*", "«": '"', "»": '"', "“": '"', "”": '"', "„": '"', "‘": "'", "’": "'", "✓": "v",
    "×": "x", "❱": ">", "≥": ">", "≤": "<", "≈": "~", "‼": "!", "№": "N", "\u00a0": " ",
}.items()}
_ASCII_MAP.update({c: r for c in range(0x2500, 0x25A0) if (r := _ascii_char(chr(c))) is not None})


class AsciiSafe:
    """Renders its child and maps typography and box drawing to ASCII look-alikes, one cell for one
    cell, so widths do not change. Used for every renderable when RenderContext.unicode is False."""

    def __init__(self, renderable: RenderableType):
        self.renderable = renderable

    def __rich_console__(self, console: Console, options: Any) -> Iterable[Segment]:
        for seg in console.render(self.renderable, options):
            if seg.control or seg.text.isascii():
                yield seg
            else:
                yield Segment(seg.text.translate(_ASCII_MAP), seg.style, seg.control)

    def __rich_measure__(self, console: Console, options: Any) -> Measurement:
        return Measurement.get(console, options, self.renderable)


def _out(ctx: RenderContext, renderable: RenderableType | None) -> RenderableType | None:
    if renderable is None or ctx.unicode or isinstance(renderable, AsciiSafe):
        return renderable
    return AsciiSafe(renderable)


def _box(ctx: RenderContext) -> box.Box:
    return box.ROUNDED if ctx.unicode else box.ASCII


# ---- layout primitives ----------------------------------------------------------------------------
def _hang(prefix: Text, body: RenderableType) -> Table:
    """`prefix` followed by `body`; wrapped lines of the body stay indented under its first character."""
    grid = Table.grid(padding=0)
    grid.add_column(no_wrap=True)
    grid.add_column()
    grid.add_row(prefix, body)
    return grid


def _line(ctx: RenderContext, symbol: str, symbol_style: str, body: Text) -> Table:
    return _hang(Text(symbol + " ", style=symbol_style), body)


def _bullet(ctx: RenderContext, who: Any, *parts: Text | str, symbol: str | None = None,
            color: str | None = None) -> Table:
    """`⏺ Name · action`: the bullet in the member's colour, the name bold."""
    color = color or theme.agent_style(clean(who) if who else None)
    body = Text()
    body.append(_who(ctx, who), style=f"bold {color}")  # a base style of the Text would cover the parts too
    for part in parts:
        body.append(part)
    return _line(ctx, symbol or ctx.sym["bullet"], color, body)


def _cont_prefix(ctx: RenderContext) -> Text:
    mark = ctx.sym["cont"]  # "  ⎿  " / "  |_ ": five cells either way
    return Text(f"  {mark}" + " " * max(1, 3 - len(mark)), style="dim")


def _cont(ctx: RenderContext, body: RenderableType) -> Table:
    """`  ⎿  body` (the hook dim)."""
    return _hang(_cont_prefix(ctx), body)


def _more(ctx: RenderContext, rest: int) -> Text:
    return Text(ctx.tn("n_more_lines", rest, ell=ctx.sym["ellipsis"]), style="dim")


def _clipped_text(ctx: RenderContext, value: Any, max_lines: int, style: str = "") -> RenderableType:
    text, rest = _clip_lines(ctx, value, max_lines)
    body = Text(text, style=style)
    return Group(body, _more(ctx, rest)) if rest else body


def _one(ctx: RenderContext, value: Any, style: str = "", limit: int = 400) -> Text:
    """A single line that is cut with an ellipsis at the available width."""
    return Text(ctx.short(value, limit), style=style, no_wrap=True, overflow="ellipsis")


class _Heading(Heading):
    LEVEL_ALIGN = dict.fromkeys(("h1", "h2", "h3", "h4", "h5", "h6"), "left")  # a chat, not a document


class _Markdown(Markdown):
    elements = {**Markdown.elements, "heading_open": _Heading}


def _markdown(ctx: RenderContext, value: Any, style: str = "none") -> RenderableType:
    text = clean(value).strip()
    if not text:
        return Text(ctx.t("empty"), style="dim")
    try:
        return _Markdown(text, code_theme=theme.CODE_THEME, hyperlinks=False, style=style)
    except Exception:  # never fail on odd markdown
        return Text(text)


def _sep(ctx: RenderContext) -> Text:
    return Text(f" {ctx.sym['dot']} ", style="dim")


def _join(ctx: RenderContext, parts: Iterable[Text | str | None], style: str = "") -> Text:
    out = Text(style=style)
    first = True
    for part in parts:
        if part is None or part == "":
            continue
        if not first:
            out.append_text(_sep(ctx))
        out.append(part)
        first = False
    return out


# ---- welcome & tips -------------------------------------------------------------------------------
def _logo() -> Text:
    """The star of theme.LOGO: a bright centre, dimmer rays, and the dots still flying in grey."""
    styles = (theme.ACCENT, f"dim {theme.ACCENT}", theme.LOGO_STRAY)
    out = Text(no_wrap=True)
    for i, layers in enumerate(theme.LOGO):
        if i:
            out.append("\n")
        for cell in zip(*layers):
            char, style = next(((c, s) for c, s in zip(cell, styles) if c != " "), (" ", ""))
            out.append(char, style=style)
    return out


def welcome(ctx: RenderContext, *, version: str, home: str, web_url: str | None,
            session: dict | None) -> RenderableType:
    logo = ctx.unicode and ctx.width >= theme.LOGO_MIN_WIDTH
    title = Text("" if logo else f"{ctx.sym['spark']} ", style=theme.ACCENT)
    title.append(ctx.t("welcome"), style=f"bold {theme.ACCENT}")
    if version:
        title.append(f"  v{clean(version)}", style="dim")
    rows: list[RenderableType] = [title, Text(""), Text(ctx.t("welcome_hint"), style="dim"), Text("")]
    rows.append(Text(f"home: {clean(home)}", style="dim"))
    rows.append(Text(f"web:  {clean(web_url) if web_url else ctx.t('off')}", style="dim"))
    sess = _d(session)
    if sess:
        line = Text(f"{ctx.t('w_session')}: ", style="dim")
        line.append(clean(sess.get("title") or sess.get("id") or "?"), style="bold")
        if sess.get("id") and sess.get("title") and sess.get("id") != sess.get("title"):
            line.append(f" ({clean(sess.get('id'))})", style="dim")
        if sess.get("status"):
            line.append_text(_sep(ctx))
            line.append(_session_status(ctx, sess)[0], style="dim")
        rows.append(line)
    body: RenderableType = Group(*rows)
    if logo:
        body = Table.grid(padding=(0, 2, 0, 0))
        body.add_column(no_wrap=True)
        body.add_column()
        body.add_row(_logo(), Group(*rows))
    return _out(ctx, Panel(body, box=_box(ctx), border_style=theme.ACCENT, padding=(0, 1), expand=False))


def tips(ctx: RenderContext, has_sessions: bool) -> RenderableType:
    items = ["tip_goal", "tip_address", "tip_board", "tip_resume" if has_sessions else "tip_bash"]
    grid = Table.grid(padding=(0, 1))
    grid.add_column(no_wrap=True, style="dim")
    grid.add_column()
    for i, key in enumerate(items, 1):
        grid.add_row(f"{i}.", Text(ctx.t(key)))
    return _out(ctx, Padding(Group(Text(ctx.t("tips_title"), style="dim"), grid), (0, 0, 0, 1)))


# ---- messages -------------------------------------------------------------------------------------
def user_echo(ctx: RenderContext, text: str, to: str | None) -> RenderableType:
    """`> text` on a grey chip (the "you said" echo), then `→ addressee` dim."""
    lines = clean(text).strip("\n").splitlines() or [""]
    body = Text()
    prompt = ctx.sym["prompt"]
    for i, line in enumerate(lines):
        if i:
            body.append("\n")
        body.append(f"{prompt if i == 0 else ' ' * len(prompt)} {line} ", style=theme.USER_ECHO)
    if to:
        target = ctx.t("everyone") if to == "all" else clean(to)
        body.append(f"  {ctx.sym['arrow']} {target}", style="dim")
    return _out(ctx, body)


def _mail_line(ctx: RenderContext, sender: Any, recipients: list[str], text: Any, full: bool) -> RenderableType:
    """`✉ Анна → Борис: text` (dim): one line in normal, the whole text when `full`."""
    head = f"{_who(ctx, sender, short=True)} {ctx.sym['arrow']} {_recipients_text(ctx, recipients, True)}: "
    if not full:
        return _line(ctx, ctx.sym["mail"], "dim", _one(ctx, head + " ".join(clean(text).split()), "dim"))
    body, rest = _clip_lines(ctx, text, 40)
    out = Text(head + body, style="dim")
    if rest:
        out.append("\n").append_text(_more(ctx, rest))
    return _line(ctx, ctx.sym["mail"], "dim", out)


def agent_message(ctx: RenderContext, msg: dict) -> RenderableType:
    """`⏺ Анна Смирнова → вам` and the body as markdown (msg from /api/messages or message.sent)."""
    msg = _d(msg)
    sender = msg.get("sender")
    recipients = _names(msg.get("recipients"))
    if sender == ctx.me:
        return user_echo(ctx, msg.get("text") or "", _echo_target(ctx, recipients))
    if recipients and ctx.me not in recipients:
        return _out(ctx, _mail_line(ctx, sender, recipients, msg.get("text"), full=True))
    others = [r for r in recipients if r != ctx.me]
    tail = Text(f" {ctx.sym['arrow']} {ctx.t('to_you')}", style="dim")
    if others:
        tail.append(", " + _recipients_text(ctx, others), style="dim")
    if ctx.verbose and msg.get("ts"):
        tail.append_text(_sep(ctx)).append(_clock(msg.get("ts")), style="dim")
    head = _bullet(ctx, sender if sender else None, tail)
    return _out(ctx, Group(head, Padding(_markdown(ctx, msg.get("text")), (0, 0, 0, 2))))


# ---- goal -----------------------------------------------------------------------------------------
def goal_panel(ctx: RenderContext, goal: dict | None, *, vote: dict | None = None,
               rule: Any = None) -> RenderableType:
    """The goal (title, description; once done the summary). A thread session's goal adds how it was decided (its
    `decision`, docs/SPEC.md §22.4), and `/goal` passes #1's vote line (`vote`: the snapshot's goal_vote, which
    names the rule) or, before #1 exists, the session's `rule`. A board session's panel has none of them."""
    goal = _d(goal)
    if not goal:
        return _out(ctx, Panel(Text(ctx.t("no_goal"), style="dim"), title=ctx.t("goal"), title_align="left",
                               box=_box(ctx), border_style="dim", padding=(0, 1)))
    done = goal.get("status") == "done"
    rows: list[RenderableType] = [Text(clean(goal.get("title")) or "—", style="bold")]
    if goal.get("description"):
        rows += [Text(""), _markdown(ctx, goal.get("description"), style="dim")]
    extra: list[RenderableType] = []
    decision = _d(goal.get("decision"))
    if done and decision:
        line = goal_decision_line(ctx, decision)
        # the summary generated from a vote (forum.decision_summary) already opens with this line: not twice
        if not " ".join(clean(goal.get("summary")).split()).startswith(" ".join(line.split())):
            extra.append(Text(line, style=theme.OK))
    if _d(vote):
        extra.append(Text(goal_vote_text(ctx, vote), style="dim"))
    elif rule in ("democracy", "veto"):
        extra.append(Text(ctx.t("goal_rule_line", rule=_status_label(ctx, "ev_rule_", rule)), style="dim"))
    if done and goal.get("summary"):
        rows += [Text(""), _markdown(ctx, goal.get("summary"))]
    if extra:
        rows += [Text(""), *extra]
    if done:
        title = Text(f"{ctx.sym['check']} {ctx.t('goal_done')}", style=f"bold {theme.OK}")
        border = theme.OK
    else:
        title = Text(ctx.t("goal") + (f" ({ctx.t('goal_pending')})" if goal.get("status") == "pending" else ""),
                     style=f"bold {theme.ACCENT}")
        border = theme.ACCENT
    return _out(ctx, Panel(Group(*rows), title=title, title_align="left", box=_box(ctx), border_style=border,
                           padding=(0, 1)))


def goal_decision_line(ctx: RenderContext, decision: Any) -> str:
    """How a thread session's goal was decided: «Цель достигнута голосованием (демократия): за 3 из 4 — Анна,
    Борис» (wrap-up mode said), or «Цель завершена решением пользователя»."""
    decision = _d(decision)
    if decision.get("rule") == "user":
        return ctx.t("goal_by_user_line")
    rule = decision.get("rule") if decision.get("rule") in ("democracy", "veto") else "democracy"
    names = [clean(n) for n in _list(decision.get("for")) if n]
    line = ctx.t("goal_by_vote_line", rule=_status_label(ctx, "ev_rule_", rule), n=len(names),
                 counted=_int(decision.get("counted")))
    if names:
        line += f" {ctx.sym['dash']} {', '.join(names)}"
    return line + (" " + ctx.t("goal_by_vote_wrap_up") if decision.get("wrap_up") is True else "")


def goal_vote_text(ctx: RenderContext, tally: Any) -> str:
    """#1's vote line of a goal_tally (the snapshot's goal_vote, docs/SPEC.md §22.2) as the members read it:
    «Голосование по цели (#1, демократия): за 2 из 3, против 0; нужно 2.» (prompts' goal_vote_line)."""
    tally = _d(tally)
    rule = tally.get("rule") if tally.get("rule") in ("democracy", "veto") else "democracy"
    key = "goal_vote_line_veto" if rule == "veto" else "goal_vote_line"
    return prompts.t(ctx.lang, key, rule=prompts.t(ctx.lang, "rule_" + rule), counted=_int(tally.get("counted")),
                     against=len(_list(tally.get("against"))), needed=_int(tally.get("needed")),
                     **{"for": len(_list(tally.get("for")))})


def goal_vote_line(ctx: RenderContext, tally: Any, *, cont: bool = False) -> RenderableType | None:
    """The vote line as a line of its own (on attach), or under the vote it follows (`cont`: `  ⎿  …`); None
    without a tally (a board session, or no #1 yet)."""
    if not _d(tally):
        return None
    text = Text(goal_vote_text(ctx, tally), style="dim")
    return _out(ctx, _cont(ctx, text) if cont else _line(ctx, ctx.sym["pin"], "dim", text))


# ---- the thread's feed and posts (docs/SPEC.md §22.8 "TUI") -------------------------------------------------
def post_counts(ctx: RenderContext, post: Any) -> str:
    """`нравится 4 · комментариев 2`: what a `#` suggestion says of a post."""
    post = _d(post)
    return (f"{ctx.t('pv_likes', n=_int(post.get('likes')))} {ctx.sym['dot']} "
            f"{ctx.t('pv_comments', n=_int(post.get('comments')))}")


def _vote_word(ctx: RenderContext, value: Any) -> str:
    return ctx.t("pv_my_like") if value == "like" else ctx.t("pv_my_dislike") if value == "dislike" else ""


def _post_line(ctx: RenderContext, post: dict) -> Table:
    """`📎 #3 Title — Anna · нравится 4 · не нравится 1 · комментариев 2 · ваш голос: нравится`."""
    author = post.get("author")
    body = Text(f"#{clean(post.get('id')) or '?'} ", style="bold")
    body.append(ctx.short(post.get("title"), 160) or ctx.sym["dash"])
    if author:
        body.append(f" {ctx.sym['dash']} {_who(ctx, author, short=True)}", style=theme.agent_style(clean(author)))
    counts = [ctx.t("pv_likes", n=_int(post.get("likes")))]
    if _int(post.get("dislikes")):
        counts.append(ctx.t("pv_dislikes", n=_int(post.get("dislikes"))))
    counts += [ctx.t("pv_comments", n=_int(post.get("comments"))), _vote_word(ctx, post.get("my_vote"))]
    body.append_text(_sep(ctx))
    body.append_text(_join(ctx, counts, style="dim"))
    return _line(ctx, _post_symbol(ctx, post.get("id")), "", body)


def feed_rows(ctx: RenderContext, posts: Any, limit: int | None = None) -> RenderableType:
    """The snapshot's `posts` (the feed's order: #1, #2, then by activity), one line each; with `limit`, the first
    rows and «… еще N: /feed» (on attach, in place of the board summary)."""
    items = [_d(p) for p in _list(posts) if isinstance(p, dict)]
    if not items:
        return info(ctx, ctx.t("feed_empty"))
    shown = items[:limit] if limit else items
    rows: list[RenderableType] = [_post_line(ctx, p) for p in shown]
    if len(items) > len(shown):
        rows.append(Text("  " + ctx.t("feed_more", n=len(items) - len(shown)), style="dim"))
    return _out(ctx, Group(*rows))


def feed_text(ctx: RenderContext, text: Any) -> RenderableType:
    """`/feed`: the hub's `feed` tool text (with `by` and `query`): its first line bold after the post symbol, the
    posts under it."""
    lines = clean(text).rstrip().split("\n")
    head = Text(f"{ctx.sym['post']} ", style=theme.ACCENT)
    head.append(lines[0], style="bold")
    rest = "\n".join(lines[1:])
    if not rest.strip():
        return _out(ctx, head)
    return _out(ctx, Group(head, Padding(Text(rest), (0, 0, 0, 2))))


POST_DEPTH = 6   # /post N: replies deeper than this are indented no further


def post_view(ctx: RenderContext, data: Any) -> RenderableType:
    """`/post N` from GET /api/posts/{id} (docs/SPEC.md §22.8): the post (author, time, likes, dislikes, the user's
    vote), its text as markdown, who voted (for #1 the vote line, the counted voters and the votes shown but not
    counted), then the comments as a tree (replies under their comment, `cM` ids, votes) and the reply hint."""
    data = _d(data)
    post = _d(data.get("post"))
    if not post:
        return error(ctx, clean(data.get("error")) or ctx.t("pv_not_found"))
    s = ctx.sym
    pid = clean(post.get("id")) or "?"
    head = Text(f"#{pid} ", style="bold")
    head.append(clean(post.get("title")) or s["dash"], style="bold")
    rows: list[RenderableType] = [_line(ctx, _post_symbol(ctx, pid), theme.ACCENT, head)]
    author = post.get("author")
    meta = [Text(_who(ctx, author) if author else ctx.t("pv_system"), style=theme.agent_style(clean(author))),
            _clock(post.get("created_at"), True),
            ctx.t("pv_edited", time=_clock(post.get("edited_at"), True)) if post.get("edited_at") else "",
            ctx.t("pv_likes", n=_int(post.get("likes"))), ctx.t("pv_dislikes", n=_int(post.get("dislikes"))),
            _vote_word(ctx, post.get("my_vote"))]
    rows.append(Padding(_join(ctx, meta, style="dim"), (0, 0, 0, 2)))
    if clean(post.get("text")).strip():
        rows += [Text(""), Padding(_markdown(ctx, post.get("text")), (0, 0, 0, 2))]
    votes = [_d(v) for v in _list(data.get("votes")) if isinstance(v, dict) and v.get("voter")]
    tally = _d(data.get("goal_vote"))
    lines: list[Text] = []
    if tally:
        lines.append(Text(goal_vote_text(ctx, tally)))
        names = {key: ", ".join(clean(n) for n in _list(tally.get(key)) if n) or s["dash"]
                 for key in ("for", "against")}
        lines.append(Text(ctx.t("pv_for_against", **names), style="dim"))
        others = [f"{_who(ctx, v['voter'])} ({ctx.t('pv_' + clean(v.get('value')))})"
                  for v in votes if not v.get("counted") and v.get("value") in ("like", "dislike")]
        if others:
            lines.append(Text(ctx.t("pv_not_counted", names=", ".join(others)), style="dim"))
    else:
        for value, key in (("like", "pv_liked_by"), ("dislike", "pv_disliked_by")):
            names = [_who(ctx, v["voter"]) for v in votes if v.get("value") == value]
            if names:
                lines.append(Text(ctx.t(key, names=", ".join(names)), style="dim"))
    if lines:
        rows += [Text(""), *(Padding(line, (0, 0, 0, 2)) for line in lines)]
    comments = [_d(c) for c in _list(data.get("comments")) if isinstance(c, dict) and c.get("id") is not None]
    rows += [Text(""), Text(ctx.t("pv_comments_title", n=max(_int(post.get("comments")), len(comments))),
                            style="bold")]
    if not comments:
        rows.append(Padding(Text(ctx.t("pv_no_comments"), style="dim"), (0, 0, 0, 2)))
    rows += _comment_tree(ctx, comments)
    rows += [Text(""), Text(ctx.t("pv_hint", id=pid), style="dim")]
    return _out(ctx, Group(*rows))


def _comment_tree(ctx: RenderContext, comments: list[dict]) -> list[RenderableType]:
    """The comments as a tree: a reply under the comment it answers (two cells deeper per level); a reply to a
    comment not shown (since_id) at the top with its `↳ cM`."""
    s = ctx.sym
    shown = {_key(c.get("id")) for c in comments}
    children: dict[Any, list[dict]] = {}
    roots: list[dict] = []
    for c in comments:
        parent = _key(c.get("reply_to"))
        if parent is not None and parent in shown and parent != _key(c.get("id")):
            children.setdefault(parent, []).append(c)
        else:
            roots.append(c)
    rows: list[RenderableType] = []

    def add(c: dict, depth: int, seen: set) -> None:
        key = _key(c.get("id"))
        if key in seen:   # a loop of replies in a malformed answer
            return
        seen.add(key)
        author = c.get("author")
        head = Text(f"c{clean(c.get('id'))} ", style="bold")
        head.append(_who(ctx, author) if author else ctx.t("pv_system"), style=theme.agent_style(clean(author)))
        tail = [_clock(c.get("ts")), f"{s['up']}{_int(c.get('likes'))} {s['down']}{_int(c.get('dislikes'))}",
                _vote_word(ctx, c.get("my_vote"))]
        if c.get("reply_to") and depth == 0:
            tail.append(f"{s['reply']} c{clean(c.get('reply_to'))}")
        head.append_text(_sep(ctx))
        head.append_text(_join(ctx, tail, style="dim"))
        indent = 2 + 2 * min(depth, POST_DEPTH)
        rows.append(Padding(_line(ctx, s["chat"], "", head), (0, 0, 0, indent)))
        rows.append(Padding(_markdown(ctx, c.get("text")), (0, 0, 0, indent + 3)))
        for child in children.get(key, []):
            add(child, depth + 1, seen)

    seen: set = set()
    for c in roots:
        add(c, 0, seen)
    return rows


# ---- tasks ----------------------------------------------------------------------------------------
def _task_symbol(ctx: RenderContext, status: Any) -> tuple[str, str]:
    key = _TASK_SYMBOL.get(status if isinstance(status, str) else "", "todo")
    style = {"doing": theme.ACCENT, "review": theme.WARN, "done": theme.OK, "failed": theme.ERROR}.get(key, "")
    if status in ("waiting", "cancelled"):
        style = "dim"
    return ctx.sym[key], style


def _task_head(ctx: RenderContext, task: dict, status: Any = None) -> Text:
    status = status or task.get("status")
    body = Text()
    body.append(f"#{clean(task.get('id')) or '?'} ", style="bold" if status != "cancelled" else "dim")
    body.append(clean(task.get("title")) or "—", style="dim strike" if status == "cancelled" else "")
    return body


def _task_line(ctx: RenderContext, task: dict, body: Text, status: Any = None) -> Table:
    symbol, style = _task_symbol(ctx, status or task.get("status"))
    return _line(ctx, symbol, style, body)


def _ev_task_created(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if ctx.quiet:
        return None
    task = _d(d.get("task"))
    body = _task_head(ctx, task, "todo")
    assignee = task.get("assignee")
    if assignee:
        body.append(f" {ctx.sym['dash']} {first_name(assignee)}", style=theme.agent_style(assignee))
    if task.get("goal"):
        goal = clean(task.get("goal")) if ctx.verbose else ctx.short(task.get("goal"), 100)
        body.append(f" {ctx.sym['dot']} {goal}", style="dim")
    if ctx.verbose and ev.get("actor"):
        body.append(f" {ctx.sym['dot']} {ctx.t('task_by', name=_who(ctx, ev.get('actor')))}", style="dim")
    return _task_line(ctx, task, body, task.get("status") or "todo")


def _ev_task_updated(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if ctx.quiet:
        return None
    task = _d(d.get("task"))
    changes = _d(d.get("changes"))

    def new(field: str) -> Any:
        change = changes.get(field)
        if isinstance(change, (list, tuple)) and len(change) == 2:
            return change[1]
        return task.get(field)

    status = task.get("status") or new("status")
    assignee = task.get("assignee") if "assignee" in task else new("assignee")
    if "status" not in changes and not ("assignee" in changes and assignee):
        if not ctx.verbose:
            return None
        fields = ", ".join(_status_label(ctx, "f_", f) for f in changes) or ctx.t("task_changed")
        body = _task_head(ctx, task)
        body.append(f" {ctx.sym['dot']} {ctx.t('task_changed')}: {fields}", style="dim")
        return _line(ctx, ctx.sym["edit"], "dim", body)
    body = _task_head(ctx, task, status)
    who = Text(f" {ctx.sym['dash']} {first_name(assignee)}", style=theme.agent_style(assignee)) if assignee else None
    rows: list[RenderableType] = []
    if who is not None and (status in ("in_progress", "waiting", "done", "failed")
                            or (status == "todo" and "status" not in changes)):  # assigned, not started
        body.append_text(who)
    if status == "waiting":
        body.append(f" {ctx.sym['dot']} {ctx.t('task_waiting')}", style="dim")
    elif status == "review":
        reviewer = task.get("reviewer") if "reviewer" in task else new("reviewer")
        label, style = _review_label(ctx, reviewer)
        body.append(f" {ctx.sym['dash']} {label}", style=style)
    elif status == "done":
        if task.get("result"):
            rows.append(_task_result(ctx, task.get("result"), ""))
    elif status == "failed":
        body.append(f" {ctx.sym['dot']} {ctx.t('task_failed')}", style=theme.ERROR)
        if task.get("result"):
            rows.append(_task_result(ctx, task.get("result"), theme.ERROR))
    elif status == "cancelled":
        body.append(f" {ctx.sym['dot']} {ctx.t('task_cancelled')}", style="dim")
    elif status == "todo" and "status" in changes:
        body.append(f" {ctx.sym['dot']} {ctx.t('task_back_todo')}", style="dim")
    line = _task_line(ctx, task, body, status)
    return Group(line, *rows) if rows else line


def _review_label(ctx: RenderContext, reviewer: Any) -> tuple[str, str]:
    """The label of a task in review: "in review (Carl)", or "waits for your review" (bold) for the viewer."""
    return _review_text(ctx, reviewer), (f"bold {theme.WARN}" if reviewer and reviewer == ctx.me else theme.WARN)


def _task_result(ctx: RenderContext, result: Any, style: str) -> RenderableType:
    if ctx.verbose:
        return _cont(ctx, _clipped_text(ctx, result, RESULT_LINES, style or "dim"))
    return _cont(ctx, _one(ctx, _first_line(result), style or "dim"))


def _ev_task_comment(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if ctx.quiet:
        return None
    post = _d(d.get("post"))
    author = post.get("author") or ev.get("actor")
    task_id = d.get("task_id") if d.get("task_id") is not None else post.get("task_id")
    head = f"#{clean(task_id) or '?'} {_who(ctx, author, short=True)}: "
    if not ctx.verbose:
        return _line(ctx, ctx.sym["chat"], "", _one(ctx, head + " ".join(clean(post.get("text")).split())))
    text, rest = _clip_lines(ctx, post.get("text"), RESULT_LINES)
    body = Text(head, style="bold")
    body.append(text)
    if rest:
        body.append("\n").append_text(_more(ctx, rest))
    return _line(ctx, ctx.sym["chat"], "", body)


# ---- event handlers -------------------------------------------------------------------------------
def _ev_message(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    msg = _d(d.get("message"))
    sender = msg.get("sender") or ev.get("actor")
    recipients = _names(msg.get("recipients"))
    if sender == ctx.me:
        return user_echo(ctx, msg.get("text") or "", _echo_target(ctx, recipients))
    if ctx.me in recipients:
        return agent_message(ctx, {**msg, "sender": sender, "recipients": recipients})
    if ctx.quiet:
        return None
    return _mail_line(ctx, sender, recipients, msg.get("text"), full=ctx.verbose)


# the goal panel / hire line / the question's pause line (with the spinner and the input box's title) say it
_QUIET_SKIP_NOTES = frozenset({"u_goal_done", "u_goal_decided", "u_member_joined", "u_question"})
# the user has to act on these: a budget pause, an MCP server to approve, a review that waits for the user, a model
# profile whose calls count as $0, the members' messages no longer answered automatically (u_auto_reply_limit), most
# of the money budget spent (u_budget_low), the whole team asleep with nothing set to wake the team (u_team_asleep,
# u_team_waits: docs/SPEC.md §3 scheduler item 9)
_WARN_NOTES = frozenset({"u_budget", "u_mcp_pending", "u_review_requested", "u_review_fallback",
                         "u_review_handed_over", "u_reviews_waiting", "u_skill_proposed", "u_skill_deps_failed",
                         "u_role_skills_missing", "u_role_skills_over_cap", "u_question_left", "u_cost_unknown",
                         "u_auto_reply_limit", "u_budget_low", "u_team_asleep", "u_team_waits",
                         "u_thread_quiet"})
# a thread session's notices to the user whose post or comment line says it from normal on (a mention highlighted):
# quiet, which has no comment lines, shows them (docs/SPEC.md §22.8 "Rendering")
_EVENT_LINE_NOTES = frozenset({"f_comment", "f_reply", "f_mention"})


def _ev_notification(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    recipient, kind, text = d.get("recipient"), clean(d.get("kind")), d.get("text")
    if recipient != ctx.me:
        if not ctx.verbose:
            return None
        body = Text(f"{ctx.sym['arrow']} {first_name(recipient) or '?'}: ", style="dim")
        body.append(ctx.short(_first_line(text), 200), style="dim")
        return _line(ctx, ctx.sym["bell"], "dim", body)
    if kind == "f_mention" and not ctx.quiet and ctx.last_post_event == "post.updated":
        # a mention an edit added: post.updated has no highlighted line, so the notice says it
        return _line(ctx, ctx.sym["bell"], theme.WARN, Text(clean(text).strip() or kind, style=theme.WARN))
    if kind in _QUIET_SKIP_NOTES or (kind in _EVENT_LINE_NOTES and not ctx.quiet):
        return None
    if kind == "u_agent_error":  # normal/verbose show the agent.activity error line instead
        return error(ctx, clean(text)) if ctx.quiet else None
    style = theme.WARN if kind in _WARN_NOTES else ""
    return _line(ctx, ctx.sym["bell"], style, Text(clean(text).strip() or kind, style=style))


def _ev_goal(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    goal = _d(d.get("goal"))
    if ev.get("type") == "goal.completed" and goal:
        goal = {**goal, "status": "done"}
    return goal_panel(ctx, goal or None)


def _ev_goal_reopened(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    body = Text()
    body.append(f" {ctx.sym['dot']} {ctx.t('goal_reopened')}", style=theme.WARN)
    if d.get("comment"):
        body.append(": " + clean(d.get("comment")).strip())
    return _bullet(ctx, ev.get("actor"), body)


def _ev_hired(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if ctx.quiet:
        return None
    name = d.get("name") or ev.get("actor")
    body = Text()
    body.append(clean(name) or "?", style=f"bold {theme.agent_style(name)}")
    role = clean(d.get("role"))
    if d.get("kind") == "external":
        role = f"{role}, {ctx.t('external')}" if role else ctx.t("external")
    if role:
        body.append(f" ({role})", style="dim")
    body.append(" " + ctx.t("hired"))
    if ctx.verbose:
        if d.get("model"):
            body.append(f" {ctx.sym['dot']} {ctx.t('model')}: {clean(d.get('model'))}", style="dim")
        by = d.get("hired_by") or ev.get("actor")
        if by:
            body.append(f" {ctx.sym['dot']} {ctx.t('hired_by', name=_who(ctx, by))}", style="dim")
    return _line(ctx, ctx.sym["plus"], theme.OK, body)


def _ev_retired(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if ctx.quiet:
        return None
    name = d.get("name") or ev.get("actor")
    body = Text()
    body.append(clean(name) or "?", style=f"bold {theme.agent_style(name)}")
    body.append(" " + ctx.t("retired"))
    if d.get("reason"):
        reason = clean(d.get("reason")) if ctx.verbose else ctx.short(d.get("reason"), 120)
        body.append(f": {reason}", style="dim")
    return _line(ctx, ctx.sym["minus"], "dim", body)


def _ev_status(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    status = d.get("status")
    if not ctx.verbose or status not in ("error", "paused", "retired"):
        return None
    name = d.get("name") or ev.get("actor")
    body = Text(f"{clean(name) or '?'}: {_status_label(ctx, 'a_', status)}",
                style=theme.ERROR if status == "error" else "dim")
    return _line(ctx, ctx.sym["dot"], "dim", body)


def _ev_activity(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    kind = d.get("kind")
    agent = d.get("agent") or ev.get("actor")
    text = d.get("text")
    s = ctx.sym
    if kind == "error":
        if ctx.quiet:  # quiet shows the u_agent_error notification (once per streak) instead
            return None
        body = Text()
        body.append(f"{clean(agent) or ctx.t('system')}: ", style=f"bold {theme.ERROR}")
        clipped, rest = _clip_lines(ctx, text, RESULT_LINES if ctx.verbose else 3)
        body.append(clipped, style=theme.ERROR)
        if rest:
            body.append("\n").append_text(_more(ctx, rest))
        return _line(ctx, s["warn"], theme.ERROR, body)
    if ctx.quiet:
        return None
    if kind in ("tool_call", "tool_result") and not ctx.verbose and not d.get("is_error") \
            and clean(d.get("tool")) in HOUSEKEEPING_TOOLS | ECHOED_TOOLS | VERBOSE_TOOLS:
        return None
    if kind == "tool_call":
        # normal: one line ("⏺ " + name + " · " take 5 cells; the TUI prints one column narrower than ctx.width)
        limit = TOOL_CALL_CHARS * 2 if ctx.verbose else \
            max(24, min(TOOL_CALL_CHARS, ctx.width - 6 - cells(_who(ctx, agent))))
        call = tool_call_text(ctx, d.get("tool"), text, limit)
        return _bullet(ctx, agent, Text(f" {s['dot']} ", style="dim"), Text(call))
    if kind == "tool_result":
        style = theme.ERROR if d.get("is_error") else ""
        if ctx.verbose:
            return _cont(ctx, _clipped_text(ctx, text, RESULT_LINES, style or "dim"))
        line = _first_line(text) or ctx.t("empty")
        return _cont(ctx, _one(ctx, line, style or "dim"))
    if not ctx.verbose:
        return None
    if kind == "thinking":
        head = _bullet(ctx, agent, Text(" " + ctx.t("thinking"), style="dim italic"), symbol=s["spark"])
        return Group(head, Padding(_clipped_text(ctx, text, THINKING_LINES, "dim italic"), (0, 0, 0, 2)))
    if kind == "text":
        head = _bullet(ctx, agent, Text(f" {s['dot']} {ctx.t('k_text')}", style="dim"))
        return Group(head, Padding(_clipped_text(ctx, text, THINKING_LINES, "dim"), (0, 0, 0, 2)))
    if kind == "wake":
        body = Text(f"{clean(agent) or '?'} {ctx.t('wakes')}: ", style="dim")
        body.append(ctx.short(_wake_summary(text), 300), style="dim")
        return _line(ctx, s["alarm"], "dim", body)
    if kind == "nudge":
        body = Text(f"{clean(agent) or '?'}: {ctx.t('nudge')} {s['dash']} ", style="dim")
        body.append(ctx.short(_first_line(text), 300), style="dim")
        return _line(ctx, s["nudge"], "dim", body)
    if kind == "compacted":
        head = _bullet(ctx, agent, Text(f" {s['dot']} {ctx.t('compacted')}", style="dim"), symbol=s["spark"])
        return Group(head, _cont(ctx, _clipped_text(ctx, text, 3, "dim")))
    return _generic(ctx, ev)


def _ev_file(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if not ctx.verbose:
        return None
    typ = ev.get("type")
    if typ == "file.changed":
        label = _status_label(ctx, "op_", d.get("op"))
    elif typ == "file.locked":
        label = ctx.t("file_locked")
    else:
        label = ctx.t("file_lock_expired") if d.get("expired") else ctx.t("file_unlocked")
    who = d.get("owner") if typ != "file.changed" else ev.get("actor")
    body = Text(f"{clean(d.get('path')) or '?'} {ctx.sym['dash']} {label}", style="dim")
    if who:
        body.append(f" {ctx.sym['dot']} {_who(ctx, who, short=True)}", style="dim")
    return _line(ctx, ctx.sym["edit"], "dim", body)


# ---- the thread mode's events (docs/SPEC.md §22.2, §22.8) ------------------------------------------------
# @user / @пользователь (board.find_mentions' names of USER): the viewer's own mention, highlighted in its line
_MENTION_ME = re.compile(r"(?<!\w)@(?:user|пользователь)(?!\w)", re.IGNORECASE)


def _mentions_me(ctx: RenderContext, author: Any, *values: Any) -> bool:
    """Whether a post or a comment by someone else names the viewer (USER) as @user / @пользователь: its line is
    highlighted, since the user's f_mention notice is not printed from normal on."""
    if ctx.me != USER or author == ctx.me:
        return False
    return any(_MENTION_ME.search(clean(value)) for value in values if isinstance(value, str))


def _mention_mark(ctx: RenderContext) -> str:
    return f" {ctx.sym['dot']} {ctx.t('post_mentions_you')}"


def _ev_post_created(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """`📎 #9 Title — Anna` (`📌` for #1 and #2) at every verbosity (the title only); a post that mentions the user is highlighted."""
    post = _d(d.get("post"))
    author = post.get("author") or ev.get("actor")
    body = Text(f"#{clean(post.get('id')) or '?'} ", style="bold")
    body.append(ctx.short(post.get("title"), 0) or ctx.sym["dash"])
    who = _post_author(ctx, ev, post)
    if who:
        body.append(f" {ctx.sym['dash']} {who}", style=theme.agent_style(clean(author)))
    if author and _mentions_me(ctx, author, post.get("title"), post.get("text")):
        body.append(_mention_mark(ctx), style=f"bold {theme.WARN}")
        return _line(ctx, _post_symbol(ctx, post.get("id")), theme.WARN, body)
    return _line(ctx, _post_symbol(ctx, post.get("id")), "", body)


def _ev_post_comment(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """`💬 Anna → #9: first line…` (`#9 ↳ c31` for a reply): one folded line; verbose: the text, clipped. A comment
    that mentions the user is highlighted (`… · mentions you:`)."""
    if ctx.quiet:
        return None
    comment, who, post, _cid = _comment_head(ctx, ev, d)
    reply = clean(comment.get("reply_to"))
    mention = _mentions_me(ctx, comment.get("author") or ev.get("actor"), comment.get("text"))
    head = (f"{who} {ctx.sym['arrow']} {post}" + (f" {ctx.sym['reply']} c{reply}" if reply else "")
            + (_mention_mark(ctx) if mention else "") + ": ")
    style, symbol_style = (f"bold {theme.WARN}", theme.WARN) if mention else ("", "")
    if not ctx.verbose:
        lines = [line.strip() for line in clean(comment.get("text")).splitlines() if line.strip()]
        first = (lines[0] + (ctx.sym["ellipsis"] if len(lines) > 1 else "")) if lines else ""
        return _line(ctx, ctx.sym["chat"], symbol_style, _one(ctx, head + " ".join(first.split()), style))
    text, rest = _clip_lines(ctx, comment.get("text"), RESULT_LINES)
    body = Text(head, style=style or "bold")
    body.append(text)
    if rest:
        body.append("\n").append_text(_more(ctx, rest))
    return _line(ctx, ctx.sym["chat"], symbol_style, body)


def _ev_post_updated(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """Verbose only (docs/SPEC.md §22.8). A mention the edit added reaches the user as its f_mention notice, which
    _ev_notification prints after a post.updated: the post's text may name the user from before the edit."""
    if not ctx.verbose:
        return None
    return _line(ctx, ctx.sym["edit"], "dim", Text(_post_updated_text(ctx, ev, d), style="dim"))


def _ev_post_vote(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """A vote on #1 (the goal's) from normal on, the other votes in verbose only."""
    if ctx.quiet or (not ctx.verbose and d.get("target") != "p1"):
        return None
    symbol, text = _vote_text(ctx, ev, d)
    return _line(ctx, ctx.sym[symbol], "dim", Text(text, style="dim"))


def _ev_subscription(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if not ctx.verbose:
        return None
    return _line(ctx, ctx.sym["dot"], "dim", Text(_subscription_text(ctx, ev, d), style="dim"))


def _ev_files_committed(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if not ctx.verbose:
        return None
    return _line(ctx, ctx.sym["edit"], "dim", Text(_committed_text(ctx, ev, d), style="dim"))


def _ev_trigger(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    trigger = _d(d.get("trigger"))
    tid = clean(trigger.get("id") if trigger.get("id") is not None else d.get("trigger_id")) or "?"
    errors = [clean(e) for e in _list(d.get("errors")) if e]
    if errors:  # errors show at every verbosity
        return error(ctx, ctx.t("trigger_errors", id=tid, errors="; ".join(errors)))
    if not ctx.verbose:
        return None
    key = {"trigger.created": "trigger_created", "trigger.fired": "trigger_fired"}.get(ev.get("type"),
                                                                                      "trigger_deleted")
    body = Text(ctx.t(key, id=tid, condition=ctx.short(trigger.get("condition"), 160)), style="dim")
    if key == "trigger_fired" and _float(trigger.get("held")) > 0 and trigger.get("wake_at"):
        # the owner's notice waits for the wake limit ([agents] trigger_wake_seconds)
        body.append(f" ({ctx.t('trigger_held', time=_clock(trigger.get('wake_at')))})", style="dim")
    if ev.get("actor"):
        body.append(f" {ctx.sym['dot']} {_who(ctx, ev.get('actor'), short=True)}", style="dim")
    return _line(ctx, ctx.sym["trigger"], "dim", body)


def _mcp_style(status: Any) -> str:
    return {"pending": theme.WARN, "failed": theme.ERROR, "rejected": theme.ERROR, "active": theme.OK}.get(
        status if isinstance(status, str) else "", "dim")


def _ev_mcp(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if ctx.quiet:  # pending servers reach quiet mode through the u_mcp_pending notification
        return None
    if ev.get("type") == "mcp.created":
        server = _d(d.get("server"))
        status = server.get("status")
        tail = Text(f" {ctx.sym['dot']} {ctx.t('mcp_created', name=clean(server.get('name')) or '?')} ")
        tail.append(f"{ctx.sym['dash']} {_status_label(ctx, 'mcp_', status)}", style=_mcp_style(status))
        if ctx.verbose and server.get("description"):
            tail.append(f" {ctx.sym['dot']} {ctx.short(server.get('description'), 200)}", style="dim")
        return _bullet(ctx, server.get("owner") or ev.get("actor"), tail)
    status = d.get("status")
    body = Text(f"MCP {clean(d.get('name')) or '?'}: ", style="dim")
    body.append(_status_label(ctx, "mcp_", status), style=_mcp_style(status))
    return _line(ctx, ctx.sym["dot"], "dim", body)


def _ev_paused(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if d.get("reason") == "question" and d.get("asker"):  # a member's question (send_message pause_swarm)
        text = ctx.t("paused_question", name=first_name(d.get("asker")))
    else:
        reason = _reason(ctx, d.get("reason"))
        text = ctx.t("paused") + (f" ({reason})" if reason else "")
    return _line(ctx, ctx.sym["pause"], theme.WARN, Text(text, style=f"bold {theme.WARN}"))


def _ev_resumed(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    q = _d(d.get("question"))   # the question this resume ended: answered, or gone on without an answer
    if not q:
        text = ctx.t("resumed")
    elif q.get("outcome") == "answered":
        text = ctx.t("resumed_answered", id=clean(q.get("message_id")) or "?")
    elif q.get("why") == "clarify_off":
        text = ctx.t("resumed_clarify_off", id=clean(q.get("message_id")) or "?")
    elif q.get("why") == "left":
        text = ctx.t("resumed_left", name=first_name(q.get("asker")) or "?", id=clean(q.get("message_id")) or "?")
    else:
        text = ctx.t("resumed_unanswered", id=clean(q.get("message_id")) or "?")
    return _line(ctx, ctx.sym["play"], theme.OK, Text(text, style=theme.OK))


def _ev_wrap_up(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """The user's wrap-up mode switched on (a warning line, like a pause) or off."""
    who = _who(ctx, ev.get("actor") or "user")
    if d.get("on"):
        return _line(ctx, ctx.sym["warn"], theme.WARN, Text(ctx.t("wrap_up_on", who=who), style=theme.WARN))
    return _line(ctx, ctx.sym["dot"], "dim", Text(ctx.t("wrap_up_off", who=who), style="dim"))


def _ev_limits(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    cost = _float(d.get("max_cost_usd"))
    budget = fmt_cost(cost) if cost > 0 else ctx.t("unlimited")
    text = ctx.t("limits", budget=budget, agents=clean(d.get("max_agents")) or "?")
    return _line(ctx, ctx.sym["dot"], "dim", Text(text, style="dim"))


def _ev_job(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """`⚙ Анна Смирнова · процесс j3 завершился с кодом 0 (4m 05s): npm test` (one dim line)."""
    if ctx.quiet:
        return None
    job = _d(d.get("job"))
    who = _who(ctx, job.get("owner") or ev.get("actor"))
    label = clean(job.get("label")) or (f"j{clean(job.get('id'))}" if job.get("id") is not None else "?")
    command = ctx.short(job.get("command"), 160) or "?"
    if ev.get("type") == "job.started":
        text = ctx.t("ev_job_started", who=who, id=label, command=command)
    else:
        seconds = job.get("duration")
        if seconds is None:
            seconds = _float(job.get("ended_at")) - _float(job.get("started_at"))
        text = ctx.t("ev_job_ended", who=who, id=label, result=_job_result(ctx, job), t=fmt_elapsed(seconds),
                     command=command)
    return _line(ctx, ctx.sym["job"], "dim", Text(text, style="dim"))


def _ev_skill(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """`⏺ вы · подключил(а) скилл pdf` (attached, updated, detached, proposed, the library decision): quiet leaves
    them out (a proposal reaches it through the u_skill_proposed notification)."""
    if ctx.quiet:
        return None
    typ, name = ev.get("type"), clean(d.get("name")) or "?"
    actor = ev.get("actor") or "user"
    via = _via_text(ctx, d.get("via"))
    if typ == "skill.attached":
        text = ctx.t("ev_skill_updated" if d.get("replaced") else "ev_skill_attached", name=name)
        tails = [clean(d.get("from")), via]
    elif typ == "skill.detached":
        text, tails = ctx.t("ev_skill_detached", name=name), [via]
    elif typ == "skill.proposed":
        return _bullet(ctx, d.get("owner") or ev.get("actor"),
                       Text(f" {ctx.sym['dot']} {ctx.t('ev_skill_proposed', name=name)}", style=theme.WARN))
    else:
        # whose skill and through which surface: a save no UI click made shows as such (docs/SPEC.md §19)
        key = "ev_skill_saved" if d.get("status") == "saved" else "ev_skill_not_saved"
        owner = clean(d.get("owner"))
        if owner and owner != actor:
            text = ctx.t(key + "_of", name=name, owner=owner)
        else:
            text = ctx.t(key, name=name)
        tails = [via, clean(d.get("comment"))]
    body = Text(f" {ctx.sym['dot']} {text}")
    for tail in tails:
        if tail:
            body.append(f" {ctx.sym['dot']} {ctx.short(tail, 160)}", style="dim")
    return _bullet(ctx, actor, body)


def _ev_skill_deps(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """A skill's packages: ready (a dim line), failed (red; quiet: the u_skill_deps_failed notification says it);
    a build starting and the manual states only in verbose."""
    status = clean(d.get("status"))
    name, files = clean(d.get("name")) or "?", ", ".join(_names(d.get("files")))
    if status == "failed":
        if ctx.quiet:
            return None
        text = ctx.t("ev_skill_deps_failed", name=name, error=ctx.short(d.get("error"), 200) or "?")
        return _line(ctx, ctx.sym["warn"], theme.ERROR, Text(text, style=theme.ERROR))
    if status == "ready":
        if ctx.quiet:
            return None
        took = "" if d.get("reused") or d.get("seconds") is None else f", {fmt_elapsed(d.get('seconds'))}"
        return _line(ctx, ctx.sym["check"], theme.OK, Text(ctx.t("ev_skill_deps_ready", name=name, files=files,
                                                                 t=took), style="dim"))
    if not ctx.verbose:
        return None
    if status == "installing":
        text = ctx.t("ev_skill_deps_installing", name=name, files=files)
    else:
        text = f"{name}: {clean(d.get('ecosystem'))} {_deps_word(ctx, status)} ({_deps_reason(d.get('reason'))})"
    return _line(ctx, ctx.sym["dot"], "dim", Text(text, style="dim"))


def _ev_session_run(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    """A run's start or end the session manager journaled (session.started / session.stopped): verbose only, the
    client says it in its own words otherwise (the session's status, a start's error)."""
    if not ctx.verbose:
        return None
    symbol, text = _session_run(ctx, ev, d)
    style = theme.WARN if symbol == "warn" else "dim"
    return _line(ctx, ctx.sym[symbol], style, Text(text, style=style))


def _ev_session(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if not ctx.verbose:
        return None
    session = d.get("session")
    sid = _d(session).get("id") if isinstance(session, dict) else session
    text = ctx.t("session_changed", id=clean(sid) or "?", change=clean(d.get("change")))
    return _line(ctx, ctx.sym["dot"], "dim", Text(text, style="dim"))


def _ev_connection(ctx: RenderContext, ev: dict, d: dict) -> RenderableType | None:
    if d.get("state") == "lost":
        return _line(ctx, ctx.sym["warn"], theme.WARN, Text(ctx.t("conn_lost"), style=theme.WARN))
    return None


def _none(ctx: RenderContext, ev: dict, d: dict) -> None:
    return None


_HANDLERS: dict[str, Callable[[RenderContext, dict, dict], RenderableType | None]] = {
    "task.created": _ev_task_created,
    "task.updated": _ev_task_updated,
    "task.comment": _ev_task_comment,
    "message.sent": _ev_message,
    "notification": _ev_notification,
    "goal.set": _ev_goal,
    "goal.completed": _ev_goal,
    "goal.reopened": _ev_goal_reopened,
    "agent.hired": _ev_hired,
    "agent.retired": _ev_retired,
    "agent.status": _ev_status,
    "agent.activity": _ev_activity,
    "agent.compacted": _none,   # the agent.activity "compacted" line carries the summary
    "agent.usage": _none,       # feeds the spinner
    "file.changed": _ev_file,
    "file.locked": _ev_file,
    "file.unlocked": _ev_file,
    "post.created": _ev_post_created,
    "post.updated": _ev_post_updated,
    "post.comment": _ev_post_comment,
    "post.vote": _ev_post_vote,
    "subscription.changed": _ev_subscription,
    "files.committed": _ev_files_committed,
    "trigger.created": _ev_trigger,
    "trigger.fired": _ev_trigger,
    "trigger.deleted": _ev_trigger,
    "mcp.created": _ev_mcp,
    "mcp.status": _ev_mcp,
    "swarm.paused": _ev_paused,
    "swarm.resumed": _ev_resumed,
    "swarm.wrap_up": _ev_wrap_up,
    "swarm.limits": _ev_limits,
    "job.started": _ev_job,
    "job.ended": _ev_job,
    "job.silent": _none,        # (live only) refreshes the state: /jobs shows the silent marker
    "skill.attached": _ev_skill,
    "skill.detached": _ev_skill,
    "skill.proposed": _ev_skill,
    "skill.library": _ev_skill,
    "skill.deps": _ev_skill_deps,
    "session.started": _ev_session_run,
    "session.stopped": _ev_session_run,
    "sessions.changed": _ev_session,
    "_connection": _ev_connection,
}


def _generic(ctx: RenderContext, ev: dict) -> RenderableType:
    ev = _d(ev)
    body = Text(clean(ev.get("type")) or "?", style="dim")
    if ev.get("actor"):
        body.append(f" {clean(ev.get('actor'))}", style="dim")
    data = ev.get("data")
    if data:
        body.append(": " + ctx.short(data, 160), style="dim")
    return _line(ctx, ctx.sym["dot"], "dim", body)


def _event(ctx: RenderContext, ev: dict) -> RenderableType | None:
    if not isinstance(ev, dict):
        return None
    typ = ev.get("type") if isinstance(ev.get("type"), str) else ""
    if typ.startswith("trace."):
        return None
    if typ in ("post.created", "post.comment", "post.updated"):
        ctx.last_post_event = typ
    handler = _HANDLERS.get(typ)
    if handler is None:
        return _generic(ctx, ev) if ctx.verbose else None
    return handler(ctx, ev, _d(ev.get("data")))


def event(ctx: RenderContext, ev: dict) -> RenderableType | None:
    """One bus event at the context's verbosity; None when nothing is shown."""
    try:
        return _out(ctx, _event(ctx, ev))
    except Exception:  # a malformed event must never break the UI
        log.debug("cannot render event %r", ev, exc_info=True)
        return _out(ctx, _generic(ctx, ev)) if ctx.verbose else None


def tool_header(ctx: RenderContext, agent: Any, tool: Any) -> RenderableType:
    """`⏺ Анна Смирнова · tool`: names the call of a result that is not printed right under its call line."""
    return _out(ctx, _bullet(ctx, agent, Text(f" {ctx.sym['dot']} ", style="dim"),
                             Text(clean(tool) or "?", style="dim")))


@dataclass
class _HeldCall:
    ev: dict
    tool: str
    since: float                  # when it became the agent's running call (the head of its queue)
    shown: Any = None             # its line once printed alone (_HIDDEN: nothing to print at that verbosity)


_HIDDEN = object()


class ToolPairs:
    """Keeps every tool result under its own call line in a printed feed (the TUI, `-p --verbose`).

    The only stateful helper here. An agent's step emits all its tool_call events first and then one
    tool_result per call, in call order, while other agents' events interleave; a `⎿ result` line alone
    would attach to whatever was printed last. So a call is held until its result and both are printed
    together: `⏺ Анна · task_claim(task_id=3)` + `  ⎿  Claimed task #3`. A call still running after `hold`
    seconds (a long shell command) is printed alone (`due()`); its result then gets a `tool_header()` unless
    the call line is still the last thing printed, as does a result whose call was never seen. Consumers pass
    every renderable they print to `printed()`."""

    def __init__(self, hold: float = TOOL_HOLD):
        self.hold = hold
        self._calls: dict[str, list[_HeldCall]] = {}
        self._last: Any = None    # what the consumer printed last

    def reset(self) -> None:
        self._calls.clear()
        self._last = None

    def printed(self, renderable: Any) -> None:
        self._last = renderable

    def feed(self, ctx: RenderContext, ev: dict, now: float | None = None) -> list[RenderableType] | None:
        """What to print for an `agent.activity` event (possibly nothing yet: a held call); None for every
        other event, which the caller renders with event()."""
        if not isinstance(ev, dict) or ev.get("type") != "agent.activity":
            return None
        d = _d(ev.get("data"))
        agent = clean(d.get("agent") or ev.get("actor"))
        kind = d.get("kind")
        now = time.monotonic() if now is None else now
        if kind == "tool_call":
            queue = self._calls.setdefault(agent, [])
            queue.append(_HeldCall(ev, clean(d.get("tool")), now))
            return []
        if kind != "tool_result":  # a new step of the agent: calls still held never got a result
            out = self._release(ctx, self._calls.pop(agent, []))
            line = event(ctx, ev)
            return out + ([line] if line is not None else [])
        tool = clean(d.get("tool"))
        queue = self._calls.get(agent, [])
        index = next((i for i, held in enumerate(queue) if held.tool == tool), None)
        out: list[RenderableType] = []
        call = None
        if index is not None:
            out += self._release(ctx, queue[:index])
            call = queue[index]
            del queue[:index + 1]
            if queue:
                queue[0].since = now
            else:
                self._calls.pop(agent, None)
        result = event(ctx, ev)
        if result is None:
            return out
        if call is not None and call.shown is None:
            line = event(ctx, call.ev)
            out.append(Group(line, result) if line is not None else Group(tool_header(ctx, agent, tool), result))
        elif call is not None and call.shown is self._last:
            out.append(result)  # right under its call line
        else:
            out.append(Group(tool_header(ctx, agent, tool), result))
        return out

    def due(self, ctx: RenderContext, now: float | None = None) -> list[RenderableType]:
        """The running calls held longer than `hold`, to be printed alone now."""
        now = time.monotonic() if now is None else now
        out: list[RenderableType] = []
        for queue in self._calls.values():
            head = queue[0]
            if head.shown is None and now - head.since >= self.hold:
                line = event(ctx, head.ev)
                head.shown = _HIDDEN if line is None else line
                if line is not None:
                    out.append(line)
        return out

    def next_due(self) -> float | None:
        """When due() has something next (a time.monotonic() value), None when nothing is held."""
        times = [queue[0].since + self.hold for queue in self._calls.values() if queue[0].shown is None]
        return min(times, default=None)

    def _release(self, ctx: RenderContext, calls: list[_HeldCall]) -> list[RenderableType]:
        out: list[RenderableType] = []
        for held in calls:
            if held.shown is None:
                line = event(ctx, held.ev)
                if line is not None:
                    out.append(line)
        return out


# ---- board ----------------------------------------------------------------------------------------
BOARD_COLUMNS = (("todo", ("todo",)), ("in_progress", ("in_progress",)), ("waiting", ("waiting",)),
                 ("review", ("review",)), ("done", ("done",)), ("closed", ("failed", "cancelled")))
OPEN_STATUSES = frozenset({"todo", "in_progress", "waiting", "review"})
TERMINAL_STATUSES = frozenset({"done", "failed", "cancelled"})
STACK_DOTS = 12  # a parent's line shows a dot for at most this many direct subtasks, then +N (app.js STACK_DOTS)


def _key(value: Any) -> int | str | None:
    """A task id or parent_id as a key: an int (not a bool) or a str; anything else is no key (docs/SPEC.md §4.2
    "Surfaces": such a task is a card of its own, never a parent)."""
    if isinstance(value, str) or (isinstance(value, int) and not isinstance(value, bool)):
        return value
    return None


@dataclass(frozen=True, eq=False)
class Card:
    """A line of the board: `task`, the `rows` of its stack ((task, level), depth-first by id; level 0 = a direct
    subtask) and `direct` (the level-0 rows)."""
    task: dict
    rows: tuple[tuple[dict, int], ...] = ()
    direct: tuple[dict, ...] = ()


def board_cards(tasks: Any) -> list[Card]:
    """The board's cards and their stacks: the twin of app.js `boardCards` (docs/SPEC.md §18.4 "Subtasks", §4.2
    "Surfaces"); both are pinned by tests/helpers/stacks.py. A task is a card when it has no parent, its parent is
    missing from the snapshot, or it is open while its parent is terminal; every other task is a row of the stack
    of the card above it, each task once even when parent_id loops (a loop with no root makes a card of its lowest
    id). No recursion. -> cards in task-id order."""
    items = sorted((x for x in _list(tasks) if isinstance(x, dict)), key=lambda x: _int(x.get("id")))
    by_id: dict[int | str, dict] = {}
    for x in items:
        k = _key(x.get("id"))
        if k is not None:
            by_id[k] = x  # the last wins, as in a JS Map

    def placed_key(x: dict) -> tuple:  # the id, or the object itself for a task without a usable id
        k = _key(x.get("id"))
        return ("k", k) if k is not None else ("o", id(x))

    def parent(x: dict) -> dict | None:
        p = _key(x.get("parent_id"))
        return by_id.get(p) if p is not None else None

    kids: dict[int | str, list[dict]] = {}  # parent id -> its children in id order (parents in the snapshot only)
    for x in items:
        if parent(x) is not None:
            kids.setdefault(_key(x.get("parent_id")), []).append(x)

    def status(x: dict) -> str:  # a status of another type (even an unhashable one) is no status
        value = x.get("status")
        return value if isinstance(value, str) else ""

    def is_card(x: dict) -> bool:
        p = parent(x)
        return p is None or (status(x) in OPEN_STATUSES and status(p) in TERMINAL_STATUSES)

    def children(x: dict) -> list[dict]:
        k = _key(x.get("id"))
        return kids.get(k, []) if k is not None else []

    placed: set[tuple] = set()
    cards: list[Card] = []

    def build(root: dict) -> None:
        placed.add(placed_key(root))
        rows: list[tuple[dict, int]] = []
        todo = [(c, 0) for c in reversed(children(root))]  # an explicit stack: no recursion depth
        while todo:
            x, level = todo.pop()
            if placed_key(x) in placed or is_card(x):
                continue
            placed.add(placed_key(x))
            rows.append((x, level))
            todo += [(c, level + 1) for c in reversed(children(x))]
        cards.append(Card(root, tuple(rows), tuple(x for x, level in rows if level == 0)))

    for x in items:
        if is_card(x):
            build(x)
    for x in items:
        if placed_key(x) in placed:
            continue
        # no card reaches x: its parents lead into a parent_id loop; the card starts at the loop's lowest id
        seen: set[tuple] = set()
        y: dict | None = x
        while y is not None and placed_key(y) not in seen:
            seen.add(placed_key(y))
            y = parent(y)
        root = y if y is not None else x
        # around the loop back to y, by key: with two tasks of one id, y may be the one by_id does not hold
        walked = {placed_key(root)}
        z = parent(root)
        while z is not None and placed_key(z) not in walked:
            walked.add(placed_key(z))
            if _int(z.get("id")) < _int(root.get("id")):
                root = z
            z = parent(z)
        build(root)
    return sorted(cards, key=lambda c: _int(c.task.get("id")))


def board_summary(ctx: RenderContext, tasks: list[dict] | dict) -> RenderableType:
    """`☐ 3 · ◐ 2 · ◑ 1 · ☒ 5 · ✗ 1` from a task list or snapshot counts ({status: n})."""
    if isinstance(tasks, dict):
        counts = {k: _int(v) for k, v in tasks.items()}
    else:
        counts = {}
        for task in _list(tasks):
            status = _d(task).get("status")
            if isinstance(status, str):
                counts[status] = counts.get(status, 0) + 1
    groups = [("todo", counts.get("todo", 0)),
              ("doing", counts.get("in_progress", 0) + counts.get("waiting", 0)),
              ("review", counts.get("review", 0)), ("done", counts.get("done", 0)),
              ("failed", counts.get("failed", 0) + counts.get("cancelled", 0))]
    parts = [Text(f"{ctx.sym[key]} {n}", style=_task_symbol(ctx, {"doing": "in_progress"}.get(key, key))[1])
             for key, n in groups if n]
    if not parts:
        return _out(ctx, Text(ctx.t("board_empty"), style="dim"))
    return _out(ctx, Text(f"{ctx.t('col_tasks')}: ", style="dim").append_text(_join(ctx, parts)))


def board(ctx: RenderContext, tasks: list[dict]) -> RenderableType:
    """One line per card of the web's board (board_cards): a parent's subtasks are dots in its line, a subtask has
    its own line only as a card (open under a terminal parent, or its parent missing); headers count the lines."""
    cards = board_cards(tasks)
    if not cards:
        return _out(ctx, info(ctx, ctx.t("board_empty")))
    known = tuple(s for _, group in BOARD_COLUMNS for s in group)  # a tuple: a status of any type is compared
    rows: list[RenderableType] = []
    for column, statuses in BOARD_COLUMNS:
        items = [card for card in cards if card.task.get("status") in statuses
                 or (column == "todo" and card.task.get("status") not in known)]  # unknown statuses go with todo
        if not items:
            continue
        if rows:
            rows.append(Text(""))
        rows.append(Text(f"{_status_label(ctx, 's_', column)} ({len(items)})", style="bold"))
        limit = 0 if ctx.verbose or column not in ("done", "closed") else 15
        shown = items[-limit:] if limit else items
        if len(shown) < len(items):
            rows.append(Text(f"  {ctx.sym['ellipsis']} +{len(items) - len(shown)}", style="dim"))
        for card in shown:
            rows.append(_board_row(ctx, card.task, card))
    return _out(ctx, Group(*rows))


def _stack_tail(ctx: RenderContext, card: Card) -> Text:
    """`●●● 1/3`: one dot per direct subtask in its status colour (at most STACK_DOTS, then `+N`), done/total."""
    out = Text()
    for sub in card.direct[:STACK_DOTS]:
        out.append(ctx.sym["sub"], style=_task_symbol(ctx, sub.get("status"))[1])
    total = len(card.direct)
    if total > STACK_DOTS:
        out.append(f" +{total - STACK_DOTS}", style="dim")
    done = sum(1 for sub in card.direct if sub.get("status") == "done")
    out.append(f" {done}/{total}", style="dim")
    return out


def _board_row(ctx: RenderContext, task: dict, card: Card | None = None) -> Table:
    s = ctx.sym
    body = _task_head(ctx, task)
    status = task.get("status")
    if task.get("assignee"):
        body.append(f" {s['dash']} {first_name(task.get('assignee'))}", style=theme.agent_style(task.get("assignee")))
    if status == "review" and task.get("reviewer"):
        label, style = _review_label(ctx, task.get("reviewer"))
        body.append(f" {s['dot']} {label}", style=style)
    priority = _int(task.get("priority"), 1)
    if priority >= 2:
        body.append(f" {s['dot']} {_status_label(ctx, 'p', priority)}",
                    style=theme.ERROR if priority >= 3 else theme.WARN)
    blocked = [f"#{_int(i)}" for i in _list(task.get("blocked_by"))]
    if blocked and status not in ("done", "failed", "cancelled"):
        body.append(f" {s['dot']} {ctx.t('task_blocked', ids=', '.join(blocked))}", style=theme.WARN)
    comments = _int(task.get("comments"))
    if comments:
        body.append(f" {s['dot']} {s['chat']}{comments}", style="dim")
    if ctx.verbose:
        tags = [clean(tag) for tag in _list(task.get("tags")) if tag]
        if tags:
            body.append(f" {s['dot']} " + " ".join("#" + tag for tag in tags), style="dim")
    # the tail of the first line (docs/SPEC.md §4.2 "Surfaces"): the stack, the crew chip, the review mark
    if card is not None and card.rows:
        body.append(f" {s['dot']} ", style="dim")
        body.append_text(_stack_tail(ctx, card))
    crew = _crew_size(task)
    if crew:
        body.append(f" {s['dot']} {ctx.t('task_crew', m=len(_list(task.get('crew_working'))), n=crew)}", style="dim")
    own_mark = status == "review" and bool(task.get("reviewer")) and task.get("reviewer") == ctx.me
    if card is not None and not own_mark and any(
            row.get("status") == "review" and row.get("reviewer") and row.get("reviewer") == ctx.me
            for row, _level in card.rows):
        body.append(f" {s['dot']} {ctx.t('task_review_you')}", style=f"bold {theme.WARN}")
    if ctx.verbose and task.get("goal"):
        body.append("\n" + ctx.short(task.get("goal"), 300), style="dim")
    return Padding(_task_line(ctx, task, body), (0, 0, 0, 2))


def task_detail(ctx: RenderContext, data: dict, tasks: list[dict] | None = None) -> RenderableType:
    """/api/tasks/{id}: header, goal, description, result, discussion (and history in verbose); with the snapshot's
    `tasks`, also the crew line and the direct subtasks between the description and the result, as the web modal
    (docs/SPEC.md §4.2 "Surfaces")."""
    data = _d(data)
    task = _d(data.get("task"))
    if not task:
        return error(ctx, clean(data.get("error")) or ctx.t("td_not_found"))
    s = ctx.sym
    rows: list[RenderableType] = []
    head = _task_head(ctx, task)
    head.stylize("bold")
    rows.append(_task_line(ctx, task, head))
    meta = Table.grid(padding=(0, 2))
    meta.add_column(style="dim", no_wrap=True)
    meta.add_column()

    def add(key: str, value: Any, style: str = "") -> None:
        if value not in (None, "", [], ()):
            meta.add_row(ctx.t(key), Text(clean(value), style=style))

    status = task.get("status")
    add("td_status", _status_label(ctx, "s_", status), _task_symbol(ctx, status)[1])
    add("td_assignee", task.get("assignee"), theme.agent_style(task.get("assignee")))
    add("td_reviewer", task.get("reviewer"), theme.agent_style(task.get("reviewer")))
    if _int(task.get("priority"), 1) != 1:
        add("td_priority", _status_label(ctx, "p", _int(task.get("priority"), 1)))
    add("td_tags", ", ".join(clean(tag) for tag in _list(task.get("tags"))))
    deps = _list(task.get("depends_on"))
    if deps:
        blocked = {_int(i) for i in _list(task.get("blocked_by"))}
        waiting, done = f" ({ctx.t('task_waiting')})", f" {s['check']}"
        add("td_deps", ", ".join(f"#{_int(i)}" + (waiting if _int(i) in blocked else done) for i in deps))
    if task.get("parent_id"):
        add("td_parent", f"#{clean(task.get('parent_id'))}")
    add("td_created_by", _who(ctx, task.get("created_by")) if task.get("created_by") else None)
    add("td_updated", _clock(task.get("updated_at"), True) if task.get("updated_at") else None, "dim")
    rows.append(Padding(meta, (0, 0, 0, 2)))
    if status == "review":  # the user may settle any review (instead of the reviewer, too)
        rows.append(Padding(Text(ctx.t("td_review_hint", id=clean(task.get("id"))), style=theme.WARN), (0, 0, 0, 2)))
    for key, field in (("td_goal", "goal"), ("td_description", "description")):
        if task.get(field):
            rows += [Text(""), Text(ctx.t(key), style="bold"), Padding(_markdown(ctx, task.get(field)), (0, 0, 0, 2))]
    if tasks is not None:
        rows += _task_subtasks(ctx, task, tasks)
    if task.get("result"):
        color = theme.ERROR if status == "failed" else theme.OK
        rows += [Text(""), Text(ctx.t("td_result"), style=f"bold {color}"),
                 Padding(_markdown(ctx, task.get("result")), (0, 0, 0, 2))]
    posts = [_d(p) for p in _list(data.get("discussion")) if isinstance(p, dict)]
    rows += [Text(""), Text(f"{ctx.t('td_discussion')} ({len(posts)})", style="bold")]
    if not posts:
        rows.append(Padding(Text(ctx.t("td_no_posts"), style="dim"), (0, 0, 0, 2)))
    for post in posts:
        author = post.get("author")
        tail = Text(f" {s['dot']} {_clock(post.get('ts'))}", style="dim")
        if post.get("id") is not None:
            tail.append(f" {s['dot']} #{clean(post.get('id'))}", style="dim")
        if post.get("reply_to"):
            tail.append(f" {s['dot']} {s['reply']} {ctx.t('td_reply', id=clean(post.get('reply_to')))}", style="dim")
        rows.append(_bullet(ctx, author, tail, symbol=s["chat"]))
        rows.append(Padding(_markdown(ctx, post.get("text")), (0, 0, 0, 3)))
    events = [_d(e) for e in _list(data.get("events")) if isinstance(e, dict)]
    if ctx.verbose and events:
        rows += [Text(""), Text(ctx.t("td_history"), style="bold")]
        for ev in events[-30:]:
            rows.append(Padding(_history_line(ctx, ev), (0, 0, 0, 2)))
    return _out(ctx, Group(*rows))


def _task_subtasks(ctx: RenderContext, task: dict, tasks: Any) -> list[RenderableType]:
    """/task N's crew line («Групповая задача: до N участников, сейчас работают M») and the task's direct subtasks
    (all of them in id order, also those that are their own lines on the board) as board lines, under «Направления
    (k)» for a crew task, else «Подзадачи (k)»; nothing with neither. Both read the snapshot, as app.js
    `taskSubtasksHtml`: a crew task's working set changes with its directions, and no event carries the parent."""
    items = [x for x in _list(tasks) if isinstance(x, dict)]
    key = _key(task.get("id"))
    live = next((x for x in items if key is not None and _key(x.get("id")) == key), task)
    crew = _crew_size(live)
    rows: list[RenderableType] = []
    if crew:
        rows += [Text(""), Text(ctx.t("td_crew_line", n=crew, m=len(_list(live.get("crew_working")))))]
    subs = sorted((x for x in items if key is not None and _key(x.get("parent_id")) == key
                   and _key(x.get("id")) != key), key=lambda x: _int(x.get("id")))
    if subs:
        head = ctx.t("td_directions") if crew else ctx.t("td_subtasks")
        rows += [Text(""), Text(f"{head} ({len(subs)})", style="bold")]
        rows += [_board_row(ctx, sub) for sub in subs]
    return rows


def _history_line(ctx: RenderContext, ev: dict) -> Text:
    d = _d(ev.get("data"))
    line = Text(f"{_clock(ev.get('ts'), True)} ", style="dim")
    line.append(f"{_who(ctx, ev.get('actor'))}: ", style=theme.agent_style(ev.get("actor")))
    typ = ev.get("type")
    if typ == "task.updated":
        parts = []
        for field, change in _d(d.get("changes")).items():
            pair = change if isinstance(change, (list, tuple)) and len(change) == 2 else (None, change)
            old, new = (_value_text(ctx, field, v) for v in pair)
            parts.append(f"{_status_label(ctx, 'f_', field)}: {old} {ctx.sym['arrow']} {new}")
        line.append("; ".join(parts) or ctx.t("task_changed"), style="dim")
    elif typ == "task.comment":
        line.append(ctx.short(_d(d.get("post")).get("text"), 120), style="dim")
    elif typ == "task.created":
        line.append(ctx.t("td_created"), style="dim")
    else:
        line.append(clean(typ), style="dim")
    return line


def _value_text(ctx: RenderContext, field: str, value: Any) -> str:
    if field == "crew" and value in (0, "0") and not isinstance(value, bool):  # as app.js fmtValue
        return ctx.t("crew_ordinary")
    if value in (None, "", []):
        return "—"
    if field == "status":
        return _status_label(ctx, "s_", value)
    if field == "priority":
        return _status_label(ctx, "p", value)
    if isinstance(value, (list, tuple)):
        return ", ".join(clean(v) for v in value)
    return ctx.short(value, 40)


# ---- tables ---------------------------------------------------------------------------------------
def _table(ctx: RenderContext, title: str | None = None) -> Table:
    return Table(box=_box(ctx), title=title, title_justify="left", title_style="bold", header_style="bold",
                 border_style="dim", show_edge=True, pad_edge=True, expand=False)


def _agent_status_style(status: Any) -> str:
    return {"working": theme.ACCENT, "error": theme.ERROR, "paused": theme.WARN, "retired": "dim strike"}.get(
        status if isinstance(status, str) else "", "dim")


def agents_table(ctx: RenderContext, agents: list[dict]) -> RenderableType:
    agents = [_d(a) for a in _list(agents) if isinstance(a, dict)]
    if not agents:
        return _out(ctx, info(ctx, ctx.t("no_agents")))
    agents.sort(key=lambda a: a.get("status") == "retired")
    wide = ctx.width >= 80
    table = _table(ctx)
    table.add_column(ctx.t("col_agent"), overflow="fold")
    if wide:
        table.add_column(ctx.t("col_role"), overflow="fold")
    table.add_column(ctx.t("col_status"), no_wrap=wide)
    if wide:
        table.add_column(ctx.t("col_tasks"), overflow="fold")
        table.add_column(ctx.t("col_tokens"), justify="right", no_wrap=True)
    table.add_column(ctx.t("col_cost"), justify="right", no_wrap=True)
    if wide and ctx.width >= 110:
        table.add_column(ctx.t("col_model"), overflow="fold", style="dim")
    for a in agents:
        name, status = a.get("name"), a.get("status")
        cell = Text(f"{ctx.sym['bullet']} ", style=theme.agent_style(name))
        cell.append(clean(name) or "?", style="dim" if status == "retired" else f"bold {theme.agent_style(name)}")
        role = clean(a.get("role"))
        if a.get("kind") == "external":
            role = f"{role} ({ctx.t('external')})" if role else ctx.t("external")
        # its running background jobs: ⚙2 after its tasks (after its status when the table has no tasks column)
        jobs = _int(a.get("jobs"))
        marker = f"{ctx.sym['job']}{jobs}" if jobs > 0 else ""
        row: list[RenderableType] = [cell]
        if wide:
            row.append(Text(role, style="dim" if status == "retired" else ""))
        state = Text(_status_label(ctx, "a_", status), style=_agent_status_style(status))
        if marker and not wide:
            state.append(" " + marker, style=theme.ACCENT)
        row.append(state)
        if wide:
            tasks = Text(", ".join(f"#{_int(i)}" for i in _list(a.get("open_tasks"))), style="dim")
            if marker:
                tasks.append((" " if tasks.plain else "") + marker, style=theme.ACCENT)
            row.append(tasks)
            up, down = fmt_tokens(a.get("tokens_in")), fmt_tokens(a.get("tokens_out"))
            row.append(Text(f"{ctx.sym['up']}{up} {ctx.sym['down']}{down}", style="dim"))
        row.append(Text(fmt_cost(a.get("cost_usd"))))
        if wide and ctx.width >= 110:
            row.append(Text(clean(a.get("model"))))
        table.add_row(*row)
    return _out(ctx, table)


def _process_names(names: Any) -> str:
    """"node.exe ×2, python.exe" (as the hub words them for the agents)."""
    counts: dict[str, int] = {}
    for name in _list(names):
        name = clean(name).strip()
        if name:
            counts[name] = counts.get(name, 0) + 1
    return ", ".join(f"{name} ×{n}" if n > 1 else name for name, n in counts.items())


def _job_state(ctx: RenderContext, job: dict) -> tuple[str, str]:
    """(text, style) of a job's state: running, how it ended, or that it was stopped or lost."""
    status = job.get("status")
    if status == "running":
        return ctx.t("job_running"), theme.ACCENT
    text = _job_result(ctx, job)
    if status == "lost":
        return text, theme.ERROR
    if status == "stopped":
        return text, theme.WARN if job.get("reason") == "lifetime" else "dim"
    code = job.get("exit_code")
    return text, theme.OK if code is None or _int(code, 1) == 0 else theme.ERROR


def jobs_table(ctx: RenderContext, jobs: list[dict]) -> RenderableType:
    """/jobs: the agents' background jobs (state "jobs": the running ones, then those that ended in the last hour):
    the job, its agent, its state (and for a running one how it went to the background), how long it ran, its
    command (and the processes it runs)."""
    jobs = [_d(j) for j in _list(jobs) if isinstance(j, dict)]
    if not jobs:
        return _out(ctx, info(ctx, ctx.t("jobs_none")))
    wide = ctx.width >= 80
    now = time.time()
    table = _table(ctx)
    table.add_column(ctx.t("col_job"), no_wrap=True)
    if wide:
        table.add_column(ctx.t("col_agent"), overflow="fold")
    table.add_column(ctx.t("col_state"), overflow="fold")
    if wide:
        table.add_column(ctx.t("col_time"), justify="right", no_wrap=True)
    table.add_column(ctx.t("col_command"), overflow="fold")
    for job in jobs:
        owner, running = job.get("owner"), job.get("status") == "running"
        label = clean(job.get("label")) or (f"j{_int(job.get('id'))}" if job.get("id") is not None else "?")
        cell = Text(label, style="bold" if running else "dim")
        if not wide:  # the agent under the job
            cell.append("\n" + first_name(owner), style=theme.agent_style(owner))
        row: list[RenderableType] = [cell]
        if wide:
            row.append(Text(clean(owner) or "?", style=theme.agent_style(owner)))
        text, style = _job_state(ctx, job)
        state = Text(text, style=style)
        silent_since = _float(job.get("silent_since")) if running else 0.0
        if silent_since:  # silent for more than jobs.SILENT_MINUTES: it may hang
            from ..jobs import fmt_duration

            state.append("\n" + prompts.t(ctx.lang, "job_silent", duration=fmt_duration(now - silent_since, ctx.lang)),
                         style=theme.WARN)
        if running and job.get("origin"):
            state.append("\n" + _status_label(ctx, "job_origin_", job.get("origin")), style="dim")
        row.append(state)
        if wide:
            started = _float(job.get("started_at"))
            ended = _float(job.get("ended_at")) or now
            row.append(Text(fmt_elapsed(ended - started) if started else "-", style="" if running else "dim"))
        command = Text(ctx.short(job.get("command"), 200) or "?", style="" if running else "dim")
        names = _process_names(job.get("processes"))
        if running and names:
            command.append("\n" + names, style="dim")
        if ctx.verbose and job.get("log"):
            command.append("\n" + clean(job.get("log")), style="dim")
        row.append(command)
        table.add_row(*row)
    return _out(ctx, Group(table, Text(ctx.t("jobs_hint"), style="dim")))


def job_output(ctx: RenderContext, text: Any) -> RenderableType:
    """`/jobs jN`: the hub's description of one job (the `jobs` tool's result: its command, state, processes, log
    and the end of its output): the first line after the job symbol, the rest under `  ⎿  `."""
    lines = clean(text).rstrip().split("\n")
    head = Text(f"{ctx.sym['job']} ", style=theme.ACCENT)
    head.append(lines[0], style="bold")
    rest = "\n".join(lines[1:])
    if not rest.strip():
        return _out(ctx, head)
    return _out(ctx, Group(head, _cont(ctx, _clipped_text(ctx, rest, 1000 if ctx.verbose else 200))))


def _session_status(ctx: RenderContext, s: dict) -> tuple[str, str]:
    goal = _d(s.get("goal"))
    if s.get("earlier_version"):   # made by an earlier version: never opened (docs/SPEC.md §17.2)
        return ctx.t("sess_earlier"), theme.WARN
    if s.get("config_error") or s.get("error"):
        return ctx.t("sess_error"), theme.ERROR
    if goal.get("status") == "done":
        return ctx.t("sess_done"), theme.OK
    if s.get("status") == "running":
        if s.get("paused"):   # a member's question waits for the user's answer, or another pause
            return ctx.t("sess_question" if s.get("pause_reason") == "question" else "sess_paused"), theme.WARN
        if s.get("wrap_up"):  # the user's wrap-up mode (as the launcher's card shows it)
            return ctx.t("sess_wrap_up"), theme.WARN
        return ctx.t("sess_running"), theme.ACCENT
    return ctx.t("sess_stopped"), "dim"


def sessions_table(ctx: RenderContext, sessions: list[dict], current: str | None = None) -> RenderableType:
    sessions = [_d(s) for s in _list(sessions) if isinstance(s, dict)]
    if not sessions:
        return _out(ctx, info(ctx, ctx.t("no_sessions")))
    wide = ctx.width >= 90
    table = _table(ctx)
    table.add_column("", no_wrap=True, width=len(ctx.sym["current"]))
    table.add_column(ctx.t("col_session"), overflow="fold")
    table.add_column(ctx.t("col_status"), overflow="fold")
    if wide:
        table.add_column(ctx.t("col_agents"), justify="right", no_wrap=True)
        table.add_column(ctx.t("col_tasks"), justify="right", no_wrap=True)
        table.add_column(ctx.t("col_spent"), justify="right", no_wrap=True)
        table.add_column(ctx.t("col_activity"), no_wrap=True, style="dim")
    for s in sessions:
        sid = clean(s.get("id"))
        mark = Text(ctx.sym["current"], style=theme.ACCENT) if current and s.get("id") == current else Text("")
        title = Text(clean(s.get("title")) or sid or "?", style="bold")
        if sid and sid != clean(s.get("title")):
            title.append(f"  {sid}", style="dim")
        if s.get("via") == API_VIA:   # created through the HTTP API v1: its client's job, which -c passes over
            title.append(f" · {ctx.t('sess_api')}", style="dim")
        goal = _d(s.get("goal"))
        if goal.get("title"):
            title.append("\n" + ctx.short(goal.get("title"), 120), style="dim")
        label, style = _session_status(ctx, s)
        row: list[RenderableType] = [mark, title, Text(label, style=style)]
        if wide:
            agents, tasks = _d(s.get("agents")), _d(s.get("tasks"))
            row.append(Text(f"{_int(agents.get('working'))}/{_int(agents.get('total'))}"))
            row.append(Text(f"{_int(tasks.get('done'))}/{_int(tasks.get('total'))}"))
            budget = _float(s.get("max_cost_usd"))
            spent = fmt_cost(s.get("spent_usd")) + (f"/{fmt_cost(budget)}" if budget > 0 else "")
            row.append(Text(spent))
            row.append(Text(_ago(ctx, s.get("last_activity") or s.get("created_at"))))
        table.add_row(*row)
    return _out(ctx, table)


def cost_table(ctx: RenderContext, state: dict) -> RenderableType:
    """Tokens and cost per agent; total against the budget (state = /api/state)."""
    state = _d(state)
    swarm = _d(state.get("swarm"))
    agents = sorted((_d(a) for a in _list(state.get("agents")) if isinstance(a, dict)),
                    key=lambda a: -_float(a.get("cost_usd")))
    wide = ctx.width >= 60
    table = _table(ctx)
    table.add_column(ctx.t("col_agent"), overflow="fold")
    if wide:
        table.add_column(ctx.t("col_in"), justify="right", no_wrap=True)
        table.add_column(ctx.t("col_out"), justify="right", no_wrap=True)
    table.add_column(ctx.t("col_cost"), justify="right", no_wrap=True)
    total_in = total_out = 0
    total_cost = 0.0
    for a in agents:
        total_in += _int(a.get("tokens_in"))
        total_out += _int(a.get("tokens_out"))
        total_cost += _float(a.get("cost_usd"))
        name = Text(clean(a.get("name")) or "?", style=theme.agent_style(a.get("name")))
        if wide and a.get("model"):
            name.append(f"  {clean(a.get('model'))}", style="dim")
        row: list[RenderableType] = [name]
        if wide:
            row += [Text(fmt_tokens(a.get("tokens_in"))), Text(fmt_tokens(a.get("tokens_out")))]
        row.append(Text(fmt_cost(a.get("cost_usd"))))
        table.add_row(*row)
    spent = _float(swarm.get("spent_usd"), total_cost) if "spent_usd" in swarm else total_cost
    table.add_section()
    footer: list[RenderableType] = [Text(ctx.t("total"), style="bold")]
    if wide:
        footer += [Text(fmt_tokens(total_in), style="bold"), Text(fmt_tokens(total_out), style="bold")]
    footer.append(Text(fmt_cost(spent), style="bold"))
    table.add_row(*footer)
    budget = _float(_d(swarm.get("limits")).get("max_cost_usd"))
    if budget > 0:
        pct = int(round(spent / budget * 100))
        style = theme.ERROR if pct >= 100 else theme.WARN if pct >= 80 else "dim"
        note = Text(ctx.t("spent_of", spent=fmt_cost(spent), budget=fmt_cost(budget), pct=pct), style=style)
    else:
        note = Text(ctx.t("spent_unlimited", spent=fmt_cost(spent)), style="dim")
    return _out(ctx, Group(table, note))


def missing_prices(profile: dict) -> list[str]:
    """The price fields whose tokens a profile of the public settings view counts as $0 (its price_source "none" or
    "partial"); [] otherwise, for the scripted provider and for an older hub without price_source."""
    profile = _d(profile)
    if profile.get("price_source") not in ("none", "partial") or profile.get("provider") == "scripted":
        return []
    return [name for name in ("input_price", "output_price") if profile.get(name) is None]


def _price_state(ctx: RenderContext, profile: dict) -> Text:
    """The Prices cell: $in/$out of the profile, built-in, free, or (warn) what is missing; "" without price_source."""
    source = profile.get("price_source")
    missing = missing_prices(profile)
    if missing:
        key = "price_partial" if source == "partial" else "price_none"
        return Text(ctx.t(key, fields=", ".join(missing)), style=theme.WARN)
    if profile.get("provider") == "scripted":
        return Text("")
    if source == "profile":
        return Text(f"${_float(profile.get('input_price')):g}/${_float(profile.get('output_price')):g}")
    if source in ("table", "free"):
        return Text(ctx.t("price_" + source), style="dim")
    return Text("")


def models_table(ctx: RenderContext, settings: dict) -> RenderableType:
    """Model profiles of a public settings view (GET /api/settings -> "settings"): ✓ default, model,
    provider, prices and key state (never the key itself)."""
    settings = _d(settings)
    models = _d(settings.get("models"))
    default = _d(settings.get("agents")).get("default_model") or "default"
    if not models:
        return _out(ctx, info(ctx, ctx.t("mt_none")))
    table = _table(ctx, ctx.t("mt_title"))
    table.add_column("", no_wrap=True)
    table.add_column(ctx.t("col_profile"), overflow="fold")
    table.add_column(ctx.t("col_model"), overflow="fold")
    if ctx.width >= 80:
        table.add_column(ctx.t("col_provider"), overflow="fold", style="dim")
    table.add_column(ctx.t("col_prices"), overflow="fold")
    table.add_column(ctx.t("col_key"), overflow="fold")
    for name, profile in models.items():
        profile = _d(profile)
        mark = Text(ctx.sym["check"], style=theme.OK) if name == default else Text("")
        row: list[RenderableType] = [mark, Text(clean(name), style="bold" if name == default else ""),
                                     Text(clean(profile.get("model")))]
        if ctx.width >= 80:
            provider = clean(profile.get("provider"))
            if profile.get("base_url"):
                provider += f" {ctx.sym['dot']} {clean(profile.get('base_url'))}"
            row.append(Text(provider))
        row.append(_price_state(ctx, profile))
        row.append(_key_state(ctx, profile))
        table.add_row(*row)
    return _out(ctx, table)


def roles_table(ctx: RenderContext, catalog: list[dict]) -> RenderableType:
    """/roles: the role catalog [{key, name, description, model, builtin}] (GET /api/roles "roles"): the name, the
    model profile of the role and the first sentence of its description."""
    items = [_d(r) for r in _list(catalog) if isinstance(r, dict)]
    if not items:
        return _out(ctx, info(ctx, ctx.t("no_roles")))
    wide = ctx.width >= 80
    table = _table(ctx, ctx.t("roles_title"))
    table.add_column(ctx.t("col_role"), overflow="fold")
    if wide:
        table.add_column(ctx.t("col_model"), overflow="fold", style="dim")
    table.add_column(ctx.t("col_description"), overflow="fold")
    for role in items:
        row: list[RenderableType] = [Text(clean(role.get("name")) or clean(role.get("key")) or "?", style="bold")]
        if wide:
            row.append(Text(clean(role.get("model"))))
        row.append(Text(roles.summary(clean(role.get("description"))), style="dim"))
        table.add_row(*row)
    return _out(ctx, Group(table, Text(ctx.t("roles_hint"), style="dim")))


def role_detail(ctx: RenderContext, role: dict) -> RenderableType:
    """/roles Role: a panel with the role's name, its full description, extra instructions and model profile."""
    role = _d(role)
    title = Text(clean(role.get("name")) or clean(role.get("key")) or "?", style=f"bold {theme.ACCENT}")
    if role.get("builtin"):
        title.append(f" {ctx.sym['dot']} {ctx.t('builtin_role')}", style="dim")
    rows: list[RenderableType] = [_markdown(ctx, role.get("description") or "—")]
    if role.get("instructions"):
        rows += [Text(""), Text(ctx.t("role_instructions", text=clean(role.get("instructions"))), style="dim")]
    if role.get("model"):
        rows += [Text(""), Text(ctx.t("role_model", model=clean(role.get("model"))), style="dim")]
    if _names(role.get("skills")):   # attached from the library to a session with a member of the role
        rows += [Text(""), Text(ctx.t("role_skills", names=", ".join(_names(role.get("skills")))), style="dim")]
    return _out(ctx, Panel(Group(*rows), title=title, title_align="left", box=_box(ctx), border_style=theme.ACCENT,
                           padding=(0, 1)))


# ---- skills (docs/SPEC.md §19) ----------------------------------------------------------------------
_DEPS_STYLE = {"ready": theme.OK, "installing": theme.WARN, "failed": theme.ERROR}
SKILL_MD_LINES = 40   # /skills show: the start of SKILL.md


def _skill_packages(ctx: RenderContext, deps: Any) -> Text:
    """The Packages cell: one line per ecosystem, "python: ready", the error or the reason under a failed or manual
    one ("-" for a skill without manifests)."""
    out = Text()
    for state in _list(deps):
        state = _d(state)
        if not state:
            continue
        status = clean(state.get("status"))
        if out:
            out.append("\n")
        out.append(f"{clean(state.get('ecosystem')) or '?'}: ", style="dim")
        out.append(_deps_word(ctx, status), style=_DEPS_STYLE.get(status, "dim"))
        if status == "installing" and (state.get("queued") or state.get("other_process")):
            out.append(f" {ctx.sym['ellipsis']}", style="dim")
        detail = ctx.short(state.get("error"), 120) if status == "failed" else (
            "" if status in _DEPS_STYLE else ctx.short(_deps_reason(state.get("reason")), 120))
        if detail:
            out.append("\n" + detail, style=theme.ERROR if status == "failed" else "dim")
    return out if out else Text("-", style="dim")


def _library_word(ctx: RenderContext, status: Any) -> tuple[str, str]:
    status = clean(status)
    if status not in ("pending", "saved", "rejected"):
        return "-", "dim"
    return ctx.t("skill_lib_" + status), {"pending": theme.WARN, "saved": theme.OK}.get(status, "dim")


def skills_table(ctx: RenderContext, skills: list[dict]) -> RenderableType:
    """/skills: the session's attached skills (state "skills"): the name and description, where it came from (and a
    member's proposal's owner), its library decision, the roles it was attached for and its packages."""
    items = [_d(s) for s in _list(skills) if isinstance(s, dict)]
    if not items:
        return _out(ctx, info(ctx, ctx.t("skills_none")))
    wide = ctx.width >= 80
    table = _table(ctx)
    table.add_column(ctx.t("col_skill"), overflow="fold")
    table.add_column(ctx.t("col_from"), overflow="fold")
    table.add_column(ctx.t("col_library"), overflow="fold")
    if wide:
        table.add_column(ctx.t("col_roles"), overflow="fold", style="dim")
    table.add_column(ctx.t("col_packages"), overflow="fold")
    for skill in items:
        cell = Text(clean(skill.get("name")) or "?", style="bold")
        if skill.get("manual"):
            cell.append(f" {ctx.sym['dot']} {ctx.t('skill_manual')}", style="dim")
        if skill.get("description"):
            cell.append("\n" + ctx.short(skill.get("description"), 160), style="dim")
        frm = Text(clean(skill.get("from")) or "?")
        if skill.get("from") == "agent" and skill.get("owner"):
            frm.append("\n" + first_name(skill.get("owner")), style=theme.agent_style(clean(skill.get("owner"))))
        word, style = _library_word(ctx, skill.get("library"))
        library = Text(word, style=style)
        if skill.get("comment") and skill.get("library") == "rejected":
            library.append("\n" + ctx.short(skill.get("comment"), 120), style="dim")
        row: list[RenderableType] = [cell, frm, library]
        if wide:
            row.append(Text(", ".join(_names(skill.get("roles"))) or "-"))
        row.append(_skill_packages(ctx, skill.get("deps")))
        table.add_row(*row)
    return _out(ctx, Group(table, Text(ctx.t("skills_hint"), style="dim")))


def skills_next(ctx: RenderContext, names: list[str]) -> RenderableType:
    """/skills without a session: what the next new session gets attached (`--skill`, /skills add)."""
    if not names:
        return _out(ctx, info(ctx, ctx.t("skills_next_none")))
    return _out(ctx, info(ctx, ctx.t("skills_next", names=", ".join(clean(n) for n in names))))


def skill_refs(data: dict) -> list[tuple[dict, str, str]]:
    """The skills GET /api/skills offers to attach as (entry, origin, the reference that attaches it): the library's
    (a bare name), the host's library inside the sandbox, Claude Code's (`claude-user:pdf`)."""
    data = _d(data)
    rows = [(_d(e), "library") for e in _list(data.get("library"))]
    rows += [(_d(e), "host-library") for e in _list(data.get("host"))]
    rows += [(_d(e), clean(_d(e).get("origin")) or "claude-user") for e in _list(data.get("claude"))]
    out = []
    for entry, origin in rows:
        name = clean(entry.get("name")) or "?"
        out.append((entry, origin, name if origin == "library" else f"{origin}:{name}"))
    return out


def skills_library(ctx: RenderContext, data: dict) -> RenderableType:
    """/skills lib: the library, the host's library (in the sandbox) and Claude Code's skills, each with what
    attaches it and its marks (attached here, changed outside DreamTeam, writable by the agents)."""
    data = _d(data)
    rows = skill_refs(data)
    title = ctx.t("skills_lib_title", dir=clean(data.get("library_dir")) or "?")
    if not rows:
        return _out(ctx, Group(Text(title, style="bold"), info(ctx, ctx.t("skills_lib_empty"))))
    attached = {clean(_d(s).get("name")) for s in _list(data.get("attached"))}
    table = _table(ctx, title)
    table.add_column(ctx.t("col_skill"), overflow="fold")
    table.add_column(ctx.t("col_description"), overflow="fold")
    for entry, origin, ref in rows:
        cell = Text(ref, style="bold")
        marks = [ctx.t("skill_attached_mark")] if origin == "library" and clean(entry.get("name")) in attached else []
        if entry.get("changed_outside"):
            marks.append(ctx.t("skill_changed_outside"))
        if entry.get("agent_writable"):
            marks.append(ctx.t("skill_agent_writable"))
        if marks:   # (a copy someone else can change is worth a look before attaching it)
            warn = entry.get("changed_outside") or entry.get("agent_writable")
            cell.append("\n" + ", ".join(marks), style=theme.WARN if warn else "dim")
        text = Text(ctx.short(entry.get("error"), 200), style=theme.ERROR) if entry.get("error") else Text(
            ctx.short(entry.get("description"), 200), style="dim")
        table.add_row(cell, text)
    return _out(ctx, Group(table, Text(ctx.t("skills_lib_hint"), style="dim")))


def skill_deps_preview(ctx: RenderContext, deps: Any, install: Any = None, proposal: bool = False) -> str:
    """What attaching a skill installs (its `deps` {python|node: {files, packages, unsupported?}}; `install` the
    settings' switches; `proposal`: a skill agents can write, under install.proposals) — "" without manifests. As the web
    pages' Skills.previewLine."""
    deps, install = _d(deps), _d(install) if install is not None else None
    found = [eco for eco in ("python", "node") if _d(deps.get(eco))]
    if not found:
        return ""
    if install is not None and (install.get("enabled") is False or (proposal and install.get("proposals") is False)):
        return ctx.t("skp_off")
    parts, installs = [], False
    for eco in found:
        d = _d(deps[eco])
        files = ", ".join(_names(d.get("files")))
        if d.get("unsupported"):
            parts.append(ctx.t("skp_unsupported", files=files, reason=clean(d.get("unsupported"))))
        elif _names(d.get("packages")):
            names = _names(d.get("packages"))
            shown = ", ".join(names[:8]) + (", " + ctx.sym["ellipsis"] if len(names) > 8 else "")
            parts.append(ctx.t("skp_preview", packages=shown, files=files))
            installs = True
    if installs:
        parts.append(ctx.t("skp_trust"))
    return " ".join(parts)


def skill_states_preview(ctx: RenderContext, states: Any) -> str:
    """The same line from the snapshot's deps states of an attached skill (a proposal waiting for the library
    decision): off when its installation is switched off, the manual reason of an unsupported manifest."""
    states = [_d(s) for s in _list(states) if isinstance(s, dict)]
    if any(s.get("status") == "off" for s in states):
        return ctx.t("skp_off")
    deps: dict[str, dict] = {}
    for s in states:
        manual = s.get("status") in ("unsupported", "unavailable")
        deps[clean(s.get("ecosystem"))] = {"files": _names(s.get("files")), "packages": _names(s.get("packages")),
                                           **({"unsupported": _deps_reason(s.get("reason")) or "?"} if manual else {})}
    return skill_deps_preview(ctx, deps)


def skill_detail(ctx: RenderContext, data: dict, where: str) -> RenderableType:
    """/skills show X: a panel with the skill's description, its files, what its packages need and the start of its
    SKILL.md (as text: the swarm's skills are read by the agents, not rendered)."""
    data = _d(data)
    title = Text(clean(data.get("name")) or "?", style=f"bold {theme.ACCENT}")
    title.append(f" {ctx.sym['dot']} {clean(where)}", style="dim")
    rows: list[RenderableType] = [Text(clean(data.get("description")) or "—")]
    files = [clean(_d(f).get("path")) for f in _list(data.get("files_list")) if isinstance(f, dict)]
    if files:
        shown = ", ".join(files[:50]) + (" " + ctx.sym["ellipsis"] if len(files) > 50 else "")
        rows.append(Text(ctx.t("skill_files", n=len(files), files=shown), style="dim"))
    # a source agents can write (a member's proposal, the workspace's .claude/skills) is under install_proposals; a
    # library entry imported from there (origin claude-project) is the user's own, as on the web pages
    agent = data.get("from") in ("agent", "claude-project") or bool(data.get("agent_writable"))
    preview = skill_deps_preview(ctx, data.get("deps"), data.get("install"), proposal=agent)
    if preview:
        rows.append(Text(preview, style=theme.WARN))
    text = clean(data.get("skill_md")).rstrip()
    if text:
        rows += [Text(""), _clipped_text(ctx, text, SKILL_MD_LINES)]
    return _out(ctx, Panel(Group(*rows), title=title, title_align="left", box=_box(ctx), border_style=theme.ACCENT,
                           padding=(0, 1)))


def skill_md_body(text: str) -> str:
    """SKILL.md without its YAML front matter (the name and description are shown already) and leading blank lines;
    an unclosed block stays (it is not front matter)."""
    lines = clean(text).splitlines()
    if lines and lines[0].strip() == "---":
        end = next((i for i, line in enumerate(lines[1:], 1) if line.strip() == "---"), None)
        if end is not None:
            lines = lines[end + 1:]
    while lines and not lines[0].strip():
        lines.pop(0)
    return "\n".join(lines)


def skills_pending(ctx: RenderContext, sid: str, attached: list[dict], *, other: bool = False) -> RenderableType:
    """/skills pending: a session's members' proposals waiting for the library decision (also of a stopped one).
    `other`: not the attached session, so the commands it shows name it (`--session`)."""
    items = [_d(s) for s in _list(attached) if isinstance(s, dict) and _d(s).get("library") == "pending"]
    if not items:
        return _out(ctx, info(ctx, ctx.t("skills_pending_none", id=clean(sid))))
    title = ctx.t("skills_pending_title_other" if other else "skills_pending_title", id=clean(sid))
    rows: list[RenderableType] = [Text(title, style=f"bold {theme.WARN}")]
    for skill in items:
        body = Text(clean(skill.get("name")) or "?", style="bold")
        if skill.get("owner"):
            body.append(f" {ctx.sym['dot']} {first_name(skill.get('owner'))}", style=theme.agent_style(
                clean(skill.get("owner"))))
        if skill.get("description"):
            body.append(f" {ctx.sym['dot']} {ctx.short(skill.get('description'), 200)}", style="dim")
        rows.append(_line(ctx, ctx.sym["bullet"], theme.WARN, body))
    return _out(ctx, Group(*rows))


def skill_log(ctx: RenderContext, data: dict) -> RenderableType:
    """/skills log X: the install log's path and its end."""
    data = _d(data)
    head = Text(f"{clean(data.get('name'))} {ctx.sym['dot']} {clean(data.get('ecosystem'))}: ", style="bold")
    status = clean(data.get("status"))
    head.append(_deps_word(ctx, status), style=_DEPS_STYLE.get(status, "dim"))
    rows: list[RenderableType] = [head, Text(clean(data.get("path")), style="dim")]
    text = clean(data.get("log")).rstrip()
    rows.append(Text(text) if text else Text(ctx.t("skill_log_empty"), style="dim"))
    return _out(ctx, Group(*rows))


def _key_state(ctx: RenderContext, profile: dict) -> Text:
    env = clean(profile.get("api_key_env"))
    if profile.get("api_key_set"):
        return Text(ctx.t("key_set", hint=clean(profile.get("api_key_hint"))).strip(), style=theme.OK)
    if env:
        ok = bool(profile.get("api_key_env_set"))
        return Text(ctx.t("key_env" if ok else "key_env_missing", env=env), style=theme.OK if ok else theme.WARN)
    if profile.get("provider") == "scripted":
        return Text(ctx.t("key_not_needed"), style="dim")
    return Text(ctx.t("key_none"), style=theme.WARN)


def status_report(ctx: RenderContext, info: dict) -> RenderableType:  # `info` shadows info() here
    """`/status`: version, home, web, session, workspace, goal, models, language, agents, jobs, tracing (keys of
    `info`; others are listed after them as they are). Values may be plain or structured: session / goal dicts,
    agents {total, working}, jobs {running, ids}, models [{name, model, default}], budget {spent, limit},
    booleans."""
    data = _d(info)
    grid = Table.grid(padding=(0, 2))
    grid.add_column(style="dim", no_wrap=True)
    grid.add_column(overflow="fold")
    order = ("version", "home", "web", "hub", "session", "workspace", "goal", "models", "model", "language",
             "agents", "jobs", "budget", "network", "clarify", "question", "tracing", "verbosity", "connected")
    for key in order + tuple(k for k in data if k not in order):
        if key not in data or data[key] is None:
            continue
        label = ctx.t("sr_" + key)
        grid.add_row(clean(key) if label == "sr_" + key else label, _status_value(ctx, key, data[key]))
    return _out(ctx, Group(Text(ctx.t("sr_title"), style="bold"), Padding(grid, (0, 0, 0, 2))))


def _status_value(ctx: RenderContext, key: str, value: Any) -> Text:
    s = ctx.sym
    if isinstance(value, bool):
        if key == "connected":
            return Text(ctx.t("connected" if value else "disconnected"), style=theme.OK if value else theme.WARN)
        return Text(ctx.t("on" if value else "off"), style=theme.OK if value else "dim")
    if key == "session" and isinstance(value, dict):
        label, style = _session_status(ctx, value)
        out = Text(clean(value.get("title") or value.get("id")) or "?", style="bold")
        if value.get("id") and value.get("title") and value.get("id") != value.get("title"):
            out.append(f" ({clean(value.get('id'))})", style="dim")
        out.append_text(_sep(ctx)).append(label, style=style)
        return out
    if key == "goal" and isinstance(value, dict):
        out = Text(clean(value.get("title")) or "—")
        if value.get("status"):
            done = value.get("status") == "done"
            label = _status_label(ctx, "goal_", value.get("status"))   # "Цель достигнута" is a panel title
            out.append_text(_sep(ctx)).append(label[:1].lower() + label[1:], style=theme.OK if done else "dim")
        return out
    if key == "agents" and isinstance(value, dict):
        out = Text(ctx.tn("n_agents", _int(value.get("total"))))
        if _int(value.get("working")):
            out.append(f" ({ctx.t('working_n', n=_int(value.get('working')))})", style=theme.ACCENT)
        return out
    if key == "agents" and isinstance(value, (list, tuple)):
        names = [clean(_d(a).get("name") if isinstance(a, dict) else a) for a in value]
        return Text(f"{len(names)}: " + ", ".join(names) if names else "0")
    if key == "jobs" and isinstance(value, dict):  # {running, ids}: "2 работают (j3, j5)"
        running = _int(value.get("running"))
        out = Text(ctx.tn("n_jobs_running", running), style=theme.ACCENT if running else "")
        ids = [clean(i) for i in _list(value.get("ids")) if clean(i)]
        if ids:
            out.append(f" ({', '.join(ids)})", style="dim")
        return out
    if key == "models" and isinstance(value, (list, tuple)):
        parts = []
        for m in value:
            if isinstance(m, dict):
                text = clean(m.get("name")) + (f" ({clean(m.get('model'))})" if m.get("model") else "")
                parts.append(text + (f" {s['check']}" if m.get("default") else ""))
            else:
                parts.append(clean(m))
        return Text(", ".join(parts))
    if key == "models" and isinstance(value, dict):
        return Text(", ".join(clean(k) for k in value))
    if key == "budget" and isinstance(value, dict):
        spent, limit = _float(value.get("spent")), _float(value.get("limit"))
        return Text(fmt_cost(spent) + (f" / {fmt_cost(limit)}" if limit > 0 else f" ({ctx.t('unlimited')})"))
    if key == "network" and isinstance(value, dict):  # the snapshot's {"mode", "isolation"} (docs/SPEC.md §7.2)
        if value.get("mode") != "off":
            return Text(ctx.t("net_on"), style="dim")
        kind = value.get("isolation")
        label = ctx.t(f"net_off_{kind}") if kind in ("docker", "netns", "env", "container") else ctx.t("net_off")
        return Text(label, style=theme.WARN)
    if key == "verbosity" and isinstance(value, str):
        return Text(_status_label(ctx, "verbosity_", value))
    if key == "question":   # "Анна Смирнова, #12: «…»": the swarm waits for the user's answer to it
        return Text(clean(value), style=theme.WARN)
    return Text(clean(value))


# ---- traces ---------------------------------------------------------------------------------------
def _trace_status_style(status: Any) -> str:
    return {"done": theme.OK, "running": theme.ACCENT, "error": theme.ERROR, "refusal": theme.ERROR,
            "interrupted": theme.WARN, "step_limit": theme.WARN, "paused": theme.WARN}.get(
        status if isinstance(status, str) else "", "dim")


def _trace_stats(ctx: RenderContext, tr: dict) -> list[str]:
    s = ctx.sym
    if tr.get("kind") == "external":
        return [ctx.t("tr_external"), ctx.tn("n_tools", _int(tr.get("tool_calls"))), fmt_ms(tr.get("duration_ms"))]
    prompt = _int(tr.get("input_tokens")) + _int(tr.get("cache_read_tokens")) + _int(tr.get("cache_write_tokens"))
    parts = [ctx.tn("n_steps", _int(tr.get("steps"))), f"{_int(tr.get('llm_calls'))} LLM",
             ctx.tn("n_tools", _int(tr.get("tool_calls")))]
    if _int(tr.get("errors")):
        parts.append(ctx.tn("n_errors", _int(tr.get("errors"))))
    parts += [fmt_ms(tr.get("duration_ms")),
              f"{s['up']} {fmt_tokens(prompt)} {s['down']} {fmt_tokens(tr.get('output_tokens'))}",
              fmt_cost(tr.get("cost_usd"), 4)]
    return parts


def _trace_head(ctx: RenderContext, tr: dict, title: bool = False) -> Table:
    status = tr.get("status")
    tid = clean(tr.get("id")) or "?"
    body = Text((ctx.t("tr_title", id=tid) if title else f"#{tid}") + " ", style="bold")
    agent = tr.get("agent")
    body.append(clean(agent) or "?", style=f"bold {theme.agent_style(agent)}")
    body.append_text(_sep(ctx))
    body.append(_status_label(ctx, "tr_", status), style=_trace_status_style(status))
    for part in _trace_stats(ctx, tr):
        body.append_text(_sep(ctx)).append(part, style="dim")
    tasks = [f"#{_int(i)}" for i in _list(tr.get("tasks"))]
    if tasks:
        body.append_text(_sep(ctx)).append(f"{ctx.t('tr_tasks')} {', '.join(tasks)}", style="dim")
    if tr.get("started_at") and not title:
        body.append_text(_sep(ctx)).append(_clock(tr.get("started_at"), True), style="dim")
    return _line(ctx, ctx.sym["bullet"], _trace_status_style(status), body)


def traces_list(ctx: RenderContext, traces: list[dict]) -> RenderableType:
    traces = [_d(tr) for tr in _list(traces) if isinstance(tr, dict)]
    if not traces:
        return _out(ctx, info(ctx, ctx.t("tr_none")))
    rows: list[RenderableType] = []
    for tr in traces:
        rows.append(_trace_head(ctx, tr))
        if ctx.verbose and tr.get("trigger"):
            rows.append(_cont(ctx, _one(ctx, f"{ctx.t('tr_woke')}: {_first_line(tr.get('trigger'))}", "dim")))
        if tr.get("outcome"):
            rows.append(_cont(ctx, _one(ctx, tr.get("outcome"), "dim")))
    rows.append(Text(ctx.t("tr_hint"), style="dim"))
    return _out(ctx, Group(*rows))


def trace_detail(ctx: RenderContext, trace: dict) -> RenderableType:
    """Header and the spans as ⏺/⎿ lines (llm: tokens, cost, stop reason, tool calls)."""
    trace = _d(trace)
    if not trace or (trace.get("error") and not trace.get("id")):  # an API error body
        return error(ctx, clean(trace.get("error")) or ctx.t("tr_none"))
    rows: list[RenderableType] = [_trace_head(ctx, trace, title=True)]
    times = ctx.t("tr_started", start=_clock(trace.get("started_at"), True), end=_clock(trace.get("ended_at"), True))
    if trace.get("model"):
        times += f" {ctx.sym['dot']} {ctx.t('model')}: {clean(trace.get('model'))}"
    rows.append(Padding(Text(times, style="dim"), (0, 0, 0, 2)))
    if trace.get("trigger"):
        rows.append(Padding(Text(ctx.t("tr_woke") + ":", style="bold"), (1, 0, 0, 2)))
        rows.append(Padding(_clipped_text(ctx, trace.get("trigger"), 30 if ctx.verbose else 6, "dim"), (0, 0, 0, 4)))
    rows.append(Text(""))
    for span in _list(trace.get("spans")):
        if isinstance(span, dict):
            rows += _span_rows(ctx, span, trace.get("agent"))
    if trace.get("outcome"):
        outcome = Text(f"{ctx.t('tr_outcome')}: {clean(trace.get('outcome'))}", style="bold")
        rows += [Text(""), _line(ctx, ctx.sym["cont"], "dim", outcome)]
    return _out(ctx, Group(*rows))


def _span_rows(ctx: RenderContext, span: dict, agent: Any) -> list[RenderableType]:
    s = ctx.sym
    kind, name, status = span.get("kind"), clean(span.get("name")), span.get("status")
    meta, out, inp = _d(span.get("meta")), span.get("output"), span.get("input")
    tag = Text(f"  #{clean(span.get('id'))}", style="dim") if span.get("id") is not None else Text("")
    step = Text(f"[{_int(span.get('step'))}] ", style="dim")
    lines = 6 if ctx.verbose else 2
    err_style = theme.ERROR if status == "error" else ""
    rows: list[RenderableType] = []
    if kind == "llm":
        body = step.copy()
        body.append(name or "llm", style=f"bold {err_style}".strip())
        usage = _d(span.get("usage"))
        parts = [fmt_ms(span.get("duration_ms"))]
        if usage:
            prompt = sum(_int(usage.get(k)) for k in ("input_tokens", "cache_read_tokens", "cache_write_tokens"))
            parts.append(f"{s['up']} {fmt_tokens(prompt)} {s['down']} {fmt_tokens(usage.get('output_tokens'))}")
            parts.append(fmt_cost(span.get("cost_usd"), 4))
        if meta.get("purpose") == "compaction":
            parts.append(ctx.t("compacted"))
        stop = _d(out).get("stop_reason") or meta.get("stop_reason")
        if stop:
            parts.append(f"stop={clean(stop)}")
        for part in parts:
            body.append_text(_sep(ctx)).append(part, style="dim")
        body.append_text(tag)
        rows.append(_line(ctx, s["bullet"], err_style or theme.agent_style(agent), body))
        o = _d(out)
        if o.get("thinking"):
            rows.append(_cont(ctx, _clipped_text(ctx, o.get("thinking"), lines, "dim italic")))
        if o.get("text"):
            rows.append(_cont(ctx, _clipped_text(ctx, o.get("text"), lines)))
        for call in _list(o.get("tool_calls")):
            call = _d(call)
            text = tool_call_text(ctx, call.get("name"), call.get("arguments"))
            rows.append(_cont(ctx, Text(f"{s['arrow']} {text}", style=theme.INFO)))
    elif kind == "tool":
        body = step.copy()
        body.append(tool_call_text(ctx, name, inp), style=f"bold {err_style}".strip())
        body.append_text(_sep(ctx)).append(fmt_ms(span.get("duration_ms")), style="dim")
        body.append_text(tag)
        rows.append(_line(ctx, s["bullet"], err_style or theme.INFO, body))
        result = _clipped_text(ctx, out, lines, err_style or "dim") if ctx.verbose else \
            _one(ctx, _first_line(out) or ctx.t("empty"), err_style or "dim")
        rows.append(_cont(ctx, result))
    else:
        symbol = {"input": s["alarm"] if name in ("wake", "incoming") else s["nudge"],
                  "compaction": s["spark"]}.get(kind if isinstance(kind, str) else "", s["dot"])
        body = step.copy()
        body.append(f"{clean(kind) or '?'}/{name}: ", style=err_style or "dim")
        text = out if out not in (None, "") else inp
        body.append(ctx.short(_first_line(text) if not isinstance(text, (dict, list)) else text, 200),
                    style=err_style or "dim")
        body.append_text(tag)
        rows.append(_line(ctx, symbol, err_style or "dim", body))
    if span.get("error"):
        retry = f" ({ctx.t('retry_in', s=clean(meta.get('retry_in')))})" if meta.get("retry_in") else ""
        rows.append(_cont(ctx, Text(ctx.short(span.get("error"), 600) + retry, style=theme.ERROR)))
    return rows


def _json_block(ctx: RenderContext, value: Any, limit: int = 20000) -> RenderableType:
    if isinstance(value, str):
        text = clean(value)
        if len(text) > limit:
            text = text[:limit] + "\n" + ctx.t("chars_more", n=len(text) - limit)
        return Text(text)
    try:
        text = json.dumps(value, ensure_ascii=False, indent=2, default=str)
    except (TypeError, ValueError):
        text = str(value)
    text = clean(text)
    if len(text) > limit:
        return Text(text[:limit] + "\n" + ctx.t("chars_more", n=len(text) - limit))
    return Syntax(text, "json", theme=theme.CODE_THEME, background_color="default", word_wrap=True)


def span_detail(ctx: RenderContext, span: dict) -> RenderableType:
    span = _d(span)
    if not span or (span.get("error") and span.get("id") is None):  # an API error body
        return error(ctx, clean(span.get("error")) or ctx.t("tr_none"))
    s = ctx.sym
    kind, status = span.get("kind"), span.get("status")
    head = Text(ctx.t("span_title", id=clean(span.get("id")) or "?", trace=clean(span.get("trace_id")) or "?"),
                style="bold")
    agent = span.get("agent")
    if agent:
        head.append_text(_sep(ctx)).append(clean(agent), style=f"bold {theme.agent_style(agent)}")
    head.append_text(_sep(ctx)).append(ctx.t("span_step", n=_int(span.get("step"))), style="dim")
    sub = Text(f"{clean(kind) or '?'} {clean(span.get('name'))}".strip(), style="bold")
    sub.append_text(_sep(ctx)).append(clean(status) or "?", style=_trace_status_style(
        "done" if status == "ok" else status))
    sub.append_text(_sep(ctx)).append(fmt_ms(span.get("duration_ms")), style="dim")
    sub.append_text(_sep(ctx)).append(_clock(span.get("started_at"), True), style="dim")
    rows: list[RenderableType] = [head, sub]
    usage = _d(span.get("usage"))
    if usage:
        prompt = sum(_int(usage.get(k)) for k in ("input_tokens", "cache_read_tokens", "cache_write_tokens"))
        rows.append(Text(f"{ctx.t('span_usage')}: {s['up']} {fmt_tokens(prompt)} {s['down']} "
                         f"{fmt_tokens(usage.get('output_tokens'))} "
                         f"(cache {fmt_tokens(usage.get('cache_read_tokens'))}) "
                         f"{s['dot']} {fmt_cost(span.get('cost_usd'), 4)}", style="dim"))
    meta = _d(span.get("meta"))
    if meta:
        rows.append(Text(f"{ctx.t('span_meta')}: {ctx.short(meta, 400)}", style="dim"))

    def section(key: str, body: RenderableType, style: str = "bold") -> None:
        rows.extend([Text(""), Text(ctx.t(key), style=style), Padding(body, (0, 0, 0, 2))])

    inp, out = span.get("input"), span.get("output")
    if kind == "llm":
        req = _d(inp)
        rows.append(Text(ctx.t("span_request", n=_int(req.get("messages")), epoch=_int(req.get("epoch")),
                               id=clean(span.get("id"))), style="dim"))
        inp = req.get("extra") or None
        o = _d(out)
        if o.get("thinking"):
            section("span_thinking", _clipped_text(ctx, o.get("thinking"), 400, "dim italic"))
        if o.get("text"):
            section("span_text", _clipped_text(ctx, o.get("text"), 400))
        calls = [_d(c) for c in _list(o.get("tool_calls"))]
        if calls:
            items: list[RenderableType] = []
            for call in calls:
                items.append(Text(f"{s['arrow']} {clean(call.get('name'))}", style=f"bold {theme.INFO}"))
                items.append(Padding(_json_block(ctx, call.get("arguments"), 4000), (0, 0, 0, 2)))
            section("span_calls", Group(*items))
        out = None if isinstance(out, dict) else out
    if inp not in (None, "", [], {}):
        section("span_input", _json_block(ctx, inp))
    if out not in (None, "", [], {}):
        section("span_output", _json_block(ctx, out), f"bold {theme.ERROR}" if status == "error" else "bold")
    if span.get("error"):
        section("span_error", Text(clean(span.get("error")), style=theme.ERROR), f"bold {theme.ERROR}")
    return _out(ctx, Group(*rows))


def context_view(ctx: RenderContext, context: dict, offset: int = 0, limit: int = 30) -> RenderableType:
    """The request an LLM span sent: system prompt (at offset 0) and messages[offset:offset+limit]."""
    context = _d(context)
    if not context:
        return error(ctx, ctx.t("tr_none"))
    s = ctx.sym
    messages = _list(context.get("messages"))
    offset, limit = max(0, _int(offset)), max(1, _int(limit, 30))
    chosen = messages[offset:offset + limit]
    span_id = clean(context.get("span_id")) or "?"
    head = Text(ctx.t("ctx_title", id=span_id, agent=clean(context.get("agent")) or "?",
                      model=clean(context.get("model")) or "?"), style="bold")
    if chosen:
        shown = ctx.t("ctx_summary", total=len(messages), a=offset + 1, b=offset + len(chosen),
                      tools=len(_list(context.get("tools"))), chars=len(clean(context.get("system"))))
    else:
        shown = ctx.t("ctx_none_from", offset=offset)
    rows: list[RenderableType] = [head, Text(shown, style="dim")]
    if context.get("note"):
        rows.append(Text(clean(context.get("note")), style=theme.WARN))
    if offset == 0 and context.get("system"):
        rows += [Text(""), Text("SYSTEM", style=f"bold {theme.ACCENT}"),
                 Padding(_clipped_text(ctx, ctx_clip(context.get("system"), 4000), 80 if ctx.verbose else 30, "dim"),
                         (0, 0, 0, 2))]
    for i, msg in enumerate(chosen, start=offset):
        msg = _d(msg)
        role = clean(msg.get("role")) or "?"
        color = {"user": theme.ACCENT, "assistant": theme.INFO}.get(role, "dim")
        label = Text(f"[{i}] {role.upper()}", style=f"bold {color}")
        if role == "tool" and msg.get("name"):
            label.append(f" {clean(msg.get('name'))}", style="bold")
        if msg.get("is_error"):
            label.append(" (error)", style=theme.ERROR)
        body = clean(msg.get("content")).strip()
        items: list[RenderableType] = []
        if body:
            items.append(_clipped_text(ctx, ctx_clip(body, 4000), 60 if ctx.verbose else 20))
        for call in _list(msg.get("tool_calls")):
            call = _d(call)
            text = tool_call_text(ctx, call.get("name"), call.get("arguments"), 200)
            items.append(Text(f"{s['arrow']} {text}", style=theme.INFO))
        rows += [Text(""), label, Padding(Group(*items), (0, 0, 0, 2))]
    rest = len(messages) - (offset + len(chosen))
    if rest > 0 and chosen:
        rows += [Text(""), Text(ctx.t("ctx_more", n=rest, id=span_id, offset=offset + len(chosen)), style="dim")]
    return _out(ctx, Group(*rows))


def ctx_clip(value: Any, limit: int) -> str:
    text = clean(value)
    return text if len(text) <= limit else text[:limit] + "…"


# ---- files, help, misc ----------------------------------------------------------------------------
def _size(n: Any) -> str:
    n = _int(n)
    if n < 1024:
        return f"{n} B"
    if n < 1024 * 1024:
        return f"{n / 1024:.1f} KB"
    return f"{n / 1024 / 1024:.1f} MB"


def files_view(ctx: RenderContext, data: dict) -> RenderableType:
    """A directory listing, or a file with syntax highlighting (lexer from the extension)."""
    data = _d(data)
    if data.get("error"):
        return error(ctx, clean(data.get("error")))
    path = clean(data.get("path")) or "."
    if data.get("type") == "dir":
        entries = [_d(e) for e in _list(data.get("entries")) if isinstance(e, dict)]
        entries.sort(key=lambda e: (e.get("type") != "dir", clean(e.get("path")).lower()))
        head = Text(f"{ctx.sym['folder']} ", style=theme.INFO)
        head.append(path.rstrip("/") + "/", style=f"bold {theme.INFO}")
        rows: list[RenderableType] = [head]
        if not entries:
            rows.append(Padding(Text(ctx.t("fl_empty"), style="dim"), (0, 0, 0, 2)))
            return _out(ctx, Group(*rows))
        grid = Table.grid(padding=(0, 2))
        grid.add_column(overflow="fold")
        grid.add_column(justify="right", no_wrap=True, style="dim")
        if ctx.width >= 60:
            grid.add_column(no_wrap=True, style="dim")
        for e in entries:
            name = clean(e.get("path")).rstrip("/").rsplit("/", 1)[-1] or "?"
            is_dir = e.get("type") == "dir"
            label = Text(name + "/", style=f"bold {theme.INFO}") if is_dir else Text(name)
            row: list[RenderableType] = [label, Text("" if is_dir else _size(e.get("size")))]
            if ctx.width >= 60:
                row.append(Text(_clock(e.get("mtime"), True) if e.get("mtime") else ""))
            grid.add_row(*row)
        rows.append(Padding(grid, (0, 0, 0, 2)))
        return _out(ctx, Group(*rows))
    content = data.get("content")
    head = Text(path, style="bold")
    if data.get("truncated"):
        head.append(f"  {ctx.t('fl_truncated')}", style=theme.WARN)
    if not isinstance(content, str) or not content:
        return _out(ctx, Group(head, Padding(Text(ctx.t("fl_binary"), style="dim"), (0, 0, 0, 2))))
    code = clean(content).removesuffix("\n")   # the final newline is no line of its own (as in `cat -n`)
    lines = code.splitlines()
    tail: list[RenderableType] = []
    if len(lines) > MAX_FILE_LINES:
        code = "\n".join(lines[:MAX_FILE_LINES])
        tail.append(_more(ctx, len(lines) - MAX_FILE_LINES))
    try:
        lexer = Syntax.guess_lexer(path, code)
    except Exception:
        lexer = "text"
    syntax = Syntax(code, lexer, theme=theme.CODE_THEME, background_color="default", line_numbers=True,
                    word_wrap=True)
    return _out(ctx, Group(head, syntax, *tail))


def _command_fields(ctx: RenderContext, item: Any) -> tuple[str, str, str]:
    """(names, args, description) of a command given as a dict, a (name, args, description) tuple or an
    object with name/args/description (or help/desc)/aliases; a description may be {"ru": .., "en": ..}."""
    aliases: Any = None
    if isinstance(item, dict):
        name, args, aliases = item.get("name"), item.get("args"), item.get("aliases")
        desc = item.get("description", item.get("help"))
    elif isinstance(item, (list, tuple)):
        name, args, desc = (list(item) + [None, None, None])[:3]
    else:
        name, args, aliases = getattr(item, "name", item), getattr(item, "args", ""), getattr(item, "aliases", None)
        desc = getattr(item, "description", None) or getattr(item, "help", None) or getattr(item, "desc", None)
    if isinstance(desc, dict):
        desc = desc.get(ctx.lang) or desc.get("en") or next(iter(desc.values()), "")
    names = [clean(n) for n in [name, *_list(aliases)] if n]
    return ", ".join(n if n.startswith("/") else "/" + n for n in names), clean(args), clean(desc)


def help_view(ctx: RenderContext, commands: list, *, thread: bool = False) -> RenderableType:
    """Commands table (name, args, description) and the key hints (`thread`: `#` names a thread session's posts)."""
    grid = Table.grid(padding=(0, 2))
    wide = ctx.width >= 70
    grid.add_column(no_wrap=wide, overflow="fold", style=theme.ACCENT)
    if wide:
        grid.add_column(no_wrap=False, overflow="fold", style="dim")
    grid.add_column(overflow="fold")
    for item in _list(commands):
        name, args, desc = _command_fields(ctx, item)
        if wide:
            grid.add_row(Text(name), Text(args), Text(desc))
        else:
            cell = Text(name)
            if args:
                cell.append(" " + args, style="dim")
            grid.add_row(cell, Text(desc))
    return _out(ctx, Group(Text(ctx.t("help_title"), style="bold"), Padding(grid, (0, 0, 0, 2)), Text(""),
                           Text(ctx.t("help_footer_thread" if thread else "help_footer"), style="dim")))


SHORTCUTS = (("Enter", "k_enter"), ("Alt+Enter, Ctrl+J", "k_newline"), ("/", "k_slash"),
             ("@", "k_at"), ("#", "k_hash"), ("!", "k_bang"), ("Tab", "k_tab"), ("{up}/{down}", "k_updown"),
             ("Esc", "k_esc"), ("Shift+Tab", "k_shift_tab"), ("Ctrl+O", "k_ctrl_o"), ("Ctrl+L", "k_ctrl_l"),
             ("Ctrl+C", "k_ctrl_c"), ("Ctrl+D", "k_ctrl_d"))


def shortcuts_view(ctx: RenderContext) -> RenderableType:
    """The "?" help: keys and what they do, in two columns when the terminal is wide enough."""
    items = [(key.format(up=ctx.sym["up"], down=ctx.sym["down"]), ctx.t(desc)) for key, desc in SHORTCUTS]
    columns = 2 if ctx.width >= 90 else 1
    grid = Table.grid(padding=(0, 2))
    for _ in range(columns):
        grid.add_column(no_wrap=ctx.width >= 60, style=theme.ACCENT)
        grid.add_column()
    per = (len(items) + columns - 1) // columns
    for i in range(per):
        row: list[RenderableType] = []
        for c in range(columns):
            j = c * per + i
            key, desc = items[j] if j < len(items) else ("", "")
            row += [Text(key), Text(desc, style="dim")]
        grid.add_row(*row)
    return _out(ctx, Group(Text(ctx.t("keys_title"), style="bold"), Padding(grid, (0, 0, 0, 2))))


def info(ctx: RenderContext, text: str) -> RenderableType:
    """Dim `  ⎿  text`."""
    return _out(ctx, _cont(ctx, Text(clean(text), style="dim")))


def error(ctx: RenderContext, text: str) -> RenderableType:
    """Red `⚠ text`."""
    return _out(ctx, _line(ctx, ctx.sym["warn"], theme.ERROR, Text(clean(text), style=theme.ERROR)))


def warning(ctx: RenderContext, text: str) -> RenderableType:
    """`⚠ text` in the warning colour: something to fix that is not an error."""
    return _out(ctx, _line(ctx, ctx.sym["warn"], theme.WARN, Text(clean(text), style=theme.WARN)))


def bash_result(ctx: RenderContext, command: str, code: int | None, output: str) -> RenderableType:
    """`! command` and its output under `  ⎿  `; a non-zero exit code or a kill is shown in colour."""
    head = Text("! ", style=f"bold {theme.BASH}")
    head.append(clean(command), style="bold")
    body: list[RenderableType] = []
    text = clean(output).rstrip()
    if text:
        body.append(_clipped_text(ctx, text, 1000 if ctx.verbose else 200))
    else:
        body.append(Text(ctx.t("bash_no_output"), style="dim"))
    if code is None:
        body.append(Text(ctx.t("bash_killed"), style=theme.WARN))
    elif code != 0:
        body.append(Text(ctx.t("bash_exit", code=code), style=theme.ERROR))
    return _out(ctx, Group(head, _cont(ctx, Group(*body))))


# ---- bottom area (prompt_toolkit formatted text) ---------------------------------------------------
_VERBS = {
    "ru": ["Совещаются", "Планируют", "Размышляют", "Колдуют", "Мозгуют", "Кодят", "Шуршат", "Корпят",
           "Соображают", "Химичат", "Мастерят", "Генерируют идеи"],
    "en": ["Huddling", "Scheming", "Pondering", "Tinkering", "Swarming", "Brewing", "Noodling", "Conjuring",
           "Hatching", "Percolating", "Crafting", "Mulling"],
}


def spinner_verbs(lang: str) -> list[str]:
    return list(_VERBS.get(lang) or _VERBS["en"])


def spinner_frame(ctx: RenderContext, frame: int) -> str:
    """Frame `frame` of the ping-pong animation (· ✢ ✳ ✶ ✻ ✽ ✻ ✶ ✳ ✢ ...)."""
    frames = SPINNER_FRAMES if ctx.unicode else SPINNER_FRAMES_ASCII
    cycle = frames + frames[-2:0:-1] if ctx.unicode else frames
    return cycle[_int(frame) % len(cycle)]


# prompt_toolkit fragments have no width to keep: "…" may become "..."
_ASCII_FRAGMENTS = {**_ASCII_MAP, ord("…"): "...", ord("→"): "->"}


def _frags(ctx: RenderContext, parts: list[tuple[str, str]]) -> list[tuple[str, str]]:
    if ctx.unicode:
        return parts
    return [(style, text.translate(_ASCII_FRAGMENTS)) for style, text in parts]


def cells(text: str) -> int:
    """Width of `text` in terminal cells the way prompt_toolkit lays the bottom area out (wcwidth per code
    point: "⚠️" is 1, "👍🏽" is 4), which is what keeps the box borders and the status line aligned. rich
    measures grapheme clusters instead, so its widths are not used for formatted text."""
    return get_cwidth(text) if text else 0


def cut_cells(text: str, width: int) -> str:
    """The longest prefix of `text` that is at most `width` cells wide (see cells())."""
    used = 0
    for i, ch in enumerate(text):
        used += get_cwidth(ch)
        if used > width:
            return text[:i]
    return text


def _fit(parts: list[tuple[str, str]], width: int, ell: str = "…") -> list[tuple[str, str]]:
    """Cut formatted text to `width` cells (the last fragment gets an ellipsis)."""
    out: list[tuple[str, str]] = []
    used = 0
    for style, text in parts:
        size = cells(text)
        if used + size <= width:
            out.append((style, text))
            used += size
            continue
        room = width - used
        if room > len(ell):
            out.append((style, cut_cells(text, room - len(ell)) + ell))
        break
    return out


def _flen(parts: list[tuple[str, str]]) -> int:
    return sum(cells(text) for _, text in parts)


def spinner_line(ctx: RenderContext, *, frame: int, verb: str, working: list[str], elapsed: float,
                 tokens_in: int, tokens_out: int, cost: float, paused: bool,
                 question: dict | None = None) -> list[tuple[str, str]]:
    """`✻ Совещаются… (12s · ↑ 4.2k ↓ 310 · $0.12 · esc — пауза)  Анна, Борис`; `question` ({asker, message_id}):
    the pause waits for the user's answer to that member's question (`⏸ Рой ждёт вашего ответа агенту Анна`)."""
    s = ctx.sym
    asker = first_name(_d(question).get("asker")) if paused else ""
    stats: list[str] = []
    if not paused or _names(working):  # a paused swarm with nobody finishing a step has nothing to count
        stats.append(fmt_elapsed(elapsed))
        if _int(tokens_in) or _int(tokens_out):
            stats.append(f"{s['up']} {fmt_tokens(tokens_in)} {s['down']} {fmt_tokens(tokens_out)}")
        if _float(cost) > 0:
            stats.append(fmt_cost(cost))
    if asker:   # plain text goes to the asker: it is the answer
        stats.append(ctx.t("sp_answer", name=asker))
    else:
        stats.append(ctx.t("sp_resume") if paused else ctx.t("sp_esc"))
    dot = f" {s['dot']} "
    if asker:
        head = [("class:spinner.paused", f"{s['pause']} {ctx.t('paused_question', name=asker)}")]
    elif paused:
        head = [("class:spinner.paused", f"{s['pause']} {ctx.t('paused')}")]
    else:
        head = [("class:spinner", spinner_frame(ctx, frame) + " "),
                ("class:spinner.verb", f"{clean(verb) or spinner_verbs(ctx.lang)[0]}{s['ellipsis']}")]
    head = _frags(ctx, head)
    info_part = _frags(ctx, [("class:spinner.info", f" ({dot.join(stats)})")])
    names = [first_name(n) for n in _names(working)]
    width = max(10, _int(ctx.width, 100) - 1)
    agents: list[tuple[str, str]] = []
    if names:
        shown = names
        while shown:
            more = len(names) - len(shown)
            text = "  " + ", ".join(shown) + (f" +{more}" if more else "")
            if _flen(head + info_part) + cells(text) <= width or len(shown) == 1:
                agents = _frags(ctx, [("class:spinner.agents", text)])
                break
            shown = shown[:-1]
    line = head + info_part + agents
    if _flen(line) > width:
        line = head + info_part
    if _flen(line) > width:
        line = _fit(line, width, s["ellipsis"])
    return line


def status_line(ctx: RenderContext, *, session: dict | None, addressee: str | None, agents_total: int,
                working: int, spent: float, budget: float, model: str | None, verbosity: str, connected: bool,
                hint: str | None, jobs: int = 0) -> tuple[list, list]:
    """(left, right): left = hint / mode / "? — горячие клавиши"; right = session · → addressee · agents ·
    running background jobs (when there are any) · $spent/$budget · model."""
    s = ctx.sym
    if not connected:
        left = [("class:status.warn", f"{s['warn']} {ctx.t('st_disconnected')}")]
    elif hint:
        left = [("class:status.hint", clean(hint))]
    elif verbosity in ("quiet", "verbose"):
        left = [("class:status.mode", ctx.t("st_mode", mode=_status_label(ctx, "verbosity_", verbosity)))]
    else:
        left = [("class:status.hint", ctx.t("st_shortcuts"))]
    left = _frags(ctx, left)
    items: list[tuple[int, list[tuple[str, str]]]] = []  # (drop priority, fragments): higher drops first
    sess = _d(session)
    if sess:
        items.append((1, [("class:status.session", ctx.short(sess.get("title") or sess.get("id") or "?", 32))]))
    else:
        items.append((1, [("class:status", ctx.t("st_no_session"))]))
    if addressee:
        target = ctx.t("everyone") if addressee == "all" else ctx.short(addressee, 24)
        items.append((2, [("class:status.addressee", f"{s['arrow']} {target}")]))
    if sess or _int(agents_total):
        text = ctx.tn("n_agents", _int(agents_total))
        if _int(working):
            text += f" ({ctx.t('working_n', n=_int(working))})"
        items.append((3, [("class:status", text)]))
    if _int(jobs) > 0:  # agents asleep while their jobs work: the session is not stalled
        items.append((4, [("class:status", ctx.t("sl_jobs", n=_int(jobs)))]))
    if sess or _float(spent):
        style = "class:status"
        if _float(budget) > 0:
            money = f"{fmt_cost(spent)}/{fmt_cost(budget)}"
            if _float(spent) >= _float(budget):
                style = "class:status.error"
            elif _float(spent) >= 0.8 * _float(budget):
                style = "class:status.warn"
        else:
            money = fmt_cost(spent)
        items.append((2, [(style, money)]))
    if model:
        items.append((4, [("class:status", ctx.short(model, 32))]))
    width = max(10, _int(ctx.width, 100) - 4)  # two-space margins on both sides

    def build(chosen: list[tuple[int, list[tuple[str, str]]]]) -> list[tuple[str, str]]:
        out: list[tuple[str, str]] = []
        for i, (_, frags) in enumerate(chosen):
            if i:
                out.append(("class:status.sep", f" {s['dot']} "))
            out += _frags(ctx, frags)
        return out

    right = build(items)
    while items and _flen(left) + 2 + _flen(right) > width:
        drop = max(range(len(items)), key=lambda i: (items[i][0], i))
        items.pop(drop)
        right = build(items)
    if _flen(left) + 2 + _flen(right) > width:
        left = _fit(left, max(0, width - _flen(right) - 2), s["ellipsis"])
    return left, right


# ---- output ---------------------------------------------------------------------------------------
def _console(width: int, ansi: bool) -> Console:
    return Console(file=StringIO(), force_terminal=ansi, color_system="truecolor" if ansi else None,
                   width=max(10, _int(width, 100)), legacy_windows=False, no_color=not ansi, highlight=False,
                   emoji=False, markup=False, force_jupyter=False, force_interactive=False, soft_wrap=False)


def to_ansi(renderable: RenderableType | None, width: int) -> str:
    """The renderable as an ANSI string at `width` columns, without the final newline."""
    if renderable is None:
        return ""
    console = _console(width, True)
    console.print(renderable)
    text = console.file.getvalue()
    text = text[:-1] if text.endswith("\n") else text
    # unstyled padding at line ends would only make lines wrap when the terminal gets narrower
    return "\n".join(line.rstrip(" ") for line in text.split("\n"))


def to_plain(renderable: RenderableType | None, width: int) -> str:
    """The renderable as plain text (no escape codes, no trailing spaces), e.g. for tests and `-p`."""
    if renderable is None:
        return ""
    console = _console(width, False)
    console.print(renderable)
    text = _ANSI.sub("", console.file.getvalue())
    return "\n".join(line.rstrip() for line in text.rstrip("\n").split("\n"))
