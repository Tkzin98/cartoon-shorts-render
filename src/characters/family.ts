// Reusable Family Cast (Dad, Mom, Sister) designed to match our Hero protagonist (src/characters/hero.ts).
// Design space: 600 x 1000 units (soles at y = 975), matching toon.ts & cast.ts conventions.
// Shared visual DNA: bean-head superellipse with thick-thin plum ink (#241726), soft crescent shading,
// warm family skin tones, dark brown hair family, rich layered clothing, and crisp detailed footwear.
import { Pen, INK, SKIN, blobPts, headBlob, thickAngle } from "../videos/bridge/toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";

export const FAMILY_PALETTE = {
  // Dad: forest green plaid flannel, khaki chinos, brown leather boots, glasses
  dadSkin: "#f7cfa8",
  dadSkinSh: "#dfb28c",
  dadHair: "#3a271f",
  dadGray: "#9fa3ad",
  dadShirt: "#2e6154",
  dadShirtSh: "#1d423a",
  dadPlaid: "#e0be6e",
  dadTee: "#f5f0e3",
  dadPants: "#b5986e",
  dadPantsSh: "#8d724e",
  dadBoot: "#6b3e26",
  dadBootSh: "#472718",
  dadSole: "#efe9dc",
  dadBelt: "#4a2c1c",
  buckle: "#e4be5b",

  // Mom: terracotta open cardigan, cream blouse, denim midi skirt, white casual sneakers, gold hoops
  momSkin: "#fde0c2",
  momSkinSh: "#e8bd9e",
  momHair: "#4c2e22",
  momHairSh: "#2e1a14",
  momCardi: "#d96638",
  momCardiSh: "#a14022",
  momBlouse: "#faf6ed",
  momBlouseSh: "#e0d8c8",
  momSkirt: "#385a87",
  momSkirtSh: "#243d61",
  momGold: "#f0c654",
  momShoe: "#f7f4ec",

  // Sister: lavender/white striped tee, blue denim overalls with yellow star patch, purple sneakers, high ponytail
  sisSkin: SKIN,
  sisSkinSh: "#ecc0a2",
  sisHair: "#3e2720",
  sisHairSh: "#261613",
  sisTee: "#8a5ec9",
  sisTeeSh: "#65409e",
  sisDenim: "#3e6ca6",
  sisDenimSh: "#284b7a",
  sisStitch: "#e8c468",
  sisYellow: "#ffd23f",
  sisShoe: "#8a5ec9",
  sisShoeSh: "#5d3b91",
};

export type FamExpr = "warm" | "grin" | "laugh" | "explain" | "curious" | "shock" | "stern" | "think";
export type FamPose = "idle" | "explain" | "celebrate" | "stern" | "walk_a" | "walk_b" | "side";

export type FamOpts = {
  expr?: FamExpr;
  pose?: FamPose;
  blink?: boolean;
  facing?: number;
  light?: number;
};

const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [
    cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
    cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
  ]);

const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([
    [a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2],
    [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2],
    [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2],
    [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2],
  ], col, 0);
  p.dot(a[0], a[1], wa / 2, col);
  p.dot(b[0], b[1], wb / 2, col);
};

const quadCurve = (a: P2, c: P2, b: P2, n = 14): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    pts.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return pts;
};

/** Shared detailed casual shoe/sneaker/boot anchored at ankle (ax, ay), sole bottom lands at ay + 50 */
function drawFootwear(
  p: Pen,
  ax: number,
  ay: number,
  dir: number,
  col: string,
  colSh: string,
  soleCol: string,
  accent: string,
  opts: { scale?: number; boot?: boolean; angle?: number; sockStripe?: string } = {}
) {
  const sc = opts.scale ?? 1;
  const s = dir >= 0 ? 1 : -1;
  const ang = opts.angle ?? 0;
  const ol = 8.5 * sc;
  const T = (pts: P2[]) => {
    const scaled = pts.map(([x, y]) => [ax + (x - ax) * sc, ay + (y - ay) * sc] as P2);
    return ang ? rotPts(scaled, ang, ax, ay) : scaled;
  };

  // Sock cuff above shoe (unless tall boot)
  if (!opts.boot) {
    p.poly(T([[ax - 14, ay - 22], [ax + 14, ay - 22], [ax + 15, ay + 4], [ax - 15, ay + 4]]), "#faf7f0", ol * 0.72);
    if (opts.sockStripe) p.stroke(T([[ax - 12, ay - 13], [ax + 12, ay - 13]]), 3.8 * sc, opts.sockStripe);
  }

  const topY = opts.boot ? ay - 18 : ay - 4;
  const upper = T([
    [ax - s * 22, topY],
    [ax + s * 15, topY],
    [ax + s * 40, ay + 12],
    [ax + s * 60, ay + 24],
    [ax + s * 62, ay + 40],
    [ax - s * 25, ay + 40],
    [ax - s * 25, ay + 10],
  ]);
  p.gradFill(upper, col, colSh, rad(-120), 0.35);
  p.clip(upper, () => {
    if (!opts.boot) {
      p.ell(ax + s * 54 * sc, ay + 34 * sc, 22 * sc, 20 * sc, soleCol, 5 * sc);
    }
    p.poly(T([[ax - s * 4, ay + 16], [ax + s * 16, ay + 16], [ax + s * 7, ay + 32], [ax - s * 12, ay + 32]]), accent, 3.5 * sc);
  });
  p.poly(upper, null, ol);

  // Laces
  for (let i = 0; i < 3; i++) {
    const lx = ax + s * (13 + i * 9), ly = ay + (opts.boot ? -2 : 4) + i * 5;
    p.stroke(T([[lx - s * 5, ly - 3], [lx + s * 5, ly + 3]]), 4.8 * sc, soleCol);
    p.stroke(T([[lx - s * 5, ly - 3], [lx + s * 5, ly + 3]]), 2.0 * sc, INK);
  }

  const sole = T([[ax - s * 27, ay + 34], [ax + s * 64, ay + 34], [ax + s * 62, ay + 50], [ax - s * 25, ay + 50]]);
  p.poly(sole, soleCol, ol);
}

