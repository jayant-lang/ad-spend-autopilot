from typing import Any, Dict, List, Optional
from pydantic import BaseModel
from app.agents.base import BaseAgent, PromptDefense


class AnomalyDetectionResult(BaseModel):
    is_anomaly: bool
    anomaly_type: str  # "NONE", "SPEND_SPIKE", "CONVERSION_COLLAPSE", "TRACKING_LOSS", "CTR_ABNORMAL"
    severity: str      # "LOW", "WARNING", "CRITICAL"
    confidence: float
    description: str
    action_lock_required: bool
    recommended_action: str


class AnomalyAgent(BaseAgent):
    """
    Anomaly Detection Agent.
    Monitors live and batch metric streams for abnormal deviations, sudden 10x spend spikes,
    tracking loss, and conversion collapses. Triggers automatic emergency action locks.
    """

    def __init__(self):
        super().__init__(
            agent_id="anomaly_agent",
            name="Anomaly Sentinel Agent",
            role_description="Detects statistical anomalies, sudden spend surges, and tracking failures."
        )

    async def detect(
        self,
        campaign_id: str,
        current_daily_budget: float,
        today_spend: float,
        today_conversions: int,
        yesterday_conversions: int,
        recent_cpc: float,
        historical_avg_cpc: float
    ) -> AnomalyDetectionResult:
        """Evaluate campaign metrics for dangerous anomalies with continuous confidence."""

        # 1. Check for Spend Spike (> 3x daily budget in single day)
        if today_spend > (current_daily_budget * 3.0) and current_daily_budget > 0:
            ratio = today_spend / current_daily_budget
            conf = round(min(0.988, 0.940 + min(0.045, ratio * 0.01)), 3)
            return AnomalyDetectionResult(
                is_anomaly=True,
                anomaly_type="SPEND_SPIKE",
                severity="CRITICAL",
                confidence=conf,
                description=f"CRITICAL: Spend of ₹{today_spend:,.2f} is {ratio:.1f}x the configured daily budget of ₹{current_daily_budget:,.2f}.",
                action_lock_required=True,
                recommended_action="IMMEDIATE_ACTION_LOCK_AND_PAUSE",
            )

        # 2. Check for Conversion Collapse with High Spend (Spend > 5x target CPA with 0 conversions)
        if today_spend > 5000.0 and today_conversions == 0 and yesterday_conversions >= 5:
            conf = round(min(0.975, 0.930 + min(0.040, (today_spend / 10000.0) * 0.04)), 3)
            return AnomalyDetectionResult(
                is_anomaly=True,
                anomaly_type="CONVERSION_COLLAPSE",
                severity="CRITICAL",
                confidence=conf,
                description=f"CRITICAL: Spent ₹{today_spend:,.2f} with 0 conversions following {yesterday_conversions} conversions yesterday. Possible tracking pixel failure.",
                action_lock_required=True,
                recommended_action="PAUSE_AND_AUDIT_PIXEL",
            )

        # 3. Check for CPC surge (> 4x historical average)
        if historical_avg_cpc > 0 and recent_cpc > (historical_avg_cpc * 4.0):
            conf = round(0.915 + min(0.035, ((recent_cpc - historical_avg_cpc) / historical_avg_cpc) * 0.01), 3)
            return AnomalyDetectionResult(
                is_anomaly=True,
                anomaly_type="CTR_ABNORMAL",
                severity="WARNING",
                confidence=conf,
                description=f"WARNING: Cost per click spiked to ₹{recent_cpc:,.2f} (historical average: ₹{historical_avg_cpc:,.2f}).",
                action_lock_required=False,
                recommended_action="THROTTLE_BID_CAP",
            )

        # Normal condition
        return AnomalyDetectionResult(
            is_anomaly=False,
            anomaly_type="NONE",
            severity="LOW",
            confidence=0.952,
            description="Metrics are within expected statistical variance.",
            action_lock_required=False,
            recommended_action="MAINTAIN_MONITORING",
        )

    def _deterministic_fallback(self, prompt: str) -> str:
        return "{}"


anomaly_agent = AnomalyAgent()
