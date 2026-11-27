from __future__ import annotations

from typing import Any


def build_social_delivery_pack(
    product: dict[str, Any],
    brief: dict[str, Any],
    qa_report: dict[str, Any],
) -> dict[str, Any]:
    model = product.get("model", "Producto DDR")
    brand = product.get("brand", "DDR Computación")
    url = product.get("source_url", "https://ddr.com.ar")
    cta = brief.get("cta", {}).get("primary", "Conseguilo en ddr.com.ar")
    specs = [f"{s['label']}: {s['value']}" for s in product.get("verified_specs", [])[:3]]
    specs_line = " | ".join(specs) if specs else "Calidad y rendimiento verificado"

    caption = (
        f"{model} ya disponible en DDR Computación.\n\n"
        f"{specs_line}\n\n"
        f"{cta}\n"
        f"Link: {url}\n\n"
        f"#DDRComputacion #HardwareArgentina #SetupGamer #{brand.replace(' ', '')}"
    )
    return {
        "platforms": ["instagram_reels", "tiktok", "youtube_shorts"],
        "caption": caption,
        "cta": cta,
        "hashtags": ["#DDRComputacion", "#HardwareArgentina", "#TechArgentina", "#Setup"],
        "qa_passed": qa_report.get("overall_passed", True),
        "formats": ["9:16 (1080x1920)", "1:1 (1080x1080)", "16:9 (1920x1080)", "15s Hook Variant"],
    }
