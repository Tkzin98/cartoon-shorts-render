// High-craft 3D Science & Party Props for Episode 2 ("Operação Festa Surpresa"):
// - Detailed Soda Cans (metallic rims, pull-tabs, printed stripes, hot steam waves, icy frost crystals!)
// - Brushed Steel Ice+Water+Salt Mixing Bowl with 20 bobbing faceted ice cubes & water ripples
// - Glass & Chrome Salt Shaker with pouring crystal particle stream
// - Giant Animated 3D Science Thermometer (+30°C hot red -> -10°C freezing cyan!)
// - Multi-Tier Frosted Birthday Cake with dripping glaze, sprinkles & flickering HDR candles
// - Wrapped 3D Party Gifts with bows & Festive Party Cups (including Dad's salt-rimmed cup!)
import * as THREE from "three";
import { lam } from "../bridge/build";
import { twoTone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { ctex } from "../bridge/paint";

const solid = (key: string, hex: string) => lam(key, () => ({ color: hex }));
const metal = (hex: string, shininess = 100) =>
  twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#f4f8ff", shininess }), 0.30);

/** 1. Detailed 3D Soda Can with tapered metallic rims, pull-tab, printed label, hot steam & icy frost! */
export type SodaCanRig = {
  group: THREE.Group;
  steamGroup: THREE.Group;
  frostGroup: THREE.Group;
};

export function makeSodaCan(bodyHex: string, stripeHex: string, key: string, scale = 1): SodaCanRig {
  const group = new THREE.Group();
  const labelTex = ctex("canLbl_" + key, 256, 256, (g) => {
    g.fillStyle = bodyHex;
    g.fillRect(0, 0, 256, 256);
    // Bold diagonal cartoon soda wave stripe
    g.fillStyle = stripeHex;
    g.beginPath();
    g.moveTo(0, 92); g.bezierCurveTo(85, 62, 170, 128, 256, 92);
    g.lineTo(256, 158); g.bezierCurveTo(170, 194, 85, 128, 0, 158);
    g.closePath(); g.fill();
    // Crisp white highlight circles (fizzy bubbles graphic)
    g.fillStyle = "rgba(255,255,255,0.85)";
    for (const [bx, by, br] of [[52, 68, 12], [78, 52, 7], [186, 190, 14], [212, 174, 8], [128, 124, 24]]) {
      g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = bodyHex;
    g.beginPath(); g.arc(128, 124, 15, 0, Math.PI * 2); g.fill();
  });

  const bodyMat = lam("canMat_" + key, () => ({ map: labelTex }));
  const alu = metal("#dfe6f0", 120);

  // Main cylindrical body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.30, 20), bodyMat);
  body.position.y = 0.18;
  // Tapered aluminum top & bottom shoulders
  const topCone = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.035, 20), alu);
  topCone.position.y = 0.347;
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.011, 8, 20), alu);
  topRim.rotation.x = Math.PI / 2; topRim.position.y = 0.365;
  const pullTab = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.008, 0.075), alu);
  pullTab.position.set(0.012, 0.372, 0);
  const botCone = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.092, 0.03, 20), alu);
  botCone.position.y = 0.015;

  group.add(body, topCone, topRim, pullTab, botCone);

  // Animated wavy orange-red HEAT STEAM lines above the hot can!
  const steamGroup = new THREE.Group();
  const steamMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.2, 0.85, 0.25),
    transparent: true,
    opacity: 0.85,
  });
  for (let i = 0; i < 3; i++) {
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j <= 8; j++) {
      const t = j / 8;
      pts.push(new THREE.Vector3(Math.sin(t * Math.PI * 2.5 + i) * 0.025, t * 0.28, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.011, 6, false), steamMat);
    tube.position.set((i - 1) * 0.068, 0.40, (i % 2 === 0 ? 0.02 : -0.02));
    tube.layers.set(NOINK);
    steamGroup.add(tube);
  }
  steamGroup.visible = false;
  group.add(steamGroup);

  // Sparkling ICY FROST crystals + cyan cold aura around chilled can!
  const frostGroup = new THREE.Group();
  const frostMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.85, 2.0, 2.5),
    transparent: true,
    opacity: 0.9,
  });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const cry = new THREE.Mesh(new THREE.OctahedronGeometry(0.026 + (i % 3) * 0.008, 0), frostMat);
    cry.position.set(Math.cos(a) * 0.132, 0.08 + (i % 4) * 0.075, Math.sin(a) * 0.132);
    cry.rotation.set(i * 0.5, a, i * 0.3);
    cry.layers.set(NOINK);
    frostGroup.add(cry);
  }
  // Cold halo ring
  const coldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.012, 8, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.65, 1.85, 2.5), transparent: true, opacity: 0.6 })
  );
  coldRing.rotation.x = Math.PI / 2; coldRing.position.y = 0.22; coldRing.layers.set(NOINK);
  frostGroup.add(coldRing);
  frostGroup.visible = false;
  group.add(frostGroup);

  group.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.layers.mask === 1) o.castShadow = true; });
  group.scale.setScalar(scale);
  return { group, steamGroup, frostGroup };
}

