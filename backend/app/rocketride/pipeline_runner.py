import os
from typing import Any, Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import PipelineTrace
from app.rocketride.client_bridge import rocketride_bridge


class PipelineRunner:
    """Coordinates execution of named .pipe pipelines and persists observability traces."""

    PIPELINES_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "pipelines"))

    @classmethod
    def get_pipe_path(cls, filename: str) -> str:
        """Resolve absolute path to pipeline file."""
        return os.path.join(cls.PIPELINES_DIR, filename)

    @classmethod
    async def run_pipeline(
        cls,
        db: AsyncSession,
        pipeline_filename: str,
        input_data: Dict[str, Any],
        organization_id: str,
    ) -> PipelineTrace:
        """Execute a .pipe pipeline and record trace in database."""
        pipe_path = cls.get_pipe_path(pipeline_filename)
        if not os.path.exists(pipe_path):
            # Fallback to current directory or .rocketride/pipelines
            pipe_path = os.path.join(".rocketride", "pipelines", pipeline_filename)

        execution_result = await rocketride_bridge.execute_pipe(
            pipe_path=pipe_path,
            input_data=input_data,
            organization_id=organization_id,
        )

        trace = PipelineTrace(
            organization_id=organization_id,
            pipeline_name=pipeline_filename,
            task_token=execution_result["task_token"],
            status=execution_result["status"],
            duration_ms=execution_result["duration_ms"],
            records_processed=execution_result["records_processed"],
            llm_calls_count=execution_result["llm_calls_count"],
            estimated_tokens=execution_result["estimated_tokens"],
            estimated_cost_usd=execution_result["estimated_cost_usd"],
            trace_data=execution_result["trace_data"],
            error_message=None,
        )
        db.add(trace)
        await db.commit()
        await db.refresh(trace)
        return trace


pipeline_runner = PipelineRunner()
