# Terminal UI and console

**English** · [Русский](../ru/terminal.md) · [All docs](README.md)

## Terminal UI

`dreamteam` in a terminal looks and works like Claude Code:

- **The first message with no session** becomes the goal of a new session: the first line is the title, the rest
  (`Alt+Enter` for a new line) is the description. The swarm builds a team and starts working.
  After that, messages go to the current addressee. It is shown in the frame's title: the agent who wrote to you
  last, otherwise the one responsible for planning, otherwise everyone. `@Name text` writes to a specific agent and
  makes it the addressee, `@all` writes to everyone.
- **Feed.** Agents' tool calls look like `⏺ Anna Smirnova · task_claim(task_id=3)` with the result under them after
  `⎿`. Messages to you are shown in full as markdown, tasks as a to-do list `☐ ◐ ◑ ☒`, the goal in a frame.
  `Shift+Tab` switches the verbosity: quiet, normal (the default) or verbose, with the agents' thoughts and tool
  results. `Ctrl+O` toggles verbose mode. In verbose mode a change of a task's crew is labelled "crew", and in the
  history of `/task N` the value 0 is shown as "ordinary task" (`crew: ordinary task → 3`).
- **Subtasks and crew tasks.** `/board` shows a task's subtasks in the task's own line: one `●` per direct subtask
  in its status colour (at most 12, then `+N`), how many of them are done, `crew 2/3` for a crew task (members
  working / `crew`) and `waits for your review` when one of its subtasks waits for yours, for example
  `◐ #2 Parser — Anna · ●●● 1/3 · crew 2/3`. A subtask has a line of its own only where the web board shows it as a
  card of its own: an open subtask of a task that is done, failed or cancelled, or one whose parent is not on the
  board. The number in a column header is the number of lines in that column; subtasks shown in their parent's line
  are not counted. `/task N` of a crew task shows `Crew task: up to 3 members, 2 working now`,
  and `/task N` of any task lists its direct subtasks indented, under "Directions (k)" for a crew task, otherwise
  "Subtasks (k)". [Crew tasks](features.md) are made in the web board's task forms, over MCP or by the agents; the
  terminal has no command for that.
