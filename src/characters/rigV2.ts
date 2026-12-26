// Character Rig V2 — Major animation & visual upgrade for our canonical Family Cast!
// Upgrades over V1:
// 1. Real articulated 2-bone cartoon arms (full sleeves + rolled cuffs + skin-toned forearms + real hands with thumb & fingers — NO black sticks!).
// 2. Real articulated 2-bone cartoon legs (proper rounded thighs/calves + knee bends + rotating sneakers/boots).
// 3. Expressive modern cartoon faces: ears, shaded neck, glossy eyes with gaze tracking & highlights, smooth blinking,
//    15 rich expressions (panic, touched/teary, salty cringe >_<, idea, laugh, stern, determined...), continuous lip-sync mouth,
//    animated sweat drops, emotional cheek blush, and body squash & stretch!
// 4. Smooth continuous per-frame Dog V2 with tail wag, ear bounce, 4-leg trot cycle, and guilty/excited/bark expressions.
import { Pen, INK, blobPts, headBlob, thickAngle } from "../videos/bridge/toon";
import { HERO_PALETTE } from "./hero";
import { FAMILY_PALETTE } from "./family";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#eb737e";
const SWEAT = "#74d2ff";
const SWEAT_HI = "#d9f4ff";

export type CastRole = "hero" | "sister" | "mom" | "dad";
export type HandStyle = "open" | "point" | "fist" | "hold" | "wave" | "thumbsUp";
export type ExprV2 =
  | "confident"
  | "grin"
  | "laugh"
  | "explain"
  | "curious"
  | "shock"
  | "panic"
  | "think"
  | "stern"
  | "warm"
  | "idea"
  | "touched"
  | "cringe"
  | "smug"
  | "determined";

export type RigPoseV2 = {
  // Continuous 2-bone arm angles (deg; 0 = straight down; + swings outward/upward away from body)
  lShoulder?: number;
  lElbow?: number;
  lHand?: HandStyle;
  rShoulder?: number;
  rElbow?: number;
  rHand?: HandStyle;

  // Continuous 2-bone leg angles (deg; 0 = straight down; + swings forward/outward, - swings back)
  lHip?: number;
  lKnee?: number;
  lFoot?: number;
  rHip?: number;
  rKnee?: number;
  rFoot?: number;

  // Whole-body dynamics
  bodyTilt?: number;   // deg
  headTilt?: number;   // deg
  squashX?: number;    // default 1
  squashY?: number;    // default 1
  facing?: number;     // -1 left, 0 front, +1 right
  lookX?: number;      // -1..+1 pupil gaze
  lookY?: number;      // -1..+1 pupil gaze

  // Rich facial reactions & secondary physics (Rig V3 upgrades!)
  expr?: ExprV2;
  blink?: number;      // 0 = open, 1 = closed
  mouthOpen?: number;  // 0..1 speech/gasp modulation
  sweat?: number;      // 0..1 sliding sweat drop(s)
  sweatPhase?: number; // continuous animation phase for flying sweat beads
  blush?: number;      // 0..1 warm cheek blush
  sparkle?: number;    // 0..1 reaction lines/sparkles
  crouch?: number;     // 0..1 physical knee-bend hiding squat
  hairSway?: number;   // deg inertial sway for Sister's ponytail & Mom's hair
  capPop?: number;     // 0..1 Hero's red cap popping up on shock/jump
  tintGreen?: number;  // 0..1 comical lime-green cringe tint (Dad's salty gulp!)
  handRed?: "left" | "right"; // comical red hot-can burnt hand!
  light?: number;      // lighting angle (rad)
};

const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [
    cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
    cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
  ]);

const quadCurve = (a: P2, c: P2, b: P2, n = 12): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    pts.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return pts;
};

const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([
    [a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2],
    [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2],
    [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2],
    [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2],
  ], col, 0);
  p.dot(a[0], a[1], wa / 2, col);
  p.dot(b[0], b[1], wb / 2, col);
};

/** Builds a smooth rounded capsule polygon from A to B with end radii ra and rb */
function capsulePts(a: P2, b: P2, ra: number, rb: number, segs = 9): P2[] {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const baseAng = Math.atan2(dy, dx);
  const pts: P2[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = baseAng + Math.PI / 2 + (i / segs) * Math.PI;
    pts.push([a[0] + Math.cos(t) * ra, a[1] + Math.sin(t) * ra]);
  }
  for (let i = 0; i <= segs; i++) {
    const t = baseAng - Math.PI / 2 + (i / segs) * Math.PI;
    pts.push([b[0] + Math.cos(t) * rb, b[1] + Math.sin(t) * rb]);
  }
  return pts;
}

/** Paints inner shadow strip & optional stripes clipped inside a limb capsule */
function shadeCapsule(p: Pen, a: P2, b: P2, ra: number, rb: number, pts: P2[], shadeCol: string, stripes?: string) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  p.clip(pts, () => {
    p.poly([
      [a[0] - nx * ra * 0.16, a[1] - ny * ra * 0.16],
      [b[0] - nx * rb * 0.16, b[1] - ny * rb * 0.16],
      [b[0] - nx * rb * 1.45, b[1] - ny * rb * 1.45],
      [a[0] - nx * ra * 1.45, a[1] - ny * ra * 1.45],
    ], shadeCol, 0);
    if (stripes) {
      const wa = ra * 2.4;
      for (let t = 0.22; t <= 0.85; t += 0.28) {
        const cx = a[0] + dx * t, cy = a[1] + dy * t;
        p.stroke([[cx - nx * wa, cy - ny * wa], [cx + nx * wa, cy + ny * wa]], 7.5, stripes);
      }
    }
  });
}

/** Draws a single shaded tapered limb capsule (used for dog legs & short cuffs) */
function drawLimbSegment(
  p: Pen,
  a: P2,
  b: P2,
  wa: number,
  wb: number,
  fill: string,
  shadeCol: string,
  ol = 8.0,
  stripes?: string
) {
  const ra = wa / 2, rb = wb / 2;
  const pts = capsulePts(a, b, ra, rb);
  p.poly(pts, fill, 0);
  shadeCapsule(p, a, b, ra, rb, pts, shadeCol, stripes);
  p.poly(pts, null, ol);
}

/**
 * Draws a SEAMLESS 2-segment bent limb (A -> B -> C) with ZERO internal joint ring!
 * Pass 1 fills the expanded ink silhouette of both segments so they fuse organically at B.
 * Pass 2 fills both interior segments & subtle shading seamlessly over joint B.
 */
function drawSeamlessBentLimb(
  p: Pen,
  a: P2,
  b: P2,
  c: P2,
  wA: number,
  wB: number,
  wC: number,
  fill: string,
  shadeCol: string,
  ol = 8.2
) {
  const rA = wA / 2, rB = wB / 2, rC = wC / 2;
  // Pass 1: Unified outer ink silhouette (zero internal ring at joint B!)
  p.poly(capsulePts(a, b, rA + ol * 0.52, rB + ol * 0.52), INK, 0);
  p.poly(capsulePts(b, c, rB + ol * 0.52, rC + ol * 0.52), INK, 0);

  // Pass 2: Unified smooth color fill + soft side shading
  const capAB = capsulePts(a, b, rA, rB);
  const capBC = capsulePts(b, c, rB, rC);
  p.poly(capAB, fill, 0);
  p.poly(capBC, fill, 0);
  shadeCapsule(p, a, b, rA, rB, capAB, shadeCol);
  shadeCapsule(p, b, c, rB, rC, capBC, shadeCol);
}

/** Real stylized cartoon hand with palm, thumb & gesture fingers (NO black dots!) */
function drawCartoonHand(
  p: Pen,
  wrist: P2,
  dirAng: number,
  side: -1 | 1, // -1 left arm, +1 right arm
  skin: string,
  skinSh: string,
  style: HandStyle = "open",
  scale = 1
) {
  const sc = scale * 1.14;
  const ol = 6.2 * sc;
  const g = p.g;
  const [wx, wy] = p.P(wrist[0], wrist[1]);
  const totalRot = dirAng + (p.rot ? p.rot[0] : 0);

  g.save();
  g.translate(wx, wy);
  g.rotate(totalRot);
  // Mirror thumb cleanly so thumb sits on upper/inner side of the hand for both arms!
  g.scale(sc, sc * (side === -1 ? -1 : 1));

  const fillStroke = (pathFn: () => void, col = skin, lw = ol) => {
    g.beginPath();
    pathFn();
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = lw;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.stroke();
  };

  if (style === "point") {
    fillStroke(() => { g.ellipse(15, -1, 16, 15, 0, 0, Math.PI * 2); });
    // Crisp extended index finger
    fillStroke(() => { g.roundRect(20, -13, 26, 10.5, 5.2); }, skin, ol * 0.85);
    // Thumb tucked naturally up
    fillStroke(() => { g.ellipse(13, -15, 10.5, 6.8, -0.45, 0, Math.PI * 2); }, skin, ol * 0.8);
    // Curled fingers
    fillStroke(() => { g.ellipse(26, 4.5, 8.5, 5.5, 0.1, 0, Math.PI * 2); }, skinSh, ol * 0.72);
    fillStroke(() => { g.ellipse(23, 11, 7.8, 5, 0.15, 0, Math.PI * 2); }, skinSh, ol * 0.72);
  } else if (style === "thumbsUp") {
    fillStroke(() => { g.ellipse(16, 2, 15.5, 14.5, 0, 0, Math.PI * 2); });
    // Prominent thumbs-up!
    fillStroke(() => { g.roundRect(9, -29, 12, 23, 6); }, skin, ol * 0.85);
    for (let i = 0; i < 3; i++) {
      fillStroke(() => { g.ellipse(26, -5 + i * 7.5, 8.5, 4.8, 0, 0, Math.PI * 2); }, skinSh, ol * 0.7);
    }
  } else if (style === "fist" || style === "hold") {
    fillStroke(() => { g.ellipse(16, 0, 17.5, 16, 0, 0, Math.PI * 2); });
    g.beginPath();
    g.arc(17, 2, 10.5, -0.4, 1.3);
    g.strokeStyle = INK; g.lineWidth = 4.2; g.stroke();
    fillStroke(() => { g.ellipse(13, -10.5, 10.5, 6.5, 0.25, 0, Math.PI * 2); }, skin, ol * 0.78);
  } else if (style === "wave") {
    const fAngs = [-0.42, -0.1, 0.22, 0.52];
    for (const fa of fAngs) {
      g.save();
      g.translate(17, 0);
      g.rotate(fa);
      fillStroke(() => { g.roundRect(0, -5, 23, 9.5, 4.6); }, skin, ol * 0.78);
      g.restore();
    }
    fillStroke(() => { g.ellipse(14, 1, 15.5, 15, 0, 0, Math.PI * 2); });
    fillStroke(() => { g.ellipse(11, -14.5, 11, 6.5, -0.65, 0, Math.PI * 2); }, skin, ol * 0.78);
  } else {
    // Relaxed friendly cartoon hand
    fillStroke(() => { g.ellipse(18, 1, 19, 15, 0.05, 0, Math.PI * 2); });
    fillStroke(() => { g.ellipse(13, -12.5, 11.5, 6.8, -0.45, 0, Math.PI * 2); }, skin, ol * 0.8);
    g.beginPath();
    g.moveTo(27, -5); g.lineTo(35, -5);
    g.moveTo(28, 3); g.lineTo(36, 3);
    g.strokeStyle = INK; g.lineWidth = 3.5; g.lineCap = "round"; g.stroke();
  }

  g.restore();
}

