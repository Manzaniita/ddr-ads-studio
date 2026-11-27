#!/usr/bin/env node
/**
 * Headless CLI render helper for DDR Ads Render Engine.
 * Designed for GitHub Actions / Linux cloud runners (zero local PC burden).
 *
 * Usage:
 *   node scripts/render-from-json.mjs \
 *     --timeline ./path/to/timeline.json \
 *     --composition DDRAdVertical \
 *     --out ./out/ad-vertical.mp4
 *
 * Optional flags:
 *   --codec h264|h265|vp8|prores (default: h264)
 *   --crf <number>               (default: 18)
 *   --concurrency <number>       (default: auto)
 *   --gl angle|egl|swiftshader   (optional Chromium OpenGL backend for Linux CI)
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENGINE_ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = "true";
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function usageAndExit(message) {
  if (message) {
    console.error(`Error: ${message}\n`);
  }
  console.error(
    "Usage: node scripts/render-from-json.mjs --timeline <path> --composition <id> --out <mp4_path> [--codec h264] [--crf 18] [--concurrency 4] [--gl swiftshader]"
  );
  process.exit(1);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const timelinePath = args.timeline;
  const compositionId = args.composition || "DDRAdVertical";
  const outputPath = args.out;

  if (!timelinePath) usageAndExit("Missing required --timeline <path>");
  if (!outputPath) usageAndExit("Missing required --out <mp4_path>");

  const resolvedTimelinePath = path.resolve(process.cwd(), timelinePath);
  if (!fs.existsSync(resolvedTimelinePath)) {
    usageAndExit(`Timeline file not found: ${resolvedTimelinePath}`);
  }

  let parsedTimeline;
  try {
    const raw = fs.readFileSync(resolvedTimelinePath, "utf-8");
    parsedTimeline = JSON.parse(raw);
  } catch (err) {
    usageAndExit(`Invalid JSON in ${resolvedTimelinePath}: ${err.message}`);
  }

  // Support either direct DDRTimeline JSON or wrapped { timeline: DDRTimeline }
  const inputProps = parsedTimeline.timeline
    ? parsedTimeline
    : { timeline: parsedTimeline };

  if (!inputProps.timeline || !Array.isArray(inputProps.timeline.scenes)) {
    usageAndExit("Timeline JSON must contain a valid 'scenes' array.");
  }

  const resolvedOutPath = path.resolve(process.cwd(), outputPath);
  fs.mkdirSync(path.dirname(resolvedOutPath), { recursive: true });

  const entryPoint = path.join(ENGINE_ROOT, "src", "index.ts");
  console.log(`[DDR Render] Bundling Remotion project from ${entryPoint}...`);
  const serveUrl = await bundle({
    entryPoint,
    onProgress: (progress) => {
      if (progress % 25 === 0) {
        console.log(`[DDR Render] Bundle progress: ${progress}%`);
      }
    },
  });

  const gl = args.gl || undefined;
  console.log(`[DDR Render] Selecting composition "${compositionId}"...`);
  const composition = await selectComposition({
    serveUrl,
    id: compositionId,
    inputProps,
    chromiumOptions: gl ? { gl } : undefined,
  });

  const codec = args.codec || "h264";
  const crf = args.crf ? Number(args.crf) : 18;
  const concurrency = args.concurrency ? Number(args.concurrency) : undefined;

  console.log(
    `[DDR Render] Rendering ${composition.id} (${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationInFrames} frames) -> ${resolvedOutPath}`
  );

  let lastLoggedBucket = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec,
    crf,
    concurrency,
    inputProps,
    outputLocation: resolvedOutPath,
    chromiumOptions: gl ? { gl } : undefined,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      const bucket = Math.floor(pct / 10);
      if (bucket > lastLoggedBucket) {
        lastLoggedBucket = bucket;
        console.log(`[DDR Render] Progress: ${pct}%`);
      }
    },
  });

  console.log(`[DDR Render] Done: ${resolvedOutPath}`);
}

main().catch((err) => {
  console.error("[DDR Render] Fatal error:", err);
  process.exit(1);
});
