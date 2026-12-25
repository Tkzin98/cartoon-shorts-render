// Exclusive custom 3D props for Episode 1 ("A Chave no Quintal"):
// 1. Brass Key + Shiny Steel Split Ring (visually distinct brass key vs magnetic steel ring!)
// 2. Classic Giant Red Horseshoe Magnet with silver poles & animated magnetic field rings
// 3. Fresh Dirt Mounds + Mom's Colorful Flower Bed (high visual stakes!)
// 4. Garden Shovel (the failed obvious plan)
// 5. Rusty Bottle Cap (comedic false alarm on Mound #2)
// 6. Kraft Grocery Bags (baguette + veggies peeking out for Mom)
// 7. White Picket Garden Fence framing the front yard
import * as THREE from "three";
import { lam } from "../bridge/build";
import { twoTone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";

const solid = (key: string, hex: string) => lam(key, () => ({ color: hex }));
const metal = (hex: string, shininess = 85) =>
  twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#f2f6ff", shininess }), 0.28);

/** 1. Brass Car/Gate Key + Thick Shiny Steel Keyring (clearly distinguishes brass vs steel!) */
export function makeKeyWithRing(scale = 1, withRing = true): THREE.Group {
  const g = new THREE.Group();
  const brass = metal("#e3b642", 95);
  const steel = metal("#d4dde8", 110);
  const tagRed = solid("ep1KeyTag", "#e03530");

  // Brass bow (head of key)
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 10, 18), brass);
  bow.position.set(0, 0.26, 0);
  const bowFill = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 14), brass);
  bowFill.rotation.x = Math.PI / 2;
  bowFill.position.set(0, 0.26, 0);
  // Key shaft & teeth
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.36, 0.042), brass);
  shaft.position.set(0, -0.04, 0);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.042), brass);
  t1.position.set(0.075, -0.06, 0);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.048, 0.042), brass);
  t2.position.set(0.065, -0.14, 0);
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.042), brass);
  t3.position.set(0.08, -0.21, 0);

  g.add(bow, bowFill, shaft, t1, t2, t3);

  if (withRing) {
    // Prominent Shiny STEEL Split Ring on top (the magnetic hero!)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.032, 10, 22), steel);
    ring.position.set(0, 0.50, 0);
    ring.rotation.y = 0.25;

    // Little red lightning charm tag hanging off the steel ring
    const charm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.18, 0.035), tagRed);
    charm.position.set(-0.18, 0.44, 0.02);
    charm.rotation.z = 0.28;
    g.add(ring, charm);
  }

  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  g.scale.setScalar(scale);
  return g;
}

/** 2. Giant Classic Red Horseshoe Magnet ("U") with Silver Tips + String Eyelet + Field Rings */
export function makeHorseshoeMagnet(scale = 1): { group: THREE.Group; fieldRings: THREE.Mesh[] } {
  const g = new THREE.Group();
  const red = solid("ep1MagRed", "#e03530");
  const silver = metal("#dce4ee", 110);

  // Curved top U-arch (semicircle torus)
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.082, 12, 24, Math.PI), red);
  arch.position.set(0, 0.16, 0);
  g.add(arch);

  // Left & right red legs going down
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.28, 14), red);
    leg.position.set(sx * 0.24, 0.02, 0);
    g.add(leg);
    // Shiny silver magnetic pole tips at bottom
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 14), silver);
    tip.position.set(sx * 0.24, -0.18, 0);
    g.add(tip);
  }

  // Brass loop on top for tying the string
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 14), metal("#e3b642", 80));
  loop.position.set(0, 0.48, 0);
  g.add(loop);

  // Animated glowing cyan magnetic field rings (underneath poles, NOINK + HDR for subtle bloom!)
  const fieldRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.24 + i * 0.13, 0.018, 8, 28),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.55, 1.85, 2.35),
        transparent: true,
        opacity: 0.72 - i * 0.18,
      })
    );
    r.rotation.x = Math.PI / 2;
    r.position.set(0, -0.28 - i * 0.12, 0);
    r.layers.set(NOINK);
    r.visible = false;
    g.add(r);
    fieldRings.push(r);
  }

  g.traverse((o) => { if ((o as THREE.Mesh).isMesh && !fieldRings.includes(o as THREE.Mesh)) o.castShadow = true; });
  g.scale.setScalar(scale);
  return { group: g, fieldRings };
}

