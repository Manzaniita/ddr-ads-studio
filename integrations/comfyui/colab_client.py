from __future__ import annotations

from typing import Any

import httpx

from orchestrator.config import settings


async def submit_remote_comfyui_workflow(workflow_json: dict[str, Any]) -> dict[str, Any]:
    """
    Submits a ComfyUI API workflow ONLY to a remote cloud GPU instance
    (e.g. Google Colab + ngrok/cloudflared tunnel). Never runs on the local PC.
    """
    if not settings.comfyui_cloud_url:
        return {
            "status": "skipped_no_remote_url",
            "note": "COMFYUI_CLOUD_URL no configurado. Usando Pollinations/Remotion Cloud ($0, 0% PC local).",
        }
    endpoint = settings.comfyui_cloud_url.rstrip("/") + "/prompt"
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(endpoint, json={"prompt": workflow_json})
        resp.raise_for_status()
        return {"status": "queued_remote_gpu", "response": resp.json()}
