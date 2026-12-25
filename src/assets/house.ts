// Reusable 3D Family House & Interior Furniture assets in the cartoon-3d-short style.
// Uses twoTone() & lam() from bridge/shade + bridge/build so every asset automatically shares
// the scene lighting, two-tone shading, shadows, and world InkPass outlines!
import * as THREE from "three";
import { lam } from "../videos/bridge/build";
import { twoTone } from "../videos/bridge/shade";
import { facadeHD, roofHD, stoneHD, planksHD, beamHD, rep } from "../videos/bridge/paint";

const metalMat = (key: string, hex: string) =>
  twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#d8dce6", shininess: 65 }), 0.25);

const woodMat = (key: string, hex = "#b87e4b") =>
  lam(key, () => ({ map: rep(planksHD(), 1.5, 1.5), color: hex }));

const solidMat = (key: string, hex: string) => lam(key, () => ({ color: hex }));

/** 1. Family House Exterior (two-story storybook suburban home, ~9.2 m wide x 8.4 m tall) */
export function makeFamilyHouse(): THREE.Group {
  const g = new THREE.Group();
  const wallHex = "#f2e4ce";
  const wallFront = lam("fhFront", () => ({
    map: facadeHD("fhFront", 9.0, 6.2, { wall: wallHex, shutter: "#356396", door: false, timber: false }),
  }));
  const wallSide = lam("fhSide", () => ({ color: wallHex }));
  const stoneBase = lam("fhPlinth", () => ({ map: rep(stoneHD("fhStone"), 4, 1) }));
  const roofM = lam("fhRoof", () => ({ map: roofHD("#c4583c") }));
  const trimM = solidMat("fhTrim", "#faf6ee");
  const porchWood = woodMat("fhPorch", "#b37c4d");
  const redDoor = solidMat("fhDoor", "#d63832");
  const goldM = metalMat("fhGold", "#e8c052");

  // Stone foundation plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.3, 0.7, 7.3), stoneBase);
  plinth.position.y = 0.35; plinth.castShadow = true; plinth.receiveShadow = true;
  g.add(plinth);

  // Main two-story house body
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.8, 7.0), [wallSide, wallSide, wallSide, wallSide, wallFront, wallFront]);
  body.position.y = 3.6; body.castShadow = true; body.receiveShadow = true;
  g.add(body);

  // Corner trim boards & middle horizontal cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(9.28, 0.22, 7.28), trimM);
  cornice.position.y = 3.65; g.add(cornice);
  const eave = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.24, 7.4), trimM);
  eave.position.y = 6.52; g.add(eave);

  // Proper two-slope pitched terracotta gable roof + side gable triangles
  const roofH = 2.35;
  const slopeLen = Math.hypot(3.95, roofH);
  const slopeAng = Math.atan2(roofH, 3.95);
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.24, slopeLen), roofM);
    slab.position.set(0, 6.6 + roofH / 2, s * 1.92);
    slab.rotation.x = s * slopeAng;
    slab.castShadow = true; slab.receiveShadow = true;
    g.add(slab);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(9.86, 0.22, 0.28), trimM);
  ridge.position.set(0, 6.6 + roofH + 0.04, 0);
  g.add(ridge);
  // Triangular side gable walls closing left & right ends under the pitched roof
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-3.55, 0); gableShape.lineTo(3.55, 0); gableShape.lineTo(0, roofH); gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 9.0, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  const gableMesh = new THREE.Mesh(gableGeo, wallSide);
  gableMesh.position.set(-4.5, 6.58, 0); gableMesh.castShadow = true;
  g.add(gableMesh);

  // Cozy brick chimney
  const chim = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.3, 1.05), solidMat("fhChim", "#a64c3a"));
  chim.position.set(2.6, 8.45, -1.1); chim.castShadow = true;
  const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.2, 1.25), stoneBase);
  chimCap.position.set(2.6, 9.65, -1.1);
  g.add(chim, chimCap);

  // Front porch deck + steps + overhang roof + white pillars
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 2.2), porchWood);
  deck.position.set(0, 0.45, 4.5); deck.castShadow = true; deck.receiveShadow = true;
  const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.8), stoneBase);
  step.position.set(0, 0.12, 5.85); step.receiveShadow = true;
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.26, 2.45), roofM);
  porchRoof.position.set(0, 3.55, 4.55); porchRoof.rotation.x = 0.14; porchRoof.castShadow = true;
  g.add(deck, step, porchRoof);

  for (const px of [-1.95, 1.95]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.85, 0.24), trimM);
    post.position.set(px, 2.05, 5.38); post.castShadow = true;
    g.add(post);
  }

  // Signature RED front door matching protagonist's cap!
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.45, 0.18), trimM);
  doorFrame.position.set(0, 1.88, 3.54);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.28, 0.22), redDoor);
  door.position.set(0, 1.82, 3.58);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), goldM);
  knob.position.set(0.42, 1.72, 3.72);
  // Warm glowing porch lantern beside door
  const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 0.8) }));
  lampGlow.position.set(0.95, 2.55, 3.72);
  g.add(doorFrame, door, knob, lampGlow);

  // Cute sidewalk mailbox in front-right yard
  const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), porchWood);
  mbPost.position.set(3.4, 0.55, 5.4);
  const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.56), solidMat("fhMb", "#356396"));
  mbBox.position.set(3.4, 1.18, 5.4); mbBox.castShadow = true;
  const mbFlag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.12), redDoor);
  mbFlag.position.set(3.58, 1.26, 5.5);
  g.add(mbPost, mbBox, mbFlag);

  return g;
}

