import csv
import io
from typing import Any, Dict, List, Tuple
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import Campaign, CampaignMetric
from app.rocketride.pipeline_runner import pipeline_runner


class IngestionService:
    """Validates, sanitizes, and normalizes marketing data batches."""

    @staticmethod
    def parse_csv_content(content_str: str) -> Tuple[List[Dict[str, Any]], List[str]]:
        """Parse and validate CSV data."""
        records: List[Dict[str, Any]] = []
        errors: List[str] = []

        reader = csv.DictReader(io.StringIO(content_str))
        if not reader.fieldnames:
            return [], ["EMPTY_CSV: The uploaded CSV file contains no headers or rows."]

        required_cols = {"name", "platform", "daily_budget"}
        missing = required_cols - {c.lower().strip() for c in reader.fieldnames}
        if missing:
            return [], [f"MISSING_REQUIRED_COLUMNS: Missing required fields {missing} in CSV header."]

        for row_idx, row in enumerate(reader, start=1):
            try:
                name = row.get("name", "").strip()
                platform = row.get("platform", "meta").strip().lower()
                daily_budget = float(row.get("daily_budget", 1000.0))

                if daily_budget < 0:
                    errors.append(f"Row {row_idx}: Negative budget '{daily_budget}' is invalid.")
                    continue

                records.append({
                    "name": name or f"Campaign #{row_idx}",
                    "platform": platform if platform in ["meta", "google", "tiktok", "linkedin"] else "meta",
                    "daily_budget": daily_budget,
                    "target_cpa": float(row.get("target_cpa", 500.0)) if row.get("target_cpa") else None,
                    "target_roas": float(row.get("target_roas", 2.5)) if row.get("target_roas") else None,
                    "currency": row.get("currency", "INR").strip().upper(),
                    "objective": row.get("objective", "CONVERSIONS").strip().upper(),
                })
            except Exception as e:
                errors.append(f"Row {row_idx}: Malformed numeric value ({e}).")

        return records, errors

    @classmethod
    async def import_batch(
        cls,
        db: AsyncSession,
        organization_id: str,
        campaigns_data: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Process batch ingestion through RocketRide campaign_ingestion.pipe
        and persist to database.
        """
        # Execute RocketRide ingestion pipeline
        trace = await pipeline_runner.run_pipeline(
            db=db,
            pipeline_filename="campaign_ingestion.pipe",
            input_data={"records_count": len(campaigns_data)},
            organization_id=organization_id,
        )

        imported_count = 0
        for data in campaigns_data:
            external_id = data.get("external_id") or f"ext_{data.get('platform', 'meta')[:3]}_{len(data.get('name', ''))}_{imported_count}"
            campaign = Campaign(
                organization_id=organization_id,
                external_id=external_id,
                name=data["name"],
                platform=data.get("platform", "meta"),
                status="ACTIVE",
                objective=data.get("objective", "CONVERSIONS"),
                daily_budget=data.get("daily_budget", 1000.0),
                target_cpa=data.get("target_cpa", 500.0),
                target_roas=data.get("target_roas", 2.5),
                currency=data.get("currency", "INR"),
                performance_status="STABLE",
            )
            db.add(campaign)
            imported_count += 1

        await db.commit()

        return {
            "imported_count": imported_count,
            "pipeline_task_token": trace.task_token,
            "pipeline_status": trace.status,
            "duration_ms": trace.duration_ms,
        }


ingestion_service = IngestionService()
