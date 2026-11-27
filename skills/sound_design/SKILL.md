---
name: sound_design
description: Curates and mixes royalty-free music beds, punchy tech SFX, risers, and broadcast loudness normalization via FFmpeg for DDR Computación ads.
---

# Sound Design Skill (DDR Computación)

## Objective
Build an impactful, high-energy audio landscape—combining royalty-free electronic/tech music beds with tactile hardware SFX (whooshes, bass impacts, mechanical clicks, UI glitches)—that elevates perceived production value without masking the voiceover.

## Responsibilities
- Map SFX cues to exact beat transitions from `shot_list.json` (0.0s hook impact, spec pop-in ticks, scene-cut whooshes, CTA power-up swell).
- Select royalty-free/CC0 music tracks matching the product vibe (cyberpunk/esports synth for GPUs & monitors, clean lo-fi/tech minimal for workstations & office builds).
- Mix audio tracks in FFmpeg (`amix`, `sidechaincompress` / volume ducking) so music automatically ducks `-14dB` to `-18dB` beneath voiceover speech.
- Master final stereo mix to `-14 LUFS` integrated loudness (true peak `-1.0 dBTP`) for Instagram Reels, TikTok, and YouTube Shorts.

## Strict Rules
- **100% Copyright-Safe Audio**: Use only CC0 / royalty-free local library assets or verified procedural FFmpeg/Web-Audio SFX—never copyrighted commercial music that triggers Meta/TikTok mutes.
- **Voiceover Intelligibility First**: Music and SFX must never overpower Spanish narration; apply strict sidechain ducking and high-pass filtering on music beds.
- **Zero Wasted Credits**: Reuse a curated, tagged DDR Computación SFX & music library stored in the repo/cloud storage; never pay per SFX generation.
- **Cloud-First Mixing**: Execute all FFmpeg audio ducking, trimming, and `loudnorm` passes inside GitHub Actions runners (0% local PC load).

## Inputs
- `script.json`
- `shot_list.json`
- `voiceover_manifest.json` (exact VO duration and word timestamps)
- Royalty-free music/SFX library index

## Structured Deliverables
Return `audio_mix.json` plus mastered `audio_master.wav` / `audio_master.aac`:
```json
{
  "job_id": "string",
  "music_track": { "id": "string", "bpm": 128, "gain_db": -16, "ducking_db": -18 },
  "sfx_events": [
    { "time_sec": 0.0, "sfx_id": "sub_impact_01", "gain_db": -4 },
    { "time_sec": 2.8, "sfx_id": "tech_whoosh_02", "gain_db": -6 }
  ],
  "master_spec": {
    "target_lufs": -14.0,
    "true_peak_db": -1.0,
    "output_path": "assets/audio/audio_master.aac"
  }
}
```
