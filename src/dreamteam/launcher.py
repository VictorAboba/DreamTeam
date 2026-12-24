"""Launcher web server (docs/SPEC.md §18.1).

`/` is the sessions page with the global settings. Each session's board UI and API (the per-swarm app of
web.create_app) is served under `/s/{sid}/`. `/mcp` is the launcher MCP. A stopped session can be
viewed (its swarm is loaded without starting) but not changed. `/api/v1` is the external HTTP API (api_v1.py,
docs/SPEC.md §21).
"""

from __future__ import annotations

import asyncio
import contextlib
import functools
import html
import json
import logging
import os
import re
from pathlib import Path
from typing import TYPE_CHECKING, Any, Callable

from starlette.applications import Starlette
from starlette.requests import ClientDisconnect, Request
from starlette.responses import FileResponse, HTMLResponse, PlainTextResponse, RedirectResponse
from starlette.routing import Mount, Route, WebSocketRoute
from starlette.websockets import WebSocket, WebSocketDisconnect

from . import __version__, apifolders, hubauth, netoff, procs, roles
from .api_v1 import ApiV1, raise_open_files_limit
from .copyfrom import API_UPLOAD_PATH, UPLOAD_PATH, UPLOAD_TTL, CopyError, CopyLimits, hub_in_container
from .httpjson import JSONResponse, json_text
from .launcher_mcp import LauncherMCPEndpoint
from .models import AUTO_REPLY_HEADER
from .sessions import SessionError, network_path
from .settings import PROVIDER_CHOICES, check_profile, profile_from_view, settings_path
from .skill_deps import EnvManager
from .skills import SkillError
from .web import (
    FILES_UPLOAD_PATH, GRACEFUL_SECONDS, STATIC_DIR, GuardMiddleware, HubServer, UIStaticFiles, check_hub_token,
    create_app,
    env_allowed_hosts, hub_server_config, is_api_path, public_base, pwa_routes, skill_routes,
)

if TYPE_CHECKING:
    from .sessions import SessionManager
    from .swarm import Swarm

log = logging.getLogger(__name__)

SESSION_PATH = re.compile(r"^/s/([a-z0-9][a-z0-9-]{0,63})(/.*)?$")
# unused skill environments ([skills] env_retention_days, docs/SPEC.md §19): removed this long after the launcher
# started, then once a day
ENV_CLEANUP_DELAY = 60.0
ENV_CLEANUP_EVERY = 24 * 3600.0
STOPPED_TEXT = "The session is stopped. Start it on the sessions page."
# the WebSocket close reason for a session made by an earlier version (a reason holds at most 123 bytes; the page
# and the JSON answers carry the full message)
EARLIER_VERSION_REASON = "made by an earlier version"
ERROR_HTML = """<!doctype html><html><head><meta charset="utf-8"><title>DreamTeam</title>
<style>body{font-family:"Segoe UI",system-ui,sans-serif;background:#0b0b0d;color:#ebe9e6;display:grid;
place-items:center;height:100vh;margin:0}p{color:#92929b}a{color:#e8916f}</style></head><body><div><h2>{title}</h2>
<p>{text} <a href="/">Back to sessions</a></p></div></body></html>"""


def _error_page(title: str, text: str, status: int) -> HTMLResponse:
    return HTMLResponse(ERROR_HTML.replace("{title}", html.escape(title)).replace("{text}", html.escape(text)),
                        status_code=status)


async def _close_earlier(receive, send) -> None:
    """Close a WebSocket of a session made by an earlier version with code 1011 and its reason: accepted first, since
    a close before the accept reaches the browser as an HTTP 403 without the reason."""
    message = await receive()
    if message.get("type") != "websocket.connect":
        return
    await send({"type": "websocket.accept"})
    await send({"type": "websocket.close", "code": 1011, "reason": EARLIER_VERSION_REASON})


def _is_json_request(scope) -> bool:
    for key, value in scope.get("headers", []):
        if key.lower() == b"content-type":
            return value.decode("latin-1").strip().lower().startswith("application/json")
    return False


def _is_octet_request(scope) -> bool:
    for key, value in scope.get("headers", []):
        if key.lower() == b"content-type":
            return value.decode("latin-1").split(";")[0].strip().lower() == "application/octet-stream"
    return False


