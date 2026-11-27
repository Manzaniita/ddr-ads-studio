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

export interface SceneRendererProps {
  scene: TimelineScene;
  brand: BrandConfig;
  product: ProductInfo;
}

function getMotionTransform(
  motion: CameraMotion | undefined,
  progress: number
): string {
  switch (motion ?? "ken_burns_in") {
    case "ken_burns_in": {
      const scale = interpolate(progress, [0, 1], [1.0, 1.12]);
      return `scale(${scale})`;
    }
    case "ken_burns_out": {
      const scale = interpolate(progress, [0, 1], [1.14, 1.02]);
      return `scale(${scale})`;
    }
    case "pan_left": {
      const tx = interpolate(progress, [0, 1], [28, -28]);
      return `scale(1.08) translateX(${tx}px)`;
    }
    case "pan_right": {
      const tx = interpolate(progress, [0, 1], [-28, 28]);
      return `scale(1.08) translateX(${tx}px)`;
    }
    case "tilt_3d": {
      const scale = interpolate(progress, [0, 1], [1.04, 1.14]);
      const ty = interpolate(progress, [0, 1], [14, -14]);
      return `scale(${scale}) translateY(${ty}px)`;
    }
    case "static":
    default:
      return "scale(1.02)";
  }
}

/**
 * Clean AR Smart-Detection Bounding Box Overlay (like Ezviz C8c 4K Reel):
 * Thin glowing cyan corner-accented tracking frame that locks onto subject.
 */
const ArTrackingOverlay: React.FC<{ progress: number; frame: number; fps: number }> = ({
  progress,
  frame,
  fps,
}) => {
  const lockSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.7 },
  });
  const scale = interpolate(lockSpring, [0, 1], [1.18, 1.0]);
  const tx = interpolate(progress, [0, 1], [-18, 22]);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 20,
      }}
    >
      <div
        style={{
          width: "56%",
          height: "44%",
          border: "4px solid rgba(56, 189, 248, 0.92)",
          borderRadius: 10,
          boxShadow:
            "0 0 24px rgba(56, 189, 248, 0.55), inset 0 0 18px rgba(56, 189, 248, 0.18)",
          opacity: lockSpring,
          transform: `translateX(${tx}px) translateY(80px) scale(${scale})`,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -38,
            left: 0,
            background: "rgba(2, 132, 199, 0.92)",
            color: "#FFFFFF",
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: 22,
            fontWeight: 800,
            padding: "4px 14px",
            borderRadius: 6,
            letterSpacing: "0.06em",
          }}
        >
          IA DETECTADO
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const progress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isOutro = scene.type === "outro_white" || scene.type === "cta";
  const isTrackingScene =
    Boolean(scene.pipEnabled) ||
    scene.type === "smart_pip" ||
    scene.type === "demo";
  const isNight =
    scene.themeMode === "night" ||
    Boolean(scene.lensFlareEnabled) ||
    scene.type === "contrast_night";

  const motionTransform = getMotionTransform(scene.cameraMotion, progress);

  // Subtle 4-frame cut polish
  const fadeIn = interpolate(frame, [0, 4], [0.85, 1], {
    extrapolateRight: "clamp",
  });

  if (isOutro) {
    const logoSpring = spring({
      frame,
      fps,
      config: { damping: 16, stiffness: 160, mass: 0.7 },
    });
    const blurAmt = interpolate(frame, [0, 14], [0, 18], {
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
        {/* Blurred background shot fading into clean brand outro */}
        {scene.mediaUrl ? (
          <AbsoluteFill
            style={{
              filter: `blur(${blurAmt}px) brightness(0.72)`,
              transform: "scale(1.08)",
            }}
          >
            <Img
              src={scene.mediaUrl}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
        ) : null}

        <AbsoluteFill
          style={{
            background: scene.mediaUrl
              ? "rgba(8, 12, 22, 0.35)"
              : "linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
            opacity: logoSpring,
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.88, 1])})`,
          }}
        >
          <div
            style={{
              width: 150,
              height: 150,
              borderRadius: 34,
              background: "linear-gradient(135deg, #0284C7 0%, #2563EB 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: 58,
              fontWeight: 900,
              letterSpacing: "-0.04em",
              boxShadow: "0 24px 60px rgba(2, 132, 199, 0.45)",
            }}
          >
            DDR
          </div>

          <div
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: 64,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              color: scene.mediaUrl ? "#FFFFFF" : "#0F172A",
              textShadow: scene.mediaUrl ? "0 6px 24px rgba(0,0,0,0.55)" : "none",
            }}
          >
            {brand.name}
          </div>

          <div
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: 34,
              fontWeight: 700,
              color: scene.mediaUrl ? "#E0F2FE" : "#0284C7",
              letterSpacing: "0.04em",
            }}
          >
            {brand.website}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ opacity: fadeIn, overflow: "hidden" }}>
      {/* 100% Full-Bleed Edge-to-Edge Video Clip or Photorealistic Keyframe */}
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
        <AbsoluteFill style={{ transform: motionTransform }}>
          <Img
            src={scene.mediaUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #0F172A 0%, #020617 100%)",
          }}
        />
      )}

      {/* Subtle top gradient ONLY to keep upper-third white subtitles razor-sharp */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.0) 34%, rgba(0,0,0,0.0) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Warm subtle lens flare on night scene */}
      {isNight ? (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 60% 42%, rgba(254, 240, 138, 0.42) 0%, rgba(245, 158, 11, 0.14) 24%, transparent 55%)",
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Clean Cyan AR Tracking Box on Smart Detection Scene */}
      {isTrackingScene ? (
        <ArTrackingOverlay progress={progress} frame={frame} fps={fps} />
      ) : null}
    </AbsoluteFill>
  );
};
