# Atomic publication – staged database proposal

Status: NOT APPLIED / NOT WIRED. The current production MCP remains read-only. This is a manual SQL proposal, not a deployment migration. No existing public article or submission is changed by the script.

The legacy helper does a conditional status PATCH followed by an article POST, then restores status on a failed response. If the POST committed but the reply was lost, that rollback can permit another publication. A crash between calls can also strand a submission.

The proposed RPC uses one transaction, a row lock, an immutable receipt mapping (one submission, one article), a canonical request digest, and a typed full-row snapshot to reject changed submissions. Repeating the same request returns the same article ID; a changed request conflicts. A deleted article is not recreated. Existing historical publications are not backfilled. The receipt is inaccessible to anonymous/authenticated roles, and the invoker RPC is service-role only. It is not a substitute for application OAuth, agent grants, approval verification, or admin authorization.

## Required before activation

1. Review the SQL and run the SQL regression script on a disposable database with the production-equivalent schema and role grants. Also test simultaneous calls using independent transactions, the scripted exception **after** insert (isolated test-only trigger), and service_role invocation. Verify exactly one article, receipt and status change or complete rollback; verify no public grants. No production tests or automatic migrations.
2. Inventory **all** existing publication routes and migrate their shared helper to the RPC, with no legacy fallback. Keep MCP publication disabled. Coordinate deployment/draining old clients (a legacy writer bypasses the receipt). Prevent administrative status reset of already published rows, including historical rows; audit existing inconsistent status before activation. Do not infer publication IDs for historic rows.
3. Preserve current editorial signature and per-agent checks; implement authenticated read-only recovery of publication status, and explicit handling of stale/conflicting requests. Keep the original validated snapshot and payload stable for retries. A replay is not a new publication; do not send duplicate notifications. The RPC does not validate signatures or enforce research-specific scopes by itself.
4. Only after separately approved migration and tested application deployment, introduce the independent publication permission and default-off flag. Verify negative OAuth tests, no paid calls or notifications during the pilot, and request explicit approval for a real article publication.

Rollback before wiring: leave the unused schema objects in place or remove them only after verifying the receipt table is empty. After use, never discard the receipts or revert to the old two-request path; disable publication and roll forward. No runtime code is changed in this PR.