/** Articulated Seamless 2-Bone Cartoon Arm: organic sleeve + rolled cuff + skin forearm + real hand! */
function drawArticulatedArm(
  p: Pen,
  shoulder: P2,
  side: -1 | 1,
  shoulderDeg: number,
  elbowDeg: number,
  opts: {
    upperLen: number;
    lowerLen: number;
    sleeveCol: string;
    sleeveSh: string;
    cuffCol?: string;
    skin: string;
    skinSh: string;
    hand: HandStyle;
    width: number;
    watch?: boolean;
    stripes?: string;
    longSleeve?: boolean;
    scale?: number;
  }
) {
  // Angle convention: 0 deg = straight down (+Y). Positive shoulderDeg swings OUTWARD/UPWARD.
  // Positive elbowDeg curls the forearm UPWARD/INWARD naturally (like a bicep curl / hands-to-heart / waving);
  // Negative elbowDeg bends inward/down toward the hip (classic hand-on-hip)!
  const a1 = Math.PI / 2 - side * rad(shoulderDeg);
  const elbow: P2 = [
    shoulder[0] + Math.cos(a1) * opts.upperLen,
    shoulder[1] + Math.sin(a1) * opts.upperLen,
  ];
  const a2 = a1 - side * rad(elbowDeg);
  const wrist: P2 = [
    elbow[0] + Math.cos(a2) * opts.lowerLen,
    elbow[1] + Math.sin(a2) * opts.lowerLen,
  ];

  const ol = 8.0;
  const wUpA = opts.width;
  const wUpB = opts.width * 0.90;
  const wForeA = opts.width * 0.78;
  const wForeB = opts.width * 0.64;

  if (opts.longSleeve) {
    drawSeamlessBentLimb(p, shoulder, elbow, wrist, wUpA, wUpB, wForeB, opts.sleeveCol, opts.sleeveSh, ol);
    if (opts.cuffCol) {
      const c0: P2 = [wrist[0] - Math.cos(a2) * 14, wrist[1] - Math.sin(a2) * 14];
      drawLimbSegment(p, c0, wrist, opts.width * 0.78, opts.width * 0.78, opts.cuffCol, opts.sleeveSh, 6.2);
    }
  } else {
    // 1. Unified Ink Silhouette for full bent arm (seamless elbow transition!)
    const slEnd: P2 = [
      shoulder[0] + Math.cos(a1) * (opts.upperLen * 0.95),
      shoulder[1] + Math.sin(a1) * (opts.upperLen * 0.95),
    ];
    p.poly(capsulePts(elbow, wrist, wForeA / 2 + ol * 0.5, wForeB / 2 + ol * 0.5), INK, 0);
    p.poly(capsulePts(shoulder, slEnd, wUpA / 2 + ol * 0.52, wUpB / 2 + ol * 0.52), INK, 0);

    // 2. Smooth skin forearm emerging naturally from sleeve
    const foreCap = capsulePts(elbow, wrist, wForeA / 2, wForeB / 2);
    p.poly(foreCap, opts.skin, 0);
    shadeCapsule(p, elbow, wrist, wForeA / 2, wForeB / 2, foreCap, opts.skinSh);

    // 3. Upper sleeve overlapping elbow cleanly (NO ugly dividing black ring inside sleeve!)
    const upCap = capsulePts(shoulder, slEnd, wUpA / 2, wUpB / 2);
    p.poly(upCap, opts.sleeveCol, 0);
    shadeCapsule(p, shoulder, slEnd, wUpA / 2, wUpB / 2, upCap, opts.sleeveSh, opts.stripes);

    // Clean curved sleeve hem / rolled cuff perpendicular to upper arm!
    const nx = -Math.sin(a1), ny = Math.cos(a1);
    const halfW = wUpB * 0.52;
    if (opts.cuffCol) {
      const cA: P2 = [slEnd[0] - Math.cos(a1) * 14, slEnd[1] - Math.sin(a1) * 14];
      const cB: P2 = [slEnd[0] + Math.cos(a1) * 4, slEnd[1] + Math.sin(a1) * 4];
      drawLimbSegment(p, cA, cB, wUpB * 1.04, wUpB * 1.02, opts.cuffCol, opts.sleeveSh, 6.2);
    } else {
      // Crisp cartoon sleeve opening hem line
      p.stroke([
        [slEnd[0] - nx * halfW, slEnd[1] - ny * halfW],
        [slEnd[0] + nx * halfW, slEnd[1] + ny * halfW],
      ], 6.0, INK);
    }
  }

  // Hero's gold wristwatch!
  if (opts.watch) {
    const wx = wrist[0] - Math.cos(a2) * 16;
    const wy = wrist[1] - Math.sin(a2) * 16;
    const nx = -Math.sin(a2) * (opts.width * 0.34);
    const ny = Math.cos(a2) * (opts.width * 0.34);
    p.stroke([[wx - nx, wy - ny], [wx + nx, wy + ny]], 10, INK);
    p.stroke([[wx - nx, wy - ny], [wx + nx, wy + ny]], 5.5, "#4a3326");
    p.ell(wx, wy, 9.5, 9.5, HERO_PALETTE.buckle, 3.5);
  }

  // Real cartoon hand with thumb & fingers!
  drawCartoonHand(p, wrist, a2, side, opts.skin, opts.skinSh, opts.hand, opts.scale ?? 1);
}

/** Articulated Seamless 2-Bone Cartoon Leg with real rounded trousers, smooth knee bends & detailed footwear! */
function drawArticulatedLeg(
  p: Pen,
  hip: P2,
  side: -1 | 1,
  hipDeg: number,
  kneeDeg: number,
  footDeg: number,
  opts: {
    thighLen: number;
    calfLen: number;
    width: number;
    pantsCol: string;
    pantsSh: string;
    cuffCol?: string;
    shoeCol: string;
    shoeSh: string;
    soleCol: string;
    accentCol: string;
    shoeScale?: number;
    boot?: boolean;
    facing?: number; // -1 left, 0 front-neutral, +1 right
  }
) {
  // Unified leg convention:
  // hipDeg: 0 = straight down; + swings leg to viewer's RIGHT, - swings leg to viewer's LEFT.
  // kneeDeg: positive ALWAYS bends knee naturally backward relative to facing direction!
  const facing = opts.facing ?? 0;
  const bendSign = facing < 0 ? -1 : 1;
  const a1 = Math.PI / 2 - rad(hipDeg);
  const knee: P2 = [
    hip[0] + Math.cos(a1) * opts.thighLen,
    hip[1] + Math.sin(a1) * opts.thighLen,
  ];
  const a2 = a1 + bendSign * rad(kneeDeg);
  const ankle: P2 = [
    knee[0] + Math.cos(a2) * opts.calfLen,
    knee[1] + Math.sin(a2) * opts.calfLen,
  ];

  // Seamless 2-bone tapered leg with ZERO dark ring across the knee!
  drawSeamlessBentLimb(p, hip, knee, ankle, opts.width, opts.width * 0.88, opts.width * 0.72, opts.pantsCol, opts.pantsSh, 8.2);

  // Rolled denim cuff at ankle if provided
  if (opts.cuffCol) {
    const cTop: P2 = [ankle[0] - Math.cos(a2) * 16, ankle[1] - Math.sin(a2) * 16];
    drawLimbSegment(p, cTop, ankle, opts.width * 0.84, opts.width * 0.82, opts.cuffCol, opts.pantsSh, 6.4);
  }

  // Detailed Shoe / Sneaker / Boot — toes face movement direction when walking/facing, or outward in neutral stance!
  const sc = opts.shoeScale ?? 1;
  const isStriding = Math.abs(hipDeg) > 13 || Math.abs(kneeDeg) > 8;
  const s = isStriding ? (facing < 0 ? -1 : 1) : (facing !== 0 && Math.abs(hipDeg) > 10 ? (facing < 0 ? -1 : 1) : side);
  const ang = rad(footDeg * (s >= 0 ? 1 : -1));
  const ol = 8 * sc;
  const ax = ankle[0], ay = ankle[1];
  const T = (pts: P2[]) => {
    const scaled = pts.map(([x, y]) => [ax + (x - ax) * sc, ay + (y - ay) * sc] as P2);
    return ang ? rotPts(scaled, ang, ax, ay) : scaled;
  };

  if (!opts.boot) {
    p.poly(T([[ax - 14, ay - 16], [ax + 14, ay - 16], [ax + 15, ay + 4], [ax - 15, ay + 4]]), opts.soleCol, ol * 0.75);
  }
  const topY = opts.boot ? ay - 16 : ay - 4;
  const upper = T([
    [ax - s * 22, topY], [ax + s * 14, topY], [ax + s * 42, ay + 12],
    [ax + s * 60, ay + 24], [ax + s * 62, ay + 38], [ax - s * 25, ay + 38], [ax - s * 25, ay + 10],
  ]);
  p.gradFill(upper, opts.shoeCol, opts.shoeSh, rad(-120), 0.35);
  p.clip(upper, () => {
    if (!opts.boot) {
      p.ell(ax + s * 54, ay + 33, 21 * sc, 19 * sc, opts.soleCol, 5 * sc);
      p.poly(T([[ax - s * 2, ay + 15], [ax + s * 16, ay + 15], [ax + s * 7, ay + 30], [ax - s * 10, ay + 30]]), opts.accentCol, 3.5 * sc);
      // Crisp sneaker shoelace accents
      for (const ly of [5, 13]) {
        p.stroke(T([[ax + s * 14, ay + ly], [ax + s * 28, ay + ly + 3]]), 3.6 * sc, WHITE);
      }
    }
  });
  p.poly(upper, null, ol);

  // Crisp white rubber / boot sole (lands right at ay + 48*sc)
  p.poly(T([[ax - s * 26, ay + 33], [ax + s * 64, ay + 33], [ax + s * 62, ay + 48], [ax - s * 24, ay + 48]]), opts.soleCol, ol);
}

