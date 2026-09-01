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

## 🚀 Quickstart & Setup Instructions

Follow these step-by-step instructions to get the platform running locally in under 2 minutes.

### 📋 Prerequisites

| Requirement | Minimum Version | Notes |
| :--- | :--- | :--- |
| **Python** | `3.11+` | Backend runtime & SQLAlchemy engine |
| **Node.js** | `18.0+` (LTS recommended) | Frontend React & Vite runtime |
| **npm** or **pnpm** | `9.0+` | Package manager |
| **Ollama** *(Optional)* | Any | For optional local LLM inference (`qwen2.5-coder:7b`, `llama3.2`). **Zero API keys required.** The platform automatically falls back to deterministic heuristic reasoning if Ollama is not running. |

---

### 🛠️ Step-by-Step Installation

#### 1. Clone the Repository
```bash
git clone https://github.com/jayant-lang/ad-spend-autopilot.git
cd ad-spend-autopilot
```

#### 2. Configure Environment
```bash
# Copy example environment file (Default settings work out-of-the-box)
cp .env.example .env
```
*(On Windows PowerShell, use: `Copy-Item .env.example .env`)*

---

#### 3. Backend Setup & Verification

```bash
# 1. Create and activate a Python virtual environment (Recommended)
# Windows:
python -m venv venv
.\venv\Scripts\activate

# macOS / Linux:
python3 -m venv venv
source venv/bin/activate

# 2. Install backend dependencies
pip install -r backend/requirements.txt

# 3. Run the automated System Integrity & Gate Check (8/8 Checks)
python check.py

# 4. Start the FastAPI Backend Server
# Windows / macOS / Linux:
uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
```

* Backend API will be live at: **[http://localhost:8000](http://localhost:8000)**
* Interactive Swagger API Docs: **[http://localhost:8000/docs](http://localhost:8000/docs)**
* ReDoc Specification: **[http://localhost:8000/redoc](http://localhost:8000/redoc)**

---

#### 4. Frontend Setup

In a new terminal window:

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install Node.js dependencies
npm install

# 3. Start Vite Development Server
npm run dev
```

* Open your browser at: **[http://localhost:5173](http://localhost:5173)** (or **[http://localhost:3000](http://localhost:3000)**)

---

### 🧪 Running Automated Tests

Run the complete 24-test verification suite covering RBAC, Multi-Tenant Isolation, Policy Engine, Idempotency, Multi-Tier Kill Switch, Prompt Injection Defense, Zero-Key Specialist Fallbacks, and RocketRide Pipelines:

```bash
python -m pytest backend/tests -v
```

---

### 👥 Pre-Seeded Demo User Accounts

The database automatically seeds with **105 realistic multi-platform advertising campaigns** and 4 role-based accounts (Default password: `Password@123`):

| Role | Email | Password | Allowed Capabilities |
| :--- | :--- | :--- | :--- |
| **Owner (Admin)** | `admin@adspendautopilot.io` | `Password@123` | Full administrative control, kill switch toggle, policy rule configuration |
| **Marketing Manager** | `manager@adspendautopilot.io` | `Password@123` | Campaign creation, CSV import, Approval Center execution (Approve/Reject/Edit) |
| **Growth Analyst** | `analyst@adspendautopilot.io` | `Password@123` | Optimization triggers, weekly report generation, creative brief synthesis |
| **Stakeholder Viewer**| `viewer@adspendautopilot.io` | `Password@123` | Read-only inspection of dashboards, traces, and metrics |

*(You can also use the role selector pill directly in the top-right navbar of the UI to switch between roles instantly).*

---

### ⚡ RocketRide Staging & VS Code Extension Integration

1. Open this repository folder in **Visual Studio Code**.
2. Install the **RocketRide** VS Code extension.
3. Open any `.pipe` file in `/pipelines/` (e.g. `pipelines/optimization.pipe` or `pipelines/campaign_ingestion.pipe`).
4. The extension will automatically validate the DAG topology against the **RocketRide Staging** environment (`staging.rocketride.ai`).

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
