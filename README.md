# DDR Ads Studio — Autonomous Audiovisual Ad Production System

Sistema multiagente autónomo diseñado para **DDR Computación** (`ddr.com.ar`). Recibe la URL de un producto y orquesta 18 roles especializados para investigar, verificar, diseñar la estrategia, guionar, generar assets, locutar, musicalizar, montar y auditar anuncios publicitarios listos para redes sociales — **con 0% de carga en tu PC local y costo \$0 mediante capas gratuitas en la nube**.

## Arquitectura Cloud-First (0% Carga en tu PC)

| Componente | Motor / Proveedor | Costo | Dónde corre |
|---|---|---|---|
| **Orquestador & 18 Agentes** | Python 3.13 + Gemini API / Groq API | \$0 (Free Tier) | APIs en la nube (script liviano) |
| **Scraping DDR & Research** | HTTPX + BeautifulSoup + DuckDuckGo | \$0 | Red liviana (< 20 MB RAM) |
| **Voz (Locución es-AR)** | Microsoft Edge-TTS Neural (`es-AR-TomasNeural` / `ElenaNeural`) | \$0 | Nube Microsoft (con timestamps) |
| **Transcripción / QA Audio** | Groq Whisper (`whisper-large-v3-turbo`) | \$0 (Free Tier) | Nube Groq |
| **Imágenes / Escenas IA** | Pollinations / Hugging Face Inference / Colab ComfyUI | \$0 | GPU en la nube |
| **Motion Graphics & Render** | Remotion + FFmpeg en **GitHub Actions** o **Google Colab** | \$0 (2000 min/mes) | Servidores Linux en la nube |
| **Dashboard de Estudio** | Vite + React 19 + Tailwind CSS v4 | \$0 | Navegador / Vercel / Cloudflare Pages |

## Inicio Rápido

### 1. Configurar credenciales gratuitas (sin tarjeta)
```bash
cp .env.example .env
```
Completá tus claves gratuitas en `.env`:
- `GEMINI_API_KEY`: obtenela gratis en [Google AI Studio](https://aistudio.google.com/apikey)
- `GROQ_API_KEY`: obtenela gratis en [Groq Console](https://console.groq.com/keys)
- `GITHUB_TOKEN` + `GITHUB_REPO`: opcional para disparar renders en la nube vía GitHub Actions

### 2. Instalar dependencias livianas de Python
```bash
pip install -r requirements.txt
```

### 3. Producir tu primer anuncio desde una URL de DDR
```bash
python -m orchestrator.cli create "https://ddr.com.ar/producto/..." --pipeline product_ad_30s --cloud-render github
```
También podés probar en modo planificación/dry-run (sin gastar ningún crédito):
```bash
python -m orchestrator.cli create "https://ddr.com.ar/producto/..." --dry-run
```

### 4. Levantar la API y el Dashboard
```bash
# Terminal 1: API del orquestador (liviana)
uvicorn orchestrator.api_server:app --reload --port 8000

# Terminal 2: Dashboard del estudio
cd dashboard && npm run dev
```

## Render en la Nube (Sin usar tu PC)

1. **GitHub Actions (Automático)**: Subí este repo a GitHub. El workflow `.github/workflows/render-ad.yml` recibe la ruta del proyecto (`projects/<slug>/timeline/timeline.json`), renderiza 9:16, 1:1 y 16:9 con Remotion + FFmpeg en servidores de GitHub y te deja el MP4 + SRT listo para descargar en Artifacts.
2. **Google Colab (GPU Gratuita)**: Abrí `integrations/colab/ddr_cloud_render.ipynb` en Colab para renderizar o correr workflows de ComfyUI sin usar tu CPU ni GPU.

## Estructura del Monorepo

- `orchestrator/` — Director ejecutivo, state machine, gestor de presupuesto \$0, reintentos, router LLM, CLI y API FastAPI.
- `agents/` — Los 18 agentes especializados (Dirección, Estrategia, Producción Audiovisual y QA).
- `skills/` — 15 módulos `SKILL.md` con conocimiento publicitario, cinematográfico y técnico.
- `integrations/` — Conectores para `ddr.com.ar`, web research, Gemini/Groq, Edge-TTS, HF/Pollinations/ComfyUI, Remotion, FFmpeg y GitHub Actions.
- `pipelines/` — Flujos declarativos (`30s`, `15s`, `60s`, `ugc`, `cinematic`, `demo`, `multiple_variants`).
- `templates/` — Esquemas JSON auditables para cada entregable.
- `render_engine/` — Proyecto Remotion + React para composición y motion graphics.
- `dashboard/` — Interfaz web del estudio (Inicio, Proyecto, Control de Agentes, Editor, Biblioteca, Costos).
- `docs/REPO_AUDIT.md` — Auditoría técnica de los 8 repositorios de GitHub de referencia.
