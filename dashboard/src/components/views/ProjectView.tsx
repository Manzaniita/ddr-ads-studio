import { useState } from 'react';
import {
  CheckCircle2,
  Clapperboard,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Layers,
  Mic,
  PackageCheck,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { StudioProject } from '../../types/studio';

interface ProjectViewProps {
  project: StudioProject;
  onTriggerRender: () => void;
  onOpenEditor: () => void;
}

type ProjectTab =
  | 'research'
  | 'estrategia'
  | 'guion'
  | 'storyboard'
  | 'timeline'
  | 'audio'
  | 'qa'
  | 'entrega';

const TABS: { id: ProjectTab; label: string; icon: typeof SearchCheck }[] = [
  { id: 'research', label: 'Producto & Research', icon: SearchCheck },
  { id: 'estrategia', label: 'Estrategia & Hooks', icon: Sparkles },
  { id: 'guion', label: 'Guion Temporizado', icon: FileText },
  { id: 'storyboard', label: 'Storyboard & Escenas', icon: Clapperboard },
  { id: 'timeline', label: 'Timeline', icon: Layers },
  { id: 'audio', label: 'Audio (A1–A6)', icon: Volume2 },
  { id: 'qa', label: 'Informe de QA', icon: ShieldCheck },
  { id: 'entrega', label: 'Entrega Final', icon: PackageCheck },
];

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ProjectView({
  project,
  onTriggerRender,
  onOpenEditor,
}: ProjectViewProps) {
  const [activeTab, setActiveTab] = useState<ProjectTab>('research');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Project Header Banner */}
      <div className="studio-surface flex flex-col justify-between gap-4 rounded-xl p-5 md:flex-row md:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-[#38BDF8]">
              {project.research.sku}
            </span>
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-[#10B981]">
              QA Verificado · {project.qaScore}/100
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {project.pipeline} · {project.durationSec}s · ${project.costUsd.toFixed(2)}
            </span>
          </div>
          <h2 className="mt-2 truncate text-lg font-semibold text-white">
            {project.title}
          </h2>
          <a
            href={project.ddrUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-sky-400 hover:underline"
          >
            {project.ddrUrl}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenEditor}
            className="rounded-lg border border-white/[0.1] bg-[#171C28] px-3 py-2 text-xs font-medium text-slate-100 transition hover:border-[#38BDF8]/50"
          >
            Abrir en Editor
          </button>
          <button
            type="button"
            onClick={onTriggerRender}
            className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#1D4ED8]"
          >
            Despachar Render
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                active
                  ? 'border-[#38BDF8]/50 bg-[#171C28] text-white'
                  : 'border-white/[0.06] bg-[#11151F] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#38BDF8]' : 'text-slate-500'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'research' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="studio-surface space-y-4 rounded-xl p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Ficha técnica extraída (ddr.com.ar)
              </h3>
              <span className="font-mono text-xs text-[#10B981]">
                {project.research.priceArs}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {project.research.category} · {project.research.installments} ·{' '}
              <span className="text-emerald-400">{project.research.stockStatus}</span>
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-white/[0.06] bg-[#090B10] p-3.5">
                <div className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
                  Especificaciones clave
                </div>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-200">
                  {project.research.keySpecs.map((spec) => (
                    <li key={spec} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#090B10] p-3.5">
                <div className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
                  Diferenciales DDR Computación
                </div>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-200">
                  {project.research.differentiators.map((diff) => (
                    <li key={diff} className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                      <span>{diff}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="studio-surface space-y-3 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white">
              Fuentes verificadas ({project.research.sources.length})
            </h3>
            <div className="space-y-2.5">
              {project.research.sources.map((src) => (
                <a
                  key={src.id}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-lg border border-white/[0.08] bg-[#090B10] p-3 transition hover:border-[#38BDF8]/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium text-[#38BDF8]">
                      {src.domain}
                    </span>
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-[#10B981]">
                      {src.claimsExtracted} claims
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-200">{src.label}</p>
                  <p className="mt-1 font-mono text-[10px] text-slate-500">
                    Verificado: {src.verifiedAt}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'estrategia' && (
        <div className="space-y-4">
          <div className="studio-surface rounded-xl p-5">
            <div className="font-mono text-[10px] tracking-wider text-[#38BDF8] uppercase">
              Tesis creativa & performance
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {project.strategySummary}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {project.hooks.map((hook, idx) => (
              <div
                key={hook.id}
                className={`rounded-xl border p-4 ${
                  hook.selected
                    ? 'border-[#38BDF8]/50 bg-[#171C28]'
                    : 'border-white/[0.08] bg-[#11151F]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    HOOK #{idx + 1}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                      hook.selected
                        ? 'bg-emerald-500/15 text-[#10B981]'
                        : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {hook.selected ? 'Seleccionado' : 'Variante A/B'}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-medium text-white">
                  “{hook.hookText}”
                </p>
                <div className="mt-3 space-y-1 border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400">
                  <div>
                    <span className="text-slate-500">Ángulo:</span> {hook.angle}
                  </div>
                  <div>
                    <span className="text-slate-500">Audiencia:</span> {hook.targetAudience}
                  </div>
                  <div className="font-mono text-[#38BDF8]">
                    Retención estimada: {hook.predictedRetention}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'guion' && (
        <div className="studio-surface overflow-hidden rounded-xl">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Mic className="h-4 w-4 text-[#38BDF8]" />
              <h3 className="text-sm font-semibold text-white">
                Guion temporizado (Edge-TTS es-AR)
              </h3>
            </div>
            <span className="font-mono text-xs text-slate-400">
              Duración total: 00:{project.durationSec.toString().padStart(2, '0')}.0
            </span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {project.script.map((seg) => (
              <div
                key={seg.id}
                className="grid grid-cols-1 gap-3 px-5 py-4 md:grid-cols-12"
              >
                <div className="md:col-span-3">
                  <div className="font-mono text-xs font-semibold text-[#38BDF8]">
                    {seg.timecode}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">{seg.speaker}</div>
                  <span className="mt-1.5 inline-block rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">
                    Tono: {seg.emotion}
                  </span>
                </div>
                <div className="space-y-1.5 md:col-span-5">
                  <div className="font-mono text-[10px] uppercase text-slate-500">
                    Locución (VO)
                  </div>
                  <p className="text-sm text-white">“{seg.voiceover}”</p>
                </div>
                <div className="space-y-1.5 md:col-span-4">
                  <div className="inline-block rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#38BDF8]">
                    {seg.onScreenText}
                  </div>
                  <p className="text-xs text-slate-400">{seg.visualDirection}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'storyboard' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {project.scenes.map((scene) => (
            <div
              key={scene.id}
              className="studio-surface overflow-hidden rounded-xl"
            >
              <div
                className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3"
                style={{
                  background: `linear-gradient(90deg, ${scene.accentColor}1A 0%, rgba(17,21,31,0) 70%)`,
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#090B10] font-mono text-xs font-semibold text-white">
                    0{scene.index}
                  </span>
                  <h4 className="text-sm font-semibold text-white">{scene.title}</h4>
                </div>
                <span className="font-mono text-xs text-[#38BDF8]">
                  {scene.startSec.toFixed(1)}s–{scene.endSec.toFixed(1)}s ({scene.durationSec}s)
                </span>
              </div>
              <div className="space-y-2.5 p-4 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-[#090B10] p-2.5">
                    <div className="font-mono text-[10px] text-slate-500">PLANO / CÁMARA</div>
                    <div className="mt-0.5 text-slate-200">{scene.shotType}</div>
                    <div className="text-[11px] text-slate-400">{scene.cameraMotion}</div>
                  </div>
                  <div className="rounded-lg bg-[#090B10] p-2.5">
                    <div className="font-mono text-[10px] text-slate-500">COMPONENTE REMOTION</div>
                    <div className="mt-0.5 font-mono text-[#38BDF8]">
                      &lt;{scene.remotionComponent} /&gt;
                    </div>
                    <div className="text-[11px] text-slate-400">{scene.badgeText}</div>
                  </div>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-[#090B10] p-2.5">
                  <div className="font-mono text-[10px] text-slate-500">ILUMINACIÓN & DIRECCIÓN</div>
                  <p className="mt-0.5 text-slate-300">{scene.lighting}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    {scene.visualPrompt}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="studio-surface space-y-4 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Mapa de Timeline Maestro ({project.durationSec}s · 30fps)
            </h3>
            <button
              type="button"
              onClick={onOpenEditor}
              className="text-xs font-medium text-[#38BDF8] hover:underline"
            >
              Abrir en Editor interactivo →
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>00:00.0</span>
              <span>00:{Math.round(project.durationSec / 2).toString().padStart(2, '0')}.0</span>
              <span>00:{project.durationSec.toString().padStart(2, '0')}.0</span>
            </div>
            {/* Video Track */}
            <div className="flex h-12 overflow-hidden rounded-lg border border-white/[0.08] bg-[#090B10]">
              {project.scenes.map((scene) => {
                const widthPct = (scene.durationSec / project.durationSec) * 100;
                return (
                  <div
                    key={scene.id}
                    style={{
                      width: `${widthPct}%`,
                      borderLeft: '1px solid rgba(255,255,255,0.08)',
                      backgroundColor: `${scene.accentColor}22`,
                    }}
                    className="flex flex-col justify-center overflow-hidden px-2.5"
                  >
                    <span className="truncate text-[11px] font-semibold text-white">
                      V{scene.index} · {scene.title}
                    </span>
                    <span className="truncate font-mono text-[10px] text-slate-300">
                      {scene.remotionComponent}
                    </span>
                  </div>
                );
              })}
            </div>
            {/* Audio Summary Bars */}
            {project.audioTracks.map((track) => (
              <div
                key={track.id}
                className="relative flex h-8 items-center rounded-md border border-white/[0.06] bg-[#090B10]"
              >
                <div className="z-10 flex w-28 shrink-0 items-center gap-1.5 border-r border-white/[0.08] bg-[#11151F] px-2.5 h-full">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: track.color }}
                  />
                  <span className="font-mono text-[10px] font-semibold text-slate-200">
                    {track.id}
                  </span>
                  <span className="truncate text-[10px] text-slate-400">
                    {track.name}
                  </span>
                </div>
                <div className="relative flex-1 h-full">
                  {track.clips.map((clip, i) => {
                    const left = (clip.startSec / project.durationSec) * 100;
                    const width =
                      ((clip.endSec - clip.startSec) / project.durationSec) * 100;
                    return (
                      <div
                        key={`${track.id}-${i}`}
                        style={{
                          left: `${left}%`,
                          width: `${Math.max(width, 4)}%`,
                          backgroundColor: `${track.color}33`,
                          borderColor: `${track.color}80`,
                        }}
                        className="absolute top-1 bottom-1 flex items-center overflow-hidden rounded border px-1.5 font-mono text-[9px] text-white"
                      >
                        <span className="truncate">{clip.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'audio' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {project.audioTracks.map((track) => (
            <div key={track.id} className="studio-surface rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold text-[#090B10]"
                    style={{ backgroundColor: track.color }}
                  >
                    {track.id}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">{track.name}</div>
                    <div className="text-[11px] text-slate-400">{track.role}</div>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#38BDF8]">{track.lufs}</span>
              </div>
              <div className="mt-3 space-y-1.5 rounded-lg bg-[#090B10] p-3 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Fuente:</span>
                  <span className="truncate pl-2 text-slate-200">{track.source}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Proveedor:</span>
                  <span className="text-[#10B981]">{track.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Ganancia:</span>
                  <span className="text-slate-200">{track.gainDb.toFixed(1)} dB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Clips activos:</span>
                  <span className="text-slate-200">{track.clips.length}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'qa' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {project.qaReports.map((report) => (
            <div key={report.category} className="studio-surface rounded-xl p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">{report.category}</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#10B981]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {report.score}/100
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-slate-500">
                {report.auditor}
              </p>
              <div className="mt-4 space-y-2.5">
                {report.checks.map((chk) => (
                  <div
                    key={chk.id}
                    className="rounded-lg border border-white/[0.06] bg-[#090B10] p-3"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                      <div>
                        <div className="text-xs font-medium text-slate-100">
                          {chk.label}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400">{chk.detail}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'entrega' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="studio-surface space-y-4 rounded-xl p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">
              Copy & CTA listos para campaña
            </h3>

            <div className="space-y-3">
              <div className="rounded-lg border border-white/[0.08] bg-[#090B10] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase text-slate-500">
                    Headline
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('headline', project.delivery.headline)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#38BDF8] hover:underline"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedKey === 'headline' ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <p className="mt-1 text-sm font-semibold text-white">
                  {project.delivery.headline}
                </p>
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-[#090B10] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase text-slate-500">
                    Primary Copy
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('copy', project.delivery.primaryCopy)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#38BDF8] hover:underline"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedKey === 'copy' ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {project.delivery.primaryCopy}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#090B10] p-3.5">
                <div>
                  <span className="font-mono text-[10px] uppercase text-slate-500">
                    Call to Action
                  </span>
                  <div className="text-xs font-semibold text-[#38BDF8]">
                    {project.delivery.cta}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.delivery.hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-[#171C28] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="studio-surface space-y-3 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white">
              Descargas & Entregables
            </h3>
            <p className="text-xs text-slate-400">
              Formatos: {project.delivery.formatsReady.join(', ')} ·{' '}
              {project.delivery.estimatedFileSizeMb} MB aprox.
            </p>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={onTriggerRender}
                className="flex w-full items-center justify-between rounded-lg bg-[#2563EB] px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-[#1D4ED8]"
              >
                <span className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  MP4 Master (Cloud Render)
                </span>
                <span className="font-mono text-[10px] opacity-80">1080p</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    `${project.id}_subtitulos.srt`,
                    project.delivery.srtContent,
                    'text/plain;charset=utf-8'
                  )
                }
                className="flex w-full items-center justify-between rounded-lg border border-white/[0.1] bg-[#171C28] px-3.5 py-2.5 text-xs font-medium text-slate-100 transition hover:border-[#38BDF8]/50"
              >
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#38BDF8]" />
                  Descargar Subtítulos (.SRT)
                </span>
                <span className="font-mono text-[10px] text-slate-400">UTF-8</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    `${project.id}_bundle.json`,
                    JSON.stringify(project, null, 2),
                    'application/json;charset=utf-8'
                  )
                }
                className="flex w-full items-center justify-between rounded-lg border border-white/[0.1] bg-[#171C28] px-3.5 py-2.5 text-xs font-medium text-slate-100 transition hover:border-[#38BDF8]/50"
              >
                <span className="flex items-center gap-2">
                  <FileCode2 className="h-4 w-4 text-[#10B981]" />
                  Exportar Proyecto (.JSON)
                </span>
                <span className="font-mono text-[10px] text-slate-400">Full Spec</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
