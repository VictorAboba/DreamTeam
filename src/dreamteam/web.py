"""Web server: REST API + WebSocket for the online board UI and console, and the hub MCP endpoint."""

from __future__ import annotations

import asyncio
import contextlib
import hmac
import html
import ipaddress
import logging
import os
import re
import stat
import time
import urllib.parse
from pathlib import Path
from typing import TYPE_CHECKING, Any, Callable, Collection, Mapping

import uvicorn
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import FileResponse, HTMLResponse, PlainTextResponse
from starlette.routing import Mount, Route, WebSocketRoute
from starlette.staticfiles import StaticFiles
from starlette.websockets import WebSocket, WebSocketDisconnect

from . import __version__, hubauth, netoff, roles
from . import skills as skill_lib
from .copyfrom import CopyError, CopyLimits, hub_in_container
from .db import loads
from .hub_mcp import LIBRARY_TOOLS, LOOPBACK_HOSTS, MCPHttpEndpoint
from .httpjson import JSONResponse, json_text
from .models import AUTO_REPLY_HEADER, USER, ToolError
from .skills import Library, Limits, SkillError
from .tools import ToolContext, call_tool
from .trace_api import trace_routes

if TYPE_CHECKING:
    from .config import Config
    from .swarm import Swarm

log = logging.getLogger(__name__)

STATIC_DIR = Path(__file__).parent / "static"
# hostnames as urllib.parse reports them (IPv6 without brackets)
LOOPBACK_NAMES = frozenset({"127.0.0.1", "localhost", "::1"})
ALLOWED_HOSTS_ENV = "DREAMTEAM_ALLOWED_HOSTS"   # extra Host names (comma-separated), e.g. behind a reverse proxy
PUBLIC_URL_ENV = "DREAMTEAM_PUBLIC_URL"         # base URL users reach the hub at (e.g. a Docker port mapping)
GRACEFUL_SECONDS = 3                            # open connections (long polls) get this long on shutdown
INBOX_PAGE = 500                                # messages / notifications per /api/inbox response
TOKEN_TEXT = ("This DreamTeam hub needs its token: open the board URL with ?token=<token> (the one `dreamteam sandbox` "
              "prints, or the one whose SHA-256 the hub was given), or send the header Authorization: Bearer <token>.")
# the external HTTP API v1 (docs/SPEC.md §21): its paths, and the scope key the guard's v1 branch sets to who calls
API_PREFIX = "/api/v1"
API_CALLER = "dreamteam.api_caller"
API_CALLERS = ("owner", "api")   # the hub token or the in-process own_token(); the API token
BEARER_REALM = 'Bearer realm="DreamTeam"'
API_TOKEN_TEXT = (f"The API needs a token: send the header Authorization: Bearer <token>, with the API token "
                  f"({hubauth.API_TOKEN_ENV}) or the hub token ({hubauth.TOKEN_ENV}).")
API_DISABLED_TEXT = (f"The API is off on this hub: it has neither an API token ({hubauth.API_TOKEN_ENV}) "
                     f"nor a hub token ({hubauth.TOKEN_ENV}).")
JSON_TYPE_TEXT = "Content-Type must be application/json"
FILES_UPLOAD_PATH = "/api/files/upload"


def is_api_path(path: str) -> bool:
    """A path of the external API (docs/SPEC.md §21.1): `/api/v1` itself or a path under `/api/v1/`, as the server gave
    it (`..` and `//` are never resolved: `/api/v1/../api/settings` is a v1 path, which v1 answers 404, and
    `//api/v1/options` is none). The guard's v1 branch and the launcher's dispatcher decide by this one predicate."""
    return path == API_PREFIX or path.startswith(API_PREFIX + "/")


def _split_hostport(value: str) -> tuple[str, int | None] | None:
    """`name[:port]` or `[v6][:port]` -> (lowercase hostname without brackets, port); None if malformed."""
    value = (value or "").strip().lower()
    if not value:
        return None
    try:
        parts = urllib.parse.urlsplit("//" + value)
        hostname, port = parts.hostname, parts.port
    except ValueError:
        return None
    if not hostname or parts.username is not None or parts.path or parts.query or parts.fragment:
        return None
    return hostname, port


def _parse_origin(value: str) -> tuple[str, int] | None:
    """Browser Origin `scheme://host[:port]` -> (hostname, effective port); None for `null` or garbage."""
    try:
        parts = urllib.parse.urlsplit((value or "").strip().lower())
        hostname, port = parts.hostname, parts.port
    except ValueError:
        return None
    if parts.scheme not in ("http", "https") or not hostname or parts.username is not None \
            or parts.path not in ("", "/") or parts.query or parts.fragment:
        return None
    return hostname, port or (443 if parts.scheme == "https" else 80)


def _is_ip(hostname: str) -> bool:
    try:
        ipaddress.ip_address(hostname)
        return True
    except ValueError:
        return False


def env_allowed_hosts() -> frozenset[str]:
    raw = os.environ.get(ALLOWED_HOSTS_ENV, "")
    names = set()
    for item in raw.split(","):
        parsed = _split_hostport(item)
        if parsed:
            names.add(parsed[0])
    return frozenset(names)


def env_public_origin() -> tuple[str, int] | None:
    """(hostname, effective port) of the origin of DREAMTEAM_PUBLIC_URL, its path aside; None if unset or no URL."""
    try:
        parts = urllib.parse.urlsplit(os.environ.get(PUBLIC_URL_ENV, "").strip())
    except ValueError:
        return None
    return _parse_origin(f"{parts.scheme}://{parts.netloc}") if parts.netloc else None


