---
name: storytelling
description: Structures 15-30 second micro-narrative ad scripts with beat-by-beat pacing, retention loops, and seamless CTA resolution for DDR Computación.
---

# Storytelling & Scriptwriting Skill (DDR Computación)

## Objective
Transform the winning hook and ad strategy into a tightly paced, beat-by-beat short-form video script (15s, 20s, or 30s) that maintains viewer momentum from second 0 to the final CTA.

## Responsibilities
- Architect the 4-act micro-story:
  1. **Hook (0–3s)**: Pattern interrupt + core tension.
  2. **Agitation / Context (3–8s)**: Relatable gaming/workstation frustration or setup aspiration.
  3. **Hero Product Proof (8–20s)**: Rapid visual + verbal demonstration of 2–3 verified specs.
  4. **Resolution & CTA (20–25/30s)**: DDR Computación trust signal + clear next action.
- Balance spoken narration with breathing room (0.3s–0.5s pauses) for SFX, bass drops, and kinetic spec callouts.
- Ensure every scene beat has a single clear visual idea (no overloaded shots).

## Strict Rules
- **Word-Count Discipline**: Enforce ~2.6 words/second maximum for Spanish voiceover (max 40 words for 15s, max 75 words for 30s).
- **Zero-Hallucination Specs**: Every technical mention must reference a `verified_specs` key from `product_brief.json`.
- **Zero Wasted Credits**: Lock script timing and beat count (typically 5–8 scenes) in JSON before calling any image, video, or TTS generator.
- **Voice Consistency**: Maintain consistent Rioplatense (`vos`, `armate`, `mirá`) or Neutral Spanish (`tú`/`usted`, `arma`, `mira`) throughout the entire script.

## Inputs
- `product_brief.json`
- `ad_strategy.json`
- `hooks.json` (winner hook)
- `target_duration_sec` (`15` | `20` | `30`)
- `language_variant` (`es-AR` | `es-419`)

## Structured Deliverables
Return `script.json`:
```json
{
  "script_id": "string",
  "duration_target_sec": 20,
  "language_variant": "es-AR | es-419",
  "full_voiceover_text": "string",
  "beats": [
    {
      "beat_index": 1,
      "act": "hook | problem | proof | cta",
      "start_sec": 0.0,
      "end_sec": 2.8,
      "voiceover": "string",
      "on_screen_copy": "string",
      "visual_intent": "string",
      "emotion_pacing": "high_energy | tense | sleek_reveal | confident_close"
    }
  ]
}
```
