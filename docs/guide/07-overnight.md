# Run work while you sleep

[English](07-overnight.md) | [简体中文](../zh-CN/guide/07-overnight.md)

This is the payoff for everything before it. An agent you can trust to verify its own work is an agent you can leave alone with a hard task. What makes that safe isn't hope. It's a checkable finish condition, an isolated worktree, and a decision log you audit in the morning.

![She waves goodnight from the door while robots keep the factory running, one updating a DECISION LOG wall board under a BUILD LOOP ACTIVE sign.](images/overnight.jpg)

## Earn the trust before the loop

A loop you don't trust just produces unchecked work faster, and the mess compounds with every iteration. Before you leave one running, check that it has earned it:

- You've done the task once by hand, or watched an agent do it, so you know what good looks like.
- The agent has the tools and signals you'd use yourself: the verification skill, the profiler, the logs.
- Every stage proves its work and can stop the line when the work misses the bar.
- You've reviewed past runs and turned the repeated failures into tools, skills, or checks.

Make the loop autonomous only after all four hold. Until then, run it while you watch.

## The overnight contract

A good handoff has the goal, the finish condition, permissions, a stop budget, and an escape hatch. It doesn't need to be long:

```text
use the tomato-mode skill: im going to bed. migrate every caller to the new parser in a fresh worktree off <base>.
done means zero old callers, all parser fixtures pass, old api deleted.
keep a decision log. don't ask me before committing.
use the loop skill with stop condition "<exact check command> exits 0" until it passes or <deadline> is reached.
if you're truly stuck after a few hours, stop and write up why.
```

Walk through what each line buys you:

- "im going to bed" tells the agent to proceed on reversible decisions without pausing for routine questions. Irreversible actions (merging, deleting data, force-pushing) still require your explicit confirmation up front or stay undone until morning.
- "done means..." turns the goal into a falsifiable predicate — checks the **loop** skill can run every iteration.
- "fresh worktree off `<base>`" keeps the run from colliding with anything else you have open.
- "don't ask me before committing" pre-answers the commit permission the agent would otherwise block on.
- The [`loop`](../../skills/loop/SKILL.md) skill repeats the task until the predicate passes or a budget/deadline expires. It prefers host event-wake or scheduled-task mechanisms when available, and otherwise runs bounded polling with sleeps rather than busy-waiting. The [Autonomous run playbook](../../skills/tomato-mode/playbooks/autonomous-run.md) uses it to re-check the finish condition on events or a heartbeat.
- The escape hatch lets it stop at a genuine dead end and write up why, which beats eight hours of creative goal reinterpretation.

Because you'll review this work after stepping away, `tomato-mode` routes it through the [`figure-it-out`](../../skills/figure-it-out/SKILL.md) skill, which designs the run's phases before any code and wires in the decision log.

To stop a run on purpose, tell the agent to pause, or that you're about to go offline or restart your agent session. The [Pause safely playbook](../../skills/tomato-mode/playbooks/pause-safely.md) finishes or backs out of the current step, commits a work-in-progress checkpoint, and writes a resume note. A fresh session picks the work up from that note through the Session pickup playbook. Saying "keep going" never triggers a pause.

## What the loop does all night

```mermaid
flowchart TD
    A[Check the finish condition] --> B[Make the smallest justified change]
    B --> C[Verify against the real artifact]
    C --> D{Progress?}
    D -->|Yes| E[Commit]
    D -->|No| F[Discard]
    E --> G[Log one decision row]
    F --> G
    G --> A
```

One change, one check, one log row, every iteration. Changes that didn't help get discarded, not left to ride. A plateau means pivot, not stop, and the finish condition never quietly relaxes to declare victory.

## The morning audit

The [`show-me-your-work`](../../skills/show-me-your-work/SKILL.md) skill is what makes the run reviewable. Each row records the time, phase, decision, reason, an evidence pointer, and the result, in a TSV at `decisions.tsv` (or `.audit/<task-slug>.tsv` when several runs share a directory). It stays local by default. Commit it when the work is ambitious enough that a reviewer needs the trail to trust the result.

When you're back, ask for the run in review form:

```text
use the show-me-your-work skill: catch me up on what you did last night
```

