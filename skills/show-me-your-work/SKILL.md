---
name: show-me-your-work
description: "Keep a reviewable decision trail for long-running or unattended work: a TSV log with one row per decision (what, why, evidence, result). Local by default; commit it when a reviewer needs the trail to trust the result. Use for autonomous or multi-phase runs, or work a human reviews after stepping away."
---

# Show me your work

Keep one canonical log.

## The format

A single TSV file, one row per decision. Cells stay single-line. Evidence is a pointer, not prose.

Copy [references/decision-log-template.tsv](references/decision-log-template.tsv) (the header row) to start a clean log. Columns:

- **ts.** ISO8601 timestamp.
- **phase.** The phase or workstream.
- **decision.** What was chosen or done, one line.
- **why.** The reason in plain words. If a principle drove it, say it plainly, not as a jargon tag.
- **evidence.** A link or path that proves it: commit SHA, PR number, `file:line`, or an artifact, trace, or screenshot path. Never a paragraph.
- **result.** The outcome or predicate state: `tests green`, `reverted`, `pixel-diff 0`, `INCONCLUSIVE`, `open`.

An example, plain-spoken so a reviewer reads it at a glance.

```
ts	phase	decision	why	evidence	result
2026-05-24T09:02:00Z	frame	counted the work first, about 100 components and roughly 75 hours	wanted to know the size before starting a long run	commit 3a9f1c2	found 5 things to sort out before starting
2026-05-24T09:40:00Z	harness	took screenshots of the old version before changing anything	so we can compare old against new and catch any visual change	scripts/snapshot.sh, baseline/	saved 120 reference screenshots
2026-05-24T11:15:00Z	widget	moved the widget styles over without changing how it looks	keep the change small and the result identical	commit 7c21e0a, pixel-diff 0	looks identical, tests pass
2026-05-24T12:30:00Z	widget	threw out a helper's work because its screenshots were blank	checked the real files instead of trusting its summary	worktree reset	reverted, tightened the instructions for next time
```

## Logging a row

Write each entry the way you'd tell a teammate what you did. Plain words, concrete actions, no AI speak or abstract jargon (the **unslop** skill, [../unslop/SKILL.md](../unslop/SKILL.md), applies to log text too).

Use the helper script [scripts/log.sh](scripts/log.sh) from this skill's folder: `bash <path-to-this-skill-folder>/scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>`. It stamps `ts`, writes the header on first use, strips stray tabs/newlines, and prefixes any cell starting with `=`, `+`, `-`, or `@` with a single quote. A bare `printf` appending a row works too, but mind those same bytes if cells come from generated or user-supplied text.

Log decision points and checkpoints, not every action: a fork chosen, a unit completed with its verification result, a pivot or revert with its trigger, a blocker surfaced, a gate fixed. For loop runs, one row per iteration. Skip the trivial and self-evident.

A run is one agent conversation, including its later turns and any summary of it. A pickup, a replacement agent, or a new chat starts a new run. When a run adds to a log that already has rows, its first row has phase `start`, and so does its first row after another run's `start` row. So a run that comes back to a log in a later turn first reads the log's last rows to see whether another run wrote since. A `start` row names the `ts` range of the rows before it that this run did not write, and its evidence names this run, such as its agent id. Use phase `start` for nothing else.

## Where it lives

By default the log is a working artifact, not committed. Keep it at `decisions.tsv` in the work dir, or `.audit/<task-slug>.tsv` when several efforts run at once, and leave it out of git.

Commit it only when the work is ambitious enough that a reviewer needs the trail to trust the result.

## Rules

- Append-only. A wrong call gets a new row that supersedes it. Never edit or delete history.
- Prefer evidence produced by committed scripts over hand-made one-offs (the **encode-lessons-in-structure** principle skill, [../principle-encode-lessons-in-structure/SKILL.md](../principle-encode-lessons-in-structure/SKILL.md)).

## Audit the log against the record

At the end of the run, before handing back, check the log told the truth. Reconstruct what actually happened from the best sources available, in order:

1. Current conversation context and host-exposed session-history tools or APIs.
2. A transcript file or export supplied by the user (JSONL, Markdown, etc.), or found in host-configured session storage for this workspace only. Never read other workspaces' transcripts without permission.
3. Shared records: `git log`, reflog, and branches, PRs and reviews via `gh` or forge tools, CI runs, and docs.

If no transcript is available, explicitly note that the audit used the current context and shared record instead. Walk this run's rows against what actually happened. Each stretch of them begins at one of this run's `start` rows, or at the first row if this run created the log, and ends at the next `start` row of another run:

- Check that every row maps to a real decision or action.
- Check that each row's evidence resolves and shows what the row claims.
- A fork, pivot, or abandoned approach that shaped the work but isn't logged is a gap. Add it.

Correct the log, not the story. The audit never edits or removes a row, even an invented one. When a row records neither a real decision nor a real action, or its claim or evidence is wrong, add a row that supersedes it with what actually happened and a pointer that resolves. This audit does not check rows outside this run's stretches. If this run's own work shows one of them is wrong, supersede it like any wrong call.

## Independent review of the trail

Before handing back, spawn a fresh independent subagent with the host's delegation tool (a general-purpose worker if the host distinguishes types) and tell it: "Do not modify files or create commits." Give it the audit trail path, the evidence pointers it needs, and the run's transcript or record from the audit above, then have it flag what the user should pay attention to. Not a redo of the work, a scan for what's suboptimal or risky.

For model choice, never invent model identifiers. Only pass `model` (or `effort`) when the host's delegation API supports model selection and a valid model identifier is configured in `.tomato/models.md` or `~/.config/tomato/models.md` (or explicitly named by the user) that differs from the worker's model; for `inherit` or when no other model is configured, omit `model` so it uses the session model and state that cross-model review was unavailable. If the host rejects a model id, omit `model`, retry once on the session model, and report the fallback. If subagents are unavailable, run a separate fresh review pass in a separate session when the host provides one, otherwise in the current context after re-reading the trail and evidence cold, and state that subagent review was unavailable.

- Decisions logged with weak or absent evidence.
- Verification steps skipped or claimed without proof in the transcript or record.
- Choices that look risky in hindsight (premature, scope-creeping, papering over a symptom).
- Gaps the user would otherwise miss on a casual skim.

Every reply for a run that produced a trail ends with an "Attention" section. Lead with the reviewer's model on its own line (`reviewed by <model-id>`, or `reviewed by session model` when the host does not expose the model id; add `, cross-model review unavailable` when it ran on the worker's model), then list each flag pointing to specific rows or moments. "No flags" is a valid list value. Omitting the reviewer line is not.

## Reviewing the trail

Read top to bottom, follow the evidence pointers, spot-check. GitHub renders a committed TSV as a table. `column -s$'\t' -t decisions.tsv` renders it in a terminal.

## Composing this skill

Other skills route their audit trail here instead of inventing one. Reference it by name and let it own the format. Don't restate the columns.