/** 3. Freshly Dug Dirt Mound (organic clumped soil mound) */
export function makeDirtMound(seed = 1, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const dirtDark = solid("ep1DirtD", "#6b482e");
  const dirtMid = solid("ep1DirtM", "#855b3a");
  const dirtLight = solid("ep1DirtL", "#9c6e49");

  const main = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), dirtMid);
  main.scale.set(1.15, 0.56, 1.05);
  main.position.y = 0.14;
  main.castShadow = true; main.receiveShadow = true;
  g.add(main);

  // Scattered dirt clods around the base
  const clods: [number, number, number, number, THREE.Material][] = [
    [-0.36, 0.06, 0.24, 0.11, dirtDark],
    [0.34, 0.07, 0.28, 0.12, dirtLight],
    [0.18, 0.05, -0.35, 0.09, dirtDark],
    [-0.24, 0.05, -0.30, 0.10, dirtLight],
    [0.05, 0.34, 0.06, 0.14, dirtDark],
  ];
  for (let i = 0; i < clods.length; i++) {
    const [cx, cy, cz, cr, mat] = clods[i];
    const ang = seed * 1.7 + i * 1.1;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 0), mat);
    m.position.set(cx * Math.cos(ang) - cz * Math.sin(ang), cy, cx * Math.sin(ang) + cz * Math.cos(ang));
    m.scale.set(1.1, 0.72, 1.0);
    m.castShadow = true;
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

/** 4. Mom's Precious Flower Bed (brick border, soil, lush stems & colorful blossoms!) */
export function makeFlowerBed(width = 7.4, depth = 3.2): THREE.Group {
  const g = new THREE.Group();
  const brick = solid("ep1BedBrick", "#b8553b");
  const soil = solid("ep1BedSoil", "#5e3e28");
  const stem = solid("ep1Stem", "#3d8546");
  const center = solid("ep1FlwCtr", "#ffd23f");
  const petals = [
    solid("ep1FlwRed", "#e84a5f"),
    solid("ep1FlwYel", "#f6c945"),
    solid("ep1FlwPur", "#9c6ade"),
    solid("ep1FlwPnk", "#f2789f"),
    solid("ep1FlwOrg", "#f28c38"),
  ];

  // Soil patch
  const bed = new THREE.Mesh(new THREE.BoxGeometry(width - 0.28, 0.16, depth - 0.28), soil);
  bed.position.y = 0.08; bed.receiveShadow = true;
  g.add(bed);

  // Brick border rails
  const fb = new THREE.Mesh(new THREE.BoxGeometry(width, 0.24, 0.18), brick);
  fb.position.set(0, 0.12, depth / 2); fb.castShadow = true; fb.receiveShadow = true;
  const bb = fb.clone(); bb.position.z = -depth / 2;
  const lb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, depth), brick);
  lb.position.set(-width / 2, 0.12, 0); lb.castShadow = true;
  const rb = lb.clone(); rb.position.x = width / 2;
  g.add(fb, bb, lb, rb);

  // Rows of bright flowers along front/back edges (leaving clear center lane for the 6 dirt mounds!)
  const flowerPos: [number, number, number][] = [];
  for (let i = 0; i < 11; i++) {
    const fx = -width / 2 + 0.55 + (i / 10) * (width - 1.1);
    flowerPos.push([fx, -depth / 2 + 0.42, i % petals.length]);
    if (i % 2 === 0) flowerPos.push([fx + 0.15, depth / 2 - 0.38, (i + 2) % petals.length]);
  }
  for (const [fx, fz, ci] of flowerPos) {
    const fg = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.42, 6), stem);
    st.position.y = 0.21;
    const lf1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), stem);
    lf1.scale.set(1.5, 0.4, 0.7); lf1.position.set(0.08, 0.16, 0); lf1.rotation.z = 0.4;
    const lf2 = lf1.clone(); lf2.position.set(-0.08, 0.22, 0); lf2.rotation.z = -0.4;
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), petals[ci]);
    hd.scale.set(1.15, 0.65, 1.15); hd.position.y = 0.45;
    const ct = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), center);
    ct.position.y = 0.50;
    fg.add(st, lf1, lf2, hd, ct);
    fg.position.set(fx, 0.14, fz);
    g.add(fg);
  }
  return g;
}

