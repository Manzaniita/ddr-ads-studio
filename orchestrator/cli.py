from __future__ import annotations

import asyncio
import json
from typing import Optional

import typer
from rich.console import Console
from rich.table import Table

from integrations.remotion.cloud_dispatcher import dispatch_github_cloud_render
from orchestrator.budget_manager import BudgetManager
from orchestrator.config import settings
from orchestrator.director_agent import produce_ad

app = typer.Typer(help="DDR Ads Studio — Sistema de agentes publicitarios autónomos (Cloud-First / $0)")
console = Console()


@app.command()
def create(
    url: str = typer.Argument(..., help="URL del producto en https://ddr.com.ar/..."),
    pipeline: str = typer.Option("product_ad_30s", "--pipeline", "-p", help="Pipeline a ejecutar"),
    dry_run: bool = typer.Option(False, "--dry-run", help="Ejecutar sin llamadas pagas ni render"),
    cloud_render: bool = typer.Option(False, "--cloud-render", help="Disparar render en GitHub Actions"),
    budget_cap: Optional[float] = typer.Option(None, "--budget-cap", help="Límite de presupuesto en USD"),
) -> None:
    """Produce un paquete publicitario completo a partir de una URL de DDR Computación."""
    console.print(f"[bold cyan]DDR Ads Studio[/] iniciando producción para: [underline]{url}[/]")
    result = asyncio.run(
        produce_ad(
            source_url=url,
            pipeline=pipeline,
            dry_run=dry_run,
            budget_cap_usd=budget_cap,
            trigger_cloud_render=cloud_render,
        )
    )
    console.print_json(json.dumps(result, ensure_ascii=False, indent=2))


@app.command("list")
def list_projects() -> None:
    """Lista los proyectos publicitarios generados."""
    table = Table(title="Proyectos DDR Ads Studio")
    table.add_column("Slug", style="cyan")
    table.add_column("Pipeline")
    table.add_column("Estado", style="green")
    table.add_column("Costo USD", justify="right")

    for state_file in sorted(settings.projects_dir.glob("*/state.json")):
        data = json.loads(state_file.read_text(encoding="utf-8"))
        cost = data.get("budget", {}).get("spent_usd", 0.0)
        table.add_row(
            data.get("project_slug", state_file.parent.name),
            data.get("pipeline", "-"),
            data.get("status", "-"),
            f"${cost:.4f}",
        )
    console.print(table)


@app.command()
def render(
    slug: str = typer.Argument(..., help="Slug del proyecto en projects/<slug>"),
    compositions: str = typer.Option("DDRAdVertical,DDRAdSquare", help="Composiciones separadas por coma"),
) -> None:
    """Dispara el render en la nube vía GitHub Actions (0% carga en PC local)."""
    comps = [c.strip() for c in compositions.split(",") if c.strip()]
    res = asyncio.run(dispatch_github_cloud_render(project_slug=slug, compositions=comps))
    console.print_json(json.dumps(res, ensure_ascii=False, indent=2))


@app.command()
def budget() -> None:
    """Muestra el resumen global de costos y cuotas gratuitas."""
    console.print_json(json.dumps(BudgetManager.global_summary(), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    app()
