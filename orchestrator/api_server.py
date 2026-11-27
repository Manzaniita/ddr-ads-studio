from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import yaml
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from agents.registry import AGENT_CATALOG
from integrations.remotion.cloud_dispatcher import dispatch_github_cloud_render
from orchestrator.budget_manager import BudgetManager
from orchestrator.config import settings
from orchestrator.director_agent import produce_ad

app = FastAPI(
    title="DDR Ads Studio API",
    version="1.0.0",
    description="Orquestador liviano Cloud-First ($0 / 0% carga local) para DDR Computación",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/project-files", StaticFiles(directory=str(settings.projects_dir)), name="project-files")

PIPELINE_MAP = {
    "30s": "product_ad_30s",
    "15s": "product_ad_15s",
    "60s": "product_ad_60s",
    "ugc": "ugc_ad",
    "cinematic": "cinematic_ad",
    "demo": "product_demo",
    "multi-variant": "multiple_variants",
}

FORMAT_TO_COMP = {
    "9:16": "DDRAdVertical",
    "1:1": "DDRAdSquare",
    "16:9": "DDRAdLandscape",
}


class CreateAdRequest(BaseModel):
    url: str | None = None
    ddrUrl: str | None = None
    pipeline: str = "product_ad_30s"
    formats: list[str] = ["9:16", "1:1"]
    renderMode: str = "github-actions"
    dry_run: bool = False
    trigger_cloud_render: bool = False
    compositions: list[str] | None = None


class CloudRenderRequest(BaseModel):
    renderMode: str = "github-actions"
    compositions: list[str] = ["DDRAdVertical", "DDRAdSquare"]


def _read_json_safe(path: Path) -> Any:
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def _read_text_safe(path: Path) -> str:
    if not path.exists():
        return ""
    try:
        return path.read_text(encoding="utf-8")
    except Exception:
        return ""


def _load_full_project(pdir: Path) -> dict[str, Any]:
    state = _read_json_safe(pdir / "state.json") or {}
    research = _read_json_safe(pdir / "research" / "product_research.json") or {}
    brief = _read_json_safe(pdir / "scripts" / "advertising_brief.json") or {}
    hooks = _read_json_safe(pdir / "scripts" / "hooks.json") or {}
    script = _read_json_safe(pdir / "scripts" / "script.json") or {}
    storyboard = _read_json_safe(pdir / "storyboard" / "storyboard.json") or {}
    audio_plan = _read_json_safe(pdir / "audio" / "audio_plan.json") or {}
    timeline = _read_json_safe(pdir / "timeline" / "timeline.json") or {}
    qa_report = _read_json_safe(pdir / "qa" / "qa_report.json") or {}
    delivery = _read_json_safe(pdir / "delivery" / "delivery_package.json") or {}
    srt_text = _read_text_safe(pdir / "scripts" / "subtitles.srt")
    slug = pdir.name
    has_voice = (pdir / "audio" / "voiceover.mp3").exists()

    return {
        "state": state,
        "research": research,
        "brief": brief,
        "hooks": hooks,
        "script": script,
        "storyboard": storyboard,
        "audio_plan": audio_plan,
        "timeline": timeline,
        "qa_report": qa_report,
        "voiceover_url": f"/project-files/{slug}/audio/voiceover.mp3" if has_voice else "",
        "delivery": {**delivery, "srt_content": srt_text},
    }


@app.get("/health")
@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "studio": "DDR Ads Studio",
        "local_pc_load": "0% (Cloud-First)",
        "render_target": settings.render_target,
        "budget_cap_usd": settings.max_budget_usd_per_ad,
    }


@app.get("/api/agents")
def list_agents() -> dict[str, Any]:
    # Enrich with latest project state if available
    latest_states = sorted(settings.projects_dir.glob("*/state.json"), reverse=True)
    latest_agent_map = (
        (_read_json_safe(latest_states[0]) or {}).get("agents", {})
        if latest_states
        else {}
    )
    enriched = []
    for item in AGENT_CATALOG:
        st = latest_agent_map.get(item["id"], {})
        enriched.append(
            {
                **item,
                "status": st.get("status", "done"),
                "provider": st.get("provider", "groq_free" if settings.groq_api_key else "gemini_free"),
                "deliverable": st.get("deliverable", ""),
                "note": st.get("note", item["description"]),
            }
        )
    return {"count": len(enriched), "agents": enriched, "logs": []}


@app.get("/api/pipelines")
def list_pipelines() -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for pfile in sorted(settings.pipelines_dir.glob("*/pipeline.yaml")):
        items.append(yaml.safe_load(pfile.read_text(encoding="utf-8")))
    return items


