### Opening a PR

Invoked at the end of every other playbook.

Work from a git worktree off trunk, and keep unrelated work out of it. Rebase into small, landable commits. Run the bundled **deslop** skill (`../../deslop/SKILL.md`) over the diff before commit — invoke it via the host's skill mechanism if listed or Read `../../deslop/SKILL.md` relative to this file and apply its rules. Then check the **no-comments** skill (`../../no-comments/SKILL.md`) if comments were added or changed.

Title: `type(scope): subject`, naming a real symbol when one carries the change. Body: a one-minute briefing under 40 lines with these `##` headings in order, dropping empty ones: `## Why`, `## What changed`, `## Scope`, `## Tradeoffs` (only rejected alternatives a reviewer would otherwise ask about), `## Blast Radius`, `## Verification`.

Stack follow-ups by base branch. Open PRs ready for review, never as drafts. Use `gh pr create` without `--draft` (writing the body to a file and passing `--body-file` so shell quoting never mangles Markdown), `origin pr create --status open` when Origin's CLI resolves the repository, or the repo's forge CLI/API. Opening a PR does not start a babysit.
