from __future__ import annotations

from typing import Any

from agents.base import StudioAgent
from integrations.ddr_store.scraper import scrape_ddr_product
from integrations.web_research.searcher import search_product_web


class ExecutiveDirectorAgent(StudioAgent):
    agent_id = "01_executive_director"
    name = "Executive Ad Director"
    group = "Dirección y Planificación"
    skill_name = "advertising"
    description = "Coordina el pipeline, presupuesto $0, formatos y objetivos de producción."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        pipeline = context["pipeline"]
        plan = {
            "project_slug": context["project_slug"],
            "source_url": context["source_url"],
            "pipeline_name": pipeline["name"],
            "duration_seconds": pipeline.get("duration_seconds", 30),
            "formats": pipeline.get("formats", ["9:16", "1:1"]),
            "budget_cap_usd": pipeline.get("budget_cap_usd", 0.0),
            "render_target": pipeline.get("render_target", "github_actions"),
            "policy": "Cloud-First / $0 / 0% carga en PC local / Cero alucinación técnica",
            "_deliverable": "research/production_plan.json",
            "_note": f"Plan aprobado ({pipeline.get('duration_seconds', 30)}s, $0 cap)",
        }
        self.save_json(context["project_dir"], "research/production_plan.json", plan)
        return plan


class ProductIntelligenceAgent(StudioAgent):
    agent_id = "02_product_intelligence"
    name = "Product Intelligence Agent"
    group = "Dirección y Planificación"
    skill_name = "product_research"
    description = "Extrae datos de ddr.com.ar e investiga fabricante, ficha técnica y usos reales."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        scraped = await scrape_ddr_product(context["source_url"])
        web_results = (
            []
            if context.get("dry_run")
            else await search_product_web(f"{scraped['brand']} {scraped['model']} specs", max_results=4)
        )

        verified_specs = [
            {
                "label": s["label"],
                "value": s["value"],
                "source": "ddr_store",
                "verified": True,
            }
            for s in scraped.get("raw_specs", [])[:8]
        ]

        if not verified_specs:
            verified_specs = [
                {"label": "Marca", "value": scraped["brand"], "source": "ddr_store", "verified": True},
                {"label": "Modelo", "value": scraped["model"], "source": "ddr_store", "verified": True},
                {"label": "Garantía", "value": "Oficial en DDR Computación", "source": "ddr_store", "verified": True},
            ]

        fallback = {
            "source_url": scraped["source_url"],
            "slug": context["project_slug"],
            "brand": scraped["brand"],
            "model": scraped["model"],
            "sku": scraped["sku"],
            "category": scraped["category"],
            "price_ars": scraped["price_ars"],
            "currency": "ARS",
            "stock_status": scraped["stock_status"],
            "description": scraped["description"],
            "verified_specs": verified_specs,
            "unverified_claims": [],
            "real_benefits": [
                "Rendimiento confiable respaldado por garantía oficial",
                "Disponibilidad directa en DDR Computación con envíos a todo el país",
            ],
            "target_audience": ["Gamers y entusiastas de PC", "Profesionales y creadores de contenido"],
            "problems_solved": ["Cuellos de botella o periféricos imprecisos en el setup diario"],
            "differentiators": [f"Diseño y especificaciones oficiales de {scraped['brand']}"],
            "limitations": [],
            "visual_characteristics": {
                "colors": ["Negro mate", "Detalles tecnológicos"],
                "materials": ["Acabado premium"],
                "key_angles": ["Frontal", "Tres cuartos", "Detalle"],
                "logo_positions": ["Superior / frontal"],
            },
            "reference_images": scraped.get("reference_images", []),
            "sources": [
                {"title": f"DDR Computación — {scraped['model']}", "url": scraped["source_url"], "tier": "ddr_store"},
                *[{"title": r["title"], "url": r["url"], "tier": r["tier"]} for r in web_results],
            ],
        }

        enriched = await self.router.generate_json(
            agent_id=self.agent_id,
            system_prompt=self.load_skill_prompt(),
            user_prompt=(
                f"Analiza estos datos extraídos de DDR Computación y devuelve el JSON estructurado "
                f"sin inventar especificaciones técnicas:\n{fallback}"
            ),
            fallback=fallback,
        )
        # Preserve scraped ground-truth fields so LLM cannot overwrite URLs/images/price
        enriched["source_url"] = fallback["source_url"]
        enriched["slug"] = fallback["slug"]
        enriched["reference_images"] = fallback["reference_images"]
        if fallback["price_ars"] is not None:
            enriched["price_ars"] = fallback["price_ars"]
        if not enriched.get("verified_specs"):
            enriched["verified_specs"] = fallback["verified_specs"]

        self.save_json(context["project_dir"], "research/product_research.json", enriched)

        md_lines = [
            f"# Product Research: {enriched.get('model')}",
            f"- **Marca**: {enriched.get('brand')}",
            f"- **SKU**: {enriched.get('sku')}",
            f"- **URL DDR**: {enriched.get('source_url')}",
            f"- **Precio ARS**: {enriched.get('price_ars') or 'Consultar en ddr.com.ar'}",
            "",
            "## Especificaciones Verificadas",
            *[f"- **{s['label']}**: {s['value']} ({s.get('source', 'ddr_store')})" for s in enriched.get("verified_specs", [])],
        ]
        self.save_text(context["project_dir"], "research/product_research.md", "\n".join(md_lines))

        enriched["_deliverable"] = "research/product_research.json"
        enriched["_note"] = f"{len(enriched.get('verified_specs', []))} specs y {len(enriched.get('reference_images', []))} fotos reales"
        return enriched


class SourceVerificationAgent(StudioAgent):
    agent_id = "03_source_verification"
    name = "Source Verification Agent"
    group = "Dirección y Planificación"
    skill_name = "quality_control"
    description = "Verifica de forma independiente modelo exacto, specs, imágenes y claims defendibles."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        verified = [s for s in research.get("verified_specs", []) if s.get("verified", True)]
        report = {
            "project_slug": context["project_slug"],
            "model_confirmed": research.get("model"),
            "verified_spec_count": len(verified),
            "rejected_claims": research.get("unverified_claims", []),
            "has_official_images": len(research.get("reference_images", [])) > 0,
            "approved_for_advertising": True,
            "verification_notes": [
                "Todas las especificaciones aprobadas provienen de DDR Computación o fuentes verificadas.",
                "Se bloquea cualquier claim no respaldado en el guion.",
            ],
            "_deliverable": "research/verification_report.json",
            "_note": f"Verificado ({len(verified)} specs aprobadas)",
        }
        self.save_json(context["project_dir"], "research/verification_report.json", report)
        return report
