---
name: hook_generation
description: Generates scroll-stopping 0-3 second visual, verbal, and on-screen text hooks engineered for high 3-second retention on Reels, TikTok, and Shorts.
---

# Hook Generation Skill (DDR Computación)

## Objective
Stop the scroll within the first 1.5 to 3.0 seconds using synchronized visual disruption, punchy spoken copy, and bold kinetic text tailored to gamers and PC builders in Argentina.

## Responsibilities
- Produce 5 distinct hook variations per selected ad angle across proven archetypes:
  1. **Pattern Interrupt / Macro Reveal** (extreme close-up of RGB, heatsink, or unboxing sound).
  2. **Pain-Point Callout** (e.g., "¿Tu PC se tilda justo en la clutch?").
  3. **Bold Verified Spec Claim** (e.g., "240Hz reales sin gastar una fortuna").
  4. **Setup Transformation / Comparison** (before/after frame drop vs. buttery smooth).
  5. **Curiosity / Contrarian Tech Take** (e.g., "El error #1 al elegir placa de video en 2026").
- Pair every verbal hook with an exact visual cue, SFX hit, and max-6-word on-screen headline.

## Strict Rules
- **3-Second Hard Cap**: Spoken hook must be under 9 words (approx. 2.2–2.8 seconds at energetic pacing).
- **Zero-Hallucination Specs**: Any number or technical claim in the hook must come verbatim from `product_brief.json`.
- **Zero Wasted Credits**: Rank and score all 5 hooks via Gemini/Groq text evaluation; only the winning hook(s) proceed to media generation.
- **No Clickbait Disconnect**: The hook must pay off immediately in seconds 3–8 of the ad.

## Inputs
- `product_brief.json`
- `ad_strategy.json`
- `language_variant` (`es-AR` | `es-419`)

## Structured Deliverables
Return `hooks.json`:
```json
{
  "selected_angle_id": "string",
  "hooks": [
    {
      "hook_id": "string",
      "archetype": "macro_reveal | pain_callout | spec_claim | comparison | contrarian",
      "spoken_line": "string (max 9 words)",
      "on_screen_text": "string (max 6 words)",
      "visual_action": "string",
      "sfx_cue": "string",
      "retention_score_estimate": 1
    }
  ],
  "winner_hook_id": "string"
}
```
