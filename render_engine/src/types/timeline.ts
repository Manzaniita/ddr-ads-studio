export type AspectFormat = "9:16" | "1:1" | "16:9";

export type SceneType =
  | "hook"
  | "intro"
  | "hero_feature"
  | "product_reveal"
  | "design_install"
  | "smart_pip"
  | "versatility"
  | "demo"
  | "specs"
  | "comparison"
  | "contrast_night"
  | "outro_white"
  | "cta";

export type CameraMotion =
  | "ken_burns_in"
  | "ken_burns_out"
  | "pan_left"
  | "pan_right"
  | "tilt_3d"
  | "static";

export type TransitionType = "fade" | "slide_up" | "zoom_blur" | "cut";

export interface SubtitleWord {
  word: string;
  startSec: number;
  endSec: number;
  highlight?: boolean;
}

export interface SubtitleSegment {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  words?: SubtitleWord[];
}

export interface SpecItem {
  label: string;
  value: string;
  unit?: string;
  accent?: boolean;
}

export interface ComparisonRow {
  feature: string;
  ddrValue: string;
  standardValue: string;
}

export interface TimelineScene {
  id: string;
  type: SceneType;
  startSec: number;
  durationSec: number;
  headline?: string;
  subheadline?: string;
  badge?: string;
  /** Real product photo URL or photorealistic studio keyframe path. */
  mediaUrl?: string;
  /** Optional rendered AI Image-to-Video MP4 clip URL (Buzzy-style I2V). */
  videoUrl?: string;
  /** True when mediaUrl is a full-bleed 9:16 AI studio keyframe instead of a product cutout. */
  isFullBleedKeyframe?: boolean;
  /** Descriptive studio fallback label when no mediaUrl is provided. */
  mediaFallbackLabel?: string;
  cameraMotion?: CameraMotion;
  transition?: TransitionType;
  specs?: SpecItem[];
  comparisonRows?: ComparisonRow[];
  ctaText?: string;
  ctaSubtext?: string;
  accentColor?: string;
  pipEnabled?: boolean;
  lensFlareEnabled?: boolean;
  themeMode?: "clean_light" | "night" | "white_outro";
}

export interface ProductInfo {
  sku: string;
  name: string;
  brand: string;
  category: string;
  priceArs: number;
  originalPriceArs?: number;
  installments?: string;
  discountBadge?: string;
  url?: string;
  whatsapp?: string;
  verifiedSpecs: SpecItem[];
}

export interface BrandConfig {
  name: string;
  tagline: string;
  accentColor: string;
  secondaryAccent: string;
  backgroundColor: string;
  logoText: string;
  handle: string;
  website: string;
}

export interface AudioConfig {
  voiceoverUrl?: string;
  musicUrl?: string;
  musicVolume?: number;
  voiceoverVolume?: number;
}

export interface DDRTimeline {
  version: "1.0";
  campaignId: string;
  fps: number;
  durationSec: number;
  format: AspectFormat;
  brand: BrandConfig;
  product: ProductInfo;
  scenes: TimelineScene[];
  subtitles: SubtitleSegment[];
  audio?: AudioConfig;
}

export interface DDRAdCompositionProps extends Record<string, unknown> {
  timeline: DDRTimeline;
}
