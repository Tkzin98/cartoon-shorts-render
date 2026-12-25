// Reusable Family Pet (2D cartoon dog in Pen/plum-ink style) + Daily 3D Props
// (smartphone, backpack, gamepad, coffee mug, hardcover book, laptop).
import * as THREE from "three";
import { Pen, INK, blobPts, thickAngle } from "../videos/bridge/toon";
import { lam } from "../videos/bridge/build";
import { twoTone } from "../videos/bridge/shade";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const solid = (key: string, hex: string) => lam(key, () => ({ color: hex }));
const metal = (hex: string) =>
  twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#eef2ff", shininess: 80 }), 0.25);

// =========================================================================
// 1. FAMILY PET — "Caramelo / Pipoca" (adorable caramel beagle-mutt with red collar & gold tag!)
// Design space: 600 x 1000 units (paws at y = 975) so it drops right into any scene at true scale!
// =========================================================================
export type DogPose = "sit" | "happy" | "bark" | "walk_a" | "walk_b";

export function drawDog(p: Pen, pose: DogPose = "happy", light = rad(-120)) {
  const fur = "#d99b52";
  const furSh = "#ad7234";
  const belly = "#f7ead4";
  const earCol = "#7a4924";
  const collar = "#e03530";
  const tag = "#ffd23f";
  const ol = 10.5;
  const thick = thickAngle(light);

  const isWalk = pose === "walk_a" || pose === "walk_b";
  const tailWag = pose === "happy" || pose === "walk_a" ? -0.35 : pose === "bark" ? -0.55 : 0.1;

  // Wagging tail behind body
  const tailBase: P2 = [375, 790];
  const tailTip: P2 = [455 + Math.sin(tailWag) * 28, 705 + Math.cos(tailWag) * 18];
  p.line([tailBase, [422, 755], tailTip], fur, 24, true);
  p.dot(tailTip[0], tailTip[1], 14, belly);

  // Back legs
  if (isWalk) {
    const a = pose === "walk_a";
    p.line([[348, 845], [a ? 388 : 326, 955]], furSh, 22, true);
    p.ell(a ? 378 : 316, 962, 22, 13, belly, 7);
    p.line([[238, 845], [a ? 196 : 262, 955]], furSh, 22, true);
    p.ell(a ? 186 : 252, 962, 22, 13, belly, 7);
  } else {
    // Cute seated hind haunch
    p.ell(355, 895, 52, 62, furSh, ol * 0.9);
    p.ell(336, 958, 30, 16, belly, 7.5);
  }

  // Plump caramel body
  const bodyB = { a: isWalk ? 104 : 88, b: isWalk ? 66 : 86, nTop: 2.0, nBot: 2.2, egg: 0.08, asym: 0, rot: 0, noise: 0.006, seed: 91 };
  const bodyPts = blobPts(305, isWalk ? 830 : 855, bodyB, 56);
  p.gradFill(bodyPts, fur, furSh, light, 0.35);
  p.clip(bodyPts, () => {
    // Cream chest & belly patch
    p.ell(258, isWalk ? 855 : 865, 58, 66, belly, 0);
    // Cute brown saddle spot on back
    p.ell(348, isWalk ? 790 : 835, 52, 36, earCol, 0);
  });
  p.inkRing(bodyPts, ol, thick, 0.42);

  // Front legs
  if (isWalk) {
    const a = pose === "walk_a";
    p.line([[258, 855], [a ? 222 : 284, 955]], fur, 22, true);
    p.ell(a ? 212 : 274, 962, 22, 13, belly, 7);
    p.line([[332, 855], [a ? 364 : 306, 955]], fur, 22, true);
    p.ell(a ? 354 : 296, 962, 22, 13, belly, 7);
  } else {
    p.line([[252, 855], [242, 955]], fur, 23, true);
    p.line([[298, 855], [302, 955]], fur, 23, true);
    p.ell(234, 962, 24, 14, belly, 7.5);
    p.ell(296, 962, 24, 14, belly, 7.5);
  }

  // Red collar matching protagonist's cap + golden tag!
  const cx = isWalk ? 236 : 268, cy = isWalk ? 785 : 776;
  p.stroke([[cx - 46, cy + 6], [cx + 46, cy + 6]], 24, INK);
  p.stroke([[cx - 44, cy + 6], [cx + 44, cy + 6]], 14, collar);
  p.ell(cx - 12, cy + 28, 15, 15, tag, 5.5);

  // Big expressive bean head!
  const hx = isWalk ? 222 : 262, hy = isWalk ? 700 : 684;
  // Back floppy ear
  p.ell(hx + 72, hy + 10, 32, 62, earCol, ol * 0.9, 0, 360, -18);

  const headB = { a: 84, b: 78, nTop: 1.8, nBot: 2.3, egg: -0.08, asym: -0.08, rot: rad(pose === "bark" ? -12 : -4), noise: 0.005, seed: 95 };
  const hp = blobPts(hx, hy, headB, 64);
  p.shadedFill(hp, fur, furSh, light, 84, 0.42, 0.95, 1.24);
  p.clip(hp, () => {
    // Cute white blaze & snout patch
    p.ell(hx - 24, hy + 26, 52, 42, belly, 0);
    p.ell(hx - 46, hy - 14, 34, 30, earCol, 0); // eye patch!
  });
  p.inkRing(hp, ol, thick, 0.44);

  // Front floppy ear
  p.ell(hx + 66, hy + 24, 30, 58, earCol, ol * 0.9, 0, 360, -10);

  // Snout nose & expressive eyes + tongue!
  if (pose === "happy") {
    p.arc(hx - 46, hy - 12, 13, 10, 200, 340, 7.5);
    p.arc(hx + 4, hy - 12, 13, 10, 200, 340, 7.5);
  } else {
    p.ell(hx - 46, hy - 14, 9, 12, INK, 0);
    p.ell(hx + 4, hy - 14, 9, 12, INK, 0);
  }
  // Cute dark glossy dog nose
  p.ell(hx - 26, hy + 14, 18, 13, INK, 0);
  // Mouth & happy pink tongue!
  if (pose === "bark") {
    p.ell(hx - 24, hy + 46, 22, 22, "#5a1e28", 7);
    p.ell(hx - 24, hy + 56, 13, 10, "#e86e78", 0);
  } else if (pose === "happy" || isWalk) {
    p.arc(hx - 36, hy + 30, 12, 10, 10, 170, 6.5);
    p.arc(hx - 12, hy + 30, 12, 10, 10, 170, 6.5);
    // Happy panting pink tongue
    p.ell(hx - 24, hy + 50, 13, 20, "#e86e78", 6);
  } else {
    p.arc(hx - 36, hy + 30, 12, 9, 10, 170, 6.5);
    p.arc(hx - 12, hy + 30, 12, 9, 10, 170, 6.5);
  }
}