class _SessionApp:
    """A per-session app (web.create_app) with its lifespan (the session MCP manager) running in its own
    task, so that it is entered and exited in the same task (anyio requirement)."""

    def __init__(self, swarm: "Swarm", app: Starlette):
        self.swarm = swarm
        self.app = app
        self._ready = asyncio.Event()
        self._stop = asyncio.Event()
        self._task: asyncio.Task | None = None
        self.sockets: set[Callable] = set()

    async def start(self) -> None:
        self._task = asyncio.create_task(self._run(), name="session-app")
        waiter = asyncio.ensure_future(self._ready.wait())
        try:
            await asyncio.wait({self._task, waiter}, return_when=asyncio.FIRST_COMPLETED)
        except BaseException:  # the request was cancelled meanwhile: the lifespan must not outlive it
            self._stop.set()
            self._task.cancel()
            raise
        finally:
            waiter.cancel()
        if self._task.done():
            self._task.result()  # raise the startup error

    async def _run(self) -> None:
        async with self.app.router.lifespan_context(self.app):
            self._ready.set()
            await self._stop.wait()

    async def close(self) -> None:
        for send in list(self.sockets):  # ask the browsers to reconnect (to the new swarm object)
            with contextlib.suppress(Exception):
                await send({"type": "websocket.close", "code": 1012})
        self.sockets.clear()
        self._stop.set()
        if self._task is not None:
            with contextlib.suppress(asyncio.TimeoutError, asyncio.CancelledError, Exception):
                await asyncio.wait_for(self._task, timeout=GRACEFUL_SECONDS + 2)


class SessionRouter:
    """ASGI dispatcher: `/s/{sid}/...` goes to that session's app, everything else to `fallback`."""

    def __init__(self, manager: "SessionManager", host: str, fallback):
        self.manager = manager
        self.host = host
        self.fallback = fallback
        self.apps: dict[str, _SessionApp] = {}
        self._locks: dict[str, asyncio.Lock] = {}
        self._closing: set[asyncio.Task] = set()
        self._closed = False
        manager.listen(self._on_change)

    def _on_change(self, event: dict[str, Any]) -> None:
        sid = event.get("session")
        if sid and event.get("change") in ("stopped", "deleted", "started"):
            entry = self.apps.get(sid)
            if entry is not None and self.manager.swarms.get(sid) is not entry.swarm:
                self.apps.pop(sid, None)
                self._close_later(entry)
            elif entry is not None and event.get("change") == "started":
                self._close_sockets_later(entry)  # same swarm object, now running: let browsers reload state

    def _library_changed(self) -> None:
        self.manager._changed(None, "skills")   # (a session page changed the library: the home page reloads it)

    def _close_later(self, entry: _SessionApp) -> None:
        try:
            task = asyncio.get_running_loop().create_task(entry.close())
        except RuntimeError:
            return
        self._closing.add(task)
        task.add_done_callback(self._closing.discard)

    def _close_sockets_later(self, entry: _SessionApp) -> None:
        async def close_sockets():
            for send in list(entry.sockets):
                with contextlib.suppress(Exception):
                    await send({"type": "websocket.close", "code": 1012})
            entry.sockets.clear()

        with contextlib.suppress(RuntimeError):
            task = asyncio.get_running_loop().create_task(close_sockets())
            self._closing.add(task)
            task.add_done_callback(self._closing.discard)

    async def app_for(self, sid: str) -> _SessionApp:
        lock = self._locks.setdefault(sid, asyncio.Lock())
        async with lock:
            if self._closed:  # a request still in flight at shutdown: no new session app (nobody would close it)
                raise SessionError("DreamTeam is shutting down.", 503)
            swarm = await self.manager.load(sid)
            entry = self.apps.get(sid)
            if entry is None or entry.swarm is not swarm:
                if entry is not None:
                    self._close_later(entry)
                entry = _SessionApp(swarm, create_app(swarm, self.host, on_library_change=self._library_changed))
                await entry.start()
                self.apps[sid] = entry
            return entry

    async def aclose(self) -> None:
        self._closed = True
        self.manager.unlisten(self._on_change)
        entries = list(self.apps.values())
        self.apps.clear()
        for entry in entries:
            await entry.close()
        if self._closing:
            await asyncio.gather(*self._closing, return_exceptions=True)

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] not in ("http", "websocket"):
            await self.fallback(scope, receive, send)
            return
        match = SESSION_PATH.match(scope.get("path", ""))
        if match is None:
            await self.fallback(scope, receive, send)
            return
        sid, rest = match.group(1), match.group(2)
        if scope["type"] == "http" and rest is None:
            query = scope.get("query_string", b"").decode("latin-1")
            await RedirectResponse(f"/s/{sid}/" + (f"?{query}" if query else ""), status_code=307)(scope, receive, send)
            return
        rest = rest or ""
        api = rest.startswith("/api/") or rest.startswith("/mcp")
        # GuardMiddleware (here and in the session app) only knows the paths `/api/...`: the JSON-only POST rule
        # (no cross-site form or text/plain posts) must hold for `/s/{sid}/api/...` as well
        raw_upload_path = rest == FILES_UPLOAD_PATH
        wrong_raw_type = ((_is_octet_request(scope) is False) if raw_upload_path else (_is_json_request(scope) is False))
        if scope["type"] == "http" and scope.get("method") == "POST" and rest.startswith("/api/") and wrong_raw_type:
            await PlainTextResponse("Content-Type must be application/json", status_code=415)(scope, receive, send)
            return
        if not self.manager.exists(sid):
            if scope["type"] == "http":
                if api:
                    await JSONResponse({"error": f"Unknown session '{sid}'."}, status_code=404)(scope, receive, send)
                else:
                    await _error_page("Session not found", f"There is no session '{sid}'.",
                                      404)(scope, receive, send)
            else:
                await send({"type": "websocket.close", "code": 1008})
            return
        running = sid in self.manager.running
        # a session made by an earlier version is never opened (§17.2): before the stopped answer, which `/mcp` and
        # `/api/act/` of a stopped session get, so every path says why
        if not running and await asyncio.to_thread(self.manager.earlier_version, sid):
            text = self.manager.earlier_version_text(sid)
            if scope["type"] != "http":
                await _close_earlier(receive, send)
            elif api:
                await JSONResponse({"error": text, "earlier_version": True}, status_code=409)(scope, receive, send)
            else:
                await _error_page("Cannot open the session", text, 409)(scope, receive, send)
            return
        if scope["type"] == "http" and not running and (
                (scope.get("method") == "POST" and (rest.startswith("/api/act/") or rest == FILES_UPLOAD_PATH))
                or rest.startswith("/mcp")):
            await JSONResponse({"ok": False, "result": STOPPED_TEXT, "error": STOPPED_TEXT},
                               status_code=409)(scope, receive, send)
            return
        try:
            entry = await self.app_for(sid)
        except SessionError as exc:
            if scope["type"] != "http":
                if exc.extra.get("earlier_version"):
                    await _close_earlier(receive, send)
                else:
                    await send({"type": "websocket.close", "code": 1011})
            elif api:
                await JSONResponse({"error": str(exc), **exc.extra}, status_code=exc.status)(scope, receive, send)
            else:  # the board page of a damaged session: say why instead of showing raw JSON
                await _error_page("Cannot open the session", str(exc), exc.status)(scope, receive, send)
            return
        child = dict(scope)
        child["root_path"] = scope.get("root_path", "") + f"/s/{sid}"
        if scope["type"] == "websocket":
            entry.sockets.add(send)
            try:
                await entry.app(child, receive, send)
            finally:
                entry.sockets.discard(send)
        else:
            await entry.app(child, receive, send)


