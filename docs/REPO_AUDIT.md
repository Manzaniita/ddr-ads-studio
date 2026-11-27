# DDR Ads Studio — External Repository Audit & Cloud-First Integration Architecture

> **Scope**: Technical audit of 8 open-source video production, AI orchestration, and rendering repositories to determine how **DDR Ads Studio** (DDR Computación, Argentina) achieves agency-grade short-form hardware commercials with **0% local PC GPU/CPU load** and a **$0 free-tier cloud cost profile**.

---

## Executive Summary Matrix

| Repository | Role in DDR Ads Studio | Integration Strategy | License / Compatibility | Local PC Load | Cloud Cost Profile |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Remotion** (`remotion-dev/remotion`) | Primary programmatic video, 2.5D product motion, subtitles & motion-graphics renderer | **Native Engine** (runs in GitHub Actions headless Chromium) | Remotion License (Free for individuals & teams ≤3 people; commercial license required above threshold) | **0%** (GitHub Actions) | **$0** (GitHub Actions free minutes) |
| **FFmpeg** (`FFmpeg/FFmpeg`) | Audio mixing, sidechain ducking, `-14 LUFS` normalization, H.264 packaging & `ffprobe` QA | **Native Engine** (CLI in GitHub Actions / cloud runner) | LGPL v2.1+ / GPL v2+ (CLI invocation is fully permissive for commercial media output) | **0%** (GitHub Actions) | **$0** (Open-source CLI) |
| **Whisper** (`openai/whisper`) | Word-level Spanish speech-to-text alignment (fallback when human VO is used) | **Remote Cloud API** (Groq Whisper Large-v3-Turbo API; primary timing uses Edge-TTS native word boundaries) | MIT License | **0%** (Groq Cloud API) | **$0** (Groq Free Tier / Edge-TTS Free) |
| **ComfyUI** (`Comfy-Org/ComfyUI`) | Optional advanced studio lighting / ControlNet / IP-Adapter product compositing | **Remote Cloud Worker** (headless Google Colab T4 / Kaggle / HuggingFace Spaces via JSON workflow API) | GPL-3.0 (API-isolated remote worker avoids linking conflicts) | **0%** (Colab/Cloud GPU) | **$0** (Colab Free Tier / Gemini Imagen Free) |
| **OpenMontage** (`tjebastin/openmontage`) | Declarative JSON timeline & multi-track montage orchestration blueprint | **Architectural Pattern** (adopt JSON timeline schema & Remotion/FFmpeg bridge concepts) | Open-source (verify repo license before vendoring code; re-implement schema cleanly) | **0%** (JSON orchestration) | **$0** |
| **Agentic Video Foundry** (`ZetaZeroHub/agentic-video-foundry`) | Multi-agent video pipeline state machine (research → script → assets → render → QA) | **Architectural Pattern** (adopt staged job-manifest state machine & fail-fast QC gates) | Open-source (pattern inspiration; clean-room TypeScript/Python implementation) | **0%** (Cloud LLM calls) | **$0** (Gemini / Groq Free Tier) |
| **COOKIE** (`jlouage/COOKIE---AI-Video-Production-Framework`) | Structured cinematography, shot-list continuity & prompt-engineering framework | **Architectural Pattern** (adopt shot-list continuity tokens & structured scene JSON into `skills/`) | Open-source (workflow/prompt pattern adoption) | **0%** (Text/JSON only) | **$0** |
| **Vox Ad Factory** (`adissonaires/vox-ad-factory`) | Direct-response ad angle generation, hook testing & voice-first commercial pacing | **Architectural Pattern** (adopt ad-angle matrix, hook-first script structure & Edge-TTS pacing) | Open-source (ad-factory pipeline pattern adoption) | **0%** (Cloud LLM + Edge-TTS) | **$0** |

---

## Detailed Repository Audits

### 1. OpenMontage (`tjebastin/openmontage`)
- **Role in DDR Ads Studio**: Reference model for decoupling creative direction from rendering via a declarative, track-based JSON montage specification (video clips, overlays, SFX cues, music beds, and captions).
- **Integration Strategy**: **Architectural Pattern**. Rather than taking on heavy external framework coupling, DDR Ads Studio implements a lean, strongly typed `timeline.json` schema inspired by OpenMontage that maps directly into Remotion `<Sequence>` tracks and FFmpeg audio filtergraphs.
- **License / Compatibility Notes**: Clean-room adoption of declarative timeline patterns avoids dependency drift and licensing friction.
- **Hardware Impact**: **0% local PC load** — timeline compilation is lightweight JSON manipulation executed in Node.js/Python inside GitHub Actions.
- **Cost Profile**: **$0** (zero paid APIs or proprietary SaaS required).

