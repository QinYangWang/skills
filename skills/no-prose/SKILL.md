---
name: no-prose
description: "Audit unstructured agent-facing prose, replace enforceable rules with code, types, lints, and tests, and prune remaining text by blinded ablation. Use when auditing or pruning agent instruction files and skills."
---

# No prose

Audit unstructured agent-facing text in scope, replace enforceable rules with executable code, types, lints, or tests, and keep only prose that proves its value under blinded ablation.

Scope defaults to the repository root, or to the directories and files the caller names.

## 1. Inventory and classify

List every unstructured agent-facing file in scope, including `AGENTS.md`, `CLAUDE.md` and other generic agent instruction files, project `.agents/skills/**` and user `~/.agents/skills/**` (plus any skill or rule directories the host is configured to load, when the user includes them in scope), and architecture or spec docs. Never read or touch files outside the user's authorized scope without permission. For multi-file audits, record each file's byte size and total bytes before and after edits. Classify each individual claim, not just whole files, into restates code or types, mechanically enforceable, or irreducible judgment call.

## 2. Enforce first and delete dead prose

Apply the **principle-encode-lessons-in-structure** skill ([../principle-encode-lessons-in-structure/SKILL.md](../principle-encode-lessons-in-structure/SKILL.md)) before ablating any prose.

1. Delete claims that restate code, types, package scripts, or rules an existing linter or compiler check already enforces.
2. Convert remaining mechanically enforceable claims in scope into types, typed APIs, lints whose error messages name the replacement, or tests. Verify each new check fails on a real violation, then delete the replaced prose completely. Never leave duplicate prose beside the check.
3. Never delete an operational, runtime, or security rule based on a speculative sketch for code you did not inspect or edit. Keep operational, risk, and policy guardrails until real enforcing code exists and passes verification.
4. Shrink always-on root files such as `AGENTS.md` and `CLAUDE.md` to concise survivors that checks cannot catch. Keep task-specific judgment calls in on-demand skills or path-scoped instruction files instead of moving them into always-on root files.
5. Never delete user files blindly or wholesale. Delete or rewrite only the specific claims and files covered by the audit's scope and evidence; for user-level files such as `~/.agents/skills/` or global host instruction files, propose changes and get explicit user confirmation before removing them.

If zero prose survives Step 2, or if you are reviewing a single short file whose only survivors are concise unencodable operational or policy guardrails, stop here and reply concisely without adding an ablation section or byte-count ceremony. When the caller only asked for an audit and pruned files across multiple docs, close with a brief next-step pointer to Step 3 for the surviving prose instead of padding the reply with an unrun plan.

## 3. Run a blinded ablation eval on surviving prose

Follow the [Eval playbook](../tomato-mode/playbooks/eval.md) of the **tomato-mode** skill for blinding and grading hygiene whenever surviving prose remains to justify.

1. Pick 1 or 2 representative real tasks from the repository, each with an objective rubric and automated stress or probe tests.
2. Pre-register the prune rule before running any arm. For example, drop the larger text set unless its median beats the smaller set by at least 2 points with no probe regressions.
3. Run 3 fresh isolated replicates per condition on clean commits that differ only in the text under test, giving each writable replicate its own git worktree. Spawn each replicate as a fresh subagent through the host's delegation tool when available, otherwise as a separate fresh session or an isolated in-context run whose prompt and loaded files are recorded explicitly:
   - Condition A has the full current instructions and skills.
   - Condition B has domain-only instructions.
   - Condition C has minimal root instructions only, with zero skills and zero extra docs.
4. Audit every run's transcript or recorded tool-call log (from the eval runner, host session-history tools, or a transcript file for that run) for actual file opens and leaks. If no transcript source is available for a run, reconstruct from its diff, shell commands, and git history and note the missing transcript. Distinguish files the agent actually opened from files merely sitting in the system prompt, and flag any cross-condition read of git history, sibling branches, or other runs.
5. Grade blinded diffs and built artifacts only. Strip branch names, commit SHAs, and agent notes before grading. Score with automated probe tests plus an independent judge subagent (a different model only when the host supports model selection and another valid model is configured; otherwise a fresh subagent on the session model, noting that cross-vendor diversity was unavailable), counterbalancing order for pairwise comparisons.

## 4. Report, prune by the rule, and encode failures

1. Report the scorecard across Conditions A, B, and C with medians, replicate spreads, probe pass rates, and byte sizes before and after.
2. List every doc and skill that was never opened, every leak or blinding defect found in transcripts or artifacts, and every case where extra text helped or hurt.
3. Delete every doc, rule, or skill within the authorized edit scope that fails the pre-registered prune rule, after confirming no remaining caller or config still loads it. Never rationalize keeping prose that missed the bar, and never delete outside scope or user-owned skills outside the repository without explicit confirmation.
4. Convert every recurring failure mode seen across replicates into a test, type, or lint instead of adding new prose.
