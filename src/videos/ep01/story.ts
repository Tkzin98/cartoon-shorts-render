// Episode 1 ("A Chave no Quintal") — Timeline, Shots, Gliding Cameras, Impact Kicks & DOF.
// 57.00 s (1710 frames @ 30 fps) locked tightly to ep01/voice/words.json!
export type V3 = [number, number, number];
export const FPS = 30;
export const TOTAL = 1710;

// Key story event frames (synced 0-3 frames ahead of spoken words!)
export const FLASH_AT = 211;       // Crisp white flash right after hook
export const DIG_START_F = 115;    // Dog starts digging furiously ("cachorro acabou de enterrar")
export const KEY_BURY_F = 152;     // Key gleams and plunges into Mound #3
export const SHOVEL_BAD_F = 309;   // "Péssima escolha!" -> Red X + camera kick
export const SISTER_STOP_F = 345;  // Sister steps in pointing at Mom's flower bed
export const CAP_IDEA_F = 547;     // Hero adjusts red lightning cap -> idea spark!
export const BRASS_NO_F = 636;     // Brass key ignores magnet ("não gruda no ímã")
export const STEEL_SNAP_F = 698;   // Steel ring SNAPS to magnet ("é de aço puro!")
export const FIELD_ON_F = 738;     // Magnetic field rings pulse through soil
export const MOUND1_F = 980;       // Sweep Mound #1 -> nothing
export const MOUND2_CAP_F = 1044;  // Sweep Mound #2 -> rusty bottle cap CLANKS onto magnet!
export const MOM_CORNER_F = 1100;  // Cut to Mom turning the city corner with grocery bags!
export const BACK_YARD_F = 1208;   // Cut back to yard for last mound climax!
export const KEY_PULL_F = 1248;    // BIG magnetic snap on Mound #3 ("puxa forte")
export const KEY_JUMP_F = 1280;    // Key leaps out of dirt into Hero's hand!
export const GOLDEN_F = 1339;      // Golden-hour transition ("Sua mãe vê o jardim perfeito...")
export const DAD_OUT_F = 1420;     // Dad steps onto porch with coffee mug
export const DAD_SIP_F = 1458;     // Dad sips coffee calmly
export const PUNCHLINE_F = 1580;   // "chave do portão... a do carro tava comigo"
export const END_BARK_F = 1665;    // Caramel Dog happy closing bark!

