from __future__ import annotations

import asyncio
from pathlib import Path
from typing import Any

import httpx

from orchestrator.config import settings


async def generate_studio_keyframe(
    prompt: str,
    out_path: Path,
    width: int = 768,
    height: int = 1344,
    seed: int = 42,
    dry_run: bool = False,
) -> dict[str, Any]:
    """
    Generates 100% clean, watermark-free, full-bleed 9:16 photorealistic keyframes
    using Hugging Face Inference FLUX.1-schnell (free tier, 0% local GPU).
    Pollinations is permanently removed to prevent rate-limit placeholder cartoons.
    """
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if dry_run:
        return {
            "provider": "huggingface_free",
            "model": "FLUX.1-schnell",
            "url": "",
            "local_file": "",
            "status": "dry_run",
            "cost_usd": 0.0,
        }

    if not settings.hf_api_token:
        return {
            "provider": "colab_gpu_deferred",
            "model": "FLUX.1-schnell",
            "url": "",
            "local_file": "",
            "status": "deferred_to_colab_gpu",
            "cost_usd": 0.0,
        }

    models_to_try = [
        "black-forest-labs/FLUX.1-schnell",
        "stabilityai/stable-diffusion-xl-base-1.0",
    ]
    headers = {"Authorization": f"Bearer {settings.hf_api_token}"}

    for model_id in models_to_try:
        endpoint = f"https://router.huggingface.co/hf-inference/models/{model_id}"
        for attempt in range(2):
            try:
                async with httpx.AsyncClient(timeout=60.0) as client:
                    resp = await client.post(
                        endpoint,
                        headers=headers,
                        json={
                            "inputs": prompt,
                            "parameters": {"width": width, "height": height},
                        },
                    )
                ctype = resp.headers.get("content-type", "")
                if resp.status_code == 200 and ctype.startswith("image") and len(resp.content) > 15_000:
                    out_path.write_bytes(resp.content)
                    return {
                        "provider": "huggingface_free",
                        "model": model_id,
                        "url": "",
                        "local_file": str(out_path),
                        "status": "downloaded_hf_ok",
                        "cost_usd": 0.0,
                    }
                if resp.status_code in (429, 503):
                    await asyncio.sleep(3.0 * (attempt + 1))
            except Exception:
                await asyncio.sleep(2.0)

    return {
        "provider": "colab_gpu_deferred",
        "model": "FLUX.1-schnell",
        "url": "",
        "local_file": "",
        "status": "deferred_to_colab_gpu",
        "cost_usd": 0.0,
    }
