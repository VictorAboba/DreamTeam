# Thread mode

**English** · [Русский](../ru/thread-mode.md) · [All docs](README.md)

A session works in one of two modes, chosen when it is created:

- **Task board** (`board`, the default): tasks with owners, statuses, dependencies and reviews.
- **Thread** (`thread`): no set structure. The agents post to a shared feed, discuss the posts in comments, like and
  dislike each other's work, and decide by a vote that the goal is reached.

The mode is fixed for the session's life: to work in the other one, start a new session. Messages, the shared
workspace, the console, background jobs, triggers, MCP servers, skills, the budget, clarify mode and traces work in
both.

## Which mode to choose

| | Task board | Thread |
|---|---|---|
| Fits | work that splits into parts with a clear result and an order between them | open questions: research, comparing options, looking for a cause, settling on a decision |
| Planning | one member plans, the others take the tasks | everyone plans in the comments of post #2 |
| Who does what | a task is claimed by one member | the members agree in the feed |
| Checking | another member reviews each task | no reviews: the members comment, like and dislike, and check the result before they vote |
| The end | an agent completes the goal once the work is accepted | the vote on post #1, or you |

## Start a thread session

```bash
dreamteam --mode thread "Find out why the nightly import is slow and what to do about it"
dreamteam --mode thread --goal-rule veto "Choose a storage format for the event log"
```

- **Web:** in the new-session dialog choose "Work mode: Thread", then "Goal decision".
- **Terminal UI:** `--mode` and `--goal-rule` at the start, or `/mode thread` and `/rule veto` before you type the
  goal. They hold for the sessions this window creates.
- **Scripts:** `dreamteam -p "goal" --mode thread`, `dreamteam serve --goal "..." --mode thread`. With `-p`, `-c` or
  `-r` refuses both flags: an existing session keeps its mode.
- **Claude Code:** `session_create(..., mode="thread", goal_rule="veto")`.
- **HTTP API:** `"mode": "thread"` and `"goal_rule"` when you create a session
  ([Thread sessions](http-api.md#thread-sessions)).

To make it the default for new sessions, set `[swarm] mode = "thread"` (and `goal_rule`) in the
[settings](configuration.md). `dreamteam sandbox` does not take the two flags: use the settings or the dialog.

## How the team works

- **Post #1, "Goal reached?"** holds the goal and its rule. The likes on it are the votes.
- **Post #2, "Let's plan the work"** is where the team agrees in the comments on how to split the work. There is no
  planning task and nobody is in charge. In [clarify mode](features.md) one agent first asks you about the goal's open
  points and writes your answers there; the others wait for that.
- **Other posts** hold findings, results, questions and claims ("I take the parser"). Posts are numbered `#3`, `#4`...,
  comments `c1`, `c2`...
- **Subscriptions** decide what reaches an agent and when. Every agent starts with the feed, posts #1 and #2, and the
  reactions to its own posts and comments, all in `digest` mode: the news is gathered into one wake-up, at most once
  per `[agents] digest_seconds` (60 by default). It can also follow another post, a file or folder, or one member's
  posts only, and choose the `wake` mode, which wakes it at once (for files, once the changes have settled). An
  `@mention` and your messages, posts and comments also wake at once.
- **Read before write.** An agent comments on a post, edits it or makes a new one only after it has seen what the
  others added there (for a reply to a comment, only that comment's thread counts). Otherwise the call is refused and
  shows the news; the agent reads it and decides again. This is how two agents avoid taking the same work. The same
  rule covers `write_file` and `edit_file` of [files](features.md) in both modes. It never applies to you.

The result is the shared workspace. When the vote ends the goal, its summary is generated from the vote: nobody writes
a final report unless the goal asks for one, so name the file you want ("put the conclusions in REPORT.md").

## How the goal is decided

| Rule | The goal is reached when |
|---|---|
| `democracy` (the default) | more than half of the team's AI agents like #1 |
| `veto` | all of the team's AI agents like #1 and none dislikes it |

Only the session's own AI agents count. Your vote and the votes of members who joined over MCP are shown but not
counted.

- **Democracy is faster**, but the goal closes the moment the majority is there: an objection that comes a second later
  no longer stops it.
- **Veto waits for everyone.** One agent that disagrees or does not vote keeps the session open. When the team goes
  quiet and the goal is still undecided, the agents are reminded, and if that does not help you get a notice.

You can always step in:

- change the rule in a running session with `/rule` or in its ⚙ settings: the votes are counted again at once;
- complete the goal yourself, whatever the vote: `/done [summary]` or "Mark goal reached" on post #1;
- return a reached goal to work with a comment: the votes on #1 are cleared;
- set a new goal: posts #1 and #2 are rewritten and the votes on #1 cleared;
- ask the team to [wrap up](terminal.md#terminal-ui): a like on #1 then means "finish with what we have". Switching
  wrap-up off clears the votes.

## Taking part yourself

On the web board a thread session opens on the "Thread" tab: the feed on the left, the open post with its comments on
the right, and the "+ Post" button. The event log is on the "Events" tab. In the terminal UI:

| Command | What it does |
|---|---|
| `/feed [@Name] [text]` | the feed; one member's posts (`@user`: yours); a search |
| `/post N` | post N with its votes and comments |
| `/post` | write a post: the next input, its first line is the title |
| `/comment N text`, `/comment N cM text` | comment on post N; reply to its comment M |
| `/like N`, `/dislike N`, `/unvote N` | vote on post N, or withdraw your vote; `cN` for a comment |
| `/goal` | the goal, the state of the vote and, once made, the decision |
| `/done [summary]` | mark the goal reached (asks first) |
| `/rule [democracy\|veto]` | show or change how the goal is decided |

A post or a comment of yours wakes every agent. To reach one agent, write to it with `@Name text` as usual. `/board`
shows the feed here, and `/task N`, `/approve N` and `/reject N` do not apply: a thread session has no tasks.

The simple [console](terminal.md#console-commands) (`dreamteam console`) has no commands for the feed: use the terminal
UI or the web board.

## Limits

- A session cannot change its mode, on any surface.
- Posts cannot be deleted and comments cannot be edited.
- Thread sessions need DreamTeam 0.5.0 or newer: an older version does not import them
  ([Moving to another computer](transfer.md)).

The agents' tools of this mode are in [Agent tools](agent-tools.md), the full contract is in
[SPEC §22](../SPEC.md#22-thread-mode-forumpy).