/** Shared expressive family face (no blush, no eye catchlights, optional subtle lashes) */
function drawFamFace(
  p: Pen,
  cx: number,
  cy: number,
  W: number,
  expr: FamExpr,
  facing: number,
  blink: boolean,
  side: boolean,
  lashes = false,
  eyeScale = 1.0
) {
  const u = W / 100;
  const lw = 3.8 * u;

  if (side) {
    const ex = cx + 27 * u, ey = cy + 2 * u, by = ey - 18 * u;
    if (blink) p.stroke([[ex - 8 * u, ey], [ex + 8 * u, ey]], lw);
    else if (expr === "shock") { p.ell(ex, ey, 11 * u, 11 * u, WHITE, 2.8 * u); p.dot(ex + 2 * u, ey, 3.2 * u, INK); }
    else if (expr === "laugh" || expr === "grin") p.arc(ex, ey + 3 * u, 8.5 * u, 6 * u, 200, 340, lw);
    else {
      p.ell(ex, ey, 4.4 * u * eyeScale, 6.0 * u * eyeScale, INK, 0);
      if (lashes) p.stroke([[ex - 3 * u, ey - 5 * u], [ex - 8 * u, ey - 9 * u]], 2.8 * u);
    }
    taper(p, [ex + 8 * u, by], [ex - 7 * u, by - 2 * u], 4.8 * u, 2.4 * u, INK);
    p.stroke([[cx + 44 * u, cy + 5 * u], [cx + 48 * u, cy + 10 * u], [cx + 43 * u, cy + 11 * u]], 3 * u);
    const mx = cx + 33 * u, my = cy + 22 * u;
    if (expr === "grin" || expr === "laugh") p.ell(mx, my - u, 8.5 * u, 7 * u, MOUTH, 3 * u, 0, 180);
    else if (expr === "shock") p.ell(mx, my + 2 * u, 6.5 * u, 8.5 * u, MOUTH, 3 * u);
    else p.arc(mx, my - 3 * u, 7 * u, 4 * u, 15, 160, lw);
    return;
  }

  const fx = cx + 6 * u * facing;
  const ex = (expr === "shock" ? 13 : 13.5) * u;
  const ey = cy + 3 * u;

  for (const s of [-1, 1]) {
    const x = fx + s * ex;
    const by = ey - 17 * u;
    if (blink) {
      p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw);
    } else if (expr === "shock") {
      p.ell(x, ey, 10.5 * u, 11.5 * u, WHITE, 2.8 * u);
      p.dot(x - s * 1.2 * u, ey + u, 3.2 * u, INK);
    } else if (expr === "laugh") {
      p.stroke([[x + 7 * u * s, ey - 5 * u], [x - 6 * u * s, ey], [x + 7 * u * s, ey + 5 * u]], lw);
    } else if (expr === "grin") {
      p.arc(x, ey + 3 * u, 8.5 * u, 6 * u, 200, 340, lw);
    } else if (expr === "stern") {
      p.ell(x, ey - u, 7 * u, 5.5 * u, INK, 0, 0, 180);
      p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw);
    } else {
      p.ell(x + facing * 1.6 * u, ey, 4.4 * u * eyeScale, 6.2 * u * eyeScale, INK, 0);
      if (lashes) {
        p.stroke([[x + s * 4 * u, ey - 4 * u], [x + s * 9.5 * u, ey - 8 * u]], 2.9 * u);
      }
    }

    if (expr === "shock") p.arc(x, by - 5 * u, 9 * u, 3.2 * u, 200, 340, 4 * u);
    else if (expr === "stern") taper(p, [x - s * 9 * u, by + 4 * u], [x + s * 9 * u, by - 3 * u], 5.4 * u, 2.6 * u, INK);
    else if (expr === "curious") taper(p, [x - s * 8 * u, by + (s < 0 ? -5 * u : 1.5 * u)], [x + s * 8 * u, by], 4.8 * u, 2.4 * u, INK);
    else if (expr === "grin" || expr === "laugh") taper(p, [x - s * 8 * u, by - 3.5 * u], [x + s * 8 * u, by - 2 * u], 4.8 * u, 2.4 * u, INK);
    else taper(p, [x - s * 8 * u, by - u], [x + s * 8 * u, by - 2 * u], 4.8 * u, 2.4 * u, INK);
  }

  const mx = cx + 6.5 * u * facing, my = cy + 22 * u;
  const openD = (rx: number, ry: number, tongue = false) => {
    p.ell(mx, my - u, rx, ry, MOUTH, 0, 0, 180);
    p.clip([[mx - rx, my - u], [mx + rx, my - u], [mx + rx, my + 2.8 * u], [mx - rx, my + 2.8 * u]],
      () => p.ell(mx, my - u, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 1.5 * u, my + 0.55 * ry, 0.42 * rx, 0.3 * ry, TONGUE, 0);
    p.ell(mx, my - u, rx, ry, null, 3.3 * u, 0, 180);
  };
  if (expr === "warm") p.arc(mx, my - 3.5 * u, 9.5 * u, 5.2 * u, 15, 165, lw);
  else if (expr === "grin") openD(13 * u, 9 * u, false);
  else if (expr === "laugh") openD(16 * u, 11.5 * u, true);
  else if (expr === "explain") openD(10.5 * u, 8 * u, true);
  else if (expr === "shock") { p.ell(mx, my + 2.5 * u, 9.5 * u, 12 * u, MOUTH, 3.4 * u); p.ell(mx, my + 8.5 * u, 5 * u, 3.5 * u, TONGUE, 0); }
  else if (expr === "stern") p.arc(mx, my + 4 * u, 7.5 * u, 3.8 * u, 200, 340, lw);
  else if (expr === "think") p.stroke([[mx - 6 * u, my + u], [mx + 7 * u, my - 1.5 * u]], lw);
  else p.arc(mx + 2 * u, my + 2 * u, 7 * u, 3.5 * u, 200, 335, lw);
}