/** Upgraded Studio-Grade Face V3 (colored irises + thick upper lashes + starry idea eyes + flying sweat + lip-sync!) */
function drawFaceV2(
  p: Pen,
  cx: number,
  cy: number,
  W: number,
  role: CastRole,
  pose: RigPoseV2
) {
  const u = W / 100;
  const lw = 3.8 * u;
  const expr: ExprV2 = pose.expr ?? "confident";
  const facing = pose.facing ?? 0;
  const lookX = pose.lookX ?? facing * 0.4;
  const lookY = pose.lookY ?? 0;
  const blink = Math.max(0, Math.min(1, pose.blink ?? 0));
  const mouthOpen = Math.max(0, Math.min(1, pose.mouthOpen ?? 0));
  const blushAmt = Math.max(
    pose.blush ?? 0,
    expr === "touched" ? 0.85 : expr === "laugh" ? 0.52 : expr === "warm" ? 0.34 : 0.14
  );
  const sweatAmt = Math.max(pose.sweat ?? 0, expr === "panic" ? 0.85 : expr === "cringe" ? 0.65 : 0);
  const swPh = pose.sweatPhase ?? 0;

  const fx = cx + 7.5 * u * facing;
  const ex = (expr === "shock" || expr === "panic" ? 15.0 : 15.4) * u;
  const ey = cy + 5.2 * u;
  const hasLashes = role === "mom" || role === "sister";
  const hasGlasses = role === "dad";
  const skin = role === "dad" ? FAMILY_PALETTE.dadSkin : role === "mom" ? FAMILY_PALETTE.momSkin : HERO_PALETTE.skin;
  const irisCol =
    role === "hero" ? "#6e3e24" : role === "sister" ? "#5d3f8a" : role === "mom" ? "#7a492b" : "#3f3630";

  // Soft warm cheek blush (always adds gentle studio appeal, stronger on laugh/touched/warm!)
  if (blushAmt > 0.04) {
    const g = p.g;
    g.save();
    for (const s of [-1, 1]) {
      const [bx, by] = p.P(fx + s * (ex + 8.5 * u), ey + 15.0 * u);
      g.beginPath();
      g.ellipse(bx, by, 11.2 * u, 6.5 * u, 0, 0, Math.PI * 2);
      g.fillStyle = `rgba(242, 108, 118, ${(0.38 * blushAmt).toFixed(2)})`;
      g.fill();
    }
    g.restore();
  }

  // Cute sculpted cartoon nose with soft shadow!
  p.arc(fx + facing * 3.0 * u, ey + 9.5 * u, 3.9 * u, 3.0 * u, 15, 165, 2.8 * u, "#9e634a");

  // ---- STUDIO MULTI-LAYER EYES & EYEBROWS ----
  for (const s of [-1, 1]) {
    const x = fx + s * ex;
    const by = ey - 18.2 * u;

    if (blink > 0.72) {
      p.arc(x, ey + 1 * u, 9.2 * u, 4.6 * u, 15, 165, lw * 1.1);
    } else if (expr === "cringe") {
      // Bold hilarious sour squint (> <) for Dad's salty gulp!!
      p.stroke([
        [x - s * 10.5 * u, ey - 7.5 * u],
        [x + s * 6.5 * u, ey + 0.5 * u],
        [x - s * 10.5 * u, ey + 8.0 * u],
      ], lw * 1.25);
    } else if (expr === "laugh") {
      p.arc(x, ey + 4.5 * u, 10.0 * u, 7.8 * u, 195, 345, lw * 1.15);
    } else if (expr === "grin") {
      p.arc(x, ey + 3 * u, 9.2 * u, 6.4 * u, 200, 340, lw * 1.1);
    } else if (expr === "shock" || expr === "panic") {
      const erx = (expr === "panic" ? 12.6 : 11.8) * u;
      const ery = (expr === "panic" ? 13.8 : 12.8) * u;
      p.ell(x, ey, erx, ery, WHITE, 3.0 * u);
      const px = x + lookX * 4.0 * u;
      const py = ey + lookY * 3.4 * u;
      // Shrunk panicked iris ring + pinpoint pupil!
      p.dot(px, py, (expr === "panic" ? 4.4 : 5.2) * u, irisCol);
      p.dot(px, py, (expr === "panic" ? 2.5 : 3.1) * u, INK);
      p.dot(px - 1.5 * u, py - 1.5 * u, 1.5 * u, WHITE);
    } else if (expr === "touched") {
      // Heartwarming teary sparkling eyes for Mom!!
      p.ell(x, ey, 11.0 * u, 12.2 * u, WHITE, 2.7 * u);
      const px = x + lookX * 2.5 * u;
      const py = ey + lookY * 2.0 * u;
      p.ell(px, py + 0.5 * u, 7.4 * u, 8.8 * u, irisCol, 0);
      p.ell(px, py + 0.5 * u, 4.6 * u, 5.6 * u, INK, 0);
      p.dot(px - 2.8 * u, py - 3.0 * u, 3.2 * u, WHITE);
      p.dot(px + 2.5 * u, py + 2.8 * u, 1.8 * u, WHITE);
      // Thick expressive upper lid arch
      p.arc(x, ey - 1 * u, 11.0 * u, 11.5 * u, 195, 345, 4.2 * u);
      // Shimmering tear pool + rolling joyful teardrop!
      p.ell(x + s * 4.2 * u, ey + 9.8 * u, 4.6 * u, 3.2 * u, SWEAT, 1.6 * u);
      p.ell(x + s * 6.8 * u, ey + 15.8 * u, 2.8 * u, 3.8 * u, SWEAT_HI, 1.4 * u);
    } else if (expr === "idea") {
      // Sparkling bright golden-star Eureka eyes!!
      p.ell(x, ey, 11.0 * u, 12.4 * u, WHITE, 2.8 * u);
      const px = x + lookX * 3.0 * u;
      const py = ey - 1.0 * u + lookY * 2.0 * u;
      p.ell(px, py, 7.2 * u, 8.4 * u, irisCol, 0);
      p.ell(px, py, 4.4 * u, 5.2 * u, INK, 0);
      // Sparkling 4-point golden-white catchlight star!
      const spPts: P2[] = [];
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const rr = (k % 2 === 0 ? 4.4 : 1.7) * u;
        spPts.push([px - 1.4 * u + Math.cos(a) * rr, py - 1.8 * u + Math.sin(a) * rr]);
      }
      p.poly(spPts, "#fff8b8", 0);
      p.dot(px + 2.4 * u, py + 2.8 * u, 1.5 * u, WHITE);
      p.arc(x, ey - 1 * u, 11.0 * u, 11.8 * u, 195, 345, 4.0 * u);
    } else {
      // Studio stylized glossy cartoon eyes (white sclera + colored iris + dark pupil + dual catchlights + thick upper lash!)
      const rx = 9.8 * u, ry = (expr === "stern" || expr === "smug" ? 8.6 : 11.2) * u;
      p.ell(x, ey, rx, ry, WHITE, 2.5 * u);
      const px = x + lookX * 3.5 * u;
      const py = ey + lookY * 2.6 * u + (expr === "think" ? -2.2 * u : 0);
      p.ell(px, py, 6.4 * u, 7.6 * u, irisCol, 0);
      p.ell(px, py, 3.8 * u, 4.6 * u, INK, 0);
      p.dot(px - 2.3 * u, py - 2.6 * u, 2.5 * u, WHITE);
      p.dot(px + 1.8 * u, py + 2.2 * u, 1.1 * u, WHITE);
      // Bold curved upper eyelid arch for appeal!
      p.arc(x, ey - 0.6 * u, rx, ry, 195, 345, 4.0 * u);

      const lidDrop = Math.max(blink, expr === "stern" ? 0.44 : expr === "smug" ? 0.36 : expr === "determined" ? 0.28 : 0);
      if (lidDrop > 0.08) {
        const ly = ey - ry + lidDrop * ry * 1.45;
        p.poly([[x - rx - 1, ey - ry - 3], [x + rx + 1, ey - ry - 3], [x + rx + 1, ly], [x - rx - 1, ly]], skin, 0);
        p.stroke([[x - rx, ly], [x + rx, ly]], 3.2 * u, INK);
      }
    }

    // Feminine wing lashes on Mom & Sister
    if (hasLashes && expr !== "cringe") {
      p.stroke([[x + s * 8.5 * u, ey - 5.5 * u], [x + s * 13.8 * u, ey - 9.2 * u]], 3.0 * u, INK);
      p.stroke([[x + s * 9.5 * u, ey - 1.5 * u], [x + s * 13.5 * u, ey - 3.5 * u]], 2.2 * u, INK);
    }

    // Expressive tapered eyebrows
    if (expr === "panic" || expr === "touched") {
      taper(p, [x - s * 8.8 * u, by - 4.8 * u], [x + s * 9.2 * u, by + 2.8 * u], 5.0 * u, 2.5 * u, INK);
    } else if (expr === "shock" || expr === "idea") {
      p.arc(x, by - 6.8 * u, 9.8 * u, 4.0 * u, 200, 340, 4.2 * u);
    } else if (expr === "stern" || expr === "determined" || expr === "cringe") {
      taper(p, [x - s * 9.8 * u, by + 4.8 * u], [x + s * 9.2 * u, by - 3.8 * u], 5.6 * u, 2.8 * u, INK);
    } else if (expr === "curious" || expr === "think" || expr === "smug") {
      const lift = s < 0 ? -5.8 * u : 2.2 * u;
      taper(p, [x - s * 8.8 * u, by + lift], [x + s * 8.8 * u, by + (s < 0 ? -2 * u : 0.6 * u)], 5.0 * u, 2.5 * u, INK);
    } else {
      taper(p, [x - s * 8.8 * u, by - 2.2 * u], [x + s * 8.8 * u, by - 3.4 * u], 5.0 * u, 2.5 * u, INK);
    }
  }

  // Dad's signature round glasses (drawn cleanly over eyes!)
  if (hasGlasses) {
    const gr = 14.8 * u;
    for (const s of [-1, 1]) {
      const x = fx + s * ex;
      p.ell(x, ey, gr, gr * 0.92, "rgba(235, 248, 255, 0.24)", 3.2 * u);
      p.stroke([[x - 7 * u, ey - 7 * u], [x - 2 * u, ey - 10 * u]], 2.4 * u, "rgba(255,255,255,0.72)");
    }
    p.stroke([[fx - ex + gr, ey - 1 * u], [fx + ex - gr, ey - 1 * u]], 3.2 * u, INK);
  }

  // ---- EXPRESSIVE MOUTH + CONTINUOUS LIP-SYNC ----
  const mx = cx + 7.5 * u * facing;
  const my = cy + 25.2 * u;

  const drawOpenD = (rx: number, ry: number, tongue = true, teeth = true) => {
    p.ell(mx, my - u, rx, ry, MOUTH, 0, 0, 180);
    if (teeth) {
      p.clip(
        [[mx - rx, my - u], [mx + rx, my - u], [mx + rx, my + 2.8 * u], [mx - rx, my + 2.8 * u]],
        () => p.ell(mx, my - u, rx, ry, WHITE, 0, 0, 180)
      );
    }
    if (tongue && ry > 6 * u) {
      p.ell(mx + 1.5 * u, my + 0.52 * ry, 0.46 * rx, 0.34 * ry, TONGUE, 0);
    }
    p.ell(mx, my - u, rx, ry, null, 3.2 * u, 0, 180);
  };

  if (expr === "cringe") {
    // Hilarious puckered squiggly sour mouth + puffed cheeks!!
    p.stroke([
      [mx - 14 * u, my + 3.5 * u],
      [mx - 7.5 * u, my - 3.5 * u],
      [mx, my + 4.5 * u],
      [mx + 7.5 * u, my - 3.5 * u],
      [mx + 14 * u, my + 3.5 * u],
    ], lw * 1.18, INK);
    p.arc(mx - 18.5 * u, my + 2 * u, 4.5 * u, 7.0 * u, 110, 250, 2.8 * u);
    p.arc(mx + 18.5 * u, my + 2 * u, 4.5 * u, 7.0 * u, -70, 70, 2.8 * u);
  } else if (expr === "shock" || expr === "panic") {
    const ry = (11.8 + mouthOpen * 4.8) * u;
    const rx = (expr === "panic" ? 12.0 : 10.2) * u;
    p.ell(mx, my + 3 * u, rx, ry, MOUTH, 3.4 * u);
    p.ell(mx, my + 3 * u + ry * 0.55, rx * 0.55, ry * 0.34, TONGUE, 0);
    if (expr === "panic") {
      p.poly([[mx - rx * 0.72, my + 3 * u - ry * 0.85], [mx + rx * 0.72, my + 3 * u - ry * 0.85], [mx + rx * 0.65, my + 3 * u - ry * 0.42], [mx - rx * 0.65, my + 3 * u - ry * 0.42]], WHITE, 2 * u);
    }
  } else if (expr === "laugh") {
    drawOpenD(16.8 * u, (11.8 + mouthOpen * 3.8) * u, true, true);
  } else if (expr === "explain" || mouthOpen > 0.22) {
    const ry = (5.0 + mouthOpen * 10.2) * u;
    const rx = (9.6 + mouthOpen * 4.4) * u;
    drawOpenD(rx, ry, mouthOpen > 0.42, true);
  } else if (expr === "grin" || expr === "idea" || expr === "touched") {
    drawOpenD(13.8 * u, 9.5 * u, expr === "touched", true);
  } else if (expr === "stern") {
    p.arc(mx, my + 7 * u, 9.8 * u, 5.5 * u, 200, 340, lw);
  } else if (expr === "think") {
    p.stroke([[mx - 6.5 * u, my + 2 * u], [mx + 7.5 * u, my - 1.5 * u]], lw);
  } else if (expr === "curious") {
    p.ell(mx + 2 * u, my + 2 * u, 5.0 * u, 5.8 * u, MOUTH, 2.8 * u);
  } else if (expr === "smug") {
    p.arc(mx + 3 * u, my - 3 * u, 11.5 * u, 5.8 * u, 5, 138, lw);
  } else {
    p.arc(mx + 1 * u, my - 4 * u, 11.2 * u, 6.4 * u, 12, 168, lw);
  }

  // ---- ANIMATED FLYING SWEAT BEADS (Panic / Stress / Cringe!) ----
  if (sweatAmt > 0.08) {
    const sideDir = facing >= 0 ? -1 : 1;
    const sx = cx + sideDir * 42 * u;
    const slide = ((swPh * 0.45) % 1) * 14 * u;
    const sy = cy - 14 * u + (1 - sweatAmt) * 14 * u + slide;
    const dr = 11.5 * u;
    const dropPts: P2[] = [
      [sx, sy - dr * 1.45],
      [sx + dr * 0.85, sy + dr * 0.2],
      [sx + dr * 0.65, sy + dr * 0.95],
      [sx, sy + dr * 1.15],
      [sx - dr * 0.65, sy + dr * 0.95],
      [sx - dr * 0.85, sy + dr * 0.2],
    ];
    p.poly(dropPts, SWEAT, 3.2 * u);
    p.ell(sx - dr * 0.25, sy + dr * 0.25, dr * 0.24, dr * 0.42, SWEAT_HI, 0);

    // Extra flying stress bead when super panicked/cringing!
    if (sweatAmt > 0.72) {
      const fPh = ((swPh * 0.7 + 0.4) % 1);
      const bx2 = cx - sideDir * (48 + fPh * 16) * u;
      const by2 = cy - (26 - fPh * 22) * u;
      p.ell(bx2, by2, 5.2 * u, 7.6 * u, SWEAT, 2.4 * u);
    }
  }
}