class _ApiFirst:
    """ASGI dispatcher in front of SessionRouter (docs/SPEC.md §21.1 "Dispatch"): a request whose path web.is_api_path
    takes goes to the external API's app, every other one (and the lifespan) to `rest`. The guard's v1 branch decides
    by the same predicate, so no v1 path reaches the internal routes and no other path reaches v1."""

    def __init__(self, api, rest):
        self.api = api
        self.rest = rest

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] in ("http", "websocket") and is_api_path(scope.get("path", "")):
            await self.api(scope, receive, send)
        else:
            await self.rest(scope, receive, send)


def _error(exc: Exception) -> JSONResponse:
    status = getattr(exc, "status", 400)
    # extra: e.g. "pending_skills" of a refused delete, "exists" of a skill clash
    return JSONResponse({"error": str(exc), **(getattr(exc, "extra", None) or {})}, status_code=status)


_BAD_JSON = object()


async def _json_body(request: Request) -> Any:
    """The parsed JSON body; a body that is not JSON at all is `_BAD_JSON` (web._json would make it `{}`, and an
    empty object is a valid request here: POST /api/sessions would create and start an untitled session)."""
    raw = await request.body()
    if not raw.strip():
        return {}
    try:
        return json.loads(raw)
    except (ValueError, RecursionError):
        return _BAD_JSON


def _failure(what: str, exc: Exception) -> JSONResponse:
    """An unexpected error (the swarm failed to start, a file is locked...) as JSON, so the UI can show it."""
    log.error("%s failed", what, exc_info=exc)
    return JSONResponse({"error": f"{type(exc).__name__}: {exc}"}, status_code=500)


