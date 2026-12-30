# Make it yours

[English](09-make-it-yours.md) | [简体中文](../zh-CN/guide/09-make-it-yours.md)

`tomato-mode` is one person's style. The playbooks, routing, and model roles underneath it work just as well with yours. This page covers generating a personal mode skill, capturing lessons from a session, fixing the repo so agents stop repeating mistakes, pruning agent-facing prose, authoring a focused skill, and testing a skill change before you trust it.

Start smaller than you think. You don't need many skills on day one. Prompt plainly, watch where agents fail, and add a skill or a check when the same failure shows up twice.

Invoke skills below by name in natural language (for example `use the automate-me skill`) or `/name` slash shorthand on hosts that expose skills as slash commands.

## Generate your own mode with `automate-me`

```text
use the automate-me skill
```

[`automate-me`](../../skills/automate-me/SKILL.md) starts from your working style and evidence. When session history is available to the host or supplied as exports, it mines recent sessions in the active workspace (plus the shared record of commits, PRs, and review comments) for repeated preferences in replies, delegation, verification, code, prose, and process. When transcripts aren't available, it says so and relies on the shared record and your answers. It then asks which patterns are really you, drafts `.agents/skills/<your-handle>-mode/SKILL.md` (or `~/.agents/skills/<your-handle>-mode/` for a personal skill) through the bundled [`create-skill`](../../skills/create-skill/SKILL.md) skill, runs the draft through the [`unslop`](../../skills/unslop/SKILL.md) skill, validates frontmatter and relative links, and opens a PR from a worktree so you review it like any other change.

Run it again whenever your habits drift:

```text
use the automate-me skill: update my mode skill with everything since its last edit
```

Update mode mines only the evidence since the skill last changed. It keeps rules you haven't contradicted, revises the ones with new evidence, and adds sections only for new patterns.

## Capture a session's lessons with `reflect`

Right after a task that taught you something, run:

```text
use the reflect skill: that took way too long. capture what we learned so the next run doesn't repeat it.
```

[`reflect`](../../skills/reflect/SKILL.md) reviews the conversation (and transcript file when one is available), keeps only lessons that would change a future agent's work, and sorts the proposals into `Accepted`, `Rejected`, and `Backlog`. It waits for your approval before any skill changes. Approve a proposal only if it would change a future decision. One weird session is an anecdote, not a rule. Skills edited in a plugin cache or read-only install location are first copied to `.agents/skills/` or `~/.agents/skills/` and edited there.

## Fix the environment with `/correct`

When you correct agents for the same mistake again and again, the fix belongs in the repo, not in your next prompt. Rank the options by how well they hold:

1. Make the mistake impossible with architecture or a better data structure.
2. Block it with types, or with a lint or CI check whose error names the fix.
3. Catch it with a test.
4. Write it down in `AGENTS.md`. Nothing fails when an agent skips a rule, so this comes last.

Human review isn't on the list. A reviewer who must catch the same mistake on every PR is the problem this fixes. The [`correct`](../../skills/correct/SKILL.md) skill does the work:

```text
use the correct skill: agents keep calling the database client directly instead of going through the repository layer
```

It reads recent commits, reverts, review comments, and comments that explain workarounds, then groups the mistakes into classes. A class counts once it has happened twice. It fixes the most frequent classes one commit each, at the highest level that works, and proves each new check fails on a real past mistake. It also keeps a table in `AGENTS.md` that pairs each rule with what enforces it, so a rule that nothing enforces shows up as a repeat. The reply lists each class with its evidence, the level chosen, and why a higher level didn't work.

Run it with no argument and it finds the classes from history on its own. `reflect` and `correct` split the work. `reflect` improves skills from one session. `correct` changes the repo so a mistake class can't come back. Pair it with `architect` when the fix is a new boundary. [Run many projects in parallel](07-overnight.md#run-many-projects-in-parallel) has a prompt that does both across a whole repo.

## Prune agent-facing prose with `no-prose`

```text
use the no-prose skill
```

