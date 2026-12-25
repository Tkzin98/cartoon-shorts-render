// Timeline, cameras, DOF, and physics for "Newton's Apple" (10 s, 300 frames @ 30 fps, no audio).
export type V3 = [number, number, number];
export const FPS = 30;
export const TOTAL = 300;
export const BONK_F = 168;
export const SNAP_F = 126;
export const EUREKA_F = 238;
export const FLASH_AT = BONK_F;

export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: "day" | "golden";
  sunAz?: number;
  sunEl?: number;
};

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 96, light: "day", sunAz: 65, sunEl: 46 },      // Wide orchard -> push-in on Newton reading
  { id: 2, a: 96, b: 165, light: "day", sunAz: 55, sunEl: 42 },    // Close-up on apple -> snap -> tracking fall
  { id: 3, a: 165, b: 224, light: "day", sunAz: 72, sunEl: 48 },   // BONK! Impact + stars + flying book
  { id: 4, a: 224, b: 300, light: "golden", sunAz: 10, sunEl: 8 }, // Golden hour EUREKA! + glowing lightbulb
];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (t: number) => { const u = clamp01(t); return u * u * u * (u * (u * 6 - 15) + 10); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function shotAt(f: number): ShotDef {
  for (const s of SHOTS) if (f < s.b) return s;
  return SHOTS[SHOTS.length - 1];
}

// Crossfade into the golden-hour Eureka shot (f = 221..227)
export function layersAt(f: number): { id: number; alpha: number }[] {
  const s = shotAt(f);
  if (f >= 221 && f <= 227) {
    const t = smooth((f - 221) / 6);
    return [{ id: 3, alpha: 1 }, { id: 4, alpha: t }];
  }
  return [{ id: s.id, alpha: 1 }];
}

// Hero apple position & rotation in world space (tree trunk is at x=0, z=0; Newton sits at x=0.15, z=1.15)
export const APPLE_BRANCH: V3 = [0.18, 3.82, 1.32];
export const NEWTON_POS: V3 = [0.15, 0.0, 1.15];
export const NEWTON_HEAD_Y = 1.48;

export type AppleState = {
  pos: V3;
  rotZ: number;
  rotX: number;
  visible: boolean;
  held: boolean;
  wobble: number;
};

export function appleState(f: number): AppleState {
  if (f < SNAP_F) {
    // Increasingly nervous wobble before snap
    const ramp = f < 55 ? 0.15 : 0.15 + 0.85 * smooth((f - 55) / (SNAP_F - 55));
    const freq = f < 96 ? 0.22 : 0.42;
    const w = Math.sin(f * freq) * 0.28 * ramp;
    return {
      pos: [APPLE_BRANCH[0] + Math.sin(w) * 0.12, APPLE_BRANCH[1] - (1 - Math.cos(w)) * 0.06, APPLE_BRANCH[2]],
      rotZ: w,
      rotX: Math.cos(f * freq * 0.7) * 0.08 * ramp,
      visible: true,
      held: false,
      wobble: ramp,
    };
  }
  if (f < BONK_F) {
    // Free-fall from branch to Newton's head over 42 frames
    const u = clamp01((f - SNAP_F) / (BONK_F - SNAP_F));
    const y = APPLE_BRANCH[1] - (APPLE_BRANCH[1] - (NEWTON_HEAD_Y + 0.14)) * (u * u);
    return {
      pos: [APPLE_BRANCH[0], y, APPLE_BRANCH[2]],
      rotZ: u * 2.2,
      rotX: u * 1.4,
      visible: true,
      held: false,
      wobble: 0,
    };
  }
  if (f < 224) {
    // Bounces off Newton's head to the right-front onto the grass!
    const u = clamp01((f - BONK_F) / 28);
    const arc = Math.sin(u * Math.PI) * 0.75;
    const x = lerp(APPLE_BRANCH[0], 1.15, u);
    const z = lerp(APPLE_BRANCH[2], 1.95, u);
    let y = lerp(NEWTON_HEAD_Y + 0.14, 0.17, u) + arc;
    if (f >= BONK_F + 28) {
      // Little secondary hop then settles on grass
      const u2 = clamp01((f - (BONK_F + 28)) / 12);
      y = 0.17 + Math.sin(u2 * Math.PI) * 0.18 * (1 - u2);
    }
    return {
      pos: [x, y, z],
      rotZ: 2.2 + u * 4.5,
      rotX: 1.4 + u * 2.0,
      visible: true,
      held: false,
      wobble: 0,
    };
  }
  // Shot 4 (Golden Eureka): held up in Newton's right hand
  const bob = Math.sin((f - 224) * 0.12) * 0.03;
  return {
    pos: [NEWTON_POS[0] + 0.50, 1.24 + bob, NEWTON_POS[2] + 0.28],
    rotZ: -0.15 + Math.sin((f - 224) * 0.08) * 0.08,
    rotX: 0.1,
    visible: true,
    held: true,
    wobble: 0,
  };
}

export type Cam = { pos: V3; look: V3; fov: number; roll: number };

export function camAt(id: number, f: number): Cam {
  // Flip-shake kick on BONK (decays over 7 frames)
  let kickX = 0, kickY = 0, kickRoll = 0;
  if (f >= BONK_F && f < BONK_F + 8) {
    const k = f - BONK_F;
    const amp = Math.pow(0.68, k);
    const sign = k % 2 === 0 ? 1 : -1;
    kickX = sign * 0.14 * amp;
    kickY = -sign * 0.11 * amp;
    kickRoll = sign * 0.065 * amp;
  }

  if (id === 1) {
    // Wide sunny orchard pushing smoothly in toward Newton under the apple tree
    const t = smooth(f / 95);
    return {
      pos: lerp3([3.6, 2.35, 9.8], [1.45, 1.75, 5.4], t),
      look: lerp3([0.1, 2.0, 0.8], [0.15, 1.45, 1.15], t),
      fov: lerp(42, 37, t),
      roll: lerp(-0.02, 0.025, t),
    };
  }
  if (id === 2) {
    // Close-up on the wobbling red apple hanging under the branch, then tracks down fast as it falls!
    const a = appleState(f);
    if (f < SNAP_F) {
      const t = smooth((f - 96) / (SNAP_F - 96));
      return {
        pos: lerp3([1.45, 3.95, 3.55], [1.15, 3.85, 3.05], t),
        look: [a.pos[0], a.pos[1], a.pos[2]],
        fov: lerp(38, 34, t),
        roll: lerp(0.03, -0.04, t),
      };
    }
    const u = clamp01((f - SNAP_F) / (165 - SNAP_F));
    return {
      pos: [lerp(1.15, 1.25, u), lerp(3.85, 2.0, u * u), lerp(3.05, 3.45, u)],
      look: [a.pos[0], a.pos[1], a.pos[2]],
      fov: lerp(34, 38, u),
      roll: lerp(-0.04, 0.03, u),
    };
  }
  if (id === 3) {
    // Medium close-up on Newton for the BONK + comic shock reaction
    const t = smooth((f - 165) / 58);
    const basePos = lerp3([0.45, 1.55, 4.35], [0.25, 1.42, 3.65], t);
    const baseLook = lerp3([0.15, 1.25, 1.15], [0.22, 1.18, 1.15], t);
    return {
      pos: [basePos[0] + kickX, basePos[1] + kickY, basePos[2]],
      look: [baseLook[0] + kickX * 0.4, baseLook[1] + kickY * 0.4, baseLook[2]],
      fov: lerp(38, 35, t),
      roll: lerp(0.02, -0.035, t) + kickRoll,
    };
  }
  // Shot 4: Golden-hour heroic orbit + push-in showing Newton, held apple, and glowing lightbulb
  const t = smooth((f - 224) / 75);
  return {
    pos: lerp3([-1.45, 1.52, 5.15], [-0.55, 1.68, 4.45], t),
    look: lerp3([0.28, 1.38, 1.15], [0.28, 1.50, 1.15], t),
    fov: lerp(40, 36, t),
    roll: lerp(-0.035, 0.025, t),
  };
}

export function dofAt(f: number): { cInf: number; focus?: (f: number) => V3 } {
  if (f < 96) return { cInf: lerp(4, 9, smooth(f / 95)), focus: () => [0.15, 1.3, 1.15] };
  if (f < 165) return { cInf: 14, focus: (fr) => appleState(fr).pos };
  if (f < 224) return { cInf: 12, focus: () => [0.15, 1.35, 1.15] };
  return { cInf: 10, focus: () => [0.2, 1.45, 1.15] };
}