---

### 2. Agentic Video Foundry (`ZetaZeroHub/agentic-video-foundry`)
- **Role in DDR Ads Studio**: Blueprint for an autonomous multi-agent video production pipeline with discrete specialist stages, shared artifact manifests, and automated quality-control retry loops.
- **Integration Strategy**: **Architectural Pattern**. We adapt its staged pipeline architecture into DDR Ads Studio's 15 modular `skills/` (`product_research` → `advertising` → `hook_generation` → `storytelling` → `cinematography` → `product_visual_fidelity` → `image_generation` → `video_generation` → `voiceover` → `sound_design` → `motion_graphics` → `editing` → `subtitles` → `quality_control` → `platform_optimization`) backed by JSON artifacts per job.
- **License / Compatibility Notes**: Clean-room orchestration in TypeScript/Python ensures full ownership and zero upstream breaking changes.
- **Hardware Impact**: **0% local PC load** — all agent reasoning runs via free-tier cloud LLM APIs (Google Gemini Free Tier / Groq).
- **Cost Profile**: **$0** (free-tier LLM quotas easily cover dozens of ad scripts and QA checks per day).

---

### 3. COOKIE (`jlouage/COOKIE---AI-Video-Production-Framework`)
- **Role in DDR Ads Studio**: Reference framework for maintaining visual continuity, lighting consistency, camera choreography, and strict prompt structure across multi-shot AI video productions.
- **Integration Strategy**: **Architectural Pattern**. Its structured continuity rules (locked environment, lighting key, lens profile, and subject anchors) are distilled directly into our `cinematography`, `product_visual_fidelity`, and `image_generation` skills so every shot in a DDR Computación ad looks like it was filmed in the same dark-tech studio.
- **License / Compatibility Notes**: Concept/prompt-architecture adoption only; no external runtime dependencies.
- **Hardware Impact**: **0% local PC load** — pure prompt/JSON planning executed in cloud LLMs.
- **Cost Profile**: **$0**.

---

### 4. Vox Ad Factory (`adissonaires/vox-ad-factory`)
- **Role in DDR Ads Studio**: Reference pattern for high-converting, voice-first performance ads—combining hook variations, rapid direct-response pacing, and automated voiceover-to-cut synchronization.
- **Integration Strategy**: **Architectural Pattern**. Adapted specifically for Argentine hardware retail (`es-AR` / `es-419`), combining Vox Ad Factory's hook-first commercial cadence with DDR Computación's zero-hallucination spec verification and free `edge-tts` synthesis.
- **License / Compatibility Notes**: Architectural pattern adoption; avoids paid TTS/SaaS lock-in commonly found in commercial ad-factory templates.
- **Hardware Impact**: **0% local PC load** — `edge-tts` streams neural Spanish audio directly from Microsoft's cloud endpoints in <3 seconds on any runner.
- **Cost Profile**: **$0** (`edge-tts` + Gemini/Groq free tier).

---

### 5. Remotion (`remotion-dev/remotion`)
- **Role in DDR Ads Studio**: The **core visual rendering engine**. Renders 1080×1920 (9:16), 1080×1080 (1:1), and 1920×1080 (16:9) commercials combining:
  - Exact real-product PNGs animated with 2.5D parallax, spring zooms, and studio light sweeps (eliminating AI hardware warping).
  - Programmatic spec callout pills, price/cuotas tags, and DDR Computación branded end-cards.
  - Frame-accurate, karaoke-highlighted Spanish subtitles.
- **Integration Strategy**: **Native Engine**. Embedded directly in the project's `remotion/` workspace and rendered headlessly via `npx remotion render` inside a **GitHub Actions** workflow (`ubuntu-latest`), uploading final MP4s as workflow artifacts or to cloud storage.
- **License / Compatibility Notes**: Remotion's **Company License** is **free for individuals and small teams of up to 3 people** (check current Remotion licensing terms if DDR Computación's engineering/media team grows beyond 3 seats).
- **Hardware Impact**: **0% local PC load** — Chromium headless rendering and frame encoding run entirely on GitHub Actions cloud runners.
- **Cost Profile**: **$0** (GitHub Actions provides 2,000 free Linux minutes/month on private repos and unlimited on public repos; a 20s 1080p ad renders in ~1–2 minutes).

