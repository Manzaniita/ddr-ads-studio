import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AgentsView } from './components/views/AgentsView';
import { CostsQuotasView } from './components/views/CostsQuotasView';
import { EditorPreviewView } from './components/views/EditorPreviewView';
import { HomeView } from './components/views/HomeView';
import { LibraryView } from './components/views/LibraryView';
import { ProjectView } from './components/views/ProjectView';
import {
  DEMO_AGENT_LOGS,
  DEMO_AGENTS,
  DEMO_PROJECTS,
  DEMO_QUOTAS,
} from './data/demoData';
import {
  checkApiHealth,
  createAdProject,
  getAgentsState,
  getApiBaseUrl,
  getQuotas,
  listProjects,
  triggerCloudRender,
} from './lib/api';
import type {
  AgentLogEntry,
  AgentNode,
  ConnectionMode,
  CreateProjectPayload,
  QuotaService,
  StudioProject,
  StudioView,
} from './types/studio';

export default function App() {
  const [activeView, setActiveView] = useState<StudioView>('inicio');
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>('demo');
  const [projects, setProjects] = useState<StudioProject[]>(DEMO_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    DEMO_PROJECTS[0].id
  );
  const [agents, setAgents] = useState<AgentNode[]>(DEMO_AGENTS);
  const [agentLogs, setAgentLogs] = useState<AgentLogEntry[]>(DEMO_AGENT_LOGS);
  const [quotas, setQuotas] = useState<QuotaService[]>(DEMO_QUOTAS);
  const [hardCapEnabled, setHardCapEnabled] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'info';
  } | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' = 'success') => {
      setToast({ message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 4200);
    },
    []
  );

  const syncWithBackend = useCallback(async (announce = false) => {
    const [projRes, agentRes, quotaRes] = await Promise.all([
      listProjects(),
      getAgentsState(),
      getQuotas(),
    ]);
    setProjects(projRes.projects);
    setAgents(agentRes.agents);
    setAgentLogs(agentRes.logs);
    setQuotas(quotaRes.quotas);
    setConnectionMode(projRes.mode);
    if (announce) {
      showToast(
        projRes.mode === 'connected'
          ? `Conectado al orquestador FastAPI (${getApiBaseUrl()})`
          : `Backend no disponible en ${getApiBaseUrl()} — usando Modo Demo Local`,
        projRes.mode === 'connected' ? 'success' : 'info'
      );
    }
  }, [showToast]);

  useEffect(() => {
    void syncWithBackend(false);
  }, [syncWithBackend]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const handleCreateProject = async (payload: CreateProjectPayload) => {
    setIsCreating(true);
    try {
      const { project, mode } = await createAdProject(payload);
      setConnectionMode(mode);
      setProjects((prev) => [project, ...prev]);
      setActiveProjectId(project.id);
      setActiveView('proyecto');
      showToast(
        `Proyecto "${project.title}" creado (${project.pipeline} · $0.00)`,
        'success'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleTriggerRender = async () => {
    if (!activeProject) return;
    setIsRendering(true);
    try {
      const res = await triggerCloudRender(
        activeProject.id,
        activeProject.renderMode
      );
      setConnectionMode(res.mode);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeProject.id ? { ...p, status: 'rendering' } : p
        )
      );
      showToast(res.message, 'success');
    } finally {
      setIsRendering(false);
    }
  };

  const handleRefreshConnection = async () => {
    const mode = await checkApiHealth();
    setConnectionMode(mode);
    await syncWithBackend(true);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#090B10] text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        connectionMode={connectionMode}
        activeProject={activeProject}
        hardCapEnabled={hardCapEnabled}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          activeView={activeView}
          projects={projects}
          activeProject={activeProject}
          onSelectProject={setActiveProjectId}
          onTriggerRender={() => void handleTriggerRender()}
          onRefreshConnection={() => void handleRefreshConnection()}
          isRendering={isRendering}
          connectionMode={connectionMode}
        />

        <main className="flex-1 overflow-y-auto px-6 py-6">
          {activeView === 'inicio' && (
            <HomeView
              projects={projects}
              onCreateProject={handleCreateProject}
              onOpenProject={(id) => {
                setActiveProjectId(id);
                setActiveView('proyecto');
              }}
              isCreating={isCreating}
            />
          )}

          {activeView === 'proyecto' && (
            <ProjectView
              project={activeProject}
              onTriggerRender={() => void handleTriggerRender()}
              onOpenEditor={() => setActiveView('editor')}
            />
          )}

          {activeView === 'agentes' && (
            <AgentsView agents={agents} logs={agentLogs} />
          )}

          {activeView === 'editor' && (
            <EditorPreviewView project={activeProject} />
          )}

          {activeView === 'biblioteca' && <LibraryView />}

          {activeView === 'costos' && (
            <CostsQuotasView
              quotas={quotas}
              projects={projects}
              hardCapEnabled={hardCapEnabled}
              onToggleHardCap={setHardCapEnabled}
            />
          )}
        </main>
      </div>

      {/* Studio Toast */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex max-w-md items-center gap-2.5 rounded-xl border border-white/15 bg-[#171C28]/95 px-4 py-3 text-xs text-slate-100 shadow-2xl backdrop-blur">
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-[#38BDF8]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
