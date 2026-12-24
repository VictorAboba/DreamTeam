# DreamTeam TUI — terminal client in the style of Claude Code (contract)

`dreamteam` started in a terminal opens an interactive terminal UI that looks and feels like Claude Code:

- a welcome box;
- the conversation and the swarm's activity scrolling above;
- a rounded input box at the bottom, with the status line under it;
- slash-command and `@agent` suggestions listed under the box;
- an animated spinner while agents work ("✻ Совещаются… (12s · ↑ 4.2k ↓ 310 · $0.12 · esc — пауза)");
- permission dialogs (MCP approval, a member's skill proposal);
- `!` bash mode;
- a non-interactive print mode `dreamteam -p "goal"`.

The TUI is a **client** of the launcher's HTTP/WebSocket API (docs/SPEC.md §14, §16–18). It never touches the
database directly. If no hub runs for the home, it starts the launcher **in its own process** (web UI included)
and talks to it over localhost exactly like to an external hub.

Libraries:

- `prompt_toolkit>=3.0.43`: the input box, key bindings, the live bottom area and printing above it
  (`patch_stdout`).
- `rich>=13.7`: rendering of everything printed above (markdown, tables, syntax, panels). It is rendered to an
  ANSI string at the current terminal width and printed through prompt_toolkit.

Package layout: `src/dreamteam/tui/`.

| module | owner | contents |
|---|---|---|
| `client.py` | client | `HubClient` (async HTTP + WebSocket), `Connection`, `connect()` |
| `printmode.py` | client | `run_print()` — `dreamteam -p` |
| `i18n.py` | render | `t(lang, key, **kw)`, `TEXTS = {"ru": {...}, "en": {...}}` (same keys in both): a shim, the very module `dreamteam/uitext.py`, where the texts live outside the package (the HTTP API's event texts use them too, SPEC §21.6) |
| `theme.py` | render | colours, `agent_style(name)`; the symbols (unicode + ASCII fallback) live in `dreamteam/symbols.py`, which it re-exports |
| `render.py` | render | every renderable, the spinner line, the status line, `to_ansi()`, `to_plain()` |
| `commands.py` | app | slash-command registry and handlers |
| `input.py` | app | suggestions (slash commands, `@agents`, `#tasks`, locked paths after `/unlock`), input modes, history |
| `dialogs.py` | app | session picker, MCP approval and skill proposal dialogs, confirm and choice dialogs, select-list widget |
| `bash.py` | app | `ShellCommand`: the interruptible `!command` runner |
| `app.py` | app | `TUI` application: layout, key bindings, event loop, view state |
| `__init__.py` | app | `run_tui(...)`, `run_print_mode(...)` entry points used by `cli.py` |

## 1. client.py

```python
class HubError(Exception):
    status: int            # HTTP status (0 = connection error)
    message: str
class HubUnreachable(HubError)     # the hub did not answer at all (status 0); the TUI shows a translated text

class HubClient:
    """Async client of a DreamTeam hub (launcher or single-swarm `dreamteam run`)."""
    def __init__(self, base_url: str, *, timeout: float = 30.0, http=None, user_url: str | None = None): ...
        # user_url: an address that may get DREAMTEAM_HUB_TOKEN whatever its host (hubauth.client_tokens): the
        # launcher's own address when connect() started it in this process
    base_url: str
    mode: str                              # "launcher" | "swarm" (after hub_info())
    auto_reply: bool = False               # True: every request and the WebSocket handshake carry
                                           # `X-DreamTeam-Auto-Reply: 1` (models.AUTO_REPLY_HEADER; only print mode
                                           # with automatic replies sets it, §2)
    async def aclose(self) -> None
    async def hub_info(self) -> dict       # GET /api/hub; sets .mode ("launcher" if data["mode"] == "launcher")
    # launcher level (HubError(404/405) on a single-swarm hub)
    async def sessions(self) -> list[dict]                         # GET /api/sessions -> ["sessions"]
    async def session(self, sid: str) -> dict                      # GET /api/sessions/{sid}: {"session", "config"}
    async def update_session(self, sid: str, settings: dict) -> dict
        # PATCH /api/sessions/{sid} {"settings": settings} -> {"session", "config"} (`/clarify on|off`: {"swarm":
        # {"clarify": bool}}; SPEC §17.2 "Partial update")
    async def create_session(self, title: str, goal: str, description: str = "", overrides: dict | None = None,
                             start: bool = True, workspace: str | None = None,
                             skills: list[str] | None = None, copy_from: str | None = None) -> dict
        # POST /api/sessions -> ["session"] (`overrides.swarm.mode` "thread" and `goal_rule` make a thread session,
        # SPEC §22.8; a summary has `mode`, else it is a board one); `workspace` (an absolute folder, SPEC §17.2): the
        # summary then has "workspace_result" (the hub's "result": mode "created" | "adopted", git, ...); `skills`:
        # references or sources attached before its first start (`--skill`, `/skills add` without a session; "via":
        # "cli"); `copy_from`: a folder or .zip on the hub's computer copied into the new session's folder first
        # (SPEC §17.2 "Copying files into a new session"): the summary then has "copy_result" (the hub's "copy").
        # With `workspace` or `copy_from` the timeout is 900 s (MOVE_TIMEOUT), else 120 s
    async def start_session(self, sid: str, skills: list[str] | None = None) -> dict
        # POST /api/sessions/{sid}/start [{"skills", "via": "cli"}] -> ["session"]
    async def stop_session(self, sid: str) -> dict
    async def delete_session(self, sid: str, skills: str | None = None) -> dict
        # DELETE /api/sessions/{sid}?confirm={sid}[&skills=save|discard&via=cli] -> {"ok": true[, "workspace_kept":
        # path]}; members' skill proposals waiting for the user refuse it without `skills` (409, "pending_skills")
    async def session_skills(self, sid: str, show: str | None = None) -> dict
        # GET /api/sessions/{sid}/skills[?show=name]: {"attached", "running"} (also of a stopped session)
    async def decide_skill(self, sid: str, name: str, approve: bool, comment: str = "", replace: bool = False) -> dict
        # POST /api/sessions/{sid}/skills/{name}/decide -> {"text", "session"}; 409 with "exists": a library clash
    async def clean_skill_envs(self) -> dict                       # POST /api/skill-envs/cleanup -> {removed, kept}
    async def set_workspace(self, sid: str, path: str | None) -> dict
        # POST /api/sessions/{sid}/workspace {"path": path} (None: {"default": true}) -> {"session": summary,
        # "result": {"mode", "from", "to", "git", "mcp_moved", "old_kept", "old_missing", "restarted",
        # "start_error"}} (timeout 900 s: a stop, the files, possibly copied across drives, and a start)
    async def settings(self) -> dict                               # GET /api/settings (whole body)
    async def update_settings(self, settings: dict) -> dict        # PUT /api/settings {"settings": ...}
    # session level: sid=None means the hub itself is one swarm (mode "swarm")
    def session_base(self, sid: str | None) -> str                 # "" or "/s/{sid}"
    async def state(self, sid) -> dict                             # GET {base}/api/state
    async def roles(self, sid) -> dict                             # GET {base}/api/roles: {"language", "roles":
                                                                   # [{key, name, description, instructions,
                                                                   # model, builtin, names}], "hidden": [...]}
                                                                   # (the visible catalog; SPEC §14)
    async def act(self, sid, tool: str, args: dict | None = None) -> tuple[bool, str]   # POST {base}/api/act/{tool}
    async def skills(self, sid) -> dict                            # GET {base}/api/skills (library, claude, host,
                                                                   # limits, install; in a session "attached")
    async def skill(self, sid, name: str, frm: str = "library") -> dict   # GET {base}/api/skills/{name}?from=
    async def skill_log(self, sid, name: str, ecosystem: str | None = None) -> dict   # GET .../{name}/deps-log
    async def inbox(self, sid, since_message: int = 0, since_notification: int = 0) -> dict
    async def messages(self, sid, with_: str | None = None, limit: int = 50) -> list[dict]
    async def mark_read(self, sid, with_: str | None = None) -> None
    async def task(self, sid, task_id: int) -> dict                # {task, discussion, events}
    async def post(self, sid, post_id: int, since_id=None) -> dict
        # GET {base}/api/posts/{id}[?since_id=c31] of a thread session (SPEC §22.8): {post, comments, votes,
        # goal_vote?} (goal_vote for #1 only); HubError 404 for an unknown post and for every post of a board session
    async def files(self, sid, path: str = ".") -> dict
    async def events(self, sid, since: int = 0, limit: int = 200, types: list[str] | None = None) -> list[dict]
    async def traces(self, sid, **filters) -> list[dict]           # agent, status, task, limit, before
    async def trace(self, sid, trace_id: int, payload: int = 20000) -> dict
    async def span(self, sid, span_id: int) -> dict
    async def span_context(self, sid, span_id: int) -> dict
    async def trace_stats(self, sid, agent: str | None = None) -> dict
    def ws_url(self, sid) -> str                                   # ws(s)://host/{base}/ws
    def stream(self, sid) -> AsyncIterator[dict]
        # Yields bus events (dicts as sent by the server, trace.* included) until the caller stops it. It
        # reconnects with backoff (0.5 s .. 10 s). On every (re)connect and loss it yields pseudo events
        # {"type": "_connection", "data": {"state": "connected" | "lost"}}. When the hub answers the handshake
        # with an HTTP error instead (403: e.g. the session was deleted), {"state": "rejected", "status": N}
        # follows the "lost" (once per streak): consumers check over REST whether the session still exists, or
        # (also for a single swarm) whether the hub takes none of the tokens tried (HubError 401: its text is shown).
        # It stops when the iterator is closed (aclose) or the client is closed. Server close codes 1012
        # (session restarted) / 1001 mean "reconnect now". A close 1011 with the reason `made by an earlier
        # version` (EARLIER_REASON = launcher.EARLIER_VERSION_REASON: the hub accepts the socket of a session made
        # by an earlier version, SPEC §17.2, then closes it) yields {"state": "earlier"} and ends the iterator:
        # no reconnect opens that session.

@dataclass
class Connection:
    client: HubClient
    base_url: str                 # e.g. http://127.0.0.1:8765
    home: Path
    owned: bool                   # True when this process started the launcher
    manager: "SessionManager | None"   # set when owned
    async def close(self) -> None # closes the client; if owned, stops the in-process web server and the
                                  # sessions (they stay marked for resume)

async def connect(home: Path, *, host: str | None = None, port: int | None = None, start: bool = True,
                  web: bool = True, llm_factory=None) -> Connection
    # 1. A hub already serving `home` (cli.running_hub, called in a thread) -> owned=False.
    # 2. Else, with start=True: SessionManager(home, llm_factory=llm_factory), then launcher.serve_launcher
    #    on host/port. The defaults come from the home settings. hub.json (cli._write_hub_file) is written
    #    from serve_launcher's on_listening, i.e. before the sessions resume, so that a second `dreamteam`
    #    finds this hub instead of resuming the same sessions. When the configured port is busy (or lost in
    #    a race), a hub of this home that shows up within ~2 s is used (owned=False); else a free ephemeral
    #    port on 127.0.0.1. Wait until it started -> owned=True. The server task runs in the current loop.
    #    A free configured port on an address other than loopback without a hub token: HubError(0, the
    #    reason) before anything starts (never the 127.0.0.1 fallback, which is for a busy port).
    # 3. Else raise HubError(0, ...); HubError(401, ...) when the home's hub takes no token this computer has.
    # web=False still runs the HTTP server (the TUI needs it) but binds 127.0.0.1 on an ephemeral port and
    # writes no hub.json.
```

## 2. printmode.py — `dreamteam -p`

```python
async def run_print(conn: Connection, prompt: str, *, session: str | None = None, continue_last: bool = False,
                    title: str | None = None, overrides: dict | None = None, output_format: str = "text",
                    verbose: bool = False, timeout: float | None = None, auto_reply: bool = True,
                    lang: str | None = None, out=sys.stdout, err=sys.stderr, on_session=None,
                    workspace: str | None = None, skills: list[str] | None = None,
                    copy_from: str | None = None) -> int
    # on_session(sid): called with the session the run works in, once it is created or started
    # workspace: the absolute folder a new session works in (`--workspace`; with --verbose the folder is named on
    # err); a refused folder (e.g. a repository with uncommitted changes) ends the run as an error
    # copy_from: a folder or .zip copied into the new session's folder first (`--copy-from`; err gets, also without
    # --verbose but not with stream-json, «Скопировано в папку сессии: файлов N (size) из <source>» / "Copied N files
    # (size) from <source> into the session folder", then «Не скопировано: ссылок N, папок по имени N, особых файлов
    # N» / "Left out: ..." when something was left out); a refused source ends the run as an error
```

- The prompt is used as follows:
  - Without `session` / `continue_last`, it creates a session with `prompt` as the goal and starts it. The
    title is `title`, else `""`: the hub splits the goal (first line = title, the rest = description).
  - With `session` (or `continue_last`, which picks the most recently active session, never one created through the
    HTTP API: `instruct.without_api_sessions`, SPEC §21.4; when only such sessions exist it exits 1 with
    `no_sessions_api`, ru «Нет сессий, которые можно продолжить: сессию, созданную через HTTP API, -c не выбирает,
    её продолжают через -r <id>.», en "There is no session to continue: -c never picks a session created through
    the HTTP API; continue one with -r <id>.", and with no session at all with `no_sessions`), the session is
    started if stopped. The prompt is then sent as a user message to the session's coordinator: the
    assignee of the planning task, else the first LLM agent. When that session has no goal yet, the prompt
    becomes its goal (`set_goal`). A session paused by the user (not by the budget) is resumed: the prompt
    is a new instruction to work on. A session paused for a member's question (the state's `swarm.question`,
    SPEC §3.1) is not resumed: the prompt goes to the asker instead, which makes it the answer.
  - A thread session (the state's `swarm.mode`, SPEC §22.9) has no coordinator: a goal set, a completed goal
    reopened (the prompt as the user's comment on #1, the votes on #1 cleared) and a pending question answered as
    above, otherwise the prompt becomes a post of the user, `post_create` with `instruct.post_parts`: its first line
    the title (shortened past 200 characters), the rest the text; a prompt of one line, or one whose first line is
    longer than 200 characters, is the text whole. The user's post wakes every member, and the verbose feed and
    `stream-json` show its `post.created`.
  - A session made by an earlier version (summary `earlier_version`, SPEC §17.2) is never opened and nothing is
    created: `-r ID` of one exits 1 with its message (English, `sessions.earlier_version_text` with the hub's home
    and version); `-c` whose most recent session is one exits 1 with `continue_earlier`.
- It follows the session's WebSocket stream until it ends:
  - `goal.completed` → exit code 0;
  - `swarm.paused` with reason "budget" → 2;
  - timeout → 3;
  - an unrecoverable error (hub gone and not reconnecting for 60 s, or the session deleted) → 1;
  - the stream's state `earlier` (the hub closed it 1011 «made by an earlier version»: an import replaced the
    session) → 1 with the English message of `-r ID` above;
  - Ctrl+C → 130. The session is left as it is (running, if the hub is external).
- When `dreamteam -p` runs the launcher in its own process (`main_print`, `conn.owned`), the session it used
  is stopped explicitly at the end, whatever the outcome: a one-shot run is not resumed by the next
  `dreamteam` / `dreamteam serve` (`dreamteam -c` can still continue it). Stopping the session stops the agents'
  background jobs with it (a dev server started for the goal does not outlive the run).
- A reader of `out` / `err` that goes away (`| head -1`) does not crash the run: the output is dropped and
  the exit code is returned as usual.
- `auto_reply`: every message an agent sends to the user is answered automatically (at most `AUTO_REPLY_MAX` = 50
  answers per run, a safety net against a question / answer ping-pong; the limit and both texts below live in
  `dreamteam/autoreply.py`, which the hub's own automatic answers of the HTTP API share, SPEC §21.5):
  - ru: «Пользователь недоступен (неинтерактивный режим): прими решение сам и продолжай работу.»
  - en: "The user is not available (non-interactive mode): decide yourself and continue."

  With auto-replies on, a task that waits for the user's review (`task.updated` with status `review` and
  reviewer `user`, also one already in review when the run attaches) is approved (`task_review` approve) once
  per update (approvals do not count against `AUTO_REPLY_MAX`: in a one-agent run every task goes to the user),
  with the comment:
  - ru: «Принято автоматически: пользователь недоступен (неинтерактивный режим), задачу никто не проверял.»
  - en: "Approved automatically: the user is not available (non-interactive mode); nobody reviewed the task."

  `--no-auto-reply` leaves such a task in review: the run then waits until `--timeout` (exit 3), and without a
  timeout until it is interrupted.
- A session the hub answers for itself (the summary `-r` starts or attaches says `answers: "auto"`: a session created
  through the HTTP API, SPEC §21.5; `autoreply.hub_answers(summary)`, kept in `_PrintRun.hub_replies`; `answers` never
  changes after the create): the run sends no auto-reply, no review approval and no answer to a question pause of its
  own, with or without `auto_reply`, and writes none of the `asked`, `asked_timeout` and `question` lines below (the
  hub answers), so nothing is answered twice. With `verbose` `err` gets once (`hub_answers`; not in `stream-json`;
  worded for both modes, SPEC §22.8):
  - ru: «Эта сессия создана через HTTP API с answers = "auto": на вопросы агентов (и, на доске задач, ревью) за вас
    отвечает сам хаб, этот запуск автоответов не шлет.»
  - en: "This session was created through the HTTP API with answers = "auto": the hub itself answers the agents'
    questions (and, on the task board, reviews) in your place, so this run sends no automatic replies."
- Questions that pause the swarm (`[swarm] clarify`, SPEC §3.1):
  - With `auto_reply` the client sends `X-DreamTeam-Auto-Reply: 1` (`client.auto_reply`; `run_print` gives it back
    its earlier value at the end) on every request and on the stream's handshake. That holds the session's
    auto-reply lease: the session plans with the classic planning card and `pause_swarm` is ignored, so `-p` works
    as before, even with a global `clarify = true`.
  - Self-heal: a question pause that slips through a gap of the lease (a hub restart, a session reload) is answered
    by the run itself. A `swarm.paused` event with reason `question`, or such a pause found in the state at catch-up
    (after every (re)connect), gets the auto-reply above sent to the asker with `reply_to` = the question
    (`on_question`; past `AUTO_REPLY_MAX` too, never twice for one question: an auto-reply `on_message` already sent
    counts). At attach (`-c`/`-r`) the prompt itself is the answer (above); a completed goal is reopened instead, and
    catch-up then answers the question. The run never resumes a question pause by hand.
  - A failed auto-reply (a `HubError` or `ok` false; `send_auto_reply` is the only sender of `AUTO_REPLY`) is logged
    and never aborts a catch-up's replay: the message id is taken back out of `replied_to` (`on_message` also takes
    back its count against `AUTO_REPLY_MAX`), and a re-check is scheduled `HEAL_AFTER` (2 s) later, the delay
    doubling on each failure up to `HEAL_MAX` (30 s) and back to 2 s after a success. `heal()` runs from the idle
    branch of the follow loop when it is due and only while the stream is connected: it moves the next re-check on
    first (a failed state read never loops), reads the state and, while a question pause is still pending, answers
    it (`on_question(..., recheck=True)`). While a re-check is pending, only `heal` answers a question (the
    `swarm.paused` event and catch-up wait for it), so an answer the hub took although its response was lost is not
    sent twice; an answer that succeeded is never sent again. (Only a hub that finishes a timed-out act after that
    state read could get one more `AUTO_REPLY`: an ordinary message then, since the first one answered.)
  - `--no-auto-reply` sends no header. With clarify on (`--clarify`, the global or the session's setting) a question
    pause waits, like an unanswered question, until a human answers on the board or in `dreamteam tui`, else until
    `--timeout` (exit 3). In the `text` and `json` formats `err` gets one line per question pause:
    - ru: «Рой ждёт вашего ответа: {name} спрашивает (сообщение #{id}). Ответьте на доске ({url}) или в dreamteam
      tui — ответ получат все участники. До тех пор этот запуск ждёт (или до --timeout).»
    - en: "The swarm waits for your answer: {name} asks (message #{id}). Answer on the board ({url}) or in dreamteam
      tui; every member gets the answer. Until then this run waits (or ends at --timeout)."

    and, in a session that clarifies (the summary's or the state's `clarify`), one line per agent message to the
    user, the clarify planner's ordinary questions included (they never pause); without `--timeout` (`asked`):
    - ru: «{name} спрашивает вас (сообщение #{id}): ответьте на доске ({url}) или в dreamteam tui. До тех пор рой может
      ждать вас (и этот запуск тоже ждёт).»
    - en: "{name} asks you (message #{id}): answer on the board ({url}) or in dreamteam tui. Until then the swarm may
      wait for you (and this run waits too)."

    and with `--timeout` (`asked_timeout`):
    - ru: «{name} спрашивает вас (сообщение #{id}): ответьте на доске ({url}) или в dreamteam tui. До тех пор рой может
      ждать вас (а этот запуск закончится по --timeout).»
    - en: "{name} asks you (message #{id}): answer on the board ({url}) or in dreamteam tui. Until then the swarm may
      wait for you (and this run ends at --timeout)."

    `{url}` is the session board. A `pause_swarm` question in a clarifying session gets both lines for the same
    message: `asked` or `asked_timeout` (the message) first, then `question` (the pause). `stream-json` gets no such
    lines: its events show the pause.
- Output:
  - `text`: on success, the goal summary is printed to `out` (plain text); on failure, a one-line reason goes
    to `err`. With `verbose`, a compact progress feed goes to `err`: the plain-text rendering of the
    `render.event()` lines at verbosity "normal" (in a thread session the post, comment and #1 vote lines of §3.1;
    the user's `f_comment`, `f_reply` and `f_mention` notices are not printed there, their lines say it; after a vote
    on #1 the run fetches the snapshot again and prints its `goal_vote` line under the vote's line; not in
    stream-json). An event `render` cannot show falls back to `_summary_line`, which names a post (`post.*`) as `#9
    title` and a comment as `#9 c31: text`.
  - `text` and `json`: a `notification` to the user of kind `u_cost_unknown` (a model profile's calls count as
    $0: no prices, and the provider reports no cost; SPEC §10), `u_budget_low` (most of the money budget is spent,
    SPEC §3 `record_usage`), `u_team_asleep` (nobody in the team works and nothing is set to wake the team, SPEC §3
    scheduler item 9), `u_team_waits` (the same, and every open task is held by the user or an external member,
    so no member is woken) or `u_thread_quiet` (a thread session's team went quiet with the goal undecided, SPEC
    §22.7) writes its text to `err` once per text, also without `verbose` (the kinds are `printmode.STDERR_NOTES`,
    written by `on_user_notice`; the verbose feed already shows it as a notice line). The run goes on waiting after
    `u_team_asleep`, `u_team_waits` or `u_thread_quiet`, until `--timeout` when one is given, the budget or Ctrl+C.
    `stream-json` carries the event itself.
  - `json`: one object on `out` at the end:
    `{"type":"result","status":"done|budget|timeout|error|interrupted","session":id,"goal":{...},
    "summary":str,"tasks":[{id,title,status,assignee}],"cost_usd":float,"duration_s":float,"agents":[names],
    "jobs":[{id,label,owner,command,origin}],"mode":"board|thread","posts":[...],"decision":{...}|null}`. `jobs`:
    the agents' background jobs still running at the end. `mode` is the session's; `posts` a thread session's posts
    without their texts (`{id,kind,title,author,likes,dislikes,comments,created_at,active_at}`, in the feed's order,
    at most 200) and `decision` its goal's `decision` once the goal is done (SPEC §22.9); a board run has
    `"posts": []` and `"decision": null`. The last line of `stream-json` is the same object.
  - `text` against a hub of another process (`conn.owned` false): when background jobs are still running at the
    end, one more line on `err` lists them (`label (owner: command)`, the command clipped to 60 characters):
    - ru: «Ещё работают фоновые процессы агентов: {jobs}. Они остановятся вместе с сессией (остановить раньше можно
      командой /jobs stop jN в dreamteam tui).»
    - en: "Background jobs of the agents are still running: {jobs}. They stop when the session stops (to stop one
      earlier: /jobs stop jN in dreamteam tui)."
  - `stream-json`: every received bus event as one JSON line `{"type": ev.type, "ts": ..., "actor": ...,
    "data": ...}` (trace.* and agent.activity included), then the same `result` object as the last line.

## 3. Rendering (i18n.py and uitext.py, theme.py and symbols.py, render.py)

All render functions are **pure** (input: dicts as returned by the API, plus a `RenderContext`; `event` only records
the context's `last_post_event`) and return rich renderables (or `None` when nothing is shown at the current
verbosity). `to_ansi(renderable, width)` renders through `rich.Console(file=StringIO, force_terminal=True,
color_system="truecolor", width=width, legacy_windows=False)`; `to_plain(renderable, width)` renders without styles
(tests, `-p` text output).

```python
VERBOSITY = ("quiet", "normal", "verbose")
@dataclass
class RenderContext:
    lang: str = "ru"
    verbosity: str = "normal"
    width: int = 100
    unicode: bool = True          # False -> ASCII symbols (theme.SYMBOLS_ASCII)
    me: str = "user"
    last_post_event: str = ""     # set by render.event: the last post.created / post.comment / post.updated (§3.1)
```

### 3.1 Style (Claude Code look)

- Activity lines start with `⏺` in the agent's colour (stable per name, `theme.agent_style`), then the agent
  name in bold and the action. Continuation lines are indented with `  ⎿  ` (dim).
- A tool call renders as `⏺ Анна Смирнова · task_claim(task_id=3)`: args as `k=v`, strings quoted and
  shortened, at most ~80 chars, in the normal style (only the name is bold and coloured). The tool result
  renders as `  ⎿  Claimed task #3 …`; "normal" shows the first line (max 1 line), "verbose" up to 20
  lines, then `… +N строк`. Calls and results of the housekeeping tools `wait` / `wait_for_events` show
  only in verbose (errors always). So do those of the tools whose effect has its own line
  (`render.ECHOED_TOOLS`: `send_message`, `task_claim`, `task_create`, `task_complete`, `task_comment`,
  `goal_complete`, `hire_agent`, `retire_agent`, and a thread session's `post_create`, `post_update`, `comment`):
  in normal verbosity the message, the task line, the post or comment line, the goal panel or the team line says it
  once; a failed call still shows (`⏺ Анна · send_message` + the error). A thread session's `subscribe`,
  `unsubscribe` and `vote` (`render.VERBOSE_TOOLS`) show in verbose only too: their events are verbose lines.
- An agent's step emits all its calls first and then the results, while other agents interleave, so the
  printed feeds (the TUI, `-p --verbose`) pair them with `ToolPairs`: a call is held until its result and
  both are printed together. A call still running after 1 s is printed alone; its result then gets a
  `⏺ Анна Смирнова · tool` header unless the call line is still the last line printed.
- Messages:
  - an agent's message to the user renders as `⏺ Анна Смирнова → вам` followed by the body rendered as
    markdown (indented 2);
  - an agent-to-agent message renders as `✉ Анна → Борис: text` (dim; shortened in normal, hidden in
    quiet);
  - the user's own sent message renders as `> text` on a grey background (the "you said" echo), with
    `→ Анна Смирнова` dim after it.
- Tasks render todo-style:
  - created: `☐ #3 Title` (dim · goal);
  - claimed or in progress: `◐ #3 Title — Анна`;
  - review: `◑ #3 … на ревью у Бориса`; review by you: `◑ #3 … ждёт вашего ревью` (bold warn); `task_detail` of
    such a task adds the hint «Принять: /approve 3 [комментарий] · вернуть: /reject 3 что исправить»;
  - done: `☒ #3 Title — Анна` + `⎿ result (first line)` (verbose: more);
  - failed or cancelled: `✗ #3 …` (red or dim);
  - discussion post: `💬 #3 Анна: text`;
  - board line of a parent: `☐ #2 Парсер — Анна · ●●● 1/3 · групповая 2/3 · ждёт вашего ревью`: one `●` per direct
    subtask (ASCII `o`), each in its status colour (todo default, in progress accent, waiting dim, review warn, done
    ok, failed error, cancelled dim; an unknown status as todo), at most 12, then `+N`; `done/total` of the direct
    subtasks; the crew chip `групповая m/n` / "crew m/n" (m = members working, n = `crew`) when `crew` is an integer
    ≥ 2, with or without subtasks; the review-for-you mark when any subtask of the stack (any level) waits for the
    user's review, once per line (not again when the task itself waits for it). The tail ends the first line (after
    the comments and the verbose tags, before the verbose goal) and wraps; the head does not move.
  - a change of `crew` reads «групповая задача (участников)» / "crew", with 0 as «обычная задача» / "ordinary task"
    (the verbose change line `✎ #4 … · изменена: групповая задача (участников)` and the `/task` history
    `групповая задача (участников): обычная задача → 3`), as the web's `fmtValue`.
- Goal: `goal.set` renders as a rounded panel titled «Цель» / "Goal". `goal.completed` renders as a green
  rounded panel «✓ Цель достигнута» with the summary as markdown; a thread session's goal adds its decision
  (`goal.decision`, SPEC §22.4): «Цель достигнута голосованием (демократия): за 3 из 4 — Анна, Борис» (plus «(в
  режиме завершения)» in wrap-up mode) / "Goal reached by vote (democracy): 3 of 4 for — …", or «Цель завершена
  решением пользователя» / "Goal completed by the user's decision" (rule `user`).
- A thread session's forum (SPEC §22.2, §22.8; a board session has none of these events):
  - `post.created` at every verbosity: `📎 #9 Title — Анна` (the title only; a system post has no author). The
    system posts #1 and #2, and #1's vote line, carry the pin `📌` (`*` in ASCII), every other post the clip `📎`
    (`#` in ASCII), here, in the feed rows and in `/post N`;
  - `post.comment` from normal on, one folded line `💬 Анна → #9: first line…` (`#9 ↳ c31` for a reply; verbose: the
    text, clipped);
  - a vote on #1 (`post.vote` target `p1`) from normal on, `↑ Анна ставит «нравится» #1`, followed by the vote line
    of the refreshed snapshot's `goal_vote` under it (`  ⎿  Голосование по цели (#1, демократия): за 2 из 3, против
    0; нужно 2.`, the TUI and `-p --verbose` in the text and json formats, for a live event; `_PrintRun.goal_vote`,
    not in stream-json);
  - verbose only: the other votes, `post.updated` (`✎ #9 изменено — Анна`; `#1: голоса сброшены` for a reset),
    `subscription.changed`, `files.committed`;
  - a post or a comment by someone else that names the user (`@user` / `@пользователь`) is highlighted (warn colour,
    `· упоминает вас` / "· mentions you"): the user's `f_mention`, `f_comment` and `f_reply` notices are not printed at
    normal and verbose (the line says it), only in quiet, which shows `post.created` and those notices but no comment
    lines. An edit has no highlighted line (its post may name the user from before the edit, and the forum mentions
    only the names an edit adds): the user's `f_mention` right after a `post.updated` is printed at normal and
    verbose too, in the warn colour (`RenderContext.last_post_event`, the type of the last `post.created`,
    `post.comment` or `post.updated` rendered: the one piece of state `render.event` keeps).
- Thinking (verbose only): `✻ Анна думает…` with the text dim italic, max 12 lines.
- `wake` (verbose only): `⏰ Анна проснулась: <first line>`. Nudge and compaction lines appear only in
  verbose. Errors are always shown in red with `⚠`.
- Triggers (verbose only; their errors at every verbosity): `⚡ сработал триггер #4: every(60) · Анна`; a fire whose
  notice the wake limit holds (SPEC §8, trigger dict `held` > 0 with `wake_at`) adds `(пробуждение отложено до
  18:48)` / "(wake-up held until 18:48)" (uitext `trigger_held`; the HTTP API's event text says how long instead,
  `ev_trigger_held_for`, since it has no clock).
- A run's start and end, journaled by the session manager (`session.started`, `session.stopped` {reason, error?}, SPEC
  §9): verbose only (the status line and the start's error say it otherwise), dim lines `▶ Сессия запущена` / "The
  session started" and `· Сессия остановлена вами` / "The session was stopped by you" by reason (uitext
  `ev_session_started`, `ev_session_stopped_<reason>` for `user`, `done`, `budget`, `shutdown`, `restart`;
  `ev_session_stopped` with an unknown reason in brackets), and for `failed` a warning line «Сессия не запустилась:
  <error>» / "The session did not start: <error>" (`ev_session_stopped_failed`, the error cut to 200 characters,
  absolute paths named by their last component).
