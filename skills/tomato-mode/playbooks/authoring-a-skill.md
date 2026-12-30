### Authoring or modifying a skill

**You own the skill's voice.**

1. Use the **create-skill** skill (`../../create-skill/SKILL.md`): invoke it through the host's skill-loading mechanism if listed, otherwise Read `../../create-skill/SKILL.md` relative to this file (or `<absolute-path-to-tomato-mode>/../create-skill/SKILL.md`) and follow it. Write the skill to the project's `.agents/skills/<name>/SKILL.md` (or the host's documented project skill directory when different), or to the user's `~/.agents/skills/<name>/SKILL.md` for a cross-project user skill. When installing a skill the host discovers somewhere else, still use that host's documented skill directory.
2. Validate the skill: frontmatter has `name` and `description` (quoted or block-scalar for YAML safety), directory name equals `name` and matches `^[a-z0-9]+(?:-[a-z0-9]+)*$` (max 64 chars), referenced files exist, and every relative Markdown link resolves on disk from the file containing it. Do not add host-only frontmatter fields or hardcode host-specific tool schemas, paths, or model slugs.
3. Test cases if structural. Skip if subjective.
4. Run [Opening a PR](opening-a-pr.md).

When in doubt, delete. Keep only prose that changes a decision. Tell it to do the thing and skip the reason. Explain only when the rule is confusing without one. Match tone to scope. Point at structural sources (types, READMEs, config) per the **encode-lessons-in-structure** principle skill. Delegate to other skills by relative path or name. Don't restate. A workflow you keep hitting but isn't captured → propose a new skill.

**Reply:** summary of the skill, key design decisions, validation notes.
