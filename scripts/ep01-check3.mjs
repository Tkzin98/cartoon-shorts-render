import path from "path";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
process.env.TMPDIR = "/home/antigravity/remotion-tmp";
process.env.TEMP = "/home/antigravity/remotion-tmp";
process.env.TMP = "/home/antigravity/remotion-tmp";
process.env.REMOTION_GL = "swangle";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), webpackOverride: (c) => c });
const comp = await selectComposition({ serveUrl, id: "Ep01Short" });
for (const f of [318, 745, 1640]) {
  await renderStill({ composition: comp, serveUrl, frame: f, output: path.resolve(`out/ep01/p_${f}.jpg`), imageFormat: "jpeg", jpegQuality: 88, scale: 0.5, chromiumOptions: { gl: "swangle" } });
  console.log("Polished frame", f);
}