/** 2. Brushed Steel Ice + Water + Salt Mixing Bowl with 18 floating faceted ice cubes! */
export type IceBowlRig = {
  group: THREE.Group;
  waterMesh: THREE.Mesh;
  iceCubes: THREE.Mesh[];
  saltParticles: THREE.Mesh[];
  coldRings: THREE.Mesh[];
};

export function makeIceSaltBowl(scale = 1): IceBowlRig {
  const group = new THREE.Group();
  const steel = metal("#cfd9e5", 115);
  const steelIn = metal("#9eb0c4", 80);

  // Curved outer stainless mixing bowl (lathe profile!)
  const lathePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.26, 0.0),
    new THREE.Vector2(0.36, 0.07),
    new THREE.Vector2(0.43, 0.20),
    new THREE.Vector2(0.46, 0.34),
    new THREE.Vector2(0.48, 0.36),
    new THREE.Vector2(0.44, 0.36),
    new THREE.Vector2(0.41, 0.20),
    new THREE.Vector2(0.33, 0.06),
    new THREE.Vector2(0.0, 0.03),
  ];
  const bowlGeo = new THREE.LatheGeometry(lathePts, 28);
  const bowl = new THREE.Mesh(bowlGeo, steel);
  bowl.castShadow = true; bowl.receiveShadow = true;
  group.add(bowl);

  // Rolled brushed rim highlight
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.465, 0.018, 10, 28), steelIn);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.358;
  group.add(rim);

  // Translucent icy cyan water disc inside
  const waterMat = new THREE.MeshPhongMaterial({
    color: "#69d6f2",
    specular: "#ffffff",
    shininess: 120,
    transparent: true,
    opacity: 0.82,
  });
  const waterMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.38, 0.05, 24), waterMat);
  waterMesh.position.y = 0.27;
  group.add(waterMesh);

  // 18 faceted translucent ice cubes floating near surface!
  const iceMat = twoTone(new THREE.MeshPhongMaterial({
    color: "#d4f5ff",
    specular: "#ffffff",
    shininess: 140,
    transparent: true,
    opacity: 0.92,
  }), 0.25);
  const iceCubes: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + (i % 2) * 0.22;
    const radPos = i < 6 ? 0.14 : 0.28 + (i % 3) * 0.03;
    const sz = 0.072 + (i % 3) * 0.014;
    const cube = new THREE.Mesh(new THREE.BoxGeometry(sz, sz * 0.85, sz), iceMat);
    cube.position.set(Math.cos(a) * radPos, 0.285 + (i % 2) * 0.02, Math.sin(a) * radPos);
    cube.rotation.set(i * 0.4, a, i * 0.25);
    cube.castShadow = true;
    group.add(cube);
    iceCubes.push(cube);
  }

  // Animated cascading salt crystal particles (above bowl!)
  const saltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.48, 1.55) });
  const saltParticles: THREE.Mesh[] = [];
  for (let i = 0; i < 24; i++) {
    const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.016, 0), saltMat);
    p.layers.set(NOINK);
    p.visible = false;
    group.add(p);
    saltParticles.push(p);
  }

  // Subtle icy cold energy rings hovering over the supercooled water
  const coldRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.32 + i * 0.10, 0.012, 8, 28),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.85, 2.45), transparent: true, opacity: 0.65 })
    );
    r.rotation.x = Math.PI / 2;
    r.position.y = 0.36 + i * 0.12;
    r.layers.set(NOINK);
    r.visible = false;
    group.add(r);
    coldRings.push(r);
  }

  group.scale.setScalar(scale);
  return { group, waterMesh, iceCubes, saltParticles, coldRings };
}

