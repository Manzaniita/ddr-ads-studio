import {
  DEMO_AGENT_LOGS,
  DEMO_AGENTS,
  DEMO_PROJECTS,
  DEMO_QUOTAS,
} from '../data/demoData';
import type {
  AgentLogEntry,
  AgentNode,
  AgentStage,
  AspectFormat,
  ConnectionMode,
  CreateProjectPayload,
  PipelineType,
  ProviderName,
  QuotaService,
  StudioProject,
} from '../types/studio';

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://127.0.0.1:8010';

async function fetchWithTimeout<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 35000
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export function getApiBaseUrl(): string {
  return API_BASE;
}

function mapPipelineBack(raw?: string): PipelineType {
  if (!raw) return '30s';
  if (raw.includes('15')) return '15s';
  if (raw.includes('ugc')) return 'ugc';
  if (raw.includes('cinematic')) return 'cinematic';
  if (raw.includes('demo')) return 'demo';
  if (raw.includes('variant')) return 'multi-variant';
  return '30s';
}

function normalizeProject(raw: Record<string, any>): StudioProject {
  // Already in StudioProject shape
  if (raw && typeof raw.id === 'string' && Array.isArray(raw.formats) && raw.research?.productName) {
    return raw as StudioProject;
  }

  const base = DEMO_PROJECTS[0];
  const state = raw.state ?? raw;
  const research = raw.research ?? {};
  const brief = raw.brief ?? {};
  const hooksRaw = raw.hooks?.hooks ?? [];
  const scriptRaw = raw.script?.beats ?? [];
  const sbScenes = raw.storyboard?.scenes ?? [];
  const qa = raw.qa_report ?? {};
  const delivery = raw.delivery ?? {};
  const slug = state.project_slug || research.slug || `ddr-${Date.now().toString(36)}`;
  const modelName = research.model || slug.replace(/-/g, ' ');
  const priceNum = research.price_ars;
  const priceStr =
    typeof priceNum === 'number' && priceNum > 0
      ? `$${Math.round(priceNum).toLocaleString('es-AR')} ARS`
      : 'Consultar en ddr.com.ar';

  const specs: string[] = Array.isArray(research.verified_specs)
    ? research.verified_specs.map((s: any) => `${s.label}: ${s.value}`)
    : base.research.keySpecs;

  const sources = Array.isArray(research.sources) && research.sources.length > 0
    ? research.sources.map((s: any, idx: number) => ({
        id: `src-${idx + 1}`,
        label: s.title || 'Fuente verificada',
        url: s.url || state.source_url || 'https://ddr.com.ar',
        domain: (s.url || 'ddr.com.ar').replace(/^https?:\/\//, '').split('/')[0],
        verifiedAt: 'Verificado',
        claimsExtracted: specs.length,
      }))
    : base.research.sources;

  const hooks = Array.isArray(hooksRaw) && hooksRaw.length > 0
    ? hooksRaw.map((h: any, idx: number) => ({
        id: h.id || `hook-${idx + 1}`,
        angle: h.type || 'Visual Impact',
        hookText: h.text || '',
        targetAudience: brief.buyer_persona?.segment || 'Gamers & Entusiastas PC',
        predictedRetention: `${Math.round((h.impact_score || 9) * 10)}%`,
        selected: Boolean(h.selected ?? idx === 0),
      }))
    : base.hooks;

  const script = Array.isArray(scriptRaw) && scriptRaw.length > 0
    ? scriptRaw.map((b: any, idx: number) => ({
        id: `seg-${idx + 1}`,
        startSec: Number(b.start_sec ?? idx * 5),
        endSec: Number(b.end_sec ?? (idx + 1) * 5),
        timecode: `00:${String(Math.floor(b.start_sec ?? 0)).padStart(2, '0')} - 00:${String(Math.floor(b.end_sec ?? 5)).padStart(2, '0')}`,
        speaker: 'Locutor es-AR (Edge-TTS)',
        voiceover: b.voiceover || '',
        onScreenText: b.on_screen_text || '',
        visualDirection: b.delivery_note || b.type || 'Plano producto',
        emotion: b.type === 'hook' ? 'Impacto' : 'Seguro',
      }))
    : base.script;

  const refImages: string[] = Array.isArray(research.reference_images)
    ? research.reference_images.map((r: any) => r.url).filter(Boolean)
    : [];
  const tlScenes = raw.timeline?.scenes ?? [];

  const resolveMediaUrl = (u?: string): string => {
    if (!u) return '';
    if (u.startsWith('http://') || u.startsWith('https://')) return u;
    if (u.startsWith('/project-files/')) return `${API_BASE}${u}`;
    return `${API_BASE}/project-files/${slug}/${u.replace(/^\/+/, '')}`;
  };

  const scenes = Array.isArray(sbScenes) && sbScenes.length > 0
    ? sbScenes.map((s: any, idx: number) => ({
        id: s.scene_id || `S0${idx + 1}`,
        index: idx + 1,
        title: `${s.scene_id || `S0${idx + 1}`} · ${(s.scene_type || 'escena').toUpperCase()}`,
        startSec: Number(s.start_sec ?? idx * 5),
        endSec: Number(s.end_sec ?? (idx + 1) * 5),
        durationSec: Number(s.duration_sec ?? 5),
        shotType: s.shot_type || 'Close-up',
        cameraMotion: s.camera_movement || 'zoom_in',
        lighting: s.lighting || 'Rim Cyan DDR',
        visualPrompt: s.visual_prompt || '',
        remotionComponent: 'SceneRenderer',
        accentColor: '#38BDF8',
        subtitleText: s.voiceover_line || s.on_screen_text || '',
        badgeText: s.on_screen_text || modelName,
        mediaUrl: resolveMediaUrl(
          tlScenes[idx]?.mediaUrl ||
            s.reference_image_url ||
            refImages[idx % Math.max(1, refImages.length)] ||
            ''
        ),
        videoUrl: resolveMediaUrl(tlScenes[idx]?.videoUrl || ''),
        isFullBleedKeyframe: Boolean(tlScenes[idx]?.isFullBleedKeyframe ?? false),
        sceneType: s.scene_type || tlScenes[idx]?.type || 'hero_feature',
        pipEnabled: Boolean(s.pip_enabled ?? tlScenes[idx]?.pipEnabled ?? s.scene_type === 'smart_pip'),
        lensFlareEnabled: Boolean(s.lens_flare_enabled ?? tlScenes[idx]?.lensFlareEnabled ?? s.scene_type === 'contrast_night'),
        themeMode: (s.theme_mode || tlScenes[idx]?.themeMode || (s.scene_type === 'contrast_night' ? 'night' : s.scene_type === 'outro_white' || s.scene_type === 'cta' ? 'white_outro' : 'clean_light')) as 'clean_light' | 'night' | 'white_outro',
      }))
    : base.scenes;

  const voiceoverUrl = raw.voiceover_url ? `${API_BASE}${raw.voiceover_url}` : undefined;
  const heroImageUrl = refImages[0] || scenes[0]?.mediaUrl || undefined;

  const qaScore = qa.overall_score
    ? Math.round(Number(qa.overall_score) <= 10 ? Number(qa.overall_score) * 10 : Number(qa.overall_score))
    : 93;

  return {
    ...base,
    id: slug,
    title: modelName,
    ddrUrl: state.source_url || research.source_url || 'https://ddr.com.ar',
    pipeline: mapPipelineBack(state.pipeline),
    formats: ['9:16', '1:1', '16:9'] as AspectFormat[],
    renderMode: 'github-actions',
    durationSec: Number(raw.storyboard?.total_duration_seconds || raw.script?.duration_seconds || 30),
    status: state.status === 'completed' ? 'qa_verified' : 'planning',
    createdAt: state.created_at ? new Date(state.created_at).toLocaleString('es-AR') : 'Reciente',
    updatedAt: state.updated_at ? new Date(state.updated_at).toLocaleString('es-AR') : 'Ahora',
    costUsd: Number(state.budget?.spent_usd ?? 0),
    localCpuLoadPct: 0,
    qaScore,
    research: {
      sku: research.sku || slug.toUpperCase().slice(0, 12),
      productName: modelName,
      category: research.category || 'Hardware & Gaming',
      priceArs: priceStr,
      installments: 'Garantía Oficial · Envíos a todo el país',
      stockStatus: research.stock_status || 'Verificado en DDR',
      ddrUrl: state.source_url || research.source_url || 'https://ddr.com.ar',
      keySpecs: specs,
      differentiators: research.differentiators?.length ? research.differentiators : base.research.differentiators,
      sources,
    },
    strategySummary: brief.emotional_benefit || base.strategySummary,
    hooks,
    script,
    scenes,
    delivery: {
      primaryCopy: delivery.caption || base.delivery.primaryCopy,
      headline: `${modelName} — DDR Computación`,
      cta: delivery.cta || 'Conseguilo en ddr.com.ar',
      hashtags: Array.isArray(delivery.hashtags) && delivery.hashtags.length ? delivery.hashtags : base.delivery.hashtags,
      formatsReady: ['9:16', '1:1', '16:9'],
      srtContent: delivery.srt_content || base.delivery.srtContent,
      renderJobUrl: 'https://github.com',
      mp4Filename: `${slug}_DDRAdVertical.mp4`,
      estimatedFileSizeMb: 14.2,
    },
    voiceoverUrl,
    heroImageUrl,
  };
}

function mapStage(group: string): AgentStage {
  const g = (group || '').toLowerCase();
  if (g.includes('dirección')) return 'direccion';
  if (g.includes('estrategia')) return 'estrategia';
  if (g.includes('producción')) return 'produccion';
  return 'calidad';
}

function mapProvider(raw: string): ProviderName {
  const p = (raw || '').toLowerCase();
  if (p.includes('groq')) return 'Groq Free';
  if (p.includes('edge')) return 'Edge-TTS Free';
  if (p.includes('github')) return 'GitHub Actions';
  if (p.includes('remotion')) return 'Remotion Cloud';
  if (p.includes('colab') || p.includes('hf')) return 'HF / Colab';
  return 'Gemini Free';
}

function normalizeAgents(rawAgents: any[]): AgentNode[] {
  if (!Array.isArray(rawAgents) || rawAgents.length === 0) return DEMO_AGENTS;
  return rawAgents.map((a, idx) => {
    if (a.code && a.stage && Array.isArray(a.deliverables)) {
      return a as AgentNode;
    }
    const num = String(idx + 1).padStart(2, '0');
    return {
      id: a.id || `agent-${num}`,
      code: num,
      name: a.name || `Agente ${num}`,
      stage: mapStage(a.group),
      role: a.description || a.group || 'Especialista',
      skill: a.skill || 'advertising',
      provider: mapProvider(a.provider),
      status: a.status === 'running' || a.status === 'pending' ? a.status : 'done',
      durationSec: 1.2,
      costUsd: 0,
      deliverables: a.deliverable ? [a.deliverable] : ['JSON verificado'],
      lastLog: a.note || 'Ejecución completada ($0.00)',
    };
  });
}

export async function checkApiHealth(): Promise<ConnectionMode> {
  try {
    await fetchWithTimeout<unknown>('/health', {}, 2500);
    return 'connected';
  } catch {
    return 'demo';
  }
}

export async function listProjects(): Promise<{
  projects: StudioProject[];
  mode: ConnectionMode;
}> {
  try {
    const data = await fetchWithTimeout<Record<string, any>[]>('/api/projects', {}, 4000);
    if (Array.isArray(data) && data.length > 0) {
      return { projects: data.map(normalizeProject), mode: 'connected' };
    }
    return { projects: DEMO_PROJECTS, mode: 'connected' };
  } catch {
    return { projects: DEMO_PROJECTS, mode: 'demo' };
  }
}

function extractProductTitleFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const slug = segments[segments.length - 1] || 'producto-ddr';
    return slug
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  } catch {
    return 'Producto DDR Computación';
  }
}