class GuardMiddleware:
    """DNS-rebinding guard (Host check), cross-site guard (Origin check, also for WebSockets), the hub token and
    JSON-only POSTs (blocks cross-site form posts), except `raw_posts`: an exact path mapped to the other content
    types a POST there may have, one (a string) or several (e.g. the launcher's zip upload, application/zip, which no
    cross-site page can send without a preflight the hub never answers).

    Loopback bind: Host must be localhost / 127.0.0.1 / [::1]. Any other bind (0.0.0.0 in Docker, a LAN
    address): Host may also be the bind address, or an IP literal (a rebinding attack always arrives with the
    attacker's domain name) that is the address the connection reached, or any IP literal on a request with the
    token (a port mapping that rewrites the address). Names in DREAMTEAM_ALLOWED_HOSTS are accepted in both cases.
    An Origin must be the very origin the request was made to (its host and port), the origin of DREAMTEAM_PUBLIC_URL,
    or an allowed name: another port of a loopback name is another program on this computer, never the board.

    `token` (hubauth.py; default: hubauth.hub_digest(), from DREAMTEAM_HUB_TOKEN_SHA256 or DREAMTEAM_HUB_TOKEN): every
    HTTP and WebSocket request needs it, from the hub's own loopback too (the agents' commands in the sandbox's
    container come from there), as `Authorization: Bearer <token>` or as the cookie a board URL's one-time `?token=`
    sets (HttpOnly, SameSite=Strict; the hub redirects to the URL without it). The header may also carry
    hubauth.own_token(), which only the clients in this process have (hubauth.serving): a hub started with the digest
    alone has no other token for its own console. 401, or a closed WebSocket, without it. The guard keeps only the
    token's SHA-256. A request the cookie authorizes takes no Origin but its own (host and port): browsers send a
    cookie to every port of a host, and a page on another port of 127.0.0.1 is the same site for SameSite. No token:
    nothing is asked of anyone (the default hub on 127.0.0.1).

    `api` (the launcher's guard): the external API's branch (docs/SPEC.md §14, §21.1) for every path is_api_path
    takes. There only the header `Authorization: Bearer` counts, never the cookie or a `?token=`: the hub token or
    own_token() is the hub's owner, `api_token` (default: hubauth.api_digest(), read once here: a malformed digest
    variable gives a new random digest at every call) the API caller; scope[API_CALLER] says which. A hub with neither
    token answers 403 `api_disabled`, a request without a valid Bearer 401 `token_required`, and every refusal there is
    JSON `{"error", "code"}`. The API token opens no other path: every other one keeps the rules above and their
    plain texts.
    """

    def __init__(self, app, loopback: bool | None = None, *, host: str = "127.0.0.1",
                 extra_hosts: frozenset[str] | set[str] = frozenset(), token: str | None | object = hubauth.FROM_ENV,
                 raw_posts: Mapping[str, str | Collection[str]] | None = None, api: bool = False,
                 api_token: str | None | object = hubauth.FROM_ENV):
        self.app = app
        # exact path -> the other content types a POST there may have, without parameters, lowercase (no prefix:
        # "/api/uploads/" is not "/api/uploads")
        self.raw_posts: dict[str, frozenset[str]] = {
            path: frozenset([kinds.lower()] if isinstance(kinds, str) else (kind.lower() for kind in kinds))
            for path, kinds in (raw_posts or {}).items()}
        self.loopback = (host in LOOPBACK_HOSTS) if loopback is None else loopback
        bind = _split_hostport(host if not (":" in host and not host.startswith("[")) else f"[{host}]")
        self.bind_host = bind[0] if bind else ""
        self.extra = frozenset(h.lower() for h in extra_hosts)
        self.public = env_public_origin()   # the board's address as users open it (a proxy may rewrite the Host)
        # the token's SHA-256 only: the guard never holds the token itself, and its digest lets nobody in
        self.digest: str | None = (hubauth.hub_digest() if token is hubauth.FROM_ENV
                                   else hubauth.digest(token) if token else None)  # type: ignore[arg-type]
        self.cookie = hubauth.cookie_name(self.digest) if self.digest else ""
        self.api = api
        self.api_digest: str | None = None   # the API token's SHA-256 (only with `api`)
        if api:
            self.api_digest = (hubauth.api_digest() if api_token is hubauth.FROM_ENV
                               else hubauth.digest(api_token) if api_token else None)  # type: ignore[arg-type]

    def host_allowed(self, hostname: str, local: str = "", authorized: bool = False) -> bool:
        """`local`: the address the connection reached (ASGI "server"); `authorized`: the request has the token."""
        if hostname in LOOPBACK_NAMES or hostname in self.extra:
            return True
        if self.loopback:
            return False
        if hostname == self.bind_host:
            return True
        return _is_ip(hostname) and (authorized or hubauth.same_ip(hostname, local))

    def credential(self, scope, headers: dict[str, str]) -> str | None:
        """How the request carries the token: "header", "cookie", "query" (a GET's `?token=`), or None."""
        if self.digest is None:
            return None
        scheme, _, value = headers.get("authorization", "").partition(" ")
        if scheme.lower() == "bearer" and any(hubauth.matches(value.strip(), d)
                                              for d in (self.digest, hubauth.own_digest()) if d):
            return "header"
        for item in headers.get("cookie", "").split(";"):
            name, _, value = item.strip().partition("=")
            if name == self.cookie and hubauth.matches(value.strip(), self.digest):
                return "cookie"
        if scope["type"] == "http" and scope.get("method") in ("GET", "HEAD") and self._query_token(scope):
            return "query"
        return None

    def api_caller(self, headers: dict[str, str]) -> str | None:
        """Who an external API request is (docs/SPEC.md §21.1), by its `Authorization: Bearer` header alone: "owner"
        for the hub token or own_token(), "api" for the API token; None for anything else (no header, another scheme,
        a wrong token, a cookie or a `?token=`)."""
        scheme, _, value = headers.get("authorization", "").partition(" ")
        if scheme.lower() != "bearer":
            return None
        value = value.strip()
        if any(hubauth.matches(value, d) for d in (self.digest, hubauth.own_digest()) if d):
            return "owner"
        if self.api_digest is not None and hubauth.matches(value, self.api_digest):
            return "api"
        return None

    def _query_token(self, scope) -> str | None:
        query = urllib.parse.parse_qsl(scope.get("query_string", b"").decode("latin-1"), keep_blank_values=True)
        return next((v for k, v in query if k == hubauth.QUERY_PARAM and hubauth.matches(v, self.digest or "")), None)

    @staticmethod
    def _wants_token_form(scope, headers: Mapping[str, str]) -> bool:
        """Only an HTML navigation gets the key form; machine clients and downloadable assets keep plain 401s."""
        if scope["type"] != "http" or scope.get("method") not in ("GET", "HEAD"):
            return False
        if "text/html" not in headers.get("accept", "").lower():
            return False
        path = scope.get("path", "")
        match = re.match(r"^/s/[a-z0-9][a-z0-9-]{0,63}(/.*)?$", path)
        rest = (match.group(1) if match else path) or "/"
        if rest in ("/api", "/static", "/mcp", "/manifest.webmanifest", "/sw.js"):
            return False
        return not rest.startswith(("/api/", "/static/", "/mcp/"))

    @staticmethod
    async def _token_form(scope, receive, send) -> None:
        raw = scope.get("raw_path")
        path = (urllib.parse.quote(raw.decode("latin-1"), safe="/%:@!$&'()*+,;=-._~", encoding="latin-1") if raw
                else urllib.parse.quote(scope.get("path") or "/"))
        action = html.escape("/" + path.lstrip("/"), quote=True)
        body = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DreamTeam — hub key</title><style>body{{margin:0;min-height:100vh;display:grid;place-items:center;
background:#0b0b0d;color:#ebe9e6;font:16px/1.5 system-ui,sans-serif}}main{{width:min(92vw,26rem);padding:2rem;
box-sizing:border-box}}h1{{color:#e8916f}}label{{display:block;margin:1.5rem 0 .4rem}}input{{width:100%;
box-sizing:border-box;padding:.7rem;background:#19191e;color:#ebe9e6;border:1px solid #55555f;border-radius:.4rem}}
button{{margin-top:1rem;padding:.7rem 1.2rem;background:#d97757;color:#111;border:0;border-radius:.4rem;cursor:pointer}}
.hint{{color:#aaaab2;font-size:.9rem}}</style></head><body><main><h1>DreamTeam</h1>
<p>Enter the hub key to open this page.</p><p lang="ru">Введите ключ хаба, чтобы открыть эту страницу.</p>
<form method="get" action="{action}"><label for="hub-token">Hub key / Ключ хаба</label>
<input id="hub-token" name="token" type="password" required autocomplete="current-password" autofocus>
<button type="submit">Open / Открыть</button></form>
<p class="hint">The key is used only to set the existing HttpOnly session cookie.<br>
<span lang="ru">Ключ используется только для установки существующей HttpOnly-cookie сессии.</span></p>
</main></body></html>"""
        response = HTMLResponse(body, status_code=401, headers={
            "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "WWW-Authenticate": BEARER_REALM,
            "Content-Security-Policy": ("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; "
                                        "base-uri 'none'; form-action 'self'; frame-ancestors 'none'"),
            "X-Content-Type-Options": "nosniff",
        })
        await response(scope, receive, send)

    async def _token_cookie(self, scope, receive, send) -> None:
        """A board URL with the right `?token=`: the cookie (the token the URL brought: the hub has only its digest),
        and the same URL without it (never in the history)."""
        query = urllib.parse.parse_qsl(scope.get("query_string", b"").decode("latin-1"), keep_blank_values=True)
        rest = urllib.parse.urlencode([(k, v) for k, v in query if k != hubauth.QUERY_PARAM])
        raw = scope.get("raw_path")
        # a path, never another host: "//host" and "/\host" both leave the hub in a browser (which also drops tabs
        # and newlines), so whatever is not plainly a path character is escaped, and leading slashes become one
        path = (urllib.parse.quote(raw.decode("latin-1"), safe="/%:@!$&'()*+,;=-._~", encoding="latin-1") if raw
                else urllib.parse.quote(scope.get("path") or "/"))
        location = "/" + path.lstrip("/") + (f"?{rest}" if rest else "")
        response = PlainTextResponse("", status_code=303, headers={"Location": location, "Cache-Control": "no-store"})
        response.set_cookie(self.cookie, self._query_token(scope) or "", path="/", httponly=True, samesite="strict")
        await response(scope, receive, send)

    @staticmethod
    def same_origin(origin: str, host: tuple[str, int | None], scheme: str) -> bool:
        """`origin` is exactly the one the request was made to (scheme, host and port)."""
        parsed = _parse_origin(origin)
        secure = scheme in ("https", "wss")
        return (parsed is not None and origin.strip().lower().startswith("https:" if secure else "http:")
                and parsed == (host[0], host[1] or (443 if secure else 80)))

    def cookie_origin_allowed(self, origin: str, host: tuple[str, int | None], scheme: str) -> bool:
        """The Origin of a request the cookie authorizes: its own, that of DREAMTEAM_PUBLIC_URL, or a name of
        DREAMTEAM_ALLOWED_HOSTS (a reverse proxy that ends TLS changes the scheme)."""
        parsed = _parse_origin(origin)
        return self.same_origin(origin, host, scheme) or (parsed is not None
                                                          and (parsed[0] in self.extra or parsed == self.public))

    def origin_allowed(self, origin: str, host: tuple[str, int | None], scheme: str) -> bool:
        """The Origin of any other request: the host and port it was made to (a Host without a port: that name on 80 or
        443, a loopback name on its scheme's default port alone), that of DREAMTEAM_PUBLIC_URL, or a name of
        DREAMTEAM_ALLOWED_HOSTS. Never another port of a loopback name: that is another program on this computer (a dev
        server, another tool's page), and the board, the launcher and their WebSockets only call their own."""
        parsed = _parse_origin(origin)
        if parsed is None:
            return False
        if parsed[0] in self.extra or parsed == self.public:
            return True
        if host[1] is None and host[0] not in LOOPBACK_NAMES:
            # 80 or 443: in front of a proxy that ends TLS the hub sees http and cannot tell which (the other default
            # port of a loopback name is another program, as any other port of it is)
            return parsed in ((host[0], 80), (host[0], 443))
        return parsed == (host[0], host[1] or (443 if scheme in ("https", "wss") else 80))

    @staticmethod
    async def _answer(scope, receive, send, text: str, status: int, code: str, *, api: bool,
                      headers: Mapping[str, str] | None = None) -> None:
        """A refusal: JSON `{"error", "code"}` on the external API's paths (`api`), the plain text elsewhere; a
        WebSocket is closed (1008) before it is accepted."""
        if scope["type"] != "http":
            await send({"type": "websocket.close", "code": 1008})
        elif api:
            await JSONResponse({"error": text, "code": code}, status_code=status,
                               headers=dict(headers or {}))(scope, receive, send)
        else:
            await PlainTextResponse(text, status_code=status, headers=dict(headers or {}))(scope, receive, send)

    def _wrong_type(self, scope, path: str, content_type: str, *, exclusive: bool = False) -> str | None:
        """The 415 text of a POST under /api/ whose body is neither JSON nor a type `raw_posts` gives its exact path;
        None when the type may pass. `exclusive` (the external API's branch): a path `raw_posts` lists takes its own
        types alone, JSON refused too (docs/SPEC.md §21.3: /api/v1/uploads stores any body it takes as a file), and
        any other path exactly application/json (parameters such as a charset aside), as v1's PATCH checks it
        (api_v1.check_json_type); off v1 any type that starts with application/json, as before."""
        if not (scope["type"] == "http" and scope.get("method") == "POST" and path.startswith("/api/")):
            return None
        kind = content_type.split(";")[0].strip()
        raw_key = (FILES_UPLOAD_PATH if re.fullmatch(
            r"/s/[a-z0-9][a-z0-9-]{0,63}/api/files/upload", path) else path)
        kinds = self.raw_posts.get(raw_key)
        if exclusive or raw_key == FILES_UPLOAD_PATH:
            if kinds is not None:
                return None if kind in kinds else f"Content-Type must be {' or '.join(sorted(kinds))}"
            return None if kind == "application/json" else JSON_TYPE_TEXT
        return None if content_type.startswith("application/json") or kind in (kinds or ()) else JSON_TYPE_TEXT

    async def _api_branch(self, scope, receive, send, headers: dict[str, str]) -> None:
        """An external API request (docs/SPEC.md §21.1): the Host check (a valid Bearer counts as the token there),
        the Origin check (never the cookie's rule), 403 `api_disabled` for a hub with neither token, 401
        `token_required` without a valid Bearer, the 415 rule (a path `raw_posts` lists takes its own types alone);
        then scope[API_CALLER] and the app. Every refusal is JSON with its code."""
        host = _split_hostport(headers.get("host", ""))
        caller = self.api_caller(headers)
        local = str((scope.get("server") or ("",))[0] or "")
        refusal: tuple[str, int, str, dict[str, str]] | None = None
        wrong_type = self._wrong_type(scope, scope.get("path", ""), headers.get("content-type", "").lower(),
                                      exclusive=True)
        if host is None or not self.host_allowed(host[0], local, caller is not None):
            refusal = ("Forbidden host", 403, "forbidden_host", {})
        elif headers.get("origin") is not None and not self.origin_allowed(headers["origin"], host,
                                                                           scope.get("scheme", "http")):
            refusal = ("Forbidden origin", 403, "forbidden_origin", {})
        elif self.digest is None and self.api_digest is None:
            refusal = (API_DISABLED_TEXT, 403, "api_disabled", {})
        elif caller is None:
            refusal = (API_TOKEN_TEXT, 401, "token_required", {"WWW-Authenticate": BEARER_REALM})
        elif wrong_type is not None:
            refusal = (wrong_type, 415, "unsupported_media_type", {})
        if refusal is not None:
            text, status, code, extra = refusal
            await self._answer(scope, receive, send, text, status, code, api=True, headers=extra)
            return
        scope[API_CALLER] = caller
        await self.app(scope, receive, send)

    async def __call__(self, scope, receive, send):
        if scope["type"] in ("http", "websocket"):
            scope.pop(API_CALLER, None)   # (only the v1 branch below says who calls)
            headers = {k.decode("latin-1").lower(): v.decode("latin-1") for k, v in scope.get("headers", [])}
            if self.api and is_api_path(scope.get("path", "")):
                await self._api_branch(scope, receive, send, headers)
                return
            host = _split_hostport(headers.get("host", ""))
            credential = self.credential(scope, headers)
            local = str((scope.get("server") or ("",))[0] or "")
            if host is None or not self.host_allowed(host[0], local, credential is not None):
                await self._answer(scope, receive, send, "Forbidden host", 403, "forbidden_host", api=False)
                return
            origin = headers.get("origin")
            scheme = scope.get("scheme", "http")
            if origin is not None and not (self.cookie_origin_allowed(origin, host, scheme) if credential == "cookie"
                                           else self.origin_allowed(origin, host, scheme)):
                await self._answer(scope, receive, send, "Forbidden origin", 403, "forbidden_origin", api=False)
                return
            if self.digest is not None and credential is None:   # (every peer: the hub's own loopback too)
                if self._wants_token_form(scope, headers):
                    await self._token_form(scope, receive, send)
                else:
                    await self._answer(scope, receive, send, TOKEN_TEXT, 401, "token_required", api=False,
                                       headers={"WWW-Authenticate": BEARER_REALM})
                return
            if credential == "query":
                await self._token_cookie(scope, receive, send)
                return
            wrong_type = self._wrong_type(scope, scope.get("path", ""), headers.get("content-type", "").lower())
            if wrong_type is not None:
                await self._answer(scope, receive, send, wrong_type, 415, "unsupported_media_type", api=False)
                return
        await self.app(scope, receive, send)


def pwa_routes() -> list[Route]:
    """The install metadata and service worker, at the origin root in both the standalone board and the launcher."""

    async def manifest(request: Request):
        return FileResponse(STATIC_DIR / "manifest.webmanifest", media_type="application/manifest+json",
                            headers={"Cache-Control": "no-cache"})

    async def service_worker(request: Request):
        return FileResponse(STATIC_DIR / "sw.js", media_type="application/javascript",
                            headers={"Cache-Control": "no-cache"})

    return [Route("/manifest.webmanifest", manifest), Route("/sw.js", service_worker)]


class UIStaticFiles(StaticFiles):
    """Static UI files that browsers revalidate on every load (ETag), so an upgraded DreamTeam never runs a
    stale app.js against a newer API."""

    def file_response(self, *args, **kwargs):
        response = super().file_response(*args, **kwargs)
        response.headers["Cache-Control"] = "no-cache"
        return response


def _int(request: Request, name: str, default: int, lo: int = 0, hi: int = 10_000) -> int:
    try:
        value = int(request.query_params.get(name, default))
    except ValueError:
        value = default
    return max(lo, min(value, hi))


NO_POSTS_TEXT = "This session works on a task board: it has no posts."
_POST_ID = re.compile(r"#?(\d{1,18})")


def post_view(swarm: "Swarm", post_id: Any, since_id: Any = None) -> tuple[dict[str, Any], int]:
    """GET /api/posts/{id}?since_id= of a thread session (docs/SPEC.md §22.8), as (body, status): `{post, comments,
    votes, goal_vote?}`. `post` is Forum.get with the user's `my_vote`; `comments` the post's comments in id order
    (only those after `since_id` when given), each `{id, author, text, reply_to, ts, likes, dislikes, my_vote}`;
    `votes` the post's voters `[{voter, value, counted}]`; `goal_vote` for #1 only. 404 for an unknown post and for
    every path in a board session, 400 for a `since_id` that is not a number."""
    forum = getattr(swarm, "forum", None)
    if forum is None:
        return {"error": NO_POSTS_TEXT}, 404
    match = _POST_ID.fullmatch(str(post_id or "").strip())
    if match is None:
        return {"error": f"No post {post_id or ''}".strip()}, 404
    pid = int(match.group(1))
    since = 0
    if since_id not in (None, ""):
        found = re.fullmatch(r"[cC]?(\d{1,18})", str(since_id).strip())
        if found is None:
            return {"error": "since_id must be a comment id such as c31"}, 400
        since = int(found.group(1))
    try:
        post = forum.get(pid)
    except ToolError as exc:
        return {"error": str(exc)}, 404
    target = f"p{pid}"
    comments = [c for c in forum.comments(pid, limit=10**9) if c["id"] > since]
    mine = {r["target"]: int(r["value"]) for r in swarm.db.all("SELECT target, value FROM votes WHERE voter = ?",
                                                                (USER,))}

    def vote_of(key: str) -> str | None:
        value = mine.get(key) or 0
        return None if not value else ("like" if value > 0 else "dislike")

    body: dict[str, Any] = {
        "post": {**post, "my_vote": vote_of(target)},
        "comments": [{"id": c["id"], "author": c["author"], "text": c["text"], "reply_to": c["reply_to"],
                      "ts": c["ts"], "likes": c["likes"], "dislikes": c["dislikes"], "my_vote": vote_of(f"c{c['id']}")}
                     for c in comments],
        "votes": forum.votes(target),
    }
    if post["kind"] == "goal":
        body["goal_vote"] = forum.goal_vote()
    return body, 200


STOPPED_SKILLS_TEXT = "The session is stopped: start it to attach skills (importing into the library works)."


def skill_error_response(exc: Exception) -> JSONResponse:
    """A SkillError, or a skills ToolError / SessionError carrying `status` and `extra` (`exists`, ...), as the JSON
    answer `{"error", **extra}`."""
    return JSONResponse({"error": str(exc), **(getattr(exc, "extra", None) or {})},
                        status_code=getattr(exc, "status", 400))


def skill_routes(config_of: Callable[[], "Config"], workspace_of: Callable[[Request], Path | None], *, via: str,
                 swarm: "Swarm | None" = None, changed: Callable[[], None] | None = None) -> list[Route]:
    """The skills library routes of both apps (docs/SPEC.md §14, §18.1): GET / POST `/api/skills`, GET / DELETE
    `/api/skills/{name}` and, in a session, GET `/api/skills/{name}/deps-log`. `config_of()`: the settings (the
    launcher's global ones, the swarm's own); `workspace_of(request)`: the folder whose .claude/skills is the
    project's (the session's workspace; the launcher's `?workspace=`); `swarm`: the session (its attached skills,
    `attach`, `from=session`, the install logs); `changed()` after a library change; `via` is recorded in the
    library. Every `{name}` goes through skills.check_name first (400)."""

    def limits_view(config: "Config") -> dict[str, int]:
        s = config.skills
        return {"max_mb": s.max_mb, "max_files": s.max_files, "max_attached": s.max_attached,
                "max_archive_mb": s.max_archive_mb}

    async def index(request: Request):
        try:
            config = config_of()
            workspace = workspace_of(request)
            if request.method == "POST":
                return await import_skills(request, config, workspace)
            attached = swarm.skills.public() if swarm is not None else []   # (on the loop: deps read live state)
            current = swarm.skills.list() if swarm is not None else []

            def gather() -> dict[str, Any]:
                lib = Library.from_config(config)
                out: dict[str, Any] = {
                    "library_dir": str(lib.root), "library": lib.list(),
                    "claude": skill_lib.claude_skills(config, workspace), "host": skill_lib.host_skills(config),
                    "sandbox": config.skills_host_library_dir is not None, "limits": limits_view(config),
                    "container": hub_in_container(config),   # a copy into a session: only a .zip upload helps
                    "install": skill_lib.install_info(config)}
                if swarm is not None:   # "Update" compares with the skill's own source only, never by name elsewhere
                    digests = {s.name: swarm.skills.source_digest(s) for s in current}
                    out["attached"] = [{**item, "source_digest": digests.get(item["name"])} for item in attached]
                return out

            return JSONResponse(await asyncio.to_thread(gather))
        except (SkillError, ToolError) as exc:
            return skill_error_response(exc)

    async def import_skills(request: Request, config: "Config", workspace: Path | None):
        body = await skill_lib.read_import_body(request, config)
        attach = body.pop("attach", False)
        if not isinstance(attach, bool):
            raise SkillError("'attach' must be true or false.")
        if attach and swarm is None:
            raise SkillError("'attach' attaches to a session: post to the session's /api/skills.")
        if attach and not swarm.started:
            raise SkillError(STOPPED_SKILLS_TEXT, 409)
        report = await asyncio.to_thread(skill_lib.import_request, config, body, workspace, by=USER, via=via)
        if report["imported"] and changed is not None:
            changed()
        report["install"] = skill_lib.install_info(config)
        if attach:
            attached, failed = [], []
            for entry in report["imported"]:
                try:   # one refusal (the cap, a clash) leaves the others attached: all of it is reported
                    skill, status = await swarm.skills.attach(USER, f"library:{entry['name']}",
                                                              replace=body.get("replace") is True, via=via)
                except ToolError as exc:
                    failed.append({"name": entry["name"], "error": str(exc), "status": getattr(exc, "status", 400)})
                    continue
                attached.append({"name": skill.name, "status": status, "files": skill.files})
            report.update(attached=attached, failed=failed)
        return JSONResponse(report)

    def show(config: "Config", name: str, frm: str, workspace: Path | None) -> dict[str, Any]:
        limits = Limits.from_config(config)
        if frm == "library":
            return Library.from_config(config).show(name)
        if frm == "host-library":
            host = Library.host(config)
            if host is None:
                raise SkillError("The host's skills library exists only inside the Docker sandbox.", 404)
            entry = host.show(name)
            return {**entry, "origin": "host-library", "host_origin": entry.get("origin"), "read_only": True}
        if frm in ("claude-user", "claude-project"):
            if not config.skills.claude:
                raise SkillError("Claude Code skills are off ([skills] claude = false).", 404)
            found = next((i for i in skill_lib.claude_skills(config, workspace)
                          if i["origin"] == frm and i["name"] == name), None)
            if found is None:
                where = "~/.claude/skills" if frm == "claude-user" else "the workspace's .claude/skills"
                raise SkillError(f"No skill '{name}' in {where}.", 404)
            if "error" in found:
                return {**found, "files_list": [], "skill_md": "", "deps": {}}
            return {**found, **skill_lib.show_folder(Path(found["path"]), limits)}
        if frm == "session" and swarm is not None:
            skill = swarm.skills.get(name)
            if skill is None:
                raise SkillError(f"No skill '{name}' is attached to this swarm.", 404)
            return {**skill.meta(), "path": swarm.skills.shown_path(name)[0],
                    **skill_lib.show_folder(swarm.skills.dir / name, limits)}
        allowed = "library, claude-user, claude-project, host-library" + (" or session" if swarm is not None else "")
        raise SkillError(f"'from' must be {allowed}.")

    async def item(request: Request):
        try:
            name = skill_lib.check_name(request.path_params["name"])   # before any path is built
            config = config_of()
            if request.method == "DELETE":
                if request.query_params.get("confirm") != name:
                    raise SkillError(f"Pass ?confirm={name} to delete the skill from the library.")
                await asyncio.to_thread(Library.from_config(config).remove, name)
                if changed is not None:
                    changed()
                return JSONResponse({"removed": name})
            shown = await asyncio.to_thread(show, config, name, request.query_params.get("from") or "library",
                                            workspace_of(request))
            return JSONResponse({**shown, "install": skill_lib.install_info(config)})
        except (SkillError, ToolError) as exc:
            return skill_error_response(exc)

    async def deps_log(request: Request):
        try:
            name = skill_lib.check_name(request.path_params["name"])
            ecosystem = request.query_params.get("ecosystem") or None
            if ecosystem not in (None, "python", "node"):
                raise SkillError("ecosystem is python or node.")
            if swarm.skills.get(name) is None:
                raise SkillError(f"No skill '{name}' is attached to this swarm.", 404)
            states = [s for s in swarm.skills.deps(name)
                      if s.get("env") and ecosystem in (None, s.get("ecosystem"))]
            if not states:
                what = {"python": "Python ", "node": "Node "}.get(ecosystem or "", "")
                raise SkillError(f"Skill '{name}' has no {what}packages installed by DreamTeam, so no install log.",
                                 404)
            state = next((s for s in states if s.get("status") == "failed"), states[0])
            dirname = Path(state["env"]).name
            manager = swarm.skills.manager
            text = await asyncio.to_thread(manager.log_tail, dirname)
            return JSONResponse({"name": name, "ecosystem": state["ecosystem"], "status": state["status"],
                                 "path": str(manager.log_path(dirname)), "log": text})
        except (SkillError, ToolError) as exc:
            return skill_error_response(exc)

    routes = [Route("/api/skills", index, methods=["GET", "POST"]),
              Route("/api/skills/{name}", item, methods=["GET", "DELETE"])]
    if swarm is not None:
        routes.append(Route("/api/skills/{name}/deps-log", deps_log))
    return routes


def create_app(swarm: "Swarm", host: str = "127.0.0.1", *,
               on_library_change: Callable[[], None] | None = None) -> Starlette:
    """The app of one swarm. `on_library_change`: called after this app changed the skills library (the launcher
    tells its home page)."""
    extra_hosts = env_allowed_hosts()
    endpoint = MCPHttpEndpoint(swarm, host, extra_hosts=extra_hosts, on_library_change=on_library_change)

    async def index(request: Request):
        return FileResponse(STATIC_DIR / "index.html", headers={"Cache-Control": "no-store"})

    async def state(request: Request):
        return JSONResponse(swarm.snapshot())

    async def role_catalog(request: Request):
        # the visible roles in the swarm's language (the hire dialog, the TUI's /roles); not in the snapshot,
        # which is polled after every event while the descriptions are several KB. "names": the spellings a hire
        # resolves to the role (roles.find_role: its id and a built-in role's name in either language); "hidden":
        # the roles not offered, which a hire by name still resolves
        found = roles.catalog(swarm.config.roles, swarm.language, include_hidden=True)

        def view(r: roles.Role) -> dict[str, Any]:
            names = [r.name]
            if r.builtin:  # its id and its name in either language
                names += [r.key, *(roles.ROLE_PRESETS[lang][r.key][0] for lang in roles.ROLE_PRESETS)]
            return {"key": r.key, "name": r.name, "description": r.description, "instructions": r.instructions,
                    "model": r.model, "builtin": r.builtin, "names": list(dict.fromkeys(names)),
                    "skills": list(r.skills)}

        return JSONResponse({"language": swarm.language, "roles": [view(r) for r in found if not r.hidden],
                             "hidden": [view(r) for r in found if r.hidden]})

    async def hub_info(request: Request):
        # identity of this hub process: `dreamteam` commands compare it with hub.json (stale file, pid reuse)
        # sandbox: inside the Docker sandbox (the host library is a read-only source; folder paths are the container's)
        return JSONResponse({"pid": os.getpid(), "project": str(swarm.config.project_dir),
                             "name": swarm.config.swarm.name, "version": __version__,
                             "sandbox": swarm.config.skills_host_library_dir is not None})

    async def task_detail(request: Request):
        task_id = request.path_params["task_id"]
        try:
            task = swarm.board.get(task_id)
        except ToolError as exc:
            return JSONResponse({"error": str(exc)}, status_code=404)
        rows = swarm.db.all(
            "SELECT * FROM events WHERE type LIKE 'task.%' AND (json_extract(data, '$.task.id') = ? "
            "OR json_extract(data, '$.task_id') = ?) ORDER BY id DESC LIMIT 100",
            (task_id, task_id),
        )
        events = [{"id": r["id"], "ts": r["ts"], "type": r["type"], "actor": r["actor"], "data": loads(r["data"], {})}
                  for r in reversed(rows)]
        return JSONResponse({"task": task.to_dict(), "discussion": swarm.board.discussion(task_id), "events": events})

    async def post_detail(request: Request):
        # a thread session's post as the thread tab opens it (docs/SPEC.md §22.8 "Snapshot and REST"); every
        # /api/posts path is 404 in a board session
        body, status = post_view(swarm, request.path_params.get("post_id"), request.query_params.get("since_id"))
        return JSONResponse(body, status_code=status)

    async def messages(request: Request):
        limit = _int(request, "limit", 200, 1, 1000)
        since = _int(request, "since", 0)
        other = request.query_params.get("with")
        if other:
            try:
                name = swarm.resolve_member(other, allow_retired=True)
            except ToolError as exc:
                return JSONResponse({"error": str(exc)}, status_code=404)
            return JSONResponse({"messages": swarm.mail.conversation(USER, name, limit=limit, since_id=since)})
        return JSONResponse({"messages": swarm.mail.recent(limit=limit, since_id=since)})

    async def inbox(request: Request):
        # Rows with id > since (oldest first, at most INBOX_PAGE); without since, the newest INBOX_PAGE, so a
        # client priming itself (UI unread badges, console) starts from the latest state, not the oldest.
        # `since` (SPEC §14) is an alias of since_message.
        since_msg = _int(request, "since_message", _int(request, "since", 0, 0, 10**12), 0, 10**12)
        since_note = _int(request, "since_notification", 0, 0, 10**12)
        msg_sql = ("SELECT m.*, i.read_at FROM messages m JOIN inbox i ON i.message_id = m.id "
                   "WHERE i.recipient = ?")
        if since_msg:
            rows = swarm.db.all(f"{msg_sql} AND m.id > ? ORDER BY m.id ASC LIMIT {INBOX_PAGE}", (USER, since_msg))
        else:
            rows = swarm.db.all(f"{msg_sql} ORDER BY m.id DESC LIMIT {INBOX_PAGE}", (USER,))[::-1]
        msgs = [{"id": r["id"], "ts": r["ts"], "sender": r["sender"], "recipients": loads(r["recipients"], []),
                 "text": r["text"], "reply_to": r["reply_to"], "read": r["read_at"] is not None} for r in rows]
        note_sql = "SELECT id, ts, kind, text FROM notifications WHERE recipient = ?"
        if since_note:
            notes = swarm.db.all(f"{note_sql} AND id > ? ORDER BY id ASC LIMIT {INBOX_PAGE}", (USER, since_note))
        else:
            notes = swarm.db.all(f"{note_sql} ORDER BY id DESC LIMIT {INBOX_PAGE}", (USER,))[::-1]
        return JSONResponse({"messages": msgs, "notifications": [dict(n) for n in notes]})

    async def mark_read(request: Request):
        body = await _json(request)
        other = body.get("with") if isinstance(body, dict) else None
        now = time.time()
        if other:
            swarm.db.execute(
                "UPDATE inbox SET read_at = ? WHERE recipient = ? AND read_at IS NULL AND message_id IN "
                "(SELECT id FROM messages WHERE sender = ?)", (now, USER, other))
        else:
            swarm.db.execute("UPDATE inbox SET read_at = ? WHERE recipient = ? AND read_at IS NULL", (now, USER))
        return JSONResponse({"ok": True, "unread": swarm.mail.unread_count(USER)})

    async def events(request: Request):
        types = tuple(t for t in request.query_params.get("types", "").split(",") if t) or None
        items = swarm.bus.recent(since=_int(request, "since", 0, 0, 10**12), limit=_int(request, "limit", 200, 1, 2000),
                                 types=types)
        return JSONResponse({"events": items})

    async def activity(request: Request):
        name = request.path_params["name"]
        limit = _int(request, "limit", 200, 1, 2000)
        rows = swarm.db.all(
            "SELECT * FROM events WHERE type = 'agent.activity' AND actor = ? ORDER BY id DESC LIMIT ?", (name, limit))
        items = [{"id": r["id"], "ts": r["ts"], "data": loads(r["data"], {})} for r in reversed(rows)]
        return JSONResponse({"activity": items})

    async def files(request: Request):
        path = request.query_params.get("path") or "."
        try:
            target = swarm.workspace.resolve(path)
            if target.is_dir():
                return JSONResponse({"type": "dir", "path": path, "entries": swarm.workspace.tree(path, depth=1)})
            text, truncated = swarm.workspace.read_raw(path)
            return JSONResponse({"type": "file", "path": path, "content": text, "truncated": truncated})
        except ToolError as exc:
            return JSONResponse({"error": str(exc)}, status_code=404)

    async def download_file(request: Request):
        try:
            target = swarm.workspace.resolve(request.query_params.get("path") or ".")
            info = target.lstat()
            if not stat.S_ISREG(info.st_mode) or info.st_nlink > 1:
                raise ToolError("The download path is not a regular, single-linked workspace file.")
            return FileResponse(target, media_type="application/octet-stream", filename=target.name,
                                content_disposition_type="attachment", headers={"Cache-Control": "no-store"})
        except (ToolError, OSError) as exc:
            return JSONResponse({"error": str(exc)}, status_code=404)

    async def upload_file(request: Request):
        filename = request.query_params.get("filename") or ""
        if (not filename or filename in (".", "..") or filename != filename.strip()
                or any(char in filename for char in ("/", "\\")) or any(ord(char) < 32 for char in filename)):
            return JSONResponse({"error": "filename must be one ordinary path segment."}, status_code=400)
        try:
            directory = swarm.workspace.resolve(request.query_params.get("path") or ".")
            if not directory.is_dir():
                raise ToolError("Upload destination is not a directory.")
            base = swarm.workspace.rel(directory)
            rel = filename if base == "." else f"{base}/{filename}"
            limits = CopyLimits.from_config(swarm.config)
            length = request.headers.get("content-length", "")
            if length.isascii() and length.isdigit() and int(length) > limits.max_bytes:
                raise CopyError(f"The file is larger than {limits.max_mb} MB ([workspace] copy_max_mb).", 413)
            size = await swarm.workspace.upload(USER, rel, request.stream(), max_mb=limits.max_mb)
            return JSONResponse({"path": rel, "size": size}, status_code=201)
        except CopyError as exc:
            return JSONResponse({"error": str(exc)}, status_code=exc.status)
        except FileExistsError:
            return JSONResponse({"error": "A file with this name already exists."}, status_code=409)
        except (ToolError, OSError) as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)

    async def act(request: Request):
        tool_name = request.path_params["tool"]
        body = await _json(request)
        if not isinstance(body, dict):
            return JSONResponse({"ok": False, "result": "Body must be a JSON object."}, status_code=400)
        if request.headers.get(AUTO_REPLY_HEADER) == "1":  # a `dreamteam -p` client with automatic replies
            swarm.auto_reply_seen()
        text, is_error = await call_tool(ToolContext(swarm, USER), tool_name, body)
        # these may have changed the library (a proposal saved, a source imported first): the home page reloads it
        if not is_error and on_library_change is not None and tool_name in LIBRARY_TOOLS:
            on_library_change()
        return JSONResponse({"ok": not is_error, "result": text})

    async def ws_endpoint(websocket: WebSocket):
        # the event stream of a `dreamteam -p` client with automatic replies holds the swarm's auto-reply lease while
        # it is open, and for the grace after (Swarm.auto_reply_stream; docs/SPEC.md §3 "Clarify mode")
        auto_reply = websocket.headers.get(AUTO_REPLY_HEADER) == "1"
        with swarm.auto_reply_stream() if auto_reply else contextlib.nullcontext():
            await websocket.accept()
            queue = swarm.bus.subscribe()

            async def pump():
                while True:
                    event = await queue.get()
                    await websocket.send_text(json_text(event))

            sender = asyncio.create_task(pump())
            try:
                while True:
                    await websocket.receive_text()
            except (WebSocketDisconnect, RuntimeError):
                pass
            finally:
                sender.cancel()
                swarm.bus.unsubscribe(queue)
                with contextlib.suppress(asyncio.CancelledError, Exception):
                    await sender

    @contextlib.asynccontextmanager
    async def lifespan(app):
        async with endpoint.manager.run():
            yield

    routes = [
        Route("/", index),
        Route("/api/state", state),
        Route("/api/roles", role_catalog),
        Route("/api/hub", hub_info),
        Route("/api/tasks/{task_id:int}", task_detail),
        Route("/api/posts/{post_id:path}", post_detail),
        Route("/api/posts", post_detail),
        Route("/api/messages", messages),
        Route("/api/inbox", inbox),
        Route("/api/read", mark_read, methods=["POST"]),
        Route("/api/events", events),
        Route("/api/agents/{name}/activity", activity),
        Route("/api/files", files),
        Route(FILES_UPLOAD_PATH, upload_file, methods=["POST"]),
        Route("/api/files/download", download_file),
        Route("/api/act/{tool}", act, methods=["POST"]),
        *skill_routes(lambda: swarm.config, lambda request: swarm.workspace.root, via="act", swarm=swarm,
                      changed=on_library_change),
        *trace_routes(swarm),
        WebSocketRoute("/ws", ws_endpoint),
        Route("/mcp", endpoint),
        Route("/mcp/", endpoint),
        *pwa_routes(),
        Mount("/static", UIStaticFiles(directory=STATIC_DIR, check_dir=False), name="static"),
    ]
    app = Starlette(routes=routes, lifespan=lifespan)
    app.add_middleware(GuardMiddleware, host=host, extra_hosts=extra_hosts,
                       raw_posts={FILES_UPLOAD_PATH: "application/octet-stream"})
    return app


async def _json(request: Request) -> Any:
    try:
        return await request.json()
    except Exception:
        return {}


def display_host(host: str) -> str:
    """Host part of a URL that reaches a server bound to `host` from this machine."""
    if host in ("0.0.0.0", ""):
        return "127.0.0.1"
    if host == "::":
        return "[::1]"
    if ":" in host and not host.startswith("["):
        return f"[{host}]"
    return host


class NoTokenError(RuntimeError):
    """A hub on an address other hosts reach, without a token: it does not start (hubauth.NO_TOKEN_ENV allows it). Also
    a hub whose API token is its hub token, which never starts (check_hub_token)."""


def _loopback_bind(host: str) -> bool:
    """A server bound to `host` listens on loopback alone: one of LOOPBACK_NAMES, or a loopback IP literal exactly as
    written (127.0.0.2, ::1 however written, ::ffff:127.0.0.1), which the server binds as an address. A string with
    brackets or a `%` scope is no IP literal ([::1] and 127.0.0.2%x.example are names to the server, not addresses),
    so it needs a token like any other bind."""
    if host in LOOPBACK_NAMES:
        return True
    if "%" in host:
        return False
    try:
        ip = ipaddress.ip_address(host)
    except ValueError:
        return False
    return (getattr(ip, "ipv4_mapped", None) or ip).is_loopback


def check_hub_token(host: str, *, warn: bool = True, api: bool = False) -> None:
    """A hub other hosts can reach that asks nothing of them does not start (the image's default command, a plain
    `docker run` or compose without DREAMTEAM_HUB_TOKEN; `dreamteam sandbox` always sets one), unless the user allows
    it with DREAMTEAM_HUB_NO_TOKEN=1: then it says so (`warn`). Every loopback IP literal is loopback (_loopback_bind:
    127.0.0.2 too), not only the names: no other host reaches it, and GuardMiddleware takes such a bind's own address
    as its Host. The commands that serve a hub call it before they
    create or start anything (cli._token_missing, the TUI's in-process launcher), serve() and serve_launcher() once
    more.

    A hub whose API token (docs/SPEC.md §21.1) is its hub token never starts, on any address: whoever holds the API
    token would open every internal route. `api`: the hub serves the external API (serve_launcher); with `warn`, an
    API token without a hub token outside the image is said in the log (api_token_warning)."""
    hub, api_digest = hubauth.hub_digest(), hubauth.api_digest()
    if hub is not None and api_digest is not None and hmac.compare_digest(hub, api_digest):
        raise NoTokenError(f"its API token ({hubauth.API_TOKEN_ENV} or {hubauth.API_DIGEST_ENV}) is its hub token "
                           f"({hubauth.TOKEN_ENV} or {hubauth.DIGEST_ENV}): whoever holds the API token would open "
                           "every route of the hub. Give the external API a token of its own")
    if not (_loopback_bind(host) or hub is not None):
        if not hubauth.no_token_allowed():
            # the image under docker compose: a DREAMTEAM_HUB_TOKEN of the host never reaches the container (another
            # container, a devcontainer or CI, takes either variable as any host does)
            if os.environ.get(netoff.IMAGE_ENV) == "1":
                how = (f"Set {hubauth.DIGEST_ENV} to the token's SHA-256, computed on the host: docker-compose.yml "
                       f"passes only it to the container, not {hubauth.TOKEN_ENV} (docs/en/sandbox.md, \"Access "
                       "token\")")
            else:
                how = (f"Set {hubauth.TOKEN_ENV} (e.g. python -c \"import secrets; print(secrets.token_urlsafe(32))\""
                       f"), or its SHA-256 as {hubauth.DIGEST_ENV}")
            raise NoTokenError(f"a hub on {host} needs a token: whoever reaches the port would control the swarm. "
                               f"{how}, use `dreamteam sandbox`, which makes one, or set {hubauth.NO_TOKEN_ENV}=1 to "
                               "serve without one")
        if warn:
            log.warning("listening on %s without a hub token (%s): whoever reaches the port controls the swarm", host,
                        hubauth.NO_TOKEN_ENV)
    if api and warn:
        text = api_token_warning()
        if text:
            log.warning("%s", text)


def api_token_warning() -> str | None:
    """The warning of a hub that has an API token and no hub token, outside the sandbox image (docs/SPEC.md §21.1 "The
    rest of the hub"): the API token guards /api/v1 alone, so the internal routes answer whoever reaches the port,
    and a site on the same computer exposes them to its own bugs (a request forgery reaches 127.0.0.1). None
    otherwise: in the image the hub runs in the container, and a hub without the API token has no such client."""
    if hubauth.api_digest() is None or hubauth.hub_digest() is not None or os.environ.get(netoff.IMAGE_ENV) == "1":
        return None
    return (f"the external API has a token ({hubauth.API_TOKEN_ENV}) but the hub has none ({hubauth.TOKEN_ENV}): the "
            "board, the settings and /mcp answer whoever reaches this port without one, so a bug of a site on this "
            f"computer that calls the API can reach them. Set {hubauth.TOKEN_ENV} too, or serve the site's hub with "
            "`dreamteam sandbox`")


def hub_server_config(app, host: str, port: int, log_level: str) -> uvicorn.Config:
    """The uvicorn config of a hub. proxy_headers=False: X-Forwarded-For must never change who the peer is
    (uvicorn trusts it from FORWARDED_ALLOW_IPS, which the environment sets, e.g. to *): the ASGI client stays the
    connection's own."""
    return uvicorn.Config(app, host=host, port=port, log_level=log_level, access_log=False, log_config=None,
                          lifespan="on", ws="auto", timeout_graceful_shutdown=GRACEFUL_SECONDS, proxy_headers=False)


def public_base(host: str, port: int) -> str:
    """Base URL users open for a hub bound to host:port (DREAMTEAM_PUBLIC_URL wins, e.g. in Docker)."""
    env = os.environ.get(PUBLIC_URL_ENV, "").strip().rstrip("/")
    return env or f"http://{display_host(host)}:{port}"


class HubServer(uvicorn.Server):
    """uvicorn server that leaves signals to the caller and reports a failed start as OSError.

    Plain uvicorn captures SIGINT/SIGTERM/SIGBREAK itself and re-raises them after it stopped, which with
    the default SIGTERM/SIGBREAK handlers kills the process before `swarm.stop()` can run; and it calls
    sys.exit() when the port is taken, which escapes the event loop from a background task."""

    def __init__(self, config: uvicorn.Config, on_started: Callable[[], Any] | None = None):
        super().__init__(config)
        self._on_started = on_started

    @contextlib.contextmanager
    def capture_signals(self):
        yield

    async def startup(self, sockets=None) -> None:
        try:
            await super().startup(sockets=sockets)
        except SystemExit:
            raise OSError(f"Cannot serve on {self.config.host}:{self.config.port} "
                          "(is the port already in use?)") from None
        if self._on_started is not None and not self.should_exit:
            self._on_started()


async def serve(swarm: "Swarm", host: str, port: int, log_level: str = "warning", *,
                on_started: Callable[[], Any] | None = None) -> None:
    """Run the web server until the task is cancelled; then shut it down gracefully (listening socket
    closed, connections ended, lifespan finished) before re-raising. Raises OSError if it cannot listen.
    `on_started` is called once the port is open."""
    check_hub_token(host)
    app = create_app(swarm, host)
    config = hub_server_config(app, host, port, log_level)
    server = HubServer(config, on_started)
    swarm.hub_url = public_base(host, port) + "/mcp"
    task = asyncio.ensure_future(server.serve())
    try:
        await asyncio.shield(task)
    except asyncio.CancelledError:
        server.should_exit = True
        try:
            await asyncio.wait({task}, timeout=GRACEFUL_SECONDS + 3)
        finally:
            if not task.done():
                server.force_exit = True
                task.cancel()
        raise
    finally:
        swarm.hub_url = None
