// Episode 2 ("Operação Festa Surpresa") — Timeline, 7 Shots, Gliding Cameras, Kicks & DOF.
// 60.50 s (1815 frames @ 30 fps) locked precisely to ep02/voice/words.json!
export type V3 = [number, number, number];
export const FPS = 30;
export const TOTAL = 1815;

export const FLASH_AT = 236;       // Crisp flash right after "fervendo de quentes!"
export const FREEZER_OPEN_F = 258; // Hero sprints to fridge & opens freezer
export const SISTER_BLOCK_F = 340; // Sister steps in blocking freezer door!
export const IDEA_F = 605;         // "acende a ideia" -> lightbulb spark + sparkling eyes!
export const ICE_IN_F = 688;       // Ice cubes splash into stainless steel bowl
export const SALT_POUR_F = 738;    // Hero pours salt shaker into ice water!
export const THERMO_DROP_F = 850;  // 3D Thermometer plunges below 0°C -> -10°C!
export const SPIN_START_F = 1096;  // Rapid can spinning montage!
export const FROST_WIN_F = 1230;   // Cans come out sparkling frosty cold!
export const DOORBELL_F = 1280;    // "A campainha toca!" -> cut to party room
export const LIGHTS_OFF_F = 1315;  // "Luzes apagadas, velas acesas" -> cozy candlelight!
export const MOM_DOOR_F = 1388;    // Front door swings open -> Mom enters!
export const SURPRISE_F = 1418;    // "SURPRESA!" -> lights up, confetti burst, Mom teary-eyed!
export const TOAST_F = 1495;       // Whole family toasts happily around Birthday Cake!
export const DAD_SIP_F = 1568;     // Dad takes confident big gulp!
export const DAD_CRINGE_F = 1618;  // "congela na pior careta da história!" -> Impact kick + cringe face!
export const DOG_REVEAL_F = 1665;  // Reveal Caramel Dog beside knocked-over salt shaker!

export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: "day" | "golden";
  sunAz: number;
  sunEl: number;
};

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 236, light: "day", sunAz: 62, sunEl: 42 },      // Hook: Panic at Kitchen Island with steaming hot sodas
  { id: 2, a: 236, b: 498, light: "day", sunAz: 55, sunEl: 40 },    // Failed plan: Hero runs to open glowing freezer, Sister blocks it!
  { id: 3, a: 498, b: 645, light: "day", sunAz: 66, sunEl: 44 },    // Idea beat: Hero spots salt shaker on counter -> lightbulb spark!
  { id: 4, a: 645, b: 1075, light: "day", sunAz: 60, sunEl: 44 },   // Science trick: Ice + water + pouring salt + giant 3D Thermometer drop!
  { id: 5, a: 1075, b: 1278, light: "day", sunAz: 64, sunEl: 46 },  // Action spin montage -> frosty glowing cans victory!
  { id: 6, a: 1278, b: 1495, light: "golden", sunAz: 25, sunEl: 16 }, // Candlelit darkened party room -> Mom opens door -> Confetti SURPRESA!
  { id: 7, a: 1495, b: 1815, light: "day", sunAz: 50, sunEl: 38 },  // Warm festive toast -> Dad's legendary salty cringe -> Guilty Caramelo!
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

const XFADES: [number, number, number, number][] = [
  [1275, 1281, 5, 6],
];

