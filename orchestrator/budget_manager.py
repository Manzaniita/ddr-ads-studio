from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from orchestrator.config import settings

FREE_PROVIDERS = {
    "gemini_free",
    "groq_free",
    "openrouter_free",
    "edge-tts",
    "groq_whisper_free",
    "pollinations",
    "huggingface_free",
    "colab_comfyui",
    "github_actions_remotion",
    "local_deterministic",
}


class BudgetExceededError(RuntimeError):
    """Raised when an agent tries to exceed the configured budget or use a paid provider."""


class BudgetManager:
    def __init__(self, project_slug: str, max_budget_usd: float | None = None) -> None:
        self.project_slug = project_slug
        self.max_budget_usd = (
            settings.max_budget_usd_per_ad if max_budget_usd is None else max_budget_usd
        )
        self.spent_usd: float = 0.0
        self.events: list[dict[str, Any]] = []
        self.ledger_path: Path = settings.logs_dir / "cost_ledger.jsonl"

    def authorize(
        self,
        agent_id: str,
        provider: str,
        model: str,
        estimated_cost_usd: float = 0.0,
        tokens_in: int = 0,
        tokens_out: int = 0,
    ) -> dict[str, Any]:
        if not settings.allow_paid_providers and provider not in FREE_PROVIDERS and estimated_cost_usd > 0:
            raise BudgetExceededError(
                f"Proveedor pago '{provider}' bloqueado por política $0 (ALLOW_PAID_PROVIDERS=false)."
            )

        if self.spent_usd + estimated_cost_usd > self.max_budget_usd + 1e-9:
            raise BudgetExceededError(
                f"Presupuesto excedido para '{self.project_slug}': "
                f"${self.spent_usd + estimated_cost_usd:.4f} > ${self.max_budget_usd:.4f}"
            )

        self.spent_usd += estimated_cost_usd
        event = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "project_slug": self.project_slug,
            "agent_id": agent_id,
            "provider": provider,
            "model": model,
            "tokens_in": tokens_in,
            "tokens_out": tokens_out,
            "cost_usd": round(estimated_cost_usd, 6),
            "cumulative_usd": round(self.spent_usd, 6),
        }
        self.events.append(event)
        with self.ledger_path.open("a", encoding="utf-8") as fp:
            fp.write(json.dumps(event, ensure_ascii=False) + "\n")
        return event

    def summary(self) -> dict[str, Any]:
        return {
            "project_slug": self.project_slug,
            "budget_cap_usd": self.max_budget_usd,
            "spent_usd": round(self.spent_usd, 6),
            "remaining_usd": round(max(0.0, self.max_budget_usd - self.spent_usd), 6),
            "allow_paid_providers": settings.allow_paid_providers,
            "total_calls": len(self.events),
            "providers_used": sorted({e["provider"] for e in self.events}),
        }

    @classmethod
    def global_summary(cls) -> dict[str, Any]:
        ledger_path = settings.logs_dir / "cost_ledger.jsonl"
        events: list[dict[str, Any]] = []
        if ledger_path.exists():
            for line in ledger_path.read_text(encoding="utf-8").splitlines():
                if line.strip():
                    try:
                        events.append(json.loads(line))
                    except json.JSONDecodeError:
                        continue
        total_spent = sum(float(e.get("cost_usd", 0.0)) for e in events)
        by_provider: dict[str, dict[str, Any]] = {}
        for e in events:
            prov = e.get("provider", "unknown")
            entry = by_provider.setdefault(prov, {"calls": 0, "cost_usd": 0.0, "tokens": 0})
            entry["calls"] += 1
            entry["cost_usd"] = round(entry["cost_usd"] + float(e.get("cost_usd", 0.0)), 6)
            entry["tokens"] += int(e.get("tokens_in", 0)) + int(e.get("tokens_out", 0))
        return {
            "total_spent_usd": round(total_spent, 6),
            "budget_cap_per_ad_usd": settings.max_budget_usd_per_ad,
            "allow_paid_providers": settings.allow_paid_providers,
            "total_calls": len(events),
            "by_provider": by_provider,
            "free_tiers": [
                {"name": "Google Gemini AI Studio", "status": "configured" if settings.gemini_api_key else "missing_key", "cost": "$0.00"},
                {"name": "Groq LLM + Whisper", "status": "configured" if settings.groq_api_key else "missing_key", "cost": "$0.00"},
                {"name": "Microsoft Edge-TTS (es-AR)", "status": "ready", "cost": "$0.00"},
                {"name": "GitHub Actions Cloud Render", "status": "configured" if settings.github_token else "ready_manual", "cost": "$0.00 (2000 min/mes)"},
                {"name": "Pollinations / HF / Colab GPU", "status": "ready", "cost": "$0.00"},
            ],
        }
