from __future__ import annotations

import re
from typing import Any
from urllib.parse import quote_plus

import httpx
from bs4 import BeautifulSoup


async def search_product_web(query: str, max_results: int = 5) -> list[dict[str, Any]]:
    """
    Lightweight, $0 web search using DuckDuckGo HTML endpoint for manufacturer
    datasheets, reviews, and official product context.
    """
    url = f"https://html.duckduckgo.com/html/?q={quote_plus(query)}"
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        )
    }
    results: list[dict[str, Any]] = []
    try:
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=True, headers=headers) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "lxml")
            for block in soup.select(".result")[:max_results]:
                a = block.select_one(".result__a")
                snip = block.select_one(".result__snippet")
                if not a:
                    continue
                href = a.get("href", "")
                title = re.sub(r"\s+", " ", a.get_text(" ")).strip()
                snippet = re.sub(r"\s+", " ", snip.get_text(" ")).strip() if snip else ""
                results.append(
                    {
                        "title": title,
                        "url": href,
                        "snippet": snippet,
                        "tier": "manufacturer" if any(k in title.lower() for k in ("official", "specs", "datasheet")) else "review",
                    }
                )
    except Exception:
        return []
    return results
