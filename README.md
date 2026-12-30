# Agent Skills

[English](README.md) | [简体中文](README.zh-CN.md)

A collection of 64 portable Agent Skills for real repositories, adapted from or
built around the [upstream collection](https://github.com/cursor/plugins/tree/main/pstack) and
rewritten so none of them requires Cursor tools, paths, models, plugins, cloud
agents, or hosted automations. Product-specific integrations (such as Grok bot UIs
and Slack channel automation packs) are excluded.

## Install

```bash
npx skills add QinYangWang/skills -g
```

To list available skills first, or install from a local checkout:

```bash
npx skills add QinYangWang/skills --list
npx skills add ./ -g
```

`npx skills` places skills in `.agents/skills/` (or `~/.agents/skills/` with `-g`),
or another skills directory you choose. You can also copy any `skills/<name>/`
folder directly into your host's skills directory.

## Quick start

Ask your agent in plain language, or use `/skill-name` if your host exposes skills
as slash commands:

- **Do rigorous engineering work:** `tomato-mode` — reads the task, picks one of
  22 playbooks (`bug fix`, `feature`, `refactoring`, `perf`, `hillclimb`, `shipping`,
  `autonomous run`, etc.), routes to sibling skills, and verifies with evidence.
- **Pick a skill or learn the workflow:** ask in plain language which skill fits,
  or read the [guide](./docs/guide/README.md),
  [prompting notes](./docs/prompting.md), and [recipes](./docs/recipes.md).
- **Configure models per role (optional):** `setup-tomato` — writes plain Markdown
  model preferences to `.tomato/models.md` (project) or
  `~/.config/tomato/models.md` (user). Without this file every role defaults to
  `inherit` (the current session model).

## How portability works

- **Skills call skills by file or name:** use the host's skill loader when it lists
  the skill, otherwise read `../<name>/SKILL.md` relative to the calling skill.
- **Subagents are capabilities, not custom types:** delegation uses the host's
  general-purpose subagent tool, with sequential in-context fallback when the host
  has no subagents. Parallel writers use local `git worktree` isolation instead of
  cloud VMs. `tomato-mode` delegates read
  [`worker.md`](./skills/tomato-mode/worker.md) first.
- **Models are optional overrides:** config values are `inherit` or exact model
  identifiers reported by the host (optionally with `@effort` when the host accepts
  an effort parameter). Model strings are never rewritten with vendor slug rules.
- **Files and rules use open locations:** project skills in `.agents/skills/`,
  user skills in `~/.agents/skills/`, durable repo instructions in `AGENTS.md`, and
  enforceable rules in code, types, linters, tests, and CI.
- **Session history degrades gracefully:** uses current context, host history
  tools, or user-supplied transcripts first, then git/PR/issue/CI records. It never
  assumes a vendor's transcript directory.
- **PR automation uses your forge:** GitHub work uses `gh` (or a configured forge
  API). Automated review comments are handled as generic review-bot threads; no
  Bugbot or Cursor cloud agent is required.
- **Long or scheduled work uses bounded loops:** the `loop` skill runs against a
  falsifiable stop predicate with a deadline, using host wake mechanisms, bounded
  forge watchers, or shell polling rather than a vendor automation service.

## Skills

### Orchestration and skill authoring

| Skill | Purpose |
| --- | --- |
| [tomato-mode](./skills/tomato-mode/SKILL.md) | Default rigorous workflow entry point with 22 playbooks and a 24-principle index. |
| [setup-tomato](./skills/setup-tomato/SKILL.md) | Choose model identifiers and reasoning budgets per role, or keep `inherit`. |
| [figure-it-out](./skills/figure-it-out/SKILL.md) | Design a rigorous, auditable custom playbook when no bundled one fits. |
| [create-skill](./skills/create-skill/SKILL.md) | Author and validate portable `SKILL.md` skills with progressive disclosure. |
| [loop](./skills/loop/SKILL.md) | Repeat against a falsifiable stop predicate using host wake, bounded watchers, or polling. |
| [automate-me](./skills/automate-me/SKILL.md) | Mine your working style and draft or update a personal `<handle>-mode` skill. |

### Understanding, context, and communication

| Skill | Purpose |
| --- | --- |
| [how](./skills/how/SKILL.md) | Walk through how a subsystem works with code-grounded explanations. |
| [why](./skills/why/SKILL.md) | Explain why code was built a certain way from commits, PR discussions, and records. |
| [teach](./skills/teach/SKILL.md) | Build understanding of a change or subsystem with one connected explanation and diagrams. |
| [recall](./skills/recall/SKILL.md) | Reconstruct current working context on a topic into a tight state capsule. |
| [ketchup](./skills/ketchup/SKILL.md) | Catch the user up on what changed in the conversation and what decisions wait on them. |
| [ketchup-video](./skills/ketchup-video/SKILL.md) | Render the ketchup catch-up as a short subtitled slide video. |
| [in-your-own-words](./skills/in-your-own-words/SKILL.md) | Play back the goal and problem before starting work. |
| [sharpen](./skills/sharpen/SKILL.md) | Deepen a rough prompt before executing it, separating experiments from preferences. |
| [reframe](./skills/reframe/SKILL.md) | Turn a vague idea into precise domain terms and a clearer problem statement. |
| [bro](./skills/bro/SKILL.md) | Restate the last message in plain, jargon-free language. |
| [reflect](./skills/reflect/SKILL.md) | Capture lessons from a long task into durable skill edits. |
| [correct](./skills/correct/SKILL.md) | Turn repeated agent mistakes into higher-level structural fixes and rules. |
| [show-me-your-work](./skills/show-me-your-work/SKILL.md) | Keep a reviewable TSV decision trail during long or unattended runs. |

### Design and parallel execution

| Skill | Purpose |
| --- | --- |
| [architect](./skills/architect/SKILL.md) | Settle data shapes, types, and module boundaries before crossing function boundaries. |
| [arena](./skills/arena/SKILL.md) | Generate N parallel candidates, cross-judge, pick a base, graft strengths, and verify. |
| [swarm](./skills/swarm/SKILL.md) | Fan out workers over slices or races and aggregate one evidence-backed report. |
| [interrogate](./skills/interrogate/SKILL.md) | Adversarial review where only findings reproduced by a run survive. |

### Verification, testing, and runtime control

| Skill | Purpose |
| --- | --- |
| [verify-this](./skills/verify-this/SKILL.md) | Prove a falsifiable claim with baseline and treatment artifacts, returning a clear verdict. |
| [tdd](./skills/tdd/SKILL.md) | Write the failing behavior test first when a cheap local test path exists, then fix. |
| [blast-radius](./skills/blast-radius/SKILL.md) | Find what a small-looking change could break and prove the key safety fact by running code. |
| [benchmark-checklist](./skills/benchmark-checklist/SKILL.md) | Vet a measured speedup or regression before reporting or acting on it. |
| [create-verification-skill](./skills/create-verification-skill/SKILL.md) | Generate a project-local skill with a feature map that drives and proves app behavior. |
| [maintain-verification-skill](./skills/maintain-verification-skill/SKILL.md) | Keep a project verification skill's feature map aligned with the app. |
| [create-formal-verification-skill](./skills/create-formal-verification-skill/SKILL.md) | Verify a hard property with the right formal tool and generate a recheck skill. |
| [maintain-formal-verification-skill](./skills/maintain-formal-verification-skill/SKILL.md) | Update and rerun formal verification after covered code changes. |
| [statechart](./skills/statechart/SKILL.md) | Check TLA+ models or Lean 4 proofs and render state charts marking failures or gaps. |
| [control-cli](./skills/control-cli/SKILL.md) | Build a local PTY/tmux harness to drive, inspect, and profile interactive CLIs and TUIs. |
| [control-ui](./skills/control-ui/SKILL.md) | Build a local browser/CDP harness for UI verification, screenshots, and profiles. |

### Code quality and prose

| Skill | Purpose |
| --- | --- |
| [deslop](./skills/deslop/SKILL.md) | Remove AI-generated code slop from a branch diff while preserving behavior. |
| [no-comments](./skills/no-comments/SKILL.md) | Strip unnecessary comments via an independent reviewer and encode real constraints. |
| [no-prose](./skills/no-prose/SKILL.md) | Cut agent-facing markdown bloat by replacing enforceable prose with structure and checks. |
| [unslop](./skills/unslop/SKILL.md) | Remove AI writing tells and tighten prose. |
| [technical-writing](./skills/technical-writing/SKILL.md) | Layered documentation standard for docs, RFCs, READMEs, PR bodies, and commits. |
| [typescript-best-practices](./skills/typescript-best-practices/SKILL.md) | Ground type-system discipline in concrete TypeScript syntax and patterns. |

### Principles (24)

Read a principle's leaf skill when applying it; `tomato-mode` indexes them inline.

- **Core:** [laziness-protocol](./skills/principle-laziness-protocol/SKILL.md), [foundational-thinking](./skills/principle-foundational-thinking/SKILL.md), [redesign-from-first-principles](./skills/principle-redesign-from-first-principles/SKILL.md), [attack-the-premise](./skills/principle-attack-the-premise/SKILL.md), [subtract-before-you-add](./skills/principle-subtract-before-you-add/SKILL.md), [minimize-reader-load](./skills/principle-minimize-reader-load/SKILL.md), [outcome-oriented-execution](./skills/principle-outcome-oriented-execution/SKILL.md), [experience-first](./skills/principle-experience-first/SKILL.md), [exhaust-the-design-space](./skills/principle-exhaust-the-design-space/SKILL.md), [build-the-lever](./skills/principle-build-the-lever/SKILL.md)
- **Architecture:** [model-the-domain](./skills/principle-model-the-domain/SKILL.md), [boundary-discipline](./skills/principle-boundary-discipline/SKILL.md), [type-system-discipline](./skills/principle-type-system-discipline/SKILL.md), [make-operations-idempotent](./skills/principle-make-operations-idempotent/SKILL.md), [migrate-callers-then-delete-legacy-apis](./skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md), [separate-before-serializing-shared-state](./skills/principle-separate-before-serializing-shared-state/SKILL.md)
- **Verification:** [prove-it-works](./skills/principle-prove-it-works/SKILL.md), [fix-root-causes](./skills/principle-fix-root-causes/SKILL.md), [sequence-verifiable-units](./skills/principle-sequence-verifiable-units/SKILL.md), [test-behavior-not-implementation](./skills/principle-test-behavior-not-implementation/SKILL.md), [explain-the-number](./skills/principle-explain-the-number/SKILL.md)
- **Delegation:** [guard-the-context-window](./skills/principle-guard-the-context-window/SKILL.md), [never-block-on-the-human](./skills/principle-never-block-on-the-human/SKILL.md)
- **Meta:** [encode-lessons-in-structure](./skills/principle-encode-lessons-in-structure/SKILL.md)

## Testing and validation

Requires Node 22+ (Node 24 recommended):

```bash
npm test
```

This runs frontmatter, portability, and relative-link checks across every skill.
`tomato-mode`'s PR watcher suite can also be run
with Bun from its script folder, and `statechart` has cross-platform unit tests
runnable with Node:

```bash
cd skills/tomato-mode/scripts && bun install --frozen-lockfile && bun run typecheck && bun test watch-pr
cd skills/statechart/scripts && npm install --no-package-lock && node --disable-warning=ExperimentalWarning --test --test-timeout=15000 test/chart.test.ts test/messages.test.ts test/tlc-out.test.ts test/plain-tlc.test.ts
```

`statechart`'s full upstream suite (`npm test` in that folder) expects a POSIX
environment plus Java/TLC and Lean/Pele tooling. On native Windows use
`node --disable-warning=ExperimentalWarning scripts/statechart.ts` to invoke the
CLI instead of the POSIX `sh` launcher. `.gitattributes` pins LF line endings so
shell launchers and recorded TLC fixtures survive Windows checkouts.

## License

MIT. See [LICENSE](./LICENSE). Adapted skills retain their upstream MIT notices in
[THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