@app.get("/api/budget")
def get_budget() -> dict[str, Any]:
    return BudgetManager.global_summary()


@app.get("/api/quotas")
def get_quotas() -> list[dict[str, Any]]:
    summary = BudgetManager.global_summary()
    by_prov = summary.get("by_provider", {})
    return [
        {
            "id": "gemini-free",
            "name": "Google Gemini AI Studio",
            "provider": "Gemini 2.5 Flash",
            "tier": "Free Tier ($0)" if settings.gemini_api_key else "Sin API Key",
            "used": by_prov.get("gemini_free", {}).get("calls", 0),
            "limit": 1500,
            "unit": "req/día",
            "resetWindow": "Diario 00:00 UTC",
            "costUsd": 0.0,
            "status": "healthy",
        },
        {
            "id": "groq-free",
            "name": "Groq LLM + Whisper",
            "provider": "Llama 3.3 70B / Whisper v3",
            "tier": "Free Tier ($0)" if settings.groq_api_key else "Sin API Key",
            "used": by_prov.get("groq_free", {}).get("calls", 0),
            "limit": 14400,
            "unit": "req/día",
            "resetWindow": "Diario",
            "costUsd": 0.0,
            "status": "healthy",
        },
        {
            "id": "edge-tts",
            "name": "Microsoft Edge-TTS Neural",
            "provider": "es-AR-TomasNeural / Elena",
            "tier": "Ilimitado ($0)",
            "used": by_prov.get("edge-tts", {}).get("calls", 0),
            "limit": 1000,
            "unit": "síntesis",
            "resetWindow": "Sin límite",
            "costUsd": 0.0,
            "status": "healthy",
        },
        {
            "id": "github-actions",
            "name": "GitHub Actions Cloud Render",
            "provider": "Remotion + FFmpeg Ubuntu",
            "tier": "Free Tier ($0)",
            "used": 0,
            "limit": 2000,
            "unit": "min/mes",
            "resetWindow": "Mensual",
            "costUsd": 0.0,
            "status": "healthy",
        },
        {
            "id": "hf-colab",
            "name": "Pollinations / HF / Colab GPU",
            "provider": "Flux / ComfyUI Remoto",
            "tier": "Free Tier ($0)",
            "used": 0,
            "limit": 500,
            "unit": "generaciones",
            "resetWindow": "Diario",
            "costUsd": 0.0,
            "status": "healthy",
        },
    ]


@app.get("/api/projects")
def list_projects() -> list[dict[str, Any]]:
    projects: list[dict[str, Any]] = []
    for state_file in sorted(settings.projects_dir.glob("*/state.json"), reverse=True):
        projects.append(_load_full_project(state_file.parent))
    return projects


@app.get("/api/projects/{slug}")
def get_project(slug: str) -> dict[str, Any]:
    pdir = settings.projects_dir / slug
    if not pdir.exists():
        raise HTTPException(status_code=404, detail=f"Proyecto '{slug}' no encontrado")
    return _load_full_project(pdir)


@app.post("/api/projects")
@app.post("/api/projects/create")
async def create_project(req: CreateAdRequest) -> dict[str, Any]:
    source_url = req.ddrUrl or req.url
    if not source_url:
        raise HTTPException(status_code=400, detail="Falta 'ddrUrl' o 'url'")
    pipeline_name = PIPELINE_MAP.get(req.pipeline, req.pipeline)
    comps = req.compositions or [FORMAT_TO_COMP.get(f, "DDRAdVertical") for f in req.formats]
    result = await produce_ad(
        source_url=source_url,
        pipeline=pipeline_name,
        dry_run=req.dry_run,
        trigger_cloud_render=req.trigger_cloud_render,
        compositions=comps,
    )
    return _load_full_project(settings.projects_dir / result["project_slug"])


@app.post("/api/projects/{slug}/render")
@app.post("/api/projects/{slug}/render-cloud")
async def render_cloud(slug: str, req: CloudRenderRequest) -> dict[str, Any]:
    pdir = settings.projects_dir / slug
    if not pdir.exists():
        raise HTTPException(status_code=404, detail=f"Proyecto '{slug}' no encontrado")
    res = await dispatch_github_cloud_render(project_slug=slug, compositions=req.compositions)
    return {
        "ok": True,
        "jobId": f"gha-{slug[:10]}",
        "message": res.get("instructions") or f"Render en la nube enviado ({res.get('status')}). 0% carga local.",
        **res,
    }
