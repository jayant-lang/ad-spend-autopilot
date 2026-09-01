# Ad Spend Autopilot: Evaluator Demo Script

Welcome to the **Ad Spend Autopilot** walkthrough for the **RocketRide Buildathon**.

---

## 5-Minute Tour for Judges & Evaluators

### Step 1: System Integrity Check
Run the automated verification script:
```bash
python check.py
```
**Expected Outcome**: 8/8 checks pass with 100% integrity (Validating RocketRide `.pipe` files, SQLAlchemy database tables, Deterministic Policy constraints, Emergency Kill Switches, Action Idempotency Keys, Bcrypt Security, Multi-Agent Specialists, and 100+ Campaign dataset).

---

### Step 2: Launch Backend & Frontend
1. Start FastAPI Backend:
   ```bash
   uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
   ```
2. In a second terminal, start the Frontend:
   ```bash
   cd frontend
   npm run dev
   ```
3. Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

### Step 3: Executive Overview & KPI Dashboard
1. Notice the top **Dry Run Banner**:
   - Displays `EXECUTION MODE: DRY RUN (SIMULATED)` ensuring safe operations.
2. Review the top KPI cards:
   - Aggregated spend across 100+ campaigns, Blended ROAS, Blended CPA, and Autonomous Executions.
3. Review the **Portfolio Health Composition**:
   - Interactive breakdown of Winning, Stable, Underperforming, and Anomaly ad sets across Meta, Google, TikTok, and LinkedIn.

---

### Step 4: Trigger Autonomous Optimization Loop
1. In the top right of the banner, click **"Run Autonomous Optimization"**.
2. **What happens behind the scenes**:
   - RocketRide executes `optimization.pipe`.
   - The **Performance Analyst Agent** and **Budget Optimizer Agent** evaluate 100+ campaigns.
   - Low-risk adjustments (&le; 15% budget shift) are executed autonomously.
   - High-risk changes (> 15% delta or high spend impact) are safely routed to the **Human Approval Center**.
3. A notification banner pops up with execution metrics.

---

### Step 5: Human-in-the-Loop Approval Center
1. Navigate to **Approval Center** in the sidebar.
2. Select any escalated campaign to inspect the **Side-by-Side Diff Viewer**:
   - Compare **Current Parameters** vs **Proposed Parameters** with percentage delta.
   - Read the **Multi-Agent Diagnostic Rationale**.
3. Test the decision buttons:
   - Click **Approve & Execute** to commit the change.
   - Click **Edit Amount** to customize the daily budget and approve.
   - Click **Reject** or **Defer**.

---

### Step 6: Creative Intelligence & Brand Safety Studio
1. Navigate to **Creative Intelligence** in the sidebar.
2. In the **AI Creative Brief Synthesizer**:
   - Customize target audience and value propositions, then click **"Synthesize High-Converting Brief"**.
   - RocketRide executes `creative_intelligence.pipe` to generate high-performing hooks and headlines based on historical winning creative vectors.
3. In the **Pre-Flight Brand Safety Auditor**:
   - Test safe copy: *"Stop manual budget panic with autonomous performance marketing guardrails."* &rarr; Passes with high safety score.
   - Test flagged copy: *"Guaranteed 10x ROI in 24 hours or your money back."* &rarr; Flags prohibited guarantee claims.

---

### Step 7: RocketRide Pipeline Topology & Live Traces
1. Navigate to **RocketRide Pipelines** in the sidebar.
2. Click between the 6 pipeline tabs (`optimization.pipe`, `campaign_ingestion.pipe`, `anomaly_detection.pipe`, etc.) to view DAG component topologies.
3. Click **"Trigger Pipeline"** to run any pipeline on demand.
4. Scroll down to inspect the real-time **DAP Wire Protocol Traces** displaying duration in milliseconds, LLM call counts, estimated tokens, and event streams.

---

### Step 8: Emergency Kill Switch & Audit Trail
1. Click **Emergency Kill Switch** in the top banner.
2. Enter an action reason and click **"ENGAGE EMERGENCY STOP"**.
3. Notice the top banner instantly turns **Bright Red** with a pulsing alert. All autonomous mutations are immediately locked.
4. Navigate to **Immutable Audit Log** in the sidebar to verify that the kill switch engagement event, actor email, and timestamp were permanently recorded.
5. Open the Kill Switch modal again and click **"Disengage Kill Switch"** to resume normal operations.
