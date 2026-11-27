import {
  Bot,
  Clapperboard,
  FolderKanban,
  Gauge,
  Home,
  Library,
  ShieldCheck,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { ConnectionMode, StudioProject, StudioView } from '../types/studio';

interface SidebarProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  connectionMode: ConnectionMode;
  activeProject: StudioProject;
  hardCapEnabled: boolean;
}

const NAV_ITEMS: {
  id: StudioView;
  label: string;
  subtitle: string;
  icon: typeof Home;
}[] = [
  { id: 'inicio', label: 'Inicio', subtitle: 'Launcher & KPIs', icon: Home },
  { id: 'proyecto', label: 'Proyecto', subtitle: 'Deep-Dive & QA', icon: FolderKanban },
  { id: 'agentes', label: 'Control de Agentes', subtitle: '18 especialistas', icon: Bot },
  { id: 'editor', label: 'Editor & Preview', subtitle: 'Playhead & Mixer A1–A6', icon: Clapperboard },
  { id: 'biblioteca', label: 'Biblioteca', subtitle: 'Brand Kit & Remotion', icon: Library },
  { id: 'costos', label: 'Costos & Cuotas', subtitle: 'Free-Tier Monitor', icon: Gauge },
];

export function Sidebar({
  activeView,
  onSelectView,
  connectionMode,
  activeProject,
  hardCapEnabled,
}: SidebarProps) {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#090B10] select-none">
      {/* Brand header */}
      <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#38BDF8] to-[#2563EB] shadow-[0_0_20px_-4px_rgba(56,189,248,0.55)]">
          <Sparkles className="h-4.5 w-4.5 text-[#090B10]" strokeWidth={2.4} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold tracking-tight text-white">
              DDR Ads Studio
            </span>
            <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#38BDF8]">
              v2.0
            </span>
          </div>
          <p className="truncate text-[11px] text-slate-400">
            ddr.com.ar · Cloud Production
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
        <div className="px-2 pb-1.5 font-mono text-[10px] tracking-widest text-slate-500 uppercase">
          Estudio
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-all ${
                isActive
                  ? 'bg-[#171C28] text-white shadow-[inset_0_0_0_1px_rgba(56,189,248,0.28)]'
                  : 'text-slate-400 hover:bg-[#11151F] hover:text-slate-100'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  isActive ? 'text-[#38BDF8]' : 'text-slate-500 group-hover:text-slate-300'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium leading-tight">
                  {item.label}
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  {item.subtitle}
                </div>
              </div>
              {isActive && (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Active project quick card */}
      <div className="space-y-2.5 border-t border-white/[0.08] p-3">
        <div className="rounded-lg border border-white/[0.08] bg-[#11151F] p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
              Proyecto activo
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#10B981]">
              QA {activeProject.qaScore}%
            </span>
          </div>
          <p className="mt-1 truncate text-xs font-medium text-slate-100">
            {activeProject.title}
          </p>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>{activeProject.pipeline} · {activeProject.durationSec}s</span>
            <span className="text-[#38BDF8]">${activeProject.costUsd.toFixed(2)}</span>
          </div>
        </div>

        {/* Status pills */}
        <div className="flex flex-col gap-1.5">
          <div
            className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 text-[11px] ${
              connectionMode === 'connected'
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                : 'border-sky-500/25 bg-sky-500/10 text-sky-300'
            }`}
          >
            <span className="flex items-center gap-1.5 font-medium">
              {connectionMode === 'connected' ? (
                <Wifi className="h-3.5 w-3.5 text-[#10B981]" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 text-[#38BDF8]" />
              )}
              {connectionMode === 'connected' ? 'API Conectada' : 'Modo Demo Local'}
            </span>
            <span className="font-mono text-[10px] opacity-80">
              {connectionMode === 'connected' ? 'FastAPI' : 'Offline OK'}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-md border border-white/[0.08] bg-[#11151F] px-2.5 py-1.5 text-[11px] text-slate-300">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
              Tope estricto
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#10B981]">
              {hardCapEnabled ? '$0.00 ON' : 'UNLOCKED'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
