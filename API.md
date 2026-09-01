# REST API Reference: Ad Spend Autopilot

Base URL: `http://localhost:8000/api/v1`

---

## Authentication & Profiles

### 1. `POST /auth/login`
Authenticate with email and password.
- **Request Body**:
  ```json
  {
    "email": "admin@adspendautopilot.io",
    "password": "Password@123"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "access_token": "eyJhbGci...",
    "token_type": "bearer",
    "expires_in": 86400,
    "user_id": "usr_01...",
    "email": "admin@adspendautopilot.io",
    "role": "OWNER",
    "organization_id": "org_01...",
    "organization_name": "Acme Performance Growth Lab"
  }
  ```

### 2. `POST /auth/register`
Register a new tenant organization.

### 3. `GET /auth/me`
Retrieve currently authenticated user profile.

---

## Campaigns & Telemetry

### 4. `GET /campaigns`
List all tenant campaigns with aggregated 7-day metrics (`spend_7d`, `roas_7d`, `cpa_7d`, `conversions_7d`).
- **Query Parameters**:
  - `platform` (optional): `meta`, `google`, `tiktok`, `linkedin`
  - `performance_status` (optional): `WINNING`, `STABLE`, `UNDERPERFORMING`, `ANOMALY`
  - `status` (optional): `ACTIVE`, `PAUSED`
  - `search` (optional): search campaign name or ID
  - `limit` (default: 100)

### 5. `GET /campaigns/{campaign_id}`
Retrieve single campaign details and full 14-day historical metric series.

### 6. `POST /campaigns`
Create a new campaign. Requires `campaign:create` permission.

### 7. `PATCH /campaigns/{campaign_id}`
Update budget or status of an existing campaign. Requires `campaign:update` permission.

### 8. `POST /campaigns/import`
Import batch CSV of campaigns. Executes through RocketRide `campaign_ingestion.pipe`.

---

## Autonomous Recommendations & Approvals

### 9. `GET /recommendations`
List all multi-agent generated recommendations with diagnostic evidence and risk levels.

### 10. `POST /recommendations/generate`
Trigger full autonomous optimization cycle over all active campaigns using RocketRide `optimization.pipe`.

### 11. `GET /approvals`
List pending human approval requests with current vs requested budget diffs.

### 12. `POST /approvals/{approval_id}/action`
Execute human-in-the-loop decision:
- **Request Body**:
  ```json
  {
    "action": "APPROVE", // APPROVE | REJECT | EDIT | DEFER
    "edited_budget": 3500.0, // (Required for EDIT)
    "review_notes": "Approved for scaling"
  }
  ```

---

## Creative Intelligence & Brand Safety

### 13. `GET /creative/all`
List analyzed creative assets with historical ROAS and brand safety ratings.

### 14. `POST /creative/generate-brief`
Synthesize multi-angle creative briefs using RocketRide `creative_intelligence.pipe`.

### 15. `POST /creative/audit`
Audit advertising copy for policy compliance and prohibited guarantee claims.

---

## Reports & Downloads

### 16. `GET /reports`
List generated attribution and performance reports.

### 17. `POST /reports/generate`
Generate fresh weekly executive report using RocketRide `weekly_report.pipe`.

### 18. `GET /reports/{report_id}/pdf`
Download executive report formatted as PDF document.

### 19. `GET /reports/{report_id}/csv`
Download observed report telemetry as CSV file.

---

## Governance & Safety

### 20. `GET /kill-switch/status`
Get multi-tier circuit breaker status (Global, Organization, Campaign level).

### 21. `POST /kill-switch/toggle`
Engage or disengage emergency stop. Requires `kill_switch:toggle` permission.

### 22. `GET /rules` & `PATCH /rules/{rule_id}`
Inspect and update deterministic policy guardrail constraints.

### 23. `GET /audit-logs`
Retrieve cryptographically signed immutable audit trail events.

### 24. `GET /pipelines/traces`
Retrieve live DAP wire execution traces for RocketRide `.pipe` files.

### 25. `GET /health`
System health check validating database, RocketRide bridge, and local Ollama inference.
