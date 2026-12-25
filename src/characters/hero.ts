// Reusable Protagonist ("Hero") for cartoon-3d-short projects.
// Design space: 600 x 1000 units (soles at y = 975), matching toon.ts & cast.ts conventions.
// Features: detailed forward-facing red cap with panels, stitched curved brim, lightning badge & hair tuft;
// open navy/graphite denim jacket over off-white tee with gold topstitching, chest pockets, rolled sleeves,
// wristwatch, buckled belt, cuffed dark trousers, and detailed red/white sneakers;
// superellipse bean-head with variable-width plum ink (#241726), soft crescent shading, 8 expressions & 7 poses.
import { Pen, INK, SKIN, mul, shade, blobPts, headBlob, thickAngle } from "../videos/bridge/toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";

export const HERO_PALETTE = {
  cap: "#e03530",
  capShade: "#9e1c26",
  capBrim: "#c42624",
  capUnder: "#3b1c26",
  capSeam: "#8c1a22",
  badgeBg: "#241d30",
  badgeRim: "#f6f1e4",
  bolt: "#ffd23f",
  hair: "#3c2720",
  hairShade: "#241714",
  skin: SKIN,
  skinShade: "#ecc0a2",
  jacket: "#2d4363",
  jacketShade: "#1c2b42",
  jacketStitch: "#d9b46c",
  tee: "#f4efe4",
  teeShade: "#d9d0c0",
  belt: "#4a3326",
  buckle: "#e4be5b",
  pants: "#2d323e",
  pantsShade: "#1d212b",
  shoe: "#d93330",
  shoeShade: "#961c24",
  sole: "#f7f4ec",
};

export type HeroExpr = "confident" | "grin" | "explain" | "curious" | "shock" | "think" | "laugh" | "serious";
export type HeroPose = "idle" | "explain" | "think" | "celebrate" | "walk_a" | "walk_b" | "side";