/** 3. Glass & Chrome Table Salt Shaker ("SAL") */
export function makeSaltShaker(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const glass = twoTone(new THREE.MeshPhongMaterial({
    color: "#eaf6ff", specular: "#ffffff", shininess: 130, transparent: true, opacity: 0.65,
  }), 0.2);
  const saltFill = solid("ep2SaltIn", "#fbfaf7");
  const chrome = metal("#dce4ee", 130);

  // Faceted octagonal glass jar
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.095, 0.24, 8), glass);
  jar.position.y = 0.12; jar.castShadow = true;
  // White salt inside
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.082, 0.18, 8), saltFill);
  inner.position.y = 0.10;
  // Blue band label around middle for instant readability!
  const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.089, 0.068, 8), solid("ep2SaltLbl", "#2e8fa8"));
  lbl.position.y = 0.12;
  // Chrome screw collar & perforated dome cap
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.042, 14), chrome);
  neck.position.y = 0.255;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), chrome);
  dome.position.y = 0.27;

  g.add(inner, jar, lbl, neck, dome);
  g.scale.setScalar(scale);
  return g;
}

/** 4. Oversized Stylized 3D Science Thermometer (animated drop from +32°C red -> -10°C freezing cyan!) */
export type ThermometerRig = {
  group: THREE.Group;
  setTemp: (tNorm: number) => void; // 1.0 = hot (+32°C), 0.35 = 0°C, 0.0 = freezing (-10°C)
};

