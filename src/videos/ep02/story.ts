// Episode 2 V3 ("Operação Festa Surpresa") — 18-Beat High-Retention Dynamic Camera Storyboard!
// 60.50 s (1815 frames @ 30 fps) locked precisely to ep02/voice/words.json!
// Zero static shots: camera angle, shot size, or motion shifts every 1.2-3.5 seconds!
export type V3 = [number, number, number];
export const FPS = 30;
export const TOTAL = 1815;

// Exact Story Beat Timestamps (locked to ep02/voice/words.json)
export const BURN_HAND_F = 146;    // Hero touches hot can -> yanks red hand back with capPop!
export const CAN_MACRO_F = 189;    // Tight macro on 4 steaming hot cans + Hero peeking panicked!
export const RUN_START_F = 231;    // Low sideways tracking run toward fridge + 3D dust puffs!
export const FREEZER_OPEN_F = 285; // Freezer door swings open with icy glow!
export const SISTER_BLOCK_F = 324; // Dramatic low-angle: Sister skids in blocking freezer!
export const LECTURE_F = 381;      // Tight two-shot: Sister lectures while Hero slumps!
export const IDEA_TURN_F = 486;    // "Sem pânico" -> Hero turns & spots salt shaker!
export const SHAKER_MACRO_F = 548; // Whip-zoom macro onto gleaming salt shaker!
export const EUREKA_F = 590;       // EUREKA crash-zoom -> starry eyes + glowing lightbulb!
export const BOWL_PREP_F = 626;    // High-angle cooking-show close-up: ice rain + water splash!
export const ICE_IN_F = 678;       // Ice cubes plunge with 3D water droplets!
export const SALT_POUR_F = 714;    // Dynamic tight side-angle pouring salt shaker!
export const SCIENCE_ORBIT_F = 773;// Cinematic 3D camera orbit + giant Thermometer drop!
export const THERMO_SHOW_F = 815;  // Thermometer pops down cleanly above bowl!
export const THERMO_DROP_F = 850;  // Mercury plunges +30°C -> -10°C cyan!
export const BATH_MACRO_F = 959;   // Macro glide over icy brine & frost forming on cans!
export const SPIN_START_F = 1092;  // Tilted dutch-angle turbo spin montage!
export const VICTORY_F = 1188;     // Heroic upward victory shot -> cans out frosty cold!
export const FROST_WIN_F = 1222;   // Victory jump & sparkle burst!
export const DOORBELL_F = 1272;    // "A campainha toca!" -> cut to party room!
export const LIGHTS_OFF_F = 1315;  // "Luzes apagadas, velas acesas" -> candlelit crouching hiders!
export const MOM_DOOR_F = 1386;    // Tight doorway reveal: red door swings open, Mom steps in!
export const SURPRISE_F = 1420;    // "SURPRESA!" -> lights up, pop-up jump, 72 confetti burst!
export const MOM_CLOSE_F = 1448;   // Warm close-up on Mom's emotional teary reaction + heart!
export const TOAST_F = 1480;       // Warm gliding family toast around Birthday Cake!
export const DAD_SIP_F = 1560;     // Tight close-up: Dad takes confident smug gulp!
export const DAD_CRINGE_F = 1602;  // EXTREME CRASH-ZOOM: Dad turns lime-green cringing!
export const DOG_REVEAL_F = 1659;  // Whip-pan to spilled salt & fallen shaker -> Caramelo!
export const DOG_ZOOM_F = 1712;    // Slow deadpan close-up zoom onto guilty Caramelo!

export type BeatId =
  | "1A" | "1B" | "1C"
  | "2A" | "2B" | "2C"
  | "3A" | "3B"
  | "4A" | "4B" | "4C" | "4D"
  | "5A" | "5B"
  | "6A" | "6B" | "6C"
  | "7A" | "7B" | "7C" | "7D";

export type BeatDef = {
  id: BeatId;
  a: number;
  b: number;
  light: "day" | "golden";
  sunAz: number;
  sunEl: number;
};

