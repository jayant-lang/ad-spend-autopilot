import datetime
import random
import uuid
from typing import Any, Dict, List
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import get_password_hash
from app.models.entities import (
    Action,
    Alert,
    AutomationRule,
    Campaign,
    CampaignMemory,
    CampaignMetric,
    Creative,
    Organization,
    User,
)

PLATFORMS = ["meta", "google", "tiktok", "linkedin"]
CAMPAIGN_THEMES = [
    ("Prospecting - Broad Lookalike 1%", "CONVERSIONS", 2500.0, 420.0, 3.4),
    ("Retargeting - High Intent Cart Abandoners 7D", "CONVERSIONS", 1800.0, 280.0, 4.8),
    ("D2C Video Hook - UGC Creators Batch A", "CONVERSIONS", 3200.0, 310.0, 4.2),
    ("Search Non-Brand - High Intent Keywords", "CONVERSIONS", 4000.0, 520.0, 2.9),
    ("Shopping - Top 20 Best Sellers PMax", "ROAS", 5000.0, 390.0, 3.8),
    ("TikTok Spark Ads - Trend Sound Viral", "CONVERSIONS", 2200.0, 260.0, 4.5),
    ("LinkedIn B2B Growth - Enterprise Decision Makers", "LEADS", 6000.0, 1400.0, 2.2),
    ("Retargeting - Product Viewers 14D", "CONVERSIONS", 1200.0, 480.0, 2.5),
    ("Prospecting - Interest Stacks & Affinities", "CONVERSIONS", 2800.0, 650.0, 1.8),
    ("Top of Funnel - Brand Story Carousel", "TRAFFIC", 1500.0, 750.0, 1.3),
    ("Experimental Bid Cap - Target CPA Scaling", "CONVERSIONS", 3500.0, 340.0, 3.9),
    ("Competitor Conquesting - Exact Match", "CONVERSIONS", 2000.0, 890.0, 1.1),
    ("Holiday Sale Warmup - Early VIP Access", "CONVERSIONS", 4500.0, 310.0, 4.6),
    ("Dynamic Product Ads - Catalog Sales", "ROAS", 3000.0, 360.0, 3.5),
    ("App Install - Universal App Campaign", "APP_INSTALLS", 2500.0, 180.0, 3.1),
    ("Lead Gen Instant Forms - High Volume", "LEADS", 2000.0, 450.0, 2.7),
    ("YouTube In-Stream - 15s Non-Skippable", "AWARENESS", 1800.0, 920.0, 1.2),
    ("Advantage+ Shopping Campaign (ASC)", "CONVERSIONS", 7500.0, 330.0, 4.1),
    ("Underperforming Legacy Creative Adset", "CONVERSIONS", 1500.0, 980.0, 0.9),
    ("Metric Spike Anomaly Testing Adset", "CONVERSIONS", 1000.0, 400.0, 2.5),
]


