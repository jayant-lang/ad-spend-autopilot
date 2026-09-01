import json
import os
import pytest
from app.rocketride.pipeline_runner import pipeline_runner


PIPELINES = [
    "campaign_ingestion.pipe",
    "campaign_analysis.pipe",
    "optimization.pipe",
    "creative_intelligence.pipe",
    "weekly_report.pipe",
    "anomaly_detection.pipe",
]


def test_rocketride_pipeline_files_exist_and_conform_to_rules():
    """Validate that all required RocketRide .pipe files exist and adhere to structure rules."""
    pipelines_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "pipelines"))

    guids_seen = set()

    for pipe_file in PIPELINES:
        path = os.path.join(pipelines_dir, pipe_file)
        assert os.path.exists(path), f"Missing pipeline file: {pipe_file}"

        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)

        # 1. Field ordering rule: 'components' must be first key
        keys = list(data.keys())
        assert keys[0] == "components", f"Pipeline {pipe_file} must have 'components' as first field."

        # 2. 'project_id' must be literal unique GUID
        project_id = data.get("project_id")
        assert project_id is not None, f"Pipeline {pipe_file} missing 'project_id'."
        assert "${" not in project_id, f"Pipeline {pipe_file} project_id cannot use variable substitution."
        assert project_id not in guids_seen, f"Pipeline {pipe_file} has duplicate project_id {project_id}."
        guids_seen.add(project_id)

        # 3. 'version' and 'viewport' present at bottom
        assert data.get("version") == 1
        assert "viewport" in data

        # 4. Validate components have valid providers and IDs
        components = data["components"]
        assert len(components) > 0
        comp_ids = set()
        for c in components:
            assert "id" in c
            assert "provider" in c
            assert c["id"] not in comp_ids, f"Duplicate component ID {c['id']} in {pipe_file}"
            comp_ids.add(c["id"])


@pytest.mark.asyncio
async def test_rocketride_pipeline_runner_execution(test_db, test_org_a):
    """Test running a pipeline through the RocketRide pipeline runner."""
    trace = await pipeline_runner.run_pipeline(
        db=test_db,
        pipeline_filename="campaign_ingestion.pipe",
        input_data={"records_count": 5},
        organization_id=test_org_a.id,
    )

    assert trace.id is not None
    assert trace.status == "COMPLETED"
    assert trace.pipeline_name == "campaign_ingestion.pipe"
    assert trace.records_processed == 5
    assert "events" in trace.trace_data
