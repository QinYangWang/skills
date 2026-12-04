# Draft Prevention Rules
| Trigger Condition | Action | Acceptance Criteria |
|---|---|---|
| Migration modification or detection of object drift | Cross-reference migration records against actual objects; identify relevant SQL in read-only mode. Cover scenarios including: all objects present, one object missing, all objects missing, and checksum mismatches. | Ensure consistency across loaders, template versions, and checksums; verify that migrations can be executed successfully on both legacy databases and empty databases. |