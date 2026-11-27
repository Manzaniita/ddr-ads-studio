from __future__ import annotations

import json
import re
from typing import Any
from urllib.parse import urljoin, urlparse

import httpx
from bs4 import BeautifulSoup


def _clean_text(value: str | None) -> str:
    if not value:
        return ""
    return re.sub(r"\s+", " ", value).strip()


def _parse_price(raw: Any) -> float | None:
    if raw is None:
        return None
    if isinstance(raw, (int, float)):
        return float(raw)
    digits = re.sub(r"[^\d.,]", "", str(raw))
    if not digits:
        return None
    # Handle Argentine format like 129.999,00 or 129999
    if "," in digits and "." in digits:
        digits = digits.replace(".", "").replace(",", ".")
    elif digits.count(".") > 1:
        digits = digits.replace(".", "")
    elif "," in digits:
        digits = digits.replace(",", ".")
    try:
        return float(digits)
    except ValueError:
        return None


async def scrape_ddr_product(url: str) -> dict[str, Any]:
    """
    Extracts structured product data from a ddr.com.ar product URL using JSON-LD,
    OpenGraph metadata, and semantic HTML selectors. Lightweight network call only.
    """
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        ),
        "Accept-Language": "es-AR,es;q=0.9,en;q=0.8",
    }

    slug = urlparse(url).path.strip("/").split("/")[-1] or "ddr-producto"
    readable_name = slug.replace("-", " ").replace("_", " ").title()

    try:
        async with httpx.AsyncClient(timeout=20.0, follow_redirects=True, headers=headers) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            html = resp.text
    except Exception as exc:
        return {
            "fetch_status": "fallback_offline",
            "fetch_note": f"No se pudo acceder en vivo a {url}: {exc}",
            "source_url": url,
            "slug": slug,
            "brand": "DDR Computación",
            "model": readable_name,
            "sku": slug.upper()[:16],
            "category": "Tecnología & Hardware",
            "price_ars": None,
            "currency": "ARS",
            "stock_status": "verificar_en_tienda",
            "description": f"Producto publicado en DDR Computación: {readable_name}.",
            "raw_specs": [],
            "reference_images": [],
        }

    soup = BeautifulSoup(html, "lxml")

    # 1. Try JSON-LD Product schema
    ld_product: dict[str, Any] = {}
    for script in soup.find_all("script", type="application/ld+json"):
        try:
            data = json.loads(script.string or "{}")
            candidates = data if isinstance(data, list) else data.get("@graph", [data])
            for item in candidates:
                if isinstance(item, dict) and item.get("@type") in ("Product", ["Product"]):
                    ld_product = item
                    break
        except Exception:
            continue

    og_title = (soup.find("meta", property="og:title") or {}).get("content", "")
    og_desc = (soup.find("meta", property="og:description") or {}).get("content", "")
    og_image = (soup.find("meta", property="og:image") or {}).get("content", "")
    h1 = _clean_text(soup.find("h1").get_text(" ") if soup.find("h1") else "")

    model = _clean_text(ld_product.get("name") or h1 or og_title or readable_name)
    brand_raw = ld_product.get("brand", {})
    brand = (
        _clean_text(brand_raw.get("name"))
        if isinstance(brand_raw, dict)
        else _clean_text(str(brand_raw))
    ) or (model.split(" ")[0] if model else "DDR Computación")

    offers = ld_product.get("offers", {})
    if isinstance(offers, list) and offers:
        offers = offers[0]
    price_ars = _parse_price(offers.get("price") if isinstance(offers, dict) else None)
    if price_ars is None:
        price_el = soup.select_one(".price, .woocommerce-Price-amount, [itemprop='price']")
        if price_el:
            price_ars = _parse_price(price_el.get("content") or price_el.get_text(" "))

    sku = _clean_text(str(ld_product.get("sku") or "")) or slug.upper()[:16]
    description = _clean_text(ld_product.get("description") or og_desc)

    # Extract images
    images: list[dict[str, Any]] = []
    seen_urls: set[str] = set()

    def _add_img(img_url: str, angle: str = "gallery") -> None:
        if not img_url:
            return
        abs_url = urljoin(url, img_url)
        if abs_url not in seen_urls and abs_url.startswith("http"):
            seen_urls.add(abs_url)
            images.append({"url": abs_url, "source": "ddr_store", "is_official": True, "angle": angle})

    ld_imgs = ld_product.get("image", [])
    if isinstance(ld_imgs, str):
        _add_img(ld_imgs, "hero")
    elif isinstance(ld_imgs, list):
        for idx, u in enumerate(ld_imgs[:6]):
            if isinstance(u, str):
                _add_img(u, "hero" if idx == 0 else f"angle_{idx}")

    if og_image:
        _add_img(og_image, "hero")

    for img in soup.select("img[src]")[:12]:
        src = img.get("data-large_image") or img.get("data-src") or img.get("src") or ""
        if any(k in src.lower() for k in ("product", "uploads", "wp-content", "ddr", "cdn")):
            _add_img(src, "gallery")

    # Extract specification tables / bullet points
    raw_specs: list[dict[str, str]] = []
    for row in soup.select("table tr")[:20]:
        cells = [_clean_text(c.get_text(" ")) for c in row.find_all(["th", "td"])]
        if len(cells) >= 2 and cells[0] and cells[1]:
            raw_specs.append({"label": cells[0][:60], "value": cells[1][:140]})

    if not raw_specs:
        for li in soup.select(".woocommerce-product-details__short-description li, .product-description li")[:10]:
            txt = _clean_text(li.get_text(" "))
            if ":" in txt:
                k, v = txt.split(":", 1)
                raw_specs.append({"label": k.strip()[:60], "value": v.strip()[:140]})
            elif txt:
                raw_specs.append({"label": "Característica", "value": txt[:140]})

    # DDR Computación often lists specs inside description separated by '>' or '•' or '|'
    if not raw_specs and description:
        parts = re.split(r"\s*(?:>|•|\||\n)\s*", description)
        for part in parts[:12]:
            part = _clean_text(part)
            if ":" in part:
                k, v = part.split(":", 1)
                if k.strip() and v.strip():
                    raw_specs.append({"label": k.strip()[:50], "value": v.strip()[:120]})

    return {
        "fetch_status": "live_ok",
        "source_url": url,
        "slug": slug,
        "brand": brand,
        "model": model,
        "sku": sku,
        "category": _clean_text(str(ld_product.get("category") or "Tecnología & Hardware")),
        "price_ars": price_ars,
        "currency": "ARS",
        "stock_status": "in_stock" if "InStock" in str(offers.get("availability", "")) else "consultar",
        "description": description,
        "raw_specs": raw_specs,
        "reference_images": images[:6],
    }
