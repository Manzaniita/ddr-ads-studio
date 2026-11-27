from __future__ import annotations

import re
from datetime import datetime
from typing import Any
from urllib.parse import urlparse

from integrations.remotion.cloud_dispatcher import dispatch_github_cloud_render
from orchestrator.config import settings
from orchestrator.workflow_engine import WorkflowEngine


def slugify_url(url: str) -> str:
    parsed = urlparse(url)
    path = parsed.path.strip("/").split("/")[-1] or "ddr-producto"
    slug = re.sub(r"[^a-z0-9]+", "-", path.lower()).strip("-")
    if not slug:
        slug = f"ddr-ad-{datetime.now().strftime('%Y%m%d-%H%M')}"
    return slug[:64]


async def produce_ad(
    source_url: str,
    pipeline: str | None = None,
    dry_run: bool = False,
    budget_cap_usd: float | None = None,
    trigger_cloud_render: bool = False,
    compositions: list[str] | None = None,
) -> dict[str, Any]:
    slug = slugify_url(source_url)
    pipeline_name = pipeline or settings.default_pipeline
    engine = WorkflowEngine(
        project_slug=slug,
        source_url=source_url,
        pipeline_name=pipeline_name,
        dry_run=dry_run,
        budget_cap_usd=budget_cap_usd,
    )
    result = await engine.execute()

    if trigger_cloud_render and not dry_run:
        render_res = await dispatch_github_cloud_render(
            project_slug=slug,
            compositions=compositions or ["DDRAdVertical", "DDRAdSquare"],
        )
        result["cloud_render"] = render_res
        engine.tasks.state["cloud_render"] = render_res
        engine.tasks.save()

    return result