def _body_error(body: Any, *, strings: tuple[str, ...] = (), objects: tuple[str, ...] = (),
                flags: tuple[str, ...] = (), lists: tuple[str, ...] = ()) -> str | None:
    """Why a JSON body has the wrong shape (None if it is fine); absent and null fields are fine. `lists`: lists of
    strings."""
    if body is _BAD_JSON:
        return "The body is not valid JSON."
    if not isinstance(body, dict):
        return "Body must be a JSON object."
    rules = ((strings, str, "a string"), (objects, dict, "an object"), (flags, bool, "true or false"))
    for names, kind, label in rules:
        for name in names:
            if body.get(name) is not None and not isinstance(body[name], kind):
                return f"'{name}' must be {label}."
    for name in lists:
        value = body.get(name)
        if value is not None and not (isinstance(value, list) and all(isinstance(v, str) for v in value)):
            return f"'{name}' must be a list of strings."
    return None


VIAS = ("home", "cli")   # the surfaces a REST caller may name for the skills audit (`via`); none given: the home page


def _via(value: Any) -> str:
    """`via` of a create, start or delete (body or query): "home" unless the caller names another of VIAS (the
    terminal's client says "cli"). SessionError 400 for anything else."""
    if value in (None, ""):
        return "home"
    if value not in VIAS:
        raise SessionError(f"'via' must be one of {', '.join(VIAS)}.")
    return value


def _auto_reply(request: Request) -> bool:
    """A `dreamteam -p` client that answers the agents' questions automatically sends AUTO_REPLY_HEADER: the session's
    auto-reply lease then holds before it starts (SessionManager._start_locked). The bodies stay as they are."""
    return request.headers.get(AUTO_REPLY_HEADER) == "1"


def _workspace_query(request: Request) -> Path | None:
    """`?workspace=<absolute folder>`: the folder whose .claude/skills a new session would offer (claude-project)."""
    value = (request.query_params.get("workspace") or "").strip()
    if not value:
        return None
    if network_path(value):   # by its text, before anything reads it (docs/SPEC.md §17.2): no SMB to any host
        raise SkillError("'workspace' must be a folder of this computer, not a network path.")
    if not Path(value).is_absolute():
        raise SkillError("'workspace' must be an absolute folder path.")
    return Path(value)


async def _clean_envs_daily(manager: "SessionManager") -> None:
    """The launcher's cleanup of unused skill environments: ENV_CLEANUP_DELAY after the start, then every
    ENV_CLEANUP_EVERY (env_retention_days = 0: none; the settings are read each time)."""
    await asyncio.sleep(ENV_CLEANUP_DELAY)
    while True:
        config = manager.global_config()
        if config.skills.env_retention_days > 0:
            try:
                report = await procs.daemon_call(EnvManager.for_config(config).cleanup,
                                                 config.skills.env_retention_days)
                if report["removed"]:
                    log.info("removed unused skill environments: %s", ", ".join(report["removed"]))
                    manager._changed(None, "skill-envs")
            except Exception:  # noqa: BLE001 - the next day tries again
                log.exception("cannot remove the unused skill environments")
        await asyncio.sleep(ENV_CLEANUP_EVERY)


async def _sweep_copies_hourly(manager: "SessionManager") -> None:
    """The launcher's removal of what copies into new sessions left (expired uploads, the claims and staging
    folders of processes that no longer run): at the start, then every UPLOAD_TTL seconds. In a daemon thread: the
    hub's exit does not wait for a long removal (a large copy a killed hub left); the next sweep finishes it."""
    while True:
        try:
            await procs.daemon_call(manager.clean_copy_leftovers)
        except Exception:  # noqa: BLE001 - the next hour tries again
            log.exception("cannot remove the leftovers of copies into new sessions")
        await asyncio.sleep(UPLOAD_TTL)


async def _check_folder_roots(manager: "SessionManager") -> None:
    """Log the roots of `[api] folders` that the HTTP API v1 cannot use now (docs/SPEC.md §21.10: each is checked
    again at every use), once at the launcher's start. In a daemon thread: a root on a network share that does not
    answer never holds the hub's exit."""
    try:
        await procs.daemon_call(apifolders.log_refusals, manager.global_config(), manager.home)
    except Exception:  # noqa: BLE001 - every use checks the roots again
        log.exception("cannot check the roots of [api] folders")


