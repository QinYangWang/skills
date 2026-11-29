<!-- Example. Demonstrates a superseded ADR: the file stays, the status points at
the decision that replaced it. Do not copy into a project; paths are illustrative. -->
# ADR-0001: Keep user sessions in a database table

**Summary.** In the context of shopfront's login, facing carts that must survive a
device change, we decided for a server-side session table — and against
client-side state — to achieve logins that can be revoked immediately, accepting
one database round trip per request.

- **Status**: superseded by ADR-0002
- **Date**: 2026-03-04
- **Deciders**: Ana Ruiz (tech lead)
- **Owner**: Ana Ruiz
- **Applies to**: `src/auth/**`
- **Superseded by**: ADR-0002
- **Related**: #214

## Context

Three services need the same session, and "log out everywhere" is a support
promise we already make. Revocation on the next request was the requirement that
ruled out anything the client holds alone.

**Requirements addressed**

- Revocation: a logged-out session is rejected on its next request.
- Availability: login works while the read replica is down.

**Evidence**: support tickets #198, #203 — users logged out on one device and
stayed logged in on another.

## Decision drivers

- Immediate revocation, because support already promises it.
- No shared cache at the time; Redis was not deployed yet.

## Considered options

| Option | Pros | Cons | Verdict |
| --- | --- | --- | --- |
| Server-side session table | Revocable at once; one place to inspect | One DB round trip per request; table grows | chosen |
| Client-side state only | No round trip | Cannot revoke; a stolen cookie lives until expiry | rejected: breaks the support promise |

## Decision

A `sessions` table holds an opaque id, user id, and timestamps. The cookie carries
only the id, `HttpOnly` and `SameSite=Lax`; each request reads the row.

## Consequences

**Positive** — revocation is a `DELETE`; sessions are inspectable during support.

**Negative, accepted on purpose** — one database read per authenticated request,
and a table to prune.

**Risks and follow-ups** — pruning job at 30 days; index on `user_id`.

**Not compliant yet** — none.

## Implementation and enforcement

- [`src/auth/session.go`](../../src/auth/session.go) — the per-request lookup that
  makes logout immediate.
- Check: `docs/REVIEW.md` — "an authenticated request reads the session row".