// =========================================================================
// 1. DAD — Forest-green plaid flannel, glasses, beard, chinos & leather boots
// =========================================================================
export function drawDad(p: Pen, opts: FamOpts = {}) {
  const { expr = "warm", pose = "idle", blink = false, facing = 0, light = rad(-120) } = opts;
  const P = FAMILY_PALETTE;
  const side = pose === "side";
  const ol = 11.5;
  const thick = thickAngle(light);
  const tilt = pose === "walk_a" ? 0.04 : pose === "walk_b" ? -0.04 : pose === "side" ? 0.05 : 0;

  // Taller adult proportions: head slightly higher, broader friendly frame
  const hipY = 740, soleY = 925;
  const drawChino = (h: P2, k: P2, a: P2, w = 26) => {
    p.line([h, k, a], P.dadPants, w, true);
    p.stroke([h, k, a], w * 0.28, P.dadPantsSh);
  };

  if (pose === "walk_a") {
    drawChino([270, hipY], [234, 832], [200, soleY - 10]);
    drawFootwear(p, 200, soleY - 10, -1, P.dadBoot, P.dadBootSh, P.dadSole, P.dadBelt, { boot: true, angle: 0.12 });
    drawChino([336, hipY], [364, 832], [392, soleY]);
    drawFootwear(p, 392, soleY, 1, P.dadBoot, P.dadBootSh, P.dadSole, P.dadBelt, { boot: true, angle: -0.05 });
  } else if (pose === "walk_b") {
    drawChino([270, hipY], [250, 832], [232, soleY]);
    drawFootwear(p, 232, soleY, -1, P.dadBoot, P.dadBootSh, P.dadSole, P.dadBelt, { boot: true });
    drawChino([336, hipY], [374, 830], [412, soleY - 12]);
    drawFootwear(p, 412, soleY - 12, 1, P.dadBoot, P.dadBootSh, P.dadSole, P.dadBelt, { boot: true, angle: -0.14 });
  } else if (pose === "side") {
    drawChino([290, hipY], [250, 835], [212, soleY - 8], 24);
    drawFootwear(p, 212, soleY - 8, 1, P.dadBoot, P.dadBootSh, P.dadSole, P.dadBelt, { boot: true, angle: 0.16 });
    drawChino([315, hipY], [350, 835], [380, soleY], 26);
    drawFootwear(p, 380, soleY, 1, P.dadBoot, P.dadBootSh, P.dadSole, P.dadBelt, { boot: true });
  } else {
    drawChino([268, hipY], [260, 832], [252, soleY]);
    drawFootwear(p, 252, soleY, -1, P.dadBoot, P.dadBootSh, P.dadSole, P.dadBelt, { boot: true });
    drawChino([338, hipY], [346, 832], [354, soleY]);
    drawFootwear(p, 354, soleY, 1, P.dadBoot, P.dadBootSh, P.dadSole, P.dadBelt, { boot: true });
  }

  p.rot = [tilt, 303, 740];

  if (side) {
    p.line([[318, 540], [372, 610], [414, 658]], P.dadShirtSh, 22, true);
    p.dot(418, 662, 16, INK);
  }

  // Broad warm dad torso
  const torsoB = { a: side ? 90 : 112, b: 158, nTop: 2.05, nBot: 2.2, egg: 0.08, asym: 0, rot: 0, noise: 0.006, seed: 11 };
  const torsoPts = blobPts(303, 606, torsoB, 64);
  p.gradFill(torsoPts, P.dadTee, "#dfd7c7", light, 0.35);

  p.clip(torsoPts, () => {
    // Belt + brass buckle
    p.poly([[180, 720], [426, 720], [426, 750], [180, 750]], P.dadBelt, 6);
    if (!side) {
      p.poly([[282, 716], [324, 716], [324, 754], [282, 754]], P.buckle, 5.5);
      p.poly([[292, 724], [314, 724], [314, 746], [292, 746]], P.dadBelt, 3.5);
    }

    const drawPlaidPanel = (pts: P2[], flat: number) => {
      p.gradFill(pts, P.dadShirt, P.dadShirtSh, light, flat);
      p.clip(pts, () => {
        // Subtle flannel plaid cross-stripes
        for (let x = 190; x <= 420; x += 28) p.stroke([[x, 440], [x, 750]], 4.2, "rgba(224,190,110,0.34)");
        for (let y = 460; y <= 740; y += 30) p.stroke([[180, y], [430, y]], 4.2, "rgba(224,190,110,0.30)");
        for (let x = 204; x <= 420; x += 28) p.stroke([[x, 440], [x, 750]], 2.2, "rgba(20,38,32,0.42)");
      });
    };

    if (side) {
      const pS: P2[] = [[195, 445], [352, 445], [360, 724], [195, 724]];
      drawPlaidPanel(pS, 0.3);
      p.stroke([[352, 445], [360, 724]], 7.5, INK);
    } else {
      const pL: P2[] = [[182, 445], [276, 445], [268, 724], [182, 724]];
      const pR: P2[] = [[330, 445], [424, 445], [424, 724], [338, 724]];
      drawPlaidPanel(pL, 0.45);
      drawPlaidPanel(pR, 0.15);
      p.stroke([[276, 445], [268, 724]], 7.5, INK);
      p.stroke([[330, 445], [338, 724]], 7.5, INK);
      // Chest flannel pockets
      for (const [px0, px1] of [[204, 252], [354, 402]] as const) {
        p.poly([[px0, 545], [px1, 545], [px1 - 2, 595], [px0 + 2, 595]], P.dadShirt, 5);
        p.poly([[px0 - 2, 545], [px1 + 2, 545], [(px0 + px1) / 2, 566]], P.dadShirtSh, 4.5);
        p.dot((px0 + px1) / 2, 558, 4.2, P.buckle);
      }
      // Flannel buttons
      for (const by of [608, 650, 690]) p.ell(258, by, 5, 5, P.dadTee, 2.5);
    }
  });
  p.inkRing(torsoPts, ol, thick, 0.4);

  // Folded flannel shirt collar
  if (!side) {
    p.poly([[234, 466], [280, 462], [270, 514], [234, 496]], P.dadShirt, 8);
    p.poly([[372, 466], [326, 462], [336, 514], [372, 496]], P.dadShirt, 8);
  } else {
    p.poly([[252, 464], [344, 464], [350, 502], [264, 498]], P.dadShirt, 8);
  }

  // Arms (rolled flannel sleeves + wristwatch)
  const drawDadArm = (sh: P2, el: P2, ha: P2, watch = false) => {
    p.line([sh, el], P.dadShirt, 24, true);
    const mid: P2 = [el[0] + (ha[0] - el[0]) * 0.4, el[1] + (ha[1] - el[1]) * 0.4];
    p.line([el, mid], P.dadShirt, 21, true);
    p.stroke([mid, ha], 18, INK);
    p.dot(mid[0], mid[1], 14, INK);
    p.dot(mid[0], mid[1], 9, P.dadPlaid);
    if (watch) {
      const wx = mid[0] + (ha[0] - mid[0]) * 0.65, wy = mid[1] + (ha[1] - mid[1]) * 0.65;
      p.dot(wx, wy, 10.5, INK); p.dot(wx, wy, 6.5, P.buckle);
    }
    p.dot(ha[0], ha[1], 17, INK);
  };

  if (pose === "idle") {
    drawDadArm([198, 526], [136, 608], [192, 672], true);
    drawDadArm([408, 526], [462, 608], [446, 694], false);
  } else if (pose === "explain") {
    drawDadArm([198, 526], [138, 606], [108, 574], true);
    drawDadArm([408, 526], [472, 560], [516, 476], false);
  } else if (pose === "celebrate") {
    drawDadArm([198, 526], [126, 466], [100, 368], true);
    drawDadArm([408, 526], [480, 466], [506, 368], false);
  } else if (pose === "stern") {
    drawDadArm([198, 526], [132, 606], [194, 668], true);
    drawDadArm([408, 526], [474, 606], [412, 668], false);
  } else if (pose === "walk_a" || pose === "walk_b") {
    const a = pose === "walk_a";
    drawDadArm([198, 526], [146, 598], [a ? 128 : 168, 668], true);
    drawDadArm([408, 526], [458, 598], [a ? 484 : 444, 664], false);
  } else {
    drawDadArm([284, 536], [244, 616], [296, 666], true);
  }

  // Head + tidy hair with silver temple streaks + beard + glasses!
  const hx = 303, hy = 330;
  const H = headBlob(201, 122, side ? 1 : facing || 1);
  H.a = 122; H.b = 114; H.nTop = 1.85; H.nBot = 2.35; H.egg = -0.06;
  H.asym = side ? 0.08 : 0.04 * (facing || 1);
  H.rot = rad(-1); H.noise = 0.004;
  const hp = blobPts(hx, hy, H, 72);
  p.shadedFill(hp, P.dadSkin, P.dadSkinSh, light, H.a, 0.44, 0.98, 1.24);

  // Trim dad beard clipped inside lower jaw!
  p.clip(hp, () => {
    const beardY = hy + 56;
    const beardPts = side
      ? [[hx + 10, beardY - 8], [hx + 135, beardY - 8], [hx + 135, hy + 135], [hx - 20, hy + 135]]
      : [[hx - 135, beardY], [hx + 135, beardY], [hx + 135, hy + 135], [hx - 135, hy + 135]];
    p.poly(beardPts as P2[], "#4a3228", 0);
    // Warm skin oval cutout around mouth so smile pops cleanly
    p.ell(hx + (side ? 66 : 6 * facing), hy + 58, side ? 46 : 44, 24, P.dadSkin, 0);
  });
  p.inkRing(hp, ol * 1.02, thick, 0.44);

  // Dad hair (neatly parted with subtle silver temple streaks!)
  if (side) {
    const dHair: P2[] = [
      [hx - 118, hy - 18], [hx - 114, hy - 78], [hx - 58, hy - 118],
      [hx + 24, hy - 124], [hx + 94, hy - 92], [hx + 112, hy - 58],
      [hx + 52, hy - 68], [hx - 22, hy - 54], [hx - 62, hy + 20], [hx - 106, hy + 30],
    ];
    p.poly(dHair, P.dadHair, 9.5);
    // Silver temple streak
    p.stroke([[hx - 54, hy - 22], [hx - 48, hy + 12]], 9, P.dadGray);
  } else {
    const dHair: P2[] = [
      [hx - 122, hy - 10], [hx - 124, hy - 64], [hx - 78, hy - 116],
      [hx - 6, hy - 130], [hx + 76, hy - 118], [hx + 124, hy - 66],
      [hx + 120, hy - 8], [hx + 102, hy - 44], [hx + 44, hy - 72],
      [hx - 18, hy - 66], [hx - 56, hy - 86], [hx - 102, hy - 44],
    ];
    p.poly(dHair, P.dadHair, 9.5);
    // Subtle silver streaks at temples
    p.stroke([[hx - 110, hy - 34], [hx - 106, hy - 8]], 7.5, P.dadGray);
    p.stroke([[hx + 110, hy - 34], [hx + 106, hy - 8]], 7.5, P.dadGray);
  }

  // Face + warm dad moustache
  drawFamFace(p, hx, hy, 2 * H.a, expr, facing, blink, side, false, 0.96);
  const u = (2 * H.a) / 100;
  if (!side) {
    const mx = hx + 6.5 * u * facing;
    taper(p, [mx - 2 * u, hy + 15 * u], [mx - 19 * u, hy + 19 * u], 6.5 * u, 2.2 * u, P.dadHair);
    taper(p, [mx + 2 * u, hy + 15 * u], [mx + 19 * u, hy + 19 * u], 6.5 * u, 2.2 * u, P.dadHair);
  } else {
    taper(p, [hx + 42 * u, hy + 14 * u], [hx + 22 * u, hy + 19 * u], 6.5 * u, 2.2 * u, P.dadHair);
  }

  // Stylish rounded glasses with crisp slim frames!
  const ey = hy + 3 * u;
  if (side) {
    const gx = hx + 27 * u;
    p.ell(gx, ey, 16 * u, 13 * u, "rgba(255,255,255,0.22)", 3.5 * u);
    p.stroke([[gx - 16 * u, ey - 2 * u], [hx - 24 * u, ey - 5 * u]], 3.4 * u, INK);
  } else {
    const fx = hx + 6 * u * facing, ex = 15.5 * u;
    for (const s of [-1, 1]) {
      const gx = fx + s * ex;
      p.ell(gx, ey, 13.5 * u, 11.2 * u, "rgba(255,255,255,0.22)", 3.4 * u);
    }
    p.stroke([[fx - 2 * u, ey - 1 * u], [fx + 2 * u, ey - 1 * u]], 3.4 * u, INK);
  }

  p.rot = null;
}

