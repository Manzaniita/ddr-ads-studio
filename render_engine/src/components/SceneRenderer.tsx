import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type {
  BrandConfig,
  CameraMotion,
  ProductInfo,
  TimelineScene,
} from "../types/timeline";
import { DDRCtaEndCard } from "./DDRBranding";
import { SpecCallouts } from "./SpecCallouts";

export interface SceneRendererProps {
  scene: TimelineScene;
  brand: BrandConfig;
  product: ProductInfo;
}

function getCameraTransform(
  motion: CameraMotion | undefined,
  progress: number
): string {
  switch (motion ?? "ken_burns_in") {
    case "ken_burns_in": {
      const scale = interpolate(progress, [0, 1], [1.0, 1.1]);
      const ty = interpolate(progress, [0, 1], [8, -8]);
      return `scale(${scale}) translateY(${ty}px)`;
    }
    case "ken_burns_out": {
      const scale = interpolate(progress, [0, 1], [1.11, 1.0]);
      const ty = interpolate(progress, [0, 1], [-8, 6]);
      return `scale(${scale}) translateY(${ty}px)`;
    }
    case "pan_left": {
      const tx = interpolate(progress, [0, 1], [22, -22]);
      return `scale(1.06) translateX(${tx}px)`;
    }
    case "pan_right": {
      const tx = interpolate(progress, [0, 1], [-22, 22]);
      return `scale(1.06) translateX(${tx}px)`;
    }
    case "tilt_3d": {
      const rotateY = interpolate(progress, [0, 1], [-9, 9]);
      const rotateX = interpolate(progress, [0, 1], [4, -3]);
      const scale = interpolate(progress, [0, 1], [1.01, 1.07]);
      return `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;
    }
    case "static":
    default:
      return "scale(1)";
  }
}

interface ProductStageProps {
  scene: TimelineScene;
  brand: BrandConfig;
  product: ProductInfo;
  progress: number;
  accentColor: string;
  compact?: boolean;
}

const ProductStage: React.FC<ProductStageProps> = ({
  scene,
  brand,
  product,
  progress,
  accentColor,
  compact = false,
}) => {
  const { width, height } = useVideoConfig();
  const isLandscape = width > height;
  const isSquare = width === height;

  const cameraTransform = getCameraTransform(scene.cameraMotion, progress);
  const sweepX = interpolate(progress, [0, 1], [-120, 220]);

  const stageHeight = compact
    ? isLandscape
      ? 360
      : isSquare
        ? 300
        : 460
    : isLandscape
      ? 540
      : isSquare
        ? 430
        : 760;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: stageHeight,
        borderRadius: 32,
        overflow: "hidden",
        background:
          "radial-gradient(circle at 50% 42%, rgba(28, 39, 64, 0.92) 0%, rgba(10, 14, 24, 0.96) 72%, rgba(6, 9, 15, 1) 100%)",
        border: `1.5px solid ${accentColor}3A`,
        boxShadow: `0 30px 70px -24px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255, 255, 255, 0.14)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Subtle Studio Spotlight Floor */}
      <div
        style={{
          position: "absolute",
          bottom: -80,
          width: "78%",
          height: 180,
          borderRadius: "50%",
          background: `radial-gradient(ellipse at center, ${accentColor}38 0%, transparent 72%)`,
          filter: "blur(24px)",
          pointerEvents: "none",
        }}
      />

      {/* Real AI I2V Video Clip OR Full-Bleed Keyframe OR Official Product Photo */}
      {scene.videoUrl ? (
        <OffthreadVideo
          src={scene.videoUrl}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : scene.mediaUrl ? (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: scene.isFullBleedKeyframe ? 0 : 28,
            transform: cameraTransform,
          }}
        >
          <Img
            src={scene.mediaUrl}
            style={{
              width: scene.isFullBleedKeyframe ? "100%" : undefined,
              height: scene.isFullBleedKeyframe ? "100%" : undefined,
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: scene.isFullBleedKeyframe ? "cover" : "contain",
              borderRadius: scene.isFullBleedKeyframe ? 0 : 16,
              boxShadow: scene.isFullBleedKeyframe
                ? undefined
                : "0 24px 48px -18px rgba(0, 0, 0, 0.85)",
            }}
          />
        </div>
      ) : (
        /* Clean Dark-Tech Studio Hardware Stage Fallback when no mediaUrl is passed */
        <div
          style={{
            width: "84%",
            height: "80%",
            transform: cameraTransform,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            position: "relative",
          }}
        >
          {/* Minimalist Architectural Hardware Silhouette Ring */}
          <div
            style={{
              width: isLandscape ? 230 : 260,
              height: isLandscape ? 230 : 260,
              borderRadius: "50%",
              border: `2px solid ${accentColor}55`,
              boxShadow: `0 0 60px -10px ${accentColor}44, inset 0 0 40px -12px ${accentColor}33`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              background:
                "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.08), rgba(7,10,18,0.85) 68%)",
            }}
          >
            {/* Inner Precision Hardware Emblem */}
            <svg
              width={isLandscape ? 116 : 132}
              height={isLandscape ? 116 : 132}
              viewBox="0 0 120 120"
              fill="none"
            >
              <rect
                x="33"
                y="14"
                width="54"
                height="92"
                rx="27"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                fill="rgba(15, 23, 42, 0.88)"
              />
              <line
                x1="60"
                y1="14"
                x2="60"
                y2="46"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="2.4"
              />
              <rect
                x="55"
                y="26"
                width="10"
                height="20"
                rx="5"
                fill={accentColor}
              />
              <path
                d="M44 74 C44 82, 76 82, 76 74"
                stroke={brand.secondaryAccent}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              textAlign: "center",
              fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: accentColor,
              }}
            >
              {product.brand} · {product.sku}
            </span>
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: "rgba(241, 245, 249, 0.92)",
              }}
            >
              {scene.mediaFallbackLabel ?? product.name}
            </span>
          </div>
        </div>
      )}

      {/* Animated Specular Light Sweep */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `linear-gradient(112deg, transparent ${sweepX - 28}%, rgba(255, 255, 255, 0.14) ${sweepX}%, transparent ${sweepX + 28}%)`,
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  brand,
  product,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const durationFrames = Math.max(1, Math.round(scene.durationSec * fps));
  const progress = interpolate(frame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.75 },
  });

  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationFrames - 8), durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const sceneOpacity = Math.min(enter, exitOpacity);
  const accentColor = scene.accentColor ?? brand.accentColor;

  const isVertical = height > width;
  const isLandscape = width > height;

  const slideOffset =
    scene.transition === "slide_up"
      ? interpolate(enter, [0, 1], [44, 0])
      : 0;

  if (scene.type === "cta") {
    return (
      <AbsoluteFill style={{ opacity: sceneOpacity }}>
        <DDRCtaEndCard
          brand={brand}
          product={product}
          headline={scene.headline}
          subheadline={scene.subheadline}
          badge={scene.badge}
          ctaText={scene.ctaText}
          ctaSubtext={scene.ctaSubtext}
        />
      </AbsoluteFill>
    );
  }

  const headlineFontSize = isLandscape ? 54 : isVertical ? 60 : 46;
  const subFontSize = isLandscape ? 24 : isVertical ? 26 : 22;

  const headerBlock = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
        alignItems: isLandscape ? "flex-start" : "flex-start",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {scene.badge ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 18px",
            borderRadius: 999,
            background: `${accentColor}1C`,
            border: `1px solid ${accentColor}77`,
            color: accentColor,
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              backgroundColor: accentColor,
              boxShadow: `0 0 12px ${accentColor}`,
            }}
          />
          {scene.badge}
        </div>
      ) : null}

      {scene.headline ? (
        <h1
          style={{
            margin: 0,
            fontSize: headlineFontSize,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: "-0.025em",
            color: "#FFFFFF",
            textShadow: "0 8px 30px rgba(0, 0, 0, 0.55)",
          }}
        >
          {scene.headline}
        </h1>
      ) : null}

      {scene.subheadline ? (
        <p
          style={{
            margin: 0,
            fontSize: subFontSize,
            fontWeight: 500,
            lineHeight: 1.35,
            color: "rgba(203, 213, 225, 0.88)",
            maxWidth: isLandscape ? 720 : 880,
          }}
        >
          {scene.subheadline}
        </p>
      ) : null}
    </div>
  );

  const paddingStyle = isVertical
    ? "250px 52px 390px 52px"
    : isLandscape
      ? "130px 72px 150px 72px"
      : "215px 52px 185px 52px";

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        transform: `translateY(${slideOffset}px)`,
        padding: paddingStyle,
        display: "flex",
        flexDirection: isLandscape && scene.type !== "specs" && scene.type !== "comparison" ? "row" : "column",
        alignItems: isLandscape && scene.type !== "specs" && scene.type !== "comparison" ? "center" : "stretch",
        justifyContent: "center",
        gap: isLandscape ? 44 : 28,
      }}
    >
      {scene.type === "specs" ? (
        <>
          {headerBlock}
          <SpecCallouts
            specs={scene.specs && scene.specs.length > 0 ? scene.specs : product.verifiedSpecs}
            accentColor={accentColor}
            secondaryAccent={brand.secondaryAccent}
            compact={!isVertical && !isLandscape}
          />
        </>
      ) : scene.type === "comparison" ? (
        <>
          {headerBlock}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              width: "100%",
              fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
            }}
          >
            {/* Table Header */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.2fr 1fr 1fr",
                padding: "12px 22px",
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "rgba(148, 163, 184, 0.85)",
              }}
            >
              <span>Especificación</span>
              <span style={{ color: accentColor }}>{product.brand}</span>
              <span>Estándar</span>
            </div>

            {(scene.comparisonRows ?? []).map((row, idx) => {
              const rowEnter = spring({
                frame: frame - idx * 4,
                fps,
                config: { damping: 16, stiffness: 180 },
              });

              return (
                <div
                  key={`${row.feature}-${idx}`}
                  style={{
                    opacity: rowEnter,
                    transform: `translateX(${interpolate(rowEnter, [0, 1], [-24, 0])}px)`,
                    display: "grid",
                    gridTemplateColumns: "1.2fr 1fr 1fr",
                    alignItems: "center",
                    padding: isLandscape ? "20px 26px" : "22px 24px",
                    borderRadius: 20,
                    background:
                      "linear-gradient(145deg, rgba(16, 22, 36, 0.92), rgba(9, 13, 22, 0.9))",
                    border: `1px solid ${accentColor}38`,
                    boxShadow: "0 12px 28px -16px rgba(0, 0, 0, 0.85)",
                  }}
                >
                  <span
                    style={{
                      fontSize: isLandscape ? 22 : 24,
                      fontWeight: 700,
                      color: "#E2E8F0",
                    }}
                  >
                    {row.feature}
                  </span>
                  <span
                    style={{
                      fontSize: isLandscape ? 26 : 28,
                      fontWeight: 900,
                      color: accentColor,
                    }}
                  >
                    {row.ddrValue}
                  </span>
                  <span
                    style={{
                      fontSize: isLandscape ? 21 : 22,
                      fontWeight: 600,
                      color: "rgba(148, 163, 184, 0.72)",
                    }}
                  >
                    {row.standardValue}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* hook | product_reveal | demo */
        <>
          <div style={{ flex: isLandscape ? 1.05 : undefined, width: "100%" }}>
            {headerBlock}
          </div>
          <div style={{ flex: isLandscape ? 1.15 : undefined, width: "100%" }}>
            <ProductStage
              scene={scene}
              brand={brand}
              product={product}
              progress={progress}
              accentColor={accentColor}
              compact={scene.type === "demo"}
            />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
