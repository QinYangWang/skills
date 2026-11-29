<!-- Example. Demonstrates a live decision that replaces an older one: the options
table carries the argument, and the cost is stated. Do not copy into a project; paths are illustrative. -->
# ADR-0002: Sign session cookies and keep a short denylist

**Summary.** In the context of shopfront's authenticated requests, facing a 45 ms
P95 auth overhead and a growing session table, we decided for signed cookies with
a five-minute revocation denylist — and against keeping the table or embedding
roles in a token — to achieve a 10 ms P95 overhead, accepting that a logout can
take up to five minutes to reach a stolen cookie.

- **Status**: accepted
- **Date**: 2026-05-12
- **Deciders**: Ana Ruiz (tech lead), Marco Silva (security)
- **Owner**: Ana Ruiz
- **Applies to**: `src/auth/**`, `src/api/**`
- **Supersedes**: ADR-0001
- **Related**: #312, #318

## Context

Two years after ADR-0001 the session table is 40 million rows, and every
authenticated request pays a database read. Redis is now deployed for rate
limiting, so a denylist is cheap. Support still needs "log out everywhere", but a
five-minute window is acceptable — it was written into the support script.

**Requirements addressed**

- Auth overhead: P95 ≤ 10 ms added per request (was 45 ms).
- Revocation: a logged-out session is rejected within 60 s.
- No new storage that grows with sessions.

**Evidence**: `bench/perf/auth_p95.txt` (2026-05-06), 45 ms P95 at 2k rps.

## Decision drivers

- Latency on the hot path.
- Operability: fewer rows to prune, one key space to monitor.
- Security: a forged cookie must be useless without the signing key.

## Considered options

| Option | Pros | Cons | Verdict |
| --- | --- | --- | --- |
| Keep the session table (ADR-0001) | Instant revocation; simple to reason about | 45 ms per request; 40M rows | rejected: the latency target fails |
| Signed cookie + denylist | No read on the happy path; revocation within the TTL | Up to 5 min of staleness; key rotation procedure needed | chosen |
| Signed token carrying roles | No lookup at all | Role changes need a re-issue; token size; revocation window | rejected: role changes are frequent in support flows |

## Decision

The session cookie carries signed claims (`user`, `iat`, `exp`) with HMAC-SHA256.
A logout writes the id to the Redis denylist for five minutes, the maximum token
lifetime; `src/auth` checks the denylist after verifying the signature. Signing
keys live in the existing secrets store and rotate quarterly with a 24-hour
overlap.

## Consequences

**Positive** — the happy path costs a signature check; the session table stops
growing; revocation works across devices via one denylist entry.

**Negative, accepted on purpose** — up to five minutes before a stolen cookie
stops working; a key rotation runbook is now required.

**Risks and follow-ups** — Redis unavailability must fail closed for logouts and
open for verification; alert on denylist lookup errors. Runbook: `docs/runbooks/key-rotation.md`.

**Not compliant yet** — `src/legacy/**` still reads the session table; tracked as
#312, owner Marco, due with the legacy removal.

## Implementation and enforcement

- [`src/auth/cookie.go`](../../src/auth/cookie.go) — signing, then the denylist
  check.
- [`src/auth/denylist.go`](../../src/auth/denylist.go) — the five-minute TTL.
- Check: `docs/REVIEW.md` — "an authenticated request verifies before it queries".
