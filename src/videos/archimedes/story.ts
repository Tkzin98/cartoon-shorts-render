// Timeline, cameras, DOF, and animation cues for "A Coroa de Arquimedes" (30 s, 900 frames @ 30 fps).
// Timed strictly to the generated PT-BR narration clips in out/archimedes/audio/l1..l6.wav.
export type V3 = [number, number, number];
export const FPS = 30;
export const TOTAL = 900;

export const FLASH_AT = 144; // white flash right after hook
export const SPLASH_F = 368; // water overflows bathtub as Archimedes sinks ("Quando afundou, a água transbordou...")
export const IDEA_F = 415;   // glowing HDR lightbulb pops ("...e caiu a ficha!")
export const DUNK_GOLD_F = 615;  // pure gold bar dips into left basin
export const DUNK_CROWN_F = 682; // fake crown dips into right basin -> BIG overflow ("a coroa falsa transbordou muito mais!")

export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: "day" | "golden";
  sunAz?: number;
  sunEl?: number;
};

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 144, light: "day", sunAz: 72, sunEl: 46 },      // Hook: King Hiero II suspicious of golden crown
  { id: 2, a: 144, b: 270, light: "day", sunAz: 62, sunEl: 44 },    // Setting: Archimedes puzzles over crown without scratching it
  { id: 3, a: 270, b: 462, light: "day", sunAz: 78, sunEl: 42 },    // Analogy: Bathtub overflow + lightbulb eureka
  { id: 4, a: 462, b: 564, light: "day", sunAz: 55, sunEl: 48 },    // Eureka run through sunny Syracuse street
  { id: 5, a: 564, b: 756, light: "day", sunAz: 70, sunEl: 45 },    // Proof: Two water basins (gold bar vs fake crown)
  { id: 6, a: 756, b: 900, light: "golden", sunAz: 8, sunEl: 8 },   // Finale: Golden sunset, proud Archimedes + jailed goldsmith
];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (t: number) => { const u = clamp01(t); return u * u * u * (u * (u * 6 - 15) + 10); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function shotAt(f: number): ShotDef {
  for (const s of SHOTS) if (f < s.b) return s;
  return SHOTS[SHOTS.length - 1];
}

// Smooth crossfade on location/time changes (into bathhouse f=267..273, into proof f=561..567, into golden finale f=753..759)
const XFADES: [number, number, number, number][] = [
  [267, 273, 2, 3],
  [561, 567, 4, 5],
  [753, 759, 5, 6],
];

export function layersAt(f: number): { id: number; alpha: number }[] {
  for (const [a, b, prev, next] of XFADES) {
    if (f >= a && f <= b) return [{ id: prev, alpha: 1 }, { id: next, alpha: smooth((f - a) / (b - a)) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
}

// Three distinct stage centers in one 3D Syracuse world:
// 1. Palace Terrace & Proof Courtyard: x = 0, z = 0
// 2. Courtyard Bathhouse: x = 42, z = 0
// 3. Sunny Town Street (Eureka sprint): x = -45, z = 0..-28
export const PALACE_Z = 0;
export const BATH_X = 42;
export const STREET_X = -45;

export function runnerZ(f: number): number {
  const u = clamp01((f - 462) / (564 - 462));
  return lerp(-14.0, 5.0, u);
}

export type Cam = { pos: V3; look: V3; fov: number; roll: number };

export function camAt(id: number, f: number): Cam {
  // Impact flip-shake on tub splash (SPLASH_F) and big crown splash (DUNK_CROWN_F)
  let kx = 0, ky = 0, kr = 0;
  for (const kf of [SPLASH_F, DUNK_CROWN_F]) {
    if (f >= kf && f < kf + 8) {
      const k = f - kf, amp = Math.pow(0.68, k), s = k % 2 === 0 ? 1 : -1;
      kx += s * 0.11 * amp; ky -= s * 0.08 * amp; kr += s * 0.05 * amp;
    }
  }

  if (id === 1) {
    // Palace Terrace: wide push-in on King Hiero II holding the sparkling crown, nervous goldsmith to right
    const t = smooth(f / 143);
    return {
      pos: lerp3([2.6, 2.35, 8.6], [0.55, 1.72, 4.9], t),
      look: lerp3([0.1, 1.65, 0.0], [0.22, 1.48, 0.15], t),
      fov: lerp(42, 36, t),
      roll: lerp(-0.025, 0.025, t),
    };
  }
  if (id === 2) {
    // Setting: Archimedes thinking hard beside crown pedestal, both '?' bubbles & crown clearly framed
    const t = smooth((f - 144) / 125);
    return {
      pos: lerp3([-1.05, 1.75, 5.8], [-0.4, 1.65, 4.9], t),
      look: lerp3([-0.18, 1.42, 0.4], [-0.18, 1.38, 0.45], t),
      fov: lerp(40, 36, t),
      roll: lerp(0.02, -0.025, t),
    };
  }
  if (id === 3) {
    // Bathhouse: full marble tub, overflowing puddle, Archimedes & glowing lightbulb all cleanly framed
    const t = smooth((f - 270) / 191);
    const p = lerp3([BATH_X + 1.6, 2.2, 6.4], [BATH_X + 0.5, 1.85, 5.1], t);
    const l = lerp3([BATH_X, 1.35, 0.0], [BATH_X, 1.55, 0.0], t);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.4, l[1] + ky * 0.4, l[2]],
      fov: lerp(42, 38, t),
      roll: lerp(-0.02, 0.03, t) + kr,
    };
  }
  if (id === 4) {
    // Eureka Run: camera glides ahead (+Z) looking -Z down the full cottage-lined Greek cobbled street!
    const rz = runnerZ(f);
    const u = clamp01((f - 462) / 101);
    return {
      pos: [STREET_X + lerp(0.95, -0.85, u), 1.62 + Math.sin(f * 0.55) * 0.03, rz + 4.9],
      look: [STREET_X, 1.32, rz - 0.8],
      fov: 42,
      roll: lerp(-0.04, 0.04, u),
    };
  }
  if (id === 5) {
    // Proof Table: wide enough to show Archimedes (L), King (M), panicking Goldsmith (R), AND both overflowing basins!
    const t = smooth((f - 564) / 191);
    const p = lerp3([0.3, 2.55, 8.6], [0.15, 2.2, 7.2], t);
    const l = lerp3([0.05, 1.35, 0.7], [0.05, 1.32, 0.85], t);
    return {
      pos: [p[0] + kx, p[1] + ky, p[2]],
      look: [l[0] + kx * 0.4, l[1] + ky * 0.4, l[2]],
      fov: lerp(42, 38, t),
      roll: lerp(0.02, -0.025, t) + kr,
    };
  }
  // Shot 6: Golden-hour finale — proud Archimedes + crown on left, jailed goldsmith behind bars on right!
  const t = smooth((f - 756) / 143);
  return {
    pos: lerp3([-1.25, 1.75, 6.7], [-0.4, 1.68, 5.75], t),
    look: lerp3([0.25, 1.42, 0.0], [0.3, 1.4, 0.0], t),
    fov: lerp(42, 38, t),
    roll: lerp(-0.03, 0.025, t),
  };
}

export function dofAt(f: number): { cInf: number; focus?: (f: number) => V3 } {
  if (f < 144) return { cInf: lerp(5, 10, smooth(f / 143)), focus: () => [0.15, 1.4, 0.2] };
  if (f < 270) return { cInf: 12, focus: () => [-0.15, 1.35, 0.35] };
  if (f < 462) return { cInf: 10, focus: () => [BATH_X, 1.35, 0.0] };
  if (f < 564) return { cInf: 8, focus: (fr) => [STREET_X, 1.25, runnerZ(fr)] };
  if (f < 756) return { cInf: 11, focus: () => [0.0, 1.2, 0.8] };
  return { cInf: 9, focus: () => [-0.35, 1.35, 0.5] };
}
