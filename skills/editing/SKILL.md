---
name: editing
description: Assembles video clips, programmatic 2.5D scenes, voiceover, SFX, music, motion graphics, and subtitles into a frame-accurate Remotion + FFmpeg master timeline.
---

# Editing & Timeline Assembly Skill (DDR Computación)

## Objective
Synchronize all visual, audio, motion-graphic, and subtitle tracks into a tight, high-retention commercial edit rendered deterministically via Remotion and finalized via FFmpeg in the cloud.

## Responsibilities
- Map `voiceover_manifest.json` timing to exact frame numbers (`fps = 30`), eliminating dead air (>0.35s unintentional silence) and aligning visual cuts to vocal emphasis and musical beats.
- Assemble the master `timeline.json` / Remotion `<Sequence>` structure combining:
  - Video / 2.5D product motion layers
  - Subtle color-grade LUT / vignette cohesion layer
  - Motion graphics overlays & DDR Computación end-card
  - Dynamic burned-in subtitles
  - Mastered audio track (`audio_master.aac`)
- Apply crisp editorial transitions (hard cuts on beat, brief 4-frame whip-blur or flash cuts between acts—never cheesy star wipes or slow crossfades).
- Run final FFmpeg packaging (`libx264`, `yuv420p`, `+faststart`, AAC 192kbps) for universal mobile playback.

## Strict Rules
- **Pacing Rule**: Visual change (cut, zoom shift, or new spec callout) every 1.8–3.0 seconds maximum to sustain short-form retention.
- **0% Local PC Render Load**: All Remotion Chromium headless rendering and FFmpeg encoding execute exclusively on GitHub Actions free Linux runners (`ubuntu-latest`) or cloud workers.
- **Zero Wasted Credits**: Validate `timeline.json` schema and asset existence before triggering a cloud render job.
- **Frame-Exact Sync**: Audio and video stream durations must match within ±0.05s with zero A/V drift.

## Inputs
- `script.json`
- `video_manifest.json`
- `voiceover_manifest.json`
- `audio_mix.json`
- `motion_graphics_spec.json`
- `subtitles.json`

## Structured Deliverables
Return `timeline.json` and the rendered master `output/final_ad_9x16.mp4`:
```json
{
  "job_id": "string",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "total_frames": 600,
  "tracks": {
    "video_sequences": [
      { "shot_id": "S01", "from_frame": 0, "duration_frames": 84, "transition": "hard_cut" }
    ],
    "audio_master": "assets/audio/audio_master.aac",
    "motion_graphics": "motion_graphics_spec.json",
    "subtitles": "subtitles.json"
  }
}
```
