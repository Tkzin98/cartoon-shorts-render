// Original 2D cartoon characters & comic FX cards for "Newton's Apple",
// drawn with the cartoon-3d-short Pen API (bean heads, plum ink #241726, 600x1000 design canvas).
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

export type NewtonPose = "read" | "read_blink" | "bonk" | "eureka";

/** Draw Young Isaac Newton (1666) seated against the apple tree in bean-head plum-ink style */
function drawNewton(p: Pen, pose: NewtonPose) {
  const g = p.g;
  const coat = "#2e4166";
  const coatSh = shade(coat, 0.72);
  const pants = "#3c3430";
  const hair = "#b99c7c";
  const hairSh = "#8f7558";
  const skin = SKIN;
  const ol = 13;

  // Seated legs stretched forward-left/right on the grass (soles near y=960)
  // Back/left leg
  p.stroke([[280, 770], [210, 865], [150, 935]], 26, INK);
  p.stroke([[280, 770], [210, 865], [150, 935]], 10, pants);
  // Front/right leg
  p.stroke([[335, 775], [405, 865], [470, 935]], 26, INK);
  p.stroke([[335, 775], [405, 865], [470, 935]], 10, pants);
  // Buckled shoes
  p.ell(138, 938, 36, 22, "#2a1e24", ol);
  p.ell(482, 938, 36, 22, "#2a1e24", ol);
  p.poly([[134, 926], [150, 926], [150, 940], [134, 940]], "#e6c35a", 4);
  p.poly([[470, 926], [486, 926], [486, 940], [470, 940]], "#e6c35a", 4);

  // Coat tails & seated bean torso
  const tilt = pose === "bonk" ? -0.14 : pose === "eureka" ? 0.08 : 0.03;
  p.rot = [tilt, 305, 770];

  // Back hair curls behind shoulders
  for (const [hx, hy, rx, ry] of [
    [205, 420, 44, 58], [190, 490, 42, 54], [202, 548, 36, 42],
    [405, 420, 44, 58], [420, 490, 42, 54], [408, 548, 36, 42],
  ] as const) {
    p.ell(hx, hy, rx, ry, hairSh, ol);
  }

  // Bean torso (dark 17th-century coat)
  p.ell(305, 650, 96, 152, coat, ol);
  // Subtle right-side shadow crescent on coat
  g.save();
  g.beginPath();
  g.ellipse(305, 650, 90, 146, 0, 0, Math.PI * 2);
  g.clip();
  p.ell(362, 665, 72, 150, coatSh, 0);
  g.restore();
  // Re-stroke torso outline cleanly
  p.ell(305, 650, 96, 152, null, ol);

  // White cravat / ruffled collar
  p.poly([[272, 515], [338, 515], [326, 588], [305, 608], [284, 588]], "#f5f1e6", 9);
  p.stroke([[305, 520], [305, 598]], 5, "#cfc8b8");

  // Brass waistcoat buttons
  for (const by of [625, 665, 705, 745]) {
    p.ell(305, by, 8, 8, "#e6c35a", 4);
  }

  // Arms depending on pose
  if (pose === "read" || pose === "read_blink") {
    // Both arms curved forward holding open book
    p.stroke([[225, 580], [185, 670], [238, 700]], 18, INK);
    p.stroke([[385, 580], [425, 670], [372, 700]], 18, INK);
    // Open leather book in lap
    p.poly([[215, 660], [305, 682], [305, 756], [210, 734]], "#f7f2e4", 9);
    p.poly([[395, 660], [305, 682], [305, 756], [400, 734]], "#ede6d5", 9);
    // Book spine & text lines
    p.stroke([[305, 682], [305, 756]], 8, "#6e3b28");
    for (const ly of [692, 708, 724]) {
      p.stroke([[228, ly - 8], [288, ly + 4]], 4, "#8a7d6c");
      p.stroke([[322, ly + 4], [382, ly - 8]], 4, "#8a7d6c");
    }
    p.ell(236, 700, 14, 14, INK, 0);
    p.ell(374, 700, 14, 14, INK, 0);
  } else if (pose === "bonk") {
    // Arms flung wide in shock!
    p.stroke([[220, 585], [140, 540], [95, 470]], 18, INK);
    p.stroke([[390, 585], [470, 540], [515, 470]], 18, INK);
    p.ell(95, 470, 15, 15, INK, 0);
    p.ell(515, 470, 15, 15, INK, 0);
  } else {
    // Eureka! Left arm on hip, right arm raised proudly holding the apple
    p.stroke([[222, 585], [170, 650], [218, 705]], 18, INK);
    p.ell(218, 705, 14, 14, INK, 0);
    p.stroke([[388, 585], [468, 545], [505, 455]], 18, INK);
    p.ell(505, 455, 15, 15, INK, 0);
  }

  // ---- Bean Head (h/w ~0.94, plum ink, no blush) ----
  const hx = 305, hy = 385;
  const headY = pose === "bonk" ? hy + 16 : hy;
  // Slightly squashed bean on bonk!
  const rx = pose === "bonk" ? 128 : 120;
  const ry = pose === "bonk" ? 104 : 114;
  p.ell(hx, headY, rx, ry, skin, ol);
  // Subtle shadow crescent on head
  g.save();
  g.beginPath();
  g.ellipse(hx, headY, rx - 5, ry - 5, 0, 0, Math.PI * 2);
  g.clip();
  p.ell(hx + 66, headY + 18, rx * 0.8, ry * 0.95, mix(skin, "#d9b39a", 0.55), 0);
  g.restore();
  p.ell(hx, headY, rx, ry, null, ol);

  // 17th-century parted wavy hair on top/sides of head
  p.ell(hx - 62, headY - 76, 62, 42, hair, ol);
  p.ell(hx + 62, headY - 76, 62, 42, hair, ol);
  p.ell(hx - 102, headY - 12, 34, 62, hair, ol);
  p.ell(hx + 102, headY - 12, 34, 62, hair, ol);

  // ---- Face Expressions ----
  const ex = 44; // eyes ~0.36 head radius apart
  const ey = headY + (pose === "read" || pose === "read_blink" ? 12 : 0);

  if (pose === "read") {
    // Focused lowered eyelids looking down at book
    p.stroke([[hx - ex - 18, ey - 22], [hx - ex + 16, ey - 16]], 9, INK);
    p.stroke([[hx + ex - 16, ey - 16], [hx + ex + 18, ey - 22]], 9, INK);
    p.ell(hx - ex, ey + 2, 11, 13, INK, 0);
    p.ell(hx + ex, ey + 2, 11, 13, INK, 0);
    // Calm slight smile
    p.stroke([[hx - 18, ey + 44], [hx, ey + 49], [hx + 18, ey + 44]], 8, INK);
  } else if (pose === "read_blink") {
    p.stroke([[hx - ex - 16, ey + 2], [hx - ex + 16, ey + 2]], 9, INK);
    p.stroke([[hx + ex - 16, ey + 2], [hx + ex + 16, ey + 2]], 9, INK);
    p.stroke([[hx - 18, ey + 44], [hx, ey + 49], [hx + 18, ey + 44]], 8, INK);
  } else if (pose === "bonk") {
    // Wide shocked cartoon eyes + tiny pupils + comic bump on head + O-mouth!
    p.ell(hx - ex, ey - 4, 24, 26, "#ffffff", 9);
    p.ell(hx + ex, ey - 4, 24, 26, "#ffffff", 9);
    p.ell(hx - ex + 5, ey - 4, 7, 7, INK, 0);
    p.ell(hx + ex - 5, ey - 4, 7, 7, INK, 0);
    // Raised eyebrows
    p.stroke([[hx - ex - 22, ey - 40], [hx - ex + 18, ey - 48]], 9, INK);
    p.stroke([[hx + ex - 18, ey - 48], [hx + ex + 22, ey - 40]], 9, INK);
    // Open shocked mouth
    p.ell(hx, ey + 48, 22, 26, "#5a1e28", 9);
    p.ell(hx, ey + 58, 13, 9, "#e86e78", 0);
  } else {
    // Eureka! Happy curved eyes + big triumphant grin!
    p.stroke([[hx - ex - 18, ey + 2], [hx - ex, ey - 14], [hx - ex + 18, ey + 2]], 10, INK);
    p.stroke([[hx + ex - 18, ey + 2], [hx + ex, ey - 14], [hx + ex + 18, ey + 2]], 10, INK);
    p.stroke([[hx - ex - 18, ey - 32], [hx - ex + 16, ey - 36]], 8, INK);
    p.stroke([[hx + ex - 16, ey - 36], [hx + ex + 18, ey - 32]], 8, INK);
    // Big D-grin
    p.poly([[hx - 36, ey + 34], [hx + 36, ey + 34], [hx + 24, ey + 64], [hx, ey + 72], [hx - 24, ey + 64]], "#5a1e28", 9);
    p.poly([[hx - 28, ey + 36], [hx + 28, ey + 36], [hx + 24, ey + 48], [hx - 24, ey + 48]], "#ffffff", 0);
  }

  p.rot = null;
}

