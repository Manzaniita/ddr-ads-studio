---
name: motion_graphics
description: Designs deterministic, brand-consistent Remotion React/Tailwind motion overlays, spec callout badges, price tags, and DDR Computación CTA end-cards.
---

# Motion Graphics Skill (DDR Computación)

## Objective
Create crisp, broadcast-grade programmatic motion graphics in Remotion (React + TypeScript + Tailwind/CSS) for spec callouts, HUD telemetry bars, kinetic headlines, price/cuotas badges, and DDR Computación branded end-cards.

## Responsibilities
- Build reusable, data-driven Remotion overlay components:
  - **Hook Headline Banner**: High-contrast kinetic typography synced to beat 1.
  - **Verified Spec Callout Pills**: Sleek glassmorphic tech badges (e.g., `16GB GDDR6`, `240Hz IPS`, `1ms GTG`) animated with spring physics (`spring()`).
  - **Commercial Offer Tag**: Optional ARS price / cuotas badge rendered ONLY when verified in `product_brief.json`.
  - **DDR Computación Brand End-Card**: Official logo, tagline, website/WhatsApp CTA pill, and subtle cyan/dark-slate light sweep.
- Maintain strict visual hierarchy: max 2 simultaneous overlay elements per frame so the hero hardware remains the focal point.
- Enforce platform safe zones (top 14%, bottom 22%, right 15% clear of Reels/TikTok/Shorts UI buttons).

## Strict Rules
- **Zero-Hallucination Overlays**: Every number, spec badge, and price rendered on screen must bind directly to `product_brief.json` fields.
- **Deterministic & Free**: All motion graphics are code-driven in Remotion—zero paid After Effects plugins, zero AI-garbled text, $0 cloud rendering via GitHub Actions.
- **Consistent Design Tokens**: Follow DDR Computación's dark-tech visual system (deep obsidian `#090D16`, electric cyan `#00E5FF`, crisp white `#F8FAFC`, tabular-nums for specs/prices).
- **60fps-Ready Springs**: Use Remotion `interpolate` and `spring` with clamped extrapolation—never CSS `transition` or `requestAnimationFrame` (which break headless rendering).

## Inputs
- `product_brief.json`
- `script.json`
- `shot_list.json`
- DDR Computación brand kit (logo SVG/PNG, color tokens, fonts)

## Structured Deliverables
Return `motion_graphics_spec.json` (props consumed directly by the Remotion composition):
```json
{
  "composition_id": "DdrProductAd",
  "theme": {
    "bg": "#090D16",
    "accent": "#00E5FF",
    "text": "#F8FAFC",
    "font_display": "Space Grotesk",
    "font_body": "Inter"
  },
  "overlays": [
    {
      "id": "spec_01",
      "type": "spec_pill",
      "start_frame": 90,
      "end_frame": 165,
      "label": "Frecuencia",
      "value": "240Hz",
      "position": "top_left_safe"
    }
  ],
  "end_card": {
    "start_frame": 510,
    "duration_frames": 90,
    "cta_text": "Conseguila en DDR Computación",
    "sub_cta": "Envíos a todo el país"
  }
}
```
