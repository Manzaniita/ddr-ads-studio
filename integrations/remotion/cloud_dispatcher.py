from __future__ import annotations

from typing import Any

import httpx

from orchestrator.config import settings


async def dispatch_github_cloud_render(
    project_slug: str,
    compositions: list[str] | None = None,
) -> dict[str, Any]:
    """
    Triggers `.github/workflows/render-ad.yml` via GitHub Actions REST API so
    Remotion + FFmpeg render 100% on GitHub's free Linux cloud runners (0% local PC load).
    """
    comps = compositions or ["DDRAdVertical", "DDRAdSquare"]
    if not settings.github_token or not settings.github_repo:
        return {
            "status": "manual_ready",
            "target": "github_actions",
            "project_slug": project_slug,
            "compositions": comps,
            "instructions": (
                "Configura GITHUB_TOKEN y GITHUB_REPO en .env (o dispara manualmente "
                "el workflow 'DDR Ads Studio — Cloud Render' en la pestaña Actions de GitHub)."
            ),
        }

    url = (
        f"https://api.github.com/repos/{settings.github_repo}"
        "/actions/workflows/render-ad.yml/dispatches"
    )
    headers = {
        "Authorization": f"Bearer {settings.github_token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    payload = {
        "ref": settings.github_branch,
        "inputs": {
            "project_slug": project_slug,
            "compositions": ",".join(comps),
        },
    }
    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(url, headers=headers, json=payload)
        if resp.status_code in (200, 201, 204):
            return {
                "status": "dispatched_cloud_ok",
                "target": "github_actions",
                "repo": settings.github_repo,
                "project_slug": project_slug,
                "compositions": comps,
                "actions_url": f"https://github.com/{settings.github_repo}/actions",
            }
        return {
            "status": "dispatch_error",
            "http_status": resp.status_code,
            "detail": resp.text[:300],
        }
