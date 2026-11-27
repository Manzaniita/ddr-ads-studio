import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KineticSubtitles } from "../components/KineticSubtitles";
import { SceneRenderer } from "../components/SceneRenderer";
import type { DDRAdCompositionProps } from "../types/timeline";

/**
 * 100% Full-Bleed 9:16 Commercial Architecture (modeled after flagship Reels TVCs):
 * - Zero boxed cards, zero top-left watermark pills, zero floating price clutter.
 * - Edge-to-edge full-screen video clips / photorealistic keyframes.
 * - Clean upper-third subtitles synced to energetic voiceover.
 * - Purposeful cyan AR detection frames only on smart-tracking scenes.
 * - Clean cinematic blur-fade brand outro at the end.
 */
export const DDRAdVideo: React.FC<DDRAdCompositionProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const currentSec = frame / fps;
  const activeScene = timeline.scenes.find(
    (s) => currentSec >= s.startSec && currentSec < s.startSec + s.durationSec
  );
  const isOutro =
    activeScene?.type === "outro_white" || activeScene?.type === "cta";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        overflow: "hidden",
      }}
    >
      {/* Voiceover + Energetic Background Music */}
      {timeline.audio?.voiceoverUrl ? (
        <Audio
          src={timeline.audio.voiceoverUrl}
          volume={timeline.audio.voiceoverVolume ?? 1.0}
        />
      ) : null}
      {timeline.audio?.musicUrl ? (
        <Audio
          src={timeline.audio.musicUrl}
          volume={timeline.audio.musicVolume ?? 0.24}
        />
      ) : null}

      {/* Full-Bleed Edge-to-Edge Scenes */}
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

      {/* Clean Upper-Third Subtitles (hidden on final brand outro) */}
      {!isOutro ? (
        <KineticSubtitles
          subtitles={timeline.subtitles}
          accentColor={timeline.brand.accentColor}
        />
      ) : null}
    </AbsoluteFill>
  );
};