- **Thread sessions.** `--mode thread` at the start or `/mode thread` before the goal makes the sessions of this window
  [thread sessions](thread-mode.md): a feed of posts and a vote instead of a task board. They have commands of their
  own: `/feed`, `/post`, `/comment`, `/like`, `/dislike`, `/unvote` and `/done`; `/rule` shows or changes how the vote
  decides the goal, and `#` suggests posts instead of tasks ([the commands](thread-mode.md#taking-part-yourself)).
  `/help` lists the commands of the open session's mode.
- **The spinner** `✻ Huddling… (12s · ↑ 4.2k ↓ 310 · $0.12 · esc to pause)` is shown while the agents work.
  `Esc` pauses the swarm, `/pause` resumes it.
- **Clarify mode and questions.** `/clarify on` (or `--clarify` at the start) makes the planner ask you about the goal
  before it plans, and lets an agent pause the whole swarm with a critical question ([more](features.md)). In a
  session `/clarify on|off` changes that session; without one, the sessions this window creates next; `/clarify`
  alone shows the state (the `main` session has no settings of its own: it shows the general setting). While the
  swarm waits for your answer the feed shows `⏸ The swarm waits for your answer to Anna`, the asker becomes the
  addressee and the frame's title says `answer to #12: everyone gets it`: plain text is the answer, every member gets
  it with the question, and the swarm goes on. `/pause` goes on without an answer.
- **Commands** (`/` opens suggestions): `/new [goal]`, `/sessions` (`Del` in the list deletes a session),
  `/resume ID`, `/delete [ID]`, `/cd [path | --default]`, `/copy-from [path | --none]`, `/goal`, `/board`,
  `/task N`, `/agents`, `/roles [role]`, `/jobs [jN | stop jN]`, `/team [team | role*N, …]`, `/to Name`,
  `/hire Role [| instructions]`,
  `/trace [Name | N]`, `/span N [ctx]`, `/files [path]`, `/cat path`, `/unlock path`, `/cost`, `/status`,
  `/model [profile]`,
  `/pause`, `/wrapup [off]`, `/clarify [on|off]`, `/mode [board|thread]`, `/rule [democracy|veto]`, `/budget N`,
  `/max N`, `/approve name|N`, `/reject name|N`, `/stop`, `/web`, `/settings`, `/verbose`, `/lang ru|en`, `/clear`,
  `/exit`.
- **Sessions of an earlier version.** This version does not open a session in which agents of an earlier version
  already worked (almost every session of 0.1.x). `/sessions` and the list of `dreamteam -r` show it with the status
  "earlier version". Enter on it, `/resume ID` and `dreamteam -r ID` print why it does not open and attach nothing;
  `Del` deletes it as usual. The `main` session of an old project is never deleted: when it is one of them, `Del`
  and `/delete` print its own message, which names the file to delete by hand. See
  [Updating from 0.1.x](getting-started.md#updating-from-01x).
- **Sessions of the HTTP API.** A session a program created through the [HTTP API](http-api.md) is that program's
  job: `/sessions` and the list of `dreamteam -r` mark it "HTTP API", and `dreamteam -c` never picks it, so a busy
  client never makes its sessions the ones you continue. When all the sessions are such, `-c` says so: "There is no
  session to continue: -c never picks a session created through the HTTP API; open one with /resume id". Open one
  with `/resume ID` or `dreamteam -r ID`, and watch or answer it like any session; with `answers: "auto"` the hub
  itself answers its agents' questions and reviews.
- **Review.** A task the swarm handed to you for review shows as `◑ #3 … waits for your review`. `/approve 3`
  accepts it, `/reject 3 what to fix` returns it to the assignee. On the web board the task card has buttons for this,
  and dragging a task from "Review" to "Done" also accepts it. When a subtask waits for your review, its parent's
  `/board` line carries the same mark; accept or return the subtask by its own number (`/approve 5`).
- **Agents' background jobs.** While they run, the status line shows `jobs N`, and the agent in `/agents` shows
  `⚙N`. `/jobs` lists them (and the ones that finished in the last hour), `/jobs j3` shows a job's output,
  `/jobs stop j3` stops it together with everything it started. `Esc` and `/pause` do not stop them: when jobs run,
  the pause prints a notice that names them. A process an agent starts with `&` or `nohup` is listed in `/jobs`
  too: on Windows its command's Job Object holds it, on Linux (the Docker sandbox included) DreamTeam finds it by a
  token in its environment. A known limit: on macOS a process that leaves its command's process group (`setsid`,
  GNU `timeout`), and on Linux one that clears its environment (`env -i`), are not tracked, and their end wakes
  nobody. Agents are told to start long runs with `background=true` instead.
- **Locked files.** An agent locks a shared file while it edits it; an agent that runs into someone else's lock is
  woken when the file is free. `/unlock path` removes a lock (after `/unlock ` the suggestions list the locked paths
  and their holders; Tab completes one, Enter sends the path as typed), and the agents waiting for that file are
  woken. On the web board the "Unlock" link on the
  "Files" tab does the same.
- **Wrap-up mode.** `/wrapup` (on the web board, the "Wrap up" button next to "Pause") asks the team to wrap up:
  each agent gets a notice about it once, and every wake-up reminds it not to start new computations and to finish
  its tasks with what it has. In this mode no new background jobs start: a command that does not fit in its timeout
  is cut off, and jobs already running go on. `/wrapup off` switches the mode off; a new goal or returning the goal
  to work switches it off by itself.
- **`!command`** runs a command in the session folder (including after `/cd`). This works when the server is local.
- **`/cd`** shows the session folder or moves the session to another folder, including your project
  (more in [The session folder and an existing project](projects.md)).
- **`/copy-from`** chooses a folder or a .zip whose copy the next new session gets (the originals are never changed;
  see [Working on a copy of files](projects.md#working-on-a-copy-of-files)).
- **Keys:**
  - `Enter` sends;
  - `Alt+Enter`, `Ctrl+J` or `\` at the end of a line adds a new line;
  - `↑/↓` browses the history;
  - `Tab` completes;
  - `Ctrl+L` clears the screen;
  - `Ctrl+C` twice or `Ctrl+D` exits;
  - `?` shows the key help.
- **MCP approval.** When an agent creates an MCP server and approval is on in the settings, the input box is
  replaced by an "allow / reject" dialog with the server's description, tools and the SHA-256 of its code. Esc puts
  the decision off: `/approve name` then approves only the code that dialog showed.

If a server for the home folder is already running (`dreamteam serve`), the UI connects to it. Otherwise the server
starts in the same process, and the sessions stop on exit; `dreamteam -c` continues the last one (never one created
through the HTTP API, see above). When the last one is of an earlier version, `-c` says so under the welcome box and
opens nothing: start a new session. A prompt
given with `-c` then stays in the input line unsent, as does one given with `-r ID` of a session that did not open.
In Git Bash (mintty), run `winpty dreamteam` or use Windows Terminal / PowerShell.

Non-interactive mode for scripts (for a site or another program the same run is the [HTTP API](http-api.md)):

```bash
dreamteam -p "Write a script that counts the lines of code in the repository" --output-format json
cat error.log | dreamteam -p "Find the cause of the error" -c
```

In this mode, agents' questions to the user get the answer "decide yourself", and tasks waiting for your review are
accepted automatically with a note that nobody checked them (`--no-auto-reply` turns off both). With automatic
replies clarify mode does not apply: the session plans as usual and critical questions do not pause the swarm, even
with `clarify = true` in the settings (in the rare gap right after a server restart or a session reload, the run
answers such a pause at once, and `stream-json` may then show a short `swarm.paused` / `swarm.resumed` pair).
`--clarify` therefore needs `--no-auto-reply`; then the planner first asks you and waits for your answer on the board
or in `dreamteam tui`, a critical question pauses the swarm until you answer, and the run waits too (until
`--timeout`, if you gave one). In the `text` and `json` formats each agent message to you prints a line on stderr,
and a question that pauses the swarm one more (`stream-json` shows the events instead). The same goes, also without
`--verbose`, for four notices, one line each on stderr: that a model profile's calls count as $0 (no prices, and
the provider does not report the cost), that most of the budget is spent, that nobody in the team works while
nothing is set to wake the team, and that every open task waits for you or a member who joined through MCP (the run
then still waits, until `--timeout` if you gave one).
`--clarify` / `--no-clarify` do not work with `-c` / `-r`: change an existing session with `/clarify`. `--mode` and
`--goal-rule` do not either: the mode of a session is fixed, its goal rule is changed with `/rule`. In a
[thread session](thread-mode.md) the `json` result carries `mode`, `posts` and `decision` (how the goal was decided).
A session created through the [HTTP API](http-api.md) with `answers: "auto"` is answered by the hub itself. `-r ID`
of such a session sends no reply, approval or answer of its own, with or without `--no-auto-reply`, and prints no line
that a member waits for you, so nothing is answered twice; with `--verbose` it says so in one line on stderr. `-p -c`
never picks a session created through the HTTP API: with only such sessions it exits with code 1 and "There is no
session to continue: -c never picks a session created through the HTTP API; continue one with -r <id>".
When the most recent session is of an earlier version, `-c` exits with code 1 and says to start a new session; `-r ID`
of such a session exits with code 1 and its message. Neither creates anything. A run whose session an import replaced
with one of an earlier version also exits with code 1 and that session's message.
Background jobs still running at the end (for example, a dev server) are listed in the `jobs` field of the
`--output-format json` result. A server started in the same process stops them together with the session. If the
server was started separately, the jobs run until the session stops, and the text mode reports them on stderr.
Exit codes:

- `0` — the goal is reached;
- `2` — the budget is spent;
- `3` — `--timeout` expired;
- `1` — error;
- `130` — Ctrl+C.

## Console commands

`@First Last text` writes to an agent, `/chat Name` is dialog mode, `/all text` writes to everyone,
`/goal Title | description`, `/task Title | goal`, `/board`, `/agents`, `/status`,
`/show N` (a task and its discussion), `/comment N text`, `/hire Role [| instructions]`, `/pause`, `/resume` (while
the swarm waits for your answer to an agent's question, `@Name text` to that agent answers it, and `/resume` goes on
without an answer), `/wrapup [off]` (wrap-up mode),
`/budget 10`, `/max 6`, `/approve name|N`, `/reject name|N` (an MCP server or a task in review; `/approve name sha256`
approves the server only while its code still has that SHA-256 (the one the dialog, `mcp_list` and the MCP card
show), given in full or by its first 8 or more characters),
`/unlock path` (remove a member's lock on a file or folder, a path with spaces in quotes; those waiting for it are
woken), `/jobs [jN | stop jN]` (agents' background jobs: list, one job's output, stop),
`/trace [Name | N]` (traces), `/span N [ctx]` (a trace step
and the request context), `/session` (the current session), `/cd [path | --default]` (the session folder; a move asks
for confirmation `y/N`, `--yes` skips the question),
`/skills` (the attached skills) and `/skills lib | add X [--pick a,b] [--replace] | update X | rm X | show X |
approve X [replace] | reject X [reason] | reinstall X | log X | clean-envs` ([skills](skills.md): the library,
attaching by name, path or URL, the decision on a member's proposal, packages and their log).
The console's `/board` lists subtasks indented under their parent, `/show N` of a task with subtasks lists them (for a
crew task, also who works on it and its free directions), and `/task` creates an ordinary task. The
console has no commands for the feed of a [thread session](thread-mode.md), and its task commands are refused there.
The console connects to a running session: `dreamteam console` (or `dreamteam console --session 003-snake`).
`--session` of a session of an earlier version prints its message (exit code 1); without `--session` the
console picks only among the sessions this version opens, and never a session created through the
[HTTP API](http-api.md): when it finds no session to pick and the home has sessions created through the HTTP API,
its message adds "A session created through the HTTP API is never picked without --session ID." The console that
`dreamteam serve` opens in its own terminal never attaches to such a session either. It is a simple line-based client
for terminals where the [terminal UI](#terminal-ui) does not work.