/** Cute background sheep in bean-head plum-ink style */
function drawSheep(p: Pen) {
  const ol = 12;
  // Stick legs
  for (const lx of [220, 265, 345, 385]) p.stroke([[lx, 760], [lx, 955]], 16, INK);
  // Fluffy wool puffs
  for (const [x, y, r] of [[240, 680, 74], [315, 645, 86], [385, 690, 72], [310, 725, 82]] as const)
    p.ell(x, y, r, r * 0.85, "#f6f2e8", ol);
  // Dark bean head & floppy ears
  p.ell(168, 635, 36, 18, "#352c36", ol);
  p.ell(242, 635, 36, 18, "#352c36", ol);
  p.ell(205, 665, 58, 52, "#3a313c", ol);
  // Cute white eyes
  p.ell(185, 658, 10, 11, "#ffffff", 0);
  p.ell(220, 658, 10, 11, "#ffffff", 0);
  p.ell(184, 659, 5, 5, INK, 0);
  p.ell(219, 659, 5, 5, INK, 0);
}

/** Comic starburst + dizzy stars FX texture */
export function makeBonkFxTex() {
  return makeTex(512, 512, 1, (p) => {
    const cx = 256, cy = 256;
    const pts: [number, number][] = [];
    const n = 12;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 210 : 105;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    p.poly(pts, "#ffe45e", 14);
    const pts2: [number, number][] = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 + 0.14;
      const r = i % 2 === 0 ? 125 : 58;
      pts2.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    p.poly(pts2, "#ffffff", 8);
  });
}