export type HeroOpts = {
  expr?: HeroExpr;
  pose?: HeroPose;
  blink?: boolean;
  facing?: number; // -1 left, 0 front, +1 right
  light?: number;  // canvas angle light comes FROM (default upper-left -120 deg)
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

/** Draw a detailed classic red/white sneaker anchored at ankle (ax, ay), pointing dir (-1 left, +1 right) */
function drawSneaker(p: Pen, ax: number, ay: number, dir: number, ol = 9, angle = 0) {
  const P = HERO_PALETTE;
  const s = dir >= 0 ? 1 : -1;
  const R = (pts: P2[]) => (angle ? rotPts(pts, angle, ax, ay) : pts);

  // White sock cuff above shoe
  p.poly(R([
    [ax - 15, ay - 22], [ax + 15, ay - 22], [ax + 16, ay + 4], [ax - 16, ay + 4],
  ]), P.sole, ol * 0.75);
  p.stroke(R([[ax - 13, ay - 13], [ax + 13, ay - 13]]), 4, P.cap);

  // Shoe upper body (heel to toe)
  const upper: P2[] = [
    [ax - s * 22, ay - 4],
    [ax + s * 14, ay - 4],
    [ax + s * 42, ay + 12],
    [ax + s * 62, ay + 24],
    [ax + s * 64, ay + 40],
    [ax - s * 26, ay + 40],
    [ax - s * 26, ay + 10],
  ];
  const upperR = R(upper);
  p.gradFill(upperR, P.shoe, P.shoeShade, rad(-120), 0.35);

  // White rubber toe-cap clipped inside upper
  p.clip(upperR, () => {
    p.ell(ax + s * 56, ay + 34, 24, 22, P.sole, 6);
    // White racing chevron stripe on shoe side
    p.poly(R([
      [ax - s * 4, ay + 16], [ax + s * 18, ay + 16], [ax + s * 8, ay + 32], [ax - s * 12, ay + 32],
    ]), P.sole, 4);
  });
  p.poly(upperR, null, ol);

  // Laces (3 crisp diagonal white dashes)
  for (let i = 0; i < 3; i++) {
    const lx = ax + s * (14 + i * 10);
    const ly = ay + 4 + i * 5;
    p.stroke(R([[lx - s * 5, ly - 3], [lx + s * 6, ly + 3]]), 5.5, P.sole);
    p.stroke(R([[lx - s * 5, ly - 3], [lx + s * 6, ly + 3]]), 2.2, INK);
  }

  // Thick white rubber outsole
  const sole: P2[] = [
    [ax - s * 28, ay + 34],
    [ax + s * 66, ay + 34],
    [ax + s * 64, ay + 50],
    [ax - s * 26, ay + 50],
  ];
  p.poly(R(sole), P.sole, ol);
  // Subtle red foxing stripe on sole
  p.stroke(R([[ax - s * 22, ay + 43], [ax + s * 58, ay + 43]]), 3.5, P.capSeam);
}

/** Draw expressive bean-head face matching characters.md (no blush, no eye catchlights) */
function drawHeroFace(p: Pen, cx: number, cy: number, W: number, expr: HeroExpr, facing: number, blink: boolean, side: boolean) {
  const u = W / 100;
  const lw = 3.9 * u;

  if (side) {
    const ex = cx + 27 * u, ey = cy + 3 * u;
    const by = ey - 18 * u;
    if (blink) {
      p.stroke([[ex - 9 * u, ey], [ex + 9 * u, ey]], lw);
    } else if (expr === "shock") {
      p.ell(ex, ey, 11 * u, 11.5 * u, WHITE, 2.8 * u);
      p.dot(ex + 2 * u, ey, 3.2 * u, INK);
    } else if (expr === "laugh" || expr === "grin") {
      p.arc(ex, ey + 3 * u, 8.5 * u, 6 * u, 200, 340, lw);
    } else {
      p.ell(ex, ey, 4.4 * u, 6.2 * u, INK, 0);
    }
    taper(p, [ex + 9 * u, by], [ex - 7 * u, by - 2 * u], 5.2 * u, 2.6 * u, INK);
    // Subtle nose tick
    p.stroke([[cx + 44 * u, cy + 5 * u], [cx + 48 * u, cy + 10 * u], [cx + 43 * u, cy + 11 * u]], 3.2 * u);
    // Side mouth
    const mx = cx + 33 * u, my = cy + 23 * u;
    if (expr === "grin" || expr === "laugh") {
      p.ell(mx, my - u, 9 * u, 7.5 * u, MOUTH, 3 * u, 0, 180);
    } else if (expr === "shock") {
      p.ell(mx, my + 2 * u, 6.5 * u, 9 * u, MOUTH, 3 * u);
    } else {
      p.arc(mx, my - 3 * u, 7 * u, 4 * u, 15, 160, lw);
    }
    return;
  }

  const fx = cx + 6 * u * facing;
  const ex = (expr === "shock" ? 13 : 13.5) * u;
  const ey = cy + 7 * u;

  for (const s of [-1, 1]) {
    const x = fx + s * ex;
    const by = ey - 15.5 * u;

    if (blink) {
      p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw);
    } else if (expr === "shock") {
      p.ell(x, ey, 11 * u, 12 * u, WHITE, 2.8 * u);
      p.dot(x - s * 1.2 * u, ey + 1 * u, 3.2 * u, INK);
    } else if (expr === "laugh") {
      p.stroke([[x + 7 * u * s, ey - 5 * u], [x - 6 * u * s, ey], [x + 7 * u * s, ey + 5 * u]], lw);
    } else if (expr === "grin") {
      p.arc(x, ey + 3 * u, 8.5 * u, 6 * u, 200, 340, lw);
    } else if (expr === "serious") {
      p.ell(x, ey - u, 7.2 * u, 5.5 * u, INK, 0, 0, 180);
      p.stroke([[x - 9.5 * u, ey - u], [x + 9.5 * u, ey - u]], lw);
    } else if (expr === "think") {
      p.ell(x + 3.5 * u, ey - 2 * u, 4.4 * u, 6 * u, INK, 0);
    } else if (expr === "curious" && s < 0) {
      p.ell(x, ey, 5.2 * u, 6.8 * u, INK, 0);
    } else {
      // Confident / explain crisp expressive oval eyes
      p.ell(x + facing * 1.8 * u, ey, 4.5 * u, 6.4 * u, INK, 0);
    }

    // Expressive tapered eyebrows
    if (expr === "shock") {
      p.arc(x, by - 6 * u, 9.5 * u, 3.5 * u, 200, 340, 4.2 * u);
    } else if (expr === "serious") {
      taper(p, [x - s * 9 * u, by + 3.5 * u], [x + s * 9 * u, by - 3 * u], 5.6 * u, 2.8 * u, INK);
    } else if (expr === "curious") {
      const lift = s < 0 ? -5.5 * u : 1.5 * u;
      taper(p, [x - s * 8.5 * u, by + lift], [x + s * 8.5 * u, by + (s < 0 ? -2 * u : 0)], 5.2 * u, 2.5 * u, INK);
    } else if (expr === "think") {
      const lift = s > 0 ? -4 * u : 2 * u;
      taper(p, [x - s * 8.5 * u, by + lift], [x + s * 8.5 * u, by], 5 * u, 2.5 * u, INK);
    } else if (expr === "grin" || expr === "laugh") {
      taper(p, [x - s * 8.5 * u, by - 4 * u], [x + s * 8.5 * u, by - 2.5 * u], 5.2 * u, 2.5 * u, INK);
    } else {
      taper(p, [x - s * 8.5 * u, by - 1 * u], [x + s * 8.5 * u, by - 2.5 * u], 5.2 * u, 2.5 * u, INK);
    }
  }

  // Mouth
  const mx = cx + 7 * u * facing, my = cy + 23 * u;
  const openD = (rx: number, ry: number, tongue = false) => {
    p.ell(mx, my - u, rx, ry, MOUTH, 0, 0, 180);
    p.clip([[mx - rx, my - u], [mx + rx, my - u], [mx + rx, my + 2.8 * u], [mx - rx, my + 2.8 * u]],
      () => p.ell(mx, my - u, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 1.5 * u, my + 0.55 * ry, 0.42 * rx, 0.3 * ry, TONGUE, 0);
    p.ell(mx, my - u, rx, ry, null, 3.4 * u, 0, 180);
  };

  if (expr === "confident") {
    p.arc(mx + 1.5 * u, my - 4 * u, 10 * u, 5.5 * u, 12, 152, lw);
  } else if (expr === "grin") {
    openD(13.5 * u, 9.5 * u, false);
  } else if (expr === "laugh") {
    openD(16.5 * u, 12 * u, true);
  } else if (expr === "explain") {
    openD(11 * u, 8.5 * u, true);
  } else if (expr === "shock") {
    p.ell(mx, my + 3 * u, 10 * u, 12.5 * u, MOUTH, 3.6 * u);
    p.ell(mx, my + 9.5 * u, 5.5 * u, 3.8 * u, TONGUE, 0);
  } else if (expr === "think") {
    p.stroke([[mx - 6 * u, my + 2 * u], [mx + 7 * u, my - 1.5 * u]], lw);
  } else if (expr === "curious") {
    p.arc(mx + 2 * u, my + 2 * u, 7.5 * u, 3.5 * u, 200, 335, lw);
  } else {
    // serious
    p.stroke([[mx - 8 * u, my + 1 * u], [mx + 8 * u, my + 1 * u]], lw);
  }
}

/** Draw the hero's detailed signature RED CAP (6-panel stitching, top button, curved two-tone brim, lightning badge & hair tuft!) */
function drawDetailedCap(p: Pen, cx: number, hc: number, a: number, b: number, rot: number, light: number, facing: number, side: boolean) {
  const P = HERO_PALETTE;
  const W = 2 * a, HH = 2 * b, u = W / 100;
  const ow = 9.5;
  const capTilt = rot + (side ? rad(-4) : rad(-2.5));
  const R = (pts: P2[]) => rotPts(pts, capTilt, cx, hc);

  const rimY = hc - 0.34 * b;
  const crownTop = hc - 1.18 * b;
  const hw = a * 1.07;

  // 1. Hair peeking out beneath cap (sideburns + stylish hair tuft peeking from under brim!)
  if (side) {
    // Back hair + sideburn
    const backHair = R([
      [cx - a * 0.96, rimY - 2],
      [cx - a * 1.08, rimY + 28],
      [cx - a * 0.98, hc + b * 0.38],
      [cx - a * 0.68, hc + b * 0.25],
      [cx - a * 0.72, rimY + 6],
    ]);
    p.poly(backHair, P.hair, ow * 0.85);
    // Front tuft poking under brim
    const tuft = R([
      [cx + a * 0.35, rimY + 4],
      [cx + a * 0.86, rimY + 18],
      [cx + a * 0.62, rimY + 34],
      [cx + a * 0.74, rimY + 38],
      [cx + a * 0.35, rimY + 26],
    ]);
    p.poly(tuft, P.hair, ow * 0.8);
  } else {
    // Left & right side hair locks framing temples
    for (const s of [-1, 1]) {
      const lock = R([
        [cx + s * a * 0.86, rimY - 2],
        [cx + s * a * 1.05, rimY + 18],
        [cx + s * a * 0.96, rimY + 48],
        [cx + s * a * 0.82, rimY + 34],
      ]);
      p.poly(lock, P.hair, ow * 0.8);
    }
    // Signature hair tuft sweeping out from under the left-front brim!
    const tuft = R([
      [cx - a * 0.72, rimY + 4],
      [cx - a * 0.26, rimY + 8],
      [cx - a * 0.44, rimY + 36],
      [cx - a * 0.56, rimY + 22],
      [cx - a * 0.78, rimY + 38],
    ]);
    p.poly(tuft, P.hair, ow * 0.78);
  }

  // 2. Soft brim shadow cast across upper forehead
  const shadowBand = R([
    [cx - a * 0.86, rimY + 2],
    [cx + a * 0.88, rimY + 2],
    [cx + a * 0.80, rimY + 24],
    [cx - a * 0.80, rimY + 24],
  ]);
  p.g.save();
  p.path(shadowBand, true);
  p.g.fillStyle = "rgba(42, 20, 36, 0.14)";
  p.g.fill();
  p.g.restore();

  // 3. Structured cap dome (crown)
  const domePts: P2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24; // 0 = left rim, 0.5 = top center, 1 = right rim
    const ang = Math.PI + t * Math.PI;
    const x = cx + Math.cos(ang) * hw;
    const y = rimY + Math.sin(ang) * (rimY - crownTop);
    domePts.push([x, y]);
  }
  // Gently curved lower brow band
  const browCurve = quadCurve([cx + hw, rimY], [cx, rimY + 14], [cx - hw, rimY], 14);
  const dome = R([...domePts, ...browCurve.slice(1)]);
  p.shadedFill(dome, P.cap, P.capShade, light, hw, 0.38, 0.9, 1.25);

  // 4. Panel seam lines + eyelets + soft highlight clipped inside dome
  p.clip(dome, () => {
    // Subtle sunlit sheen on upper-left panel
    const sheen = R([[cx - hw * 0.65, crownTop + 26], [cx - hw * 0.18, crownTop + 14], [cx - hw * 0.28, rimY - 14], [cx - hw * 0.76, rimY - 8]]);
    p.g.save();
    p.path(sheen, true);
    p.g.fillStyle = "rgba(255, 220, 205, 0.17)";
    p.g.fill();
    p.g.restore();

    // 6-panel stitched seam arcs radiating from top button
    const topBtn: P2 = [cx + (side ? -6 : 0), crownTop + 4];
    const seamLeft = R(quadCurve(topBtn, [cx - hw * 0.52, crownTop + 45], [cx - hw * 0.54, rimY + 10], 14));
    const seamRight = R(quadCurve(topBtn, [cx + hw * 0.52, crownTop + 45], [cx + hw * 0.54, rimY + 10], 14));
    p.stroke(seamLeft, 3.6, P.capSeam);
    p.stroke(seamRight, 3.6, P.capSeam);

    // Subtle ventilation eyelets on side panels
    for (const ex of side ? [cx - hw * 0.34, cx + hw * 0.18] : [cx - hw * 0.66, cx + hw * 0.66]) {
      const [px, py] = R([[ex, crownTop + 44]])[0];
      p.ell(px, py, 5.5, 5.5, P.capSeam, 0);
      p.ell(px, py, 2.5, 2.5, P.capUnder, 0);
    }

    // Back plastic snapback strap detail when in side view!
    if (side) {
      const snap = R([
        [cx - hw * 0.96, rimY - 22], [cx - hw * 0.58, rimY - 22],
        [cx - hw * 0.58, rimY + 4], [cx - hw * 0.96, rimY + 4],
      ]);
      p.poly(snap, P.badgeBg, 4);
    }
  });

  // Thick-thin variable ink outline around cap crown
  p.inkRing(dome, ow, thickAngle(light), 0.42);

  // Top squatchee button
  const [tbx, tby] = R([[cx + (side ? -6 : 0), crownTop - 2]])[0];
  p.ell(tbx, tby, 14, 9, P.capBrim, ow * 0.72);

  // 5. Front Lightning Bolt Patch Emblem!
  const bx = cx + (side ? hw * 0.52 : facing * 6 * u);
  const by = rimY - 35;
  if (!side) {
    const [ex, ey] = R([[bx, by]])[0];
    p.ell(ex, ey, 30, 27, P.badgeBg, 6.5);
    // Crisp white inner ring transformed through p.P() so it stays locked under body tilt!
    const [rx, ry] = p.P(ex, ey);
    const totalRot = capTilt + (p.rot ? p.rot[0] : 0);
    p.g.save();
    p.g.beginPath(); p.g.ellipse(rx, ry, 23.5, 20.5, totalRot, 0, Math.PI * 2);
    p.g.strokeStyle = P.badgeRim; p.g.lineWidth = 3.2; p.g.stroke();
    p.g.restore();
    // Bold golden lightning bolt inside badge (crisp even on small phone screens!)
    const bolt = R([
      [bx + 6, by - 20], [bx - 13, by + 2], [bx - 1, by + 2],
      [bx - 8, by + 20], [bx + 14, by - 3], [bx + 2, by - 3],
    ]);
    p.poly(bolt, P.bolt, 3.0);
  } else {
    // Side-foreshortened patch emblem
    const [ex, ey] = R([[bx, by]])[0];
    p.ell(ex, ey, 15, 25, P.badgeBg, 5.5);
    const bolt = R([[bx + 3, by - 14], [bx - 6, by + 2], [bx + 1, by + 2], [bx - 4, by + 14], [bx + 7, by - 2], [bx, by - 2]]);
    p.poly(bolt, P.bolt, 2.5);
  }

  // 6. Curved 3D Front Brim (with dark underbrim + topstitching!)
  if (side) {
    // Classic projecting side visor
    const under = R([
      [cx + hw * 0.65, rimY - 2],
      [cx + hw * 1.56, rimY + 14],
      [cx + hw * 1.48, rimY + 24],
      [cx + hw * 0.55, rimY + 12],
    ]);
    p.poly(under, P.capUnder, ow * 0.85);
    const topVisor = R([
      [cx + hw * 0.45, rimY - 8],
      ...quadCurve([cx + hw * 0.45, rimY - 8], [cx + hw * 1.15, rimY - 6], [cx + hw * 1.58, rimY + 14], 10),
      ...quadCurve([cx + hw * 1.58, rimY + 14], [cx + hw * 1.05, rimY + 6], [cx + hw * 0.42, rimY + 6], 10),
    ]);
    p.poly(topVisor, P.capBrim, ow * 0.85);
    // Stitch line along visor
    p.stroke(R(quadCurve([cx + hw * 0.58, rimY - 1], [cx + hw * 1.1, rimY + 1], [cx + hw * 1.44, rimY + 12], 8)), 2.5, P.capSeam);
  } else {
    // Front curved visor with visible dark underside arch + stitched red top face
    const bw = hw * 1.12;
    const shiftX = facing * 8 * u;
    const underArch = R([
      ...quadCurve([cx - bw + shiftX, rimY + 12], [cx + shiftX, rimY - 10], [cx + bw + shiftX, rimY + 12], 14),
      ...quadCurve([cx + bw + shiftX, rimY + 12], [cx + shiftX, rimY + 4], [cx - bw + shiftX, rimY + 12], 14),
    ]);
    p.poly(underArch, P.capUnder, ow * 0.85);

    const topBrim = R([
      ...quadCurve([cx - hw * 1.02 + shiftX * 0.4, rimY - 3], [cx + shiftX * 0.5, rimY - 18], [cx + hw * 1.02 + shiftX * 0.4, rimY - 3], 14),
      [cx + bw + shiftX, rimY + 12],
      ...quadCurve([cx + bw + shiftX, rimY + 12], [cx + shiftX, rimY - 10], [cx - bw + shiftX, rimY + 12], 14).reverse(),
    ]);
    p.gradFill(topBrim, P.cap, P.capBrim, light, 0.3);
    // Double decorative visor stitch arcs
    p.stroke(R(quadCurve([cx - bw * 0.88 + shiftX, rimY + 6], [cx + shiftX, rimY - 12], [cx + bw * 0.88 + shiftX, rimY + 6], 12)), 2.4, P.capSeam);
    p.poly(topBrim, null, ow * 0.88);
  }
}