def create_launcher_app(manager: "SessionManager", host: str = "127.0.0.1") -> GuardMiddleware:
    extra_hosts = env_allowed_hosts()
    endpoint = LauncherMCPEndpoint(manager, host, extra_hosts=extra_hosts)
    api = ApiV1(manager, host)   # the external HTTP API (docs/SPEC.md §21)
    holder: dict[str, SessionRouter] = {}

    async def home(request: Request):
        return FileResponse(STATIC_DIR / "home.html", headers={"Cache-Control": "no-store"})

    async def hub_info(request: Request):
        # `api`: the hub has an API token of its own (docs/SPEC.md §21.1), so `dreamteam status` prints the API's
        # address as `serve` does; never the token or its digest
        return JSONResponse({"pid": os.getpid(), "project": str(manager.home), "home": str(manager.home),
                             "name": "DreamTeam", "version": __version__, "mode": "launcher",
                             "sandbox": manager.config.skills_host_library_dir is not None,
                             "container": hub_in_container(manager.config),
                             "api": hubauth.api_digest() is not None})

    async def sessions(request: Request):
        if request.method == "GET":
            return JSONResponse({"sessions": manager.list()})
        body = await _json_body(request)
        problem = _body_error(body, strings=("title", "goal", "description", "workspace", "via", "copy_from",
                                             "copy_from_upload", "expect"),
                              objects=("overrides",), flags=("start",), lists=("skills",))
        if problem:
            return JSONResponse({"error": problem}, status_code=400)
        try:
            # copy_from: a folder or .zip on this computer; copy_from_upload: a token of POST /api/uploads
            summary = await manager.create(body.get("title") or "", body.get("goal") or "",
                                           body.get("description") or "", overrides=body.get("overrides") or {},
                                           start=body.get("start") is not False,
                                           workspace=body.get("workspace") or None, skills=body.get("skills") or None,
                                           via=_via(body.get("via")), auto_reply=_auto_reply(request),
                                           copy_from=body.get("copy_from") or None,
                                           copy_from_upload=body.get("copy_from_upload") or None,
                                           expect=body.get("expect") or None)
        except (SessionError, ValueError) as exc:
            return _error(exc)
        except Exception as exc:  # e.g. the swarm failed to start: show it in the UI
            return _failure("session create", exc)
        result = summary.pop("workspace_result", None)
        copy = summary.pop("copy_result", None)
        return JSONResponse({"session": summary, **({"result": result} if result else {}),
                             **({"copy": copy} if copy else {})}, status_code=201)

    async def upload(request: Request):
        """POST /api/uploads?filename=<name>: a zip as the raw body (Content-Type: application/zip, at most
        [workspace] copy_max_mb) kept for an hour; a new session takes it with {"copy_from_upload": token}."""
        content_type = request.headers.get("content-type", "").split(";")[0].strip().lower()
        if content_type != "application/zip":   # (the guard says so too; this holds wherever the route is mounted)
            return JSONResponse({"error": "Send the zip as application/zip."}, status_code=415)
        config = manager.global_config()   # a hand edit of copy_max_mb is picked up
        try:
            data = await manager.uploads.receive(request.stream(), filename=request.query_params.get("filename"),
                                                 length=request.headers.get("content-length"),
                                                 limits=CopyLimits.from_config(config))
        except CopyError as exc:
            return _error(exc)
        except ClientDisconnect:   # (receive removed the partial file already)
            return _error(CopyError("The upload was interrupted.", 400))
        except Exception as exc:  # e.g. the disk is full
            return _failure("upload", exc)
        return JSONResponse(data, status_code=201)

    async def session_item(request: Request):
        sid = request.path_params["sid"]
        try:
            if request.method == "GET":
                return JSONResponse({"session": manager.summary(sid), "config": manager.config_view(sid)})
            if request.method == "PATCH":
                body = await _json_body(request)
                problem = _body_error(body, strings=("title",), objects=("overrides", "settings"))
                if problem:
                    return JSONResponse({"error": problem}, status_code=400)
                # "overrides" replaces them all; "settings" changes some keys (null: inherit the global value again)
                summary = manager.update(sid, title=body.get("title"), overrides=body.get("overrides"),
                                         settings=body.get("settings"))
                return JSONResponse({"session": summary, "config": manager.config_view(sid)})
            if request.method == "DELETE":
                if request.query_params.get("confirm") != sid:
                    return JSONResponse({"error": "Pass ?confirm=<session id> to delete a session."}, status_code=400)
                # a folder outside the session (the user's project, or one it was moved to) is never deleted; delete
                # names it as it was under the session's lock (a /cd of the session may have run just before).
                # ?skills=save|discard: what happens to members' proposals waiting for the user (409 without)
                kept = await manager.delete(sid, skills=request.query_params.get("skills") or None,
                                            via=_via(request.query_params.get("via")))
                return JSONResponse({"ok": True, **({"workspace_kept": kept} if kept else {})})
        except (SessionError, ValueError) as exc:
            return _error(exc)
        except Exception as exc:
            return _failure(f"session {sid} {request.method}", exc)
        return JSONResponse({"error": "Method not allowed"}, status_code=405)

    async def session_workspace(request: Request):
        """Move the session to another folder or adopt one: {"path": "<absolute>"} or {"default": true}."""
        sid = request.path_params["sid"]
        body = await _json_body(request)
        problem = _body_error(body, strings=("path", "expect"), flags=("default",))
        if problem:
            return JSONResponse({"error": problem}, status_code=400)
        if body.get("expect") not in (None, "moved", "adopted"):
            return JSONResponse({"error": "\"expect\" must be \"moved\" or \"adopted\"."}, status_code=400)
        if body.get("default") is True:
            path = None
        elif body.get("path"):
            path = body["path"]
        else:
            return JSONResponse({"error": "Body must be {\"path\": \"<absolute folder>\"} or {\"default\": true}."},
                                status_code=400)
        try:
            result = await manager.set_workspace(sid, path, expect=body.get("expect"))
            return JSONResponse({"session": manager.summary(sid), "result": result})
        except (SessionError, ValueError) as exc:
            return _error(exc)
        except Exception as exc:
            return _failure(f"session {sid} workspace", exc)

    async def folders(request: Request):
        """POST /api/folders/check and /api/folders/list (docs/SPEC.md §17.2 "Choosing a folder from the web UI"): JSON
        POSTs only, never GETs, so no page of another site can make the hub touch a path."""
        body = await _json_body(request)
        check = request.url.path.endswith("/check")
        problem = _body_error(body, strings=("path", "use", "session"), flags=("default",) if check else ())
        if problem:
            return JSONResponse({"error": problem}, status_code=400)
        use = "workspace" if body.get("use") is None else body["use"]
        try:
            if check:
                answer = await manager.check_folder(body.get("path"), use=use, sid=body.get("session") or None,
                                                    default=body.get("default") is True)
            else:
                answer = await manager.list_folders(body.get("path"), use=use, sid=body.get("session") or None)
        except (SessionError, ValueError) as exc:
            return _error(exc)
        except Exception as exc:
            return _failure("folder check" if check else "folder listing", exc)
        return JSONResponse(answer)

    async def session_action(request: Request):
        sid, action = request.path_params["sid"], request.path_params["action"]
        try:
            if action == "start":  # optional body {"skills": [...]}: attached before the start (live when running)
                body = await _json_body(request)
                problem = _body_error(body, strings=("via",), lists=("skills",))
                if problem:
                    return JSONResponse({"error": problem}, status_code=400)
                await manager.start(sid, skills=body.get("skills") or None, via=_via(body.get("via")),
                                    auto_reply=_auto_reply(request))
            elif action == "stop":
                await manager.stop(sid)
            else:
                return JSONResponse({"error": f"Unknown action '{action}'."}, status_code=404)
            return JSONResponse({"session": manager.summary(sid)})
        except (SessionError, ValueError) as exc:
            return _error(exc)
        except Exception as exc:
            log.exception("session %s %s failed", sid, action)
            return JSONResponse({"error": f"{type(exc).__name__}: {exc}"}, status_code=500)

    async def session_skills(request: Request):
        """A session's attached skills, also while it is stopped (`?show=<name>`: that copy's files and SKILL.md)."""
        sid = request.path_params["sid"]
        try:
            return JSONResponse(await manager.session_skills(sid, request.query_params.get("show") or None))
        except (SessionError, ValueError) as exc:
            return _error(exc)

    async def session_skill_decide(request: Request):
        """The library decision on a member's proposal: the running session's skill_approve, or on a stopped
        session's files (the owner is told at its next start)."""
        sid, name = request.path_params["sid"], request.path_params["name"]
        body = await _json_body(request)
        problem = _body_error(body, strings=("comment",), flags=("approve", "replace"))
        if problem or not isinstance(body.get("approve"), bool):
            return JSONResponse({"error": problem or "Body must be {\"approve\": true|false, \"comment\"?, "
                                 "\"replace\"?}."}, status_code=400)
        try:
            text = await manager.decide_skill(sid, name, body["approve"], comment=body.get("comment") or "",
                                              replace=body.get("replace") is True, via="home")
            return JSONResponse({"text": text, "session": manager.summary(sid)})
        except (SessionError, ValueError) as exc:
            return _error(exc)

    async def skill_envs_cleanup(request: Request):
        """Remove the unused skill environments now (the home page's button, /skills clean-envs): every one no
        session uses, whatever its age and whatever env_retention_days says (that is for the automatic runs)."""
        config = manager.global_config()
        envs = EnvManager.for_config(config)
        try:
            report = await procs.daemon_call(functools.partial(envs.cleanup, config.skills.env_retention_days,
                                                               every_unused=True))
        except Exception as exc:
            return _failure("skill environments cleanup", exc)
        envs._changed(None, "skill-envs")
        manager._changed(None, "skill-envs")
        return JSONResponse(report)

    def role_views() -> dict[str, Any]:
        # the built-in roles (both languages) and the catalog they make with the stored [[roles]] entries
        return {"role_presets": roles.presets_view(), "role_catalog": roles.catalog_view(manager.config.roles)}

    async def settings(request: Request):
        if request.method == "GET":
            view = manager.settings_view()  # first: it picks up a hand-edited file into manager.config
            # what [swarm] network = "off" gets on this machine (docs/SPEC.md §7.2): the dialogs say it honestly
            isolation = netoff.shown(await procs.daemon_call(netoff.isolation))
            return JSONResponse({"settings": view, "providers": PROVIDER_CHOICES, **role_views(),
                                 "path": str(settings_path(manager.home)), "home": str(manager.home),
                                 "network_isolation": isolation})
        body = await _json_body(request)
        update = body.get("settings") if isinstance(body, dict) else None
        if not isinstance(update, dict):
            return JSONResponse({"error": "Body must be {\"settings\": {...}}."}, status_code=400)
        try:
            return JSONResponse({**await manager.update_settings(update), **role_views()})
        except (SessionError, ValueError) as exc:
            return _error(exc)
        except Exception as exc:  # e.g. the settings file is locked by an editor
            return _failure("settings update", exc)

    async def settings_check(request: Request):
        body = await _json_body(request)
        if not isinstance(body, dict) or not isinstance(body.get("profile"), dict) or \
                not isinstance(body.get("name") or "", str):
            return JSONResponse({"error": "Body must be {\"profile\": {...}, \"name\": ..., \"live\": bool}."},
                                status_code=400)
        try:
            profile = profile_from_view(manager.raw, body["profile"], body.get("name") or None)
            return JSONResponse(await check_profile(profile, live=bool(body.get("live"))))
        except (ValueError, TypeError) as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        except Exception as exc:
            return _failure("settings check", exc)

    async def ws_endpoint(websocket: WebSocket):
        await websocket.accept()
        queue: asyncio.Queue = asyncio.Queue(maxsize=500)

        def on_change(event: dict[str, Any]) -> None:
            with contextlib.suppress(asyncio.QueueFull):
                queue.put_nowait(event)

        manager.listen(on_change)

        async def pump():
            while True:
                await websocket.send_text(json_text(await queue.get()))

        sender = asyncio.create_task(pump())
        try:
            while True:
                await websocket.receive_text()
        except (WebSocketDisconnect, RuntimeError):
            pass
        finally:
            manager.unlisten(on_change)
            sender.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await sender

    @contextlib.asynccontextmanager
    async def lifespan(app):
        cleaner = asyncio.create_task(_clean_envs_daily(manager), name="skill-envs-cleanup")
        sweeper = asyncio.create_task(_sweep_copies_hourly(manager), name="copy-leftovers-cleanup")
        roots = asyncio.create_task(_check_folder_roots(manager), name="api-folders-check")
        try:
            async with endpoint.manager.run():
                try:
                    yield
                finally:
                    try:   # the API's starts in flight first: waited for, never cancelled (docs/SPEC.md §21.9)
                        await api.aclose()
                    finally:
                        router = holder.get("router")
                        if router is not None:
                            await router.aclose()
        finally:
            for task in (cleaner, sweeper, roots):
                task.cancel()
                with contextlib.suppress(asyncio.CancelledError, Exception):
                    await task

    routes = [
        Route("/", home),
        Route("/api/hub", hub_info),
        Route("/api/sessions", sessions, methods=["GET", "POST"]),
        Route(UPLOAD_PATH, upload, methods=["POST"]),
        Route("/api/sessions/{sid}", session_item, methods=["GET", "PATCH", "DELETE"]),
        Route("/api/sessions/{sid}/workspace", session_workspace, methods=["POST"]),
        Route("/api/sessions/{sid}/skills", session_skills),
        Route("/api/sessions/{sid}/skills/{name}/decide", session_skill_decide, methods=["POST"]),
        Route("/api/sessions/{sid}/{action}", session_action, methods=["POST"]),
        Route("/api/folders/check", folders, methods=["POST"]),
        Route("/api/folders/list", folders, methods=["POST"]),
        *skill_routes(manager.global_config, _workspace_query, via="home",
                      changed=lambda: manager._changed(None, "skills")),
        Route("/api/skill-envs/cleanup", skill_envs_cleanup, methods=["POST"]),
        Route("/api/settings", settings, methods=["GET", "PUT"]),
        Route("/api/settings/check", settings_check, methods=["POST"]),
        WebSocketRoute("/ws", ws_endpoint),
        Route("/mcp", endpoint),
        Route("/mcp/", endpoint),
        *pwa_routes(),
        Mount("/static", UIStaticFiles(directory=STATIC_DIR, check_dir=False), name="static"),
    ]
    inner = Starlette(routes=routes, lifespan=lifespan)
    router = SessionRouter(manager, host, inner)
    holder["router"] = router

    # The router forwards "lifespan" (and every non-session path) to `inner`, whose lifespan runs the
    # launcher MCP manager and closes the API and the session apps at shutdown. /api/v1 goes to the API's own app
    # (_ApiFirst), behind the guard's v1 branch (api=True: the API token, JSON refusals).
    app = GuardMiddleware(_ApiFirst(api.app, router), host=host, extra_hosts=extra_hosts, api=True,
                          raw_posts={UPLOAD_PATH: "application/zip", FILES_UPLOAD_PATH: "application/octet-stream",
                                     API_UPLOAD_PATH: ("application/octet-stream", "application/zip")})
    app.session_router = router  # type: ignore[attr-defined]
    app.manager = manager  # type: ignore[attr-defined]
    app.api = api  # type: ignore[attr-defined]
    return app


