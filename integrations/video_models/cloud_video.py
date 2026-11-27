from __future__ import annotations

from pathlib import Path
from typing import Any

from orchestrator.config import settings


def plan_cloud_video_clip(
    scene: dict[str, Any],
    keyframe_path: str = "",
    motion_prompt: str = "",
) -> dict[str, Any]:
    """
    Buzzy-style Image-to-Video (I2V) cloud execution planner ($0, 0% local GPU).
    Each scene pairs its photorealistic First-Frame Keyframe with a cinematic
    camera/motion prompt ready for:
      - Google Colab Free T4 GPU (LTX-Video / Wan 2.1 I2V) via `ddr_cloud_render.ipynb`
      - Hugging Face Spaces ZeroGPU (LTX-Video / Wan 2.1)
      - Remotion `<OffthreadVideo>` + FFmpeg cloud merge
    """
    scene_id = scene.get("scene_id", "S01")
    scene_type = scene.get("scene_type", "hero_feature")
    is_outro = scene_type in ("outro_white", "cta")

    default_motions = {
        "intro": "Smooth slow orbital push-in around the sleek product on a clean minimalist studio pedestal, soft architectural light sweep, 24fps commercial cinema",
        "hero_feature": "Precision macro dolly-in highlighting lens and hardware textures, subtle specular reflection glint, shallow depth of field",
        "design_install": "Clean 45-degree orbital camera glide revealing mounting details and sleek chassis, crisp natural studio lighting",
        "smart_pip": "Steady commercial shot of the device actively operating in a modern home environment, subtle smooth pan tracking motion",
        "versatility": "Wide architectural dolly-out revealing full outdoor/indoor coverage in a bright modern residence, crisp daylight",
        "contrast_night": "Dramatic nocturnal exterior shot, camera slowly pushes in as warm golden security light flares on, crisp night vision clarity, cinematic contrast",
        "outro_white": "Static clean white studio frame for brand logo reveal",
    }

    return {
        "scene_id": scene_id,
        "scene_type": scene_type,
        "requires_i2v": not is_outro,
        "first_frame_file": keyframe_path,
        "video_motion_prompt": motion_prompt or default_motions.get(scene_type, default_motions["intro"]),
        "duration_sec": min(5, max(2, int(round(float(scene.get("duration_sec", 3)))))),
        "aspect_ratio": "9:16",
        "cloud_i2v_engine": "colab_ltx_video_free" if not settings.comfyui_cloud_url else "colab_comfyui",
        "estimated_cost_usd": 0.0,
        "local_gpu_required": False,
    }


def find_rendered_clip(project_dir: Path, scene_id: str) -> str:
    """Returns relative path to a rendered cloud I2V MP4 clip if present in assets/."""
    candidate = project_dir / "assets" / f"clip_{scene_id}.mp4"
    if candidate.exists() and candidate.stat().st_size > 10_000:
        return f"assets/clip_{scene_id}.mp4"
    return ""