/** Main Hero Renderer (600 x 1000 design space, soles at y = 975) */
export function drawHero(p: Pen, opts: HeroOpts = {}) {
  const {
    expr = "confident",
    pose = "idle",
    blink = false,
    facing = 0,
    light = rad(-120),
  } = opts;
  const P = HERO_PALETTE;
  const side = pose === "side";
  const ol = 11.5;
  const thick = thickAngle(light);

  // Subtle body posture tilt per pose
  const tilt =
    pose === "walk_a" ? 0.05 :
    pose === "walk_b" ? -0.04 :
    pose === "side" ? 0.06 :
    pose === "celebrate" ? -0.03 :
    pose === "explain" ? 0.025 : 0;

  // ==================== 1. LEGS, TROUSERS & DETAILED SNEAKERS ====================
  const hipY = 748;
  const soleY = 925; // sneaker outsole bottom lands right at y = 975!

  const drawTrouserLeg = (hip: P2, knee: P2, ankle: P2, w = 24) => {
    // Ink outline + dark denim trouser fill + cuffed ankle hem
    p.line([hip, knee, ankle], P.pants, w, true);
    // Subtle inner shade fold on trouser
    p.stroke([hip, knee, ankle], w * 0.28, P.pantsShade);
    // Rolled denim cuff at ankle
    const dx = ankle[0] - knee[0], dy = ankle[1] - knee[1];
    const ang = Math.atan2(dy, dx) - Math.PI / 2;
    const cuff = rotPts([
      [ankle[0] - 18, ankle[1] - 16], [ankle[0] + 18, ankle[1] - 16],
      [ankle[0] + 18, ankle[1] - 2], [ankle[0] - 18, ankle[1] - 2],
    ], ang * 0.4, ankle[0], ankle[1]);
    p.poly(cuff, P.jacket, 7.5);
    p.stroke(rotPts([[ankle[0] - 14, ankle[1] - 9], [ankle[0] + 14, ankle[1] - 9]], ang * 0.4, ankle[0], ankle[1]), 2.4, P.jacketStitch);
  };

  if (pose === "walk_a") {
    drawTrouserLeg([275, hipY], [238, 836], [202, soleY - 12]);
    drawSneaker(p, 202, soleY - 12, -1, 8.5, 0.14);
    drawTrouserLeg([332, hipY], [362, 836], [392, soleY]);
    drawSneaker(p, 392, soleY, 1, 8.5, -0.06);
  } else if (pose === "walk_b") {
    drawTrouserLeg([275, hipY], [255, 836], [236, soleY]);
    drawSneaker(p, 236, soleY, -1, 8.5, 0.04);
    drawTrouserLeg([332, hipY], [372, 832], [412, soleY - 14]);
    drawSneaker(p, 412, soleY - 14, 1, 8.5, -0.15);
  } else if (pose === "side") {
    // Back leg trailing
    drawTrouserLeg([292, hipY], [250, 838], [210, soleY - 8], 22);
    drawSneaker(p, 210, soleY - 8, 1, 8.5, 0.18);
    // Front leg stepping forward
    drawTrouserLeg([312, hipY], [348, 836], [380, soleY], 24);
    drawSneaker(p, 380, soleY, 1, 8.5, -0.05);
  } else {
    // Classic confident stance
    drawTrouserLeg([272, hipY], [262, 836], [252, soleY]);
    drawSneaker(p, 252, soleY, -1, 8.5, 0);
    drawTrouserLeg([332, hipY], [342, 836], [352, soleY]);
    drawSneaker(p, 352, soleY, 1, 8.5, 0);
  }

  // ==================== 2. TORSO (OPEN NAVY DENIM JACKET OVER OFF-WHITE TEE) ====================
  p.rot = [tilt, 302, 748];

  // Back arm (when side view) drawn behind torso
  if (side) {
    p.line([[315, 558], [368, 622], [412, 668]], P.jacketShade, 20, true);
    p.dot(416, 672, 16, INK);
  }

  // Bean torso contour
  const torsoB = { a: side ? 82 : 98, b: 146, nTop: 2.0, nBot: 2.15, egg: 0.06, asym: 0, rot: 0, noise: 0.006, seed: 42 };
  const torsoPts = blobPts(302, 624, torsoB, 64);

  // Fill base off-white t-shirt
  p.gradFill(torsoPts, P.tee, P.teeShade, light, 0.35);

  // Clip jacket panels, pockets, stitching, belt & collar inside bean torso!
  p.clip(torsoPts, () => {
    // T-shirt crew neckline rib
    if (!side) {
      p.arc(302, 488, 34, 24, 15, 165, 8, P.teeShade);
      p.arc(302, 488, 34, 24, 15, 165, 3.5, INK);
    }

    // Belt + brass buckle at lower waist (above trousers)
    p.poly([[195, 728], [410, 728], [410, 756], [195, 756]], P.belt, 6);
    if (!side) {
      p.poly([[282, 724], [322, 724], [322, 760], [282, 760]], P.buckle, 5.5);
      p.poly([[292, 732], [312, 732], [312, 752], [292, 752]], P.belt, 3.5);
    }

    if (side) {
      // Side view of denim jacket wrapping torso with front opening & pocket
      const jSide: P2[] = [[205, 470], [344, 470], [352, 745], [205, 745]];
      p.gradFill(jSide, P.jacket, P.jacketShade, light, 0.3);
      p.stroke([[344, 470], [352, 745]], 7.5, INK);
      // Gold topstitching seam
      p.stroke([[334, 478], [341, 738]], 3.2, P.jacketStitch);
      // Side chest pocket
      p.poly([[278, 565], [326, 565], [324, 618], [280, 618]], P.jacket, 5.5);
      p.poly([[276, 565], [328, 565], [302, 588]], P.jacketShade, 5);
      p.dot(302, 580, 4.5, P.buckle);
    } else {
      // Left open denim jacket panel
      const jL: P2[] = [[192, 470], [272, 470], [264, 748], [192, 748]];
      p.gradFill(jL, P.jacket, P.jacketShade, light, 0.45);
      p.stroke([[272, 470], [264, 748]], 7.5, INK);
      // Right open denim jacket panel
      const jR: P2[] = [[332, 470], [412, 470], [412, 748], [340, 748]];
      p.gradFill(jR, P.jacket, P.jacketShade, light, 0.15);
      p.stroke([[332, 470], [340, 748]], 7.5, INK);

      // Gold denim topstitching along both open jacket placket edges!
      p.stroke([[261, 485], [253, 738]], 3.2, P.jacketStitch);
      p.stroke([[343, 485], [351, 738]], 3.2, P.jacketStitch);
      // Horizontal denim waist band & stitch
      p.stroke([[195, 722], [264, 722]], 4.5, INK);
      p.stroke([[340, 722], [410, 722]], 4.5, INK);

      // Two detailed chest flap pockets with brass buttons!
      for (const [px0, px1] of [[206, 250], [354, 398]] as const) {
        const pm = (px0 + px1) / 2;
        p.poly([[px0, 566], [px1, 566], [px1 - 2, 616], [px0 + 2, 616]], P.jacket, 5);
        p.poly([[px0 - 2, 566], [px1 + 2, 566], [pm, 588]], P.jacketShade, 5);
        p.dot(pm, 580, 4.8, P.buckle);
      }
      // Brass shank buttons down the left placket
      for (const by of [624, 666, 704]) p.ell(254, by, 5.2, 5.2, P.buckle, 2.5);
    }
  });

  // Crisp variable-width ink outline around bean torso
  p.inkRing(torsoPts, ol, thick, 0.4);

  // Folded denim jacket collar lapels on top of shoulders!
  if (!side) {
    p.poly([[232, 496], [274, 492], [266, 540], [234, 524]], P.jacket, 8);
    p.poly([[372, 496], [330, 492], [338, 540], [370, 524]], P.jacket, 8);
    p.stroke([[242, 514], [262, 526]], 2.6, P.jacketStitch);
    p.stroke([[362, 514], [342, 526]], 2.6, P.jacketStitch);
  } else {
    p.poly([[256, 494], [336, 494], [344, 528], [268, 524]], P.jacket, 8);
  }

  // ==================== 3. EXPRESSIVE ARMS (DENIM SLEEVES + ROLLED CUFFS + WRISTWATCH) ====================
  const drawArm = (sh: P2, el: P2, ha: P2, watch = false) => {
    // Upper sleeve (denim jacket) -> elbow -> forearm stick/rolled sleeve -> ink-dot hand
    p.line([sh, el], P.jacket, 22, true);
    // Forearm (rolled sleeve cuff near elbow + classic cartoon limb)
    const mid: P2 = [el[0] + (ha[0] - el[0]) * 0.42, el[1] + (ha[1] - el[1]) * 0.42];
    p.line([el, mid], P.jacket, 19, true);
    p.stroke([mid, ha], 17, INK);
    // Turned-up light denim cuff ring
    p.dot(mid[0], mid[1], 13, INK);
    p.dot(mid[0], mid[1], 8.5, "#46638c");
    // Subtle gold wristwatch on left wrist!
    if (watch) {
      const wx = mid[0] + (ha[0] - mid[0]) * 0.65, wy = mid[1] + (ha[1] - mid[1]) * 0.65;
      p.dot(wx, wy, 10, INK);
      p.dot(wx, wy, 6.2, P.buckle);
    }
    // Signature crisp ink-dot hand
    p.dot(ha[0], ha[1], 16, INK);
  };

  if (pose === "idle") {
    // Left arm hand on hip (with watch), right arm relaxed casual
    drawArm([212, 548], [150, 624], [198, 684], true);
    drawArm([392, 548], [442, 624], [436, 704], false);
  } else if (pose === "explain") {
    // Presenter gesture: left arm bent open, right arm raised gesturing toward viewer/prop!
    drawArm([212, 548], [148, 626], [116, 594], true);
    drawArm([392, 548], [456, 580], [504, 496], false);
  } else if (pose === "think") {
    // Left arm crossed across waist, right hand rubbing chin!
    drawArm([212, 548], [158, 636], [248, 650], true);
    drawArm([392, 548], [448, 560], [356, 474], false);
  } else if (pose === "celebrate") {
    // Both arms thrown high in excitement!
    drawArm([212, 548], [136, 488], [108, 390], true);
    drawArm([392, 548], [468, 488], [496, 390], false);
  } else if (pose === "walk_a") {
    drawArm([212, 548], [156, 616], [138, 686], true);
    drawArm([392, 548], [440, 608], [472, 658], false);
  } else if (pose === "walk_b") {
    drawArm([212, 548], [164, 608], [130, 658], true);
    drawArm([392, 548], [446, 616], [466, 686], false);
  } else if (pose === "side") {
    drawArm([284, 554], [248, 632], [298, 678], true);
  }

  // ==================== 4. HEAD, FACE & DETAILED RED CAP ====================
  const hx = 302, hy = 358;
  const H = headBlob(107, 120, side ? 1 : facing || 1);
  // Keep hero head proportion super clean & consistent (H/W 0.94, gentle tilt)
  H.a = 120; H.b = 113; H.nTop = 1.78; H.nBot = 2.28; H.egg = -0.11;
  H.asym = side ? 0.08 : 0.055 * (facing || 1);
  H.rot = rad(pose === "think" ? -5 : expr === "curious" ? 4 : -1.5);
  H.noise = 0.005;

  const hp = blobPts(hx, hy, H, 72);
  p.shadedFill(hp, P.skin, P.skinShade, light, H.a, 0.44, 0.98, 1.24);
  p.inkRing(hp, ol * 1.02, thick, 0.45);

  drawHeroFace(p, hx, hy, 2 * H.a, expr, facing, blink, side);
  drawDetailedCap(p, hx, hy, H.a, H.b, H.rot, light, facing, side);

  p.rot = null;
}
