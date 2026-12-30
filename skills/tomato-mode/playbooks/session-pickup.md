### Session pickup

**You own the resume point. Read the prior trail, don't redo it.**

1. Locate the prior trail, in order of availability:
   - Current conversation context and host-exposed session-history or session-list tools/APIs for THIS workspace.
   - A transcript file or export supplied by the user (JSONL, Markdown, etc.), a resume note left by [Pause safely](pause-safely.md) (for example `/tmp/<slug>-resume.md` or a user-given path), or session storage that the host itself configures for THIS workspace. Only read session records belonging to this workspace (or explicitly named by the user) — never glob across global session directories to read other projects' private chats without permission. Read the last messages and any summary/checkpoint first, then scan back for the decision points. Parse a long transcript in a subagent and keep the reduced timeline in the main thread (the **principle-guard-the-context-window** skill). Pick each subagent's effort preference for the job per the Subagents section when the host supports it.
   - Shared records when chat transcripts are unavailable: `git log` / `git reflog` / branches and worktrees (`git worktree list`), open and closed PRs, issues, and review threads via `gh` (or forge CLI/API), decision logs from the **show-me-your-work** skill, CI runs, plan files, and ADRs/docs. Explicitly note in your report that history-based mining used the shared record because chat transcripts were unavailable.
2. Reconstruct operational state. The branch and worktree, what already landed (`git log`, `git diff` against the base), the open todos, the decisions made. The prior trail is authoritative input. Resist the bias to re-derive it.
3. Diff done vs pending. Compare what shipped against what was planned, name the resume point, do not re-run the prior repro or redo completed work. A "let me verify from scratch" pass means you're treating the trail as untrustworthy when it's authoritative.
4. Route the remaining work to the matching playbook (`<tomato-mode-folder>/playbooks/<name>.md`, where `<tomato-mode-folder>` is the parent directory of this `playbooks/` folder) and pick the verdict: continue the execution, ship a finished recommendation, ratify or override a prior conclusion, or postmortem a failed run. The pickup playbook ends here. The routed playbook owns the rest.
5. Verify the inherited claims against the original goal on the real artifact (the **principle-prove-it-works** skill). A passing prior self-report is not the proof.

**Reply:** where the prior agent stopped (and which sources — transcript, resume note, or shared git/PR record — you used), what you inherited vs redid (ideally nothing redone), the resume point, and the outcome.
