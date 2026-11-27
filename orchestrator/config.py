from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv
from pydantic import BaseModel

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")


class StudioSettings(BaseModel):
    root_dir: Path = ROOT_DIR
    projects_dir: Path = ROOT_DIR / "projects"
    skills_dir: Path = ROOT_DIR / "skills"
    pipelines_dir: Path = ROOT_DIR / "pipelines"
    templates_dir: Path = ROOT_DIR / "templates"
    media_dir: Path = ROOT_DIR / "media"
    logs_dir: Path = ROOT_DIR / "logs"

    # Free-tier Cloud LLMs
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    groq_api_key: str = os.getenv("GROQ_API_KEY", "")
    groq_model: str = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
    groq_whisper_model: str = os.getenv("GROQ_WHISPER_MODEL", "whisper-large-v3-turbo")
    openrouter_api_key: str = os.getenv("OPENROUTER_API_KEY", "")
    openrouter_model: str = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free")

    # Voice & Visuals (Cloud Free)
    tts_provider: str = os.getenv("TTS_PROVIDER", "edge-tts")
    tts_default_voice: str = os.getenv("TTS_DEFAULT_VOICE", "es-AR-TomasNeural")
    tts_alt_voice: str = os.getenv("TTS_ALT_VOICE", "es-AR-ElenaNeural")
    image_provider: str = os.getenv("IMAGE_PROVIDER", "pollinations")
    hf_api_token: str = os.getenv("HF_API_TOKEN", "")
    comfyui_cloud_url: str = os.getenv("COMFYUI_CLOUD_URL", "")

    # Cloud Render (0% local PC load)
    render_target: str = os.getenv("RENDER_TARGET", "github_actions")
    github_token: str = os.getenv("GITHUB_TOKEN", "")
    github_repo: str = os.getenv("GITHUB_REPO", "")
    github_branch: str = os.getenv("GITHUB_BRANCH", "main")

    # Budget & Safety
    max_budget_usd_per_ad: float = float(os.getenv("MAX_BUDGET_USD_PER_AD", "0.00"))
    allow_paid_providers: bool = os.getenv("ALLOW_PAID_PROVIDERS", "false").lower() == "true"
    max_retries_per_stage: int = int(os.getenv("MAX_RETRIES_PER_STAGE", "2"))
    default_pipeline: str = os.getenv("DEFAULT_PIPELINE", "product_ad_30s")


settings = StudioSettings()
settings.projects_dir.mkdir(parents=True, exist_ok=True)
settings.logs_dir.mkdir(parents=True, exist_ok=True)
