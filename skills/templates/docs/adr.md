# Architecture Decision Records (ADRs)

> **Note**: This directory contains significant architecture decisions for the <Project>.

---

## What is an ADR?

An Architecture Decision Record (ADR) is a lightweight documentation format used to capture significant architectural decisions. Each ADR documents:

- **Context**: Why is this decision necessary?
- **Decision**: What have we decided to do?
- **Rationale**: Why was this approach chosen?
- **Consequences**: What are the implications of this decision?

## List of ADRs

| ID | Title | Status | Date | Description |
|----|-------|--------|------|-------------|
| [ADR-001](ADR-001-xxxx.md) | Remove Factory Pattern and Bootstrap Layer | ✅ Accepted | 2025-12-XX | Simplify architecture and remove over-engineering |
| [ADR-002](ADR-002-zzzz.md) | RAG Service Performance Optimization Strategy | 🚧 In Progress | 2026-01-17 | Vector index optimization, caching strategies |

---

## ADR Status Definitions

- ✅ **Accepted**: The decision has been implemented.
- 🚧 **In Progress**: The decision is currently being implemented.
- 📝 **Proposed**: The decision is awaiting discussion.
- ❌ **Rejected**: The decision has been rejected.
- 🔄 **Superseded**: The decision has been replaced by a new one.
- ⚠️ **Deprecated**: The decision is now obsolete.

---

## How to Create an ADR? ### 1. Create a New File

```bash
# File naming format: ADR-XXX-short-title.md
touch docs/adr/ADR-003-your-decision-title.md
```

### 2. Use the Template

```markdown
# ADR-XXX: Decision Title

> **Status**: Proposed / Accepted / Rejected
> **Date**: YYYY-MM-DD
> **Decision Maker**: Team Name

---

## Context

Describe the background and the problem that requires a decision.

## Decision

Describe what has been decided.

## Rationale

Explain the reasoning behind the decision.

## Consequences

### Positive Impacts
- List the benefits

### Negative Impacts
- List the costs and risks

---

## References

- Links to relevant documentation
```

### 3. Update the Index

Add a new entry to the ADR list in this file.

---

## ADR Best Practices

1. **Document Promptly**: Record decisions immediately after they are made; do not delay.
2. **Keep It Concise**: ADRs should be brief and clear—typically 1–2 pages in length.
3. **Focus on Rationale**: Emphasize "why" a decision was made, rather than just "what" was decided.
4. **Include Consequences**: Honestly document both the positive and negative impacts of the decision.
5. **Immutability**: Once an ADR is accepted, it should not be modified. If a decision needs to change, create a new ADR.
6. **Cite Evidence**: Reference relevant performance data, user feedback, technical documentation, etc.

---

## References

- [Introduction to ADRs](https://adr.github.io/)