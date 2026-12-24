# Configuration (`dreamteam.toml`)

**English** · [Русский](../ru/configuration.md) · [All docs](README.md)

Global settings live in `<home>/dreamteam.toml`. It is easier to change them on the "Settings" tab: the page checks
the values before saving and keeps the previous version in `dreamteam.toml.bak`. Editing the file by hand also works,
but comments are not kept when you save from the UI; an edit of the file while the server runs is picked up. When you
create a session, you can override the language, the starting team (roles and number of agents), the budget, the
model profile, the number of steps, MCP approval and [clarify mode](features.md). These values are stored in
`sessions/<id>/session.json`; the rest comes from the global settings.
For a session that already exists, the ⚙ button on its page changes the budget and max agents, as well as the
session's own background job limits (per member, per session, time limit, compute threads), agent parameters
(steps per wake-up, context window, tool output limit, nudging idle agents, parallel LLM calls, how long a
`file_changed` trigger waits for the file to stop changing, how often a repeating trigger may wake its owner), the
network and clarify mode. An empty field means
the value from the general settings; changes apply at once, with no restart. For the `main` session (and the
`dreamteam run` board), ⚙ changes only the budget and max agents: the rest is set in the general settings.
The goal is set when you create a session (the `goal` key in `[swarm]` is used only in `dreamteam run` mode and in the
`main` session of a former project).

```toml
[swarm]                  # defaults for new sessions
name = "My swarm"
language = "ru"          # language of the agents' prompts: ru | en
start_agents = 3         # how many agents start
max_agents = 8           # max AI agents (they hire new ones themselves; members via MCP do not count)
max_cost_usd = 5.0       # budget; when it runs out, the swarm pauses
budget_notice_at = 0.8   # at this share of the budget the agents and you get one notice (0 or 1 means none)
starting_roles = []      # the starting team in order: ["architect", "developer", "developer", "tester"]
independent_review = true # another member accepts an agent's task (or you, if there is no one else)
crew_review = true       # a crew task its owner completed is checked as a whole (see "Reviews"); false: done once the owner completes it
network = "on"           # "off": the agents' commands and MCP servers have no internet (see "Session without internet")
clarify = false          # true: the planner asks you about the goal first; a critical question pauses the swarm
mode = "board"           # board: a task board; thread: a feed and a vote (see "Work mode"); fixed when a session is created
goal_rule = "democracy"  # thread mode: democracy (more than half of the AI agents for the goal) | veto (all of them)

[[roles]]                # your own role in the catalog (to change a built-in one, give its id: name = "tester")
name = "Designer"
description = "You design interfaces: mockups, screen texts, user scenarios."
model = ""               # model profile for this role ("" means the default)

[[teams]]                # a named set of roles, chosen as a whole at launch
name = "Design"
roles = ["Designer", "Designer", "reviewer"]   # one name per agent, in order; the model comes from each role

[agents]
default_model = "default"
max_steps_per_turn = 40
context_tokens = 120000  # threshold for compacting an agent's history into a summary
file_settle_seconds = 60 # file_changed fires once the file has not changed this long or the agents who changed it ended their turns (0 means at every change)
file_max_wait_seconds = 300 # ...but no later than this after the first change (0 means no limit)
trigger_wake_seconds = 180  # a member's repeating trigger wakes it at most this often; the fires in between come in one notice (0 means at every fire)
digest_seconds = 60      # thread mode: a `digest` subscription wakes an idle agent at most this often (at least 10)

[shell]                  # the agents' shell (the full list is on the "Settings" tab)
timeout = 120            # a call waits this many seconds for a command; after that it runs as a background job
foreground_max = 180     # an AI agent waits for a command no longer than this, whatever timeout it sets
max_jobs = 16            # background jobs per session (0 means no background jobs)
job_max_minutes = 480    # lifetime of a job started in the background on purpose or left running by a command (0 means no limit)

[workspace]
git = true               # the shared workspace under git with automatic commits
lock_ttl_minutes = 30    # how long a file stays locked when the agent gives no time (at least 1)
lock_wanted_minutes = 5  # tell the holder of a lock others wait for once it has held it this many minutes (0 means at the first refusal)
copy_max_mb = 1024       # the largest copy of files into a new session (--copy-from, an uploaded .zip), MB
copy_max_files = 100000  # files in such a copy (of a folder: .git, node_modules and the like do not count)

[models.default]         # Claude
provider = "anthropic"
model = "claude-opus-5-5"
api_key_env = "ANTHROPIC_API_KEY"
effort = "medium"
fallbacks = "default"           # server-side fallback when the model refuses (beta)
thinking_mismatch = "drop_block" # do not fail when the dialog prefix changes (beta)
max_tokens = 16000
max_tokens_ceiling = 32000      # after a reply cut off by the limit, it doubles up to this (default 2 × max_tokens)

[models.local]           # Ollama / vLLM / OpenRouter: any OpenAI-compatible API
provider = "openai"
base_url = "http://localhost:11434/v1"
model = "qwen3:32b"
api_key = "ollama"
input_price = 0
output_price = 0

[mcp]
require_approval = false
library_dir = "~/.dreamteam/library"  # the shared MCP library (DREAMTEAM_MCP_LIBRARY_DIR wins)
[mcp.external.fetch]     # external MCP servers for the swarm
command = ["uvx", "mcp-server-fetch"]
description = "Fetching web pages"

[tracing]
enabled = true           # agent traces
max_payload_chars = 200000
retention_days = 0       # 0 means keep forever

[server]
host = "127.0.0.1"
port = 8765
resume_sessions = true   # resume the sessions that were running when the server stopped

[api]                    # the HTTP API (/api/v1), edited by hand only: see "HTTP API settings"
max_running = 3
```