// =========================================================================
// 2. MOM — Terracotta cardigan, cream blouse + necklace, denim midi skirt,
//          wavy shoulder-length brown hair & gold hoop earrings!
// =========================================================================
export function drawMom(p: Pen, opts: FamOpts = {}) {
  const { expr = "warm", pose = "idle", blink = false, facing = 0, light = rad(-120) } = opts;
  const P = FAMILY_PALETTE;
  const side = pose === "side";
  const ol = 11.2;
  const thick = thickAngle(light);
  const tilt = pose === "walk_a" ? 0.04 : pose === "walk_b" ? -0.04 : pose === "side" ? 0.05 : 0;

  const hipY = 758, soleY = 928;
  // Legs + white casual sneakers with terracotta accents
  if (pose === "walk_a") {
    p.stroke([[278, hipY], [244, 845], [214, soleY - 8]], 18, INK);
    drawFootwear(p, 214, soleY - 8, -1, P.momShoe, "#dcd6ca", "#ffffff", P.momCardi, { scale: 0.92, angle: 0.12, sockStripe: P.momCardi });
    p.stroke([[326, hipY], [356, 845], [382, soleY]], 18, INK);
    drawFootwear(p, 382, soleY, 1, P.momShoe, "#dcd6ca", "#ffffff", P.momCardi, { scale: 0.92, angle: -0.05, sockStripe: P.momCardi });
  } else if (pose === "walk_b") {
    p.stroke([[278, hipY], [258, 845], [242, soleY]], 18, INK);
    drawFootwear(p, 242, soleY, -1, P.momShoe, "#dcd6ca", "#ffffff", P.momCardi, { scale: 0.92, sockStripe: P.momCardi });
    p.stroke([[326, hipY], [362, 840], [398, soleY - 10]], 18, INK);
    drawFootwear(p, 398, soleY - 10, 1, P.momShoe, "#dcd6ca", "#ffffff", P.momCardi, { scale: 0.92, angle: -0.14, sockStripe: P.momCardi });
  } else if (pose === "side") {
    p.stroke([[292, hipY], [254, 845], [220, soleY - 6]], 17, INK);
    drawFootwear(p, 220, soleY - 6, 1, P.momShoe, "#dcd6ca", "#ffffff", P.momCardi, { scale: 0.92, angle: 0.15, sockStripe: P.momCardi });
    p.stroke([[312, hipY], [346, 845], [374, soleY]], 18, INK);
    drawFootwear(p, 374, soleY, 1, P.momShoe, "#dcd6ca", "#ffffff", P.momCardi, { scale: 0.92, sockStripe: P.momCardi });
  } else {
    p.stroke([[276, hipY], [268, 845], [262, soleY]], 18, INK);
    drawFootwear(p, 262, soleY, -1, P.momShoe, "#dcd6ca", "#ffffff", P.momCardi, { scale: 0.92, sockStripe: P.momCardi });
    p.stroke([[328, hipY], [336, 845], [342, soleY]], 18, INK);
    drawFootwear(p, 342, soleY, 1, P.momShoe, "#dcd6ca", "#ffffff", P.momCardi, { scale: 0.92, sockStripe: P.momCardi });
  }

  p.rot = [tilt, 302, 750];

  // Back wavy shoulder-length hair mass (drawn BEHIND torso & head!)
  const hx = 302, hy = 358;
  const backHair: P2[] = side
    ? [
      [hx - 120, hy - 42], [hx - 134, hy + 38], [hx - 122, hy + 130],
      [hx - 78, hy + 168], [hx - 12, hy + 150], [hx + 18, hy + 80],
    ]
    : [
      [hx - 126, hy - 35], [hx - 144, hy + 56], [hx - 134, hy + 136],
      [hx - 82, hy + 168], [hx + 82, hy + 168], [hx + 134, hy + 136],
      [hx + 144, hy + 56], [hx + 126, hy - 35],
    ];
  p.gradFill(backHair, P.momHair, P.momHairSh, light, 0.25);
  p.poly(backHair, null, 10);

  if (side) {
    p.line([[314, 556], [362, 620], [404, 666]], P.momCardiSh, 19, true);
    p.dot(408, 670, 15, INK);
  }

  // Flowy A-line denim midi skirt (with center button placket & stitching!)
  const skirt: P2[] = side
    ? [[238, 682], [358, 682], [384, 836], [218, 836]]
    : [[224, 682], [380, 682], [412, 836], [192, 836]];
  p.gradFill(skirt, P.momSkirt, P.momSkirtSh, light, 0.35);
  p.clip(skirt, () => {
    // Waistband & stitch
    p.poly([[190, 682], [414, 682], [414, 706], [190, 706]], P.momSkirtSh, 4);
    p.stroke([[192, 822], [412, 822]], 3.2, "#d8b46e");
    if (!side) {
      // Center button placket down front of denim skirt
      p.stroke([[302, 682], [302, 836]], 4.5, INK);
      for (const by of [718, 754, 790, 818]) p.ell(302, by, 5.2, 5.2, P.momGold, 2.5);
    }
  });
  p.inkRing(skirt, ol * 0.95, thick, 0.38);

  // Upper torso: open terracotta cardigan over cream blouse + delicate gold necklace!
  const torsoB = { a: side ? 74 : 88, b: 118, nTop: 1.95, nBot: 2.1, egg: 0.02, asym: 0, rot: 0, noise: 0.005, seed: 33 };
  const torsoPts = blobPts(302, 602, torsoB, 64);
  p.gradFill(torsoPts, P.momBlouse, P.momBlouseSh, light, 0.35);
  p.clip(torsoPts, () => {
    // Delicate gold necklace with pendant on cream blouse!
    if (!side) {
      p.arc(302, 504, 34, 28, 18, 162, 3.6, P.momGold);
      p.ell(302, 535, 6.5, 6.5, P.momGold, 2.5);
    }
    if (side) {
      const cS: P2[] = [[210, 480], [338, 480], [344, 725], [210, 725]];
      p.gradFill(cS, P.momCardi, P.momCardiSh, light, 0.3);
      p.stroke([[338, 480], [344, 725]], 7, INK);
    } else {
      const cL: P2[] = [[205, 480], [276, 480], [268, 725], [205, 725]];
      const cR: P2[] = [[328, 480], [399, 480], [399, 725], [336, 725]];
      p.gradFill(cL, P.momCardi, P.momCardiSh, light, 0.45);
      p.gradFill(cR, P.momCardi, P.momCardiSh, light, 0.18);
      p.stroke([[276, 480], [268, 725]], 7, INK);
      p.stroke([[328, 480], [336, 725]], 7, INK);
      // Ribbed knit pocket details + wooden buttons
      for (const [px0, px1] of [[218, 256], [348, 386]] as const) {
        p.poly([[px0, 628], [px1, 628], [px1, 676], [px0, 676]], P.momCardiSh, 4.5);
      }
      for (const by of [558, 598, 638]) p.ell(260, by, 5.5, 5.5, "#6b3e26", 2.5);
    }
  });
  p.inkRing(torsoPts, ol, thick, 0.4);

  // Arms (soft terracotta cardigan sleeves)
  const drawMomArm = (sh: P2, el: P2, ha: P2) => {
    p.line([sh, el], P.momCardi, 20, true);
    const mid: P2 = [el[0] + (ha[0] - el[0]) * 0.48, el[1] + (ha[1] - el[1]) * 0.48];
    p.line([el, mid], P.momCardi, 18, true);
    p.stroke([mid, ha], 15.5, INK);
    p.dot(mid[0], mid[1], 12, INK); p.dot(mid[0], mid[1], 7.5, P.momCardiSh);
    p.dot(ha[0], ha[1], 15, INK);
  };

  if (pose === "idle") {
    drawMomArm([222, 542], [164, 616], [202, 682]);
    drawMomArm([382, 542], [438, 616], [428, 696]);
  } else if (pose === "stern") {
    // Classic mom hands-on-hips!
    drawMomArm([222, 542], [150, 616], [218, 674]);
    drawMomArm([382, 542], [454, 616], [386, 674]);
  } else if (pose === "explain") {
    drawMomArm([222, 542], [162, 618], [132, 588]);
    drawMomArm([382, 542], [446, 578], [492, 502]);
  } else if (pose === "celebrate") {
    drawMomArm([222, 542], [148, 488], [122, 398]);
    drawMomArm([382, 542], [456, 488], [482, 398]);
  } else if (pose === "walk_a" || pose === "walk_b") {
    const a = pose === "walk_a";
    drawMomArm([222, 542], [166, 610], [a ? 148 : 184, 678]);
    drawMomArm([382, 542], [436, 610], [a ? 464 : 424, 674]);
  } else {
    drawMomArm([284, 550], [250, 624], [298, 672]);
  }

  // Head + face + wavy side-swept bangs + gold hoop earrings!
  const H = headBlob(305, 114, side ? 1 : facing || 1);
  H.a = 114; H.b = 108; H.nTop = 1.76; H.nBot = 2.25; H.egg = -0.12;
  H.asym = side ? 0.08 : 0.045 * (facing || 1);
  H.rot = rad(1.5); H.noise = 0.004;
  const hp = blobPts(hx, hy, H, 72);
  p.shadedFill(hp, P.momSkin, P.momSkinSh, light, H.a, 0.44, 0.98, 1.24);
  p.inkRing(hp, ol, thick, 0.44);

  // Symmetric gold hoop earrings with crisp dark rim!
  if (!side) {
    for (const ex of [hx - 114, hx + 114]) {
      p.ell(ex, hy + 26, 11, 14, null, 7.5);
      const [px, py] = p.P(ex, hy + 26);
      p.g.save(); p.g.strokeStyle = P.momGold; p.g.lineWidth = 4.2;
      p.g.beginPath(); p.g.ellipse(px, py, 11, 14, 0, 0, Math.PI * 2); p.g.stroke(); p.g.restore();
    }
  } else {
    p.ell(hx - 28, hy + 26, 11, 14, null, 7.5);
    const [ex, ey] = p.P(hx - 28, hy + 26);
    p.g.save(); p.g.strokeStyle = P.momGold; p.g.lineWidth = 4.2;
    p.g.beginPath(); p.g.ellipse(ex, ey, 11, 14, 0, 0, Math.PI * 2); p.g.stroke(); p.g.restore();
  }

  drawFamFace(p, hx, hy, 2 * H.a, expr, facing, blink, side, true, 1.0);

  // Sweeping front bangs framing forehead
  if (side) {
    const bangs: P2[] = [
      [hx - 96, hy - 68], [hx - 30, hy - 116], [hx + 52, hy - 112], [hx + 106, hy - 66],
      [hx + 94, hy - 34], [hx + 36, hy - 58], [hx - 24, hy - 42], [hx - 74, hy + 18],
    ];
    p.poly(bangs, P.momHair, 9);
  } else {
    const bangsL: P2[] = [
      [hx - 118, hy - 18], [hx - 112, hy - 78], [hx - 54, hy - 118], [hx + 14, hy - 118],
      [hx + 24, hy - 86], [hx - 28, hy - 54], [hx - 82, hy - 36], [hx - 108, hy + 12],
    ];
    const bangsR: P2[] = [
      [hx + 118, hy - 18], [hx + 112, hy - 78], [hx + 56, hy - 118], [hx + 4, hy - 118],
      [hx + 16, hy - 76], [hx + 76, hy - 44], [hx + 108, hy + 12],
    ];
    p.poly(bangsL, P.momHair, 9);
    p.poly(bangsR, P.momHair, 9);
    // Warm soft hair highlight arc
    p.stroke(quadCurve([hx - 70, hy - 94], [hx - 20, hy - 104], [hx + 28, hy - 94], 10), 4.5, "#6e4636");
  }

  p.rot = null;
}

