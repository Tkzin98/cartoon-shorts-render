// Renders a single frame slice [START_FRAME..END_FRAME] of any Remotion composition
// cleanly on a GitHub Actions worker using ANGLE SwiftShader + JPEG capture for max speed.
import path from "path";
import fs from "fs";
import os from "os";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";

const compositionId = process.env.COMPOSITION_ID || "Ep02Short";
const startFrame = Number(process.env.START_FRAME ?? 0);
const endFrame = Number(process.env.END_FRAME ?? 90);
const outputFile = path.resolve(process.env.OUTPUT_FILE || "chunk.mp4");
const crf = Number(process.env.CRF ?? 16);
const imageFormat = (process.env.IMAGE_FORMAT || "jpeg") === "png" ? "png" : "jpeg";
const cpus = os.cpus().length;
const concurrency = Math.max(1, Math.min(cpus, Number(process.env.CONCURRENCY || (cpus >= 4 ? 3 : 2))));

fs.mkdirSync(path.dirname(outputFile), { recursive: true });

console.log(
  `[chunk] Rendering ${compositionId} frames ${startFrame}..${endFrame} (${endFrame - startFrame + 1} frames) | cpus=${cpus} concurrency=${concurrency} format=${imageFormat} crf=${crf}`
);
const t0 = Date.now();

const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  webpackOverride: (c) => c,
});

const composition = await selectComposition({
  serveUrl,
  id: compositionId,
});

await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  pixelFormat: "yuv420p",
  crf,
  muted: true,
  outputLocation: outputFile,
  frameRange: [startFrame, endFrame],
  imageFormat,
  jpegQuality: 92,
  concurrency,
  timeoutInMilliseconds: 120000,
  chromiumOptions: {
    gl: "swangle",
  },
  onProgress: ({ renderedFrames, encodedFrames }) => {
    if (renderedFrames > 0 && renderedFrames % 25 === 0) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`[chunk] rendered=${renderedFrames} encoded=${encodedFrames} (${elapsed}s)`);
    }
  },
});

const sec = ((Date.now() - t0) / 1000).toFixed(1);
const mb = (fs.statSync(outputFile).size / 1024 / 1024).toFixed(2);
console.log(`[chunk] DONE -> ${outputFile} (${mb} MB in ${sec}s)`);
