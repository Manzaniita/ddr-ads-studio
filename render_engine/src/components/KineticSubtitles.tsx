import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleSegment } from "../types/timeline";

export interface KineticSubtitlesProps {
  subtitles: SubtitleSegment[];
  accentColor: string;
}

const KEYWORD_PATTERN =
  /^(\d+[.,]?\d*(?:K|MP|GB|TB|Hz|M|m|°|W|ms|FPS|dB|%|cm|mm)?|IP\d+|Wi-Fi|FullHD|2K|4K|360°?|350°?|80°?|30M|Pro|HD|RGB|DDR)[.,!?:;]*$/i;

export const KineticSubtitles: React.FC<KineticSubtitlesProps> = ({
  subtitles,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const currentSec = frame / fps;

  const activeSegment = subtitles.find(
    (seg) => currentSec >= seg.startSec && currentSec <= seg.endSec
  );

  if (!activeSegment) {
    return null;
  }

  const segStartFrame = Math.round(activeSegment.startSec * fps);
  const segEndFrame = Math.round(activeSegment.endSec * fps);
  const enterProgress = spring({
    frame: frame - segStartFrame,
    fps,
    config: { damping: 18, stiffness: 240, mass: 0.55 },
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(segStartFrame, segEndFrame - 4), segEndFrame],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isVertical = height > width;
  const tokens = activeSegment.text.trim().split(/\s+/).filter(Boolean);

  return (
    <div
      style={{
        position: "absolute",
        left: isVertical ? 64 : 110,
        right: isVertical ? 64 : 110,
        top: isVertical ? 230 : 72,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 45,
        opacity: enterProgress * fadeOut,
        transform: `translateY(${interpolate(enterProgress, [0, 1], [16, 0])}px) scale(${interpolate(enterProgress, [0, 1], [0.95, 1])})`,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 14px",
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
          fontWeight: 900,
          fontSize: isVertical ? 62 : 48,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          textAlign: "center",
          WebkitTextStroke: "3px #000000",
          textShadow:
            "0 4px 0 #000, 0 -4px 0 #000, 4px 0 0 #000, -4px 0 0 #000, 4px 4px 0 #000, -4px -4px 0 #000, 0 12px 28px rgba(0,0,0,0.6)",
        }}
      >
        {tokens.map((word, idx) => {
          const isKey = KEYWORD_PATTERN.test(word);
          return (
            <span key={idx} style={{ color: isKey ? "#FACC15" : "#FFFFFF" }}>
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