/** 2. Cozy 3-Seater Living Room Sofa (~2.4 m wide) with colorful throw pillows */
export function makeSofa(): THREE.Group {
  const g = new THREE.Group();
  const fabric = solidMat("sofaFab", "#37728a");
  const fabricDark = solidMat("sofaDark", "#285569");
  const legM = woodMat("sofaLeg", "#7a4e2e");

  // Wooden legs
  for (const [lx, lz] of [[-1.05, -0.38], [1.05, -0.38], [-1.05, 0.38], [1.05, 0.38]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.22, 8), legM);
    leg.position.set(lx, 0.11, lz); leg.castShadow = true;
    g.add(leg);
  }
  // Base deck & backrest
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.26, 0.96), fabricDark);
  base.position.set(0, 0.33, 0); base.castShadow = true; base.receiveShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.78, 0.26), fabric);
  back.position.set(0, 0.78, -0.35); back.castShadow = true;
  g.add(base, back);

  // 3 plush seat cushions + 2 armrests
  for (const cx of [-0.68, 0, 0.68]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.18, 0.74), fabric);
    seat.position.set(cx, 0.54, 0.08); seat.castShadow = true; seat.receiveShadow = true;
    g.add(seat);
  }
  for (const ax of [-1.1, 1.1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.96), fabricDark);
    arm.position.set(ax, 0.62, 0); arm.castShadow = true;
    g.add(arm);
  }
  // 2 colorful accent throw pillows (mustard yellow + terracotta)
  for (const [px, col, rz] of [[-0.82, "#e8b948", 0.22], [0.82, "#d96638", -0.22]] as const) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.14), solidMat("pil" + col, col));
    pil.position.set(px, 0.78, -0.14); pil.rotation.set(-0.2, px < 0 ? 0.35 : -0.35, rz);
    pil.castShadow = true;
    g.add(pil);
  }
  return g;
}

/** 3. Media Console & Glowing Widescreen TV (~1.9 m wide) */
export function makeTVStand(): THREE.Group {
  const g = new THREE.Group();
  const cabinetM = woodMat("tvCab", "#9e683e");
  const drawerM = woodMat("tvDraw", "#b87e4b");
  const bezelM = metalMat("tvBezel", "#2b2f3a");
  const screenM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.85, 1.15) }); // gentle TV glow

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.52, 0.54), cabinetM);
  cab.position.y = 0.38; cab.castShadow = true; cab.receiveShadow = true;
  g.add(cab);
  for (const [lx, lz] of [[-0.82, -0.2], [0.82, -0.2], [-0.82, 0.2], [0.82, 0.2]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.14, 8), bezelM);
    leg.position.set(lx, 0.07, lz); g.add(leg);
  }
  for (const dx of [-0.56, 0.56]) {
    const dr = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.05), drawerM);
    dr.position.set(dx, 0.38, 0.28);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), metalMat("tvK", "#e4be5b"));
    knob.position.set(dx, 0.38, 0.33);
    g.add(dr, knob);
  }
  // TV stand neck + widescreen panel
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.26), bezelM);
  foot.position.set(0, 0.67, 0);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.08), bezelM);
  neck.position.set(0, 0.8, -0.02);
  const tv = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.92, 0.09), bezelM);
  tv.position.set(0, 1.32, 0); tv.castShadow = true;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.80), screenM);
  screen.position.set(0, 1.32, 0.048);
  g.add(foot, neck, tv, screen);
  return g;
}

