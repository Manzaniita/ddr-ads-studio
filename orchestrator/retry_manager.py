from __future__ import annotations

import asyncio
from typing import Awaitable, Callable, TypeVar

from orchestrator.config import settings

T = TypeVar("T")


class RetryManager:
    def __init__(self, max_retries: int | None = None) -> None:
        self.max_retries = settings.max_retries_per_stage if max_retries is None else max_retries

    async def run(
        self,
        label: str,
        fn: Callable[[], Awaitable[T]],
        base_delay_sec: float = 0.5,
    ) -> T:
        last_exc: Exception | None = None
        for attempt in range(1, self.max_retries + 2):
            try:
                return await fn()
            except Exception as exc:
                last_exc = exc
                if attempt > self.max_retries:
                    break
                await asyncio.sleep(base_delay_sec * attempt)
        raise RuntimeError(f"Etapa '{label}' falló tras {self.max_retries + 1} intentos: {last_exc}") from last_exc
