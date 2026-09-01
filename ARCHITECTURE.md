# System Architecture: Ad Spend Autopilot

## 1. High-Level Architecture Overview

```
+---------------------------------------------------------------------------------------------+
|                                    AD SPEND AUTOPILOT                                       |
|                  Autonomous Performance Marketing Operations Platform                       |
+---------------------------------------------------------------------------------------------+

                                       +-----------------------+
                                       | Modern SaaS Frontend  |
                                       |  (React 18 + Tailwind)|
                                       +-----------+-----------+
                                                   | HTTP / REST (JWT Auth)
                                                   v
+---------------------------------------------------------------------------------------------+
|                               FASTAPI APPLICATION LAYER                                     |
|                                                                                             |
|  +----------------+   +-------------------+   +--------------------+   +-----------------+  |
|  |  Campaigns API |   | Approvals API     |   | Policy Rules API   |   | Observability   |  |
|  |  (100+ Ads)    |   | (Human-in-Loop)   |   | (Guardrail Limits) |   | (Cost / Telemetry| |
|  +--------+-------+   +---------+---------+   +---------+----------+   +--------+--------+  |
|           |                     |                       |                       |           |
|           v                     v                       v                       v           |
|  +---------------------------------------------------------------------------------------+  |
|  |                               DETERMINISTIC POLICY ENGINE                             |  |
|  |  - Max 15% Auto Increase Limit  - 24h Cooldown Guard  - Min 90% AI Confidence Check   |  |
|  |  - Minimum 10 Conversion Volume - Daily Account Spend Cap - Multi-Tier Kill Switch     |  |
|  +---------------------------------------------------------------------------------------+  |
+---------------------------------------------+-----------------------------------------------+
                                              |
                                              v
+---------------------------------------------------------------------------------------------+
|                            ROCKETRIDE ORCHESTRATION LAYER                                   |
|                                                                                             |
|    +--------------------------+    +-----------------------+    +----------------------+    |
|    | campaign_ingestion.pipe  |    | campaign_analysis.pipe|    |  optimization.pipe   |    |
|    +--------------------------+    +-----------------------+    +----------------------+    |
|    | creative_intel.pipe      |    | weekly_report.pipe    |    | anomaly_detect.pipe  |    |
|    +--------------------------+    +-----------------------+    +----------------------+    |
|                                                                                             |
|              Bridge: DAP (Debug Adapter Protocol) over WebSockets & Native Bridge           |
+---------------------------------------------+-----------------------------------------------+
                                              |
                                              v
+---------------------------------------------------------------------------------------------+
|                             MULTI-AGENT SPECIALIST SYSTEM                                   |
|                                                                                             |
|  +---------------------+   +---------------------+   +---------------------+                |
|  | Performance Analyst |   | Budget Optimizer    |   | Anomaly Sentinel    |                |
|  | (ROAS/CPA Diagnosis)|   | (Headroom Scaling)  |   | (Spike & Loss Lock) |                |
|  +---------------------+   +---------------------+   +---------------------+                |
|  | Creative Strategist |   | Brand Safety Agent  |   | Reporting Agent     |                |
|  | (Winning Hooks/Copy)|   | (Policy Auditing)   |   | (Attribution Summar)|                |
|  +---------------------+   +---------------------+   +---------------------+                |
|                                                                                             |
|              Local LLM Runtime: Ollama (Llama 3.2) / Graceful Deterministic Fallback        |
+---------------------------------------------+-----------------------------------------------+
                                              |
                                              v
+---------------------------------------------------------------------------------------------+
|                         IDEMPOTENT ACTION EXECUTION & STORAGE LAYER                         |
|                                                                                             |
|  - ActionExecutor (SHA-256 Idempotency Key Guard: sha256(org:cmp:action:val:date))          |
|  - Multi-Platform Adapters (Meta Ads, Google Ads, TikTok Ads, LinkedIn Ads)                 |
|  - Immutable Audit Logger & Campaign Memory Knowledge Store                                |
|  - Database: SQLAlchemy Async Engine + SQLite / PostgreSQL                                  |
+---------------------------------------------------------------------------------------------+
```

---