// =========================================================================
// 3. SISTER — Shorter energetic younger sister! High ponytail + yellow star clip,
//             lavender/white striped tee, denim overalls with star patch & purple sneakers!
// =========================================================================
export function drawSister(p: Pen, opts: FamOpts = {}) {
  const { expr = "grin", pose = "idle", blink = false, facing = 0, light = rad(-120) } = opts;
  const P = FAMILY_PALETTE;
  const side = pose === "side";
  const ol = 10.8;
  const thick = thickAngle(light);
  const tilt = pose === "walk_a" ? 0.06 : pose === "walk_b" ? -0.05 : pose === "celebrate" ? -0.04 : pose === "side" ? 0.06 : 0;

  // Younger sister proportions: shorter legs & lower crown (total ~0.82 height of brother, soles still at y = 975!)
  const hipY = 790, soleY = 932;

  const drawSisLeg = (h: P2, k: P2, a: P2) => {
    p.line([h, k, a], P.sisDenim, 20, true);
    p.stroke([h, k, a], 5, P.sisDenimSh);
  };

  if (pose === "walk_a") {
    drawSisLeg([280, hipY], [248, 862], [218, soleY - 10]);
    drawFootwear(p, 218, soleY - 10, -1, P.sisShoe, P.sisShoeSh, "#ffffff", P.sisYellow, { scale: 0.86, angle: 0.14, sockStripe: P.sisYellow });
    drawSisLeg([326, hipY], [354, 862], [380, soleY]);
    drawFootwear(p, 380, soleY, 1, P.sisShoe, P.sisShoeSh, "#ffffff", P.sisYellow, { scale: 0.86, angle: -0.06, sockStripe: P.sisYellow });
  } else if (pose === "walk_b") {
    drawSisLeg([280, hipY], [262, 862], [244, soleY]);
    drawFootwear(p, 244, soleY, -1, P.sisShoe, P.sisShoeSh, "#ffffff", P.sisYellow, { scale: 0.86, sockStripe: P.sisYellow });
    drawSisLeg([326, hipY], [362, 858], [396, soleY - 12]);
    drawFootwear(p, 396, soleY - 12, 1, P.sisShoe, P.sisShoeSh, "#ffffff", P.sisYellow, { scale: 0.86, angle: -0.15, sockStripe: P.sisYellow });
  } else if (pose === "side") {
    drawSisLeg([294, hipY], [258, 862], [224, soleY - 8]);
    drawFootwear(p, 224, soleY - 8, 1, P.sisShoe, P.sisShoeSh, "#ffffff", P.sisYellow, { scale: 0.86, angle: 0.16, sockStripe: P.sisYellow });
    drawSisLeg([312, hipY], [344, 862], [372, soleY]);
    drawFootwear(p, 372, soleY, 1, P.sisShoe, P.sisShoeSh, "#ffffff", P.sisYellow, { scale: 0.86, sockStripe: P.sisYellow });
  } else {
    drawSisLeg([276, hipY], [268, 862], [262, soleY]);
    drawFootwear(p, 262, soleY, -1, P.sisShoe, P.sisShoeSh, "#ffffff", P.sisYellow, { scale: 0.86, sockStripe: P.sisYellow });
    drawSisLeg([328, hipY], [336, 862], [342, soleY]);
    drawFootwear(p, 342, soleY, 1, P.sisShoe, P.sisShoeSh, "#ffffff", P.sisYellow, { scale: 0.86, sockStripe: P.sisYellow });
  }

  p.rot = [tilt, 302, 790];

  // High bouncy ponytail behind head!
  const hx = 302, hy = 468;
  const pony: P2[] = side
    ? [
      [hx - 98, hy - 72], [hx - 156, hy - 96], [hx - 196, hy - 34],
      [hx - 188, hy + 52], [hx - 144, hy + 82], [hx - 118, hy + 28], [hx - 98, hy - 34],
    ]
    : [
      [hx + 66, hy - 98], [hx + 132, hy - 122], [hx + 178, hy - 58],
      [hx + 170, hy + 24], [hx + 124, hy + 46], [hx + 102, hy - 14], [hx + 76, hy - 58],
    ];
  p.gradFill(pony, P.sisHair, P.sisHairSh, light, 0.3);
  p.poly(pony, null, 9.5);
  // Bright yellow scrunchie holding ponytail
  const scx = side ? hx - 102 : hx + 82, scy = side ? hy - 68 : hy - 86;
  p.ell(scx, scy, 18, 22, P.sisYellow, 6.5, 0, 360, side ? 25 : -30);

  if (side) {
    p.line([[312, 636], [358, 692], [396, 732]], P.sisTeeSh, 17, true);
    p.dot(400, 736, 14, INK);
  }

  // Torso: lavender/white striped tee + blue denim overalls with yellow star patch!
  const torsoB = { a: side ? 68 : 82, b: 112, nTop: 2.0, nBot: 2.15, egg: 0.04, asym: 0, rot: 0, noise: 0.005, seed: 77 };
  const torsoPts = blobPts(302, 692, torsoB, 64);
  p.gradFill(torsoPts, WHITE, "#e5e0ec", light, 0.35);

  p.clip(torsoPts, () => {
    // Crisp lavender horizontal stripes on t-shirt
    for (let y = 588; y <= 760; y += 26) p.poly([[200, y], [404, y], [404, y + 13], [200, y + 13]], P.sisTee, 0);

    // Blue denim overalls bib + shorts/pants base
    const bib: P2[] = side
      ? [[225, 650], [344, 650], [385, 815], [210, 815]]
      : [[244, 642], [360, 642], [364, 718], [400, 718], [400, 815], [204, 815], [204, 718], [240, 718]];
    p.gradFill(bib, P.sisDenim, P.sisDenimSh, light, 0.35);
    p.poly(bib, null, 6.5);

    // Overall shoulder straps + brass clasp buttons
    if (!side) {
      p.poly([[244, 578], [268, 578], [268, 656], [244, 656]], P.sisDenim, 5.5);
      p.poly([[336, 578], [360, 578], [360, 656], [336, 656]], P.sisDenim, 5.5);
      p.ell(256, 650, 7, 7, P.sisYellow, 3);
      p.ell(348, 650, 7, 7, P.sisYellow, 3);
      // Big front bib pocket with gold topstitching + YELLOW STAR PATCH (matches brother's lightning bolt!)
      p.poly([[266, 676], [338, 676], [334, 738], [270, 738]], P.sisDenimSh, 5);
      p.stroke([[274, 684], [330, 684]], 2.6, P.sisStitch);
      const star: P2[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 18 : 8.5;
        star.push([302 + Math.cos(a) * r, 709 + Math.sin(a) * r]);
      }
      p.poly(star, P.sisYellow, 3.2);
    } else {
      p.poly([[282, 578], [308, 578], [312, 658], [286, 658]], P.sisDenim, 5.5);
      p.ell(299, 652, 6.5, 6.5, P.sisYellow, 3);
    }
  });
  p.inkRing(torsoPts, ol, thick, 0.4);

  // Arms (striped lavender short sleeves + stick forearms)
  const drawSisArm = (sh: P2, el: P2, ha: P2) => {
    const sl: P2 = [sh[0] + (el[0] - sh[0]) * 0.62, sh[1] + (el[1] - sh[1]) * 0.62];
    p.line([sh, sl], P.sisTee, 19, true);
    p.stroke([sl, el, ha], 15, INK);
    p.dot(ha[0], ha[1], 14, INK);
  };

  if (pose === "idle") {
    drawSisArm([228, 628], [174, 694], [212, 748]);
    drawSisArm([376, 628], [428, 694], [420, 756]);
  } else if (pose === "celebrate") {
    drawSisArm([228, 628], [156, 572], [128, 492]);
    drawSisArm([376, 628], [448, 572], [476, 492]);
  } else if (pose === "explain") {
    drawSisArm([228, 628], [172, 692], [142, 668]);
    drawSisArm([376, 628], [438, 650], [482, 588]);
  } else if (pose === "stern") {
    drawSisArm([228, 628], [164, 692], [220, 742]);
    drawSisArm([376, 628], [440, 692], [384, 742]);
  } else if (pose === "walk_a" || pose === "walk_b") {
    const a = pose === "walk_a";
    drawSisArm([228, 628], [176, 688], [a ? 156 : 190, 748]);
    drawSisArm([376, 628], [426, 688], [a ? 452 : 418, 746]);
  } else {
    drawSisArm([284, 636], [254, 702], [298, 744]);
  }

  // Head + expressive face + cute parted bangs + yellow star hair clip!
  const H = headBlob(409, 108, side ? 1 : facing || 1);
  H.a = 108; H.b = 101; H.nTop = 1.75; H.nBot = 2.26; H.egg = -0.12;
  H.asym = side ? 0.08 : 0.05 * (facing || 1);
  H.rot = rad(-2); H.noise = 0.004;
  const hp = blobPts(hx, hy, H, 72);
  p.shadedFill(hp, P.sisSkin, P.sisSkinSh, light, H.a, 0.44, 0.98, 1.24);
  p.inkRing(hp, ol, thick, 0.44);

  drawFamFace(p, hx, hy, 2 * H.a, expr, facing, blink, side, true, 1.08);

  // Cute bangs framing forehead + star hair clip
  if (side) {
    const sBangs: P2[] = [
      [hx - 104, hy - 22], [hx - 98, hy - 84], [hx - 32, hy - 114],
      [hx + 46, hy - 108], [hx + 102, hy - 60], [hx + 86, hy - 28],
      [hx + 34, hy - 50], [hx - 36, hy - 34], [hx - 88, hy + 18],
    ];
    p.poly(sBangs, P.sisHair, 8.8);
  } else {
    const sBangs: P2[] = [
      [hx - 112, hy - 16], [hx - 104, hy - 78], [hx - 48, hy - 112], [hx + 48, hy - 112],
      [hx + 104, hy - 78], [hx + 112, hy - 16], [hx + 94, hy - 38],
      [hx + 58, hy - 48], [hx + 36, hy - 28], [hx + 8, hy - 56],
      [hx - 24, hy - 32], [hx - 54, hy - 52], [hx - 94, hy - 36],
    ];
    p.poly(sBangs, P.sisHair, 8.8);
    // Cute yellow star hair clip on left temple!
    const clipX = hx - 62, clipY = hy - 58;
    const cStar: P2[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 15 : 7;
      cStar.push([clipX + Math.cos(a) * r, clipY + Math.sin(a) * r]);
    }
    p.poly(cStar, P.sisYellow, 3.2);
  }

  p.rot = null;
}