export function makeThermometer3D(scale = 1): ThermometerRig {
  const group = new THREE.Group();

  // Painted graduated backplate with crisp tick marks & 0°C blue line!
  const scaleTex = ctex("ep2ThermoScale", 256, 512, (g) => {
    g.fillStyle = "#faf7f0"; g.fillRect(0, 0, 256, 512);
    // Warm top zone tint -> icy cyan bottom zone tint
    const gr = g.createLinearGradient(0, 24, 0, 440);
    gr.addColorStop(0, "rgba(235, 78, 56, 0.24)");
    gr.addColorStop(0.55, "rgba(255, 255, 255, 0)");
    gr.addColorStop(0.65, "rgba(75, 200, 245, 0.28)");
    gr.addColorStop(1, "rgba(45, 165, 245, 0.42)");
    g.fillStyle = gr; g.fillRect(16, 24, 224, 416);

    // Tick marks along left & right edges (shortened cleanly on right so +30 / 0° / -10 labels never overlap!)
    g.strokeStyle = "#241726";
    for (let i = 0; i <= 10; i++) {
      const y = 48 + i * 36;
      const major = i % 2 === 0;
      g.lineWidth = major ? 7 : 4;
      g.beginPath(); g.moveTo(22, y); g.lineTo(major ? 78 : 56, y); g.stroke();
      g.beginPath(); g.moveTo(146, y); g.lineTo(major ? 168 : 158, y); g.stroke();
    }
    // Bold freezing 0°C cyan marker line!
    g.strokeStyle = "#1994d6"; g.lineWidth = 10;
    g.beginPath(); g.moveTo(20, 300); g.lineTo(236, 300); g.stroke();

    // Crisp readable labels (+30, 0°, -10) cleanly positioned right of ticks
    g.font = "900 30px DejaVu Sans, sans-serif";
    g.fillStyle = "#d93330"; g.fillText("+30", 174, 58);
    g.fillStyle = "#147cb8"; g.fillText("0°", 184, 290);
    g.fillStyle = "#0e5d9e"; g.fillText("-10", 174, 418);
  });

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 1.28, 0.08),
    [
      solid("thSide", "#d8d0c4"), solid("thSide", "#d8d0c4"), solid("thSide", "#d8d0c4"), solid("thSide", "#d8d0c4"),
      new THREE.MeshBasicMaterial({ map: scaleTex }), // unlit front so markings stay 100% crisp under any sun angle!
      solid("thSide", "#d8d0c4"),
    ]
  );
  board.position.y = 0.64; board.castShadow = true;
  group.add(board);

  // Glass stem & bulb casing
  const glassM = new THREE.MeshPhongMaterial({
    color: "#ffffff", specular: "#ffffff", shininess: 140, transparent: true, opacity: 0.42,
  });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.04, 16), glassM);
  tube.position.set(0, 0.68, 0.075);
  const bulbGlass = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), glassM);
  bulbGlass.position.set(0, 0.12, 0.075);
  group.add(tube, bulbGlass);

  // Glowing HDR mercury column + bulb (shifts smoothly from hot red to icy cyan!)
  const mercMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.35, 0.25) });
  const mercBulb = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), mercMat);
  mercBulb.position.set(0, 0.12, 0.075); mercBulb.layers.set(NOINK);
  const mercCol = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.0, 14), mercMat);
  mercCol.position.set(0, 0.62, 0.075); mercCol.layers.set(NOINK);
  group.add(mercBulb, mercCol);

  const setTemp = (tNorm: number) => {
    const u = Math.max(0.05, Math.min(1, tNorm));
    const h = 0.14 + u * 0.90;
    mercCol.scale.set(1, h, 1);
    mercCol.position.y = 0.15 + h * 0.5;
    // Hot (>0.45) = bright crimson/orange glow; Below 0°C (<0.4) = electric freezing cyan glow!
    const cold = Math.max(0, Math.min(1, (0.55 - u) / 0.35));
    mercMat.color.setRGB(
      2.1 * (1 - cold) + 0.32 * cold,
      0.34 * (1 - cold) + 1.85 * cold,
      0.24 * (1 - cold) + 2.45 * cold
    );
  };
  setTemp(0.95);

  group.scale.setScalar(scale);
  return { group, setTemp };
}

/** 5. 3D Two-Tier Frosted Birthday Cake with dripping glaze, colorful sprinkles & flickering HDR candles! */
export type BirthdayCakeRig = {
  group: THREE.Group;
  flames: THREE.Mesh[];
  candleLight: THREE.PointLight;
};