## 2. Multi-Agent Specialist Roles

1. **Performance Analyst Agent (`PerformanceAnalystAgent`)**:
   - Ingests 7-14 days of historical daily telemetry (`spend`, `impressions`, `clicks`, `conversions`, `revenue`, `roas`, `cpa`, `cpc`, `ctr`, `pacing_rate`).
   - Computes conversion velocity and diagnoses fatigue, creative burnout, or scaling readiness.
2. **Budget Optimizer Agent (`BudgetOptimizerAgent`)**:
   - Calculates target budget headroom, percentage delta, and risk classification (`LOW`, `MEDIUM`, `HIGH`).
   - Outputs proposed budget and structured evidence metrics.
3. **Brand Safety Agent (`BrandSafetyAgent`)**:
   - Pre-audits advertising copy against platform regulatory guidelines (FTC, Meta Ads Policy, Google Advertising Guidelines).
   - Flags prohibited claims (e.g. absolute financial guarantees, rapid wealth generation, miracle health assertions).
4. **Creative Strategist Agent (`CreativeStrategistAgent`)**:
   - Synthesizes multi-angle creative briefs (Hooks, Headlines, Body Concept, CTA) by cross-referencing high-ROAS creative vectors from the Campaign Memory store.
5. **Anomaly Sentinel Agent (`AnomalyAgent`)**:
   - Monitors for sudden 10x spend surges and tracking collapse (zero conversions with high spend).
   - Locks autonomous mutations on flagged campaigns and alerts operators.
6. **Reporting Agent (`ReportingAgent`)**:
   - Produces executive weekly reports enforcing strict separation between **Verified Quantitative Data** and **AI Strategic Interpretation**.

---

## 3. RocketRide Pipeline Catalog

| Pipeline | Filename | Input | Key Nodes | Output |
| :--- | :--- | :--- | :--- | :--- |
| **Ingestion** | `campaign_ingestion.pipe` | Raw CSV/JSON batch | `ingest_source` &rarr; `schema_validator` &rarr; `metrics_normalizer` &rarr; `memory_store` | Normalized metrics records |
| **Analysis** | `campaign_analysis.pipe` | Campaign metric series | `telemetry_loader` &rarr; `analyst_agent` &rarr; `memory_extractor` | Diagnostic evaluation |
| **Optimization** | `optimization.pipe` | Active campaign list | `ingestion_node` &rarr; `analyst_agent` &rarr; `budget_agent` &rarr; `policy_filter` &rarr; `executor` | Recommendations & Action outcomes |
| **Creative Intel** | `creative_intelligence.pipe`| Brief requirements & corpus | `winning_corpus` &rarr; `creative_agent` &rarr; `brand_safety` &rarr; `brief_publisher` | Structured creative brief |
| **Weekly Report** | `weekly_report.pipe` | 7D organization telemetry | `metric_aggregator` &rarr; `reporting_agent` &rarr; `report_publisher` | Executive Markdown & PDF Report |
| **Anomaly Detection** | `anomaly_detection.pipe` | Live metric stream | `stream_monitor` &rarr; `spike_detector` &rarr; `tracking_evaluator` &rarr; `alert_dispatcher` | Anomaly alert & Action lock |

---

## 4. Deterministic Policy Engine & Human-in-the-Loop Isolation

To guarantee safety in production financial operations, the LLM is **never granted direct mutation authority**:
1. Multi-agent outputs are strictly treated as **proposals** (`AIRecommendationOutput`).
2. The `DeterministicPolicyEngine` evaluates the proposal against static constraints:
   - `change_percent <= max_increase_percent` (Default: 15.0%)
   - `confidence >= min_confidence` (Default: 0.90)
   - `conversion_count >= min_conversions` (Default: 10)
   - `hours_since_last_optimization >= cooldown_hours` (Default: 24h)
   - `proposed_budget <= max_daily_budget` (Default: ₹50,000)
   - `campaign.is_anomaly == False`
3. If all constraints pass: Auto-executed via `ActionExecutor` (in DRY RUN or LIVE mode).
4. If any constraint fails: Escalated to the `Approval` table for a marketing manager to review in the **Human Approval Center**.