/** 4. Family Dining Table + 4 Chairs + Fruit Bowl (~2.2 m footprint) */
export function makeDiningTable(): THREE.Group {
  const g = new THREE.Group();
  const topM = woodMat("dtTop", "#c78f56");
  const legM = woodMat("dtLeg", "#8c5b34");
  const seatM = solidMat("dtSeat", "#d96638");

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 1.15), topM);
  top.position.y = 0.82; top.castShadow = true; top.receiveShadow = true;
  g.add(top);
  for (const [lx, lz] of [[-0.82, -0.46], [0.82, -0.46], [-0.82, 0.46], [0.82, 0.46]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.1), legM);
    leg.position.set(lx, 0.39, lz); leg.castShadow = true;
    g.add(leg);
  }
  // Table runner & fruit bowl centerpiece
  const runner = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.015, 0.36), solidMat("dtRun", "#faf5ea"));
  runner.position.y = 0.888;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.11, 14), solidMat("dtBowl", "#37728a"));
  bowl.position.y = 0.94;
  const apple1 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), solidMat("dtA1", "#e03530"));
  apple1.position.set(-0.06, 1.0, 0.02);
  const apple2 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), solidMat("dtA2", "#6db843"));
  apple2.position.set(0.07, 1.0, -0.02);
  const orange = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), solidMat("dtOr", "#f2942c"));
  orange.position.set(0.0, 1.04, 0.04);
  g.add(runner, bowl, apple1, apple2, orange);

  // 4 matching chairs tucked nicely around table
  const makeChair = (cx: number, cz: number, ry: number) => {
    const c = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.46), seatM);
    seat.position.y = 0.48; seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.07), legM);
    back.position.set(0, 0.78, -0.2); back.castShadow = true;
    c.add(seat, back);
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]] as const) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.06), legM);
      l.position.set(lx, 0.23, lz); c.add(l);
    }
    c.position.set(cx, 0, cz); c.rotation.y = ry;
    g.add(c);
  };
  makeChair(-0.48, -0.78, 0); makeChair(0.48, -0.78, 0);
  makeChair(-0.48, 0.78, Math.PI); makeChair(0.48, 0.78, Math.PI);
  return g;
}

/** 5. Tall Bookshelf packed with colorful books + potted plant (~1.2 m wide x 2.0 m tall) */
export function makeBookshelf(): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat("bsWood", "#9e683e");
  const back = woodMat("bsBack", "#7d4f2d");

  const bPanel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.96, 0.06), back);
  bPanel.position.set(0, 0.98, -0.18); g.add(bPanel);
  for (const sx of [-0.57, 0.57]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.98, 0.4), wood);
    side.position.set(sx, 0.99, 0); side.castShadow = true; g.add(side);
  }
  const bookCols = ["#d93b36", "#37728a", "#e8b948", "#4d8f4f", "#8a5ec9", "#d96638"];
  for (let s = 0; s < 5; s++) {
    const sy = 0.06 + s * 0.47;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.06, 0.38), wood);
    shelf.position.set(0, sy, 0); shelf.castShadow = true; shelf.receiveShadow = true;
    g.add(shelf);
    if (s < 4) {
      // Colorful books standing in neat rows
      let bx = -0.45;
      for (let k = 0; k < 7; k++) {
        const bw = 0.09 + ((s * 3 + k) % 3) * 0.02;
        const bh = 0.28 + ((s + k * 2) % 3) * 0.04;
        const bk = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.24), solidMat("bk" + ((s + k) % 6), bookCols[(s * 2 + k) % 6]));
        bk.position.set(bx + bw / 2, sy + 0.03 + bh / 2, 0.02);
        bk.castShadow = true;
        g.add(bk);
        bx += bw + 0.015;
        if (bx > 0.38) break;
      }
    }
  }
  // Cute potted plant on top of bookshelf
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 10), solidMat("bsPot", "#c4583c"));
  pot.position.set(0.24, 2.09, 0);
  const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), solidMat("bsLeaf", "#4e9c46"));
  foliage.position.set(0.24, 2.32, 0);
  g.add(pot, foliage);
  return g;
}

/** 6. Warm Standing Floor Lamp with glowing HDR shade (~1.85 m tall) */
export function makeFloorLamp(): THREE.Group {
  const g = new THREE.Group();
  const brass = metalMat("flBrass", "#d4ae4c");
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.07, 16), brass);
  base.position.y = 0.035; base.castShadow = true;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.55, 10), brass);
  pole.position.y = 0.81; pole.castShadow = true;
  const shadeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.28, 0.85) }); // warm gentle bloom
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.38, 18, 1, true), shadeM);
  shade.material.side = THREE.DoubleSide;
  shade.position.y = 1.66;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 18), solidMat("flCap", "#f5ecd6"));
  cap.position.y = 1.85;
  g.add(base, pole, shade, cap);
  return g;
}
