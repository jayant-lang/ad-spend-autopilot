import datetime
import enum
import uuid
from typing import Any, Dict, List, Optional
from sqlalchemy import (
    Boolean, DateTime, Float, ForeignKey, Integer, String, Text, JSON, func, Enum
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


# Enums
class OrgTier(str, enum.Enum):
    STARTER = "STARTER"
    GROWTH = "GROWTH"
    ENTERPRISE = "ENTERPRISE"


class UserRole(str, enum.Enum):
    OWNER = "OWNER"
    ADMIN = "ADMIN"
    MARKETING_MANAGER = "MARKETING_MANAGER"
    ANALYST = "ANALYST"
    VIEWER = "VIEWER"


class PlatformType(str, enum.Enum):
    META = "meta"
    GOOGLE = "google"
    TIKTOK = "tiktok"
    LINKEDIN = "linkedin"
    MOCK = "mock"


class CampaignStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    PAUSED = "PAUSED"
    ARCHIVED = "ARCHIVED"


class PerformanceStatus(str, enum.Enum):
    WINNING = "WINNING"
    STABLE = "STABLE"
    UNDERPERFORMING = "UNDERPERFORMING"
    ANOMALY = "ANOMALY"
    PAUSED = "PAUSED"


class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class ActionType(str, enum.Enum):
    INCREASE_BUDGET = "INCREASE_BUDGET"
    DECREASE_BUDGET = "DECREASE_BUDGET"
    PAUSE_CAMPAIGN = "PAUSE_CAMPAIGN"
    RESUME_CAMPAIGN = "RESUME_CAMPAIGN"
    NEW_CREATIVE_BRIEF = "NEW_CREATIVE_BRIEF"
    EMERGENCY_LOCK = "EMERGENCY_LOCK"


class ApprovalStatus(str, enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    EDITED = "EDITED"
    DEFERRED = "DEFERRED"


class ExecutionStatus(str, enum.Enum):
    SIMULATED_SUCCESS = "SIMULATED_SUCCESS"
    LIVE_SUCCESS = "LIVE_SUCCESS"
    FAILED = "FAILED"
    BLOCKED_POLICY = "BLOCKED_POLICY"
    BLOCKED_KILL_SWITCH = "BLOCKED_KILL_SWITCH"


# Database Models
class Organization(Base):
    __tablename__ = "organizations"

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    tier: Mapped[str] = mapped_column(String(50), default="GROWTH", nullable=False)
    kill_switch_enabled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    settings: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    users: Mapped[List["User"]] = relationship("User", back_populates="organization", cascade="all, delete-orphan")
    campaigns: Mapped[List["Campaign"]] = relationship("Campaign", back_populates="organization", cascade="all, delete-orphan")


class User(Base):
    __tablename__ = "users"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    role: Mapped[str] = mapped_column(String(50), default="MARKETING_MANAGER", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_login_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    organization: Mapped["Organization"] = relationship("Organization", back_populates="users")


class Campaign(Base):
    __tablename__ = "campaigns"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    external_id: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    platform: Mapped[str] = mapped_column(String(50), default="meta", index=True, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="ACTIVE", index=True, nullable=False)
    objective: Mapped[str] = mapped_column(String(50), default="CONVERSIONS", nullable=False)
    daily_budget: Mapped[float] = mapped_column(Float, default=1000.0, nullable=False)
    target_cpa: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    target_roas: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    currency: Mapped[str] = mapped_column(String(10), default="INR", nullable=False)
    performance_status: Mapped[str] = mapped_column(String(50), default="STABLE", index=True, nullable=False)
    kill_switch_enabled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    last_optimized_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    organization: Mapped["Organization"] = relationship("Organization", back_populates="campaigns")
    metrics: Mapped[List["CampaignMetric"]] = relationship("CampaignMetric", back_populates="campaign", cascade="all, delete-orphan")
    recommendations: Mapped[List["Recommendation"]] = relationship("Recommendation", back_populates="campaign", cascade="all, delete-orphan")


class Creative(Base):
    __tablename__ = "creatives"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    headline: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    call_to_action: Mapped[str] = mapped_column(String(100), default="Shop Now", nullable=False)
    format: Mapped[str] = mapped_column(String(50), default="IMAGE", nullable=False)
    media_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    brand_safety_score: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    brand_safety_issues: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    historical_roas: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    historical_cpa: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="APPROVED", nullable=False)


class CampaignMetric(Base):
    __tablename__ = "campaign_metrics"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    campaign_id: Mapped[str] = mapped_column(String(36), ForeignKey("campaigns.id", ondelete="CASCADE"), index=True, nullable=False)
    date: Mapped[datetime.date] = mapped_column(DateTime(timezone=False), index=True, nullable=False)
    spend: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    impressions: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    clicks: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    conversions: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    revenue: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    roas: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    cpa: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    cpc: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    ctr: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    pacing_rate: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)

    campaign: Mapped["Campaign"] = relationship("Campaign", back_populates="metrics")


class Recommendation(Base):
    __tablename__ = "recommendations"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    campaign_id: Mapped[str] = mapped_column(String(36), ForeignKey("campaigns.id", ondelete="CASCADE"), index=True, nullable=False)
    action_type: Mapped[str] = mapped_column(String(50), nullable=False)
    current_budget: Mapped[float] = mapped_column(Float, nullable=False)
    proposed_budget: Mapped[float] = mapped_column(Float, nullable=False)
    change_percent: Mapped[float] = mapped_column(Float, nullable=False)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    risk_level: Mapped[str] = mapped_column(String(20), default="LOW", nullable=False)
    reason: Mapped[str] = mapped_column(Text, nullable=False)
    evidence: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    requires_human_approval: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    policy_status: Mapped[str] = mapped_column(String(50), default="PENDING", nullable=False)
    policy_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="PENDING", index=True, nullable=False)
    pipeline_run_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    campaign: Mapped["Campaign"] = relationship("Campaign", back_populates="recommendations")
    approval: Mapped[Optional["Approval"]] = relationship("Approval", back_populates="recommendation", uselist=False)


