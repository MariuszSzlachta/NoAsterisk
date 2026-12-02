# Budget Flow project instructions

## Mandatory code workflow

Before writing or changing code, read the applicable rules and every relevant `SKILL.md` under `ai/` for the affected layers. Select the skills through the appropriate delivery workflow. Apply the rules and skills during implementation, refactoring and testing, and run the checks required by the workflow. Apply the same rules and skills before issuing a code review. For cross-layer work, use the relevant instructions for each affected layer. Follow repository-relative links from the active checkout or worktree.

## Frontend

For code under `client/`, read the [frontend delivery workflow](ai/rules/frontend-workflow.md), [architecture rules](ai/rules/frontend-architecture.md) and [code rules](ai/rules/frontend-code.md). For tasks touching file imports, API boundaries, diagnostics or AI requests, also read the [data privacy rules](ai/rules/frontend-data-privacy.md).

## Backend

For code under `server/` and backend changes to shared domain contracts, read the [backend delivery workflow](ai/rules/backend-workflow.md), [architecture rules](ai/rules/backend-architecture.md), [code rules](ai/rules/backend-code.md) and [testing rules](ai/rules/backend-testing.md). For work involving APIs, authentication, persistence, diagnostics, vault, data handling or external integrations, also read the [security and data rules](ai/rules/backend-security.md).

Use the workflow's responsibility table to select and read each applicable backend skill before changing code. Code work must follow these rules and skills even when the change is small.