/** Hero's signature detailed red lightning cap (with reactive capPop lift on shocks & jumps!) */
function drawHeroCapV2(p: Pen, cx: number, hc: number, a: number, b: number, rot: number, light: number, facing: number, capPop = 0) {
  const P = HERO_PALETTE;
  const W = 2 * a, u = W / 100;
  const ow = 9.2;
  const popLift = capPop * 26;
  const capTilt = rot + rad(-2.2 - capPop * 9 * (facing || 1));
  const R = (pts: P2[]) => rotPts(pts.map(([x, y]) => [x, y - popLift] as P2), capTilt, cx, hc - popLift);
  const rimY = hc - 0.34 * b;
  const crownTop = hc - 1.18 * b;
  const hw = a * 1.08;

  // Hair locks & spiky shock tuft peeking from under brim (stays anchored to head!)
  const RH = (pts: P2[]) => rotPts(pts, rot, cx, hc);
  for (const s of [-1, 1]) {
    p.poly(RH([
      [cx + s * a * 0.86, rimY - 2], [cx + s * a * 1.05, rimY + 18],
      [cx + s * a * 0.96, rimY + 46], [cx + s * a * 0.82, rimY + 32],
    ]), P.hair, ow * 0.78);
  }
  p.poly(RH([
    [cx - a * 0.72, rimY + 4], [cx - a * 0.24, rimY + 8],
    [cx - a * 0.42, rimY + 35], [cx - a * 0.56, rimY + 21], [cx - a * 0.78, rimY + 36],
  ]), P.hair, ow * 0.76);
  if (capPop > 0.15) {
    // Spiky hair popping underneath lifted cap!
    p.poly(RH([
      [cx - a * 0.65, rimY + 2], [cx - a * 0.32, rimY - 28 * capPop],
      [cx, rimY - 6], [cx + a * 0.26, rimY - 32 * capPop], [cx + a * 0.65, rimY + 2],
    ]), P.hair, ow * 0.72);
  }

  // Soft brow shadow
  p.g.save();
  p.path(RH([[cx - a * 0.86, rimY + 2], [cx + a * 0.88, rimY + 2], [cx + a * 0.80, rimY + 22], [cx - a * 0.80, rimY + 22]]), true);
  p.g.fillStyle = `rgba(42, 20, 36, ${(0.14 * (1 - capPop * 0.7)).toFixed(2)})`;
  p.g.fill();
  p.g.restore();

  // Structured dome
  const domePts: P2[] = [];
  for (let i = 0; i <= 22; i++) {
    const ang = Math.PI + (i / 22) * Math.PI;
    domePts.push([cx + Math.cos(ang) * hw, rimY + Math.sin(ang) * (rimY - crownTop)]);
  }
  const browCurve = quadCurve([cx + hw, rimY], [cx, rimY + 14], [cx - hw, rimY], 12);
  const dome = R([...domePts, ...browCurve.slice(1)]);
  p.shadedFill(dome, P.cap, P.capShade, light, hw, 0.38, 0.9, 1.25);

  p.clip(dome, () => {
    const sheen = R([[cx - hw * 0.65, crownTop + 26], [cx - hw * 0.18, crownTop + 14], [cx - hw * 0.28, rimY - 14], [cx - hw * 0.76, rimY - 8]]);
    p.g.save(); p.path(sheen, true); p.g.fillStyle = "rgba(255, 224, 210, 0.22)"; p.g.fill(); p.g.restore();
    const topBtn: P2 = [cx, crownTop + 4];
    p.stroke(R(quadCurve(topBtn, [cx - hw * 0.52, crownTop + 45], [cx - hw * 0.54, rimY + 10], 12)), 3.6, P.capSeam);
    p.stroke(R(quadCurve(topBtn, [cx + hw * 0.52, crownTop + 45], [cx + hw * 0.54, rimY + 10], 12)), 3.6, P.capSeam);
  });
  p.inkRing(dome, ow, thickAngle(light), 0.42);

  // Top button
  const [tbx, tby] = R([[cx, crownTop - 2]])[0];
  p.ell(tbx, tby, 14, 9, P.capBrim, ow * 0.72);

  // Signature Lightning Bolt Patch Emblem
  const bx = cx + facing * 6 * u;
  const by = rimY - 35;
  const [ex, ey] = R([[bx, by]])[0];
  p.ell(ex, ey, 30, 27, P.badgeBg, 6.2);
  const [rx, ry] = p.P(ex, ey);
  const totalRot = capTilt + (p.rot ? p.rot[0] : 0);
  p.g.save();
  p.g.beginPath(); p.g.ellipse(rx, ry, 23.5, 20.5, totalRot, 0, Math.PI * 2);
  p.g.strokeStyle = P.badgeRim; p.g.lineWidth = 3.2; p.g.stroke();
  p.g.restore();
  p.poly(R([[bx + 6, by - 20], [bx - 13, by + 2], [bx - 1, by + 2], [bx - 8, by + 20], [bx + 14, by - 3], [bx + 2, by - 3]]), P.bolt, 2.8);

  // Curved Front Brim
  const bw = hw * 1.12;
  const shiftX = facing * 8 * u;
  const underArch = R([
    ...quadCurve([cx - bw + shiftX, rimY + 12], [cx + shiftX, rimY - 10], [cx + bw + shiftX, rimY + 12], 12),
    ...quadCurve([cx + bw + shiftX, rimY + 12], [cx + shiftX, rimY + 4], [cx - bw + shiftX, rimY + 12], 12),
  ]);
  p.poly(underArch, P.capUnder, ow * 0.85);
  const topBrim = R([
    ...quadCurve([cx - hw * 1.02 + shiftX * 0.4, rimY - 3], [cx + shiftX * 0.5, rimY - 18], [cx + hw * 1.02 + shiftX * 0.4, rimY - 3], 12),
    [cx + bw + shiftX, rimY + 12],
    ...quadCurve([cx + bw + shiftX, rimY + 12], [cx + shiftX, rimY - 10], [cx - bw + shiftX, rimY + 12], 12).reverse(),
  ]);
  p.gradFill(topBrim, P.cap, P.capBrim, light, 0.3);
  p.stroke(R(quadCurve([cx - bw * 0.88 + shiftX, rimY + 6], [cx + shiftX, rimY - 12], [cx + bw * 0.88 + shiftX, rimY + 6], 10)), 2.4, P.capSeam);
  p.poly(topBrim, null, ow * 0.88);
}

