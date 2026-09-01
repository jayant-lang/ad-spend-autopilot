import datetime
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user_id: str
    email: str
    role: str
    organization_id: str
    organization_name: str


class TokenData(BaseModel):
    user_id: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    organization_id: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: str = "MARKETING_MANAGER"
    organization_name: Optional[str] = "Acme Performance Marketing"


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    email: str
    full_name: str
    role: str
    is_active: bool
    last_login_at: Optional[datetime.datetime] = None
    created_at: datetime.datetime


# Campaign & Metrics Schemas
class MetricPoint(BaseModel):
    date: datetime.date
    spend: float
    impressions: int
    clicks: int
    conversions: int
    revenue: float
    roas: float
    cpa: float
    cpc: float
    ctr: float
    pacing_rate: float = 1.0


class CampaignMetricResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    campaign_id: str
    date: datetime.date
    spend: float
    impressions: int
    clicks: int
    conversions: int
    revenue: float
    roas: float
    cpa: float
    cpc: float
    ctr: float
    pacing_rate: float


class CampaignCreate(BaseModel):
    name: str
    platform: Literal["meta", "google", "tiktok", "linkedin", "mock"] = "meta"
    external_id: Optional[str] = None
    objective: str = "CONVERSIONS"
    daily_budget: float = Field(gt=0, description="Daily budget amount in account currency")
    target_cpa: Optional[float] = None
    target_roas: Optional[float] = None
    currency: str = "INR"


class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[Literal["ACTIVE", "PAUSED", "ARCHIVED"]] = None
    daily_budget: Optional[float] = Field(None, gt=0)
    target_cpa: Optional[float] = None
    target_roas: Optional[float] = None
    kill_switch_enabled: Optional[bool] = None


class CampaignResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    external_id: str
    name: str
    platform: str
    status: str
    objective: str
    daily_budget: float
    target_cpa: Optional[float] = None
    target_roas: Optional[float] = None
    currency: str
    performance_status: str
    kill_switch_enabled: bool
    last_optimized_at: Optional[datetime.datetime] = None
    created_at: datetime.datetime
    updated_at: datetime.datetime

    # Aggregated recent metrics
    spend_7d: Optional[float] = 0.0
    roas_7d: Optional[float] = 0.0
    cpa_7d: Optional[float] = 0.0
    conversions_7d: Optional[int] = 0


class CampaignDetailResponse(CampaignResponse):
    metrics: List[CampaignMetricResponse] = []


class CampaignImportBatch(BaseModel):
    campaigns: List[Dict[str, Any]]
    source: str = "csv_upload"


# AI Agent Output & Recommendation Schemas
class EvidenceItem(BaseModel):
    metric: str
    value: Any
    baseline: Optional[Any] = None
    interpretation: str


class AIRecommendationOutput(BaseModel):
    campaign_id: str
    action_type: Literal["INCREASE_BUDGET", "DECREASE_BUDGET", "PAUSE_CAMPAIGN", "RESUME_CAMPAIGN", "NEW_CREATIVE_BRIEF"]
    current_budget: float
    proposed_budget: float
    change_percent: float
    confidence: float = Field(ge=0.0, le=1.0)
    risk_level: Literal["LOW", "MEDIUM", "HIGH"]
    reason: str
    evidence: List[EvidenceItem] = []
    requires_human_approval: bool
    brand_safety_cleared: bool = True


class RecommendationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    campaign_id: str
    campaign_name: Optional[str] = None
    platform: Optional[str] = None
    action_type: str
    current_budget: float
    proposed_budget: float
    change_percent: float
    confidence: float
    risk_level: str
    reason: str
    evidence: List[Dict[str, Any]] = []
    requires_human_approval: bool
    policy_status: str
    policy_notes: Optional[str] = None
    status: str
    pipeline_run_id: Optional[str] = None
    created_at: datetime.datetime


# Approval Center Schemas
class ApprovalActionRequest(BaseModel):
    action: Literal["APPROVE", "REJECT", "EDIT", "DEFER"]
    edited_budget: Optional[float] = None
    review_notes: Optional[str] = None


class ApprovalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    recommendation_id: str
    campaign_id: str
    campaign_name: Optional[str] = None
    platform: Optional[str] = None
    status: str
    requested_budget: float
    approved_budget: Optional[float] = None
    current_budget: Optional[float] = None
    change_percent: Optional[float] = None
    confidence: Optional[float] = None
    risk_level: Optional[str] = None
    reason: Optional[str] = None
    reviewed_by_user_id: Optional[str] = None
    reviewed_at: Optional[datetime.datetime] = None
    review_notes: Optional[str] = None
    created_at: datetime.datetime


# Action Execution Schemas
class ActionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    campaign_id: str
    campaign_name: Optional[str] = None
    recommendation_id: Optional[str] = None
    approval_id: Optional[str] = None
    action_type: str
    idempotency_key: str
    before_state: Dict[str, Any]
    after_state: Dict[str, Any]
    execution_mode: str
    execution_status: str
    executed_by: str
    reason: str
    confidence: float
    pipeline_run_id: Optional[str] = None
    error_message: Optional[str] = None
    executed_at: datetime.datetime


