import path from "path";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";

process.env.TMPDIR = process.env.TEMP = process.env.TMP = "/home/antigravity/remotion-tmp";
process.env.REMOTION_GL = "swangle";

const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  webpackOverride: (c) => c,
});

// 1. Render Character Rig V2 Showcase Sheet (1920x1080 PNG)
const castComp = await selectComposition({ serveUrl, id: "CastV2Showcase" });
const castOut = path.resolve("out/ep02/cast_v2_showcase.png");
await renderStill({
  composition: castComp,
  serveUrl,
  frame: 0,
  output: castOut,
  imageFormat: "png",
  chromiumOptions: { gl: "swangle" },
});
console.log("Rendered CastV2Showcase ->", castOut);

// 2. Render 8 keyframe samples from Ep02Short
const ep2Comp = await selectComposition({ serveUrl, id: "Ep02Short" });
const frames = [165, 375, 620, 765, 960, 1255, 1432, 1650];
for (const f of frames) {
  const out = path.resolve(`out/ep02/s_${f}.jpg`);
  await renderStill({
    composition: ep2Comp,
    serveUrl,
    frame: f,
    output: out,
    imageFormat: "jpeg",
    jpegQuality: 90,
    scale: 0.6,
    chromiumOptions: { gl: "swangle" },
  });
  console.log("Rendered Ep02 frame", f);
}
