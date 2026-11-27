---
name: voiceover
description: Synthesizes natural, energetic Argentine (es-AR) or Neutral Spanish (es-419) commercial voiceovers using 100% free Edge-TTS with exact duration and word-level timing.
---

# Voiceover Skill (DDR Computación)

## Objective
Generate broadcast-clear, natural-sounding Spanish commercial voiceovers tailored to DDR Computación's brand voice—supporting authentic Argentine Spanish (`es-AR`) and Neutral Latin American Spanish (`es-419`) at $0 cost.

## Responsibilities
- Select the optimal Edge-TTS neural voice for the campaign:
  - **Argentine Spanish (`es-AR`)**: `es-AR-TomasNeural` (energetic male tech host) or `es-AR-ElenaNeural` (modern, crisp female presenter).
  - **Neutral Spanish (`es-419`)**: `es-MX-JorgeNeural` / `es-CO-GonzaloNeural` / `es-MX-DaliaNeural`.
- Tune speech rate (`+5%` to `+12%` for punchy short-form ads), pitch, and natural punctuation pauses so pronunciation of hardware brands/acronyms (`RTX`, `NVMe`, `DDR5`, `Hz`, `FPS`, `RGB`, `SSD`) sounds natural in Spanish.
- Generate normalized phonetic overrides where needed (e.g., `"GeForce"` -> `"Yi-Fors"`, `"Hz"` -> `"hercios"`, `"RGB"` -> `"erre-ge-be"`).
- Export both the clean audio file and word-level boundary timestamps (`.vtt` / `.json`) directly from Edge-TTS (or refine via Groq Whisper free tier) to drive frame-accurate subtitles and editing cuts.

## Strict Rules
- **100% Free Cloud-First TTS**: Default to Microsoft `edge-tts` (Python CLI/library, $0 unlimited free usage, runs in seconds on GitHub Actions). Never consume paid ElevenLabs/OpenAI TTS credits unless explicitly configured and authorized.
- **Exact Script Fidelity**: Never alter verified specs or commercial offers during phonetic cleanup.
- **Duration Lock**: If rendered VO exceeds `target_duration_sec` by >10%, tighten rate or flag `storytelling` for trimming before rendering video.
- **Zero Local Load**: Execute synthesis and FFmpeg silence-trimming/normalization in cloud workers (GitHub Actions / serverless).

## Inputs
- `script.json`
- `language_variant` (`es-AR` | `es-419`)
- `voice_persona` (`energetic_male` | `modern_female`)

## Structured Deliverables
Return `voiceover_manifest.json` plus `voiceover.mp3` and `word_timestamps.json`:
```json
{
  "job_id": "string",
  "engine": "edge-tts",
  "voice_id": "es-AR-TomasNeural",
  "rate": "+8%",
  "total_duration_sec": 19.4,
  "audio_path": "assets/audio/voiceover.mp3",
  "word_timestamps_path": "assets/audio/word_timestamps.json"
}
```