Before the skill hands back its summary, it spawns a fresh reviewer subagent to read the trail and available session record (or performs a separate review pass when subagents aren't available), and the reply ends with an Attention section listing what deserves your scrutiny. Read that section first, then the log rows it points at. You're auditing decisions, not re-reading the whole night.

For a quick status instead of an audit, run the [`ketchup`](../../skills/ketchup/SKILL.md) skill in the chat that ran the work. It reads only, and tells you in plain words what changed since your last message, with the screenshots and small diagrams the work produced. Then it lists each call waiting on you, such as a merge, an approval, or a choice between options, with its pick, the evidence, and the risk, so you can decide from the reply alone.

## When the night holds a queue, not a task

The contract above drives one task to one finish condition. Some nights hold more, a queue of independent changes or a whole program. Two playbooks and one skill scale the same trust up.

[Autopilot-full](../../skills/tomato-mode/playbooks/autopilot-full.md) runs a queue of independent PRs to merged when you authorize merging up front. Each PR gets one owner agent that carries it from build through merge, and no owner merges on its own verdict. A swarm of fresh verifiers checks the owner's code-ready head. A later rebase or minor fix gets one fresh verifier, and only new behavior or a large new diff calls the full swarm again. Only a clean verdict on the patch that merges authorizes the merge:

```text
tomato-mode: full autopilot on this queue. each item is independent. i authorize merging clean PRs by morning.
```

[Autopilot-stack](../../skills/tomato-mode/playbooks/autopilot-stack.md) is Autopilot-full without the merge. You wake up to verified PRs, each with its verdict, and you review and land them yourself. A PR stacks only on a PR it builds on. Pick it over Autopilot-full when you want your own eyes on the work before anything merges:

```text
tomato-mode: autopilot these five changes, but don't merge. i'll land them in the morning.
```

A whole program, such as a migration across many packages, has no playbook of its own. `tomato-mode` routes large or cross-cutting work to the [`figure-it-out`](../../skills/figure-it-out/SKILL.md) skill, which designs one rigorous run for it:

```text
tomato-mode: migrate every package to the new store. own it until each one is converted and verified. i'll check in twice a day.
```

## Run many projects in parallel

For several workstreams at once, run a long-lived coordinator session on your machine (or a persistent server/tmux session so closing your laptop lid doesn't kill it) that directs subagents and never edits code itself. Each worker gets its own `git worktree` on a named base commit and branch, and works locally on that machine. Start your prompts to the coordinator with the `tomato-mode` skill, and its workers follow the playbooks. Each worker it starts reads [`worker.md`](../../skills/tomato-mode/worker.md) first — the first line of a worker's kickoff is `Read <absolute-path-to-tomato-mode-folder>/worker.md before anything else.` — so workers hold to the kickoff's bar, decide reversible calls instead of asking you, and open PRs ready for review.

A few habits help:

- Give each body of work its own coordinator session or run directory, such as a feature, a migration, a perf push, or a tech-debt cleanup. Several can run side by side when CPU, memory, and ports allow.
- Share context through the repo: committed plans, decision logs (`decisions.tsv`), issue links, and branch names travel cleanly between sessions even when session transcripts don't.
- Give each PR a verification swarm before it merges, and let Autopilot-stack or Autopilot-full carry the queue.
- Ask the coordinator for a plan backed by data, and have it answer open questions with prototypes before it asks you.

One prompt can carry a whole program, from research through execution:

```text
tomato-mode: refactor this repo so its architecture is more agent friendly. use the correct and architect skills on past commits and review comments to find the mistakes agents make most here. use the recall skill for context from past sessions. answer open questions with prototypes instead of asking me. come back with a plan backed by real data. once i approve it, run it with autopilot-stack or autopilot-full, and ask me which.
```

## Let loops start themselves

Every loop above still waits for you to start it. A scheduled or event-driven runner removes that step: a cron entry, systemd timer, or CI scheduled workflow on a machine or runner that has credentials, invoking a headless agent CLI with a bounded prompt and stop condition. Software maintenance splits into stages that suit this well: triage a report, reproduce it, fix it, verify the fix. Two rules keep such a line trustworthy:

- Every stage can stop the line. Triage can decide the report is expected behavior, repro can fail to reproduce it, and the fixer can judge the change too risky. Each of those outcomes is useful, because it keeps bad work from reaching the next stage, where it costs more to undo.
- Every stage hands over evidence. Repro attaches screenshots and video of the broken state, and the fix attaches before-and-after proof. A human can then check that the agent fixed the right thing before reading a line of code.

**Pitfall:** a duration is not a finish condition. "work on this for 4 hours" gives the agent nothing to check, and you'll wake up to four hours of motion instead of a result. Give the **loop** skill a predicate that can pass or fail, plus a deadline.

Next: [Steer with principle names](08-principles.md).
