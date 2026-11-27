from __future__ import annotations

import json
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Any

from orchestrator.budget_manager import BudgetManager
from orchestrator.config import settings
from orchestrator.llm_router import FreeTierLLMRouter


class StudioAgent(ABC):
    agent_id: str = ""
    name: str = ""
    group: str = ""
    skill_name: str = ""
    description: str = ""

    def __init__(self, router: FreeTierLLMRouter, budget: BudgetManager) -> None:
        self.router = router
        self.budget = budget

    def load_skill_prompt(self) -> str:
        if not self.skill_name:
            return f"Eres {self.name} en DDR Ads Studio. Responde siempre en JSON estricto."
        skill_file: Path = settings.skills_dir / self.skill_name / "SKILL.md"
        if skill_file.exists():
            return (
                f"Eres {self.name} ({self.agent_id}) de DDR Ads Studio para DDR Computación.\n"
                f"Sigue estas reglas de tu skill especializada:\n\n"
                f"{skill_file.read_text(encoding='utf-8')}\n\n"
                f"Responde EXCLUSIVAMENTE con un objeto JSON válido en español."
            )
        return f"Eres {self.name} en DDR Ads Studio. Responde exclusivamente en JSON válido."

    def save_json(self, project_dir: Path, rel_path: str, data: dict[str, Any]) -> str:
        target = project_dir / rel_path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        return rel_path

    def save_text(self, project_dir: Path, rel_path: str, content: str) -> str:
        target = project_dir / rel_path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        return rel_path

    @abstractmethod
    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        raise NotImplementedError
