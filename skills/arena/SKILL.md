---
name: arena
description: "Spawn N parallel candidates at the same task, pick a base, graft the strongest parts of the losers into it. Use for /arena, 'arena this', 'throw it in the arena', or when one attempt at a non-trivial artifact would lock in the wrong shape."
---

# Arena

Open a todo list with one entry per phase (Frame, Fan out, Cross-judge, Pick, Graft, Verify) before launching anything, using the host's task-list/todo tool when available or a Markdown checklist otherwise. `/arena` is slash shorthand where the host exposes skills as slash commands; natural-language requests work on every host.

## Model configuration

Read model config from `.tomato/models.md` at the project root if it exists, otherwise from `~/.config/tomato/models.md`. Both are plain Markdown without frontmatter. Lines starting with `#` are comments. Missing file or missing role line uses the role's default below. A value of `inherit` (also treat legacy `inherit-parent` or `auto` as `inherit`) means omit `model` and `effort` on the subagent call so it uses the session model.

For a non-`inherit` entry of the form `<model-id>` or `<model-id>@<low|medium|high|xhigh>`:

- Only pass `model` when the host's subagent delegation API supports model selection AND the value is not `inherit`. Pass `<model-id>` unchanged (the part before `@`).
- Only pass reasoning effort separately when the host's subagent API supports an effort parameter, and then only the entry's explicit `@effort` value. A plain `<model-id>` entry without `@` omits `effort` (budget mapping is written into entries by `setup-tomato`). If the host has no effort parameter, ignore the `@effort` part (never alter the model id string) and say so once.
- Never synthesize model identifiers or append effort tokens to a model id. Validate `<model-id>` against the host's subagent tool schema/config when it lists valid models.
- If the host rejects a configured model id, do not retry that slug. Fall back to `inherit` (omit `model` and `effort`) for that subagent and report the fallback once.

## Phase A: Frame

Every candidate gets the same task prompt, so the prompt is the contract.

1. State the artifact each candidate is producing.
2. Derive the rubric, 3-6 concrete gradeable criteria for what success looks like on *this* task. It is the picker's tool in Phase D. Candidates only see the task and their perspective angle, never the rubric.
3. Pick the runners from the `arena runners` line in the model config. Default: `inherit, inherit, inherit`. It is a comma-separated list, and list length sets fan-out count N. Spawn each runner as a subagent with the host's delegation tool (a general-purpose worker if the host distinguishes types). When every entry is `inherit` (or you cannot select models), still spawn N independent candidates on the session model: give each a distinct design perspective in its brief (for example: simplest deletion-first boundary, domain model/state-machine first, end-to-end leverage/tooling, operability and failure modes) so N independent attempts still happen. Spawn more for multiple design directions, and repeat a model configuration when the work is generation-bound rather than judgment-sensitive.
4. Give each candidate its own isolated writable location on a named base commit/branch: a local git worktree (`git worktree add <path> <base-ref>`) when producing repo changes, otherwise a separate temp output directory such as `${TMPDIR:-/tmp}/arena-<slug>/candidate-<n>/` (or host temp dir on other platforms). Explicitly forbid each candidate from writing to another candidate's directory or the main checkout. See the **separate-before-serializing-shared-state** principle skill (`../principle-separate-before-serializing-shared-state/SKILL.md`).

## Phase B: Fan out

Spawn all N subagents with the host's delegation tool, issuing calls concurrently or in background when the host supports concurrent/background subagents. Otherwise run the candidates sequentially in the listed order (fresh subagent context per candidate where the host supports it) and note reduced parallelism or shared-context effects. If subagent delegation is unavailable entirely, run N sequential passes yourself, one fresh brief at a time in separate output directories, resetting to a clean slate between passes and noting reduced independence.

Each brief contains the task, the absolute path to shared grounding, its own worktree or output path, its distinct perspective angle (when used), and instructions to produce the artifact and a short rationale naming the alternatives it considered and what it rejected, plus the worktree/commit SHA or file paths it left behind. Tell candidates not to touch shared branches.

If a candidate produces no output, proceed with N-1 and note the dropout.

## Phase C: Cross-judge

After all Phase B candidates complete (or dropout is established), choose one cross-judge from the `arena cross-judge pool` line in the model config, in preference order. Default: `inherit`.

Choose the first configured non-`inherit` model id in the pool that differs from the candidates' model ids AND that the host can pass on a subagent call. Compare exact model identifier strings only — do not use vendor-name heuristics. If no such entry exists or `inherit` entries are all you have, spawn one fresh independent judge subagent on the default/session model (`inherit`, omit `model` and `effort`) and state that cross-model diversity was unavailable.

Instruct the judge: "Do not modify files or create commits." Give it the task, the rubric, each candidate's output location labeled neutrally (`candidate-1`, `candidate-2`, ... rather than model names), and ask it to score each candidate on each rubric criterion with evidence from reading the actual artifact, and recommend a base with reasons. After it finishes, run `git status --short` in any repo checkout it could reach and confirm it made no edits; discard or flag its verdict if it modified files. If the judge fails or its model is rejected and fallback also fails, skip the judge and say so in the synthesis note.

## Phase D: Pick a base

Read every candidate end to end yourself before picking. Score each against the rubric criterion by criterion, not on holistic feel, and compare with the cross-judge when Phase C ran one. Agreement on the base confirms the pick. Disagreement means one of you is biased or the rubric was ambiguous. Read both rationales before deciding.

Pick the base a future maintainer can extend most easily without breaking invariants. When two feel tied, prefer the cleaner boundary or smaller API, per the **laziness-protocol** principle skill (`../principle-laziness-protocol/SKILL.md`).

## Phase E: Graft

Walk each losing candidate once more for what is worth porting into the base, usually one or two things per candidate, not most of it. Fold each graft in by hand into the winning location (a dedicated integration worktree or directly in the target checkout as appropriate), per the **redesign-from-first-principles** principle skill (`../principle-redesign-from-first-principles/SKILL.md`), so the result stays coherent under one mental model. Don't paste mechanically.

If the candidates converge on one shape, that is strong agreement. Note it and ship the consensus shape. No graft is needed. If they wildly diverge, Phase A was under-specified. Reframe and re-run rather than averaging the divergence.

## Phase F: Verify

Verify the synthesized artifact against the real target, per the **prove-it-works** principle skill (`../principle-prove-it-works/SKILL.md`). If verification finds a problem the arena missed, either Phase A was wrong (re-frame and re-run) or a candidate caught it and you missed the graft (go back to Phase E). Don't paper over it.

After results are integrated and verified, clean up temporary arena worktrees safely with `git worktree remove <path>` once any commits worth keeping are on a branch or merged, and remove temporary output dirs when the user no longer needs them for audit.

## Outputs

One synthesized artifact in the target location, with a short synthesis note alongside naming the base and why, the cross-judge's verdict (or that Phase C skipped the judge and whether cross-model diversity was available), each graft with its source candidate, what was rejected and why, any convergence or dropouts, model configuration used plus any `inherit` fallbacks, and the verification result.