/**
 * MAIN CHARACTER RIG V2 RENDERER (600x1000 canvas, soles anchored cleanly at y = 975!)
 * Supports smooth continuous per-frame arm/leg kinematics, squash & stretch, blinking, lip-sync & 15 reactions!
 */
export function drawFamilyV2(p: Pen, role: CastRole, pose: RigPoseV2 = {}) {
  const g = p.g;
  const HP = HERO_PALETTE;
  const FP = FAMILY_PALETTE;
  const light = pose.light ?? rad(-120);
  const facing = pose.facing ?? 0;
  const ol = 10.5;
  const thick = thickAngle(light);

  // Squash & Stretch anchored around the soles (302, 975) so feet stay firmly planted!
  const sx = pose.squashX ?? 1;
  const sy = pose.squashY ?? 1;
  g.save();
  if (sx !== 1 || sy !== 1) {
    g.translate(302, 975);
    g.scale(sx, sy);
    g.translate(-302, -975);
  }

  // Per-character true proportional heights & palettes
  const cfg =
    role === "dad"
      ? {
          hipY: 734, thigh: 98, calf: 96, legW: 42,
          torsoY: 604, torsoA: 108, torsoB: 152,
          shY: 536, shOff: 90, uArm: 84, lArm: 78, armW: 36,
          hx: 302, hy: 326, ha: 122, hb: 115,
          skin: FP.dadSkin, skinSh: FP.dadSkinSh,
          pants: FP.dadPants, pantsSh: FP.dadPantsSh, cuff: undefined,
          shoe: FP.dadBoot, shoeSh: FP.dadBootSh, sole: FP.dadSole, accent: FP.dadBelt, boot: true, shoeScale: 1.02,
          sleeve: FP.dadShirt, sleeveSh: FP.dadShirtSh, cuffArm: FP.dadShirt, longSleeve: false,
          handScale: 1.08,
        }
      : role === "mom"
      ? {
          hipY: 750, thigh: 92, calf: 88, legW: 34,
          torsoY: 618, torsoA: 94, torsoB: 146,
          shY: 548, shOff: 78, uArm: 78, lArm: 74, armW: 30,
          hx: 302, hy: 350, ha: 116, hb: 110,
          skin: FP.momSkin, skinSh: FP.momSkinSh,
          pants: FP.momSkin, pantsSh: FP.momSkinSh, cuff: undefined,
          shoe: FP.momShoe, shoeSh: "#ddd7ca", sole: WHITE, accent: FP.momCardi, boot: false, shoeScale: 0.94,
          sleeve: FP.momCardi, sleeveSh: FP.momCardiSh, cuffArm: FP.momCardi, longSleeve: false,
          handScale: 0.98,
        }
      : role === "sister"
      ? {
          hipY: 778, thigh: 76, calf: 76, legW: 33,
          torsoY: 668, torsoA: 84, torsoB: 124,
          shY: 610, shOff: 68, uArm: 66, lArm: 64, armW: 28,
          hx: 302, hy: 450, ha: 110, hb: 103,
          skin: FP.sisSkin, skinSh: FP.sisSkinSh,
          pants: FP.sisDenim, pantsSh: FP.sisDenimSh, cuff: FP.sisDenim,
          shoe: FP.sisShoe, shoeSh: FP.sisShoeSh, sole: WHITE, accent: FP.sisYellow, boot: false, shoeScale: 0.88,
          sleeve: FP.sisTee, sleeveSh: FP.sisTeeSh, cuffArm: undefined, longSleeve: false,
          handScale: 0.92,
        }
      : {
          // HERO (Protagonist!)
          hipY: 748, thigh: 92, calf: 90, legW: 39,
          torsoY: 622, torsoA: 98, torsoB: 145,
          shY: 550, shOff: 82, uArm: 78, lArm: 74, armW: 34,
          hx: 302, hy: 356, ha: 119, hb: 112,
          skin: HP.skin, skinSh: HP.skinShade,
          pants: HP.pants, pantsSh: HP.pantsShade, cuff: HP.jacket,
          shoe: HP.shoe, shoeSh: HP.shoeShade, sole: HP.sole, accent: HP.sole, boot: false, shoeScale: 0.98,
          sleeve: HP.jacket, sleeveSh: HP.jacketShade, cuffArm: "#46638c", longSleeve: false,
          handScale: 1.02,
        };

  // ==================== 1. ARTICULATED LEGS, CROUCH & FOOTWEAR ====================
  const crouch = Math.max(0, Math.min(1, pose.crouch ?? 0));
  const dropY = crouch * 92;
  const legScale = 1 - crouch * 0.48;
  const hipSpread = (role === "sister" ? 28 : role === "mom" ? 26 : 32) + crouch * 12;

  drawArticulatedLeg(
    p,
    [302 - hipSpread, cfg.hipY + dropY],
    -1,
    (pose.lHip ?? -6) - crouch * 24,
    (pose.lKnee ?? 0) + crouch * 40,
    pose.lFoot ?? 0,
    {
      thighLen: cfg.thigh * legScale, calfLen: cfg.calf * legScale, width: cfg.legW,
      pantsCol: cfg.pants, pantsSh: cfg.pantsSh, cuffCol: cfg.cuff,
      shoeCol: cfg.shoe, shoeSh: cfg.shoeSh, soleCol: cfg.sole, accentCol: cfg.accent,
      shoeScale: cfg.shoeScale, boot: cfg.boot, facing,
    }
  );
  drawArticulatedLeg(
    p,
    [302 + hipSpread, cfg.hipY + dropY],
    1,
    (pose.rHip ?? 6) + crouch * 24,
    (pose.rKnee ?? 0) + crouch * 40,
    pose.rFoot ?? 0,
    {
      thighLen: cfg.thigh * legScale, calfLen: cfg.calf * legScale, width: cfg.legW,
      pantsCol: cfg.pants, pantsSh: cfg.pantsSh, cuffCol: cfg.cuff,
      shoeCol: cfg.shoe, shoeSh: cfg.shoeSh, soleCol: cfg.sole, accentCol: cfg.accent,
      shoeScale: cfg.shoeScale, boot: cfg.boot, facing,
    }
  );

  // Translate upper body cleanly down during crouch squat!
  g.save();
  if (dropY > 0.1) g.translate(0, dropY);

  // ==================== 2. TORSO, DEPTH-SORTED BACK ARM & ICONIC CLOTHING ====================
  const bodyTilt = rad(pose.bodyTilt ?? 0);
  p.rot = [bodyTilt, 302, cfg.hipY];
  const shShift = facing * 7;

  const drawArm = (side: -1 | 1) => {
    const isLeft = side === -1;
    const isRed = (isLeft && pose.handRed === "left") || (!isLeft && pose.handRed === "right");
    drawArticulatedArm(
      p,
      [302 + side * cfg.shOff + shShift, cfg.shY],
      side,
      isLeft ? (pose.lShoulder ?? 22) : (pose.rShoulder ?? 22),
      isLeft ? (pose.lElbow ?? 18) : (pose.rElbow ?? 18),
      {
        upperLen: cfg.uArm, lowerLen: cfg.lArm,
        sleeveCol: cfg.sleeve, sleeveSh: cfg.sleeveSh, cuffCol: cfg.cuffArm,
        skin: isRed ? "#ff5c54" : cfg.skin,
        skinSh: isRed ? "#d62e26" : cfg.skinSh,
        hand: isLeft ? (pose.lHand ?? "open") : (pose.rHand ?? "open"),
        width: cfg.armW,
        watch: role === "hero" && isLeft,
        stripes: role === "sister" ? WHITE : undefined,
        longSleeve: cfg.longSleeve, scale: cfg.handScale,
      }
    );
  };

  // True 3/4 depth sorting: draw FAR arm BEHIND torso so characters feel dimensional in motion!
  if (facing > 0.25) drawArm(-1);
  else if (facing < -0.25) drawArm(1);

  const hairSwayRad = rad(pose.hairSway ?? 0);

  // Mom's flowing back hair drawn behind torso with inertial sway!
  if (role === "mom") {
    const swX = Math.sin(hairSwayRad) * 42;
    p.poly([
      [182, 340], [422, 340], [438 + swX, 558], [392 + swX, 578], [212 + swX, 578], [166 + swX, 558],
    ], FP.momHairSh, ol * 0.92);
  }

  // Sister's high bouncy ponytail behind head/shoulders with dynamic swing physics!
  if (role === "sister") {
    const ponyBase: P2[] = [
      [388, 376], [464, 354], [496, 434], [476, 516], [424, 492], [412, 428],
    ];
    const pony = hairSwayRad !== 0 ? rotPts(ponyBase, hairSwayRad, 396, 382) : ponyBase;
    p.gradFill(pony, FP.sisHair, FP.sisHairSh, light, 0.35);
    p.poly(pony, null, ol * 0.85);
    p.ell(396, 382, 16, 16, FP.sisYellow, 6);
  }

  // Torso contour
  const torsoPts = blobPts(302, cfg.torsoY, {
    a: cfg.torsoA, b: cfg.torsoB, nTop: 2.0, nBot: 2.15, egg: 0.05, asym: 0.03 * facing, rot: 0, noise: 0.005, seed: 42,
  }, 60);

  if (role === "hero") {
    p.gradFill(torsoPts, HP.tee, HP.teeShade, light, 0.35);
    p.clip(torsoPts, () => {
      p.arc(302 + shShift * 0.5, 486, 34, 24, 15, 165, 7, HP.teeShade);
      p.poly([[195, 728], [410, 728], [410, 756], [195, 756]], HP.belt, 6);
      p.poly([[282 + shShift, 724], [322 + shShift, 724], [322 + shShift, 760], [282 + shShift, 760]], HP.buckle, 5.5);
      p.poly([[292 + shShift, 732], [312 + shShift, 732], [312 + shShift, 752], [292 + shShift, 752]], HP.belt, 3.5);
      // Open navy denim jacket panels shifting subtly with 3/4 facing!
      const jL: P2[] = [[192, 468], [272 + shShift, 468], [264 + shShift, 748], [192, 748]];
      const jR: P2[] = [[332 + shShift, 468], [412, 468], [412, 748], [340 + shShift, 748]];
      p.gradFill(jL, HP.jacket, HP.jacketShade, light, 0.45);
      p.gradFill(jR, HP.jacket, HP.jacketShade, light, 0.15);
      p.stroke([[272 + shShift, 468], [264 + shShift, 748]], 7, INK);
      p.stroke([[332 + shShift, 468], [340 + shShift, 748]], 7, INK);
      p.stroke([[261 + shShift, 485], [253 + shShift, 738]], 3.2, HP.jacketStitch);
      p.stroke([[343 + shShift, 485], [351 + shShift, 738]], 3.2, HP.jacketStitch);
      for (const [px0, px1] of [[206 + shShift * 0.5, 250 + shShift * 0.5], [354 + shShift * 0.5, 398 + shShift * 0.5]] as const) {
        const pm = (px0 + px1) / 2;
        p.poly([[px0, 566], [px1, 566], [px1 - 2, 616], [px0 + 2, 616]], HP.jacket, 5);
        p.poly([[px0 - 2, 566], [px1 + 2, 566], [pm, 588]], HP.jacketShade, 5);
        p.dot(pm, 580, 4.8, HP.buckle);
      }
      for (const by of [624, 666, 704]) p.ell(254 + shShift, by, 5.2, 5.2, HP.buckle, 2.5);
    });
    p.inkRing(torsoPts, ol, thick, 0.4);
    p.poly([[232 + shShift, 494], [274 + shShift, 490], [266 + shShift, 538], [234 + shShift, 522]], HP.jacket, 7.5);
    p.poly([[372 + shShift, 494], [330 + shShift, 490], [338 + shShift, 538], [370 + shShift, 522]], HP.jacket, 7.5);
  } else if (role === "dad") {
    p.gradFill(torsoPts, FP.dadTee, "#ddd5c4", light, 0.35);
    p.clip(torsoPts, () => {
      p.poly([[185, 712], [420, 712], [420, 744], [185, 744]], FP.dadBelt, 6);
      p.poly([[282 + shShift, 708], [322 + shShift, 708], [322 + shShift, 746], [282 + shShift, 746]], FP.buckle, 5.5);
      const fL: P2[] = [[185, 448], [276 + shShift, 448], [268 + shShift, 720], [185, 720]];
      const fR: P2[] = [[328 + shShift, 448], [420, 448], [420, 720], [336 + shShift, 720]];
      p.gradFill(fL, FP.dadShirt, FP.dadShirtSh, light, 0.4);
      p.gradFill(fR, FP.dadShirt, FP.dadShirtSh, light, 0.15);
      for (let gx = 205; gx <= 405; gx += 34) {
        if (gx > 272 + shShift && gx < 332 + shShift) continue;
        p.stroke([[gx, 452], [gx, 718]], 4.2, "rgba(224, 190, 110, 0.45)");
      }
      for (let gy = 492; gy <= 700; gy += 38) {
        p.stroke([[188, gy], [272 + shShift, gy]], 4.2, "rgba(224, 190, 110, 0.45)");
        p.stroke([[332 + shShift, gy], [418, gy]], 4.2, "rgba(224, 190, 110, 0.45)");
      }
      p.stroke([[276 + shShift, 448], [268 + shShift, 720]], 7, INK);
      p.stroke([[328 + shShift, 448], [336 + shShift, 720]], 7, INK);
    });
    p.inkRing(torsoPts, ol, thick, 0.4);
    p.poly([[230 + shShift, 474], [276 + shShift, 470], [268 + shShift, 518], [234 + shShift, 502]], FP.dadShirt, 7.5);
    p.poly([[374 + shShift, 474], [328 + shShift, 470], [336 + shShift, 518], [370 + shShift, 502]], FP.dadShirt, 7.5);
  } else if (role === "mom") {
    p.gradFill(torsoPts, FP.momBlouse, FP.momBlouseSh, light, 0.35);
    p.clip(torsoPts, () => {
      p.arc(302 + shShift * 0.5, 484, 34, 30, 20, 160, 4, FP.momGold);
      p.ell(302 + shShift * 0.5, 516, 8, 8, FP.momGold, 2.5);
      p.gradFill([[198, 470], [276 + shShift, 470], [268 + shShift, 738], [198, 738]], FP.momCardi, FP.momCardiSh, light, 0.4);
      p.gradFill([[328 + shShift, 470], [406, 470], [406, 738], [336 + shShift, 738]], FP.momCardi, FP.momCardiSh, light, 0.15);
      p.stroke([[276 + shShift, 470], [268 + shShift, 738]], 6.5, INK);
      p.stroke([[328 + shShift, 470], [336 + shShift, 738]], 6.5, INK);
    });
    p.inkRing(torsoPts, ol, thick, 0.4);
    const skirt: P2[] = [[224, 704], [380, 704], [406, 842], [198, 842]];
    p.gradFill(skirt, FP.momSkirt, FP.momSkirtSh, light, 0.35);
    p.stroke([[302 + shShift * 0.6, 708], [302 + shShift * 0.6, 838]], 4.5, INK);
    p.stroke([[202, 826], [402, 826]], 3.2, FP.momGold);
    p.poly(skirt, null, ol * 0.9);
  } else {
    p.gradFill(torsoPts, WHITE, "#ebe6f4", light, 0.3);
    p.clip(torsoPts, () => {
      for (let sy2 = 556; sy2 <= 780; sy2 += 24) {
        p.stroke([[210, sy2], [394, sy2]], 10, FP.sisTee);
      }
      p.poly([[234 + shShift * 0.5, 560], [260 + shShift * 0.5, 560], [260 + shShift * 0.5, 646], [234 + shShift * 0.5, 646]], FP.sisDenim, 5.5);
      p.poly([[344 + shShift * 0.5, 560], [370 + shShift * 0.5, 560], [370 + shShift * 0.5, 646], [344 + shShift * 0.5, 646]], FP.sisDenim, 5.5);
      p.gradFill([[210, 628], [394, 628], [394, 796], [210, 796]], FP.sisDenim, FP.sisDenimSh, light, 0.35);
      p.stroke([[210, 628], [394, 628]], 6.5, INK);
      p.poly([[264 + shShift, 668], [340 + shShift, 668], [336 + shShift, 734], [268 + shShift, 734]], FP.sisDenim, 5.5);
      p.stroke([[270 + shShift, 675], [334 + shShift, 675]], 2.5, FP.sisStitch);
      const starPts: P2[] = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 22 : 9.5;
        starPts.push([302 + shShift + Math.cos(a) * r, 702 + Math.sin(a) * r]);
      }
      p.poly(starPts, FP.sisYellow, 3.5);
      p.ell(247 + shShift * 0.5, 634, 7.5, 7.5, FP.sisYellow, 3);
      p.ell(357 + shShift * 0.5, 634, 7.5, 7.5, FP.sisYellow, 3);
    });
    p.inkRing(torsoPts, ol, thick, 0.4);
  }

  // ==================== 3. FRONT ARTICULATED ARM(S) ====================
  if (facing > 0.25) {
    drawArm(1);
  } else if (facing < -0.25) {
    drawArm(-1);
  } else {
    drawArm(-1);
    drawArm(1);
  }

  // ==================== 4. SHADED NECK, EARS, HEAD, FACE & HAIR/CAP ====================
  p.poly([
    [282, cfg.hy + cfg.hb - 18], [322, cfg.hy + cfg.hb - 18],
    [324, cfg.hy + cfg.hb + 26], [280, cfg.hy + cfg.hb + 26],
  ], cfg.skinSh, 7);

  const headTilt = bodyTilt + rad(pose.headTilt ?? 0);
  p.rot = [headTilt, cfg.hx, cfg.hy + cfg.hb * 0.65];

  // Cute cartoon ears on both sides of the head!
  for (const s of [-1, 1]) {
    const earX = cfg.hx + s * (cfg.ha - 2);
    const earY = cfg.hy + 10;
    p.ell(earX, earY, 19, 24, cfg.skin, 7.5);
    p.arc(earX - s * 3, earY + 1, 9, 12, s > 0 ? -70 : 110, s > 0 ? 70 : 250, 3.8, "#a87058");
    if (role === "mom") {
      p.ell(earX + s * 4, earY + 24, 15, 16, null, 6.5, 0, 360, 0);
      p.g.save();
      const [ex2, ey2] = p.P(earX + s * 4, earY + 24);
      p.g.beginPath(); p.g.ellipse(ex2, ey2, 15, 16, headTilt, 0, Math.PI * 2);
      p.g.strokeStyle = FP.momGold; p.g.lineWidth = 5.5; p.g.stroke();
      p.g.restore();
    }
  }

  // Head bean superellipse
  const H = headBlob(cfg.ha * 0.9, cfg.hb * 1.04, facing || 1);
  H.a = cfg.ha; H.b = cfg.hb; H.nTop = 1.78; H.nBot = 2.26; H.egg = -0.10;
  H.asym = 0.045 * (facing || 1); H.rot = 0; H.noise = 0.004;
  const hp = blobPts(cfg.hx, cfg.hy, H, 68);
  p.shadedFill(hp, cfg.skin, cfg.skinSh, light, H.a, 0.42, 0.98, 1.24);

  // Hilarious lime-green nauseous tint clipped cleanly onto head when Dad takes his salty gulp!!
  const greenAmt = Math.max(0, Math.min(1, pose.tintGreen ?? 0));
  if (greenAmt > 0.05) {
    p.clip(hp, () => {
      p.g.save();
      const [gx, gy] = p.P(cfg.hx, cfg.hy - cfg.hb * 0.25);
      const gr = p.g.createRadialGradient(gx, gy, 15, gx, gy, cfg.ha * 1.35);
      gr.addColorStop(0, `rgba(148, 214, 72, ${(0.58 * greenAmt).toFixed(2)})`);
      gr.addColorStop(1, `rgba(92, 168, 56, ${(0.34 * greenAmt).toFixed(2)})`);
      p.g.fillStyle = gr;
      p.g.fillRect(0, 0, 600, 1000);
      p.g.restore();
    });
  }

  // Dad's full warm beard clipped seamlessly onto his chin!
  if (role === "dad") {
    p.clip(hp, () => {
      p.ell(cfg.hx, cfg.hy + cfg.hb * 0.68, cfg.ha * 1.02, cfg.hb * 0.72, FP.dadHair, 6);
      p.ell(cfg.hx + facing * 7, cfg.hy + 28, 38, 25, greenAmt > 0.2 ? "#b6d884" : cfg.skin, 0);
    });
  }
  p.inkRing(hp, ol * 1.0, thick, 0.44);

  // Draw super-expressive Face V3!
  drawFaceV2(p, cfg.hx, cfg.hy, 2 * H.a, role, pose);

  // Hair / Cap per family member (full outer dome arcs ensure zero skin ever peeks above hair!)
  const domeArc = (rx: number, ry: number, a0 = Math.PI * 1.02, a1 = Math.PI * 1.98, n = 22): P2[] => {
    const out: P2[] = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (a1 - a0);
      out.push([cfg.hx + Math.cos(a) * rx, cfg.hy + Math.sin(a) * ry]);
    }
    return out;
  };

  if (role === "hero") {
    drawHeroCapV2(p, cfg.hx, cfg.hy, H.a, H.b, 0, light, facing, pose.capPop ?? 0);
  } else if (role === "dad") {
    const dHair: P2[] = [
      ...domeArc(H.a * 1.11, H.b * 1.16, Math.PI * 1.01, Math.PI * 1.99, 24),
      [cfg.hx + H.a * 0.96, cfg.hy - 18],
      [cfg.hx + H.a * 0.42, cfg.hy - H.b * 0.48],
      [cfg.hx - H.a * 0.08, cfg.hy - H.b * 0.42],
      [cfg.hx - H.a * 0.46, cfg.hy - H.b * 0.54],
      [cfg.hx - H.a * 0.96, cfg.hy - 18],
    ];
    p.gradFill(dHair, FP.dadHair, "#32221c", light, 0.32);
    p.poly(dHair, null, ol * 0.88);
    p.stroke([[cfg.hx - H.a * 0.35, cfg.hy - H.b * 0.92], [cfg.hx + H.a * 0.25, cfg.hy - H.b * 0.72]], 4.2, "rgba(255,235,210,0.16)");
    p.stroke([[cfg.hx - H.a * 0.95, cfg.hy - 14], [cfg.hx - H.a * 0.78, cfg.hy - 30]], 6.5, FP.dadGray);
    p.stroke([[cfg.hx + H.a * 0.95, cfg.hy - 14], [cfg.hx + H.a * 0.78, cfg.hy - 30]], 6.5, FP.dadGray);
  } else if (role === "mom") {
    const mHair: P2[] = [
      [cfg.hx - H.a * 1.08, cfg.hy + 34],
      ...domeArc(H.a * 1.13, H.b * 1.16, Math.PI * 1.00, Math.PI * 2.00, 24),
      [cfg.hx + H.a * 1.08, cfg.hy + 34],
      [cfg.hx + H.a * 0.88, cfg.hy - 20],
      [cfg.hx + 16, cfg.hy - H.b * 0.56],
      [cfg.hx - 10, cfg.hy - H.b * 0.68],
      [cfg.hx - H.a * 0.88, cfg.hy - 20],
    ];
    p.gradFill(mHair, FP.momHair, FP.momHairSh, light, 0.35);
    p.poly(mHair, null, ol * 0.88);
  } else {
    const sHair: P2[] = [
      ...domeArc(H.a * 1.11, H.b * 1.15, Math.PI * 1.01, Math.PI * 1.99, 24),
      [cfg.hx + H.a * 0.94, cfg.hy - 18],
      [cfg.hx + 36, cfg.hy - 14],
      [cfg.hx + 18, cfg.hy - 44],
      [cfg.hx - 8, cfg.hy - 14],
      [cfg.hx - 38, cfg.hy - 44],
      [cfg.hx - H.a * 0.94, cfg.hy - 18],
    ];
    p.gradFill(sHair, FP.sisHair, FP.sisHairSh, light, 0.3);
    p.poly(sHair, null, ol * 0.88);
    const stPts: P2[] = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 18 : 8;
      stPts.push([cfg.hx - 54 + Math.cos(a) * r, cfg.hy - 58 + Math.sin(a) * r]);
    }
    p.poly(stPts, FP.sisYellow, 3.8);
  }

  // Optional reaction sparkle / stress marks right beside head!
  if ((pose.sparkle ?? 0) > 0.15) {
    const sp = pose.sparkle!;
    if (pose.expr === "cringe" || pose.expr === "panic") {
      for (const s of [-1, 1]) {
        const bx = cfg.hx + s * (cfg.ha + 36);
        const by = cfg.hy - 58;
        p.stroke([[bx, by], [bx + s * 26 * sp, by - 22 * sp]], 7, INK);
        p.stroke([[bx + s * 8, by + 26], [bx + s * 36 * sp, by + 18 * sp]], 6, INK);
      }
    } else {
      for (const [sx2, sy2, r2] of [
        [cfg.hx - cfg.ha - 36, cfg.hy - 72, 24 * sp],
        [cfg.hx + cfg.ha + 34, cfg.hy - 54, 18 * sp],
      ]) {
        const pts: P2[] = [];
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rr = i % 2 === 0 ? r2 : r2 * 0.34;
          pts.push([sx2 + Math.cos(a) * rr, sy2 + Math.sin(a) * rr]);
        }
        p.poly(pts, "#ffd23f", 4.5);
      }
    }
  }

  p.rot = null;
  g.restore(); // crouch translate restore
  g.restore(); // squash/stretch restore
}