Prices of known Claude models are built in. For other models, set `input_price` and `output_price` in dollars per
1M tokens; `0` means a free model (a local one, for example), while an empty field means "not set". If the provider
reports the cost of a call itself, that cost is used. A profile that has neither prices nor a provider-reported
cost has its tokens counted as $0: the spending shown is lower than the real one, and the session budget does not
see those calls. DreamTeam says so:

- in the settings, the profile card shows a warning with the "Enter prices" and "Free model (0 / 0)" buttons, and
  the "Test request" result says how its cost was obtained;
- after the first such call of a session start, you get a notice naming the profile, the model and the missing
  prices (also on stderr in `dreamteam -p`);
- `dreamteam serve` and `dreamteam run` print a note after their startup message, and `/model` in the terminal shows a
  "Prices" column.

An agent keeps the model profile it was hired with. When that profile is renamed on the "Settings" tab, the agent
stays on it under the new name, in running and in stopped sessions. An agent whose profile was deleted (or renamed
by hand in `dreamteam.toml`) uses the default profile.

`copy_max_mb` and `copy_max_files` limit a [copy of files into a new session](projects.md#working-on-a-copy-of-files):
the size and number of the files copied from a folder or unpacked from a .zip; `copy_max_mb` also caps the size of a
.zip uploaded from the browser. In a folder, `.git`, `node_modules` and the like do not count; in a .zip, the
archive's own size counts against `copy_max_mb`, and every entry (left-out ones and folders included) against a
limit of twice `copy_max_files`. Both are at least 1. They are global settings: the copy is made before the session
exists, so a value in a session's own settings has no effect.

## Budget

`max_cost_usd` is the session's money budget (0 means no limit); when it is used up, the swarm pauses. Once the
agents have spent the share `budget_notice_at` of it (0.8, that is 80 %, by default), every agent and you get one
notice: the agents are told to finish and hand in what is nearly done and to start nothing large, without waiting for
you to ask for a wrap-up. 0 or 1 turns this notice off (the pause at the limit still tells you). After the budget is
raised, or `budget_notice_at` changed, the notice comes again once the new share is spent. While the budget has a
limit, every wake-up of an agent shows how much is spent. The budget bar on the board and the spending in the
terminal's status line take the warning colour at 80 %, whatever `budget_notice_at` says. On the "Settings" tab the
field is under "Defaults for new sessions", after the budget; the new-session dialog and a session's ⚙ dialog do not
have it.

## Work mode

`mode` and `goal_rule` are defaults for new sessions: `mode` chooses between a task board and a
[thread](thread-mode.md), `goal_rule` is how the vote in a thread session decides the goal. Saving another value never
changes an existing session: its mode is fixed, and its rule is changed in its ⚙ settings or with `/rule`. On the
"Settings" tab they are "Work mode" and "Goal decision" under "Defaults for new sessions", and `digest_seconds` is
"Subscription digest, s" under the agents. `independent_review` and `crew_review` do nothing in a thread session: it
has no tasks.

## Reviews

The board reads `independent_review` and `crew_review` each time it uses them, so a change applies at once, to
running sessions too, unless a session overrides it in its own settings. With `independent_review` on, an agent's
finished task is accepted by another member, or by you when nobody else can; off, a task without a reviewer is done
at once.
`crew_review` decides whether a [crew task](features.md) its owner completed, with at least one direction done, is
checked as a whole: a reviewer, where possible one who worked on none of its directions, checks whether
the directions fit together and whether the result meets the task's goal. Whether there is a review at all still
follows `independent_review` (off: only when the task has a reviewer of its own). With `crew_review` off there is no
second review, since each direction was reviewed already: the crew task is done once its owner completes it, even
with a reviewer named. A change leaves a crew task already in review alone: its reviewer settles it as usual. On the
"Settings" tab both are switches under "Defaults for new sessions": "Independent review of tasks" and "Check a crew
task as a whole"; neither is in the new-session dialog or in a session's ⚙ dialog.

## Roles and the starting team

DreamTeam has a role catalog: generalist, developer, tester, reviewer, analyst, architect, technical writer and
researcher. Each role has a description that goes into the agent's system prompt when it is hired, as well as its own
instructions and model profile, if they are set. The catalog is configured on the "Settings" → "Roles" tab
(or in `[[roles]]`). There you can edit a built-in role, hide it or add your own. An edit reaches only the agents hired
after it: the prompts of agents already working do not change. Agents hire from the catalog
(`hire_agent` with a role from it can do without instructions), and you hire with the `/hire Role` command or the
hire button on the board. **The starting team** is the roles of the agents a session starts with. You set it:

- in the new session dialog or in the settings ("Role ×N", rows in order);
- with the flag `--team "architect, developer*2, tester"`;
- with the `/team` command in the terminal;
- by choosing a **team**, a named set of roles from "Settings" → "Teams" (`[[teams]]`): in the new session dialog,
  with `--team NAME`, with `/team NAME`, or with `session_create(team_name=NAME)`. A team has no model: each agent's
  profile comes from its role, so for another profile add another role (`dev_gpt`, `dev_claude`). A team sets only
  who starts: agents can still hire other roles as they work, within the session's agent limit. `--team NAME`,
  `/team NAME` and `team_name` keep `max_agents`, so a larger team starts in full and then cannot hire; the dialog
  raises the limit only to the team's size, which leaves no free place either. The roles are copied when the team is
  chosen: a session never changes afterwards, and a terminal window that chose the team with `--team` or `/team` keeps
  its copy until `/team NAME` again. A name with no comma and no `*N` after `--team` or `/team` (it may hold spaces) is
  the saved team first, then a role. Once teams are saved an unknown name is refused (`name*1` makes a new role); with
  no team saved it is a new role, and `--team` says so on stderr. A team's name is looked up in the home in use:
  `--home`, else a `dreamteam.toml` in the current folder, else `$DREAMTEAM_HOME`, else `~/DreamTeam`.

Agents beyond the list become generalists.

## HTTP API settings

The `[api]` section holds the limits of the [HTTP API](http-api.md) and the folders of this computer that its clients
may name. It is edited in `dreamteam.toml` by hand only: the "Settings" page has no section for it, and saving that
page never writes it. A change counts at the next request, with no restart.

```toml
[api]
max_running = 3          # sessions created through the API that run or start at once (0 means no limit)
uploads_pending = 32     # uploads waiting for their session at once (at least 1)
archive_max_mb = 1024    # the largest zip of a session's files, MB (at least 1)

[api.folders.jobs]       # a root: lowercase letters, digits and '-' (not first), at most 64 characters
path = "/srv/site/jobs"  # absolute
in_place = false         # true: a session may also work right in a folder under it
```

- The values above are the defaults. The size and the number of files of an upload or a copy are
  `[workspace] copy_max_mb` and `copy_max_files`: `[api]` has no upload limits of its own.
- `max_running` counts only the sessions created through the API. It refuses only the API's own starts; your starts
  from the board, the terminal or MCP, and the resume when the hub starts, are never refused, but they count.
- `folders` lists the roots a client may name, by the root's name and a path inside it
  (`"folder": {"root": "jobs", "path": "acme/site"}`, see
  [Folders on the hub's computer](http-api.md#folders-on-the-hubs-computer)). A client sees only the names and
  `in_place`, never a path. Without `folders` no client can name a folder of this computer.
- Loading checks the shape only: a bad name, a `path` that is not absolute, an `in_place` that is not `true` or
  `false`, or another key refuses the settings, like any other mistake. "Absolute" means absolute on Linux and macOS or
  on Windows when the file is read (the sandbox's Linux hub reads the file of a Windows home), and absolute on the
  hub's own system when the root is used: a `C:\jobs` root of a hub on Linux outside the sandbox is refused then.
- On Windows put the path in single quotes, `path = 'C:\jobs'` (in double quotes every `\` must be doubled), or write
  it with forward slashes, `path = "C:/jobs"`.
- Where a root lies is checked at each use, so an unplugged disk never stops the hub; at its start the hub's log names
  the roots it cannot use now. A root is refused (403 `forbidden_folder`) when it is the root of a drive, your home
  folder or a folder that contains it, the DreamTeam home or one of DreamTeam's own folders (the MCP and skills
  libraries, the skill environments, the hub tokens) or a folder inside or around them, another DreamTeam home, or, on
  Linux and macOS, a folder under `/proc`, `/sys` or `/dev`, or `/run` or `/var/run` or a folder under them (they hold
  the system's sockets, the Docker daemon's among them; a removable disk's folder under `/run/media` is fine).
- A root is a grant to whoever holds the API token: the agents of a session work on a copy of what the client names
  there, and with `in_place` they run commands right in that folder with the hub's rights
  ([Security](security.md)). In `dreamteam sandbox` every root is mounted into the container, and every agent there
  can reach it ([The HTTP API in the sandbox](sandbox.md#the-http-api-in-the-sandbox)).
- `api.folders` is a setting of this computer: an [export](transfer.md) carries it, an import never takes it, so the
  folders allowed here stay as they are. The other `[api]` keys travel like any setting.

## Shared folders and this computer's settings

Some folders are shared by all sessions and live outside the home, in `~/.dreamteam`: the skills library
(`[skills] library_dir`, by default `~/.dreamteam/skills`), the skills' dependency environments (`[skills]
envs_dir`, `~/.dreamteam/skill-envs`) and the MCP library (`[mcp] library_dir`, `~/.dreamteam/library`). The
environment variables `DREAMTEAM_SKILLS_DIR`, `DREAMTEAM_SKILL_ENVS_DIR` and `DREAMTEAM_MCP_LIBRARY_DIR` win over
these settings: the Docker sandbox sets its skills folders this way, and the tests set all three. The agents'
console never gets these variables.

An [import](transfer.md) (`dreamteam import`) never changes the settings that belong to the computer itself, in
the global settings or in a session's settings: `server.host`, `server.port`, `shell.program`, `skills.library_dir`,
`skills.envs_dir`, `skills.python`, `mcp.library_dir` and `api.folders` (the [HTTP API's](http-api.md) folders) keep
the value they have here, and API keys and the `env` values of external MCP servers never go into an export at all.
