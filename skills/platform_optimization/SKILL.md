---
name: platform_optimization
description: Packages approved master ads into platform-native specs, aspect ratios, thumbnails, captions, and UTM-ready publishing metadata for Reels, TikTok, Shorts, and Meta Ads.
---

# Platform Optimization Skill (DDR Computación)

## Objective
Adapt and package each QA-approved master video for maximum organic reach and paid ad performance across Instagram Reels, TikTok, YouTube Shorts, and Meta Feed/Stories—complete with native copy, hashtags, cover frames, and tracking tags.

## Responsibilities
- Produce platform-specific deliverables from the single master timeline:
  - **Instagram Reels / Meta Stories (`9:16`, 1080x1920)**: H.264 MP4 `< 30MB`, clean cover thumbnail (`1080x1920` with central `1:1` grid-safe title), Meta Ads primary text (short + long), headline, and CTA button recommendation (`Comprar` / `Enviar mensaje`).
  - **TikTok (`9:16`, 1080x1920)**: Punchy native caption (<150 chars), 4–6 targeted Argentine gaming/tech hashtags (`#PCGamerArgentina`, `#DDRComputacion`, `#HardwareArgentina`), spark-ad friendly hook.
  - **YouTube Shorts (`9:16`, 1080x1920)**: SEO-optimized title (<60 chars with exact product SKU/model), description with verified spec bullet list.
  - **Meta Feed (`1:1` or `4:5`)**: Optional cropped/re-framed Remotion variant when requested by campaign brief.
- Generate a high-CTR static cover frame (`thumbnail.jpg`) using Remotion `renderStill` so the video never displays a blurry transition frame in feeds.

## Strict Rules
- **Single Source of Truth**: All product models, specs, and promos in captions/titles must match `product_brief.json` verbatim.
- **Platform Safe-Zone Compliance**: Re-verify that no CTA or price badge is obscured by TikTok's right-side action bar or Instagram's bottom caption gradient.
- **Zero Wasted Compute**: Generate copy/metadata via free-tier Gemini/Groq LLMs and export variants/thumbnails in the same GitHub Actions FFmpeg/Remotion job—0% local PC load.
- **No Spammy Hashtag Stuffing**: Cap hashtags at 5–8 high-intent local and hardware-specific tags.

## Inputs
- `product_brief.json`
- `ad_strategy.json`
- `qc_report.json` (must be `PASS`)
- Master `final_ad_9x16.mp4`

## Structured Deliverables
Return `distribution_package.json` plus `thumbnail.jpg` and platform-ready MP4s:
```json
{
  "job_id": "string",
  "master_video": "output/final_ad_9x16.mp4",
  "thumbnail": "output/thumbnail.jpg",
  "platforms": {
    "instagram_reels": {
      "primary_text": "string",
      "headline": "string",
      "cta_button": "SHOP_NOW | SEND_WHATSAPP_MESSAGE",
      "hashtags": ["#DDRComputacion", "#PCGamerArgentina"]
    },
    "tiktok": {
      "caption": "string",
      "hashtags": ["string"]
    },
    "youtube_shorts": {
      "title": "string",
      "description": "string"
    }
  }
}
```
