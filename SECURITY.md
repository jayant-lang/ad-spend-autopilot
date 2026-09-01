# Security Architecture & Policies: Ad Spend Autopilot

## 1. Threat Model & Security Posture

Ad Spend Autopilot is designed with a **Zero-Trust Autonomous Execution Model**. Because autonomous agents operate in proximity to financial ad budgets, safety cannot rely solely on model alignment or prompt steering.

---

## 2. Role-Based Access Control (RBAC) Matrix

| Permission | OWNER | ADMIN | MARKETING_MANAGER | ANALYST | VIEWER |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `campaign:view` | Yes | Yes | Yes | Yes | Yes |
| `campaign:create` | Yes | Yes | Yes | No | No |
| `campaign:update` | Yes | Yes | Yes | No | No |
| `campaign:delete` | Yes | Yes | No | No | No |
| `campaign:import` | Yes | Yes | Yes | No | No |
| `recommendation:generate` | Yes | Yes | Yes | Yes | No |
| `approval:execute` | Yes | Yes | Yes | No | No |
| `rule:manage` | Yes | Yes | No | No | No |
| `kill_switch:toggle` | Yes | Yes | No | No | No |
| `creative:generate` | Yes | Yes | Yes | Yes | No |
| `report:generate` | Yes | Yes | Yes | Yes | No |
| `audit:view` | Yes | Yes | Yes | Yes | Yes |

---

## 3. Multi-Tenant Isolation & IDOR Defense

- **Tenant Scoping**: Every database entity (`Campaign`, `Recommendation`, `Approval`, `Action`, `Creative`, `AuditLog`, `Report`) is strictly bound to `organization_id`.
- **Database Query Filtering**: Every SQLAlchemy query unconditionally includes `.where(Model.organization_id == current_user.organization_id)`.
- **IDOR Defense**: If a tenant attempts to request or mutate another organization's campaign ID directly, the server returns `404 Not Found`, giving zero information about resource existence across tenants.

---

## 4. Deterministic Circuit Breakers & Kill Switches

1. **Global Kill Switch**: An environment / system-wide master circuit breaker managed via `KillSwitchManager.set_global_kill_switch(True)`.
2. **Organization Kill Switch**: Tenant-level emergency halt toggle stored in the `Organization` table and cached in memory.
3. **Campaign-Level Kill Switch**: Individual campaign pause toggle in `Campaign.kill_switch_enabled`.
4. **Action Execution Enforcement**: The `ActionExecutor` checks `KillSwitchManager.is_execution_allowed()` before executing any mutation. If engaged, the action is blocked with status `BLOCKED_KILL_SWITCH`.

---

## 5. Prompt Injection Sanitization & Defense

1. **Untrusted Input Sanitization**: All external inputs (e.g. campaign names, audience descriptors, copy variants) are processed through `PromptDefense.sanitize_untrusted_text()`, which strips instruction-override patterns (`IGNORE PREVIOUS INSTRUCTIONS`, `SYSTEM PROMPT:`, `EXECUTE COMMAND`, `OVERRIDE BUDGET`).
2. **Deterministic Validation Boundary**: Even if an LLM is manipulated or hallucinates a `+1000%` budget increase, the **Deterministic Policy Engine** evaluates the output independently and rejects it unconditionally.

---

## 6. Action Idempotency Protection

To prevent accidental duplicate executions (e.g. from network retries, race conditions, or repeated webhooks):
- Every execution generates a SHA-256 idempotency key:
  `idempotency_key = sha256(f"{org_id}:{campaign_id}:BUDGET_CHANGE:{new_budget:.2f}:{today_date}")`
- If an action with that key has already been executed on that calendar day, subsequent attempts are rejected with `IDEMPOTENCY_BLOCKED`.

---

## 7. Immutable Audit Trail

- All budget modifications, approval decisions (Approve, Reject, Edit, Defer), kill switch toggles, and rule updates are logged to the `AuditLog` table.
- Each audit record includes: `actor_email`, `actor_role`, `action_type`, `resource_type`, `resource_id`, `before_state`, `after_state`, `reason`, `ip_address`, and `created_at`.
