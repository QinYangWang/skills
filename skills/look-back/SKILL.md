---
name: look-back
description: Review the current conversation and extract decisions, problems, solutions, lessons, coding standards, and prevention rules into temporary documentation for user review.
---

# Look Back

1. Review the entire current conversation.
2. Extract user decisions, problems, solutions, recurring issues, coding standards, and prevention rules.
3. Generate temporary documents under `docs/look-back/<session-name>/`.
4. Read existing documents before writing; update rather than duplicate.
5. Use these documents:

| Document | Content |
|---|---|
| `adr/` | Proposed architectural and technical decisions, one ADR per decision. |
| `issues.md` | Problems, symptoms, root causes, solutions and verification. |
| `lessons.md` | Recurring mistakes, patterns and lessons learned. |
| `code-standards.md` | Proposed coding conventions and technical practices. |
| `rules.md` | Proposed prevention rules, triggers, actions and validation criteria. |

6. Every document must include id, created_at, updated_at, author, source and status.
7. Use ISO 8601 timestamps with timezone.
8. Mark all extracted content as `proposed` or `unverified` unless explicitly verified.
9. Preserve original decisions and distinguish user decisions from agent suggestions.
10. Never resolve conflicts, approve proposals, or overwrite confirmed team decisions.
11. Merge duplicate findings and preserve source references.
12. Do not create empty documents.
13. Report generated documents, pending decisions and conflicts for user review.

**Important:** These documents are temporary knowledge drafts, not authoritative project standards. Final approval and promotion are always user-controlled.