from __future__ import annotations

from pathlib import Path
from typing import Any

import yaml

from agents.registry import AGENT_REGISTRY
from orchestrator.budget_manager import BudgetManager
from orchestrator.config import settings
from orchestrator.llm_router import FreeTierLLMRouter
from orchestrator.retry_manager import RetryManager
from orchestrator.task_manager import TaskManager


class WorkflowEngine:
    def __init__(
        self,
        project_slug: str,
        source_url: str,
        pipeline_name: str,
        dry_run: bool = False,
        budget_cap_usd: float | None = None,
    ) -> None:
        self.project_slug = project_slug
        self.source_url = source_url
        self.pipeline_name = pipeline_name
        self.dry_run = dry_run
        self.budget = BudgetManager(project_slug, max_budget_usd=budget_cap_usd)
        self.router = FreeTierLLMRouter(self.budget, dry_run=dry_run)
        self.retry = RetryManager()
        self.tasks = TaskManager(project_slug, source_url, pipeline_name)

    def load_pipeline(self) -> dict[str, Any]:
        pipeline_file: Path = settings.pipelines_dir / self.pipeline_name / "pipeline.yaml"
        if not pipeline_file.exists():
            raise FileNotFoundError(f"Pipeline no encontrado: {pipeline_file}")
        return yaml.safe_load(pipeline_file.read_text(encoding="utf-8"))

    async def execute(self) -> dict[str, Any]:
        pipeline_cfg = self.load_pipeline()
        context: dict[str, Any] = {
            "project_slug": self.project_slug,
            "project_dir": self.tasks.project_dir,
            "source_url": self.source_url,
            "pipeline": pipeline_cfg,
            "dry_run": self.dry_run,
            "artifacts": {},
        }

        for stage in pipeline_cfg.get("stages", []):
            for agent_id in stage.get("agents", []):
                agent_cls = AGENT_REGISTRY[agent_id]
                agent = agent_cls(router=self.router, budget=self.budget)
                provider, _ = self.router.active_provider()
                self.tasks.update_agent(
                    agent_id=agent.agent_id,
                    name=agent.name,
                    group=agent.group,
                    status="running",
                    provider=provider,
                )
                try:
                    result = await self.retry.run(
                        label=agent.agent_id,
                        fn=lambda a=agent: a.run(context),
                    )
                    context["artifacts"][agent.agent_id] = result
                    self.tasks.update_agent(
                        agent_id=agent.agent_id,
                        name=agent.name,
                        group=agent.group,
                        status="done",
                        provider=result.get("_provider", provider),
                        deliverable=result.get("_deliverable"),
                        note=result.get("_note", "OK"),
                    )
                except Exception as exc:
                    self.tasks.update_agent(
                        agent_id=agent.agent_id,
                        name=agent.name,
                        group=agent.group,
                        status="failed",
                        provider=provider,
                        note=str(exc),
                    )
                    self.tasks.finish("failed", self.budget.summary())
                    raise

        self.tasks.finish("completed", self.budget.summary())
        return {
            "project_slug": self.project_slug,
            "project_dir": str(self.tasks.project_dir),
            "status": "completed",
            "budget": self.budget.summary(),
            "deliverables": self.tasks.state["deliverables"],
        }