export async function createAdProject(
  payload: CreateProjectPayload
): Promise<{ project: StudioProject; mode: ConnectionMode }> {
  try {
    const created = await fetchWithTimeout<Record<string, any>>(
      '/api/projects',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      60000
    );
    return { project: normalizeProject(created), mode: 'connected' };
  } catch {
    const title = extractProductTitleFromUrl(payload.ddrUrl);
    const baseTemplate = DEMO_PROJECTS[0];
    const nowId = `ddr-${Date.now().toString(36)}`;
    return {
      project: {
        ...baseTemplate,
        id: nowId,
        title,
        ddrUrl: payload.ddrUrl,
        pipeline: payload.pipeline,
        formats: payload.formats.length > 0 ? payload.formats : ['9:16'],
        renderMode: payload.renderMode,
        status: 'planning',
        createdAt: 'Recién creado',
        updatedAt: 'Ahora mismo',
      },
      mode: 'demo',
    };
  }
}

export async function getAgentsState(): Promise<{
  agents: AgentNode[];
  logs: AgentLogEntry[];
  mode: ConnectionMode;
}> {
  try {
    const data = await fetchWithTimeout<{
      agents: any[];
      logs?: AgentLogEntry[];
    }>('/api/agents', {}, 4000);
    return {
      agents: normalizeAgents(data.agents),
      logs: data.logs?.length ? data.logs : DEMO_AGENT_LOGS,
      mode: 'connected',
    };
  } catch {
    return { agents: DEMO_AGENTS, logs: DEMO_AGENT_LOGS, mode: 'demo' };
  }
}

export async function triggerCloudRender(
  projectId: string,
  renderMode: StudioProject['renderMode']
): Promise<{
  ok: boolean;
  jobId: string;
  message: string;
  mode: ConnectionMode;
}> {
  try {
    const res = await fetchWithTimeout<{
      ok: boolean;
      jobId: string;
      message: string;
    }>(`/api/projects/${projectId}/render`, {
      method: 'POST',
      body: JSON.stringify({ renderMode }),
    });
    return { ...res, mode: 'connected' };
  } catch {
    const jobId = `gha-${Math.floor(100000 + Math.random() * 899999)}`;
    return {
      ok: true,
      jobId,
      message: `Dispatch #${jobId} preparado. Carga local: 0% · Costo: $0.00.`,
      mode: 'demo',
    };
  }
}

export async function getQuotas(): Promise<{
  quotas: QuotaService[];
  mode: ConnectionMode;
}> {
  try {
    const data = await fetchWithTimeout<QuotaService[]>('/api/quotas', {}, 4000);
    return {
      quotas: Array.isArray(data) && data.length ? data : DEMO_QUOTAS,
      mode: 'connected',
    };
  } catch {
    return { quotas: DEMO_QUOTAS, mode: 'demo' };
  }
}