export function layersAt(f: number): { id: number; alpha: number }[] {
  for (const [a, b, prev, next] of XFADES) {
    if (f >= a && f <= b) return [{ id: prev, alpha: 1 }, { id: next, alpha: smooth((f - a) / (b - a)) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
}

export type Cam = { pos: V3; look: V3; fov: number; roll: number };

export function camAt(id: number, f: number): Cam {
  // Punchy impact flip-shakes on comedic/dramatic hits!
  let kx = 0, ky = 0, kr = 0;
  for (const [kf, mag] of [
    [SISTER_BLOCK_F, 0.95],
    [FROST_WIN_F, 0.80],
    [SURPRISE_F, 0.90],
    [DAD_CRINGE_F, 1.35],
  ] as const) {
    if (f >= kf && f < kf + 8) {
      const k = f - kf;
      const amp = Math.pow(0.65, k) * mag;
      const s = k % 2 === 0 ? 1 : -1;
      kx += s * 0.095 * amp;
      ky -= s * 0.068 * amp;
      kr += s * 0.044 * amp;
    }
  }

  if (id === 1) {
    // Wide festive kitchen/living room establish -> glide cleanly to Hero, Sister & 4 steaming cans on sleek island!
    const t = smooth(f / 235);
    return {
      pos: lerp3([0.35, 1.98, 6.25], [-1.08, 1.54, 4.45], t),
      look: lerp3([-0.55, 1.25, -1.15], [-1.08, 1.18, -1.05], t),
      fov: lerp(48, 46, t),
      roll: lerp(-0.018, 0.02, t),
    };
  }

  if (id === 2) {
    // Fridge/Freezer corner (-4.85, -3.45): Hero rushes in, Sister blocks open glowing freezer!
    const t = smooth((f - 236) / 261);
    const p = lerp3([-2.25, 1.72, 2.85], [-3.45, 1.56, 2.35], t);
    const l = lerp3([-4.05, 1.25, -2.20], [-4.22, 1.25, -2.35], t);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.3, l[1] + ky * 0.3, l[2]],
      fov: lerp(47, 45, t),
      roll: lerp(0.022, -0.02, t) + kr,
    };
  }

  if (id === 3) {
    // Hero spots salt shaker on sleek island -> bright lightbulb idea beat (full-body visible!)
    const t = smooth((f - 498) / 146);
    return {
      pos: lerp3([-1.05, 1.56, 4.35], [-1.14, 1.50, 3.92], t),
      look: lerp3([-1.10, 1.20, -1.05], [-1.12, 1.22, -1.05], t),
      fov: lerp(46, 45, t),
      roll: lerp(-0.02, 0.018, t),
    };
  }

  if (id === 4) {
    // Kitchen Island Science Showcase: Full-body Hero & Sister + Ice Bowl + Pouring Salt + 3D Thermometer!
    const t1 = smooth((f - 645) / 170);
    const t2 = smooth((f - 815) / 255);
    const pA = lerp3([-1.06, 1.58, 4.55], [-1.08, 1.56, 4.28], t1);
    const p = lerp3(pA, [-1.08, 1.62, 4.42], t2);
    const lA = lerp3([-1.08, 1.20, -1.12], [-1.08, 1.24, -1.12], t1);
    const l = lerp3(lA, [-1.08, 1.32, -1.12], t2);
    return {
      pos: p,
      look: l,
      fov: lerp(47, 46, t2),
      roll: lerp(-0.016, 0.018, t2),
    };
  }

  if (id === 5) {
    // Action spin montage -> frosty glowing cans victory jump + full thermometer!
    const t = smooth((f - 1075) / 202);
    const p = lerp3([-1.06, 1.58, 4.42], [-1.08, 1.54, 4.18], t);
    const l = lerp3([-1.08, 1.26, -1.12], [-1.08, 1.30, -1.12], t);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.3, l[1] + ky * 0.3, l[2]],
      fov: lerp(46, 45, t),
      roll: lerp(0.02, -0.02, t) + kr,
    };
  }

  if (id === 6) {
    // Party Living Room: Glowing Birthday Cake + Fairy Lights + Hinged Red Front Door + Mom entering unobstructed!
    const t = smooth((f - 1278) / 216);
    const p = lerp3([2.65, 1.70, 4.78], [2.72, 1.62, 4.30], t);
    const l = lerp3([2.72, 1.22, -1.65], [2.74, 1.22, -1.55], t);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.35, l[1] + ky * 0.35, l[2]],
      fov: lerp(48, 46, t),
      roll: lerp(-0.018, 0.02, t) + kr,
    };
  }

  // Shot 7: Joyful Toast -> Dad's Full-Body Salty Cringe + Spilled Salt -> Guilty Caramelo reveal!
  const t1 = smooth((f - 1495) / 115);
  const t2 = smooth((f - 1630) / 170);
  const pA = lerp3([2.55, 1.66, 4.55], [2.46, 1.58, 4.12], t1);
  const p = lerp3(pA, [2.56, 1.56, 4.22], t2);
  const lA = lerp3([2.58, 1.18, -1.15], [2.46, 1.15, -1.05], t1);
  const l = lerp3(lA, [2.56, 1.12, -0.95], t2);
  return {
    pos: [p[0] + kx, p[1] + ky, p[2]],
    look: [l[0] + kx * 0.38, l[1] + ky * 0.38, l[2]],
    fov: lerp(47, 45, t1),
    roll: lerp(-0.015, 0.02, t2) + kr,
  };
}

export function dofAt(f: number): { cInf: number; focus?: (f: number) => V3 } {
  if (f < 236) return { cInf: lerp(3, 8, smooth(f / 235)), focus: () => [-1.08, 1.18, -1.05] };
  if (f < 498) return { cInf: 8, focus: () => [-4.15, 1.25, -2.25] };
  if (f < 645) return { cInf: 10, focus: () => [-1.10, 1.22, -1.05] };
  if (f < 1075) return { cInf: 9, focus: () => [-1.08, 1.28, -1.12] };
  if (f < 1278) return { cInf: 9, focus: () => [-1.08, 1.28, -1.12] };
  if (f < 1495) return { cInf: 7, focus: () => [2.72, 1.22, -1.55] };
  return { cInf: 7, focus: () => [2.55, 1.15, -1.0] };
}