# Automation Rule Schemas
class AutomationRuleCreate(BaseModel):
    name: str
    is_active: bool = True
    max_budget_increase_percent: float = 15.0
    max_budget_decrease_percent: float = 20.0
    max_daily_budget: float = 50000.0
    min_confidence: float = 0.90
    min_conversions: int = 10
    cooldown_hours: int = 24
    conditions: Dict[str, Any] = {}


class AutomationRuleUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None
    max_budget_increase_percent: Optional[float] = None
    max_budget_decrease_percent: Optional[float] = None
    max_daily_budget: Optional[float] = None
    min_confidence: Optional[float] = None
    min_conversions: Optional[int] = None
    cooldown_hours: Optional[int] = None
    conditions: Optional[Dict[str, Any]] = None


class AutomationRuleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    is_active: bool
    max_budget_increase_percent: float
    max_budget_decrease_percent: float
    max_daily_budget: float
    min_confidence: float
    min_conversions: int
    cooldown_hours: int
    conditions: Dict[str, Any]
    created_at: datetime.datetime
    updated_at: datetime.datetime


# Creative Intelligence & Brand Safety Schemas
class CreativeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    headline: str
    description: str
    call_to_action: str
    format: str
    media_url: Optional[str] = None
    brand_safety_score: float
    brand_safety_issues: List[str] = []
    historical_roas: float
    historical_cpa: float
    status: str
    created_at: datetime.datetime


class CreativeBriefRequest(BaseModel):
    campaign_id: Optional[str] = None
    objective: str = "Scale conversions for winning audience"
    target_audience: str = "D2C E-commerce Shoppers aged 25-45"
    key_value_propositions: List[str] = []


class CreativeBriefResponse(BaseModel):
    brief_id: str
    campaign_id: Optional[str] = None
    angle_name: str
    target_audience: str
    suggested_headlines: List[str]
    suggested_hooks: List[str]
    suggested_body_copy: List[str]
    suggested_cta: str
    format_recommendation: str
    historical_winning_patterns: List[str]
    brand_safety_cleared: bool
    brand_safety_score: float
    brand_safety_notes: List[str] = []
    confidence: float


class BrandSafetyAuditResponse(BaseModel):
    is_approved: bool
    safety_score: float
    issues_found: List[str] = []
    risk_level: str
    recommendations: List[str] = []


# Reports Schemas
class ReportGenerateRequest(BaseModel):
    report_type: Literal["WEEKLY_ATTRIBUTION", "EXECUTIVE_SUMMARY", "ANOMALY_AUDIT"] = "WEEKLY_ATTRIBUTION"
    title: Optional[str] = "Autonomous Marketing Operations Report"
    days_back: int = 7


class ReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    report_type: str
    title: str
    period_start: datetime.date
    period_end: datetime.date
    observed_data: Dict[str, Any]
    ai_analysis: str
    recommendations_summary: str
    actions_summary: str
    markdown_content: str
    created_at: datetime.datetime


# Campaign Memory Schemas
class CampaignMemoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    campaign_id: Optional[str] = None
    topic: str
    insight: str
    confidence: float
    evidence_data: Dict[str, Any]
    verified_count: int
    created_at: datetime.datetime


# Audit Log Schemas
class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    actor_id: Optional[str] = None
    actor_email: str
    actor_role: str
    action_type: str
    resource_type: str
    resource_id: Optional[str] = None
    before_state: Optional[Dict[str, Any]] = None
    after_state: Optional[Dict[str, Any]] = None
    reason: str
    ip_address: Optional[str] = None
    request_id: Optional[str] = None
    pipeline_run_id: Optional[str] = None
    created_at: datetime.datetime


# Kill Switch Schemas
class KillSwitchToggleRequest(BaseModel):
    level: Literal["ORGANIZATION", "CAMPAIGN"] = "ORGANIZATION"
    campaign_id: Optional[str] = None
    enabled: bool
    reason: str


class KillSwitchStatusResponse(BaseModel):
    global_kill_switch: bool
    organization_kill_switch: bool
    active_campaign_kill_switches: List[str]
    locked_actions_count: int
    message: str


# Observability & Pipeline Traces
class PipelineTraceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    pipeline_name: str
    task_token: str
    status: str
    duration_ms: int
    records_processed: int
    llm_calls_count: int
    estimated_tokens: int
    estimated_cost_usd: float
    trace_data: Dict[str, Any]
    error_message: Optional[str] = None
    started_at: datetime.datetime
    finished_at: Optional[datetime.datetime] = None


class HealthCheckResponse(BaseModel):
    status: str
    environment: str
    execution_mode: str
    database_connected: bool
    rocketride_connected: bool
    ollama_connected: bool
    ollama_model: str
    version: str = "1.0.0"
    timestamp: datetime.datetime