export function makeBirthdayCake(scale = 1): BirthdayCakeRig {
  const group = new THREE.Group();
  const stand = metal("#f2e8d8", 90);
  const cream = solid("ep2CakeCream", "#fff3db");
  const glaze = solid("ep2CakeGlaze", "#f26b8a");
  const sprinkles = [
    solid("sp1", "#ffd23f"), solid("sp2", "#4cc3f0"), solid("sp3", "#64c973"), solid("sp4", "#a86de8"),
  ];

  // Pedestal cake stand
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.12, 16), stand);
  foot.position.y = 0.06;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.04, 22), stand);
  plate.position.y = 0.14; plate.receiveShadow = true;
  group.add(foot, plate);

  // Bottom tier + pink frosting drip collar
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 22), cream);
  tier1.position.y = 0.28; tier1.castShadow = true;
  const top1 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.045, 22), glaze);
  top1.position.y = 0.40;
  group.add(tier1, top1);

  // Cute frosting drips around tier 1
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const dh = 0.06 + (i % 3) * 0.03;
    const drip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), glaze);
    drip.scale.set(0.9, dh / 0.04, 0.9);
    drip.position.set(Math.cos(a) * 0.352, 0.38 - dh * 0.35, Math.sin(a) * 0.352);
    group.add(drip);
  }

  // Top tier + whipped cream pearls + colorful sprinkles
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.20, 20), cream);
  tier2.position.y = 0.51; tier2.castShadow = true;
  const top2 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 20), glaze);
  top2.position.y = 0.61;
  group.add(tier2, top2);

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), solid("ep2Whip", "#ffffff"));
    pearl.position.set(Math.cos(a) * 0.25, 0.43, Math.sin(a) * 0.25);
    group.add(pearl);
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.014, 0.045), sprinkles[i % 4]);
    sp.position.set(Math.cos(a * 1.3) * 0.16, 0.635, Math.sin(a * 1.3) * 0.16);
    sp.rotation.y = a;
    group.add(sp);
  }

  // 5 Festive Striped Candles + Glowing HDR Animated Flames!
  const candleCols = ["#4cc3f0", "#ffd23f", "#f26b8a", "#64c973", "#a86de8"];
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const r = i === 0 ? 0.0 : 0.115;
    const cx = Math.cos(a) * r, cz = Math.sin(a) * r;
    const cdl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.15, 10), solid("ep2Cdl" + i, candleCols[i]));
    cdl.position.set(cx, 0.70, cz);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.026, 0.075, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 0.55) }) // crisp golden bloom!
    );
    flame.position.set(cx, 0.82, cz);
    flame.layers.set(NOINK);
    group.add(cdl, flame);
    flames.push(flame);
  }

  const candleLight = new THREE.PointLight("#ffbe62", 0.0, 7.5, 1.6);
  candleLight.position.set(0, 0.95, 0);
  group.add(candleLight);

  group.scale.setScalar(scale);
  return { group, flames, candleLight };
}

/** 6. Wrapped 3D Birthday Gift Box with silk ribbon & top bow */
export function makeGiftBox(w: number, h: number, d: number, boxHex: string, ribHex: string, key: string): THREE.Group {
  const g = new THREE.Group();
  const bm = solid("giftB_" + key, boxHex);
  const rm = solid("giftR_" + key, ribHex);
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bm);
  box.position.y = h / 2; box.castShadow = true; box.receiveShadow = true;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.06, d + 0.04), bm);
  lid.position.y = h + 0.02; lid.castShadow = true;
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, h + 0.06, 0.07), rm);
  r1.position.y = h / 2 + 0.02;
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, h + 0.06, d + 0.05), rm);
  r2.position.y = h / 2 + 0.02;
  // Two bow loops on top
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.022, 8, 14), rm);
    loop.position.set(s * 0.06, h + 0.09, 0);
    loop.rotation.z = s * 0.45;
    g.add(loop);
  }
  g.add(box, lid, r1, r2);
  return g;
}

/** 7. Festive Party Cup with straw (and optional comedic white salt pile for Dad!) */
export function makePartyCup(cupHex: string, salty = false, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const cm = solid("ep2Cup_" + cupHex + salty, cupHex);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.052, 0.17, 14), cm);
  cup.position.y = 0.085; cup.castShadow = true;
  const cola = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.02, 14), solid("ep2Cola", "#4a2416"));
  cola.position.y = 0.155;
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 8), solid("ep2Straw", "#ffd23f"));
  straw.position.set(0.022, 0.17, 0); straw.rotation.z = -0.22;
  g.add(cup, cola, straw);

  if (salty) {
    // Hilarious snowy mound of spilled salt floating right on top of Dad's soda!!
    const saltRim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 8, 16), solid("ep2SaltRim", "#ffffff"));
    saltRim.rotation.x = Math.PI / 2; saltRim.position.y = 0.172;
    const saltMound = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), solid("ep2SaltTop", "#ffffff"));
    saltMound.scale.set(1.1, 0.55, 1.1); saltMound.position.y = 0.175;
    g.add(saltRim, saltMound);
  }

  g.scale.setScalar(scale);
  return g;
}
