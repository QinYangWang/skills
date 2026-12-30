---
name: recall
description: "Reconstruct your recent working context from available session history, live state, and the shared record (user reports, prior fixes, incidents), then hand back a tight current-state brief. Use for 'recall my work on X', 'catch me up', 'what have I been working on', 'where did I leave off', before starting or resuming work."
---

# Recall

**Before you start or resume work, you rebuild the user's recent working context and hand back a tight capsule of where things stand now and what to do next.**

Keep it tight and on-topic. Read only what the in-scope threads need, then stop. Invoke this skill by name (`use the recall skill`) or `/recall` on hosts that expose slash skills.

Your context lives in two records. Session history holds what you did and decided, when your host exposes it. The shared record holds everything that happened around the same code under other names: commits, PRs and review threads, issues, symptoms users keep reporting, the fixes that shipped and got reverted, the errors still firing in prod. That second record lives in source control, the issue tracker, chat and issue channels, long-form docs, and error tracking. A feature with a long bug tail keeps most of its story there, so don't reconstruct it from chat history alone.

## Session history discovery

Use session history in this order of availability, and never assume a vendor transcript path or format:

1. **Current conversation context and host session-history tools or APIs.** Use whatever session listing/search tools or APIs your host exposes for THIS workspace.
2. **A transcript file or export supplied by the user** (JSONL, Markdown, plain text), or session files in **host-configured session storage for THIS workspace**. If you don't know where the host stores sessions for this workspace, check the host's configuration/docs or ask the user rather than guessing a vendor-specific directory. Never read session storage belonging to other projects or workspaces without the user's explicit permission.
3. **Shared records when session history is unavailable.** If neither (1) nor (2) is available, explicitly note in the brief that history-based mining used the shared record instead, and lean on `git log`/reflog/branches, PRs/issues/reviews, ADRs, decision logs, and CI runs.

1. Classify, then route. One specific prior branch or session to resume is the Session pickup playbook in [`tomato-mode`](../tomato-mode/SKILL.md) (`playbooks/session-pickup.md`), not this. Turning habits into a durable skill is [`automate-me`](../automate-me/SKILL.md). A human-readable summary of your work is a different task. Recall loads working context across recent sessions before you act. If the user already gave you a full state capsule (paths, branch, the change), use it and skip the mining.
2. Lock the scope before searching. Pin the window ("recent" is a real range, default the last 7 days), the topic if named, and the workspace (default the active one. Never read another project's session history without being asked). State the scope back. Never quietly turn "all" into "recent N".
3. Fan out across available session history. If a usable session corpus exists and it has more than a couple of sessions, delegate slices of the corpus to subagents via your host's delegation tool (a general-purpose worker if the host distinguishes types). If subagents are unavailable, search sequentially in the current context and note the reduced parallelism. Give every subagent the workspace-scoped session locations (or tool/API names) you found, tell them to order candidate files by real modification time (`ls -t`) and never by opaque id name, grep the topic first and read only matching sessions and relevant regions, and skip the current session plus obvious noise (subagent, eval, and test runs). Each returns the same schema, one block per session: topic, the user's goal, decisions, open threads, struggles and corrections, and artifacts (PRs, tickets, branches), each citing the session identifier (file path or UUID when present) and approximate timestamp. For one or two sessions, skip the fan-out and search directly. Raw session text stays in subagents when used; the main thread gets only their findings. For model choice, read `.tomato/models.md` (project) or `~/.config/tomato/models.md` (user) when present and pass a `model` only if it is non-`inherit` and the host subagent API supports model selection; otherwise omit `model`.
4. Sweep the shared record whenever the topic names a feature, file, subsystem, area, or bug. This is the default, not a judgment call, and "my work on X" does not exempt it. Delegate one investigator subagent per source where helpful, instructing each "Do not modify files or create commits", and ask each "what's the current state, what's been tried and didn't hold, and what are users still reporting". Run independent calls concurrently when the host supports concurrent/background subagents, otherwise sequentially. Sources include `git log`/branches, PRs/issues/reviews via `gh` or the forge CLI, ADRs and docs, decision logs (`show-me-your-work`), CI runs, and configured issue/chat/error-tracking tools reachable via MCP or CLI/API with credentials from environment variables or a secret manager. Null results are findings. Skip an unavailable tool or source and say so. Fold what comes back into the brief. Skip this step only for pure activity recall with no named target ("what did I do this week"), where session history and live state are the entire answer.
5. Verify against live state. Take the PRs, branches, and tickets that the mining and the sweep surfaced and check them with `git` and `gh` (or your forge CLI). When the answer hinges on what an agent actually did (the tools it ran, files it read, errors it hit), read the relevant transcript or session record directly, not just a summary.
6. Write the brief to the contract below. Group by thread. Stay on the named topic.

## Output contract

Lead with the capsule, then the thread status, then the problems, then the next move. Deeper detail goes below or gets cut.

- **Capsule.** At most 5 bullets. What this work is and where it stands overall.
- **Threads.** One line each, prefixed with exactly one status tag: `[merged #N]`, `[open PR #N]`, `[in flight <branch>]`, `[verified, uncommitted]`, `[reverted #N]`, or `[planned, not started]`. A thread with no tag is not done yet, so tag it.
- **Problems.** At most 5, the recurring ones. Include the symptoms users keep reporting and any fix that shipped and was reverted, so the next attempt starts where the last one failed.
- **Next move.** The single most useful next action, concrete.

An adjacent feature or ticket stays out unless it blocks this one. When the capsule and thread lines outgrow a screen, cut detail before you cut threads. Write the brief following the [`unslop`](../unslop/SKILL.md) skill (read it via the host skill mechanism or directly from `../unslop/SKILL.md`), cite session findings by session identifier/path and timestamp and shared-record findings by their source (PR #, ticket ID, chat permalink, error-tracker issue), state plainly when session transcripts were unavailable and only the shared record was mined, and sanitize private context before any public output.

**Reply:** the brief, to the contract above.
