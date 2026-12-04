---
name: align
description: "Align with the user before starting work, to avoid wasted effort and rework. Ask what they want, what they will accept, and how to show it worked. If the user is not available, ask a proxy or a teammate who has done the work before." 
---

Before starting any work, understand the user's needs and clarify the acceptance criteria; then, prepare your plan of action. If anything remains unclear, continue to consult with the user until a consensus is reached.

Ensure you have to find facts before interviewing users.
- Try searching online for the latest documentation to find the answer.
- Try reading local manuals to find the answer.
- Try reading the Frequently Asked Questions (FAQ) to find the answer.
- Try investigating or experimenting on your own to find the answer.
- If it is a code development task, try reading the source code to find the answer.

Finding facts is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent with a fresh context window to find it; don't ask the user for anything you could look up yourself. Don't block on it: a running exploration is an unsettled prerequisite, so only the questions downstream of it wait for the sub-agent to report; ask the rest of the frontier now. The decisions are the user's: put each to them and wait.