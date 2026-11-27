import { CloudUpload, RefreshCw } from 'lucide-react';
import type { ConnectionMode, StudioProject, StudioView } from '../types/studio';

interface TopBarProps {
  activeView: StudioView;
  projects: StudioProject[];
  activeProject: StudioProject;
  onSelectProject: (id: string) => void;
  onTriggerRender: () => void;
  onRefreshConnection: () => void;
  isRendering: boolean;
  connectionMode: ConnectionMode;
}

const VIEW_TITLES: Record<StudioView, { title: string; subtitle: string }> = {
  inicio: {
    title: 'Estudio de Lanzamiento',
    subtitle: 'Generación autónoma de anuncios desde fichas de ddr.com.ar',
  },
  proyecto: {
    title: 'Inspección de Proyecto',
    subtitle: 'Research verificado, estrategia, guion, storyboard, audio 6-tracks y QA',
  },
  agentes: {
    title: 'Control de Agentes (18)',
    subtitle: 'Orquestación en 4 etapas bajo proveedores Free-Tier y costo $0.00',
  },
  editor: {
    title: 'Editor & Preview de Estudio',
    subtitle: 'Previsualización multi-aspecto, playhead y mezclador A1–A6',
  },
  biblioteca: {
    title: 'Biblioteca & Brand Kit DDR',
    subtitle: 'Tokens oficiales DDR Computación, audio CC0 y plantillas Remotion',
  },
  costos: {
    title: 'Costos & Cuotas Free-Tier',
    subtitle: 'Monitoreo en tiempo real con bloqueo de gasto estricto en $0.00',
  },
};

export function TopBar({
  activeView,
  projects,
  activeProject,
  onSelectProject,
  onTriggerRender,
  onRefreshConnection,
  isRendering,
  connectionMode,
}: TopBarProps) {
  const meta = VIEW_TITLES[activeView];

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#090B10]/90 px-6 backdrop-blur-md">
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold tracking-tight text-white">
          {meta.title}
        </h1>
        <p className="truncate text-xs text-slate-400">{meta.subtitle}</p>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Project switcher */}
        <label className="hidden items-center gap-2 rounded-lg border border-white/[0.08] bg-[#11151F] px-2.5 py-1.5 text-xs text-slate-400 md:flex">
          <span className="font-mono text-[10px] uppercase text-slate-500">
            Activo
          </span>
          <select
            value={activeProject.id}
            onChange={(e) => onSelectProject(e.target.value)}
            className="max-w-[220px] truncate bg-transparent text-xs font-medium text-slate-100 outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#11151F] text-slate-100">
                {p.title}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onRefreshConnection}
          title={
            connectionMode === 'connected'
              ? 'Reconectar con FastAPI'
              : 'Verificar si el backend FastAPI está activo'
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#11151F] text-slate-300 transition hover:border-sky-500/40 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onTriggerRender}
          disabled={isRendering}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white shadow-[0_0_20px_-6px_rgba(37,99,235,0.8)] transition hover:bg-[#1D4ED8] disabled:opacity-60"
        >
          <CloudUpload className="h-3.5 w-3.5" />
          {isRendering ? 'Despachando...' : 'Render Cloud'}
        </button>
      </div>
    </header>
  );
}
