// Reusable 3D Vehicles & Transit assets in the cartoon-3d-short style:
// Family Car, Hero's Lightning Skateboard, Classic Bicycle with basket, and Neighborhood Bus Stop.
import * as THREE from "three";
import { lam } from "../videos/bridge/build";
import { twoTone } from "../videos/bridge/shade";
import { planksHD, rep } from "../videos/bridge/paint";

const metal = (hex: string) =>
  twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#e2e6f0", shininess: 80 }), 0.25);
const solid = (key: string, hex: string) => lam(key, () => ({ color: hex }));

/** 1. Family Hatchback / Compact SUV (~3.9 m long, retro-cute turquoise + cream roof, HDR headlights) */
export function makeFamilyCar(bodyHex = "#2e8fa8"): THREE.Group {
  const g = new THREE.Group();
  const paintM = twoTone(new THREE.MeshPhongMaterial({ color: bodyHex, specular: "#d6f2ff", shininess: 70 }), 0.3);
  const roofM = solid("carRoof", "#f7f3e8");
  const glassM = twoTone(new THREE.MeshPhongMaterial({ color: "#5e9bc4", specular: "#ffffff", shininess: 95 }), 0.25);
  const bumperM = metal("#cfd4de");
  const tireM = solid("carTire", "#2c303a");
  const hubM = metal("#e6e8ee");
  const headM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.3, 1.1) }); // glowing HDR headlights
  const tailM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.32, 0.28) });

  // Lower body chassis
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.68, 3.8), paintM);
  lower.position.y = 0.66; lower.castShadow = true; lower.receiveShadow = true;
  g.add(lower);

  // Upper cabin with cream roof & tinted glass windows
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.62, 2.15), glassM);
  cabin.position.set(0, 1.28, -0.15); cabin.castShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.14, 2.22), roofM);
  roof.position.set(0, 1.62, -0.15); roof.castShadow = true;
  // Cabin pillars
  for (const [px, pz] of [[-0.75, 0.88], [0.75, 0.88], [-0.75, -0.15], [0.75, -0.15], [-0.75, -1.18], [0.75, -1.18]] as const) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.11), roofM);
    pil.position.set(px, 1.28, pz); g.add(pil);
  }
  // Roof luggage rack rails!
  for (const rx of [-0.62, 0.62]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.75), bumperM);
    rail.position.set(rx, 1.76, -0.18); g.add(rail);
  }
  g.add(cabin, roof);

  // Chrome bumpers & grille
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.18, 0.22), bumperM);
  fBump.position.set(0, 0.42, 1.92);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.18, 0.22), bumperM);
  rBump.position.set(0, 0.42, -1.92);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.08), solid("carGrille", "#2c303a"));
  grille.position.set(0, 0.68, 1.91);
  g.add(fBump, rBump, grille);

  // Headlights & taillights
  for (const lx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 14), headM);
    hl.rotation.x = Math.PI / 2; hl.position.set(lx, 0.72, 1.89);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), tailM);
    tl.position.set(lx, 0.74, -1.90);
    g.add(hl, tl);
  }

  // 4 chunky cartoon wheels with hubcaps
  for (const [wx, wz] of [[-0.90, 1.15], [0.90, 1.15], [-0.90, -1.15], [0.90, -1.15]] as const) {
    const w = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16), tireM);
    tire.rotation.z = Math.PI / 2; tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.28, 12), hubM);
    hub.rotation.z = Math.PI / 2;
    w.add(tire, hub);
    w.position.set(wx, 0.36, wz);
    g.add(w);
  }
  return g;
}

/** 2. Hero's Red & Gold Skateboard (~0.92 m long, matches red lightning cap!) */
export function makeSkateboard(): THREE.Group {
  const g = new THREE.Group();
  const redDeck = solid("skRed", "#e03530");
  const gripM = solid("skGrip", "#292c36");
  const yellowM = solid("skYel", "#ffd23f");
  const truckM = metal("#c4cad6");

  // Main deck + upturned nose & tail
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.62), redDeck);
  deck.position.y = 0.12; deck.castShadow = true;
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.01, 0.60), gripM);
  grip.position.y = 0.138;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.56), yellowM);
  stripe.position.y = 0.141;
  g.add(deck, grip, stripe);

  for (const sz of [-1, 1]) {
    const kick = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.032, 14), redDeck);
    kick.scale.set(1, 1, 1.15);
    kick.position.set(0, 0.145, sz * 0.37);
    kick.rotation.x = sz * -0.26;
    g.add(kick);
  }

  // Trucks & 4 bright yellow urethane wheels
  for (const tz of [-0.22, 0.22]) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.30, 8), truckM);
    axle.rotation.z = Math.PI / 2; axle.position.set(0, 0.065, tz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.09), truckM);
    base.position.set(0, 0.095, tz);
    g.add(axle, base);
    for (const wx of [-0.145, 0.145]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.048, 12), yellowM);
      wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.052, tz); wh.castShadow = true;
      g.add(wh);
    }
  }
  return g;
}

