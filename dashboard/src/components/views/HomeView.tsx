import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Cpu,
  DollarSign,
  Film,
  Link2,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  AspectFormat,
  CreateProjectPayload,
  PipelineType,
  RenderMode,
  StudioProject,
} from '../../types/studio';

interface HomeViewProps {
  projects: StudioProject[];
  onCreateProject: (payload: CreateProjectPayload) => Promise<void>;
  onOpenProject: (projectId: string) => void;
  isCreating: boolean;
}

const PIPELINES: { id: PipelineType; label: string; desc: string }[] = [
  { id: '30s', label: '30s Performance', desc: 'Spot completo Meta/TikTok' },
  { id: '15s', label: '15s Flash', desc: 'Impacto rápido Shorts/Reels' },
  { id: 'cinematic', label: 'Cinematic', desc: 'Showcase premium hardware' },
  { id: 'ugc', label: 'UGC Review', desc: 'Estilo creador natural AR' },
  { id: 'demo', label: 'Tech Demo', desc: 'Foco specs & benchmarks' },
  { id: 'multi-variant', label: 'Multi-Variant', desc: '3 hooks A/B simultáneos' },
];

const FORMATS: { id: AspectFormat; label: string; hint: string }[] = [
  { id: '9:16', label: '9:16 Vertical', hint: 'Reels / TikTok / Shorts' },
  { id: '1:1', label: '1:1 Cuadrado', hint: 'Feed IG / Meta Ads' },
  { id: '16:9', label: '16:9 Horizontal', hint: 'YouTube / Web Hero' },
];

const RENDER_MODES: { id: RenderMode; label: string; detail: string }[] = [
  {
    id: 'github-actions',
    label: 'GitHub Actions',
    detail: 'Remotion Cloud · 2,000 min/mes gratis · 0% PC local',
  },
  {
    id: 'colab',
    label: 'Google Colab',
    detail: 'Runner remoto gratuito para video + audio',
  },
  {
    id: 'plan-only',
    label: 'Solo Planificación',
    detail: 'Guion, storyboard, SRT y JSON en < 20s',
  },
];

