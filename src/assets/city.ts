// Reusable Modular 3D Cartoon City ("Cidade da Família") in the cartoon-3d-short style.
// Includes: main avenue with crosswalks & curbs, traffic lights, street lamps, striped-awning shops,
// central fountain plaza, iconic clock tower, neighborhood block with the Family House, cars, bus stop & Kenney trees!
import * as THREE from "three";
import { lam, kitClone, Kit } from "../videos/bridge/build";
import { twoTone } from "../videos/bridge/shade";
import { grassHD, cobbleHD, stoneHD, facadeHD, roofHD, planksHD, rep } from "../videos/bridge/paint";
import { makeFamilyHouse } from "./house";
import { makeFamilyCar, makeBicycle, makeSkateboard, makeBusStop } from "./vehicles";

const solid = (key: string, hex: string) => lam(key, () => ({ color: hex }));
const metal = (hex: string) =>
  twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#dce2ee", shininess: 75 }), 0.25);

/** 1. Two-or-three story painted town shop with striped awning, glass storefront & pitched roof */
export function makeShopBuilding(
  w: number,
  h: number,
  d: number,
  wallHex: string,
  roofHex: string,
  awningHex: string,
  key: string
): THREE.Group {
  const g = new THREE.Group();
  const fMat = lam("shF_" + key, () => ({
    map: facadeHD("shF_" + key, w, h, { wall: wallHex, shutter: "#356396", door: false }),
  }));
  const sMat = solid("shS_" + key, wallHex);
  const roofM = lam("shR_" + key, () => ({ map: roofHD(roofHex) }));
  const trimM = solid("shTr", "#faf6ee");
  const glassM = twoTone(new THREE.MeshPhongMaterial({ color: "#7cc2e6", specular: "#ffffff", shininess: 95 }), 0.25);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sMat, sMat, sMat, sMat, fMat, fMat]);
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true;
  g.add(body);

  // Storefront ground-floor display window + wooden door
  const winW = w * 0.52;
  const win = new THREE.Mesh(new THREE.BoxGeometry(winW, 1.85, 0.12), glassM);
  win.position.set(-w * 0.14, 1.15, d / 2 + 0.04);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.2, 2.02, 0.08), trimM);
  winFrame.position.set(-w * 0.14, 1.15, d / 2 + 0.01);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.15, 0.12), solid("shDr_" + key, awningHex));
  door.position.set(w * 0.28, 1.08, d / 2 + 0.04);
  g.add(winFrame, win, door);

  // Striped colorful shop awning!
  const stripes = 5;
  const sw = (w * 0.86) / stripes;
  for (let i = 0; i < stripes; i++) {
    const col = i % 2 === 0 ? awningHex : "#faf6ee";
    const seg = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.01, 0.12, 1.15), solid("aw_" + key + "_" + (i % 2), col));
    seg.position.set(-w * 0.43 + sw * (i + 0.5), 2.55, d / 2 + 0.52);
    seg.rotation.x = 0.26; seg.castShadow = true;
    g.add(seg);
  }

  // Rooftop cornice + clean two-slope pitched roof
  const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.22, d + 0.35), trimM);
  eave.position.y = h + 0.06;
  g.add(eave);

  const rH = 1.65;
  const halfD = d / 2 + 0.28;
  const slopeLen = Math.hypot(halfD, rH);
  const slopeAng = Math.atan2(rH, halfD);
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.42, 0.2, slopeLen), roofM);
    slab.position.set(0, h + 0.12 + rH / 2, s * (halfD / 2));
    slab.rotation.x = s * slopeAng; slab.castShadow = true;
    g.add(slab);
  }
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-d / 2, 0); gableShape.lineTo(d / 2, 0); gableShape.lineTo(0, rH); gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: w, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  const gable = new THREE.Mesh(gableGeo, sMat);
  gable.position.set(-w / 2, h + 0.1, 0);
  g.add(gable);
  return g;
}