- Notifications to the user: `🔔 text`. MCP pending → handled by the approval dialog (plus an info line). The
  review notices (`u_review_requested`, `u_review_fallback`, `u_review_handed_over`, `u_reviews_waiting`) are one
  warning line, like `u_budget`; so are the skill notices (`u_skill_proposed`, `u_skill_deps_failed`,
  `u_role_skills_missing`, `u_role_skills_over_cap`), `u_cost_unknown` (a model profile's calls count as $0),
  `u_auto_reply_limit` (the hub no longer answers the members' messages of an `answers: "auto"` session in this run,
  SPEC §21.5), `u_budget_low` (most of the money budget is spent, SPEC §3 `record_usage`), `u_team_asleep` (the
  whole team asleep with nothing set to wake the team, SPEC §3 scheduler item 9) and `u_team_waits` (the same, with
  every open task held by the user or an external member: only the user can unblock the run) and
  `u_thread_quiet` (a thread session's team quiet with the goal undecided, SPEC §22.7), all in `render._WARN_NOTES`.
  `u_goal_decided` (the vote decided the goal) is not printed (`_QUIET_SKIP_NOTES`: the goal panel says it).
  `u_paused_jobs` (the user's pause while jobs run) is a plain bell line, like `u_jobs_running`.
- Skills (normal and verbose; quiet has the notices): `⏺ вы · подключил(а) скилл pdf · library` (обновил(а) for a
  replace, отключил(а)), `⏺ Анна · предлагает скилл x` (warn), `⏺ вы · сохранил(а) скилл x в библиотеку` / «не
  стал(а) сохранять … · <the reason>». Packages (`skill.deps`): `✓ скилл pdf: пакеты установлены
  (requirements.txt, 14s)` (no time for a reused environment), a red `⚠ скилл pdf: установка пакетов не удалась:
  <error>`; a build starting and the manual states (off, unsupported, unavailable) only in verbose.
- Hires: `+ Анна Смирнова (Аналитик) присоединилась` (gendered verb not required: use «в команде»).
  Retire: `− Анна покинула рой`.
- Pause/resume renders as `⏸ Рой на паузе (причина)` / `▶ Рой продолжает работу`; the user's own pause reads
  `⏸ Рой на паузе (по вашему решению)` / "The swarm is paused (paused by you)" (uitext `reason_user`; a job's
  «остановлен вами», `job_stopped_user`, is another key). With background jobs running, the `u_paused_jobs` bell line
  that follows names them (a pause stops only the agents' model calls). A pause for a member's question
  (reason `question`, SPEC §3.1) is a warning line at every verbosity, `⏸ Рой ждёт вашего ответа агенту Анна` / "The
  swarm waits for your answer to Anna" (the first name); a resume that ends one says how: «Рой продолжает работу: ваш
  ответ на вопрос #12 получили все участники» (answered), «Рой продолжает работу без ответа на вопрос #12» (resumed by
  hand), «Уточнение цели выключено: рой продолжает работу без ответа на вопрос #12» (`clarify_off`), «Анна покинул(а)
  рой: рой продолжает работу без ответа на вопрос #12» (`left`). The `u_question` notice is not printed (the pause
  line says it); `u_question_left` is a warning line.
- Wrap-up mode (`swarm.wrap_up`) renders as a warning line `⚠ вы: режим завершения — агенты завершают задачи с тем,
  что есть, без новых вычислений и фоновых процессов` / a dim `· вы: режим завершения выключен`.
- Quiet shows only messages to/from the user, the goal, errors, approvals and pause/budget/wrap-up lines.
- Unicode symbols have ASCII fallbacks (`*`, `|_`, `[ ]`, `[~]`, `[x]`, `x`, `>`, `o`), used when the terminal
  encoding cannot encode them.

### 3.2 Functions

```python
def welcome(ctx, *, version: str, home: str, web_url: str | None, session: dict | None) -> RenderableType
    # Rounded box: "✻ Добро пожаловать в DreamTeam!" (bold, accent), blank line,
    # "/help — справка · /sessions — сессии · ? — горячие клавиши", blank line,
    # "home: …", "web:  …" (dim). A session line if attached. On a terminal of at least theme.LOGO_MIN_WIDTH (82)
    # columns with Unicode the logo stands on the left in place of the "✻", the text beside its middle: theme.LOGO, a
    # star in the accent (● in the centre, • around, braille dots on the rays) with a few grey dots flying in, made by
    # `scripts/logo.py --terminal`.
def tips(ctx, has_sessions: bool) -> RenderableType      # "Советы для начала:" numbered list (4 items)
def event(ctx, ev: dict) -> RenderableType | None        # every bus event type from SPEC §9 + trace.* (-> None)
def user_echo(ctx, text: str, to: str | None) -> RenderableType
def agent_message(ctx, msg: dict) -> RenderableType      # msg from /api/messages or message.sent data.message
def goal_panel(ctx, goal: dict | None, *, vote=None, rule=None) -> RenderableType
    # a thread session's goal adds its decision once done; /goal passes #1's vote line (`vote`: the snapshot's
    # goal_vote, which names the rule) or, before #1 exists, the session's `rule` («Решение о цели: демократия»)
def goal_decision_line(ctx, decision) -> str             # «Цель достигнута голосованием (демократия): за 3 из 4 — …» /
                                                         # «Цель завершена решением пользователя»
def goal_vote_text(ctx, tally) -> str                    # prompts' goal_vote_line (veto: goal_vote_line_veto)
def goal_vote_line(ctx, tally, *, cont=False) -> RenderableType | None   # `📌 <vote line>` (on attach), or under a
                                                         # vote on #1 (`  ⎿  …`); None without a tally
def post_counts(ctx, post) -> str                        # `нравится 4 · комментариев 2` (the `#` suggestions)
def feed_rows(ctx, posts, limit=None) -> RenderableType  # the snapshot's posts, one line each: `📎 #3 Title — Анна ·
    # нравится 4 · не нравится 1 · комментариев 2 · ваш голос: нравится`; with `limit` the first rows and «… еще N:
    # /feed»; none: «Объявлений пока нет»
def feed_text(ctx, text) -> RenderableType               # /feed: the `feed` tool's text, its first line bold
def post_view(ctx, data) -> RenderableType               # /post N from GET /api/posts/N: the post (author or
    # «система», time, edited, likes, dislikes, the user's vote), its text as markdown, who liked / disliked it (#1:
    # the vote line, «За: …; против: …» and «Показаны, но не учитываются: вы (нравится)»), «Комментарии (n)» as a
    # tree (`💬 c31 Борис · 12:31 · ↑2 ↓0 · ваш голос: нравится`, replies 2 cells deeper under their comment, a reply
    # to a comment not shown with `↳ c30`), then the hint «Ответить: /comment 9 текст · /comment 9 cM текст · /like
    # 9 · /like cM»
def board(ctx, tasks: list[dict]) -> RenderableType      # grouped by column, todo symbols, assignee, deps, 💬n;
    # one line per card as the web's board (board_cards): a subtask is its own line only as an open subtask of a
    # terminal parent or under a parent missing from the snapshot, other subtasks are dots in their card's line;
    # a column header counts its lines (a done or closed column cut to its last 15 counts the `… +N` ones too)
def board_cards(tasks: list[dict]) -> list[Card]         # the twin of app.js boardCards (tests/helpers/stacks.py):
    # Card(task, rows=((task, level), ...) depth-first by id, direct=the level-0 rows), in task-id order; an id or
    # parent_id that is not an int (a bool is none) or a str is no key: such a task is a card, never a parent
def board_summary(ctx, tasks: list[dict] | dict) -> RenderableType   # `Задачи: ☐ 3 · ◐ 2 · ☒ 5`: counts every
    # task, directions included (a task list or the snapshot counts {status: n})
def task_detail(ctx, data: dict, tasks: list[dict] | None = None) -> RenderableType   # /api/tasks/{id}: header,
    # goal, description, result, discussion (verbose: history); with the snapshot's `tasks`, between the description
    # and the result: the crew line «Групповая задача: до N участников, сейчас работают M» (from the snapshot's copy
    # of the task) and its direct subtasks (all, in id order) as board lines under «Направления (k)» / «Подзадачи (k)»,
    # as the web modal's taskSubtasksHtml
def agents_table(ctx, agents: list[dict]) -> RenderableType   # a member with running background jobs: `⚙N` after
                                                              # its tasks (narrow: after its status)
def jobs_table(ctx, jobs: list[dict]) -> RenderableType       # /jobs: the state's "jobs" (running, then ended in the
    # last hour): Процесс (j3), Агент, Состояние («работает» + how it went to the background / «завершился с кодом
    # 1» / «остановлен вами» / «потерян при сбое»; a silent running job, `silent_since`: «40 мин без вывода» in the
    # warn colour), Время, Команда (+ its processes; the log in verbose); narrow
    # (< 80): no agent / time columns. Footer hint «/jobs jN — вывод процесса · /jobs stop jN — остановить · пауза
    # роя их не останавливает»; none: info «Фоновых процессов нет.»
def job_output(ctx, text: str) -> RenderableType              # /jobs jN: the hub's text (`jobs` tool), its first
                                                              # line bold after ⚙, the rest under ⎿ (200 lines;
                                                              # 1000 in verbose)
def roles_table(ctx, catalog: list[dict]) -> RenderableType   # /roles: role, model (≥ 80 columns), the first
                                                              # sentence of the description; hint line
def role_detail(ctx, role: dict) -> RenderableType            # /roles Роль: panel with the whole description,
                                                              # the role's instructions, model and skills
def skills_table(ctx, skills: list[dict]) -> RenderableType   # /skills: the state's "skills": Скилл (name, «только
    # по запросу» for a manual one, the description), Откуда (library / claude-user / … / agent + its owner),
    # Библиотека («ждёт решения» warn / «сохранён» / «не сохранён» + the reason), Роли (≥ 80 columns), Пакеты (one
    # line per ecosystem: «python: готовы» / «ставятся…» / «ошибка» + the error / «вручную» + the reason); hint line
def skills_next(ctx, names: list[str]) -> RenderableType      # /skills without a session: the next session's skills
def skills_library(ctx, data: dict) -> RenderableType         # /skills lib: GET /api/skills as rows of the reference
    # that attaches each one (`pdf`, `host-library:pdf`, `claude-user:pdf`) with its marks (attached, changed
    # outside DreamTeam, writable by the agents: warn) and the description (or its error)
def skill_detail(ctx, data: dict, where: str) -> RenderableType   # /skills show: description, files, the
    # packages line (skill_deps_preview), the first 40 lines of SKILL.md as plain text
def skill_deps_preview(ctx, deps, install=None, proposal=False) -> str   # what attaching installs (as the web
    # pages' Skills.previewLine); skill_states_preview(ctx, states): the same from the snapshot's deps states
def skills_pending(ctx, sid, attached) -> RenderableType      # /skills pending: the proposals waiting
def skill_log(ctx, data: dict) -> RenderableType              # /skills log: the install log's path and its end
def sessions_table(ctx, sessions: list[dict], current: str | None = None) -> RenderableType  # no command shows it
    # (a session created through the HTTP API, summary `via` "api": its title row ends with ` · HTTP API`, uitext
    # `sess_api`)
def cost_table(ctx, state: dict) -> RenderableType       # per agent tokens in/out, cost; total vs budget
def models_table(ctx, settings: dict) -> RenderableType  # /model, /settings: ✓ default, profile, model, provider
    # (≥ 80 columns), Цены / Prices from the public view's price_source ($in/$out of the profile, «встроенные» /
    # built-in, «бесплатно» / free, in warn «нет цен» / no prices or «нет output_price»; "" for the scripted provider
    # and for an older hub without price_source, never "no prices"), key state (never the key)
def missing_prices(profile: dict) -> list[str]           # the price fields a public-view profile lacks (price_source
                                                         # none / partial; [] otherwise): the /model NAME warning
def status_report(ctx, info: dict) -> RenderableType     # version, home, web, session, goal, models, language, agents,
                                                         # jobs ({"running": N, "ids": ["j3", "j5"]}: «2 работают
                                                         # (j3, j5)»), tracing, clarify («Уточнение цели»: on/off),
                                                         # question («Вопрос к вам»: «Анна Смирнова, #12: «…»», the
                                                         # first 80 characters)
def traces_list(ctx, traces: list[dict]) -> RenderableType
def trace_detail(ctx, trace: dict) -> RenderableType     # header + spans as ⏺/⎿ lines (llm: tokens, cost, stop, calls)
def span_detail(ctx, span: dict) -> RenderableType
def context_view(ctx, context: dict, offset=0, limit=30) -> RenderableType
def files_view(ctx, data: dict) -> RenderableType        # dir listing or syntax-highlighted file (rich Syntax by extension)
def help_view(ctx, commands: list, *, thread=False) -> RenderableType   # command table (name, args, description);
    # `thread`: the footer says `#` lists posts («# — объявления»)
def shortcuts_view(ctx) -> RenderableType                # the "?" help: keys in 2 columns
def info(ctx, text: str) -> RenderableType               # dim "  ⎿  text"
def error(ctx, text: str) -> RenderableType              # red "⚠ text"
def warning(ctx, text: str) -> RenderableType            # "⚠ text" in the warning colour (something to fix)
def bash_result(ctx, command: str, code: int | None, output: str) -> RenderableType
def tool_header(ctx, agent, tool) -> RenderableType      # `⏺ Анна Смирнова · tool` above a result printed apart
class ToolPairs:                                         # the one stateful helper (see §3.1)
    def feed(self, ctx, ev, now=None) -> list[RenderableType] | None   # None: not agent.activity, use event()
    def due(self, ctx, now=None) -> list[RenderableType]               # calls held longer than 1 s
    def next_due(self) -> float | None
    def printed(self, renderable) -> None                              # every renderable the consumer prints
    def reset(self) -> None
def cells(text) -> int; def cut_cells(text, width) -> str   # widths as prompt_toolkit lays them out (wcwidth
                                                            # per code point); used for all bottom-area text
# bottom area (prompt_toolkit formatted text: list[tuple[str, str]])
SPINNER_FRAMES = ("·", "✢", "✳", "✶", "✻", "✽")  # ping-pong like Claude Code
def spinner_verbs(lang) -> list[str]   # ru: Совещаются, Планируют, Размышляют, Колдуют, Мозгуют, Кодят, Шуршат…;
                                       # en: Huddling, Scheming, Pondering, Tinkering, Swarming, Brewing…
def spinner_line(ctx, *, frame: int, verb: str, working: list[str], elapsed: float, tokens_in: int,
                 tokens_out: int, cost: float, paused: bool, question: dict | None = None) -> list[tuple[str, str]]
    # "✻ Совещаются… (12s · ↑ 4.2k ↓ 310 · $0.12 · esc — пауза)  Анна, Борис"; with `question` ({asker,
    # message_id}, only while paused): "⏸ Рой ждёт вашего ответа агенту Анна" and the hint «ответьте агенту Анна
    # или /pause — без ответа» / "answer Anna, or /pause to go on without an answer"
def status_line(ctx, *, session: dict | None, addressee: str | None, agents_total: int, working: int,
                spent: float, budget: float, model: str | None, verbosity: str, connected: bool,
                hint: str | None, jobs: int = 0) -> tuple[list, list]   # (left, right) parts
    # left: "? — горячие клавиши" (or the hint / mode); right: "Калькулятор · → Анна · 3 агента · процессы 2 ·
    # $0.42/$5.00 · claude-opus-5-5" («процессы N» / "jobs N" only while background jobs run; when narrow, the model
    # goes first, then the jobs, then the agents count)
def to_ansi(renderable, width: int) -> str
def to_plain(renderable, width: int) -> str
```

## 4. The application (app.py, commands.py, input.py, dialogs.py)

```python
async def run_tui(conn: Connection, *, lang: str | None = None, session: str | None = None,
                  continue_last: bool = False, initial_prompt: str | None = None, verbosity: str = "normal",
                  input=None, output=None, printer=None, overrides=None, workspace: str | None = None,
                  copy_from: str | None = None) -> int
    # `printer(renderable)` overrides how output is printed (tests capture to_plain()).
    # `input`/`output` are prompt_toolkit Input/Output (tests: create_pipe_input / DummyOutput).
    # `workspace`: the absolute folder of the first session created here (`--workspace`; the welcome says so,
    # «Новая сессия будет работать в папке …»; a refused creation keeps it for the next try).
    # `copy_from`: the folder or .zip copied into the first session created here (`--copy-from`; also set by
    # /copy-from, `TUI.copy_from_override`; the welcome says «Новая сессия получит копию файлов из …»; a refused
    # creation keeps it too).
```

### 4.1 Screen (bottom area, re-rendered live; everything else printed above with `patch_stdout(raw=True)`)

```
✻ Совещаются… (12s · ↑ 4.2k ↓ 310 · $0.12 · esc — пауза)  Анна, Борис      <- only while agents work / paused
╭─ → Анна Смирнова ─────────────────────────────────────────────────────╮  <- title = addressee (or «новая сессия»)
│ > _                                                                   │  <- multi-line input; placeholder when empty
╰───────────────────────────────────────────────────────────────────────╯
  ? — горячие клавиши                      Калькулятор · 3 агента · $0.42/$5.00   <- status line
  /board      доска задач                                               <- suggestions (when typing / @ #)
  /bash …
```

- The border is accent-coloured. It is pink in bash mode (input starts with `!`) and yellow while a dialog is
  open.
- While the addressee is the asker of a question pause (SPEC §3.1), the title reads `→ Анна · ответ на #12 — его
  получат все` / "→ Anna · answer to #12: everyone gets it".
- Placeholder (one line: cut with `…` to the free width of the box):
  - without a session: «Опишите цель (первая строка — заголовок, Alt+Enter — новая строка) — DreamTeam соберёт
    команду и начнёт работу»;
  - with one: «Напишите сообщение… (@имя — кому, / — команды, ! — консоль)»;
  - while `/new` or `/goal` waits for the goal: «Опишите цель: первая строка — заголовок, следующие (Alt+Enter)
    — подробности…»;
  - while `/post` waits for a thread session's new post (the box title «новое объявление» / "new post"):
    «Объявление: первая строка — заголовок, следующие (Alt+Enter) — текст…».
- Suggestions appear under the status line, at most 8 rows: the matching item plus a description. Up/Down
  moves the selection, Tab completes, Enter runs the selected command. They come from:
  - `/` at the start — the commands of the session's work mode (a thread session lists its own and not `/board`,
    `/task`; without a session the board's set), a name typed in full first (`/mode` before `/model`);
  - `@` — agents plus `all`;
  - `#` — tasks: `#3 Title` and the translated status; in a thread session its posts instead (the snapshot's `posts`
    in the feed's order: `#3 Title` and `нравится 4 · комментариев 2`), the number typed in full first;
  - in a thread session, the argument of `/post`, `/comment` (its post), `/like`, `/dislike`, `/unvote` — the posts
    (inserted as typed: `3`, `#3`, `p3`, so Enter sends a number typed in full), and of a vote, or after `/comment N `
    when N is the post `/post N` opened last, the comments of that post as `c31` (its author and the start of its
    text);
  - after `/unlock ` — the locked paths of the state (`locks`) that contain what is typed, with their owner (the
    path typed in full first, then those that start with it); the suggestion replaces the whole argument. Enter
    sends a typed path as it is (it never takes another path that contains it); Tab, or a suggestion picked with
    Up/Down, completes it.
- Submitting or clearing the input (Enter, Ctrl+C) also clears the suggestions: Enter on an empty box does
  nothing, and Up/Down browse the history.

### 4.2 Input semantics

- Plain text:
  - with no current session (or the current one is done and the user confirms) → `/new <text>`: create and
    start a session with the text as the goal; attach to it. The text goes whole to the hub, which splits it:
    its first line becomes the title, the rest the description (the TUI sends the title `""` unless `--title`
    gave one).
  - with a session → a message to the current **addressee**.
- `@Имя Фамилия текст` / `@all текст` sends to that member and makes them the sticky addressee. A first
  name alone is enough when unique, as in console.match_addressee.
- The default addressee is the agent who last messaged the user, else the planning task's assignee, else
  `all` (a thread session has no planning task). It is shown in the box title. A question pause (SPEC §3.1) makes
  its asker the addressee at once (even within the 60 s of an explicit choice; once per question, so a later `@Name`
  of the user stands, and a state refresh does not take it back), and other agents' messages do not take it away
  while the question is pending, so plain text answers it. A message sent to someone else meanwhile (not the asker,
  not `all`) prints
  «Рой всё ещё ждёт вашего ответа агенту Анна (вопрос #12): @Анна <ответ>».
- `!command` is bash mode. It runs `command` in the session's folder when the hub is local
  (`conn.owned` or the hub's home == conn.home) with a 120 s timeout, using the shell from settings
  (`shell.resolve_shell`), and prints `bash_result`. The folder is the path of `swarm.workspace` in the state
  snapshot, else of `workspace` in the session summary (wherever `/cd` put it); a folder outside the session
  that does not exist now is an error («Папки сессии … нет — /cd, чтобы выбрать другую»), never a stand-in; the
  session's own folder before its first start falls back to the session directory. A remote hub gets an error
  line. The command runs as a
  task of its own (`bash.ShellCommand`), so other input is not held up: the status line shows «выполняется:
  … · esc — прервать», Esc or Ctrl+C kill its whole process tree, a second `!` meanwhile gets an error,
  and quitting kills it at once (its output is read by a daemon thread nothing waits for).
- The history file is best effort: one that cannot be read or written only costs the history.
- Multi-line input: a line ending with `\` + Enter, Alt+Enter, or Ctrl+J inserts a newline.
- History: Up/Down when no suggestions are shown. It is persisted in `<home>/.dreamteam/tui_history`
  (prompt_toolkit FileHistory).
- Every sent message is echoed with `user_echo`.
- In a thread session, the input after `/post` alone is a new post (`post_create`): its first line the title, the
  rest the text; Esc or Ctrl+C cancel it. The user's posts and comments wake every member (SPEC §22.3).

### 4.3 Commands (commands.py; descriptions ru/en; `/help` lists them)

| command | action |
|---|---|
| `/help` | commands table + key hints |
| `/new [цель]` | new session (asks for the goal when omitted: the next input is the goal); first line = title, the rest = description |
| `/team [команда \| роль*N, …]` | the starting team of the sessions this window creates next (like `--team`; `/team -` back to the settings); a bare word is a team saved in the settings first (`roles.team_choice`, SPEC §17.3 "Saved teams"), then a catalog role; with teams saved any other bare word is refused (`word*1` makes a new role), and so are a saved team's name that is no catalog role in a list or with `*N`, and a team with a role the catalog lacks; quotes around the argument, or around each item of a list, are dropped, as in other commands; the window copies the team when it is chosen, so a later edit of the team reaches the window only after `/team NAME` again; without an argument shows the team the window holds and lists the saved teams; the settings stay as they are |
| `/sessions`, `/resume [id]` | session picker (↑↓, Enter = attach and start if stopped, Del = delete the selected session, Esc) / attach by id; a running session's status reads paused («пауза»), «ждёт ответа» / "waits for you" while paused for a member's question, or, in the user's wrap-up mode, «завершается» / "wrapping up"; a session made by an earlier version (SPEC §17.2) reads «прежняя версия» / "earlier version" (before any other status; the picker's hint `id · status · goal` is plain text with no task count; a session created through the HTTP API, summary `via` "api", adds `HTTP API` after its status, uitext `sess_api`, SPEC §21.4): Enter and `/resume ID` print its message (`earlier_session`, or the legacy `main`'s `earlier_main`) and attach nothing, the picker closing; Del deletes it as usual |
| `/delete [id]` | delete a session after a confirmation («Нет» preselected); without an id a picker chooses it; the legacy `main`: `delete_legacy`, and when it was made by an earlier version its message instead, which names the file to remove by hand |
| `/goal [текст]` | show the goal panel / set a new goal (`set_goal`; first line = title, the rest = description); in a thread session the panel adds #1's vote line (it names the rule; «Решение о цели: …» before #1 exists) and the decision once done, and a new goal while one is set asks first «Посты #1 и #2 будут переписаны, голоса за цель сброшены. Продолжить?» («Нет» preselected) |
| `/board` | the board (`board`): one line per card, a parent's subtasks as dots in its line; in a thread session `/feed` |
| `/task N` | task with discussion (`task_detail` with the snapshot's tasks: a crew task's line «Групповая задача: до N участников, сейчас работают M» and the direct subtasks indented under «Направления (k)» / «Подзадачи (k)», between the description and the result; when the snapshot cannot be fetched, the task prints without them) |
| `/feed [@Имя] [текст]` | a thread session's feed (the `feed` tool, its text printed): an argument that starts with `@` is split by `console.match_addressee` over every `agents[]` name of the snapshot, retired ones included, plus `user` / `пользователь` (the user's posts, `by` "user"): the name is `by`, the rest `query` (the posts' titles and texts); an `@` that matches nobody prints «Нет такого участника: …» and sends nothing; without `@` the whole argument is `query` |
| `/post [N]` | a thread session's post N (`#N`, `pN` too) from GET /api/posts/N (`post_view`: the post, its votes, #1's vote line and voters, the comment tree with `cM` ids and votes; its comments feed the `cM` suggestions); `/post` alone: the next input is a new post (first line = title, the rest = text) |
| `/comment N [cM] текст` | comment on post N (`comment`); a second word `cM` makes it a reply to comment M (`reply_to`; a comment of another post is refused by the forum, `No comment c31 on #9`); the text is required; the post.comment line says it |
| `/like N\|cN`, `/dislike N\|cN`, `/unvote N\|cN` | `vote` with `like`, `dislike`, `none`: a bare number N is sent as `#N`, `#N`, `pN`, `cN` as typed; the tool's answer is printed (the user's votes are shown, never counted) |
| `/done [итог]` | a thread session's goal completed by the user (`swarm_control` `complete_goal`, `goal_summary` when given) after a `ConfirmDialog` «Отметить цель достигнутой?» («Нет» preselected); in a board session «На доске цель завершают агенты (goal_complete)» |
| `/agents` | team table |
| `/roles [роль]` | the role catalog (`roles_table`) / one role in full (`role_detail`) |
| `/skills`, `/skills lib`, `/skills add X [--pick a,b] [--replace]`, `/skills update X`, `/skills rm X`, `/skills show X` | the session's skills (`skills_table` from the state; without a session: the next new session's) / the library, the host's and Claude Code's skills / attach a reference (`pdf`, `claude-user:pdf`) or import a folder, .zip (a relative path or `~` resolved here when the hub is on this computer) or Git URL and attach it (`skill_attach`); without a session it is kept for the next new session, as `--skill` / again from its own source (`<from>:X` with replace; refused for a member's proposal) / `skill_detach` / the session's copy of an attached skill, else the library's (`claude-user:x`: that one) |
| `/skills pending [id]`, `/skills approve X [replace] [--session ID]`, `/skills reject X [причина] [--session ID]`, `/skills reinstall X [python\|node]`, `/skills log X [python\|node]`, `/skills clean-envs` | the proposals waiting for the library decision (also of a stopped session; launcher; for another session than the attached one the header shows the commands with `--session ID`) / the decision (`skill_approve` in a running session, `POST …/skills/X/decide` on a stopped one; `--session ID`: another session's proposal through that route, running or stopped, without attaching or starting it; a library clash asks before replacing; the reason of a "don't save" is optional, as on the web pages) / install the packages again (`skill_reinstall`) / the install log / remove the skill environments no session uses (launcher; the line says how many were kept and why: in use or being built) |
| `/jobs`, `/jobs jN`, `/jobs stop jN …` | the agents' background jobs (`jobs_table` from the state) / one job's output (the `jobs` tool as the user, `job_output`) / stop jobs and everything they started (`job_stop`, its result printed); `stop` also as `kill` / `стоп`; a job id as `j3`, `3`, `#3` or `%3`; anything else: the usage line |
| `/to Имя\|all` | set the addressee |
| `/hire Роль [\| инструкции]` | `hire_agent`; the instructions are optional for a catalog role (sent as `""`) |
| `/trace [Имя\|N]`, `/span N [ctx]` | traces list / trace N / span / its context |
| `/files [путь]`, `/cat путь` | workspace listing / file with syntax highlighting |
| `/unlock путь` | remove a member's lock on a file or folder (`file_unlock`, the path as it was locked; quotes around it are dropped): the members waiting for it are woken; the tool's answer is printed (`Unlocked docs (it was locked by Anna Smith).`, or why not: the path lies under a folder lock, which it names, or is not locked) |
| `/cd [путь\|--default]` | the session folder (path; own / moved here / a project folder; missing) / move the session to another folder or adopt one, after a confirmation (§4.5); without a session: the folder of the next new session (as `--workspace`; `--default` clears it) |
| `/copy-from [путь\|--none]` | the folder or .zip whose copy the next new session gets (as `--copy-from`; SPEC §17.2 "Copying files into a new session"), with or without a current session; without an argument shows the choice, `--none` clears it (§4.5). Launcher only |
| `/cost` | spending per agent |
| `/status` | setup and session status (with the session folder) |
| `/model [профиль]` | list model profiles (✓ default; columns profile, model, provider, prices, key); with an argument set the default profile in the settings (new sessions and new hires), and for a profile whose tokens count as $0 (`price_source` none / partial) a warning line: «У профиля «{name}» не указаны {fields}: эти токены считаются по $0, и бюджет их не видит (если провайдер не сообщает стоимость сам). Цены — в /settings» / "Profile "{name}" has no {fields}: …" (i18n `model_no_prices`) |
| `/pause` | pause / resume the swarm (toggle, `swarm_control`; a successful result is not printed (a refusal is): the `⏸` line and, with jobs running, the `u_paused_jobs` line say it); during a question pause it resumes without the answer (the asker takes its own defaults) |
| `/wrapup [off]` | wrap-up mode on (`on`/`вкл` or nothing) or off (`off`/`выкл`): the agents finish their tasks with what they have, start no new computations, and no new background jobs start (`swarm_control` wrap_up; the `swarm.wrap_up` event prints the change, a no-op prints the tool's answer) |
| `/clarify [on\|off]` | clarify mode, `[swarm] clarify` (SPEC §3.1): questions before the plan, and an agent's critical question pauses the swarm (`on`/`вкл`, `off`/`выкл`; anything else: the usage line). In a session: that session's setting (`update_session` {"swarm": {"clarify": bool}}; «В этой сессии цель уточняется: …» / «…не уточняется: …»; the planning task already on the board stays as it is), without an argument its state («Уточнение цели в этой сессии: вкл (своя настройка сессии)», or «как в общих настройках»); `main` has no settings of its own: without an argument it shows the general setting as its state («Уточнение цели в этой сессии: вкл (как в общих настройках)»: main has no overrides), and `on` / `off` change nothing and send no PATCH («У сессии main нет своих настроек: уточнение цели задаётся в общих настройках»). Without a session: the window's new sessions (§4.5), without an argument their state (source «настройка этого окна» or «как в общих настройках»). Launcher only |
| `/rule [democracy\|veto]` | (also `демократия\|вето`) a thread session's goal rule: without an argument «Решение о цели в этой сессии: демократия», with one `update_session` {"swarm": {"goal_rule": …}} (live: the vote is counted again); in a board session, `main` included, «Решение о цели действует только в сессии-треде» and no PATCH; without a session the rule of the thread sessions this window creates (§4.5), as `/clarify`. Launcher only |
| `/mode [board\|thread]` | (also `доска\|тред`) without a session the work mode of the sessions this window creates (§4.5); in a session its mode («Режим работы этой сессии: тред»), an argument refused with «Режим выбирается при создании сессии». Launcher only |
| `/budget N`, `/max N` | limits |
| `/approve имя [sha256]`, `/approve N [комментарий]` | MCP approval (`mcp_approve`; `sha256`: the digest the dialog, `mcp_list` or the MCP card shows, in full or its first 8 or more hex digits; without it, the digest of the last dialog shown for that server, put off with Esc, so code created again since is refused); accept a task in review (`task_review`) |
| `/reject имя [почему]`, `/reject N что исправить` | MCP rejection; return a task in review (the comment is required; after N it is free text taken as typed, without one pair of quotes around all of it) |
| `/stop` | stop the session (agents stop; resumable) |
| `/web` | open the session board in the browser (`webbrowser.open`) |
| `/settings` | print the model profiles (prices and key state, never the key) and open `/#settings` in the browser |
| `/verbose` | cycle verbosity (same as Shift+Tab) |
| `/lang ru\|en` | UI language (persisted in `<home>/.dreamteam/tui.json`) |
| `/clear` | clear the screen |
| `/exit`, `/quit` | quit |

Unknown command: `⚠ Неизвестная команда /x. /help — список.` with "did you mean" suggestions.

A thread session (SPEC §22.8): `/help` and the `/` suggestions list the commands of the session's mode (the
`modes` of a `Command`; `cmd_<name>_thread` / `cmdargs_<name>_thread` word `/clarify`, `/approve` and `/reject`
for it, and the footer says `#` lists posts). `/task N`, and `/approve N` or `/reject N` with a number, print «В
треде нет задач: /post N, /comment N, /like N» and send nothing (`/approve имя` and `/reject имя` of MCP are
unchanged). In a board session the thread commands print «В этой сессии доска задач: /board, /task N». `/clarify
on` in a thread session says that the agents ask the user in #2 before the work starts and that a #2 already posted
stays as it is.

### 4.4 Keys

| key | action |
|---|---|
| Enter | send / run the selected suggestion |
| Alt+Enter, Ctrl+J, `\`+Enter | newline |
| Tab | complete the selected suggestion |
| ↑/↓ | move in suggestions, else history |
| Esc | close suggestions or a dialog; else interrupt a running `!command`; else, while agents work: pause the swarm (prints `⏸ …`). Neither Esc nor `/pause` stops the agents' background jobs (`/jobs stop jN` does): with jobs running, a `u_paused_jobs` line names them; `/pause` during a question pause goes on without the answer |
| Shift+Tab | cycle verbosity quiet → normal → verbose (shown in the status line) |
| Ctrl+O | toggle verbose |
| Ctrl+C | clear the input; else interrupt a running `!command`; on an empty input "Нажмите Ctrl+C ещё раз для выхода" (2 s), twice → exit |
| Ctrl+D | exit on an empty input |
| Ctrl+L | clear the screen |
| `?` on an empty input | `shortcuts_view` |

### 4.5 Live behaviour

- A session the TUI has just created (`new_session` → `attach(fresh=True)`) is followed from event 0: the
  catch-up replays its journal (the starting team joining, the goal panel, the first tasks and messages),
  so nothing that happened before the stream connected is lost and the goal is printed once.
- After attaching to an existing session:
  - print the goal panel, a one-line board summary (`Задачи: ☐ 3 · ◐ 2 · ☒ 5`; every task, directions included)
    and the last 6 messages between the user and agents (the newest messages of everyone merged with the user's
    inbox, so an old question to the user is not lost behind agent-to-agent traffic); a thread session (the
    snapshot's `swarm.mode`, else the summary's `mode`) prints #1's vote line and the feed's first 5 rows
    (`feed_rows`) in place of the board summary;
  - then follow `client.stream(sid)`; every event goes through `render.event` at the current verbosity.
  - Attaching is transactional: the start, the event baseline, the state and the history are fetched first;
    only then is the current session left. A failed `/resume` or picker choice keeps the current session.
    Answers for a session the user has left meanwhile (a slow state refresh) are not applied.
  - The event baseline is taken before the history; a message printed as history is not printed again
    when its `message.sent` is replayed (by message id).
- Sessions made by an earlier version (summary `earlier_version`, SPEC §17.2) are never opened. Their message is
  printed in the UI language (`earlier_session`, the twin of `sessions.EARLIER_VERSION_TEXT`; the legacy `main`:
  `earlier_main`, which names `{home}/.dreamteam/swarm.db` to remove by hand); `{version}` is the hub's, `{home}` the
  summary's `dir`, else the hub's home, else its project, the TUI's own home only for the launcher it runs itself,
  else `earlier_home` («<домашняя папка>» / "the home"). `-r ID` of one: the message under the welcome box (no
  session line in the box), no start request, nothing attached; a prompt given with it stays in the input line.
  A refused session ends `--skill`'s resume attempt (no later resumed session gets the skills), and the skills go to
  a session `/new` creates, as after `-c` with no sessions. A start answered 409 with `earlier_version` (a list gone
  stale, or a message typed into a stopped session an import replaced) prints the message instead of the hub's
  text: the typed message is not sent, and the session is left. A stream closed 1011 «made by an earlier version»
  (the state `earlier`) prints it, leaves the session and stops reconnecting; the hub accepts the socket before
  closing it, so «Связь с хабом восстановлена» / "Reconnected to the hub" can print just before.
- Before updating to 0.2.0, finish or export the sessions in which agents already worked: 0.2.0 lists them but does
  not open them, and there is no conversion.
- Deleting a session (`/delete`, Del in the picker): the main session of a project home (`legacy`) is refused
  at once, as the hub would. Otherwise a `ConfirmDialog` («Удалить сессию «X»?», what is deleted, that a
  workspace folder outside the session stays, and that a running session's agents are stopped; «Нет»
  preselected), then `client.delete_session(sid)` (`DELETE /api/sessions/{sid}?confirm={sid}`) under a
  `BusyDialog` that takes the keys (nothing typed meanwhile is sent or becomes a goal). The picker, the
  confirmation and the busy notice are one `dialog_flow()`: an MCP approval waits until it ends instead of
  popping up between its steps. The picker comes back with the sessions left (`/delete` without an id closes
  after the deletion). Deleting the current session interrupts a running `!` command first (its folder could
  not be moved away on Windows) and leaves the session quietly: its stream ends while the hub deletes, and
  those connection states are not printed. A 404 means it was deleted meanwhile (success). Other refusals
  (files in use) are printed and keep the session; the hub stopped it before trying, so it is shown stopped,
  and the connection states held back meanwhile are handled then. Members' skill proposals waiting for the
  user's library decision (the summary's `skills_pending`, or a 409 with `pending_skills` for one proposed since)
  are not lost silently: after the confirmation a `ChoiceDialog` «Скиллы ждут решения» names them and offers
  «Сохранить в библиотеку и удалить» (`skills=save`; a clash with the library refuses the delete, printed) /
  «Удалить вместе с ними» (`discard`) / «Отмена».
- The work mode and the goal rule of new sessions (SPEC §22.8): `--mode board|thread` and `--goal-rule
  democracy|veto`, and `/mode`, `/rule` without a session, are window-wide like `--clarify`: they set
  `overrides["swarm"]["mode"]` / `["goal_rule"]` of every session this window creates (with a launcher and nothing
  attached the start prints «Новые сессии из этого окна работают в режиме: тред»). The hub stores a thread session's
  mode and rule and drops both for a board session; an existing session keeps its mode (`/mode X` in it is
  refused), and its rule changes with `/rule X`.
- After a live vote on #1 (`post.vote` target `p1`) the snapshot is fetched again and its `goal_vote` printed under
  the vote's line (not in quiet, nor for a replayed vote). The `post.*` events refresh the snapshot (its `posts` feed
  the `#` suggestions) and are replayed after a reconnect (`CATCHUP_TYPES`; a board session has none).
- The session picker's hint says «тред» / "thread" after the status of a thread session (uitext `sess_thread`, before
  `HTTP API`).
- Clarify mode of new sessions (SPEC §3.1): `--clarify` / `--no-clarify` and `/clarify on|off` without a session are
  window-wide, like `/team` (not one-shot, like `/cd`): both set `overrides["swarm"]["clarify"]` (an explicit bool)
  of every session this window creates from then on («Новые сессии из этого окна сначала уточняют цель (/clarify off
  — выключить)» / «…не уточняют цель (/clarify on — включить)»; with a launcher, nothing attached and clarify on, the
  start prints the first line too). `/clarify on|off` in a session changes only that session.
- A question pause (SPEC §3.1; `swarm.paused` with reason `question`, or the state's `swarm.question` after an
  attach or a reconnect) sets the TUI's `question` {asker, message_id}: the asker becomes the addressee (§4.2), the
  box title and the spinner say whom to answer; any other `swarm.paused` (a budget pause that ended the question
  included) or a `swarm.resumed` clears it.
- The session folder, `/cd` (launcher sessions; SPEC §17.2 "Workspace folder"). Without a current session,
  `/cd PATH` only chooses the folder of the next session created here (the same as `--workspace`, checked by
  the hub when the session is created; «Новая сессия будет работать в папке …»), `/cd --default` forgets it.
  - `/cd` prints «Папка сессии: <path> (своя папка сессии | своя папка сессии, перенесена сюда | папка
    проекта: агенты коммитят в её текущую ветку)», a red line when that folder does not exist, and the hint
    «/cd <папка> — перенести сессию в другую папку, /cd --default — вернуть в её собственную».
  - `/cd PATH`: quotes around PATH are dropped. When the hub is local, `~` is expanded and a relative path is
    resolved against the TUI's current directory; for a remote hub only an absolute path is accepted («Хаб не на
    этом компьютере: укажите абсолютный путь к папке»). `/cd --default` targets `<session dir>/workspace`. The
    main session of a project home (`legacy`) is refused at once. An existing file is refused at once.
  - The current folder itself: nothing is asked, the hub answers "unchanged" («уже работает в …»).
  - Otherwise a `ConfirmDialog` asks first, its title «Перенести сессию «X» в <path>?» («Вернуть сессию «X» в её
    собственную папку <path>?» for `--default`). Its text is worded from what the TUI sees in the folder
    (`console.cd_preview`, shared with the console; the hub decides):
    - missing / empty: «Папки нет — она будет создана; файлы и история git переедут.» / «Папка пустая: файлы и
      история git переедут.» («Да» preselected). After a folder the session adopted: «…сессия начнёт в ней с
      чистого листа…; ваша папка … останется как есть, переедут только MCP-серверы сессии.» After a folder
      that is gone: «Прежней папки … нет — переносить нечего…».
    - with files: «Папка не пустая: агенты будут работать с её файлами и коммитить в текущую ветку (прежняя папка
      … останется как есть). Продолжить?» («Нет» preselected). `--default` with the session's old files still
      there: «…агенты вернутся к ним…».
    - a remote hub: both cases are explained. A running session adds «агенты остановятся на время переноса и
      продолжат работу». A running `!` command in the folder whose files leave it (a move into an empty or
      missing folder from a folder of the session's own: `console.cd_moves_files`) adds «Выполняющаяся команда !
      будет остановлена»; an adopt, or leaving the user's folder, moves none of the files there, and the command
      goes on.
  - Esc or «Нет»: «Папка сессии не изменилась». «Да»: that `!` command is interrupted first (Windows cannot move
    files in use, and it must not go on writing into the emptied folder), then `client.set_workspace(sid, path,
    expect)` runs under a `BusyDialog` («Переношу сессию…»), all in one `dialog_flow()`. `expect`
    (`console.cd_expect`) is the mode the question announced ("moved" for an empty or missing folder, "adopted"
    for one with files, none for a remote hub): the hub refuses (409) when the folder changed since. The session
    stops and starts again in its new folder: losses of its stream meanwhile are held back (a loss not made good
    when the move ends gets the usual grace, then «нет связи»), so a move prints no connection lines.
  - The result is printed line by line (`console.cd_result_lines`): «Сессия «X» теперь работает в <path>: файлы
    перенесены» (moved) / «…теперь работает в <path>» (nothing of the session's moved) / «…теперь работает с
    файлами папки <path>» (adopted); then the git outcome (history moved, the folder's repository and its
    current branch, a new repository, git off, no git), the MCP servers that moved, «Прежняя папка … осталась на
    месте» (after the user's folder whose repository had the session's MCP servers committed: «…MCP-серверы
    сессии (mcp/…) убраны из неё, удаление закоммичено там (<commit>)», or, when that commit could not be made,
    «…это удаление там не закоммичено (…): закоммитьте его или верните файлы (git checkout -- …)»), «Прежней
    папки … не было…», and in red «Сессия не запустилась снова: …» (`start_error`). A refusal (e.g. 409: a
    repository with uncommitted changes — «Commit or stash them first», a merge in progress, a folder that
    changed since the question) is printed as an error and nothing changes. The new summary replaces the
    session's (status line, `!`, `/status`).
- A copy of files for the next session, `/copy-from` (launcher only; SPEC §17.2 "Copying files into a new
  session"). It is always about the next session created here, with or without a current session, like `/cd PATH`
  without one: `TUI.choose_copy_source` sets `copy_from_override`, which `--copy-from` sets at the start.
  - `/copy-from` alone prints «Новая сессия получит копию файлов из <path>», or «Без копии файлов: /copy-from
    <папка или .zip> скопирует их в следующую новую сессию» when none is chosen; `/copy-from --none` clears it
    («Следующая новая сессия будет без копии файлов»).
  - `/copy-from PATH`: resolved as for `/cd` (`resolve_folder`: `~` and a relative path against the TUI's current
    directory when the hub is local, else only an absolute path, «Хаб не на этом компьютере: …»). On a local hub a
    file that is not a .zip is refused at once («… — файл, но не архив .zip»); the hub checks the rest when the
    session is created.
  - `new_session` sends it as `copy_from` (`client.create_session`, timeout 900 s). After a successful create the
    choice is cleared and «Скопировано в папку сессии: файлов N (size) из <source>» is printed, plus «Не
    скопировано: ссылок N, папок по имени N, особых файлов N» when something was left out; a refused create keeps
    the choice for the next try, as for `/cd`.
- A session in a folder it adopted is checked again by the hub at every start (SPEC §17.2): when the user left
  uncommitted changes there meanwhile (or a detached HEAD, a merge halfway), the start is refused with the hub's
  409 text, printed as any start error; the user commits or stashes, and the next message starts it.
- A session whose folder outside it does not exist (deleted, an unplugged drive) cannot start (409). Attaching
  to it (`/resume`, the picker, `-r`, `-c`) attaches it stopped instead of failing, with «Сессия «X» не запущена:
  папки … нет. Верните её (например, подключите диск) или перенесите сессию: /cd <папка> или /cd --default»;
  a message to it (which starts it) gets the same text. `/cd` then moves it (nothing to move: «Прежней папки …
  не было…»), and the next message starts it.
- `agent.status` and `agent.usage` events update the spinner. "Working" means the set of agents with status
  `working`. Elapsed time counts since the set became non-empty. Tokens and cost are summed over
  `agent.usage` since then. The spinner frame advances every 120 ms (refresh_interval); the verb changes
  every ~8 s.
- The state snapshot (`/api/state`) is refreshed at most every 2 s, and after events that change agents,
  limits, the goal or background jobs (`job.*`). It feeds the status line, `@`/`#` suggestions and the addressee
  logic.
- Background jobs (SPEC §7): `job.started` / `job.ended` print one dim line each (`⚙ Анна Смирнова · фоновый
  процесс j3: npm run dev`, `⚙ Анна Смирнова · процесс j3 остановлен вами (25m 00s): npm run dev`; hidden in
  quiet). While jobs run the status line says «процессы N» (agents asleep while their jobs work: the session is
  not stalled), and `/status` lists them. Quitting the TUI with an owned launcher stops the sessions and so their
  jobs; with an external hub they go on until their session stops.
- Messages to the user are printed in full, are marked read (`mark_read` with the sender), and make the
  sender the addressee when the user has not chosen one explicitly in the last 60 s.
- MCP approval: on `mcp.*` events with status `pending` (or a notification `u_mcp_pending`), the input area
  is replaced by the approval dialog (dialogs.py). The dialog shows: server name, owner, scope (translated),
  description, command (the forge's public record has none yet: `python mcp/<name>/server.py` plus the
  requirements, and a «/cat mcp/<name>/server.py» hint), tools. Options: «1. Да, разрешить», «2. Нет,
  отклонить (с комментарием)». Esc keeps it pending for later (`/approve <name>`, which then sends the digest this
  dialog showed: code created again meanwhile is not approved unseen). Several pending servers are
  queued. The dialog pops up by itself, so it waits while the user is typing (the status line says
  «MCP-сервер … ждёт одобрения — отправьте или очистите ввод»), and Enter / digits do not choose during its
  first 0.6 s.
- A member's skill proposal (the state's skills with `library: "pending"`; `skill.proposed` asks again about one
  put off before): the same queue, after the pending MCP servers, shows `SkillApprovalDialog` «Агент предлагает
  скилл»: the name, owner, the files with their sizes and the first 8 lines of SKILL.md after its front matter
  (both fetched from the session copy, `GET …/api/skills/x?from=session`; when more follows, «… весь SKILL.md:
  /skills show x»), description, what its packages install (or that installing is off), and that the
  swarm uses it already (the decision is only about the library). «1. Сохранить в библиотеку», «2. Не сохранять (с
  причиной)» (the input box asks for the optional reason, its title «Скилл x»), Esc «решить позже (/skills
  approve имя)». A decision made elsewhere (`skill.library`, the web page) closes the dialog. The library holding
  a different skill of that name asks before replacing it.
- On connection loss the status line shows «нет связи…» and input stays usable (commands fail with a clear
  error; a hub that does not answer: «Хаб … недоступен»). On reconnect the TUI re-syncs: state, plus the
  journaled events of the gap (messages, notifications, goal, tasks, hires, swarm, MCP, skills). The replay covers
  only those types (a thread session's posts, comments and votes, `post.*`, too), so it is no high-water mark: a live
  event is dropped only when the live stream or the replay already handled its id. A stream the hub refuses for a
  session that no longer exists (404 over REST) ends the attachment with «Сессии … больше нет».
- On exit, if `conn.owned`, print «Сессии остановлены — продолжить: dreamteam -c» and close the
  connection.

## 5. CLI wiring (cli.py)

- `dreamteam` with no arguments runs the TUI when stdin and stdout are TTYs, else `serve`.
- `dreamteam "текст"` (a first positional argument that is not a command) runs the TUI with an initial
  prompt.
- `dreamteam -p "текст" [--output-format text|json|stream-json] [--verbose] [--timeout S]
  [--no-auto-reply]` runs print mode.
- `-c/--continue` attaches to the most recently active session, never one created through the HTTP API (summary
  `via` "api": a client's job, which a busy client would otherwise make the most recent;
  `instruct.without_api_sessions`, SPEC §21.4). When only such sessions exist, nothing is attached and the welcome
  box is followed by `no_sessions_continue_api` (ru «Нет сессий, которые можно продолжить: сессию, созданную через
  HTTP API, -c не выбирает, её открывают через /resume id», en "There is no session to continue: -c never picks a
  session created through the HTTP API; open one with /resume id"; `no_sessions_continue` with no session at all).
  When the one it picks was made by an earlier version (SPEC §17.2) it never passes over it for an older one:
  `continue_earlier` under the welcome box, nothing attached, a prompt given with it kept in the input line
  (`-p -c`: exit 1, §2).
- `-r/--resume [ID]` opens the picker, or attaches to ID. `-r ID` of a session made by an earlier version: its
  message under the welcome box, nothing attached (§4.5; `-p -r ID`: exit 1 with the English message, §2).
- Shared options: `--home`, `--lang ru|en`, `--model PROFILE`, `--agents N`, `--team "ROLE[*N],…" | NAME`,
  `--max-agents N`, `--budget USD`, `--title T`, `--workspace DIR`, `--copy-from DIR|ZIP`, `--host`, `--port`.
  `--team` is the starting team of the session this run creates (`starting_roles`; `start_agents` = its size unless
  `--agents` is given). It also takes the name of a team saved in the settings, copied at launch (SPEC §18.3 has the
  rule, its refusals and the note on stderr); `--agents` cannot go with a saved team. `-p` with `-c` or `-r ID` checks
  only its syntax.
- `--skill REF|PATH|URL` (repeatable) is a skill of the session this run creates (with `-c` / `-r`: attached to the
  session resumed first, also when it runs; a session refused as one of an earlier version ends that attempt, and
  the skills go to a session `/new` creates, §4.5); `/skills add` without a session adds to the same list.
- `--workspace DIR` is the folder of the session this run creates (the TUI's first new session, or the
  session of `-p`): `~` and relative paths are resolved against the current directory; an empty or missing
  folder becomes its workspace, a folder with files (the user's project) is adopted (SPEC §17.2). With `-c` /
  `-r`, or for a file, it is refused (exit 2): an existing session moves with `/cd`.
- `--copy-from DIR|ZIP` is a folder or .zip copied into the folder of the session this run creates before its first
  start (the TUI's first new session, as `/copy-from`, or the session of `-p`; SPEC §17.2 "Copying files into a new
  session"). `~` and relative paths are resolved against the current directory; a file that is not a .zip, and
  `-c` / `-r`, are refused (exit 2). With `--workspace` the copy goes into that folder, which must be empty or
  missing.
- `--mode board|thread` and `--goal-rule democracy|veto` (default: the settings) are the work mode and the goal rule
  of the sessions this window creates (`overrides["mode"]`, `overrides["goal_rule"]`, window-wide like `/mode` and
  `/rule` without a session, §4.5; with `-c` / `-r` too). `-p` with `-c` / `-r` refuses either (exit 2: an existing
  session keeps its mode; its rule changes with `/rule` or in its ⚙ settings).
- `--clarify` / `--no-clarify` (default: the settings) is `[swarm] clarify` of the sessions this window creates
  (`overrides["clarify"]`, window-wide like `/clarify` without a session, §4.5; with `-c` / `-r` too). With `-p`,
  `--clarify` needs `--no-auto-reply` (else exit 2: with automatic replies nobody answers the questions, and the
  session plans as usual), and either flag is refused with `-c` / `-r` (exit 2, checked first: change an existing
  session with `/clarify` or in its ⚙ settings).
- `dreamteam tui` (alias `chat`) is the explicit subcommand with the same options.
- `serve` stays the headless web server; `run` stays the legacy single-swarm mode.
