export type StudioView =
  | 'inicio'
  | 'proyecto'
  | 'agentes'
  | 'editor'
  | 'biblioteca'
  | 'costos';

export type PipelineType =
  | '30s'
  | '15s'
  | 'cinematic'
  | 'ugc'
  | 'demo'
  | 'multi-variant';

export type AspectFormat = '9:16' | '1:1' | '16:9';

export type RenderMode = 'github-actions' | 'colab' | 'plan-only';

export type ProjectStatus = 'qa_verified' | 'rendering' | 'planning' | 'draft';

export type AgentStage =
  | 'direccion'
  | 'estrategia'
  | 'produccion'
  | 'calidad';

export type AgentStatus = 'done' | 'running' | 'pending' | 'retrying';

export type ProviderName =
  | 'Gemini Free'
  | 'Groq Free'
  | 'Edge-TTS Free'
  | 'Remotion Cloud'
  | 'GitHub Actions'
  | 'HF / Colab';

export interface VerifiedSource {
  id: string;
  label: string;
  url: string;
  domain: string;
  verifiedAt: string;
  claimsExtracted: number;
}

export interface ProductResearch {
  sku: string;
  productName: string;
  category: string;
  priceArs: string;
  installments: string;
  stockStatus: string;
  ddrUrl: string;
  keySpecs: string[];
  differentiators: string[];
  sources: VerifiedSource[];
}

export interface StrategyHook {
  id: string;
  angle: string;
  hookText: string;
  targetAudience: string;
  predictedRetention: string;
  selected: boolean;
}

export interface ScriptSegment {
  id: string;
  startSec: number;
  endSec: number;
  timecode: string;
  speaker: string;
  voiceover: string;
  onScreenText: string;
  visualDirection: string;
  emotion: string;
}

export interface StoryboardScene {
  id: string;
  index: number;
  title: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  shotType: string;
  cameraMotion: string;
  lighting: string;
  visualPrompt: string;
  remotionComponent: string;
  accentColor: string;
  subtitleText: string;
  badgeText: string;
  mediaUrl?: string;
  videoUrl?: string;
  isFullBleedKeyframe?: boolean;
  sceneType?: string;
  pipEnabled?: boolean;
  lensFlareEnabled?: boolean;
  themeMode?: 'clean_light' | 'night' | 'white_outro';
}

export interface AudioTrack {
  id: 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6';
  name: string;
  role: string;
  source: string;
  provider: string;
  gainDb: number;
  lufs: string;
  muted: boolean;
  solo: boolean;
  color: string;
  clips: {
    label: string;
    startSec: number;
    endSec: number;
  }[];
}

export interface QACheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface QACategoryReport {
  category: 'Advertising QA' | 'Audiovisual QA' | 'Brand Safety QA';
  score: number;
  status: 'passed' | 'warning';
  auditor: string;
  checks: QACheckItem[];
}

export interface DeliveryPackage {
  primaryCopy: string;
  headline: string;
  cta: string;
  hashtags: string[];
  formatsReady: AspectFormat[];
  srtContent: string;
  renderJobUrl: string;
  mp4Filename: string;
  estimatedFileSizeMb: number;
}

export interface StudioProject {
  id: string;
  title: string;
  ddrUrl: string;
  pipeline: PipelineType;
  formats: AspectFormat[];
  renderMode: RenderMode;
  durationSec: number;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  costUsd: number;
  localCpuLoadPct: number;
  qaScore: number;
  thumbnailAccent: string;
  research: ProductResearch;
  strategySummary: string;
  hooks: StrategyHook[];
  script: ScriptSegment[];
  scenes: StoryboardScene[];
  audioTracks: AudioTrack[];
  qaReports: QACategoryReport[];
  delivery: DeliveryPackage;
  voiceoverUrl?: string;
  heroImageUrl?: string;
}

export interface AgentNode {
  id: string;
  code: string;
  name: string;
  stage: AgentStage;
  role: string;
  skill: string;
  provider: ProviderName;
  status: AgentStatus;
  durationSec: number;
  costUsd: number;
  deliverables: string[];
  lastLog: string;
}

export interface AgentLogEntry {
  id: string;
  timestamp: string;
  agentCode: string;
  agentName: string;
  level: 'info' | 'success' | 'warn';
  message: string;
}

export interface QuotaService {
  id: string;
  name: string;
  provider: string;
  tier: string;
  used: number;
  limit: number;
  unit: string;
  resetWindow: string;
  costUsd: number;
  status: 'healthy' | 'caution';
}

export interface BrandColorToken {
  name: string;
  token: string;
  hex: string;
  usage: string;
}

export interface LibraryAsset {
  id: string;
  name: string;
  type: 'music' | 'sfx' | 'template';
  category: string;
  meta: string;
  license: string;
  durationOrFps: string;
}

export interface CreateProjectPayload {
  ddrUrl: string;
  pipeline: PipelineType;
  formats: AspectFormat[];
  renderMode: RenderMode;
}

export type ConnectionMode = 'connected' | 'demo';