// =========================================================================
// 2. DAILY 3D PROPS (sized generously for crisp showcase & easy scaling)
// =========================================================================

/** Smartphone with glowing HDR screen & red bumper case */
export function makeSmartphone(): THREE.Group {
  const g = new THREE.Group();
  const caseM = solid("phCase", "#e03530");
  const bodyM = metal("#242834");
  const screenM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.05, 1.35) });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.055), caseM);
  body.castShadow = true;
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.64, 0.06), bodyM);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.56), screenM);
  screen.position.z = 0.032;
  // Camera bump on back
  const cam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.025), bodyM);
  cam.position.set(-0.08, 0.22, -0.032);
  g.add(body, bezel, screen, cam);
  g.position.y = 0.34;
  return g;
}

/** Hero's Navy & Gold Explorer Backpack */
export function makeBackpack(): THREE.Group {
  const g = new THREE.Group();
  const bagM = solid("bpMain", "#2d4363");
  const pocketM = solid("bpPock", "#21324c");
  const accentM = solid("bpAcc", "#ffd23f");
  const strapM = solid("bpStrap", "#4a3326");

  const main = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.30), bagM);
  main.position.y = 0.38; main.castShadow = true;
  const topRound = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.56, 12), bagM);
  topRound.rotation.z = Math.PI / 2; topRound.position.y = 0.72;
  const frontPock = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, 0.14), pocketM);
  frontPock.position.set(0, 0.24, 0.18); frontPock.castShadow = true;
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.15), accentM);
  zip.position.set(0, 0.36, 0.185);
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), accentM);
  patch.position.set(0, 0.58, 0.155);
  // Top carry loop
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 14, Math.PI), strapM);
  loop.position.set(0, 0.84, 0);
  g.add(main, topRound, frontPock, zip, patch, loop);
  return g;
}