class Approval(Base):
    __tablename__ = "approvals"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    recommendation_id: Mapped[str] = mapped_column(String(36), ForeignKey("recommendations.id", ondelete="CASCADE"), unique=True, nullable=False)
    campaign_id: Mapped[str] = mapped_column(String(36), ForeignKey("campaigns.id", ondelete="CASCADE"), index=True, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="PENDING", index=True, nullable=False)
    requested_budget: Mapped[float] = mapped_column(Float, nullable=False)
    approved_budget: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    reviewed_by_user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    reviewed_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    recommendation: Mapped["Recommendation"] = relationship("Recommendation", back_populates="approval")


class Action(Base):
    __tablename__ = "actions"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    campaign_id: Mapped[str] = mapped_column(String(36), ForeignKey("campaigns.id", ondelete="CASCADE"), index=True, nullable=False)
    recommendation_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    approval_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    action_type: Mapped[str] = mapped_column(String(50), nullable=False)
    idempotency_key: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    before_state: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    after_state: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    execution_mode: Mapped[str] = mapped_column(String(20), default="dry_run", nullable=False)
    execution_status: Mapped[str] = mapped_column(String(50), default="SIMULATED_SUCCESS", nullable=False)
    executed_by: Mapped[str] = mapped_column(String(50), default="AUTONOMOUS_POLICY", nullable=False)
    reason: Mapped[str] = mapped_column(Text, nullable=False)
    confidence: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    pipeline_run_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    executed_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class AutomationRule(Base):
    __tablename__ = "automation_rules"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    max_budget_increase_percent: Mapped[float] = mapped_column(Float, default=15.0, nullable=False)
    max_budget_decrease_percent: Mapped[float] = mapped_column(Float, default=20.0, nullable=False)
    max_daily_budget: Mapped[float] = mapped_column(Float, default=50000.0, nullable=False)
    min_confidence: Mapped[float] = mapped_column(Float, default=0.90, nullable=False)
    min_conversions: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    cooldown_hours: Mapped[int] = mapped_column(Integer, default=24, nullable=False)
    conditions: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class CampaignMemory(Base):
    __tablename__ = "campaign_memory"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    campaign_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    topic: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    insight: Mapped[str] = mapped_column(Text, nullable=False)
    confidence: Mapped[float] = mapped_column(Float, default=0.9, nullable=False)
    evidence_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    verified_count: Mapped[int] = mapped_column(Integer, default=1, nullable=False)


class Report(Base):
    __tablename__ = "reports"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    report_type: Mapped[str] = mapped_column(String(50), default="WEEKLY_ATTRIBUTION", nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    period_start: Mapped[datetime.date] = mapped_column(DateTime(timezone=False), nullable=False)
    period_end: Mapped[datetime.date] = mapped_column(DateTime(timezone=False), nullable=False)
    observed_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    ai_analysis: Mapped[str] = mapped_column(Text, nullable=False)
    recommendations_summary: Mapped[str] = mapped_column(Text, nullable=False)
    actions_summary: Mapped[str] = mapped_column(Text, nullable=False)
    markdown_content: Mapped[str] = mapped_column(Text, nullable=False)


class Alert(Base):
    __tablename__ = "alerts"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    campaign_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    severity: Mapped[str] = mapped_column(String(20), default="WARNING", nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    anomaly_type: Mapped[str] = mapped_column(String(100), default="METRIC_ANOMALY", nullable=False)
    is_action_locked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_resolved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    actor_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    actor_email: Mapped[str] = mapped_column(String(255), default="system@autopilot.ai", nullable=False)
    actor_role: Mapped[str] = mapped_column(String(50), default="SYSTEM", nullable=False)
    action_type: Mapped[str] = mapped_column(String(100), nullable=False)
    resource_type: Mapped[str] = mapped_column(String(50), nullable=False)
    resource_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    before_state: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    after_state: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    reason: Mapped[str] = mapped_column(Text, nullable=False)
    ip_address: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    request_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    pipeline_run_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)


class PipelineTrace(Base):
    __tablename__ = "pipeline_traces"

    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False)
    pipeline_name: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    task_token: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="COMPLETED", nullable=False)
    duration_ms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    records_processed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    llm_calls_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    estimated_tokens: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    estimated_cost_usd: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    trace_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    started_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    finished_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
