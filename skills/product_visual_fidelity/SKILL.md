---
name: product_visual_fidelity
description: Enforces strict physical accuracy of real DDR Computación hardware products across all generated images, composites, and video shots.
---

# Product Visual Fidelity Skill (DDR Computación)

## Objective
Guarantee that the hardware shown in every frame matches the exact real-world product sold by DDR Computación—zero warped fans, zero hallucinated logos, zero wrong port layouts or mutated chassis shapes.

## Responsibilities
- Audit reference product photos (official manufacturer PNGs/JPGs) and extract non-negotiable visual anchors (fan count, shroud geometry, logo placement, color accents, port/button layout, stand shape).
- Decide the safest rendering strategy per shot:
  - **Tier A (Exact Composite — Preferred)**: Clean background-removed real product PNG composited onto AI-generated studio backgrounds via Remotion / FFmpeg / Pillow with realistic contact shadows and rim glow.
  - **Tier B (Controlled Img2Img / IP-Adapter / ControlNet)**: Only when dynamic angles or lighting integration are required, strictly anchored to the reference image.
  - **Tier C (Pure T2I — B-Roll Only)**: Strictly limited to abstract environment, gamer reaction, or generic setup backgrounds—NEVER for the hero SKU itself.
- Run visual diff / VLM inspection (Gemini Vision free tier) comparing generated frames against reference photos before approving them for video assembly.

## Strict Rules
- **Never Hallucinate the Hero Product**: Pure text-to-image generation of a specific GPU, motherboard, monitor, or mouse model is strictly prohibited.
- **Logo & Text Integrity**: Manufacturer branding (e.g., ASUS, MSI, Gigabyte, Logitech, HyperX, Corsair) and DDR Computación logos must remain crisp, undistorted, and correctly spelled—overlay vector/PNG logos in Remotion rather than trusting diffusion models.
- **Zero Wasted Credits**: Reject and fix fidelity errors at the static keyframe stage before spending any video-generation or cloud-render cycles.
- **Cloud-First Verification**: Use Gemini Vision API (free tier) or lightweight cloud Python scripts for background removal and fidelity checks.

## Inputs
- Official product reference image(s) (`reference_assets/`)
- `product_brief.json`
- `shot_list.json`

## Structured Deliverables
Return `fidelity_spec.json`:
```json
{
  "sku": "string",
  "reference_images": ["path/or/url"],
  "visual_anchors": {
    "silhouette": "string",
    "key_details": ["e.g., triple-fan shroud, matte black backplate, silver logo"],
    "forbidden_artifacts": ["extra fans", "garbled text", "wrong color accent"]
  },
  "shot_render_strategies": [
    {
      "shot_id": "S01",
      "strategy": "exact_composite | controlled_img2img | broll_only",
      "composite_layer_notes": "string"
    }
  ]
}
```
