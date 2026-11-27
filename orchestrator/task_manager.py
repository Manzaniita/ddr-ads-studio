from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from orchestrator.config import settings


class TaskManager:
    """Persists project state and per-agent execution telemetry for CLI & Dashboard."""

    def __init__(self, project_slug: str, source_url: str, pipeline: str) -> None:
        self.project_slug = project_slug
        self.project_dir: Path = settings.projects_dir / project_slug
        self.state_path: Path = self.project_dir / "state.json"
        self._init_folders()
        self.state: dict[str, Any] = {
            "project_slug": project_slug,
            "source_url": source_url,
            "pipeline": pipeline,
            "status": "running",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
            "agents": {},
            "deliverables": {},
            "cloud_render": {"status": "not_triggered", "target": settings.render_target},
        }
        self.save()

    def _init_folders(self) -> None:
        for sub in [
            "research",
            "scripts",
            "storyboard",
            "assets",
            "audio",
            "timeline",
            "renders",
            "qa",
            "delivery",
        ]:
            (self.project_dir / sub).mkdir(parents=True, exist_ok=True)

    def update_agent(
        self,
        agent_id: str,
        name: str,
        group: str,
        status: str,
        provider: str = "local_deterministic",
        deliverable: str | None = None,
        note: str = "",
    ) -> None:
        self.state["agents"][agent_id] = {
            "id": agent_id,
            "name": name,
            "group": group,
            "status": status,
            "provider": provider,
            "deliverable": deliverable,
            "note": note,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        if deliverable:
            self.state["deliverables"][agent_id] = deliverable
        self.state["updated_at"] = datetime.now(timezone.utc).isoformat()
        self.save()

    def finish(self, status: str, budget_summary: dict[str, Any]) -> None:
        self.state["status"] = status
        self.state["budget"] = budget_summary
        self.state["updated_at"] = datetime.now(timezone.utc).isoformat()
        self.save()

    def save(self) -> None:
        self.state_path.write_text(
            json.dumps(self.state, ensure_ascii=False, indent=2), encoding="utf-8"
        )