async def serve_launcher(manager: "SessionManager", host: str, port: int, log_level: str = "warning", *,
                         on_started: Callable[[], Any] | None = None, resume: bool | None = None,
                         on_listening: Callable[[], Any] | None = None) -> None:
    """Run the launcher until the task is cancelled, then shut the web server and every session down.
    Sessions that were running when the server last stopped are resumed (server.resume_sessions) once the port
    is ours: a second launcher that loses the race for the port must not run them too, even for a moment. Which ones
    is chosen before the port opens (manager.plan_resume), so a client's first request already sees them as about to
    start (`resume_pending`), never as final. `on_listening` is called as soon as the port is open (write hub.json
    there: other `dreamteam` commands then find this hub during a long resume instead of starting a second one),
    `on_started` after the resume, so callers see the resumed sessions running. A soft limit of open files below
    api_v1.OPEN_FILES_WANTED is raised first, as far as the hard limit allows (raise_open_files_limit)."""
    check_hub_token(host, api=True)   # (api: the warning of an API token without a hub token, docs/SPEC.md §21.1)
    raise_open_files_limit()   # (macOS starts a program from Terminal with 256: docs/SPEC.md §21.8 "archive")
    app = create_launcher_app(manager, host)
    config = hub_server_config(app, host, port, log_level)
    listening = asyncio.Event()
    server = HubServer(config, listening.set)
    manager.hub_url = public_base(host, port)
    for sid, swarm in manager.swarms.items():
        swarm.hub_url = f"{manager.hub_url}/s/{sid}/mcp"
    resuming = manager.config.server.resume_sessions if resume is None else resume
    if resuming:  # before the first request: a session about to be resumed is not final (docs/SPEC.md §21.7)
        manager.plan_resume()
    task = asyncio.ensure_future(server.serve())
    try:
        waiter = asyncio.ensure_future(listening.wait())
        try:
            await asyncio.wait({task, waiter}, return_when=asyncio.FIRST_COMPLETED)
        finally:
            waiter.cancel()
        if listening.is_set() and not task.done():
            if on_listening is not None:
                on_listening()
            if resuming:
                await manager.resume()
            if on_started is not None:
                on_started()
        manager.cancel_resume()  # (the port was not ours: nothing is resumed)
        await asyncio.shield(task)
    except BaseException:  # cancelled (Ctrl+C), or on_started failed: the web server must not outlive this call
        if not task.done():
            server.should_exit = True
            try:
                await asyncio.wait({task}, timeout=GRACEFUL_SECONDS + 3)
            finally:
                if not task.done():
                    server.force_exit = True
                    task.cancel()
        raise
    finally:
        manager.cancel_resume()
        try:
            await manager.shutdown()
        finally:
            manager.hub_url = None
