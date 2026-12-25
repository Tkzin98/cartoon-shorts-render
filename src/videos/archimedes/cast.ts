// Original 2D bean-head plum-ink cast for "A Coroa de Arquimedes":
// Archimedes (toga think/proud, bath splash/idea, towel sprint), King Hiero II (suspicious/stern/amazed),
// Sneaky Goldsmith (nervous/panic/jailed), shocked Greek townsfolk, and comic FX cards.
import * as THREE from "three";
import { Pen, INK, SKIN, shade, mix } from "../bridge/toon";
import { NOINK } from "../bridge/ink";
import { cardShade } from "../bridge/cardshade";

const makeTex = (w: number, h: number, scale: number, draw: (p: Pen) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  draw(new Pen(g));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

const drawBeanHead = (p: Pen, hx: number, hy: number, skin: string, rx = 118, ry = 112, ol = 13) => {
  const g = p.g;
  p.ell(hx, hy, rx, ry, skin, ol);
  g.save();
  g.beginPath();
  g.ellipse(hx, hy, rx - 5, ry - 5, 0, 0, Math.PI * 2);
  g.clip();
  p.ell(hx + 64, hy + 16, rx * 0.8, ry * 0.95, mix(skin, "#d4aa90", 0.55), 0);
  g.restore();
  p.ell(hx, hy, rx, ry, null, ol);
};

// ---------------- ARCHIMEDES ----------------
export type ArchPose = "think" | "bath_sit" | "bath_idea" | "run_a" | "run_b" | "explain" | "proud";

function drawArchimedes(p: Pen, pose: ArchPose) {
  const g = p.g;
  const ol = 13;
  const toga = "#f4efe2";
  const togaSh = "#d7d0c0";
  const sash = "#3c6ea8";
  const hair = "#d6d4d8";
  const hairSh = "#b2b0b8";
  const skin = "#fae0c4";

  const isBath = pose === "bath_sit" || pose === "bath_idea";
  const isRun = pose === "run_a" || pose === "run_b";

  // Legs (hidden in bath; sprinting in run; standing otherwise)
  if (!isBath) {
    if (isRun) {
      const a = pose === "run_a";
      p.stroke([[282, 765], [a ? 210 : 340, 860], [a ? 145 : 415, 940]], 20, INK);
      p.stroke([[325, 765], [a ? 395 : 255, 855], [a ? 465 : 175, 935]], 20, INK);
      // Little sandals
      p.ell(a ? 145 : 415, 946, 26, 14, "#8a5a34", 8);
      p.ell(a ? 465 : 175, 942, 26, 14, "#8a5a34", 8);
    } else {
      p.stroke([[275, 770], [268, 955]], 20, INK);
      p.stroke([[335, 770], [342, 955]], 20, INK);
      p.ell(258, 960, 28, 14, "#8a5a34", 9);
      p.ell(352, 960, 28, 14, "#8a5a34", 9);
    }
  }

  const tilt = isRun ? (pose === "run_a" ? 0.1 : -0.06) : pose === "bath_idea" ? -0.05 : 0;
  p.rot = [tilt, 305, 760];

  // Torso (bare shoulders in bath, wrapped bath towel when running, Greek toga with blue sash otherwise)
  if (isBath) {
    p.ell(305, 655, 92, 130, skin, ol);
  } else if (isRun) {
    // Bare chest top + white bath towel wrapped cleanly around waist/torso!
    p.ell(305, 635, 92, 148, skin, ol);
    p.poly([[212, 625], [398, 625], [406, 795], [204, 795]], "#faf8f2", ol);
    p.stroke([[212, 660], [398, 660]], 7, "#6495c9");
    p.stroke([[208, 760], [402, 760]], 7, "#6495c9");
  } else {
    p.ell(305, 645, 96, 152, toga, ol);
    g.save();
    g.beginPath(); g.ellipse(305, 645, 90, 146, 0, 0, Math.PI * 2); g.clip();
    p.ell(362, 660, 74, 150, togaSh, 0);
    // Blue Greek sash across shoulder
    p.poly([[230, 500], [278, 500], [390, 760], [340, 785]], sash, 8);
    g.restore();
    p.ell(305, 645, 96, 152, null, ol);
  }

  // Arms
  if (pose === "think") {
    p.stroke([[220, 575], [168, 660], [210, 715]], 18, INK);
    p.ell(210, 715, 14, 14, INK, 0);
    // Right hand rubbing beard/chin!
    p.stroke([[388, 575], [435, 535], [350, 480]], 18, INK);
    p.ell(350, 480, 14, 14, INK, 0);
  } else if (pose === "bath_sit") {
    p.stroke([[225, 580], [165, 630], [185, 690]], 18, INK);
    p.stroke([[385, 580], [445, 630], [425, 690]], 18, INK);
  } else if (pose === "bath_idea" || isRun) {
    // Both arms flung high in excitement!
    p.stroke([[220, 580], [140, 505], [115, 405]], 18, INK);
    p.stroke([[390, 580], [470, 505], [495, 405]], 18, INK);
    p.ell(115, 405, 15, 15, INK, 0);
    p.ell(495, 405, 15, 15, INK, 0);
  } else if (pose === "explain") {
    // Pointing toward the water basins
    p.stroke([[220, 575], [150, 625], [110, 600]], 18, INK);
    p.ell(110, 600, 14, 14, INK, 0);
    p.stroke([[390, 575], [470, 555], [515, 515]], 18, INK);
    p.ell(515, 515, 14, 14, INK, 0);
  } else {
    // Proud! Hands on hips / holding scroll
    p.stroke([[220, 575], [162, 645], [218, 700]], 18, INK);
    p.ell(218, 700, 14, 14, INK, 0);
    p.stroke([[388, 575], [452, 540], [488, 465]], 18, INK);
    p.ell(488, 465, 15, 15, INK, 0);
  }

  // Head + wild Greek curls + fluffy white beard
  const hx = 305, hy = 385;
  // Wild tufts on left & right of bald crown
  for (const [cx, cy, r] of [[192, 355, 36], [185, 405, 32], [418, 355, 36], [425, 405, 32]] as const) {
    p.ell(cx, cy, r, r * 0.9, hairSh, ol);
  }
  drawBeanHead(p, hx, hy, skin, 118, 112, ol);
  // Fluffy beard at chin
  p.ell(hx, hy + 96, 86, 56, hair, ol);
  p.ell(hx - 48, hy + 72, 42, 34, hair, ol);
  p.ell(hx + 48, hy + 72, 42, 34, hair, ol);
  // Front wild hair tufts
  p.ell(hx - 104, hy - 22, 30, 36, hair, ol);
  p.ell(hx + 104, hy - 22, 30, 36, hair, ol);

  // Face expressions
  const ex = 42, ey = hy - 4;
  if (pose === "think") {
    // Squinting thoughtful eyes + one raised eyebrow
    p.ell(hx - ex, ey, 11, 13, INK, 0);
    p.ell(hx + ex, ey, 11, 13, INK, 0);
    p.stroke([[hx - ex - 20, ey - 26], [hx - ex + 18, ey - 18]], 9, INK);
    p.stroke([[hx + ex - 18, ey - 34], [hx + ex + 20, ey - 28]], 9, INK);
    p.stroke([[hx - 16, ey + 52], [hx + 18, ey + 48]], 8, INK);
  } else if (pose === "bath_sit") {
    // Relaxed calm eyes
    p.stroke([[hx - ex - 16, ey], [hx - ex, ey + 8], [hx - ex + 16, ey]], 9, INK);
    p.stroke([[hx + ex - 16, ey], [hx + ex, ey + 8], [hx + ex + 16, ey]], 9, INK);
    p.stroke([[hx - 14, ey + 52], [hx, ey + 57], [hx + 14, ey + 52]], 8, INK);
  } else if (pose === "bath_idea" || isRun) {
    // Huge excited eyes + open EUREKA shout mouth!
    p.ell(hx - ex, ey - 4, 22, 24, "#ffffff", 9);
    p.ell(hx + ex, ey - 4, 22, 24, "#ffffff", 9);
    p.ell(hx - ex + 4, ey - 4, 8, 8, INK, 0);
    p.ell(hx + ex - 4, ey - 4, 8, 8, INK, 0);
    p.stroke([[hx - ex - 22, ey - 38], [hx - ex + 18, ey - 46]], 9, INK);
    p.stroke([[hx + ex - 18, ey - 46], [hx + ex + 22, ey - 38]], 9, INK);
    p.ell(hx, ey + 54, 26, 28, "#5a1e28", 9);
    p.ell(hx, ey + 66, 15, 10, "#e86e78", 0);
  } else {
    // Proud / explain happy eyes + grin
    p.stroke([[hx - ex - 18, ey + 2], [hx - ex, ey - 14], [hx - ex + 18, ey + 2]], 10, INK);
    p.stroke([[hx + ex - 18, ey + 2], [hx + ex, ey - 14], [hx + ex + 18, ey + 2]], 10, INK);
    p.poly([[hx - 34, ey + 40], [hx + 34, ey + 40], [hx + 22, ey + 66], [hx, ey + 72], [hx - 22, ey + 66]], "#5a1e28", 9);
    p.poly([[hx - 26, ey + 42], [hx + 26, ey + 42], [hx + 22, ey + 52], [hx - 22, ey + 52]], "#ffffff", 0);
  }

  p.rot = null;
}

// ---------------- KING HIERO II ----------------
export type KingPose = "suspicious" | "stern" | "amazed";

function drawKing(p: Pen, pose: KingPose) {
  const g = p.g;
  const ol = 13;
  const robe = "#732c7b";
  const robeSh = shade(robe, 0.7);
  const trim = "#e6bf4e";
  const skin = "#f5caa0";
  const beard = "#523a2c";

  // Legs
  p.stroke([[275, 770], [270, 955]], 22, INK);
  p.stroke([[335, 770], [340, 955]], 22, INK);
  p.ell(260, 960, 30, 15, "#5c252c", 9);
  p.ell(350, 960, 30, 15, "#5c252c", 9);

  // Stout royal purple robe with gold trim
  p.ell(305, 650, 112, 154, robe, ol);
  g.save();
  g.beginPath(); g.ellipse(305, 650, 106, 148, 0, 0, Math.PI * 2); g.clip();
  p.ell(370, 665, 82, 152, robeSh, 0);
  p.poly([[285, 495], [325, 495], [325, 810], [285, 810]], trim, 7);
  g.restore();
  p.ell(305, 650, 112, 154, null, ol);

  // Arms
  if (pose === "suspicious") {
    // Left arm on hip, right arm holding up toward crown
    p.stroke([[205, 585], [150, 655], [205, 710]], 19, INK);
    p.stroke([[405, 585], [472, 550], [492, 480]], 19, INK);
    p.ell(205, 710, 14, 14, INK, 0); p.ell(492, 480, 15, 15, INK, 0);
  } else if (pose === "stern") {
    // Pointing sternly left toward Archimedes
    p.stroke([[205, 585], [130, 560], [82, 530]], 19, INK);
    p.stroke([[405, 585], [462, 650], [405, 705]], 19, INK);
    p.ell(82, 530, 15, 15, INK, 0); p.ell(405, 705, 14, 14, INK, 0);
  } else {
    // Arms up in amazement!
    p.stroke([[205, 585], [135, 520], [118, 440]], 19, INK);
    p.stroke([[405, 585], [475, 520], [492, 440]], 19, INK);
    p.ell(118, 440, 15, 15, INK, 0); p.ell(492, 440, 15, 15, INK, 0);
  }

  const hx = 305, hy = 385;
  drawBeanHead(p, hx, hy, skin, 122, 114, ol);
  // Royal dark beard
  p.ell(hx, hy + 88, 76, 46, beard, ol);
  // Royal headband / laurel fillet
  p.poly([[204, 302], [406, 302], [398, 330], [212, 330]], trim, 9);

  const ex = 44, ey = hy - 4;
  if (pose === "suspicious" || pose === "stern") {
    // Narrowed suspicious eyes + furrowed V-brows
    p.ell(hx - ex, ey + 4, 11, 10, INK, 0);
    p.ell(hx + ex, ey + 4, 11, 10, INK, 0);
    p.stroke([[hx - ex - 22, ey - 20], [hx - ex + 20, ey - 6]], 11, INK);
    p.stroke([[hx + ex - 20, ey - 6], [hx + ex + 22, ey - 20]], 11, INK);
    p.stroke([[hx - 24, ey + 48], [hx, ey + 42], [hx + 24, ey + 48]], 9, INK);
  } else {
    // Amazed wide eyes + open O-mouth
    p.ell(hx - ex, ey - 4, 22, 24, "#ffffff", 9);
    p.ell(hx + ex, ey - 4, 22, 24, "#ffffff", 9);
    p.ell(hx - ex, ey - 4, 8, 8, INK, 0);
    p.ell(hx + ex, ey - 4, 8, 8, INK, 0);
    p.stroke([[hx - ex - 20, ey - 38], [hx - ex + 18, ey - 44]], 9, INK);
    p.stroke([[hx + ex - 18, ey - 44], [hx + ex + 20, ey - 38]], 9, INK);
    p.ell(hx, ey + 50, 22, 24, "#5a1e28", 9);
  }
}

// ---------------- SNEAKY GOLDSMITH ----------------
export type SmithPose = "nervous" | "panic" | "jailed";

function drawSmith(p: Pen, pose: SmithPose) {
  const ol = 13;
  const tunic = "#9c5e3a";
  const apron = "#423a38";
  const skin = "#f2cfa8";

  p.stroke([[278, 770], [274, 955]], 19, INK);
  p.stroke([[332, 770], [336, 955]], 19, INK);
  p.ell(266, 960, 26, 13, "#3b2c26", 8);
  p.ell(344, 960, 26, 13, "#3b2c26", 8);

  p.ell(305, 650, 88, 146, tunic, ol);
  p.poly([[245, 595], [365, 595], [375, 785], [235, 785]], apron, 9);

  if (pose === "panic") {
    p.stroke([[225, 580], [155, 500], [190, 415]], 18, INK);
    p.stroke([[385, 580], [455, 500], [420, 415]], 18, INK);
    p.ell(190, 415, 14, 14, INK, 0); p.ell(420, 415, 14, 14, INK, 0);
  } else {
    p.stroke([[225, 580], [190, 660], [258, 695]], 18, INK);
    p.stroke([[385, 580], [420, 660], [352, 695]], 18, INK);
    p.ell(258, 695, 14, 14, INK, 0); p.ell(352, 695, 14, 14, INK, 0);
  }

  const hx = 305, hy = 385;
  drawBeanHead(p, hx, hy, skin, 114, 108, ol);
  // Dark hair cap + sneaky thin moustache
  p.ell(hx, hy - 84, 96, 44, "#382c2a", ol);
  p.stroke([[hx - 32, hy + 36], [hx, hy + 28], [hx + 32, hy + 36]], 9, "#382c2a");

  const ex = 40, ey = hy - 4;
  if (pose === "nervous") {
    // Side-glancing nervous eyes + sweat drop!
    p.ell(hx - ex, ey, 17, 19, "#ffffff", 8);
    p.ell(hx + ex, ey, 17, 19, "#ffffff", 8);
    p.ell(hx - ex - 7, ey, 7, 7, INK, 0);
    p.ell(hx + ex - 7, ey, 7, 7, INK, 0);
    p.stroke([[hx - 24, ey + 54], [hx - 8, ey + 48], [hx + 8, ey + 54], [hx + 24, ey + 48]], 8, INK);
    // Blue sweat drop
    p.poly([[418, 315], [435, 352], [418, 366], [401, 352]], "#70c8ff", 7);
  } else if (pose === "panic") {
    // Huge panicked eyes + screaming mouth + 2 sweat drops
    p.ell(hx - ex, ey - 4, 24, 26, "#ffffff", 9);
    p.ell(hx + ex, ey - 4, 24, 26, "#ffffff", 9);
    p.ell(hx - ex, ey - 4, 6, 6, INK, 0);
    p.ell(hx + ex, ey - 4, 6, 6, INK, 0);
    p.ell(hx, ey + 56, 24, 30, "#5a1e28", 9);
    p.poly([[422, 305], [442, 348], [422, 364], [402, 348]], "#70c8ff", 7);
    p.poly([[184, 325], [200, 360], [184, 372], [168, 360]], "#70c8ff", 7);
  } else {
    // Jailed sheepish sad frown
    p.ell(hx - ex, ey + 4, 10, 11, INK, 0);
    p.ell(hx + ex, ey + 4, 10, 11, INK, 0);
    p.stroke([[hx - ex - 18, ey - 10], [hx - ex + 18, ey - 24]], 8, INK);
    p.stroke([[hx + ex - 18, ey - 24], [hx + ex + 18, ey - 10]], 8, INK);
    p.stroke([[hx - 22, ey + 60], [hx, ey + 48], [hx + 22, ey + 60]], 8, INK);
  }
}

// ---------------- SHOCKED GREEK TOWNSFOLK ----------------
function drawTownsfolk(p: Pen, tunic: string, hair: string) {
  const ol = 13;
  p.stroke([[278, 770], [274, 955]], 18, INK);
  p.stroke([[332, 770], [336, 955]], 18, INK);
  p.ell(305, 650, 88, 146, tunic, ol);
  p.stroke([[225, 580], [165, 535], [148, 470]], 17, INK);
  p.stroke([[385, 580], [445, 535], [462, 470]], 17, INK);
  p.ell(148, 470, 13, 13, INK, 0); p.ell(462, 470, 13, 13, INK, 0);
  drawBeanHead(p, 305, 385, SKIN, 112, 106, ol);
  p.ell(305, 300, 94, 42, hair, ol);
  // Shocked eyes + O-mouth watching Archimedes sprint by!
  p.ell(265, 380, 20, 22, "#ffffff", 8);
  p.ell(345, 380, 20, 22, "#ffffff", 8);
  p.ell(265, 380, 7, 7, INK, 0);
  p.ell(345, 380, 7, 7, INK, 0);
  p.ell(305, 434, 18, 22, "#5a1e28", 8);
}

// ---------------- COMIC FX TEXTURES ----------------
const makeSplashTex = () => makeTex(512, 512, 1, (p) => {
  const drops: [number, number, number, number][] = [
    [256, 250, 76, 60], [140, 195, 52, 40], [372, 195, 52, 40],
    [100, 115, 30, 26], [412, 115, 30, 26], [200, 115, 34, 28], [312, 115, 34, 28],
    [256, 75, 24, 24], [155, 290, 48, 36], [357, 290, 48, 36],
  ];
  for (const [x, y, rx, ry] of drops) p.ell(x, y, rx, ry, "#7ae2f2", 12);
  for (const [x, y, rx, ry] of [[240, 232, 34, 22], [140, 185, 22, 14], [368, 185, 22, 14]] as const)
    p.ell(x, y, rx, ry, "#ffffff", 0);
});

const makeQuestionTex = () => makeTex(256, 256, 1, (p) => {
  p.ell(128, 128, 92, 92, "#fff8dc", 12);
  const g = p.g;
  g.fillStyle = INK;
  g.font = "900 132px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("?", 128, 134);
});

const makeBurstTex = () => makeTex(512, 512, 1, (p) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 === 0 ? 215 : 112;
    pts.push([256 + Math.cos(a) * r, 256 + Math.sin(a) * r]);
  }
  p.poly(pts, "#ffe45e", 14);
});