/** Comic snap lines FX texture */
export function makeSnapFxTex() {
  return makeTex(256, 256, 1, (p) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.25;
      p.stroke(
        [[128 + Math.cos(a) * 42, 128 + Math.sin(a) * 42], [128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108]],
        14,
        "#fff6c2"
      );
      p.stroke(
        [[128 + Math.cos(a) * 46, 128 + Math.sin(a) * 46], [128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104]],
        6,
        INK
      );
    }
  });
}

export class NewtonCast {
  newtonMesh: THREE.Mesh;
  newtonMat: THREE.MeshLambertMaterial;
  textures: Record<NewtonPose, THREE.CanvasTexture>;
  sheep: THREE.Mesh[] = [];
  bonkFx: THREE.Mesh;
  snapFx: THREE.Mesh;
  stars: THREE.Mesh[] = [];

  constructor(parent: THREE.Object3D) {
    this.textures = {
      read: makeTex(600, 1000, 1, (p) => drawNewton(p, "read")),
      read_blink: makeTex(600, 1000, 1, (p) => drawNewton(p, "read_blink")),
      bonk: makeTex(600, 1000, 1, (p) => drawNewton(p, "bonk")),
      eureka: makeTex(600, 1000, 1, (p) => drawNewton(p, "eureka")),
    };

    const SU = 0.00215;
    const geo = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
    geo.translate(0, (960 - 500) * SU, 0);
    this.newtonMat = cardShade(new THREE.MeshLambertMaterial({ map: this.textures.read, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.newtonMesh = new THREE.Mesh(geo, this.newtonMat);
    this.newtonMesh.receiveShadow = true;
    this.newtonMesh.layers.set(NOINK);
    this.newtonMesh.renderOrder = 1;
    parent.add(this.newtonMesh);

    // 2 cute background sheep grazing in the meadow
    const sheepTex = makeTex(600, 1000, 1, drawSheep);
    const sheepGeo = new THREE.PlaneGeometry(600 * SU * 0.9, 1000 * SU * 0.9);
    sheepGeo.translate(0, (955 - 500) * SU * 0.9, 0);
    for (const [sx, sz, flip] of [[-4.8, -2.5, 1], [-6.3, -1.2, -1]] as const) {
      const m = new THREE.Mesh(
        sheepGeo,
        cardShade(new THREE.MeshLambertMaterial({ map: sheepTex, alphaTest: 0.5, side: THREE.DoubleSide }))
      );
      m.position.set(sx, 0, sz);
      m.scale.x = flip;
      m.layers.set(NOINK);
      m.renderOrder = 1;
      parent.add(m);
      this.sheep.push(m);
    }

    // Comic BONK starburst card
    this.bonkFx = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.15),
      new THREE.MeshBasicMaterial({ map: makeBonkFxTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    this.bonkFx.layers.set(NOINK);
    this.bonkFx.renderOrder = 3;
    this.bonkFx.visible = false;
    parent.add(this.bonkFx);

    // Comic SNAP burst card
    this.snapFx = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.65),
      new THREE.MeshBasicMaterial({ map: makeSnapFxTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    this.snapFx.layers.set(NOINK);
    this.snapFx.renderOrder = 3;
    this.snapFx.visible = false;
    parent.add(this.snapFx);

    // 3 little yellow comic stars orbiting Newton's head after BONK
    const starTex = makeTex(128, 128, 1, (p) => {
      const pts: [number, number][] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 52 : 22;
        pts.push([64 + Math.cos(a) * r, 64 + Math.sin(a) * r]);
      }
      p.poly(pts, "#ffe45e", 8);
    });
    for (let i = 0; i < 3; i++) {
      const sm = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24, 0.24),
        new THREE.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
      );
      sm.layers.set(NOINK);
      sm.renderOrder = 3;
      sm.visible = false;
      parent.add(sm);
      this.stars.push(sm);
    }
  }
}