---

### 6. FFmpeg (`FFmpeg/FFmpeg`)
- **Role in DDR Ads Studio**: The **core media post-production & QA engine**. Handles:
  - Voiceover silence trimming and dynamic sidechain ducking of music under speech.
  - Broadcast loudness normalization (`loudnorm` to `-14 LUFS`, `-1.0 dBTP`).
  - Final H.264 (`yuv420p`, `+faststart`) + AAC 192kbps mobile-optimized encoding.
  - Automated `ffprobe` technical verification in `quality_control`.
- **Integration Strategy**: **Native Engine**. Pre-installed or installed via `apt-get` in GitHub Actions Linux runners and invoked by our build/QA scripts.
- **License / Compatibility Notes**: LGPL v2.1+ / GPL v2+. Invoking the standalone `ffmpeg` / `ffprobe` CLI binary as an external process is standard industry practice and fully compatible with commercial ad production.
- **Hardware Impact**: **0% local PC load** — runs in seconds on GitHub Actions cloud runners.
- **Cost Profile**: **$0** (100% free and open source).

---

### 7. ComfyUI (`Comfy-Org/ComfyUI`)
- **Role in DDR Ads Studio**: Optional **remote cloud studio-visual worker** for advanced background plate generation, studio lighting relighting (IC-Light), or ControlNet/IP-Adapter compositing when standard cloud image APIs are insufficient.
- **Integration Strategy**: **Remote Cloud Worker (Opt-In)**. Never installed locally on the user's PC. When needed, DDR Ads Studio dispatches a headless ComfyUI workflow JSON to a free **Google Colab T4 GPU** notebook (or HuggingFace Space / Kaggle notebook) exposed via temporary API, while defaulting to zero-setup cloud APIs (Gemini Imagen / HF Inference) for everyday runs.
- **License / Compatibility Notes**: GPL-3.0. Keeping ComfyUI isolated as a remote HTTP/notebook worker ensures clean separation from the main repository.
- **Hardware Impact**: **0% local PC load** — 100% offloaded to remote Colab/cloud GPUs.
- **Cost Profile**: **$0** (Google Colab free T4 tier + free cloud image inference fallbacks).

---

### 8. Whisper (`openai/whisper`)
- **Role in DDR Ads Studio**: Precision Spanish word-level timestamp alignment for kinetic captions when using human-recorded voiceovers or validating audio sync.
- **Integration Strategy**: **Remote Cloud API (Secondary) + Edge-TTS Native Timestamps (Primary)**.
  - **Primary Path**: `edge-tts` natively emits word-level boundary timestamps alongside the MP3 at $0 cost and zero extra latency.
  - **Secondary Path (Human VO / Verification)**: Call **Groq's Cloud Whisper API** (`whisper-large-v3-turbo`) which transcribes a 30-second Spanish ad in <1 second with word timestamps.
- **License / Compatibility Notes**: MIT License (fully permissive).
- **Hardware Impact**: **0% local PC load** — zero local PyTorch/CUDA weights downloaded or executed.
- **Cost Profile**: **$0** (Edge-TTS is free; Groq's free tier provides generous daily audio transcription quotas).

---

## End-to-End Zero-Local-Load Cloud Stack Summary

1. **LLM Reasoning, Research, Scripts & Vision QC**: Google Gemini API (Free Tier) + Groq Llama (Free Tier) — **$0 / 0% local CPU**.
2. **Voiceover (`es-AR` & `es-419`) + Word Timestamps**: Microsoft `edge-tts` (+ Groq Whisper fallback) — **$0 / 0% local CPU**.
3. **Backdrop Plates & Optional Advanced Compositing**: Free cloud image APIs / Remote Google Colab ComfyUI T4 worker — **$0 / 0% local GPU**.
4. **2.5D Product Motion, Subtitles, Motion Graphics & Final Render**: Remotion + FFmpeg running headlessly on **GitHub Actions (`ubuntu-latest`)** — **$0 / 0% local CPU/GPU**.
