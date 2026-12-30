---
name: swarm
description: "Fan out N parallel workers, drain them, and return one report. Use for /swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration."
---

# Swarm

## Start

Open a todo list with one entry per phase before launching anything (host todo/task-list tool when available, else a Markdown checklist):

1. Frame
2. Fan out
3. Aggregate
4. Report

`/swarm` is slash shorthand where the host exposes skills as slash commands; natural-language requests work on every host.

## Model configuration

Read `swarm workers` from `.tomato/models.md` at the project root if present, otherwise from `~/.config/tomato/models.md`. Plain Markdown without frontmatter; `#` lines are comments. Default when file or line is missing: `inherit`. A value of `inherit` (also treat legacy `inherit-parent` or `auto` as `inherit`) means omit `model` and `effort` on subagent calls so workers run on the session model.

For a non-`inherit` value `<model-id>` or `<model-id>@<low|medium|high|xhigh>`: pass `model` (`<model-id>` before `@`, unchanged) only when the host's subagent tool supports model selection. Only pass effort separately when the host supports an effort parameter, and then only an explicit `@effort` value (plain `<model-id>` without `@` omits `effort`; budget mapping is written by `setup-tomato`); otherwise ignore `@effort` and say so once (never alter the model id string). Never synthesize model slugs or append effort tokens to a model id. If the host rejects a configured model id, do not retry that slug: fall back to `inherit` (omit `model` and `effort`) and report the fallback once.

## Phase A: Frame

1. State the done predicate and the artifact or report the swarm must return.
2. Choose the shape. Partition into slices, race N workers on identical briefs, or mix both. For a race or mixed shape, declare `first pass`, `rank all`, or `best-of` before spawning. N is the number of slices or race arms declared here.
3. Pick the worker model from `swarm workers` per the model configuration rules above. For a model race or comparison, name each arm's model explicitly in the frame (`<model-id>` values valid on the host's subagent schema/config, or `inherit`) and use that per-arm value instead of the single `swarm workers` value. Set reasoning effort only through the host's supported effort parameter.
4. Give each worker its own isolated writable location: a local git worktree on a named base commit/branch (`git worktree add <path> <base-ref>`) for parallel repo writes, or a separate temp output directory for non-git artifacts or read-only checks that write scratch files. When workers verify or measure commits, each brief names the exact SHAs. A measurement brief also names the method (sample count, what one sample is, order). The worker records both in its result.

## Phase B: Fan out

Spawn all N workers with the host's subagent delegation tool (a general-purpose worker if the host distinguishes types), applying the step 3 model per arm. Issue independent spawns concurrently or in background when the host supports concurrent/background subagents; otherwise run them sequentially and note reduced parallelism. All workers run locally in your environment's worktrees and directories — never depend on hosted or cloud machines. If subagent delegation is unavailable on the host, run the workers sequentially yourself, one brief at a time in its isolated worktree or directory, without skipping verification.

Start each worker from its brief's base ref: create its git worktree at the named branch or exact commit SHA (for a detached SHA use `git worktree add --detach <path> <sha>`). Never pass a branch override into a shared main checkout.

Every brief stands alone. Include the goal, scope, exact slice or race arm, base commit SHA / branch, assigned worktree or output path (and a ban on writing outside it or to shared branches), how to verify, and what to report. Reports use `PASS`, `ISSUES`, or `BLOCKED` with evidence (commands run and their relevant output). A worker that can prove a defect reports `ISSUES` and lists every issue it can prove, not only the first. Remind workers that never modify the main checkout or push/force-push shared branches unless the brief explicitly asks for a branch push.

If a worker drops out, proceed with N-1 and note it.

## Phase C: Aggregate

Read the terminal results. Drop a result that does not record the SHAs and method its brief names, and respawn that worker once with a fresh subagent on a clean isolated worktree at the same brief. After a second miss, record a gap. A gap does not count as a pass. For coverage, every required slice needs a result. For a race, apply the selection rule declared up front (`first pass`, `rank all`, or `best-of`). Do not paste raw worker dumps.

After results are integrated, clean up temporary worker worktrees safely (`git worktree remove <path>` once any needed commits are preserved on a branch or integrated; never force-remove a worktree holding unintegrated commits without recording its SHA and reporting it).

## Phase D: Report

Return one consolidated in-chat report with a result table (slice or arm, verdict `PASS`/`ISSUES`/`BLOCKED`, commit SHA(s) verified or produced, method summary where relevant), issue one-liners, gaps or dropouts (and why gaps do not count as passes), the race rule when used, and the model configuration used including any `inherit` fallbacks.
