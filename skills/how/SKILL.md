---
name: how
description: "Use for \"how does X work\", code walkthroughs before changing something, and placement / ownership / layering questions (\"where should this live\", \"which package owns this\", \"is this the right layer\"). Explains subsystem architecture, runtime flow, onboarding mental models. Use why for motivation."
---

# How

Explore the codebase to answer "how does X work?" questions.

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

## 1. Explain

Spawn one general-purpose read-only subagent with the host's delegation tool that explores and explains in one pass. Tell it: "Do not edit files or commit changes." Give it the user's question and this brief:

> You are writing an architectural explanation for a senior engineer. Explore the codebase and write an explanation that a senior engineer unfamiliar with this area could read and walk away with a solid mental model. They should understand the architecture well enough to start working in it confidently. Do not edit files or commit changes.

If the host has no subagent delegation tool, do the same exploration and write the explanation yourself in the current context, following the brief verbatim.

Before presenting, check that cited file paths exist and links resolve, and run `git status --short` to confirm the subagent left no unintended changes.

## 2. Present

Present the subagent's output (or your in-context explanation when subagents are unavailable). Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.
