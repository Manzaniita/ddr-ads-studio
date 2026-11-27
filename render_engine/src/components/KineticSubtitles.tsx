import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleSegment } from "../types/timeline";

export interface KineticSubtitlesProps {
  subtitles: SubtitleSegment[];
  accentColor: string;
}

const KEYWORD_PATTERN =
  /^(\d+[.,]?\d*(?:K|MP|GB|TB|Hz|M|m|°|W|ms|FPS|dB|%|cm|mm)?|IP\d+|Wi-Fi|FullHD|2K|4K|360°?|350°?|80°?|30M|Pro|HD|EZVIZ|DDR)[.,!?:;¡¿]*$/i;

/**
 * Clean Flagship Reels Subtitles (modeled after the Ezviz C8c 4K reference):
 * - Upper-third centered, crisp white sans-serif bold with subtle clean shadow
 * - Zero heavy box background, zero duplicate titles
 * - Technical numbers/specs subtly highlighted in warm yellow
 */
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
  const enterProgress = spring({
    frame: frame - segStartFrame,
    fps,
    config: { damping: 20, stiffness: 260, mass: 0.5 },
  });

  const isVertical = height > width;
  const tokens = activeSegment.text.trim().split(/\s+/).filter(Boolean);

  return (
    <div
      style={{
        position: "absolute",
        left: isVertical ? 76 : 120,
        right: isVertical ? 76 : 120,
        top: isVertical ? 210 : 68,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 45,
        opacity: enterProgress,
        transform: `translateY(${interpolate(enterProgress, [0, 1], [10, 0])}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "6px 13px",
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
          fontWeight: 800,
          fontSize: isVertical ? 54 : 44,
          lineHeight: 1.18,
          letterSpacing: "-0.015em",
          textAlign: "center",
          textShadow:
            "0 3px 10px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.95), 0 0 2px #000",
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
