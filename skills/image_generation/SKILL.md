---
name: image_generation
description: Generates photorealistic studio backgrounds, lifestyle tech B-roll, and controlled product keyframes using cloud-first free/low-cost pipelines.
---

# Image Generation Skill (DDR Computación)

## Objective
Produce crisp, cohesive, ad-ready static visuals (studio backdrops, desk environments, B-roll scenes, and reference-anchored keyframes) aligned with `shot_list.json` and `fidelity_spec.json` at $0 local GPU cost.

## Responsibilities
- Write structured, model-agnostic prompts specifying subject, surface material, studio lighting, lens depth-of-field, color grading, and negative constraints.
- Generate clean environment plates (empty dark-tech gaming desks, moody studio pedestals, subtle volumetric fog) designed to receive exact real-product composites.
- Route generation to cloud-first free/accessible backends (e.g., Google Gemini Imagen / Pollinations / HuggingFace Spaces / remote Colab ComfyUI workflow via API).
- Enforce exact target resolution and aspect ratio (`1080x1920` for 9:16, `1080x1080` for 1:1, `1920x1080` for 16:9) with zero unintended text rendered inside pixels.

## Strict Rules
- **No Text in Diffusion Pixels**: Never rely on image generators for Spanish ad copy, prices, or specs—all typography is rendered cleanly in Remotion.
- **Respect Fidelity Tier**: Only generate hero-product frames if anchored via reference composite or ControlNet/IP-Adapter; otherwise generate clean backdrop plates for exact PNG compositing.
- **Zero Wasted Credits**: Generate 1 targeted image per shot using locked seed/style tokens; batch-review all keyframes via `quality_control` before advancing to `video_generation`.
- **0% Local GPU Load**: Never require local Stable Diffusion/Flux execution on the user's PC; always target cloud APIs or remote Colab/GitHub-triggered workers.

## Inputs
- `shot_list.json`
- `fidelity_spec.json`
- `reference_assets/` (real product PNGs)

## Structured Deliverables
Return `image_manifest.json` plus saved PNG/WebP assets in the job's `assets/images/` directory:
```json
{
  "job_id": "string",
  "provider": "gemini_imagen | cloud_comfyui | hf_inference",
  "images": [
    {
      "shot_id": "S01",
      "asset_type": "backdrop_plate | composite_keyframe | broll_frame",
      "prompt_used": "string",
      "negative_prompt": "string",
      "resolution": "1080x1920",
      "file_path": "assets/images/S01.png",
      "fidelity_status": "pending_qc | approved"
    }
  ]
}
```