export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: "day" | "golden";
  sunAz: number;
  sunEl: number;
};

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 211, light: "day", sunAz: 68, sunEl: 46 },      // Hook: Yard, dog burying key, hero shocked
  { id: 2, a: 211, b: 502, light: "day", sunAz: 74, sunEl: 48 },    // Obvious shovel plan fails + sister protects flowers
  { id: 3, a: 502, b: 820, light: "day", sunAz: 62, sunEl: 44 },    // Cap idea + floating 3D physics demo (brass vs steel ring)
  { id: 4, a: 820, b: 1100, light: "day", sunAz: 72, sunEl: 46 },   // Giant horseshoe magnet sweeping mounds #1 & #2 (bottle cap)
  { id: 5, a: 1100, b: 1208, light: "day", sunAz: 54, sunEl: 40 },  // Cut to city corner: Mom walking with grocery bags!
  { id: 6, a: 1208, b: 1339, light: "day", sunAz: 70, sunEl: 44 },  // Last mound climax: magnetic snap + key leaps into hand!
  { id: 7, a: 1339, b: 1710, light: "golden", sunAz: 8, sunEl: 8 }, // Golden-hour finale: Mom smiles, Dad drops deadpan twist!
];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (t: number) => {
  const u = clamp01(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function shotAt(f: number): ShotDef {
  for (const s of SHOTS) if (f < s.b) return s;
  return SHOTS[SHOTS.length - 1];
}

// Smooth crossfade into the golden-hour finale (hard cuts for snappy comedy & suspense earlier!)
const XFADES: [number, number, number, number][] = [
  [1336, 1342, 6, 7],
];

export function layersAt(f: number): { id: number; alpha: number }[] {
  for (const [a, b, prev, next] of XFADES) {
    if (f >= a && f <= b) return [{ id: prev, alpha: 1 }, { id: next, alpha: smooth((f - a) / (b - a)) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
}

// Mound world positions inside Mom's flower bed (center x=0, z=2.15, depth=2.3 -> z in [1.0, 3.3])
export const MOUNDS: V3[] = [
  [-1.65, 0.14, 2.52], // #1: empty
  [-0.52, 0.14, 2.28], // #2: rusty bottle cap!
  [0.58, 0.14, 2.48],  // #3: Caramel Dog digs here -> THE KEY!
  [1.75, 0.14, 2.28],  // #4
  [-1.15, 0.14, 1.58], // #5
  [1.18, 0.14, 1.60],  // #6
];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };

export function camAt(id: number, f: number): Cam {
  // Impact flip-shakes decaying over 7 frames on punch moments!
  let kx = 0, ky = 0, kr = 0;
  for (const [kf, mag] of [
    [SHOVEL_BAD_F, 1.0],
    [STEEL_SNAP_F, 0.65],
    [MOUND2_CAP_F, 0.85],
    [KEY_PULL_F, 1.25],
  ] as const) {
    if (f >= kf && f < kf + 8) {
      const k = f - kf;
      const amp = Math.pow(0.66, k) * mag;
      const s = k % 2 === 0 ? 1 : -1;
      kx += s * 0.11 * amp;
      ky -= s * 0.075 * amp;
      kr += s * 0.042 * amp;
    }
  }

  if (id === 1) {
    // Hook: establish sunny family house + blue car + yard, push cleanly into Dog digging Mound #3 & Hero shocked!
    const t = smooth(f / 210);
    return {
      pos: lerp3([1.9, 3.05, 13.6], [0.15, 2.02, 9.85], t),
      look: lerp3([-0.25, 1.75, 1.2], [0.08, 1.25, 2.85], t),
      fov: lerp(46, 44, t),
      roll: lerp(-0.025, 0.022, t),
    };
  }

  if (id === 2) {
    // Failed shovel plan -> Sister jumps in protecting the bright flower bed
    const t = smooth((f - 211) / 290);
    const p = lerp3([-0.85, 2.08, 10.6], [0.08, 1.92, 9.45], t);
    const l = lerp3([-0.22, 1.32, 3.0], [0.02, 1.22, 3.05], t);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.35, l[1] + ky * 0.35, l[2]],
      fov: lerp(44, 42, t),
      roll: lerp(0.025, -0.022, t) + kr,
    };
  }

  if (id === 3) {
    // Idea spark on red cap -> close-up on Hero, Sister + floating 3D Brass Key vs Steel Ring + Magnet demo!
    const t1 = smooth((f - 502) / 105);
    const t2 = smooth((f - 607) / 210);
    const pA = lerp3([-0.55, 2.02, 9.4], [-0.15, 1.98, 8.6], t1);
    const p = lerp3(pA, [0.08, 2.06, 8.2], t2);
    const lA = lerp3([-0.15, 1.38, 3.1], [0.0, 1.55, 3.25], t1);
    const l = lerp3(lA, [0.02, 1.62, 3.35], t2);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.3, l[1] + ky * 0.3, l[2]],
      fov: lerp(43, 41, t2),
      roll: lerp(-0.02, 0.022, t2) + kr,
    };
  }

  if (id === 4) {
    // Giant horseshoe magnet sweeping over Mound #1 and Mound #2 (bottle cap false alarm!)
    const t = smooth((f - 820) / 279);
    const p = lerp3([-1.75, 2.25, 10.5], [-0.32, 1.96, 9.25], t);
    const l = lerp3([-1.25, 1.15, 2.85], [-0.42, 1.16, 2.75], t);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.35, l[1] + ky * 0.35, l[2]],
      fov: lerp(44, 42, t),
      roll: lerp(-0.025, 0.028, t) + kr,
    };
  }

  if (id === 5) {
    // Dramatic suspense cut to the Sunny City Corner: Mom walking toward the house with grocery bags + Bakery & Clock Tower!
    const t = smooth((f - 1100) / 107);
    return {
      pos: lerp3([12.2, 2.12, 13.8], [11.4, 1.92, 12.1], t),
      look: lerp3([14.8, 1.58, 5.2], [12.8, 1.52, 5.4], t),
      fov: lerp(44, 41, t),
      roll: lerp(-0.038, 0.032, t),
    };
  }

  if (id === 6) {
    // Climax at Mound #3: magnet glides low, BIG SNAP, key vaults out of dirt into Hero's hand!
    const t = smooth((f - 1208) / 130);
    const p = lerp3([0.85, 2.08, 10.2], [0.22, 1.88, 8.75], t);
    const l = lerp3([0.35, 1.15, 2.9], [0.22, 1.32, 2.95], t);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.4, l[1] + ky * 0.4, l[2]],
      fov: lerp(44, 41, t),
      roll: lerp(0.028, -0.022, t) + kr,
    };
  }

  // Shot 7: Golden-Hour Finale! Starts on Mom smiling at the intact garden, pulls gently to frame ENTIRE FAMILY + Dad on Porch!
  const t1 = smooth((f - 1339) / 100);
  const t2 = smooth((f - 1445) / 260);
  const pA = lerp3([1.25, 2.15, 11.4], [0.32, 2.18, 10.8], t1);
  const p = lerp3(pA, [-0.12, 2.25, 10.2], t2);
  const lA = lerp3([0.35, 1.35, 2.9], [0.10, 1.58, 1.4], t1);
  const l = lerp3(lA, [0.05, 1.62, 1.1], t2);
  return {
    pos: p,
    look: l,
    fov: lerp(45, 43, t2),
    roll: lerp(-0.018, 0.022, t2),
  };
}

export function dofAt(f: number): { cInf: number; focus?: (f: number) => V3 } {
  if (f < 211) return { cInf: lerp(3, 8, smooth(f / 210)), focus: () => [0.1, 1.1, 2.85] };
  if (f < 502) return { cInf: 8, focus: () => [0.0, 1.25, 3.2] };
  if (f < 820) return { cInf: 12, focus: () => [0.0, 1.6, 3.45] };
  if (f < 1100) return { cInf: 9, focus: () => [-0.7, 1.1, 2.8] };
  if (f < 1208) return { cInf: 8, focus: (fr) => [lerp(15.2, 12.2, smooth((fr - 1100) / 107)), 1.35, 5.85] };
  if (f < 1339) return { cInf: 10, focus: () => [0.35, 1.15, 2.9] };
  return { cInf: 6, focus: (fr) => lerp3([0.3, 1.3, 3.1], [-0.1, 1.6, 0.8], smooth((fr - 1410) / 130)) };
}