/** Upgraded Caramel Dog V3 with smooth wagging tail + blur arcs, bouncy ears, 4-leg stride & guilty lifted paw! */
export type DogOptsV2 = {
  expr?: "happy" | "guilty" | "excited" | "bark" | "curious";
  walkPhase?: number;  // continuous radians; undefined = seated
  tailPhase?: number;  // continuous wag phase
  tailBlur?: boolean;  // cute comic motion arcs when tail wags fast!
  earBounce?: number;  // -1..+1 ear bounce
  guiltyPaw?: number;  // 0..1 awkwardly lifted front paw!
  headTilt?: number;   // deg
  squashY?: number;
  light?: number;
};

export function drawDogV2(p: Pen, opts: DogOptsV2 = {}) {
  const fur = "#d99b52", furSh = "#ad7234", belly = "#f7ead4", earCol = "#7a4924";
  const collar = "#e03530", tag = "#ffd23f";
  const light = opts.light ?? rad(-120);
  const ol = 10;
  const thick = thickAngle(light);
  const expr = opts.expr ?? "happy";
  const isWalk = opts.walkPhase !== undefined;
  const wp = opts.walkPhase ?? 0;
  const wag = Math.sin(opts.tailPhase ?? 0) * 0.58;
  const earB = (opts.earBounce ?? 0) * 14;
  const gPaw = Math.max(0, Math.min(1, opts.guiltyPaw ?? 0));

  p.g.save();
  const sy = opts.squashY ?? 1;
  if (sy !== 1) {
    p.g.translate(302, 975);
    p.g.scale(1 / Math.sqrt(sy), sy);
    p.g.translate(-302, -975);
  }

  // Smooth wagging tail + energetic cartoon motion arcs!
  const tailTip: P2 = [455 + Math.sin(wag) * 38, 695 + Math.cos(wag) * 22];
  if (opts.tailBlur) {
    p.arc(445, 706, 56, 36, -65, -5, 4.5, "rgba(36,23,38,0.45)");
    p.arc(452, 718, 42, 26, -55, 10, 3.5, "rgba(36,23,38,0.32)");
  }
  p.line([[375, 795], [422, 752], tailTip], fur, 24, true);
  p.dot(tailTip[0], tailTip[1], 14, belly);

  // Back legs (smooth 4-leg stride or cute seated haunch)
  if (isWalk) {
    const s1 = Math.sin(wp) * 38;
    const s2 = Math.sin(wp + Math.PI) * 38;
    drawLimbSegment(p, [348, 845], [348 + s1, 956 - Math.max(0, Math.cos(wp)) * 14], 24, 18, furSh, earCol, 7);
    p.ell(342 + s1, 962 - Math.max(0, Math.cos(wp)) * 14, 22, 13, belly, 6.5);
    drawLimbSegment(p, [238, 845], [238 + s2, 956 - Math.max(0, Math.cos(wp + Math.PI)) * 14], 24, 18, furSh, earCol, 7);
    p.ell(232 + s2, 962 - Math.max(0, Math.cos(wp + Math.PI)) * 14, 22, 13, belly, 6.5);
  } else {
    p.ell(355, 895, 52, 62, furSh, ol * 0.9);
    p.ell(336, 958, 30, 16, belly, 7);
  }

  // Body
  const bodyPts = blobPts(305, isWalk ? 830 : 855, {
    a: isWalk ? 104 : 88, b: isWalk ? 66 : 86, nTop: 2.0, nBot: 2.2, egg: 0.08, asym: 0, rot: 0, noise: 0.005, seed: 91,
  }, 56);
  p.gradFill(bodyPts, fur, furSh, light, 0.35);
  p.clip(bodyPts, () => {
    p.ell(258, isWalk ? 855 : 865, 58, 66, belly, 0);
    p.ell(348, isWalk ? 790 : 835, 52, 36, earCol, 0);
  });
  p.inkRing(bodyPts, ol, thick, 0.42);

  // Front legs (with awkward guilty lifted paw when caught red-handed!)
  if (isWalk) {
    const s1 = Math.sin(wp + Math.PI * 0.5) * 38;
    const s2 = Math.sin(wp + Math.PI * 1.5) * 38;
    drawLimbSegment(p, [258, 855], [258 + s1, 956 - Math.max(0, Math.cos(wp + Math.PI * 0.5)) * 14], 24, 18, fur, furSh, 7);
    p.ell(252 + s1, 962 - Math.max(0, Math.cos(wp + Math.PI * 0.5)) * 14, 22, 13, belly, 6.5);
    drawLimbSegment(p, [332, 855], [332 + s2, 956 - Math.max(0, Math.cos(wp + Math.PI * 1.5)) * 14], 24, 18, fur, furSh, 7);
    p.ell(326 + s2, 962 - Math.max(0, Math.cos(wp + Math.PI * 1.5)) * 14, 22, 13, belly, 6.5);
  } else {
    const pawX = 244 - gPaw * 46;
    const pawY = 955 - gPaw * 62;
    drawLimbSegment(p, [252, 855], [pawX, pawY], 24, 19, fur, furSh, 7);
    drawLimbSegment(p, [298, 855], [302, 955], 24, 19, fur, furSh, 7);
    p.ell(pawX - 8, pawY + 6, 24, 14, belly, 7);
    p.ell(296, 962, 24, 14, belly, 7);
  }

  // Collar + Golden Tag
  const cx = isWalk ? 236 : 268, cy = isWalk ? 785 : 776;
  p.stroke([[cx - 46, cy + 6], [cx + 46, cy + 6]], 24, INK);
  p.stroke([[cx - 44, cy + 6], [cx + 44, cy + 6]], 14, collar);
  p.ell(cx - 12, cy + 28, 15, 15, tag, 5.5);

  // Expressive Head with tilt & bouncy ears!
  const hx = isWalk ? 222 : 262, hy = isWalk ? 700 : 684;
  p.rot = [rad(opts.headTilt ?? (expr === "curious" ? 12 : expr === "guilty" ? -8 : 0)), hx, hy + 55];

  p.ell(hx + 72, hy + 10 - earB * 0.5, 32, 62, earCol, ol * 0.9, 0, 360, -18 - earB);
  const hp = blobPts(hx, hy, { a: 86, b: 80, nTop: 1.8, nBot: 2.3, egg: -0.08, asym: -0.08, rot: 0, noise: 0.004, seed: 95 }, 60);
  p.shadedFill(hp, fur, furSh, light, 86, 0.42, 0.95, 1.24);
  p.clip(hp, () => {
    p.ell(hx - 24, hy + 26, 54, 42, belly, 0);
    p.ell(hx - 46, hy - 14, 35, 31, earCol, 0);
  });
  p.inkRing(hp, ol, thick, 0.44);
  p.ell(hx + 66, hy + 24 - earB * 0.6, 30, 58, earCol, ol * 0.9, 0, 360, -10 - earB);

  // Glossy Expressive Dog Eyes!
  if (expr === "happy") {
    p.arc(hx - 46, hy - 10, 14, 11, 200, 340, 7.5);
    p.arc(hx + 4, hy - 10, 14, 11, 200, 340, 7.5);
  } else if (expr === "guilty") {
    // Hilarious guilty side-eye!
    for (const ex of [hx - 46, hx + 4]) {
      p.ell(ex, hy - 14, 15, 16, WHITE, 5.5);
      p.dot(ex + 6, hy - 14, 7.5, INK);
      p.dot(ex + 4, hy - 17, 2.8, WHITE);
    }
    // Tiny nervous sweat drop!
    p.ell(hx + 34, hy - 42, 8, 12, SWEAT, 4);
  } else {
    for (const ex of [hx - 46, hx + 4]) {
      p.ell(ex, hy - 14, 14, 15.5, WHITE, 5);
      p.dot(ex - 2, hy - 14, 8, INK);
      p.dot(ex - 5, hy - 18, 3.2, WHITE);
    }
  }

  // Glossy nose + mouth + tongue
  p.ell(hx - 26, hy + 14, 18, 13, INK, 0);
  p.ell(hx - 31, hy + 10, 5.5, 3, "rgba(255,255,255,0.45)", 0);

  if (expr === "bark") {
    p.ell(hx - 24, hy + 46, 23, 23, MOUTH, 6.8);
    p.ell(hx - 24, hy + 56, 13, 10, TONGUE, 0);
  } else if (expr === "guilty") {
    // Awkward crooked innocent grin!
    p.stroke([[hx - 46, hy + 36], [hx - 24, hy + 32], [hx - 2, hy + 38]], 6.5, INK);
  } else {
    p.arc(hx - 36, hy + 30, 12, 10, 10, 170, 6.2);
    p.arc(hx - 12, hy + 30, 12, 10, 10, 170, 6.2);
    p.ell(hx - 24, hy + 50, 13, 20, TONGUE, 5.8);
  }

  p.rot = null;
  p.g.restore();
}