async def seed_database(db: AsyncSession) -> Dict[str, Any]:
    """Seed comprehensive realistic advertising dataset with 100+ campaigns and non-uniform metrics."""

    # 1. Check if organization already exists
    org_res = await db.execute(select(Organization).where(Organization.slug == "acme-growth"))
    org = org_res.scalar_one_or_none()

    if not org:
        org = Organization(
            name="Acme Performance Growth Lab",
            slug="acme-growth",
            tier="ENTERPRISE",
            kill_switch_enabled=False,
            settings={
                "currency": "INR",
                "max_auto_budget_change": 15.0,
                "timezone": "Asia/Kolkata",
            }
        )
        db.add(org)
        await db.flush()

        # Seed Users
        users = [
            User(
                organization_id=org.id,
                email="admin@adspendautopilot.io",
                hashed_password=get_password_hash("Password@123"),
                full_name="Alex Mercer (Admin)",
                role="OWNER",
                is_active=True,
            ),
            User(
                organization_id=org.id,
                email="manager@adspendautopilot.io",
                hashed_password=get_password_hash("Password@123"),
                full_name="Sarah Jenkins (Marketing Manager)",
                role="MARKETING_MANAGER",
                is_active=True,
            ),
            User(
                organization_id=org.id,
                email="analyst@adspendautopilot.io",
                hashed_password=get_password_hash("Password@123"),
                full_name="Devin Chen (Growth Analyst)",
                role="ANALYST",
                is_active=True,
            ),
            User(
                organization_id=org.id,
                email="viewer@adspendautopilot.io",
                hashed_password=get_password_hash("Password@123"),
                full_name="Jordan Vance (Stakeholder Viewer)",
                role="VIEWER",
                is_active=True,
            ),
        ]
        db.add_all(users)

        # Seed Automation Rules
        rule = AutomationRule(
            organization_id=org.id,
            name="Standard Safety Guardrail (15% Max Auto Increase)",
            is_active=True,
            max_budget_increase_percent=15.0,
            max_budget_decrease_percent=20.0,
            max_daily_budget=50000.0,
            min_confidence=0.90,
            min_conversions=10,
            cooldown_hours=24,
            conditions={"target_roas_multiplier": 1.2},
        )
        db.add(rule)

        # Seed Creatives with realistic varied scores
        creatives = [
            Creative(
                organization_id=org.id,
                name="UGC Founder Story (Winning Angle)",
                headline="How We Scaled Our E-Commerce Revenue by 3x Without Burning Ad Spend",
                description="Real founders explain the transition to autonomous performance marketing. Stop manual budget tweaks and safeguard daily ROAS.",
                call_to_action="Get Started Free",
                format="VIDEO",
                media_url="https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600",
                brand_safety_score=0.984,
                brand_safety_issues=[],
                historical_roas=4.42,
                historical_cpa=286.50,
                status="APPROVED",
            ),
            Creative(
                organization_id=org.id,
                name="Side-by-Side Comparison Carousel",
                headline="Manual Campaign Management vs Autonomous AI Optimization",
                description="See the difference: zero latency bid adjustments, automatic bleed reduction, and total human control over high-risk decisions.",
                call_to_action="Explore Platform",
                format="CAROUSEL",
                media_url="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
                brand_safety_score=0.957,
                brand_safety_issues=[],
                historical_roas=3.78,
                historical_cpa=338.20,
                status="APPROVED",
            ),
            Creative(
                organization_id=org.id,
                name="Flagged Risky Guarantee Copy",
                headline="100% Guaranteed 10x ROI In 48 Hours Or Money Back",
                description="Make thousands overnight risk-free with this secret growth hack that guarantees instant profits.",
                call_to_action="Claim Free Money",
                format="IMAGE",
                media_url="https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=600",
                brand_safety_score=0.245,
                brand_safety_issues=["Prohibited absolute guarantee claim.", "Prohibited rapid wealth generation claim."],
                historical_roas=0.82,
                historical_cpa=1120.0,
                status="REJECTED_BRAND_SAFETY",
            ),
        ]
        db.add_all(creatives)

    # 2. Seed 100+ Campaigns if less than 100 exist
    cmp_count_res = await db.execute(select(Campaign).where(Campaign.organization_id == org.id))
    existing_campaigns = list(cmp_count_res.scalars().all())

    if len(existing_campaigns) < 100:
        campaigns_to_add = []
        metrics_to_add = []
        start_idx = len(existing_campaigns) + 1
        target_count = 105

        today = datetime.date.today()

        for i in range(start_idx, target_count + 1):
            theme = CAMPAIGN_THEMES[(i - 1) % len(CAMPAIGN_THEMES)]
            platform = PLATFORMS[(i - 1) % len(PLATFORMS)]
            name = f"{theme[0]} #{i}"
            daily_budget = theme[2] + random.randint(-250, 480)
            target_cpa = round(theme[3] * random.uniform(0.92, 1.08), 2)
            target_roas = round(theme[4] * random.uniform(0.95, 1.05), 2)

            # Assign performance state
            if i % 10 == 0:
                perf_status = "ANOMALY"
            elif theme[4] >= 3.5:
                perf_status = "WINNING"
            elif theme[4] <= 1.2:
                perf_status = "UNDERPERFORMING"
            else:
                perf_status = "STABLE"

            campaign = Campaign(
                organization_id=org.id,
                external_id=f"{platform[:3]}_cmp_{i:04d}",
                name=name,
                platform=platform,
                status="ACTIVE" if i % 25 != 0 else "PAUSED",
                objective=theme[1],
                daily_budget=float(daily_budget),
                target_cpa=target_cpa,
                target_roas=target_roas,
                currency="INR",
                performance_status=perf_status,
                kill_switch_enabled=False,
                last_optimized_at=datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=random.randint(1, 10)),
            )
            campaigns_to_add.append(campaign)

        db.add_all(campaigns_to_add)
        await db.flush()

        # Generate 14 days of realistic daily metrics for each newly added campaign
        for campaign in campaigns_to_add:
            for day_offset in range(14, -1, -1):
                metric_date = today - datetime.timedelta(days=day_offset)
                budget = campaign.daily_budget

                if campaign.performance_status == "ANOMALY" and day_offset == 0:
                    # Metric spike: spend 3.8x - 4.5x daily budget with 0 conversions
                    spend = budget * random.uniform(3.8, 4.5)
                    impressions = int(spend * random.uniform(12.5, 17.5))
                    clicks = int(impressions * random.uniform(0.011, 0.019))
                    conversions = 0
                    revenue = 0.0
                elif campaign.performance_status == "WINNING":
                    spend = budget * random.uniform(0.91, 1.06)
                    impressions = int(spend * random.uniform(21.0, 31.0))
                    clicks = int(impressions * random.uniform(0.026, 0.046))
                    cpa = campaign.target_cpa * random.uniform(0.64, 0.84)
                    conversions = max(1, int(spend / cpa))
                    roas = campaign.target_roas * random.uniform(1.06, 1.38)
                    revenue = spend * roas
                elif campaign.performance_status == "UNDERPERFORMING":
                    spend = budget * random.uniform(0.94, 1.05)
                    impressions = int(spend * random.uniform(14.5, 21.5))
                    clicks = int(impressions * random.uniform(0.007, 0.014))
                    cpa = campaign.target_cpa * random.uniform(1.42, 2.15)
                    conversions = max(0, int(spend / cpa))
                    roas = campaign.target_roas * random.uniform(0.48, 0.74)
                    revenue = spend * roas
                else:  # STABLE
                    spend = budget * random.uniform(0.89, 1.03)
                    impressions = int(spend * random.uniform(17.5, 25.5))
                    clicks = int(impressions * random.uniform(0.014, 0.029))
                    cpa = campaign.target_cpa * random.uniform(0.88, 1.12)
                    conversions = max(1, int(spend / cpa))
                    roas = campaign.target_roas * random.uniform(0.91, 1.14)
                    revenue = spend * roas

                cpc = (spend / clicks) if clicks > 0 else 0.0
                ctr = (clicks / impressions * 100.0) if impressions > 0 else 0.0
                calc_cpa = (spend / conversions) if conversions > 0 else spend
                calc_roas = (revenue / spend) if spend > 0 else 0.0

                m = CampaignMetric(
                    organization_id=org.id,
                    campaign_id=campaign.id,
                    date=metric_date,
                    spend=round(spend, 2),
                    impressions=impressions,
                    clicks=clicks,
                    conversions=conversions,
                    revenue=round(revenue, 2),
                    roas=round(calc_roas, 2),
                    cpa=round(calc_cpa, 2),
                    cpc=round(cpc, 2),
                    ctr=round(ctr, 2),
                    pacing_rate=round(spend / budget, 2) if budget > 0 else 1.0,
                )
                metrics_to_add.append(m)

        db.add_all(metrics_to_add)

        # Seed Campaign Memory Knowledge Items
        memories = [
            CampaignMemory(
                organization_id=org.id,
                topic="AUDIENCE_LOOKALIKE_ELASTICITY",
                insight="1% Lookalike audiences on Meta in India consistently sustain ROAS above 3.5x up to ₹7,500 daily spend.",
                confidence=0.962,
                evidence_data={"avg_roas": 3.74, "sample_size": 28},
                verified_count=14,
            ),
            CampaignMemory(
                organization_id=org.id,
                topic="CREATIVE_UGC_FORMAT",
                insight="UGC creator video assets produce 38% lower CPA compared to static banners across tier-1 urban demographics.",
                confidence=0.945,
                evidence_data={"ugc_cpa": 282.40, "static_cpa": 458.10},
                verified_count=9,
            ),
            CampaignMemory(
                organization_id=org.id,
                topic="WEEKEND_PACING_BEHAVIOR",
                insight="Conversion velocity peaks between Friday 7 PM and Sunday 11 PM with a 22% higher conversion rate.",
                confidence=0.918,
                evidence_data={"weekend_cvr": 0.0384, "weekday_cvr": 0.0289},
                verified_count=16,
            ),
        ]
        db.add_all(memories)

        await db.commit()

    # Final count check
    total_cmp = await db.execute(select(func.count(Campaign.id)).where(Campaign.organization_id == org.id))
    count = total_cmp.scalar_one()

    return {
        "organization": org.name,
        "organization_id": org.id,
        "total_campaigns": count,
        "admin_email": "admin@adspendautopilot.io",
        "demo_password": "Password@123",
        "message": f"Successfully initialized database with {count} realistic campaigns across Meta, Google, TikTok, and LinkedIn.",
    }
