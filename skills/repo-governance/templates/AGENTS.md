<!-- FILL: replace every <…>, delete this block. Keep this to one screen: it is the
only file an agent reads before starting. Facts about a module live in that
module's own docs, not here. -->
# <PROJECT> — start here
<!-- repo-governance: v3 -->

<One sentence: what this is and who uses it.> Agents write, review and release
here; the owner guards the decisions below.

## Align before you work

Open with three lines: what the user gets, the smallest change that delivers it,
and what will show it worked.

- Anything a run can answer, answer by running it; only product and preference
  calls go to the user.
- Name the choices that are the user's, each with your default beside it.
- Reversible, inside one module: restate, then go.
- Irreversible, public, cross-module, spending or new surface: restate and wait.

## The smallest complete change

Take the first option that works: does it need to exist → is it already here →
does the platform give it → is it an installed dependency → one line → the
minimum. Never cut validation at trust boundaries, error handling that prevents
data loss, security or accessibility. New non-trivial logic leaves one small
test; trivial changes need none. A known limit gets
`shortcut: <the limit>, <when to upgrade>`. End a report with what you skipped
and the risk.

## Modules

Each module owns its docs and index; this table only points at them. Two hops:
this row, the module's docs, the file. The `ADRs` column is the decisions that
module answers to — `—` when none does, never blank.

| Module | What it owns | Docs | ADRs |
| --- | --- | --- | --- |
| `<module>` | <one line> | `<module>/README.md` or `docs/modules/<module>.md` | `ADR-0002`, `ADR-0005` |
| `<module>` | <one line> | `—` | `—` |

## Commands

| What | Command |
| --- | --- |
| Install | `<command>` |
| Test | `<command>` |
| Build | `<command>` |
| Lint | `<command or none>` |

## Documents and skills

| When | Read or run |
| --- | --- |
| Starting a change | [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md) — branch, commit, PR |
| Before editing a module | its `ADRs` above, then those files — a decision that names no file still binds behaviour |
| Before merging | `review` skill — checks the diff against ADRs, checks and lint |
| A choice looks settled, or is being re-argued | [`docs/adr/`](docs/adr/) — do not reverse one; the `adr` skill writes a new one when you ask it to |
| "This broke before" | [`docs/POSTMORTEMS.md`](docs/POSTMORTEMS.md) — grep the module or the symptom |
| Something went wrong twice | `postmortem` skill — turns it into a check |
| Every week or release | `review` skill, period mode — finds the repeats |

## Needs the owner

- `<paths: secrets, release scripts, migrations, live data>`
- Anything under "Stop and ask" in the contributing guide.
