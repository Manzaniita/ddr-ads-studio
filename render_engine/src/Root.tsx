import React from "react";
import { Composition } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { DDRAdVideo } from "./compositions/DDRAdVideo";
import {
  defaultShort15sTimeline,
  defaultTimeline,
} from "./data/defaultTimeline";
import type { DDRAdCompositionProps, DDRTimeline } from "./types/timeline";

function computeDurationInFrames(timeline: DDRTimeline, maxSec?: number): number {
  const fps = Math.max(1, Math.round(timeline.fps || 30));
  const sceneEndSec = timeline.scenes.reduce(
    (max, scene) => Math.max(max, scene.startSec + scene.durationSec),
    0
  );
  const rawDurationSec = Math.max(1, timeline.durationSec || sceneEndSec || 15);
  const effectiveSec = maxSec ? Math.min(rawDurationSec, maxSec) : rawDurationSec;
  return Math.max(1, Math.round(effectiveSec * fps));
}

const calculateDynamicMetadata: CalculateMetadataFunction<
  DDRAdCompositionProps
> = ({ props }) => {
  const timeline = props.timeline ?? defaultTimeline;
  const fps = Math.max(1, Math.round(timeline.fps || 30));
  return {
    fps,
    durationInFrames: computeDurationInFrames(timeline),
  };
};

const calculateShort15sMetadata: CalculateMetadataFunction<
  DDRAdCompositionProps
> = ({ props }) => {
  const timeline = props.timeline ?? defaultShort15sTimeline;
  const fps = Math.max(1, Math.round(timeline.fps || 30));
  return {
    fps,
    durationInFrames: computeDurationInFrames(timeline, 15),
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DDRAdVertical"
        component={DDRAdVideo}
        durationInFrames={computeDurationInFrames(defaultTimeline)}
        fps={defaultTimeline.fps}
        width={1080}
        height={1920}
        defaultProps={{ timeline: defaultTimeline }}
        calculateMetadata={calculateDynamicMetadata}
      />

      <Composition
        id="DDRAdSquare"
        component={DDRAdVideo}
        durationInFrames={computeDurationInFrames(defaultTimeline)}
        fps={defaultTimeline.fps}
        width={1080}
        height={1080}
        defaultProps={{
          timeline: { ...defaultTimeline, format: "1:1" },
        }}
        calculateMetadata={calculateDynamicMetadata}
      />

      <Composition
        id="DDRAdLandscape"
        component={DDRAdVideo}
        durationInFrames={computeDurationInFrames(defaultTimeline)}
        fps={defaultTimeline.fps}
        width={1920}
        height={1080}
        defaultProps={{
          timeline: { ...defaultTimeline, format: "16:9" },
        }}
        calculateMetadata={calculateDynamicMetadata}
      />

      <Composition
        id="DDRAdShort15s"
        component={DDRAdVideo}
        durationInFrames={computeDurationInFrames(defaultShort15sTimeline, 15)}
        fps={defaultShort15sTimeline.fps}
        width={1080}
        height={1920}
        defaultProps={{ timeline: defaultShort15sTimeline }}
        calculateMetadata={calculateShort15sMetadata}
      />
    </>
  );
};
