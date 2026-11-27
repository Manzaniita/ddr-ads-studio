---
name: product_research
description: Extracts verified hardware specifications, USPs, pricing signals, and audience pain points for DDR Computación tech and gaming products with zero hallucinations.
---

# Product Research Skill (DDR Computación)

## Objective
Gather, verify, and structure 100% factual technical specifications, value propositions, and buyer insights for any hardware, peripheral, or PC build sold by DDR Computación (Argentina) before creative production begins.

## Responsibilities
- Parse official manufacturer datasheets, SKU identifiers, and DDR Computación product listings.
- Identify the target buyer persona in Argentina (competitive gamer, content creator, workstation/office user, budget upgrader).
- Translate raw hardware specs (e.g., VRM phases, refresh rate, TDP, PCIe Gen, switch type, DPI) into tangible user benefits.
- Extract local commercial hooks (cuotas sin interés, garantía oficial, stock inmediato, envíos a todo el país) only when provided in the brief.
- Flag missing, ambiguous, or unverified specs explicitly instead of guessing.

## Strict Rules
- **Zero-Hallucination Specs**: Never invent FPS numbers, clock speeds, warranty durations, prices, or compatibility claims. If a spec is not in the input or official source, mark it `"UNVERIFIED"`.
- **Zero Wasted Credits**: Perform all text parsing and research synthesis via free-tier cloud LLMs (Gemini Free Tier / Groq Llama) before triggering any image or video generation.
- **Cloud-First Execution**: Run scraping/API lookups via lightweight serverless or GitHub Actions workflows—0% local heavy compute.
- **Language Adaptation**: Support both Rioplatense Spanish (`vos`, local gaming slang used naturally) and Neutral Spanish depending on the campaign brief.

## Inputs
- `product_name` / `sku` (string)
- `source_urls` or raw product datasheet text / DDR Computación catalog snippet
- `price_ars` and financing terms (optional, must be explicitly supplied)
- `language_variant` (`es-AR` | `es-419`)
- `campaign_goal` (`awareness` | `conversion` | `retargeting`)

## Structured Deliverables
Return a validated `product_brief.json` containing:
```json
{
  "sku": "string",
  "brand": "string",
  "model": "string",
  "category": "gpu | cpu | monitor | peripheral | pc_build | storage | audio",
  "verified_specs": [{ "label": "string", "value": "string", "source": "string" }],
  "unverified_gaps": ["string"],
  "top_3_usps": ["string"],
  "target_persona": {
    "segment": "string",
    "pain_points": ["string"],
    "desired_outcome": "string"
  },
  "commercial_offer": {
    "price_display": "string | null",
    "promo_hooks": ["string"]
  }
}
```