/** Helper: smooth natural scissor-stride walk/run cycle angles for any character at continuous phase t (rad) */
export function walkCyclePose(t: number, intensity = 1, facing = 1): Partial<RigPoseV2> {
  const dir = facing < 0 ? -1 : 1;
  const s = Math.sin(t);
  const c = Math.cos(t);
  return {
    facing: dir,
    lHip: s * 30 * intensity,
    lKnee: (10 + Math.max(0, -s * dir) * 36 + Math.max(0, -c) * 14) * intensity,
    lFoot: Math.max(0, -s * dir) * 18 * intensity,
    rHip: -s * 30 * intensity,
    rKnee: (10 + Math.max(0, s * dir) * 36 + Math.max(0, c) * 14) * intensity,
    rFoot: Math.max(0, s * dir) * 18 * intensity,
    lShoulder: 28 - s * 28 * dir * intensity,
    lElbow: 48 + Math.max(0, -s * dir) * 38 * intensity,
    rShoulder: 28 + s * 28 * dir * intensity,
    rElbow: 48 + Math.max(0, s * dir) * 38 * intensity,
    bodyTilt: dir * (4.5 + Math.sin(t * 2) * 2.5) * intensity,
    squashY: 1 + Math.abs(Math.sin(t)) * 0.03 * intensity,
    squashX: 1 - Math.abs(Math.sin(t)) * 0.015 * intensity,
  };
}

/** Helper: natural idle breathing + blinking */
export function idleBreath(f: number, seed = 0): Partial<RigPoseV2> {
  const b = Math.sin(f * 0.11 + seed);
  const blinkCycle = (f + seed * 37) % 88;
  const blink = blinkCycle >= 82 && blinkCycle <= 86 ? Math.sin(((blinkCycle - 82) / 4) * Math.PI) : 0;
  return {
    squashY: 1 + b * 0.014,
    squashX: 1 - b * 0.007,
    headTilt: Math.sin(f * 0.055 + seed) * 2.2,
    blink,
  };
}
