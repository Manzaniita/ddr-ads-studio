import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DDRPriceBadge, DDRWatermark } from "../components/DDRBranding";
import { KineticSubtitles } from "../components/KineticSubtitles";
import { SceneRenderer } from "../components/SceneRenderer";
import type { DDRAdCompositionProps } from "../types/timeline";

export const DDRAdVideo: React.FC<DDRAdCompositionProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const currentSec = frame / fps;
  const activeScene = timeline.scenes.find(
    (s) => currentSec >= s.startSec && currentSec < s.startSec + s.durationSec
  );
  const isNight =
    activeScene?.themeMode === "night" || activeScene?.type === "contrast_night";
  const isWhiteOutro =
    activeScene?.themeMode === "white_outro" ||
    activeScene?.type === "outro_white" ||
    activeScene?.type === "cta";
  const showPriceBadge = activeScene ? !isWhiteOutro : false;

  // Ambient studio backdrop drift
  const glowDriftX = interpolate(frame, [0, durationInFrames], [-8, 8]);
  const glowDriftY = interpolate(frame, [0, durationInFrames], [6, -6]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isWhiteOutro
          ? "#FFFFFF"
          : isNight
            ? "#050811"
            : "#F8FAFC",
        overflow: "hidden",
      }}
    >
      {/* Dynamic Studio Backdrop: Clean White/Sky-Blue, Nocturnal Contrast, or Pure White Outro */}
      <AbsoluteFill
        style={{
          background: isWhiteOutro
            ? "#FFFFFF"
            : isNight
              ? `radial-gradient(circle at ${58 + glowDriftX}% ${45 + glowDriftY}%, rgba(254,240,138,0.45) 0%, rgba(245,158,11,0.18) 22%, #050811 68%)`
              : `radial-gradient(circle at ${22 + glowDriftX}% ${18 + glowDriftY}%, rgba(56,189,248,0.28) 0%, transparent 52%), linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 54%, #BAE6FD 100%)`,
        }}
      />

      {/* Subtle Precision Technical Grid */}
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* Filmic Edge Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 48%, rgba(3, 5, 10, 0.78) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Optional Audio Tracks */}
      {timeline.audio?.voiceoverUrl ? (
        <Audio
          src={timeline.audio.voiceoverUrl}
          volume={timeline.audio.voiceoverVolume ?? 1}
        />
      ) : null}
      {timeline.audio?.musicUrl ? (
        <Audio
          src={timeline.audio.musicUrl}
          volume={timeline.audio.musicVolume ?? 0.22}
        />
      ) : null}

      {/* Timed Scene Sequences */}
      {timeline.scenes.map((scene) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const duration = Math.max(1, Math.round(scene.durationSec * fps));

        return (
          <Sequence
            key={scene.id}
            from={from}
            durationInFrames={duration}
            name={`${scene.type}:${scene.id}`}
          >
            <SceneRenderer
              scene={scene}
              brand={timeline.brand}
              product={timeline.product}
            />
          </Sequence>
        );
      })}

      {/* Persistent DDR Computación Branding */}
      <DDRWatermark brand={timeline.brand} />

      {/* Price / Installments Badge on Non-CTA Scenes */}
      {showPriceBadge ? (
        <DDRPriceBadge product={timeline.product} brand={timeline.brand} />
      ) : null}

      {/* Word-by-Word Kinetic Subtitles in Social-Safe Zone */}
      <KineticSubtitles
        subtitles={timeline.subtitles}
        accentColor={timeline.brand.accentColor}
      />
    </AbsoluteFill>
  );
};