/** 3. Classic Storybook Bicycle with wicker front basket (~1.65 m long) */
export function makeBicycle(frameHex = "#d96638"): THREE.Group {
  const g = new THREE.Group();
  const frameM = solid("bkFrame", frameHex);
  const tireM = solid("bkTire", "#2b2f3a");
  const chromeM = metal("#d8dde8");
  const seatM = solid("bkSeat", "#5c3926");
  const basketM = solid("bkBask", "#d4a464");

  const tube = (a: [number, number, number], b: [number, number, number], r = 0.025, mat: THREE.Material = frameM) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, va.distanceTo(vb), 8), mat);
    m.position.copy(va).add(vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    m.castShadow = true;
    g.add(m);
  };

  // Two wheels (front at z=+0.58, rear at z=-0.58, radius 0.36)
  for (const wz of [-0.58, 0.58]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.042, 10, 24), tireM);
    tire.rotation.y = Math.PI / 2; tire.position.set(0, 0.38, wz); tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.016, 8, 20), chromeM);
    rim.rotation.y = Math.PI / 2; rim.position.set(0, 0.38, wz);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 10), chromeM);
    hub.rotation.z = Math.PI / 2; hub.position.set(0, 0.38, wz);
    g.add(tire, rim, hub);
    // 4 clean spokes
    for (let s = 0; s < 4; s++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 6), chromeM);
      sp.position.set(0, 0.38, wz); sp.rotation.x = (s * Math.PI) / 4;
      g.add(sp);
    }
  }

  // Diamond frame tubes + fork
  tube([0, 0.38, -0.58], [0, 0.82, -0.22]); // seat stay
  tube([0, 0.38, -0.58], [0, 0.36, -0.06]); // chain stay
  tube([0, 0.36, -0.06], [0, 0.90, -0.24]); // seat tube
  tube([0, 0.36, -0.06], [0, 0.84, 0.38]);  // down tube
  tube([0, 0.82, -0.22], [0, 0.84, 0.38]);  // top tube
  tube([0, 0.38, 0.58], [0, 1.04, 0.32]);   // front fork + steerer

  // Handlebars + grips
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8), chromeM);
  bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.05, 0.31);
  g.add(bar);
  for (const gx of [-0.26, 0.26]) {
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 8), seatM);
    gr.rotation.z = Math.PI / 2; gr.position.set(gx, 1.05, 0.31); g.add(gr);
  }

  // Saddle & crank pedals
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.26), seatM);
  saddle.position.set(0, 0.94, -0.26); saddle.castShadow = true;
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.26), basketM);
  basket.position.set(0, 0.90, 0.52); basket.castShadow = true;
  g.add(saddle, basket);
  return g;
}

/** 4. Neighborhood Bus Stop Shelter + Bench + Blue Sign (~3.2 m wide x 2.7 m tall) */
export function makeBusStop(): THREE.Group {
  const g = new THREE.Group();
  const frameM = metal("#2d4363");
  const roofM = solid("bsRoof", "#356396");
  const woodM = lam("bsBench", () => ({ map: rep(planksHD(), 2, 1), color: "#c48d56" }));
  const glassM = new THREE.MeshPhongMaterial({ color: "#b8e0f5", transparent: true, opacity: 0.48, shininess: 90 });

  // Shelter steel posts & curved/sloped roof
  for (const [px, pz] of [[-1.35, -0.65], [1.35, -0.65], [-1.35, 0.55], [1.35, 0.55]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.45, 10), frameM);
    post.position.set(px, 1.225, pz); post.castShadow = true; g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 1.65), roofM);
  roof.position.set(0, 2.48, -0.05); roof.rotation.x = -0.08; roof.castShadow = true;
  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.95, 0.06), glassM);
  backGlass.position.set(0, 1.32, -0.65);
  // Warm route map ad panel on left side
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.65, 1.1), solid("bsAd", "#f4efe4"));
  panel.position.set(-1.35, 1.32, -0.05);
  const accent = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.92), solid("bsAdTop", "#e03530"));
  accent.position.set(-1.35, 1.82, -0.05);
  g.add(roof, backGlass, panel, accent);

  // Wooden bench
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 0.48), woodM);
  seat.position.set(0.1, 0.54, -0.22); seat.castShadow = true;
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 0.07), woodM);
  bBack.position.set(0.1, 0.84, -0.44);
  for (const lx of [-0.75, 0.95]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.42), frameM);
    leg.position.set(lx, 0.26, -0.22); g.add(leg);
  }
  g.add(seat, bBack);

  // Bus stop sign pole on right
  const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.75, 8), frameM);
  sPole.position.set(1.95, 1.375, 0.35); sPole.castShadow = true;
  const sBoard = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.06), solid("bsSign", "#2d68b8"));
  sBoard.position.set(1.95, 2.52, 0.35); sBoard.castShadow = true;
  const sIcon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.08), solid("bsIcon", "#ffd23f"));
  sIcon.position.set(1.95, 2.55, 0.35);
  g.add(sPole, sBoard, sIcon);

  return g;
}