/** 2. Iconic Town Hall Clock Tower (~15 m tall landmark for city skyline!) */
export function makeClockTower(): THREE.Group {
  const g = new THREE.Group();
  const stoneM = lam("ctStone", () => ({ map: rep(stoneHD("ctStoneTex"), 2, 4) }));
  const trimM = solid("ctTrim", "#f5efe3");
  const roofM = lam("ctRoof", () => ({ map: roofHD("#356396", true) }));
  const faceM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.18, 0.96) }); // gentle warm clock glow
  const handM = solid("ctHand", "#241726");

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 4.4), stoneM);
  base.position.y = 1.8; base.castShadow = true; base.receiveShadow = true;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.2, 3.4), stoneM);
  shaft.position.y = 7.2; shaft.castShadow = true; shaft.receiveShadow = true;
  const belfry = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.32, 3.8), trimM);
  belfry.position.y = 10.9;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(2.65, 4.4, 4), roofM);
  spire.rotation.y = Math.PI / 4; spire.position.y = 13.2; spire.castShadow = true;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), metal("#e8c052"));
  finial.position.y = 15.5;
  g.add(base, shaft, belfry, spire, finial);

  // Clock faces on all 4 sides!
  for (let i = 0; i < 4; i++) {
    const cf = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.14, 20), trimM);
    rim.rotation.x = Math.PI / 2;
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.16, 20), faceM);
    dial.rotation.x = Math.PI / 2;
    const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.06), handM);
    h1.position.set(0, 0.22, 0.1);
    const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.06), handM);
    h2.position.set(0.18, 0, 0.1);
    cf.add(rim, dial, h1, h2);
    const ang = (i * Math.PI) / 2;
    cf.position.set(Math.sin(ang) * 1.72, 9.2, Math.cos(ang) * 1.72);
    cf.rotation.y = ang;
    g.add(cf);
  }
  return g;
}

/** 3. Central Plaza Marble Fountain with turquoise water basin */
export function makePlazaFountain(): THREE.Group {
  const g = new THREE.Group();
  const stoneM = solid("fnStone", "#ebe4d6");
  const waterM = twoTone(new THREE.MeshPhongMaterial({ color: "#28b8d4", specular: "#d6fbff", shininess: 95 }), 0.4);

  const outer = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 0.65, 16), stoneM);
  outer.position.y = 0.325; outer.castShadow = true; outer.receiveShadow = true;
  const water1 = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.12, 16), waterM);
  water1.position.y = 0.62;
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.45, 12), stoneM);
  ped.position.y = 1.05; ped.castShadow = true;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.45, 0.35, 14), stoneM);
  bowl.position.y = 1.75; bowl.castShadow = true;
  const water2 = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 14), waterM);
  water2.position.y = 1.92;
  const spout = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), waterM);
  spout.position.y = 2.15;
  g.add(outer, water1, ped, bowl, water2, spout);
  return g;
}

/** 4. Traffic Light with glowing green/amber/red lenses */
export function makeTrafficLight(active: "green" | "red" = "green"): THREE.Group {
  const g = new THREE.Group();
  const poleM = metal("#3a404d");
  const boxM = solid("tlBox", "#262a34");

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.1, 10), poleM);
  pole.position.y = 2.05; pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8), poleM);
  arm.rotation.z = Math.PI / 2; arm.position.set(0.6, 3.85, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.08, 0.34), boxM);
  head.position.set(1.1, 3.6, 0); head.castShadow = true;
  g.add(pole, arm, head);

  const lRed = active === "red" ? new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.3, 0.25) }) : solid("tlOffR", "#4d2022");
  const lYel = solid("tlOffY", "#5c4d1e");
  const lGrn = active === "green" ? new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 2.9, 0.75) }) : solid("tlOffG", "#1c4a2e");
  for (const [ly, mat] of [[3.9, lRed], [3.6, lYel], [3.3, lGrn]] as const) {
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat);
    lens.position.set(1.1, ly, 0.16); g.add(lens);
  }
  return g;
}

