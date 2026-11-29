# Agent Skills

Four skills for agents that do real work in real repositories. Each fires at one
moment, and none of them knows more than it needs.

| Skill | Moment | Writes |
| --- | --- | --- |
| **[repo-governance](./skills/repo-governance/SKILL.md)** | A repository has no agent docs, or stale ones | `AGENTS.md`, `docs/CONTRIBUTING.md`, and empty shells for ADRs, review checks and postmortems |
| **[review](./skills/review/SKILL.md)** | Before a merge, and once a week or per release | Nothing — it reports, with evidence |
| **[adr](./skills/adr/SKILL.md)** | The user asks to record a decision, and it is one | A one-page ADR (MADR shape, Y-statement summary), its review check, and `scripts/adr` to create one and find the code it governs |
| **[postmortem](./skills/postmortem/SKILL.md)** | Something was fixed twice, reverted, or hot-fixed | One entry, plus the check that now catches it |

## Install

```bash
npx skills add QinYangWang/skills -g
```

Choose the skills you want. To list first:

```bash
npx skills add QinYangWang/skills --list
```

While developing locally, use `npx skills add ./ -g`.

### Pi

```bash
pi install git:github.com/QinYangWang/skills
```

The package ships the four skills plus four slash commands, so none of them has
to be recognised from a phrase:

| Command | What it does |
| --- | --- |
| `/repo-governance` | write this repository's agent docs and empty ADR / review / postmortem shells |
| `/review` | code review against ADRs and recorded checks, or a period review of a range |
| `/adr` | record a decision as an ADR — explicit by design |
| `/postmortem` | turn a repeat mistake into the check that catches it |

`pi` reads `skills/` from `package.json` (`pi.skills`); the extension in `pi/`
only adds the commands. Without Pi, nothing changes for the other agents.

## How they fit

```
repo-governance  bootstraps: index, contributing, three empty shells
        │
        ├── adr          a settled choice  ──▶ docs/adr/NNNN.md ──▶ one review check
        ├── postmortem   a repeat mistake  ──▶ one entry        ──▶ one review check
        └── review       reads ADRs + checks + lint, and the commit range
```

A rule enters the repository once: as a decision, or as the lesson of a mistake.
Either way it becomes a check the review runs — a rule only prose can enforce is
a rule nobody runs.

Two conventions make the links findable without a tool:

- each ADR declares the files it governs in `Applies to`, and each module page
  names the ADRs that govern it, so an agent meets the decision before editing;
- every postmortem names the review row it produced, so a check always has a
  past incident behind it.

## Design rules

- **Index, not manual.** `AGENTS.md` points; module facts live in module docs.
  Two hops to the file you change.
- **Evidence or nothing.** A review finding is a command and its output. A
  postmortem is a commit or an issue. A decision is an owner and a date.
- **No numbers.** No budgets, no hit rates, no saved percentages. Counts of what
  happened are fine; estimates are not.
- **Docs last.** Try architecture, then types, then lint, then a test; write prose
  for what code cannot show.
- **Idempotent.** A stamp, not a diff.
- **Portable.** Markdown only, no runtime dependency.

## Repository layout

```
skills/
├── repo-governance/
│   ├── SKILL.md
│   └── templates/
│       ├── AGENTS.md
│       └── CONTRIBUTING.md
├── review/
│   └── SKILL.md
├── adr/
│   ├── SKILL.md
│   ├── scripts/
│   │   └── adr.mjs
│   └── templates/
│       ├── README.md
│       ├── ADR.md
│       ├── ADR-0001-example-session-table.md
│       └── ADR-0002-example-signed-cookies.md
└── postmortem/
    └── SKILL.md
```

## License

MIT. See [LICENSE](./LICENSE).
