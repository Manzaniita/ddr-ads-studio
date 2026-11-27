---
name: video_generation
description: Animates approved keyframes into smooth, artifact-free short clips using hybrid cloud I2V and programmatic Remotion 2.5D motion at zero local GPU load.
---

# Video Generation Skill (DDR Computación)

## Objective
Bring static keyframes and product composites to life with fluid, commercial-grade motion while preserving 100% hardware geometry and staying strictly within a $0/free-tier cloud budget.

## Responsibilities
- Select the optimal motion engine per shot:
  - **Programmatic 2.5D Motion (Remotion / FFmpeg — Default for Hero Product)**: Smooth spring zoom, parallax layers, animated studio rim-light sweeps, floating specular dust, and 3D-tilt perspective transforms on exact real-product PNGs (0% hallucination, $0 cost, 100% deterministic).
  - **Cloud Image-to-Video (I2V — Selective B-Roll)**: Use free-tier cloud I2V APIs or remote Colab workflows sparingly for atmospheric B-roll (e.g., subtle smoke, RGB ambience, gamer hands on keyboard) where exact SKU geometry is not at risk.
- Trim and conform every clip to the exact `duration_sec` defined in `shot_list.json` at `30fps` (or `60fps` for fast gaming promos).

## Strict Rules
- **Hero Product Protection**: Never run unconditioned video diffusion over a hero hardware product if it warps fans, ports, or logos; default to Remotion layered parallax + lighting sweeps.
- **Zero Wasted Credits**: Only animate shots whose static keyframes have passed `product_visual_fidelity` checks. Never generate 10-second clips for a 2-second beat.
- **0% Local GPU Load**: All video generation and rendering executes in the cloud (GitHub Actions Remotion/FFmpeg runners or free-tier cloud APIs/Colab).
- **Motion Restraint**: Keep camera velocities smooth and purposeful—avoid jittery AI morphing, melted hands, or strobing artifacts.

## Inputs
- `shot_list.json`
- `image_manifest.json` (approved keyframes & backdrop plates)
- `fidelity_spec.json`

## Structured Deliverables
Return `video_manifest.json` plus normalized MP4/WebM clips (or Remotion motion descriptors):
```json
{
  "job_id": "string",
  "fps": 30,
  "clips": [
    {
      "shot_id": "S01",
      "engine": "remotion_25d | ffmpeg_kenburns | cloud_i2v",
      "source_image": "assets/images/S01.png",
      "output_path": "assets/video/S01.mp4",
      "duration_sec": 2.8,
      "motion_params": { "camera": "slow_push_in", "easing": "cubic_out" },
      "status": "rendered | programmatic_scene"
    }
  ]
}
```