export function HomeView({
  projects,
  onCreateProject,
  onOpenProject,
  isCreating,
}: HomeViewProps) {
  const [ddrUrl, setDdrUrl] = useState(
    'https://ddr.com.ar/productos/placa-de-video-rtx-4070-super-12gb-gddr6x/'
  );
  const [pipeline, setPipeline] = useState<PipelineType>('30s');
  const [formats, setFormats] = useState<AspectFormat[]>(['9:16', '1:1', '16:9']);
  const [renderMode, setRenderMode] = useState<RenderMode>('github-actions');
  const [error, setError] = useState<string | null>(null);

  const toggleFormat = (fmt: AspectFormat) => {
    setFormats((prev) => {
      if (prev.includes(fmt)) {
        return prev.length > 1 ? prev.filter((f) => f !== fmt) : prev;
      }
      return [...prev, fmt];
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = ddrUrl.trim();
    if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
      setError('Ingresá una URL válida de https://ddr.com.ar/...');
      return;
    }
    setError(null);
    await onCreateProject({
      ddrUrl: cleaned,
      pipeline,
      formats,
      renderMode,
    });
  };

  const totalCost = projects.reduce((acc, p) => acc + p.costUsd, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Studio KPIs */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="studio-surface rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Anuncios producidos</span>
            <Film className="h-4 w-4 text-[#38BDF8]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-white">
              {projects.length}
            </span>
            <span className="text-xs text-[#10B981]">100% QA trazable</span>
          </div>
        </div>

        <div className="studio-surface rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Costo total acumulado</span>
            <DollarSign className="h-4 w-4 text-[#10B981]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-[#10B981]">
              ${totalCost.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400">Hard Cap $0.00 activo</span>
          </div>
        </div>

        <div className="studio-surface rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Carga PC local</span>
            <Cpu className="h-4 w-4 text-[#38BDF8]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-white">0%</span>
            <span className="text-xs text-slate-400">Offload total a Cloud</span>
          </div>
        </div>
      </section>

      {/* Hero Launcher */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-[#141925] to-[#11151F] p-6 studio-glow-cyan">
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#38BDF8]/10 blur-3xl" />

        <div className="relative space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-[#38BDF8]">
                <Sparkles className="h-3 w-3" />
                Orquestador de 18 Agentes · Free-Tier
              </div>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Pegá el link de ddr.com.ar y creá tu anuncio
              </h2>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Investigación verificada, hooks en español AR, guion temporizado, mezcla 6-tracks y render Remotion en la nube sin exigir tu computadora.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* URL Input */}
            <div>
              <label className="mb-1.5 block font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                URL del producto en DDR Computación
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="url"
                    value={ddrUrl}
                    onChange={(e) => setDdrUrl(e.target.value)}
                    placeholder="https://ddr.com.ar/productos/..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#090B10] py-2.5 pr-4 pl-10 font-mono text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-[#38BDF8]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#38BDF8] px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                >
                  <Rocket className="h-4 w-4" />
                  {isCreating ? 'Lanzando 18 agentes...' : 'Crear Anuncio'}
                </button>
              </div>
              {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
            </div>

            {/* Pipeline selector */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                  1. Pipeline creativo
                </span>
                <span className="font-mono text-[11px] text-[#38BDF8]">
                  Seleccionado: {pipeline}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {PIPELINES.map((item) => {
                  const selected = pipeline === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPipeline(item.id)}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-[#38BDF8]/60 bg-[#171C28] text-white'
                          : 'border-white/[0.08] bg-[#090B10]/70 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {item.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Formats & Render Mode */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <span className="mb-2 block font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                  2. Formatos de salida
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {FORMATS.map((fmt) => {
                    const checked = formats.includes(fmt.id);
                    return (
                      <label
                        key={fmt.id}
                        className={`flex cursor-pointer flex-col rounded-xl border p-2.5 transition ${
                          checked
                            ? 'border-[#38BDF8]/50 bg-[#171C28]'
                            : 'border-white/[0.08] bg-[#090B10]/70 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-white">
                            {fmt.id}
                          </span>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFormat(fmt.id)}
                            className="h-3.5 w-3.5 accent-[#38BDF8]"
                          />
                        </div>
                        <span className="mt-1 text-[11px] text-slate-400">
                          {fmt.hint}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-2 block font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                  3. Modo de render en la nube
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {RENDER_MODES.map((mode) => {
                    const selected = renderMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setRenderMode(mode.id)}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          selected
                            ? 'border-[#38BDF8]/50 bg-[#171C28]'
                            : 'border-white/[0.08] bg-[#090B10]/70 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                          <Cloud className="h-3.5 w-3.5 text-[#38BDF8]" />
                          {mode.label}
                        </div>
                        <p className="mt-1 text-[10px] leading-snug text-slate-400">
                          {mode.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Recent Projects Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Proyectos recientes</h3>
            <p className="text-xs text-slate-400">
              Seleccioná cualquier campaña para inspeccionar su guion, audio, QA y entregas.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500">
            {projects.length} proyectos en estudio
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {projects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenProject(project.id)}
              className="group studio-surface flex flex-col justify-between rounded-xl p-4 text-left transition hover:border-[#38BDF8]/40 hover:bg-[#141925]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#171C28] px-2 py-0.5 font-mono text-[10px] uppercase text-[#38BDF8]">
                    {project.pipeline} · {project.durationSec}s
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                      project.status === 'qa_verified'
                        ? 'bg-emerald-500/15 text-[#10B981]'
                        : 'bg-sky-500/15 text-[#38BDF8]'
                    }`}
                  >
                    {project.status === 'qa_verified' ? (
                      <ShieldCheck className="h-3 w-3" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    {project.status === 'qa_verified'
                      ? `QA ${project.qaScore}%`
                      : project.status === 'rendering'
                        ? 'Render Cloud'
                        : 'Planificado'}
                  </span>
                </div>

                <h4 className="mt-3 line-clamp-2 text-sm font-semibold text-white group-hover:text-[#38BDF8]">
                  {project.title}
                </h4>
                <p className="mt-1 truncate font-mono text-[11px] text-slate-500">
                  {project.research.sku} · {project.research.priceArs}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.formats.map((f) => (
                    <span
                      key={f}
                      className="rounded border border-white/[0.08] bg-[#090B10] px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {f}
                    </span>
                  ))}
                  <span className="rounded border border-white/[0.08] bg-[#090B10] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    {project.renderMode}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                <span className="font-mono text-[11px] text-[#10B981]">
                  Costo ${project.costUsd.toFixed(2)}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-300 group-hover:text-white">
                  Abrir proyecto
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
