import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SpecItem } from "../types/timeline";

export interface SpecCalloutsProps {
  specs: SpecItem[];
  accentColor: string;
  secondaryAccent?: string;
  compact?: boolean;
}

export const SpecCallouts: React.FC<SpecCalloutsProps> = ({
  specs,
  accentColor,
  secondaryAccent = "#FF2E63",
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const isSquare = width === height;

  const columns = isLandscape ? 3 : 2;
  const maxItems = compact ? 4 : 6;
  const visibleSpecs = specs.slice(0, maxItems);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: isLandscape ? 20 : isSquare ? 16 : 18,
        width: "100%",
      }}
    >
      {visibleSpecs.map((spec, index) => {
        const delay = index * 4;
        const enter = spring({
          frame: frame - delay,
          fps,
          config: { damping: 16, stiffness: 180, mass: 0.7 },
        });

        const translateY = interpolate(enter, [0, 1], [28, 0]);
        const opacity = interpolate(enter, [0, 1], [0, 1]);
        const scale = interpolate(enter, [0, 1], [0.92, 1]);
        const highlightColor = spec.accent ? accentColor : secondaryAccent;

        return (
          <div
            key={`${spec.label}-${spec.value}`}
            style={{
              opacity,
              transform: `translateY(${translateY}px) scale(${scale})`,
              position: "relative",
              overflow: "hidden",
              borderRadius: 20,
              padding: isLandscape ? "20px 22px" : isSquare ? "18px 20px" : "22px 24px",
              background:
                "linear-gradient(145deg, rgba(16, 22, 36, 0.92) 0%, rgba(10, 14, 24, 0.84) 100%)",
              border: spec.accent
                ? `1.5px solid ${accentColor}66`
                : "1px solid rgba(255, 255, 255, 0.12)",
              boxShadow: spec.accent
                ? `0 12px 32px -12px ${accentColor}44, inset 0 1px 0 rgba(255,255,255,0.12)`
                : "0 10px 28px -14px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255,255,255,0.08)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            {/* Accent top hairline */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: spec.accent
                  ? `linear-gradient(90deg, ${accentColor}, transparent)`
                  : `linear-gradient(90deg, ${highlightColor}88, transparent)`,
              }}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: isSquare ? 17 : 18,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "rgba(226, 232, 240, 0.72)",
                fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: spec.accent ? accentColor : "rgba(255,255,255,0.45)",
                  boxShadow: spec.accent ? `0 0 10px ${accentColor}` : "none",
                  flexShrink: 0,
                }}
              />
              <span>{spec.label}</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 8,
                flexWrap: "wrap",
                fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
              }}
            >
              <span
                style={{
                  fontSize: isLandscape ? 38 : isSquare ? 34 : 40,
                  fontWeight: 800,
                  lineHeight: 1.05,
                  letterSpacing: "-0.02em",
                  color: "#FFFFFF",
                }}
              >
                {spec.value}
              </span>
              {spec.unit ? (
                <span
                  style={{
                    fontSize: isSquare ? 18 : 20,
                    fontWeight: 700,
                    color: spec.accent ? accentColor : "rgba(148, 163, 184, 0.95)",
                    letterSpacing: "0.02em",
                  }}
                >
                  {spec.unit}
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};