export class ArchCast {
  archMesh: THREE.Mesh; archMat: THREE.MeshLambertMaterial; archTex: Record<ArchPose, THREE.CanvasTexture>;
  kingMesh: THREE.Mesh; kingMat: THREE.MeshLambertMaterial; kingTex: Record<KingPose, THREE.CanvasTexture>;
  smithMesh: THREE.Mesh; smithMat: THREE.MeshLambertMaterial; smithTex: Record<SmithPose, THREE.CanvasTexture>;
  crowd: THREE.Mesh[] = [];
  splashFx: THREE.Mesh;
  burstFx: THREE.Mesh;
  qMarks: THREE.Mesh[] = [];

  constructor(parent: THREE.Object3D) {
    const SU = 0.00215;
    const geo = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
    geo.translate(0, (960 - 500) * SU, 0);

    this.archTex = {
      think: makeTex(600, 1000, 1, (p) => drawArchimedes(p, "think")),
      bath_sit: makeTex(600, 1000, 1, (p) => drawArchimedes(p, "bath_sit")),
      bath_idea: makeTex(600, 1000, 1, (p) => drawArchimedes(p, "bath_idea")),
      run_a: makeTex(600, 1000, 1, (p) => drawArchimedes(p, "run_a")),
      run_b: makeTex(600, 1000, 1, (p) => drawArchimedes(p, "run_b")),
      explain: makeTex(600, 1000, 1, (p) => drawArchimedes(p, "explain")),
      proud: makeTex(600, 1000, 1, (p) => drawArchimedes(p, "proud")),
    };
    this.kingTex = {
      suspicious: makeTex(600, 1000, 1, (p) => drawKing(p, "suspicious")),
      stern: makeTex(600, 1000, 1, (p) => drawKing(p, "stern")),
      amazed: makeTex(600, 1000, 1, (p) => drawKing(p, "amazed")),
    };
    this.smithTex = {
      nervous: makeTex(600, 1000, 1, (p) => drawSmith(p, "nervous")),
      panic: makeTex(600, 1000, 1, (p) => drawSmith(p, "panic")),
      jailed: makeTex(600, 1000, 1, (p) => drawSmith(p, "jailed")),
    };

    const makeActor = (tex: THREE.CanvasTexture) => {
      const mat = cardShade(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
      const m = new THREE.Mesh(geo, mat);
      m.receiveShadow = true; m.layers.set(NOINK); m.renderOrder = 1;
      parent.add(m);
      return { m, mat };
    };

    const a = makeActor(this.archTex.think); this.archMesh = a.m; this.archMat = a.mat;
    const k = makeActor(this.kingTex.suspicious); this.kingMesh = k.m; this.kingMat = k.mat;
    const s = makeActor(this.smithTex.nervous); this.smithMesh = s.m; this.smithMat = s.mat;

    // 4 shocked Greek townsfolk lining the Eureka street!
    const outfits: [string, string, number, number][] = [
      ["#467ab8", "#4a3324", -47.3, 1.5],
      ["#c96842", "#6e4c30", -42.7, -2.5],
      ["#5c8f4c", "#3a2d28", -47.4, -7.5],
      ["#9e527e", "#593e2e", -42.6, -11.5],
    ];
    for (const [col, hr, cx, cz] of outfits) {
      const c = makeActor(makeTex(600, 1000, 1, (p) => drawTownsfolk(p, col, hr)));
      c.m.position.set(cx, 0, cz);
      this.crowd.push(c.m);
    }

    // FX cards
    this.splashFx = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.4),
      new THREE.MeshBasicMaterial({ map: makeSplashTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    this.splashFx.layers.set(NOINK); this.splashFx.renderOrder = 3; this.splashFx.visible = false;
    parent.add(this.splashFx);

    this.burstFx = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.2),
      new THREE.MeshBasicMaterial({ map: makeBurstTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    this.burstFx.layers.set(NOINK); this.burstFx.renderOrder = 3; this.burstFx.visible = false;
    parent.add(this.burstFx);

    const qTex = makeQuestionTex();
    for (let i = 0; i < 2; i++) {
      const q = new THREE.Mesh(
        new THREE.PlaneGeometry(0.36, 0.36),
        new THREE.MeshBasicMaterial({ map: qTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
      );
      q.layers.set(NOINK); q.renderOrder = 3; q.visible = false;
      parent.add(q);
      this.qMarks.push(q);
    }
  }
}
