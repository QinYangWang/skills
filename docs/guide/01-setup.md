# Set up tomato

[English](01-setup.md) | [简体中文](../zh-CN/guide/01-setup.md)

In this page you install the skills, pick which models tomato uses, and run your first task. Setup is copying skill folders plus a short conversation.

## Install the skills

tomato ships standard Agent Skills: each skill is a folder with a `SKILL.md` and its own relative references. Install them where your agent host looks for skills:

- Project skills: `.agents/skills/<skill-name>/SKILL.md`
- User-wide skills: `~/.agents/skills/<skill-name>/SKILL.md`
- Or your host's documented skill directory if it differs (many hosts read `.agents/skills/` directly).

Copy the whole skill folders (including `references/`, `scripts/`, and `playbooks/` where present) so sibling links and scripts keep working. Skills resolve sibling skills relative to their own folder, so keeping the flat `<skills-root>/<skill-name>/` layout is the simplest setup. Check that your host's skill catalog lists them, or give the agent the path to a skill's `SKILL.md` to read and follow directly. There is no required plugin marketplace command.

`/name` in the examples below is slash shorthand on hosts that expose skills as slash commands. On any host, natural language naming the skill works: `use the setup-tomato skill`, `use tomato-mode: ...`.

## Pick your models

Run the [`setup-tomato`](../../skills/setup-tomato/SKILL.md) skill (`use the setup-tomato skill`, or `/setup-tomato`).

`setup-tomato` detects the models your host's subagent tool accepts, asks for a reasoning budget, shows you each role (code delegates, judgment, review panels), and asks what you want. Answer the questions using the host's question UI if available, or plain text. It writes plain Markdown configuration at `~/.config/tomato/models.md` (user-wide) or `.tomato/models.md` (project — higher priority when both exist). Commit `.tomato/models.md` if you want a team-wide shared choice, or keep model choices user-local in `~/.config/tomato/models.md`.

Every role defaults to `inherit`: tomato omits `model` and `effort` on subagent calls so subagents run on your session model. No vendor model slugs are hardcoded. You only override what you care about — a non-`inherit` value must be an exact model identifier your host reports as valid for subagents, optionally written `<model-id>@<low|medium|high|xhigh>` to express an effort preference. Effort is passed separately only when the host subagent API supports an effort parameter.

Budget labels express effort preference for configured non-`inherit` models: `large` prefers `xhigh` effort, `medium` prefers `high`, and `small` prefers `medium`. Budget never rewrites a model identifier, and on `inherit` roles everything stays on the session model. A panel role (`arena runners`, `interrogate reviewers`) holds a comma-separated list whose length sets how many subagents run. `inherit-parent` or `auto` on a line are accepted as legacy spellings of `inherit`.

To change a model later, rerun `setup-tomato`, edit the file directly, or delete a role's line to fall back to `inherit`. If the host rejects a configured model id, tomato falls back to `inherit` for that call and reports the fallback once.

## Accept the verification offers, or don't

At the end of setup, `setup-tomato` looks for a way to prove app behavior in your project, either a `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with the [`create-verification-skill`](../../skills/create-verification-skill/SKILL.md) skill.

Say yes and it writes `.agents/skills/verify-<app>/` (or your host's project skill directory), a project-local skill that teaches agents to drive your app the way a user does. It proves the skill works once before handing it over. Say no and setup moves on. You can run `create-verification-skill` yourself any time. [Verify and ship](06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to tomato, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Then setup offers once to generate a formal verification skill with the [`create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md) skill, unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it.

## Keep the cost in check

tomato spends extra tokens on subagents and review panels. That's the price of the rigor. To spend fewer:

- Rerun `setup-tomato` and pick a smaller reasoning budget or cheaper models, or leave roles at `inherit` so subagents share the session model.
- Keep panel lists short. Each entry in a panel list runs one subagent.
- Save `tomato-mode` for work that needs rigor. A small, obvious edit doesn't.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
use the tomato-mode skill: add a --json flag to this command. text output stays byte-identical. verify both.
```

(On hosts with slash skills, `/tomato-mode add a --json flag ...` is the short form.)

Watch the todo list (or the Markdown checklist the agent maintains when it has no todo tool). Its first items are the matched playbook's steps copied in — the Feature playbook for this prompt.

To keep `tomato-mode` active across follow-ups in a long chat, say "keep tomato-mode active for this task" or start each new task with `tomato-mode` again. Skills loaded for one message can fade from context over a long conversation; there is no special sticky-mode keyboard shortcut required. [Guide page 2](02-tomato-mode.md#follow-up-short) covers follow-ups and switching tasks.

Next: [Route work through `tomato-mode`](02-tomato-mode.md).
