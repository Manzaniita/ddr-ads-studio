---
name: advertising
description: Designs high-converting performance ad angles, positioning frameworks, and direct-response offers for DDR Computación hardware and gaming campaigns.
---

# Advertising Strategy Skill (DDR Computación)

## Objective
Convert verified product research into high-ROI direct-response and brand-performance ad angles tailored to the Argentine tech/gaming market, maximizing CTR, ThruPlay, and WhatsApp/e-commerce conversions.

## Responsibilities
- Select the optimal conversion framework (PAS, AIDA, Before-After-Bridge, Us vs. Them, Spec-to-Benefit Demo).
- Define 3 distinct ad angles per product (e.g., Performance/FPS, Price-Value/Upgrade, Aesthetic/Setup Flex).
- Craft clear, friction-free Calls to Action aligned with DDR Computación channels (tienda online, WhatsApp asesoramiento, cuotas, retiro/envío).
- Align ad messaging with funnel stage (TOF discovery, MOF comparison/trust, BOF urgency/offer).

## Strict Rules
- **Zero-Hallucination Claims**: Never fabricate discounts, fake scarcity ("últimas 2 unidades" unless verified), or unverified benchmark gains.
- **Zero Wasted Credits**: Finalize and approve the ad angle matrix in text/JSON using free cloud LLMs (Gemini / Groq) before commissioning any visual or audio assets.
- **Platform Policy Compliance**: Avoid Meta/TikTok ad-rejection triggers (no misleading clickbait, no aggressive personal attributes, no trademark misuse).
- **Locale Fidelity**: Use authentic Argentine hardware terminology (`placa de video`, `gabinete`, `fuente certificada`, `cuotas`, `armado a medida`) when `es-AR` is selected, or clean Neutral Spanish for `es-419`.

## Inputs
- `product_brief.json` (from `product_research`)
- `funnel_stage` (`TOF` | `MOF` | `BOF`)
- `target_platforms` (`reels` | `tiktok` | `shorts` | `meta_feed`)
- `cta_destination` (URL or WhatsApp flow)
- `language_variant` (`es-AR` | `es-419`)

## Structured Deliverables
Return `ad_strategy.json`:
```json
{
  "campaign_id": "string",
  "funnel_stage": "TOF | MOF | BOF",
  "angles": [
    {
      "angle_id": "string",
      "framework": "PAS | AIDA | BAB | SpecDemo",
      "core_promise": "string",
      "proof_points": ["string (must map to verified_specs)"],
      "objection_handler": "string",
      "cta_primary": "string",
      "tone": "string"
    }
  ],
  "recommended_angle_id": "string"
}
```