/** 5. Classic Street Lamp with warm HDR glowing lantern globe */
export function makeStreetLamp(): THREE.Group {
  const g = new THREE.Group();
  const iron = metal("#2d323e");
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 3.8, 10), iron);
  pole.position.y = 1.9; pole.castShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 10), iron);
  cap.position.y = 4.12;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.95) }));
  globe.position.y = 3.92;
  g.add(pole, cap, globe);
  return g;
}

/** 6. Wooden Park Bench */
export function makeParkBench(): THREE.Group {
  const g = new THREE.Group();
  const wood = lam("pbWood", () => ({ map: rep(planksHD(), 2, 1), color: "#c28852" }));
  const iron = metal("#2e3340");
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.48), wood);
  seat.position.set(0, 0.48, 0); seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.38, 0.07), wood);
  back.position.set(0, 0.80, -0.22); back.rotation.x = -0.15; back.castShadow = true;
  for (const lx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.44), iron);
    leg.position.set(lx, 0.24, 0); g.add(leg);
  }
  g.add(seat, back);
  return g;
}

/** 7. Complete Playable 3D Cartoon City ("Cidade da Família") — ~90x90 m with Avenue, Plaza, Shops & Neighborhood! */
export function makeCartoonCity(kit: Kit): THREE.Group {
  const city = new THREE.Group();

  const grassM = lam("cGrass", () => ({ map: rep(grassHD(), 60, 60) }));
  const roadM = solid("cRoad", "#4c5363");
  const walkM = lam("cWalk", () => ({ map: rep(stoneHD("cWalkTex", ["#e6dfd3", "#ddd6c9", "#eee8dc", "#d4cdc0"], "#b8b0a3"), 18, 18) }));
  const plazaM = lam("cPlaza", () => ({ map: rep(cobbleHD(), 10, 10) }));
  const stripeY = solid("cStrY", "#f0c648");
  const stripeW = solid("cStrW", "#faf7f0");

  // Ground meadow base + gentle green hills on the far horizon
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), grassM);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true;
  city.add(ground);

  const hillM = solid("cHill", "#63a34c");
  for (const [hx, hz, rx, ry, rz] of [
    [-55, -70, 48, 13, 30], [45, -75, 52, 15, 32], [0, -90, 75, 18, 35], [-75, -10, 36, 11, 40], [78, -12, 38, 12, 42],
  ] as const) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), hillM);
    h.scale.set(rx, ry, rz); h.position.set(hx, -3, hz);
    city.add(h);
  }

  // ---- Main East-West Avenue (z = 0) & North-South Cross Street (x = 0) ----
  const aveEW = new THREE.Mesh(new THREE.PlaneGeometry(120, 8.6), roadM);
  aveEW.rotation.x = -Math.PI / 2; aveEW.position.set(0, 0.01, 0); aveEW.receiveShadow = true;
  const aveNS = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 110), roadM);
  aveNS.rotation.x = -Math.PI / 2; aveNS.position.set(0, 0.012, -10); aveNS.receiveShadow = true;
  city.add(aveEW, aveNS);

  // Dashed yellow center lines
  for (let x = -48; x <= 48; x += 4.5) {
    if (Math.abs(x) < 6.5) continue;
    const d = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 0.2), stripeY);
    d.position.set(x, 0.02, 0); city.add(d);
  }
  for (let z = -52; z <= 36; z += 4.5) {
    if (Math.abs(z) < 6.5) continue;
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 2.2), stripeY);
    d.position.set(0, 0.02, z); city.add(d);
  }

  // Crisp white crosswalk bars around the central intersection!
  for (const zc of [-5.2, 5.2]) {
    for (let x = -3.2; x <= 3.2; x += 1.05) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.025, 1.8), stripeW);
      bar.position.set(x, 0.022, zc); city.add(bar);
    }
  }
  for (const xc of [-5.2, 5.2]) {
    for (let z = -3.2; z <= 3.2; z += 1.05) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.025, 0.55), stripeW);
      bar.position.set(xc, 0.022, z); city.add(bar);
    }
  }

  // Raised sidewalks on all 4 city quadrants
  const quads: [number, number, number, number][] = [
    [-25, -24, 38, 36], // NW: Shopping & Cafe block
    [25, -24, 38, 36],  // NE: Central Plaza + Clock Tower!
    [-25, 22, 38, 32],  // SW: Family Home Neighborhood!
    [25, 22, 38, 32],   // SE: Park & Bakery corner
  ];
  for (const [qx, qz, qw, qd] of quads) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(qw, 0.16, qd), walkM);
    sw.position.set(qx, 0.08, qz); sw.receiveShadow = true;
    city.add(sw);
  }

  // ---- QUADRANT NE (x > 6, z < -6): CENTRAL FOUNTAIN PLAZA & CLOCK TOWER ----
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(24, 0.19, 24), plazaM);
  plaza.position.set(19, 0.095, -19); plaza.receiveShadow = true;
  city.add(plaza);

  const fountain = makePlazaFountain();
  fountain.position.set(17.5, 0.18, -17.5);
  city.add(fountain);

  const tower = makeClockTower();
  tower.position.set(27.5, 0.18, -28.5);
  tower.rotation.y = -Math.PI / 4;
  city.add(tower);

  // Park benches around the fountain
  for (const [bx, bz, ry] of [[13.2, -17.5, Math.PI / 2], [21.8, -17.5, -Math.PI / 2], [17.5, -13.2, Math.PI]] as const) {
    const bench = makeParkBench();
    bench.position.set(bx, 0.18, bz); bench.rotation.y = ry;
    city.add(bench);
  }

  // ---- QUADRANT NW (x < -6, z < -6): COLORFUL MAIN STREET SHOPS ----
  const shopsNW: [number, number, number, number, number, string, string, string, number, string][] = [
    [-11.5, -10.5, 7.2, 6.2, 6.2, "#f5e3c6", "#c4583c", "#e03530", 0, "bakery"],    // Red-awning Bakery
    [-19.8, -10.5, 7.6, 7.8, 6.4, "#dce7f0", "#4d6782", "#2e8fa8", 0, "bookshop"],  // Teal-awning Bookshop
    [-28.5, -10.5, 7.2, 5.8, 6.2, "#f2d8c2", "#b8553b", "#e8b948", 0, "cafe"],      // Mustard-awning Cafe
    [-11.2, -19.5, 7.0, 6.8, 6.0, "#e6e0f0", "#5d4f7a", "#8a5ec9", Math.PI / 2, "toyshop"], // Purple-awning Toyshop facing N-S street!
    [-11.2, -28.0, 7.4, 6.2, 6.0, "#f5ead6", "#c4583c", "#3e8c56", Math.PI / 2, "market"],  // Green-awning Market
  ];
  for (const [sx, sz, w, h, d, wc, rc, ac, ry, key] of shopsNW) {
    const sh = makeShopBuilding(w, h, d, wc, rc, ac, key);
    sh.position.set(sx, 0.16, sz); sh.rotation.y = ry;
    city.add(sh);
  }

  // Extra shops framing far north of plaza
  const shopN1 = makeShopBuilding(7.4, 6.4, 6.0, "#f4e5cc", "#c4583c", "#d96638", "plazaN1");
  shopN1.position.set(14.5, 0.16, -32.5);
  city.add(shopN1);

  // ---- QUADRANT SW (x < -6, z > 6): THE FAMILY'S HOME NEIGHBORHOOD! ----
  const familyHome = makeFamilyHouse();
  familyHome.position.set(-14.5, 0.16, 13.5);
  familyHome.rotation.y = Math.PI; // Faces north onto the main avenue!
  city.add(familyHome);

  // Friendly neighboring home next door
  const neighbor = makeShopBuilding(7.4, 5.8, 6.2, "#e8dec8", "#587562", "#356396", "neigh1");
  neighbor.position.set(-25.5, 0.16, 13.5); neighbor.rotation.y = Math.PI;
  city.add(neighbor);

  // ---- QUADRANT SE (x > 6, z > 6): CORNER SHOP & SUNNY TOWN PARK ----
  const cornerCafe = makeShopBuilding(7.5, 6.4, 6.2, "#f5e6cf", "#c4583c", "#d96638", "seCafe");
  cornerCafe.position.set(12.0, 0.16, 11.2); cornerCafe.rotation.y = Math.PI;
  city.add(cornerCafe);

  const parkGrass = new THREE.Mesh(new THREE.BoxGeometry(18, 0.19, 18), grassM);
  parkGrass.position.set(27, 0.095, 16); parkGrass.receiveShadow = true;
  city.add(parkGrass);

  // ---- STREET FURNITURE: TRAFFIC LIGHTS, BUS STOP, LAMPS & VEHICLES ----
  const tl1 = makeTrafficLight("green"); tl1.position.set(-5.8, 0.16, -5.8); city.add(tl1);
  const tl2 = makeTrafficLight("red"); tl2.position.set(5.8, 0.16, 5.8); tl2.rotation.y = Math.PI; city.add(tl2);

  const busStop = makeBusStop();
  busStop.position.set(12.5, 0.16, -6.2);
  city.add(busStop);

  for (const [lx, lz] of [[-9.5, -5.8], [-22, -5.8], [9.5, -5.8], [24, -5.8], [-9.5, 5.8], [9.5, 5.8], [6.2, -16], [-6.2, -16]] as const) {
    const lp = makeStreetLamp(); lp.position.set(lx, 0.16, lz); city.add(lp);
  }

  // Colorful cars driving / parked along the avenue!
  const car1 = makeFamilyCar("#2e8fa8"); car1.position.set(-14.0, 0.02, 2.2); car1.rotation.y = Math.PI / 2; city.add(car1);
  const car2 = makeFamilyCar("#e0533c"); car2.position.set(14.5, 0.02, -2.1); car2.rotation.y = -Math.PI / 2; city.add(car2);
  const car3 = makeFamilyCar("#e8b948"); car3.position.set(2.1, 0.02, -14.5); car3.rotation.y = 0; city.add(car3);

  const bike = makeBicycle("#d96638"); bike.position.set(9.2, 0.16, -8.5); bike.rotation.y = 0.8; city.add(bike);
  const skate = makeSkateboard(); skate.position.set(-8.6, 0.16, -6.6); skate.rotation.y = 0.4; city.add(skate);

  // ---- KENNEY CC0 TREES, BUSHES & MARKET STALLS ----
  const placeKit = (name: string, x: number, z: number, h: number, ry = 0) => {
    const m = kitClone(kit, name, h);
    if (!m) return;
    m.position.set(x, 0.16, z); m.rotation.y = ry;
    city.add(m);
  };
  placeKit("tree_oak", 9.0, -24.5, 5.8, 0.3);
  placeKit("tree_detailed", 25.5, -11.5, 6.2, 1.2);
  placeKit("tree_fat", 29.0, -18.5, 5.4, 2.1);
  placeKit("tree_oak", 23.0, 11.5, 6.0, 0.7);
  placeKit("tree_detailed", 31.0, 18.5, 6.4, 1.8);
  placeKit("tree_cone", -8.2, 11.5, 5.5, 0.4);
  placeKit("tree_oak", -20.5, 19.5, 5.8, 1.5);
  placeKit("tree_fat", -34.5, -8.0, 6.0, 0.9);
  placeKit("plant_bushLarge", 12.2, -12.2, 1.15, 0.5);
  placeKit("plant_bushDetailed", 22.8, -12.2, 1.1, 1.6);
  placeKit("plant_bushLarge", 22.8, -22.8, 1.15, 0.2);
  placeKit("stall-red", 24.5, -22.0, 2.2, -Math.PI / 2);
  placeKit("stall-green", 24.5, -14.5, 2.2, -Math.PI / 2);

  return city;
}
