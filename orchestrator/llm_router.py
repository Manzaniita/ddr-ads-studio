from __future__ import annotations

import json
import re
from typing import Any

import httpx

from orchestrator.budget_manager import BudgetManager
from orchestrator.config import settings


def _extract_json_block(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    fence = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", cleaned, re.DOTALL)
    if fence:
        cleaned = fence.group(1)
    else:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            cleaned = cleaned[start : end + 1]
    return json.loads(cleaned)


class FreeTierLLMRouter:
    """
    Routes agent prompts exclusively to configured free-tier cloud LLMs:
      1. Google Gemini API (AI Studio free tier)
      2. Groq API (free tier)
      3. OpenRouter (:free models)
    If no API key is configured or dry_run=True, returns None so agents use their
    structured deterministic generator without failing or spending tokens.
    """

    def __init__(self, budget: BudgetManager, dry_run: bool = False) -> None:
        self.budget = budget
        self.dry_run = dry_run

    def configured_providers(self) -> list[tuple[str, str]]:
        if self.dry_run:
            return [("local_deterministic", "dry-run-template")]
        providers: list[tuple[str, str]] = []
        if settings.gemini_api_key:
            providers.append(("gemini_free", settings.gemini_model))
        if settings.groq_api_key:
            providers.append(("groq_free", settings.groq_model))
            if settings.groq_model != "openai/gpt-oss-20b":
                providers.append(("groq_free", "openai/gpt-oss-20b"))
        if settings.openrouter_api_key:
            providers.append(("openrouter_free", settings.openrouter_model))
        if not providers:
            providers.append(("local_deterministic", "structured-fallback"))
        return providers

    def active_provider(self) -> tuple[str, str]:
        return self.configured_providers()[0]

    async def generate_json(
        self,
        agent_id: str,
        system_prompt: str,
        user_prompt: str,
        fallback: dict[str, Any],
    ) -> dict[str, Any]:
        for provider, model in self.configured_providers():
            if provider == "local_deterministic":
                self.budget.authorize(agent_id, provider, model, estimated_cost_usd=0.0)
                return fallback
            try:
                if provider == "gemini_free":
                    raw = await self._call_gemini(system_prompt, user_prompt)
                elif provider == "groq_free":
                    raw = await self._call_openai_compat(
                        url="https://api.groq.com/openai/v1/chat/completions",
                        api_key=settings.groq_api_key,
                        model=model,
                        system_prompt=system_prompt,
                        user_prompt=user_prompt,
                    )
                else:
                    raw = await self._call_openai_compat(
                        url="https://openrouter.ai/api/v1/chat/completions",
                        api_key=settings.openrouter_api_key,
                        model=settings.openrouter_model,
                        system_prompt=system_prompt,
                        user_prompt=user_prompt,
                    )
                parsed = _extract_json_block(raw)
                self.budget.authorize(
                    agent_id=agent_id,
                    provider=provider,
                    model=model,
                    estimated_cost_usd=0.0,
                    tokens_in=len(system_prompt + user_prompt) // 4,
                    tokens_out=len(raw) // 4,
                )
                return parsed
            except Exception:
                continue

        self.budget.authorize(agent_id, "local_deterministic", "fallback-after-error", estimated_cost_usd=0.0)
        return fallback

    async def _call_gemini(self, system_prompt: str, user_prompt: str) -> str:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{settings.gemini_model}:generateContent?key={settings.gemini_api_key}"
        )
        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {
                "temperature": 0.4,
                "responseMimeType": "application/json",
            },
        }
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]

    async def _call_openai_compat(
        self,
        url: str,
        api_key: str,
        model: str,
        system_prompt: str,
        user_prompt: str,
    ) -> str:
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": model,
            "temperature": 0.4,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system_prompt + "\nResponde estrictamente en formato JSON."},
                {"role": "user", "content": user_prompt + "\nDevuelve únicamente un objeto JSON válido."},
            ],
        }
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(url, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]