/** 5. Garden Shovel (wooden handle + metal scoop blade) */
export function makeShovel(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const wood = solid("ep1ShovWood", "#b87e4b");
  const grip = solid("ep1ShovGrip", "#e03530");
  const blade = metal("#96a3b3", 70);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.05, 8), wood);
  handle.position.y = 0.62;
  const dGrip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.055), grip);
  dGrip.position.y = 1.16;
  const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.045), blade);
  scoop.position.set(0, 0.14, 0.02);
  scoop.rotation.x = 0.12;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 4), blade);
  tip.rotation.z = Math.PI; tip.rotation.y = Math.PI / 4;
  tip.scale.set(1.3, 1.0, 0.25);
  tip.position.set(0, -0.06, 0.04);

  g.add(handle, dGrip, scoop, tip);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  g.scale.setScalar(scale);
  return g;
}

/** 6. Rusty Bottle Cap (comedic false alarm pulled out of Mound #2!) */
export function makeBottleCap(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const rust = solid("ep1Rust", "#a34c2a");
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.045, 14), rust);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 6, 14), metal("#7d4128", 40));
  rim.rotation.x = Math.PI / 2; rim.position.y = -0.015;
  g.add(cap, rim);
  g.scale.setScalar(scale);
  return g;
}

/** 7. Kraft Grocery Bags with Baguette, Greens & Carrot peeking out (for Mom returning!) */
export function makeGroceryBags(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const paper = solid("ep1BagPaper", "#cfa26e");
  const paper2 = solid("ep1BagPaper2", "#bf915c");
  const bread = solid("ep1Bread", "#e0a54b");
  const lettuce = solid("ep1Lettuce", "#52a84a");
  const carrot = solid("ep1Carrot", "#eb6e26");

  // Main bag
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.24), paper);
  b1.position.set(0, 0.23, 0);
  // Baguette sticking out
  const bagu = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.42, 10), bread);
  bagu.position.set(-0.08, 0.54, 0.02); bagu.rotation.z = 0.22;
  // Lettuce head peeking out
  const let1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), lettuce);
  let1.position.set(0.09, 0.50, -0.02);
  // Carrot sticking out
  const car = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.24, 8), carrot);
  car.position.set(0.02, 0.52, 0.05); car.rotation.z = -0.25;

  // Second slightly tilted bag beside it
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.40, 0.22), paper2);
  b2.position.set(0.34, 0.20, -0.04); b2.rotation.y = -0.2;

  g.add(b1, bagu, let1, car, b2);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  g.scale.setScalar(scale);
  return g;
}

/** 8. White Picket Fence Segment (framing the family front yard cleanly!) */
export function makePicketFence(length = 8.0): THREE.Group {
  const g = new THREE.Group();
  const white = solid("ep1FenceW", "#f7f4ec");
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(length, 0.09, 0.06), white);
  r1.position.set(0, 0.34, 0);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(length, 0.09, 0.06), white);
  r2.position.set(0, 0.84, 0);
  g.add(r1, r2);
  const count = Math.max(3, Math.floor(length / 0.34));
  for (let i = 0; i <= count; i++) {
    const px = -length / 2 + (i / count) * length;
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.02, 0.05), white);
    picket.position.set(px, 0.51, 0.03);
    picket.castShadow = true;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.14, 4), white);
    tip.rotation.y = Math.PI / 4; tip.scale.set(1, 1, 0.36);
    tip.position.set(px, 1.09, 0.03);
    g.add(picket, tip);
  }
  return g;
}
