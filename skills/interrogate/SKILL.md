---
name: interrogate
description: "Use for \"interrogate\", \"adversarial review\", \"multi-model review\", \"challenge this\", \"stress test this code\", \"find blind spots\", or \"tear this apart\". Adversaries try to break a change or design, and only findings proven by a run survive."
---

# Interrogate

Adversaries try to break a change or a design. A finding survives only when a run proves it. Report the findings. Do not apply fixes to the user's checkout.

Open a todo list for the phases below using the host's task-list/todo tool when available, or a Markdown checklist otherwise.

## Frame

The scope is what the user names. Otherwise it is the branch diff from its merge base with the base branch, through the working tree (including uncommitted changes). State the intent with the **in-your-own-words** skill (`../in-your-own-words/SKILL.md`), from the user's message, the commits, and the PR description (read via `gh` or forge API if a PR exists). Ask the user when the intent is unclear, using the host's structured question UI when available or plain text otherwise.

## Fan out

Run Phase A steps 3 and 4 and Phase B of the **arena** skill (`../arena/SKILL.md`), including its model configuration rules, with four changes:

1. Read the `interrogate reviewers` line of model config in place of `arena runners` (default `inherit, inherit, inherit`). List length sets fan-out count N. When all entries are `inherit` (or the host cannot select models), still spawn N independent adversaries on the session model, each assigned a distinct adversarial angle (for example: concurrency/races and idempotency; hostile inputs and boundary parsing; state transitions, partial failures, and rollback; API contract and caller misuse) so N independent attempts happen.
2. Copy the scope's uncommitted changes into each reviewer's worktree after creating the worktree at the base commit. Apply tracked staged and unstaged changes (`git diff HEAD --binary` piped to `git -C <worktree> apply`, or equivalent patch application that handles untracked scope files by copying them into the worktree) so every adversary probes the exact working-tree state in its own isolated directory. Never run the adversaries directly inside the user's main checkout.
3. Spawn each adversary as a general subagent with the host's subagent delegation tool (a general-purpose worker if the host distinguishes types), applying the `interrogate reviewers` model entry for its seat (omit `model` and `effort` for `inherit`). Run concurrently when the host supports it; sequentially otherwise with reduced parallelism noted. If subagents are unavailable, run the adversarial briefs sequentially yourself in isolated worktrees.
4. In place of the arena task and rationale, give each adversary the scope (files, diff base, and where to inspect it), the intent, its perspective angle, and this brief:

> Break this change. Prove each finding with a run against the real code, such as a failing test, a repro script, or command output that shows the wrong behavior. For a design or plan, run a prototype or probe the current tree. Keep repros and scratch scripts in your own worktree, and do not modify the main checkout or create commits on shared branches. Report each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run. That covers style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

## Verify

Verify each finding per arena Phase F by rerunning its exact command yourself in a clean verification worktree holding the scope's code (base commit plus the scope diff applied), rather than trusting the adversary's pasted output. Keep a finding when the rerun output shows the failure and the failure breaks the intent. Drop the rest (including failures that also occur on the unchanged base and do not break the intent, unless the intent explicitly targets them). Merge findings that share a root cause.

Skip arena Phases C, D, and E. Adversaries find different failures, so the verdict keeps every verified finding, not one adversary's list.

Do not apply fixes to the user's checkout. Remove temporary verification and reviewer worktrees with `git worktree remove` after copying out any repro scripts the user should keep (save them to a scratch dir and cite their paths).

## Output

- **Intent**: the restatement.
- **Findings**: for each verified finding, the command, its output, how it breaks the intent, and the adversaries (seat labels) that found it. Say "no verified findings" when none survive.
- **Dropped**: for each adversary seat, the count of dropped findings and why. Note the model configuration used, any `inherit` fallbacks, and whether subagents ran concurrently or sequentially.
