import path from "path";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";

process.env.TMPDIR = "/home/antigravity/remotion-tmp";
process.env.TEMP = "/home/antigravity/remotion-tmp";
process.env.TMP = "/home/antigravity/remotion-tmp";
process.env.REMOTION_GL = "swangle";

const frames = [160, 318, 410, 745, 1060, 1155, 1292, 1640];
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  webpackOverride: (c) => c,
});
const comp = await selectComposition({ serveUrl, id: "Ep01Short" });

for (const f of frames) {
  const out = path.resolve(`out/ep01/k_${f}.jpg`);
  await renderStill({
    composition: comp,
    serveUrl,
    frame: f,
    output: out,
    imageFormat: "jpeg",
    jpegQuality: 88,
    scale: 0.5,
    chromiumOptions: { gl: "swangle" },
  });
  console.log(`Rendered frame ${f} -> ${out}`);
}