/** Classic Colorful Gamepad Controller */
export function makeGamepad(): THREE.Group {
  const g = new THREE.Group();
  const shell = solid("gpShell", "#343a4a");
  const grip = solid("gpGrip", "#262b38");
  const dpadM = solid("gpDpad", "#e6e8ee");

  const center = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.34), shell);
  center.position.y = 0.14; center.castShadow = true;
  g.add(center);
  for (const sx of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.38, 12), grip);
    handle.rotation.x = Math.PI / 2; handle.rotation.z = sx * 0.28;
    handle.position.set(sx * 0.28, 0.12, 0.12); handle.castShadow = true;
    g.add(handle);
  }
  // D-pad on left
  const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.045), dpadM);
  d1.position.set(-0.16, 0.23, -0.02);
  const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.14), dpadM);
  d2.position.set(-0.16, 0.23, -0.02);
  g.add(d1, d2);
  // 4 colorful action buttons on right!
  const btns: [number, number, string][] = [
    [0.16, -0.08, "#ffd23f"], [0.16, 0.04, "#3b82f6"], [0.10, -0.02, "#8a5ec9"], [0.22, -0.02, "#e03530"],
  ];
  for (const [bx, bz, col] of btns) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 10), solid("gb" + col, col));
    b.position.set(bx, 0.23, bz); g.add(b);
  }
  return g;
}

/** Cozy Ceramic Coffee Mug */
export function makeMug(hex = "#d96638"): THREE.Group {
  const g = new THREE.Group();
  const mugM = solid("mug" + hex, hex);
  const coffeeM = solid("mugCof", "#4a2c1c");
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.34, 16), mugM);
  cup.position.y = 0.17; cup.castShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16), coffeeM);
  top.position.y = 0.335;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.026, 8, 16, Math.PI), mugM);
  handle.rotation.z = -Math.PI / 2; handle.position.set(0.15, 0.17, 0);
  g.add(cup, top, handle);
  return g;
}

/** Stack of 2 Hardcover Storybooks */
export function makeBookStack(): THREE.Group {
  const g = new THREE.Group();
  const pages = solid("bkPag", "#faf5ea");
  const makeOne = (col: string, y: number, ry: number) => {
    const b = new THREE.Group();
    const cov = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.11, 0.40), solid("bkC" + col, col));
    cov.castShadow = true;
    const pag = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.08, 0.36), pages);
    pag.position.x = 0.025;
    b.add(cov, pag);
    b.position.y = y; b.rotation.y = ry;
    g.add(b);
  };
  makeOne("#356396", 0.055, 0.08);
  makeOne("#e03530", 0.165, -0.22);
  return g;
}

/** Open Creator Laptop with glowing HDR screen */
export function makeLaptop(): THREE.Group {
  const g = new THREE.Group();
  const alu = metal("#cfd5e0");
  const keys = solid("lpKey", "#2b303c");
  const screenM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 1.1, 1.4) });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.46), alu);
  base.position.y = 0.02; base.castShadow = true;
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.015, 0.24), keys);
  kb.position.set(0, 0.045, -0.05);
  const lid = new THREE.Group();
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.03), alu);
  back.position.set(0, 0.22, 0); back.castShadow = true;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.36), screenM);
  scr.position.set(0, 0.22, 0.018);
  lid.add(back, scr);
  lid.position.set(0, 0.03, -0.22); lid.rotation.x = -0.24;
  g.add(base, kb, lid);
  return g;
}