The [`no-prose`](../../skills/no-prose/SKILL.md) skill audits unstructured agent-facing markdown in scope (`AGENTS.md`, other agent instruction docs, `.agents/skills/**`, and architecture docs), encodes mechanically enforceable claims as code, types, lints, or tests, and deletes claims that code or existing checks already enforce. If prose survives, it runs a 3-arm blinded ablation following the [Eval playbook](../../skills/tomato-mode/playbooks/eval.md) and deletes any text that misses the pre-registered prune bar.

`correct` and `no-prose` split the work. `correct` starts from recurring agent mistakes and encodes fixes. `no-prose` audits existing docs, rules, and skills top-down and deletes prose that fails blinded ablation.

## Author a focused skill

When you already know the workflow you want to capture, either invoke the [`create-skill`](../../skills/create-skill/SKILL.md) skill directly or ask `tomato-mode` for the authoring workflow:

```text
use the create-skill skill: write a skill for verifying database migrations in this repo
```

The `create-skill` skill writes portable `SKILL.md` frontmatter (`name` matching the folder, `description` as a safe YAML scalar) and progressive-disclosure files under `references/`, `scripts/`, and `assets/`. It checks the result with its bundled validator:

```sh
node /path/to/skills/create-skill/scripts/validate-skill.mjs .agents/skills/<skill-name>
```

Asking `tomato-mode` to write a skill matches the [Authoring or modifying a skill playbook](../../skills/tomato-mode/playbooks/authoring-a-skill.md), which uses `create-skill` and ships the result through the Opening a PR playbook. Agent-facing prose has a higher bar than human prose, because an unhelpful sentence becomes an instruction some future agent follows.

Two special cases have their own generators. A skill that must drive your app and prove behavior is a verification skill, so use the [`create-verification-skill`](../../skills/create-verification-skill/SKILL.md) and [`maintain-verification-skill`](../../skills/maintain-verification-skill/SKILL.md) skills instead. A skill that checks a property of your code with a model checker, a proof, or another verifier is a formal verification skill, so use the [`create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md) and [`maintain-formal-verification-skill`](../../skills/maintain-formal-verification-skill/SKILL.md) skills. [Verify and ship](06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers both kinds.

## Write docs to a standard with `technical-writing`

Skills aren't the only prose you ship. For docs, RFCs, readmes, PR descriptions, and commit messages:

```text
use the technical-writing skill: review the readme changes
```

The [`technical-writing`](../../skills/technical-writing/SKILL.md) skill applies a layered standard. Its goal is prose that a tired engineer understands on the first read. It picks the document's mode first (tutorial, how-to, reference, or explanation), then works sentence by sentence: who does what, one thought per sentence, nothing readable two ways. Use it to review what you or an agent just wrote, or name it up front when you ask for a doc.

## Test a skill change blind

A skill edit affects every future session, so test it like the experiment it is. The same goes for adopting someone else's skill. Check that it makes the agent better on your work before you keep it.

```text
use the tomato-mode skill: run the eval playbook on this skill change. same task for both variants, candidates stay blind.
```

When a skill keeps missing and you know what it should do, change and test it in one task:

```text
tomato-mode: update the review skill so it flags missing migrations, and eval the change.
```

Asking for the eval up front keeps the edit honest. A fix written from one bad session tends to overfit that session, and over many edits the skill drifts. The eval catches the drift before it ships.

The [Eval playbook](../../skills/tomato-mode/playbooks/eval.md) is built around one failure mode, the observer effect. An agent that knows it's being evaluated behaves differently. So candidate agents get an organic-looking task in sanitized directories, never the words "eval" or "candidate", and never each other's existence. One judge scores all outputs under neutral labels, and chain-following gets graded from which files each candidate actually read, not from what it claims.

Read every output yourself before accepting the verdict. If you disagree with the judge, suspect the rubric before you suspect your judgment.


**Pitfall:** don't edit a skill mid-task because it's misbehaving. Fix it in its own PR and keep the task moving. A skill edit that ships tangled into feature work is invisible to review and impossible to evaluate.

Next: [Recipes and pitfalls](10-recipes-and-pitfalls.md).