export const BEATS: BeatDef[] = [
  { id: "1A", a: 0,    b: 93,   light: "day",    sunAz: 62, sunEl: 42 },
  { id: "1B", a: 93,   b: 189,  light: "day",    sunAz: 58, sunEl: 40 },
  { id: "1C", a: 189,  b: 231,  light: "day",    sunAz: 62, sunEl: 42 },
  { id: "2A", a: 231,  b: 324,  light: "day",    sunAz: 54, sunEl: 40 },
  { id: "2B", a: 324,  b: 381,  light: "day",    sunAz: 52, sunEl: 38 },
  { id: "2C", a: 381,  b: 486,  light: "day",    sunAz: 56, sunEl: 40 },
  { id: "3A", a: 486,  b: 590,  light: "day",    sunAz: 64, sunEl: 44 },
  { id: "3B", a: 590,  b: 626,  light: "day",    sunAz: 68, sunEl: 46 },
  { id: "4A", a: 626,  b: 714,  light: "day",    sunAz: 60, sunEl: 46 },
  { id: "4B", a: 714,  b: 773,  light: "day",    sunAz: 58, sunEl: 44 },
  { id: "4C", a: 773,  b: 959,  light: "day",    sunAz: 62, sunEl: 44 },
  { id: "4D", a: 959,  b: 1092, light: "day",    sunAz: 62, sunEl: 45 },
  { id: "5A", a: 1092, b: 1188, light: "day",    sunAz: 64, sunEl: 46 },
  { id: "5B", a: 1188, b: 1272, light: "day",    sunAz: 66, sunEl: 46 },
  { id: "6A", a: 1272, b: 1386, light: "golden", sunAz: 25, sunEl: 16 },
  { id: "6B", a: 1386, b: 1420, light: "golden", sunAz: 22, sunEl: 15 },
  { id: "6C", a: 1420, b: 1480, light: "golden", sunAz: 35, sunEl: 24 },
  { id: "7A", a: 1480, b: 1560, light: "day",    sunAz: 50, sunEl: 38 },
  { id: "7B", a: 1560, b: 1602, light: "day",    sunAz: 48, sunEl: 38 },
  { id: "7C", a: 1602, b: 1659, light: "day",    sunAz: 48, sunEl: 38 },
  { id: "7D", a: 1659, b: 1815, light: "day",    sunAz: 52, sunEl: 40 },
];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (t: number) => {
  const u = clamp01(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const easeOut = (t: number) => {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function beatAt(f: number): BeatDef {
  for (const b of BEATS) if (f < b.b) return b;
  return BEATS[BEATS.length - 1];
}

export type Cam = { pos: V3; look: V3; fov: number; roll: number };

export function camAt(f: number): Cam {
  // Punchy comedic/dramatic impact camera kicks!
  let kx = 0, ky = 0, kr = 0;
  for (const [kf, mag] of [
    [BURN_HAND_F, 0.85],
    [SISTER_BLOCK_F + 4, 1.05],
    [EUREKA_F + 2, 0.72],
    [FROST_WIN_F, 0.85],
    [SURPRISE_F, 1.0],
    [DAD_CRINGE_F, 1.45],
  ] as const) {
    if (f >= kf && f < kf + 9) {
      const k = f - kf;
      const amp = Math.pow(0.66, k) * mag;
      const s = k % 2 === 0 ? 1 : -1;
      kx += s * 0.085 * amp;
      ky -= s * 0.062 * amp;
      kr += s * 0.042 * amp;
    }
  }
  // Extra sustained comedic cringe shudder on Dad!
  if (f >= DAD_CRINGE_F + 6 && f < DAD_CRINGE_F + 46) {
    const fade = 1 - (f - (DAD_CRINGE_F + 6)) / 40;
    kx += Math.sin(f * 2.4) * 0.024 * fade;
    ky += Math.cos(f * 2.9) * 0.018 * fade;
    kr += Math.sin(f * 2.1) * 0.018 * fade;
  }

  const withKick = (pos: V3, look: V3, fov: number, roll: number): Cam => ({
    pos: [pos[0] + kx, pos[1] + ky, pos[2]],
    look: [look[0] + kx * 0.35, look[1] + ky * 0.35, look[2]],
    fov,
    roll: roll + kr,
  });

  // 1A (0..92): Swooping wide crane pan from Party Room (Cake + PARABÉNS banner) -> Kitchen Island!
  if (f < 93) {
    const t = smooth(f / 92);
    return withKick(
      lerp3([2.95, 2.18, 3.65], [-0.95, 1.56, 3.65], t),
      lerp3([2.45, 1.48, -1.75], [-1.15, 1.18, -1.15], t),
      lerp(50, 46, t),
      lerp(-0.025, 0.018, t)
    );
  }

  // 1B (93..188): Dynamic 3/4 Low-Angle MCU pushing in on Hero reaching -> burning hand (full head + cans in frame!)
  if (f < 189) {
    const t = smooth((f - 93) / 95);
    const snap = f >= BURN_HAND_F ? easeOut((f - BURN_HAND_F) / 14) : 0;
    const p = lerp3([-2.88, 1.24, 2.08], [-2.68, 1.28, 1.80], t);
    return withKick(
      [p[0] - snap * 0.10, p[1] + snap * 0.05, p[2] + snap * 0.14],
      lerp3([-1.58, 1.14, -1.02], [-1.72, 1.22, -0.95], smooth(t * 0.6 + snap * 0.4)),
      lerp(46, 44, t),
      lerp(0.020, -0.025, snap)
    );
  }

  // 1C (189..231): Tight Macro Close-Up on steaming hot cans + Hero peering cleanly BELOW top HUD!
  if (f < 231) {
    const t = easeOut((f - 189) / 42);
    return withKick(
      lerp3([-1.10, 1.02, 0.62], [-1.10, 0.98, 0.34], t),
      [-1.10, 1.10, -1.32],
      lerp(43, 40, t),
      lerp(-0.018, 0.022, t)
    );
  }

  // 2A (231..324): Low Sideways Tracking Run Shot following Hero sprinting to Fridge!
  if (f < 324) {
    const t = smooth((f - 231) / 88);
    const heroX = lerp(-1.45, -3.72, t);
    const heroZ = lerp(-1.02, -2.02, t);
    const strideBob = Math.abs(Math.sin(f * 0.52)) * 0.035;
    return withKick(
      [heroX + 0.88, 1.08 + strideBob, 1.68 - t * 0.35],
      [heroX - 0.14, 1.06, heroZ],
      lerp(45, 43, t),
      -0.042 + Math.sin(f * 0.25) * 0.012
    );
  }

  // 2B (324..381): Dramatic Low-Angle at Fridge framing BOTH Sister skidding in & Hero recoiling cleanly!
  if (f < 381) {
    const t = easeOut((f - 324) / 52);
    return withKick(
      lerp3([-2.82, 1.12, 1.54], [-3.04, 1.18, 1.20], t),
      lerp3([-4.04, 1.28, -2.10], [-4.08, 1.30, -2.08], t),
      lerp(47, 45, t),
      lerp(0.040, -0.020, t)
    );
  }

  // 2C (381..486): Tight Two-Shot MCU: Sister lecturing emphatically while Hero visibly slumps!
  if (f < 486) {
    const t = smooth((f - 381) / 104);
    return withKick(
      lerp3([-2.68, 1.42, 0.92], [-2.90, 1.36, 0.62], t),
      lerp3([-4.02, 1.18, -2.05], [-4.08, 1.14, -2.02], t),
      lerp(45, 42, t),
      lerp(-0.015, 0.016, t)
    );
  }

  // 3A (486..590): Hero turns decisively ("Sem pânico!") -> Whip-zoom Macro onto Salt Shaker!
  if (f < 548) {
    const t = smooth((f - 486) / 62);
    return withKick(
      lerp3([-2.38, 1.42, 1.42], [-2.12, 1.38, 1.08], t),
      lerp3([-1.78, 1.24, -0.88], [-1.72, 1.22, -0.92], t),
      lerp(43, 40, t),
      lerp(0.018, -0.012, t)
    );
  }
  if (f < 590) {
    const t = easeOut((f - 548) / 40);
    return withKick(
      lerp3([-1.10, 1.08, 0.22], [-1.10, 0.98, -0.30], t),
      [-1.10, 0.87, -1.24],
      lerp(41, 34, t),
      lerp(-0.025, 0.02, t)
    );
  }

  // 3B (590..626): EUREKA Crash-Zoom onto Hero's starry eyes + glowing Lightbulb!
  if (f < 626) {
    const t = easeOut((f - 590) / 28);
    return withKick(
      lerp3([-1.84, 1.42, 1.22], [-1.84, 1.40, 0.88], t),
      [-1.84, 1.44, -0.85],
      lerp(43, 39, t),
      lerp(-0.032, 0.024, t)
    );
  }

  // 4A (626..714): High-Angle Cooking-Show Close-Up cleanly centered on Ice Bowl + Splashes!
  if (f < 714) {
    const t = smooth((f - 626) / 86);
    return withKick(
      lerp3([-0.55, 1.72, 0.72], [-0.72, 1.58, 0.44], t),
      [-1.10, 0.98, -1.32],
      lerp(43, 40, t),
      lerp(0.020, -0.014, t)
    );
  }

  // 4B (714..773): Diagonal Cooking-Show Shot framing full Hero (left) + Inverted Salt Shaker + Bowl (right) 100% unobstructed!
  if (f < 773) {
    const t = smooth((f - 714) / 58);
    return withKick(
      lerp3([-0.88, 1.46, 1.62], [-1.02, 1.42, 1.34], t),
      [-1.52, 1.18, -1.04],
      lerp(46, 43, t),
      lerp(-0.022, 0.014, t)
    );
  }

  // 4C (773..959): Cinematic 3D Orbital Science Showcase around Island + Giant 3D Thermometer (both characters cleanly inside!)
  if (f < 959) {
    const t = smooth((f - 773) / 185);
    const ang = lerp(0.38, -0.36, t);
    const radDist = lerp(4.02, 3.72, t);
    const cx = -1.10 + Math.sin(ang) * radDist;
    const cz = -1.25 + Math.cos(ang) * radDist;
    const cy = lerp(1.62, 1.50, t);
    return withKick(
      [cx, cy, cz],
      [-1.10, lerp(1.24, 1.38, smooth((f - THERMO_SHOW_F) / 40)), -1.22],
      lerp(47, 45, t),
      lerp(-0.016, 0.018, t)
    );
  }

  // 4D (959..1092): Tight Low-Angle Macro Glide across the icy brine & frosted cans!
  if (f < 1092) {
    const t = smooth((f - 959) / 132);
    return withKick(
      lerp3([-1.84, 1.18, 0.26], [-0.36, 1.24, 0.22], t),
      [-1.10, 0.96, -1.32],
      lerp(41, 38, t),
      lerp(-0.02, 0.022, t)
    );
  }

  // 5A (1092..1188): Energetic Tilted Dutch-Angle Turbo Spin Montage (clean gap below top HUD!)
  if (f < 1188) {
    const t = smooth((f - 1092) / 95);
    return withKick(
      lerp3([-1.06, 1.50, 3.16], [-1.12, 1.40, 2.72], t),
      [-1.10, 1.26, -1.15],
      lerp(47, 44, t),
      -0.055 + Math.sin((f - 1092) * 0.14) * 0.048
    );
  }

  // 5B (1188..1272): Heroic Low-Angle Upward Victory Leap hoisting frosty sparkling cans!
  if (f < 1272) {
    const t = easeOut((f - 1188) / 80);
    return withKick(
      lerp3([-1.10, 0.96, 2.88], [-1.10, 1.06, 2.48], t),
      [-1.10, 1.34, -0.95],
      lerp(47, 44, t),
      lerp(0.024, -0.02, t)
    );
  }

  // 6A (1272..1386): Party Room Cut -> Lights SNAP OFF into cozy candlelight creep-in on crouching hiders!
  if (f < 1315) {
    const t = smooth((f - 1272) / 42);
    return withKick(
      lerp3([2.62, 1.64, 3.95], [2.62, 1.48, 3.35], t),
      [2.68, 1.18, -1.68],
      lerp(48, 46, t),
      lerp(-0.015, 0.012, t)
    );
  }
  if (f < 1386) {
    const t = smooth((f - 1315) / 70);
    return withKick(
      lerp3([2.64, 1.38, 3.05], [2.66, 1.18, 2.38], t),
      lerp3([2.68, 1.06, -1.68], [2.72, 1.02, -1.68], t),
      lerp(46, 43, t),
      lerp(0.014, -0.016, t)
    );
  }

  // 6B (1386..1420): Tight Dramatic Doorway Reveal framed cleanly on Mom & open red door!
  if (f < 1420) {
    const t = easeOut((f - 1386) / 34);
    return withKick(
      lerp3([4.15, 1.38, 0.36], [4.22, 1.38, -0.10], t),
      [4.28, 1.34, -3.72],
      lerp(44, 41, t),
      lerp(-0.018, 0.012, t)
    );
  }

  // 6C (1420..1480): Explosive Wide SURPRESA Confetti Pop (all 5 faces clear!) -> Warm Tight Close-Up on Mom!
  if (f < 1448) {
    const t = easeOut((f - 1420) / 28);
    return withKick(
      lerp3([2.74, 1.56, 4.42], [2.78, 1.52, 4.10], t),
      [2.76, 1.28, -1.45],
      lerp(49, 47, t),
      lerp(0.022, -0.012, t)
    );
  }
  if (f < 1480) {
    const t = smooth((f - 1448) / 32);
    return withKick(
      lerp3([3.44, 1.40, 0.88], [3.52, 1.40, 0.54], t),
      [3.68, 1.42, -1.25],
      lerp(42, 39, t),
      lerp(-0.012, 0.015, t)
    );
  }

  // 7A (1480..1560): Warm Gliding Family Toast around Birthday Cake!
  if (f < 1560) {
    const t = smooth((f - 1480) / 80);
    return withKick(
      lerp3([2.58, 1.60, 3.92], [2.40, 1.52, 3.42], t),
      [2.56, 1.24, -1.20],
      lerp(48, 46, t),
      lerp(-0.016, 0.016, t)
    );
  }

  // 7B (1560..1602): Tight Smug Close-Up on Dad lifting salt-piled cup!
  if (f < 1602) {
    const t = smooth((f - 1560) / 42);
    return withKick(
      lerp3([1.72, 1.38, 1.66], [1.72, 1.38, 1.36], t),
      [1.72, 1.34, -0.52],
      lerp(42, 40, t),
      lerp(0.012, -0.015, t)
    );
  }

  // 7C (1602..1659): EXTREME COMIC CRASH-ZOOM on Lime-Green Cringing Dad (full head + green spikes framed cleanly!)
  if (f < 1659) {
    const t = easeOut((f - 1602) / 20);
    return withKick(
      lerp3([1.72, 1.38, 1.42], [1.72, 1.38, 1.14], t),
      [1.72, 1.36, -0.52],
      lerp(41, 37, t),
      lerp(-0.050, 0.042, t)
    );
  }

  // 7D (1659..1815): Whip-Pan to Spilled Salt Evidence -> Close-Up Zoom framing Guilty Caramelo + Fallen Salt Shaker TOGETHER!
  if (f < 1712) {
    const t = easeOut((f - 1659) / 48);
    return withKick(
      lerp3([2.40, 0.98, 1.76], [2.46, 0.84, 1.44], t),
      lerp3([2.38, 0.50, -0.25], [2.46, 0.48, -0.18], t),
      lerp(44, 42, t),
      lerp(0.025, -0.012, t)
    );
  }
  const tz = smooth((f - 1712) / 96);
  return withKick(
    lerp3([2.46, 0.84, 1.44], [2.48, 0.72, 1.12], tz),
    lerp3([2.46, 0.48, -0.18], [2.48, 0.46, -0.18], tz),
    lerp(42, 38, tz),
    lerp(-0.01, 0.014, tz)
  );
}

export function dofAt(f: number): { cInf: number; focus?: (f: number) => V3 } {
  if (f < 93)   return { cInf: 4, focus: () => [-0.6, 1.25, -1.2] };
  if (f < 189)  return { cInf: 10, focus: () => [-1.85, 1.22, -0.82] };
  if (f < 231)  return { cInf: 13, focus: () => [-1.10, 0.92, -1.32] };
  if (f < 324)  return { cInf: 8, focus: () => [lerp(-1.45, -3.72, smooth((f - 231) / 88)), 1.05, -1.5] };
  if (f < 486)  return { cInf: 9, focus: () => [-4.22, 1.22, -2.08] };
  if (f < 548)  return { cInf: 10, focus: () => [-1.84, 1.26, -0.85] };
  if (f < 590)  return { cInf: 14, focus: () => [-1.10, 0.88, -1.24] };
  if (f < 626)  return { cInf: 12, focus: () => [-1.84, 1.38, -0.85] };
  if (f < 773)  return { cInf: 11, focus: () => [-1.16, 1.02, -1.26] };
  if (f < 959)  return { cInf: 8, focus: () => [-1.10, 1.32, -1.22] };
  if (f < 1092) return { cInf: 13, focus: () => [-1.10, 0.94, -1.32] };
  if (f < 1272) return { cInf: 9, focus: () => [-1.10, 1.22, -1.05] };
  if (f < 1386) return { cInf: 8, focus: () => [2.62, 1.02, -1.68] };
  if (f < 1420) return { cInf: 10, focus: () => [4.22, 1.34, -3.75] };
  if (f < 1448) return { cInf: 7, focus: () => [2.74, 1.28, -1.45] };
  if (f < 1480) return { cInf: 12, focus: () => [3.68, 1.38, -1.25] };
  if (f < 1560) return { cInf: 7, focus: () => [2.56, 1.24, -1.20] };
  if (f < 1659) return { cInf: 12, focus: () => [1.72, 1.36, -0.52] };
  return { cInf: 12, focus: () => [2.58, 0.58, -0.22] };
}
