# Ad Spend Autopilot

**Autonomous Performance Marketing Operations Platform**  
*Built with RocketRide for the RocketRide Buildathon*

---

> **Tagline**:  
> *"An AI-powered autonomous performance marketing operations platform that continuously analyzes advertising performance, recommends and safely executes optimization actions, learns from historical campaign outcomes, and keeps humans in control of high-risk decisions."*

---

## Executive Summary

**Ad Spend Autopilot** transforms modern digital advertising operations from reactive, manual dashboard triage into a proactive, autonomous optimization loop. Powered by **RocketRide Pipelines** and a specialized **Multi-Agent Architecture**, the platform continuously ingests multi-platform advertising metrics (Meta, Google, TikTok, LinkedIn), detects spend anomalies and conversion velocity shifts, generates targeted budget adjustments, enforces a non-bypassable **Deterministic Policy Engine**, and safely executes changes while escalating high-risk decisions to a **Human-in-the-Loop Approval Center**.

---

## Key Capabilities & Architecture

| Capability | Technical Description |
| :--- | :--- |
| **RocketRide Orchestration** | Core workflow engine executing real `.pipe` JSON definitions (`campaign_ingestion.pipe`, `optimization.pipe`, `creative_intelligence.pipe`, `anomaly_detection.pipe`, `weekly_report.pipe`, `campaign_analysis.pipe`). Communicates via DAP (Debug Adapter Protocol). |
| **Multi-Agent Specialist System** | Specialized domain agents: **Performance Analyst** (ROAS/CPA diagnostics), **Budget Optimizer** (headroom & delta scaling), **Brand Safety Agent** (prohibited claims auditing), **Creative Strategist** (angle & brief synthesis), **Anomaly Sentinel** (runaway spend & tracking loss detection), and **Reporting Agent** (structured attribution summaries). |
| **Deterministic Policy Engine** | Non-bypassable constraint layer enforcing: &le; 15% automated increase caps, minimum AI confidence thresholds (90%), minimum conversion sample sizes (10+ conversions), 24-hour change cooldowns, absolute account spend limits, and action locks during anomalies. |
| **Human-in-the-Loop Approval Center** | Side-by-side visual diff viewer displaying current vs proposed budget, percentage delta, AI reasoning, and multi-agent evidence. Enables marketing managers to **Approve**, **Reject**, **Edit**, or **Defer** escalated actions. |
| **Safe & Idempotent Execution** | Idempotency keys (`sha256(org:campaign:action:budget:date)`) preventing accidental duplicate budget shifts. Runs in **DRY RUN (Simulated)** mode by default with clear visual banners, with seamless toggle to live platform adapters. |
| **Immutable Audit Trail** | Append-only event log capturing every budget shift, policy evaluation, human approval decision, and kill switch toggle with actor identity, timestamp, and before/after states. |
| **Long-Term Campaign Memory** | Persistent knowledge base of historical campaign learnings, audience elasticity findings, and creative fatigue benchmarks across campaigns. |
| **Emergency Kill Switch** | Multi-tier circuit breaker (Global, Organization, Campaign level) that immediately halts all autonomous spending authority. |

---

## Quickstart & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+ & npm
- *(Optional)* [Ollama](https://ollama.com) running locally (`ollama run llama3.2`) for local LLM inference. If Ollama is offline, the platform seamlessly falls back to deterministic rule calculations without crashing.

### 1. Clone & Configure Environment
```bash
cp .env.example .env
```

### 2. Backend Setup
```bash
# Navigate to project root
pip install -r backend/requirements.txt

# Run System Integrity Verification
python check.py

# Start FastAPI Backend (Port 8000)
uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## Default Demo Credentials

The database is pre-seeded with **100+ realistic multi-platform advertising campaigns** and 4 role-based user accounts:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Owner (Admin)** | `admin@adspendautopilot.io` | `Password@123` | Full administrative control, kill switch toggle, rule configuration |
| **Marketing Manager** | `manager@adspendautopilot.io` | `Password@123` | Campaign creation, batch import, approval center execution |
| **Growth Analyst** | `analyst@adspendautopilot.io` | `Password@123` | Optimization triggers, report generation, creative brief synthesis |
| **Stakeholder Viewer**| `viewer@adspendautopilot.io` | `Password@123` | Read-only inspection of dashboards, traces, and metrics |

---

## Running the Automated Test Suite

Run the full pytest suite (24 tests covering RBAC, Multi-Tenant Isolation, Policy Engine, Idempotency, Multi-Tier Kill Switch, Prompt Injection Defense, Zero-Key Specialist Fallbacks, and RocketRide Pipelines):

```bash
python -m pytest backend/tests -v
```

---

## RocketRide Pipelines Catalog

All `.pipe` pipeline files are located in `/pipelines` and mirrored in `.rocketride/pipelines/`:

1. **`optimization.pipe`**: Autonomous optimization loop linking ingestion, performance diagnosis, budget headroom calculations, deterministic policy filtering, and action execution.
2. **`campaign_ingestion.pipe`**: Continuous batch ingestion and schema validation for Meta, Google, TikTok, and LinkedIn metric records.
3. **`anomaly_detection.pipe`**: Real-time sentinel detecting 10x spend spikes and zero-conversion tracking collapses.
4. **`creative_intelligence.pipe`**: Extracts high-converting hooks and headlines from historical winning creatives and conducts brand safety pre-audits.
5. **`weekly_report.pipe`**: Aggregates 7-day multi-platform metrics and generates executive attribution reports with clear DATA vs AI INTERPRETATION separation.
6. **`campaign_analysis.pipe`**: Deep-dive diagnostic analysis evaluating conversion lag and audience fatigue.

---

## License & Credits

Built for the **RocketRide Buildathon**.  
Apache 2.0 License.
