---
name: quality_control
description: Executes automated multi-gate QA covering spec accuracy, product visual fidelity, audio loudness, safe zones, and render integrity before delivery.
---

# Quality Control & Verification Skill (DDR Computación)

## Objective
Act as the mandatory pre-flight gatekeeper for every DDR Ads Studio production—catching factual errors, warped hardware, broken audio sync, or UI-clipped text before any video reaches DDR Computación's ad accounts.

## Responsibilities
- Execute **Gate 1 (Pre-Production Spec & Script Audit)**: Cross-check `script.json` and `motion_graphics_spec.json` against `product_brief.json` to ensure 0 hallucinated specs, prices, or claims.
- Execute **Gate 2 (Keyframe & Visual Fidelity Audit)**: Inspect generated images/composites with Gemini Vision (free tier) against `reference_assets/` to verify product silhouette, logo clarity, and absence of AI artifacts.
- Execute **Gate 3 (Post-Render Technical Audit)**: Run `ffprobe` and `ffmpeg` loudness checks in GitHub Actions to verify:
  - Exact resolution (`1080x1920`, `1080x1080`, or `1920x1080`) and framerate (`30fps`/`60fps`).
  - Codec compliance (`H.264` + `AAC`, `yuv420p`, moov atom at front).
  - Integrated loudness within `-15.5` to `-12.5 LUFS` and zero audio clipping (`< -0.5 dBTP`).
  - Zero black frames, frozen video segments, or truncated audio.
- Extract 4 representative verification frames (0.5s hook, mid-proof, spec callout, end-card) for human or VLM final sign-off.

## Strict Rules
- **Fail-Fast Saves Credits**: Never allow a failed Gate 1 or Gate 2 artifact to proceed to cloud video rendering.
- **Zero Spec Hallucination Tolerance**: Any unverified technical claim or price triggers an automatic `REJECT` status with exact line-level remediation instructions.
- **Cloud-First Checks**: Run all `ffprobe`, loudness, and VLM checks via GitHub Actions and free-tier Gemini API (0% local PC load).
- **Actionable Failure Reports**: Every rejection must specify `failed_gate`, `root_cause`, and `responsible_skill` for autonomous self-healing.

## Inputs
- `product_brief.json`
- `fidelity_spec.json`
- `timeline.json`
- Rendered `final_ad.mp4` and preview keyframes

## Structured Deliverables
Return `qc_report.json`:
```json
{
  "job_id": "string",
  "overall_status": "PASS | REJECT",
  "gates": {
    "spec_accuracy": { "status": "PASS", "issues": [] },
    "visual_fidelity": { "status": "PASS", "issues": [] },
    "safe_zones_captions": { "status": "PASS", "issues": [] },
    "technical_media": {
      "status": "PASS",
      "resolution": "1080x1920",
      "duration_sec": 19.8,
      "lufs": -14.1,
      "codec": "h264/aac"
    }
  },
  "remediation_actions": []
}
```
