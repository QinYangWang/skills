---
name: figure-it-out
description: "Design an auditable playbook when no narrower one fits: a large migration, an ambitious multi-part change, or work a human reviews after stepping away. Scales rigor to the task, runs a hypothesis loop, and logs decisions. Use when asked to 'figure it out' or design a custom workflow for novel work."
---

# Figure it out

When the task matches no playbook, design one. The deliverable before any code is the workflow itself: a sequence of phases that scales rigor to the task, runs the scientific method, and leaves a decision trail a human can audit after stepping away.

## Start

Open a todo list with the host's task-list tool when available, otherwise a concise Markdown checklist in your reply or a temporary scratch file. Make its first item reading the Principles list of the **tomato-mode** skill ([../tomato-mode/SKILL.md](../tomato-mode/SKILL.md)) and the principle skills linked below, then add the phases below as todos and update it at phase boundaries.

## Phase A: Frame

Ground first, then commit. Don't start the run until you can state:

- The definition of done as a falsifiable predicate (the **prove-it-works** principle skill, [../principle-prove-it-works/SKILL.md](../principle-prove-it-works/SKILL.md)).
- Scope, quantified: rough units and effort, plus the blockers grounding surfaced.
- The rigor level, biased high. One-way doors and high blast radius get more. Reversible low-stakes steps get less. Rigor is gates and artifacts, not "try harder".

Present the framing and tradeoffs before committing to a long run. Reversible work proceeds (the **never-block-on-the-human** principle skill, [../principle-never-block-on-the-human/SKILL.md](../principle-never-block-on-the-human/SKILL.md)), but a multi-hour run earns one checkpoint.

## Phase B: Design the workflow

Decompose into atomic, independently-landable units. Sequence riskiest-unknown-first. Scaffold and verification come before features (the **foundational-thinking** principle skill, [../principle-foundational-thinking/SKILL.md](../principle-foundational-thinking/SKILL.md)).

- Build the verification harness before the work, with the baseline captured from the pre-change state, so the check reads as "old value vs new value".
- For one-way-door design decisions, run the **architect** skill ([../architect/SKILL.md](../architect/SKILL.md)), which routes large or contested designs to **arena** ([../arena/SKILL.md](../arena/SKILL.md)). Skip it for mechanical work whose shape is already concrete. A second arena over a settled design is over-engineering (the **laziness-protocol** principle skill, [../principle-laziness-protocol/SKILL.md](../principle-laziness-protocol/SKILL.md)).
- Decide what fans out. Parallelize only across seams, give each writable worker its own git worktree on a named base commit or branch, and clean up temporary worktrees safely after integrating results (the **separate-before-serializing-shared-state** principle skill, [../principle-separate-before-serializing-shared-state/SKILL.md](../principle-separate-before-serializing-shared-state/SKILL.md)). Don't over-fan. Spawn workers with the host's delegation tool, or run units sequentially in the current context when subagents are unavailable. Pass `model` or `effort` to a subagent only when the host API supports them and `.tomato/models.md` (higher priority) or `~/.config/tomato/models.md` configures a non-`inherit` value; otherwise omit both so the subagent inherits the session model, and never retry a model id the host rejects.
- Write the designed phase list down. That list is what the human reviews.

Then execute the design. Add its steps to the todo list as concrete items between the Phase C and Phase D entries. Run each under the Phase C loop discipline, and weave the Phase D log through them, a row as each step lands, rather than saving the whole trail for the end.

## Phase C: Run the loop

Each unit is an experiment. State the hypothesis, make the smallest change, measure against the predicate on the real artifact, keep it if it advanced, revert it if it didn't. Apply the **sequence-verifiable-units** principle skill ([../principle-sequence-verifiable-units/SKILL.md](../principle-sequence-verifiable-units/SKILL.md)), verifying each unit before starting the next instead of batching checks at the end.

- Verify by inspecting the artifact, never a self-report. When something passes too easily, suspect the observation method before the system.
- Pair delegated work with a judge. If a worker games the gate, reset and harden the contract. If the gate itself is wrong, fix the gate in its own change rather than routing around it.
- A verdict is VERIFIED, NOT VERIFIED, or INCONCLUSIVE. Inconclusive is not a pass. Don't hide a negative.

## Phase D: Keep the audit trail

Log the run via the **show-me-your-work** skill ([../show-me-your-work/SKILL.md](../show-me-your-work/SKILL.md)). figure-it-out's work is usually ambitious enough to commit the trail so the reviewer can read it in the PR. The trail plus the diff is what lets the human come back and trust the work.

## Phase E: Verify and hand back

Check the whole against the Phase A predicate on the real product, not just the harness. Encode any recurring correction as a gate, a lint rule, a check, or a script (the **encode-lessons-in-structure** principle skill, [../principle-encode-lessons-in-structure/SKILL.md](../principle-encode-lessons-in-structure/SKILL.md)). If the playbook you designed is reusable beyond this run, offer to package it as a skill using the **create-skill** skill (`../create-skill/SKILL.md` relative to this skill's folder, loaded through the host's skill mechanism or read directly).

**Reply:** the playbook you designed, the rigor level and why, the decision-trail path, what's verified against the predicate, and what's still open.
