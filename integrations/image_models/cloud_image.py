from __future__ import annotations

from pathlib import Path
from typing import Any
from urllib.parse import quote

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
    Buzzy-style First-Frame Studio Keyframe generator ($0, 0% local GPU).
    Uses Pollinations Flux (cloud) or Hugging Face Inference API (if HF_API_TOKEN is set)
    and saves the photorealistic keyframe locally for instant Dashboard & Remotion use.
    """
    out_path.parent.mkdir(parents=True, exist_ok=True)
    encoded = quote(prompt)
    pollinations_url = (
        f"https://image.pollinations.ai/prompt/{encoded}"
        f"?width={width}&height={height}&seed={seed}&model=flux&nologo=true&enhance=true"
    )

    if dry_run:
        return {
            "provider": "pollinations",
            "model": "flux",
            "url": pollinations_url,
            "local_file": "",
            "status": "dry_run_url_only",
            "cost_usd": 0.0,
        }

    # 1. Try Hugging Face Inference FLUX.1-schnell if free HF token is configured
    if settings.hf_api_token:
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(
                    "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
                    headers={"Authorization": f"Bearer {settings.hf_api_token}"},
                    json={"inputs": prompt},
                )
                if resp.status_code == 200 and resp.headers.get("content-type", "").startswith("image"):
                    out_path.write_bytes(resp.content)
                    return {
                        "provider": "huggingface_free",
                        "model": "FLUX.1-schnell",
                        "url": pollinations_url,
                        "local_file": str(out_path),
                        "status": "downloaded_hf_ok",
                        "cost_usd": 0.0,
                    }
        except Exception:
            pass

    # 2. Default: Pollinations Flux cloud render (100% free, no API key needed)
    try:
        async with httpx.AsyncClient(timeout=45.0, follow_redirects=True) as client:
            resp = await client.get(pollinations_url)
            if resp.status_code == 200 and len(resp.content) > 5000:
                out_path.write_bytes(resp.content)
                return {
                    "provider": "pollinations",
                    "model": "flux",
                    "url": pollinations_url,
                    "local_file": str(out_path),
                    "status": "downloaded_cloud_ok",
                    "cost_usd": 0.0,
                }
    except Exception:
        pass

    return {
        "provider": "pollinations",
        "model": "flux",
        "url": pollinations_url,
        "local_file": "",
        "status": "remote_url_fallback",
        "cost_usd": 0.0,
    }


def build_cloud_image_asset(
    prompt: str,
    width: int = 768,
    height: int = 1344,
    seed: int = 42,
) -> dict[str, Any]:
    encoded = quote(prompt)
    url = (
        f"https://image.pollinations.ai/prompt/{encoded}"
        f"?width={width}&height={height}&seed={seed}&model=flux&nologo=true&enhance=true"
    )
    return {
        "provider": "pollinations",
        "model": "flux",
        "url": url,
        "width": width,
        "height": height,
        "cost_usd": 0.0,
    }
