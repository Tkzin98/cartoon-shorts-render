// Episode 2 V3 Viral Shorts Retention Overlays:
// - Word-by-word kinetic karaoke captions locked to exact frame timestamps from ep02/voice/words.json
// - Crisp custom cartoon SVG Story HUD badges (zero system-emoji dependency!)
// - Comic radial impact speed-lines on major dramatic/comedic beats
// - Subtle atmospheric vignette & crisp 3-frame impact flashes
import React from "react";
import { AbsoluteFill } from "remotion";
import { clamp01, smooth, lerp } from "./story";

type WordCue = {
  t: string;     // exact PT-BR display text
  a: number;     // start frame (30 fps)
  b: number;     // end frame
  col?: string;  // optional semantic highlight color when active
};

type CaptionLine = {
  a: number;
  b: number;
  words: WordCue[];
};

const C_GOLD = "#ffe14d";
const C_HOT = "#ff6842";
const C_ICE = "#66e8ff";
const C_PINK = "#ff7ab8";
const C_LIME = "#a8ff52";
const C_AMBER = "#ffc354";

// Exact word timings from ep02/voice/words.json (30 fps), with clean PT-BR spelling & punchy 2-3 word grouping!
const CAPTION_LINES: CaptionLine[] = [
  { a: 0, b: 38, words: [
    { t: "A", a: 0, b: 14 },
    { t: "FESTA", a: 14, b: 21, col: C_GOLD },
    { t: "SURPRESA", a: 21, b: 38, col: C_PINK },
  ]},
  { a: 38, b: 64, words: [
    { t: "da sua", a: 38, b: 48 },
    { t: "MÃE", a: 48, b: 55, col: C_PINK },
    { t: "começa", a: 55, b: 64 },
  ]},
  { a: 64, b: 93, words: [
    { t: "em", a: 64, b: 72 },
    { t: "5", a: 72, b: 81, col: C_HOT },
    { t: "MINUTOS!", a: 81, b: 93, col: C_HOT },
  ]},
  { a: 93, b: 138, words: [
    { t: "e", a: 93, b: 108 },
    { t: "ESQUECERAM", a: 108, b: 122, col: C_GOLD },
    { t: "todos os", a: 122, b: 138 },
  ]},
  { a: 138, b: 187, words: [
    { t: "REFRIGERANTES", a: 138, b: 157, col: C_GOLD },
    { t: "fora da", a: 157, b: 170 },
    { t: "geladeira,", a: 170, b: 187 },
  ]},
  { a: 192, b: 226, words: [
    { t: "FERVENDO", a: 192, b: 208, col: C_HOT },
    { t: "de", a: 208, b: 212 },
    { t: "QUENTES!", a: 212, b: 226, col: C_HOT },
  ]},
  { a: 235, b: 279, words: [
    { t: "Você até", a: 235, b: 251 },
    { t: "CORRE", a: 251, b: 258, col: C_GOLD },
    { t: "pro CONGELADOR", a: 258, b: 279, col: C_ICE },
  ]},
  { a: 279, b: 318, words: [
    { t: "com as", a: 279, b: 288 },
    { t: "LATINHAS", a: 288, b: 298, col: C_GOLD },
    { t: "nos braços.", a: 298, b: 318 },
  ]},
  { a: 329, b: 374, words: [
    { t: "Mas sua", a: 329, b: 343 },
    { t: "IRMÃ", a: 343, b: 350, col: C_PINK },
    { t: "BLOQUEIA", a: 350, b: 363, col: C_HOT },
    { t: "a porta:", a: 363, b: 374 },
  ]},
  { a: 384, b: 413, words: [
    { t: "o AR FRIO", a: 384, b: 396, col: C_ICE },
    { t: "rouba", a: 396, b: 404 },
    { t: "calor", a: 404, b: 413, col: C_HOT },
  ]},
  { a: 413, b: 437, words: [
    { t: "DEVAGAR", a: 413, b: 424, col: C_GOLD },
    { t: "DEMAIS,", a: 424, b: 437, col: C_GOLD },
  ]},
  { a: 437, b: 483, words: [
    { t: "ia levar", a: 437, b: 458 },
    { t: "quase", a: 458, b: 465 },
    { t: "1 HORA!", a: 465, b: 483, col: C_HOT },
  ]},
  { a: 492, b: 513, words: [
    { t: "SEM", a: 492, b: 498 },
    { t: "PÂNICO!", a: 498, b: 513, col: C_GOLD },
  ]},
  { a: 521, b: 554, words: [
    { t: "Você", a: 521, b: 530 },
    { t: "olha", a: 530, b: 538 },
    { t: "pra PIA,", a: 538, b: 554, col: C_GOLD },
  ]},
  { a: 563, b: 583, words: [
    { t: "vê o", a: 563, b: 570 },
    { t: "SALEIRO...", a: 570, b: 583, col: C_ICE },
  ]},
  { a: 583, b: 620, words: [
    { t: "e ACENDE", a: 583, b: 605, col: C_GOLD },
    { t: "a IDEIA!", a: 605, b: 620, col: C_GOLD },
  ]},
  { a: 627, b: 675, words: [
    { t: "Você enche", a: 627, b: 644 },
    { t: "uma BACIA", a: 644, b: 660, col: C_GOLD },
    { t: "com ÁGUA,", a: 660, b: 675, col: C_ICE },
  ]},
  { a: 682, b: 709, words: [
    { t: "bastante", a: 682, b: 691 },
    { t: "GELO", a: 691, b: 709, col: C_ICE },
  ]},
  { a: 709, b: 766, words: [
    { t: "e joga um", a: 709, b: 728 },
    { t: "punhado de", a: 728, b: 744 },
    { t: "SAL!", a: 744, b: 766, col: C_GOLD },
  ]},
  { a: 775, b: 801, words: [
    { t: "Parece", a: 775, b: 783 },
    { t: "ESTRANHO,", a: 783, b: 801, col: C_GOLD },
  ]},
  { a: 804, b: 841, words: [
    { t: "mas o SAL", a: 804, b: 819, col: C_GOLD },
    { t: "ABAIXA", a: 819, b: 832, col: C_ICE },
    { t: "o ponto", a: 832, b: 841 },
  ]},
  { a: 841, b: 878, words: [
    { t: "de", a: 841, b: 846 },
    { t: "CONGELAMENTO", a: 846, b: 862, col: C_ICE },
    { t: "da água,", a: 862, b: 878 },
  ]},
  { a: 885, b: 914, words: [
    { t: "DERRUBANDO", a: 885, b: 901, col: C_ICE },
    { t: "a mistura", a: 901, b: 914 },
  ]},
  { a: 914, b: 958, words: [
    { t: "pra ABAIXO", a: 914, b: 931, col: C_ICE },
    { t: "de ZERO", a: 931, b: 943, col: C_ICE },
    { t: "GRAU!", a: 943, b: 958, col: C_ICE },
  ]},
  { a: 961, b: 994, words: [
    { t: "E como o", a: 961, b: 976 },
    { t: "LÍQUIDO", a: 976, b: 983, col: C_ICE },
    { t: "encosta", a: 983, b: 994 },
  ]},
  { a: 994, b: 1021, words: [
    { t: "em toda", a: 994, b: 1005 },
    { t: "a LATINHA,", a: 1005, b: 1021, col: C_GOLD },
  ]},
  { a: 1028, b: 1044, words: [
    { t: "SUGA", a: 1028, b: 1034, col: C_ICE },
    { t: "o CALOR", a: 1034, b: 1044, col: C_HOT },
  ]},
  { a: 1044, b: 1087, words: [
    { t: "muito mais", a: 1044, b: 1060 },
    { t: "RÁPIDO", a: 1060, b: 1070, col: C_GOLD },
    { t: "do que o ar.", a: 1070, b: 1087 },
  ]},
  { a: 1095, b: 1137, words: [
    { t: "Você GIRA", a: 1095, b: 1111, col: C_GOLD },
    { t: "as latas", a: 1111, b: 1123 },
    { t: "sem parar,", a: 1123, b: 1137, col: C_ICE },
  ]},
  { a: 1148, b: 1182, words: [
    { t: "o TERMÔMETRO", a: 1148, b: 1165, col: C_GOLD },
    { t: "DESPENCA...", a: 1165, b: 1182, col: C_ICE },
  ]},
  { a: 1182, b: 1213, words: [
    { t: "e em", a: 1182, b: 1198 },
    { t: "2 MINUTOS", a: 1198, b: 1213, col: C_GOLD },
  ]},
  { a: 1213, b: 1265, words: [
    { t: "elas saem", a: 1213, b: 1230 },
    { t: "TRINCANDO", a: 1230, b: 1244, col: C_ICE },
    { t: "de GELADAS!", a: 1244, b: 1265, col: C_ICE },
  ]},
  { a: 1277, b: 1305, words: [
    { t: "A CAMPAINHA", a: 1277, b: 1295, col: C_GOLD },
    { t: "TOCA!", a: 1295, b: 1305, col: C_GOLD },
  ]},
  { a: 1317, b: 1345, words: [
    { t: "LUZES", a: 1317, b: 1329, col: C_AMBER },
    { t: "APAGADAS,", a: 1329, b: 1345 },
  ]},
  { a: 1355, b: 1380, words: [
    { t: "VELAS", a: 1355, b: 1363, col: C_AMBER },
    { t: "ACESAS.", a: 1363, b: 1380, col: C_AMBER },
  ]},
  { a: 1389, b: 1418, words: [
    { t: "Sua MÃE", a: 1389, b: 1401, col: C_PINK },
    { t: "abre a", a: 1401, b: 1411 },
    { t: "PORTA", a: 1411, b: 1418, col: C_GOLD },
  ]},
  { a: 1418, b: 1444, words: [
    { t: "e se", a: 1418, b: 1425 },
    { t: "EMOCIONA", a: 1425, b: 1438, col: C_PINK },
    { t: "com a", a: 1438, b: 1444 },
  ]},
  { a: 1444, b: 1476, words: [
    { t: "SURPRESA", a: 1444, b: 1458, col: C_PINK },
    { t: "PERFEITA!", a: 1458, b: 1476, col: C_GOLD },
  ]},
  { a: 1485, b: 1519, words: [
    { t: "Todo mundo", a: 1485, b: 1498 },
    { t: "BRINDA", a: 1498, b: 1507, col: C_GOLD },
    { t: "FELIZ...", a: 1507, b: 1519, col: C_GOLD },
  ]},
  { a: 1527, b: 1554, words: [
    { t: "MENOS", a: 1527, b: 1536, col: C_HOT },
    { t: "o seu", a: 1536, b: 1546 },
    { t: "PAI,", a: 1546, b: 1554, col: C_GOLD },
  ]},
  { a: 1562, b: 1597, words: [
    { t: "que dá um", a: 1562, b: 1573 },
    { t: "GOLÃO", a: 1573, b: 1581, col: C_GOLD },
    { t: "CONFIANTE", a: 1581, b: 1597 },
  ]},
  { a: 1597, b: 1615, words: [
    { t: "e", a: 1597, b: 1603 },
    { t: "CONGELA", a: 1603, b: 1615, col: C_LIME },
  ]},
  { a: 1615, b: 1652, words: [
    { t: "na PIOR", a: 1615, b: 1623, col: C_LIME },
    { t: "CARETA", a: 1623, b: 1637, col: C_LIME },
    { t: "da história!", a: 1637, b: 1652, col: C_GOLD },
  ]},
  { a: 1661, b: 1700, words: [
    { t: "O CARAMELO", a: 1661, b: 1679, col: C_GOLD },
    { t: "tinha", a: 1679, b: 1685 },
    { t: "DERRUBADO", a: 1685, b: 1700, col: C_HOT },
  ]},
  { a: 1700, b: 1729, words: [
    { t: "o resto do", a: 1700, b: 1716 },
    { t: "SALEIRO", a: 1716, b: 1729, col: C_ICE },
  ]},
  { a: 1729, b: 1785, words: [
    { t: "bem DENTRO", a: 1729, b: 1747, col: C_LIME },
    { t: "do COPO", a: 1747, b: 1762, col: C_GOLD },
    { t: "DELE!", a: 1762, b: 1785, col: C_LIME },
  ]},
];

const FONT_STACK = '"DejaVu Sans", "Liberation Sans", sans-serif';

// Crisp custom cartoon SVG icons (100% deterministic across Linux/Chrome!)
const IconClock: React.FC = () => (
  <svg width="38" height="38" viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
    <circle cx="20" cy="21" r="15" fill="#fffdf6" stroke="#241726" strokeWidth="4" />
    <rect x="16" y="2" width="8" height="4" rx="2" fill="#ffd23f" stroke="#241726" strokeWidth="2.5" />
    <line x1="20" y1="21" x2="20" y2="12" stroke="#241726" strokeWidth="3.8" strokeLinecap="round" />
    <line x1="20" y1="21" x2="27" y2="21" stroke="#e83b36" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="20" cy="21" r="2.6" fill="#241726" />
  </svg>
);

const IconFlame: React.FC = () => (
  <svg width="36" height="38" viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
    <path
      d="M20 4 C26 12, 33 17, 32 26 C31 33, 26 37, 20 37 C13 37, 8 32, 8 25 C8 19, 12 15, 14 12 C14 16, 16 18, 18 16 C18 11, 18 7, 20 4 Z"
      fill="#ff7a2e"
      stroke="#241726"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <path
      d="M20 18 C24 22, 26 26, 25 30 C24 33, 22 34, 20 34 C17 34, 15 32, 15 29 C15 25, 18 22, 20 18 Z"
      fill="#ffe14d"
    />
  </svg>
);

const IconSnow: React.FC = () => (
  <svg width="36" height="36" viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
    <g stroke="#241726" strokeWidth="6.5" strokeLinecap="round">
      <line x1="20" y1="5" x2="20" y2="35" />
      <line x1="7" y1="12.5" x2="33" y2="27.5" />
      <line x1="33" y1="12.5" x2="7" y2="27.5" />
    </g>
    <g stroke="#9ef2ff" strokeWidth="3.5" strokeLinecap="round">
      <line x1="20" y1="5" x2="20" y2="35" />
      <line x1="7" y1="12.5" x2="33" y2="27.5" />
      <line x1="33" y1="12.5" x2="7" y2="27.5" />
    </g>
    <circle cx="20" cy="20" r="4" fill="#ffffff" stroke="#241726" strokeWidth="2.5" />
  </svg>
);

const IconThermo: React.FC<{ color: string }> = ({ color }) => (
  <svg width="32" height="40" viewBox="0 0 32 42" style={{ flexShrink: 0 }}>
    <rect x="11" y="4" width="10" height="24" rx="5" fill="#fffdf6" stroke="#241726" strokeWidth="3.5" />
    <circle cx="16" cy="31" r="8" fill={color} stroke="#241726" strokeWidth="3.5" />
    <rect x="13.5" y="13" width="5" height="17" rx="2.5" fill={color} />
  </svg>
);

const IconCross: React.FC = () => (
  <svg width="34" height="34" viewBox="0 0 36 36" style={{ flexShrink: 0 }}>
    <circle cx="18" cy="18" r="15" fill="#e83b36" stroke="#241726" strokeWidth="3.5" />
    <path d="M12 12 L24 24 M24 12 L12 24" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
  </svg>
);

/** Comic radial speed-lines around outer perimeter (leaves center 100% unobstructed!) */
const SpeedLines: React.FC<{ f: number; color: string; intensity: number }> = ({ f, color, intensity }) => {
  if (intensity <= 0.02) return null;
  const rays = 28;
  const rot = (f % 3) * 4.5;
  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: intensity * 0.85 }}
    >
      <g transform={`translate(540, 920) rotate(${rot})`}>
        {Array.from({ length: rays }).map((_, i) => {
          const a = (i / rays) * Math.PI * 2;
          const jitter = ((i * 37 + f * 13) % 100) / 100;
          const rInner = 460 + jitter * 145;
          const rOuter = 1280;
          const w = 0.016 + (i % 3) * 0.008;
          const x0 = Math.cos(a) * rInner;
          const y0 = Math.sin(a) * rInner;
          const x1 = Math.cos(a - w) * rOuter;
          const y1 = Math.sin(a - w) * rOuter;
          const x2 = Math.cos(a + w) * rOuter;
          const y2 = Math.sin(a + w) * rOuter;
          return <polygon key={i} points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`} fill={color} />;
        })}
      </g>
    </svg>
  );
};

const pillBase: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 14,
  padding: "14px 28px",
  borderRadius: 999,
  border: "5px solid #241726",
  boxShadow: "0 8px 0 rgba(36, 23, 38, 0.92), 0 14px 28px rgba(0, 0, 0, 0.28)",
  fontFamily: FONT_STACK,
  fontWeight: 900,
  fontSize: 38,
  letterSpacing: "0.02em",
  color: "#ffffff",
  WebkitTextStroke: "2px #241726",
  textShadow: "0 3px 0 #241726",
};

const springPop = (ageFrames: number): number => {
  if (ageFrames < 0) return 0;
  if (ageFrames >= 10) return 1;
  const t = ageFrames / 10;
  return 1 + Math.sin(t * Math.PI) * 0.14 * (1 - t) - (1 - t) * (1 - t) * 0.35;
};

export const Ep02Overlays: React.FC<{ f: number }> = ({ f }) => {
  // 1. Speed-line bursts on major comedic/action beats
  let speedColor = "#ffffff";
  let speedInt = 0;
  if (f >= 146 && f <= 186) {
    speedColor = "#ff7842";
    speedInt = smooth((f - 146) / 4) * (1 - smooth((f - 176) / 10)) * 0.72;
  } else if (f >= 326 && f <= 372) {
    speedColor = "#ff5c54";
    speedInt = smooth((f - 326) / 4) * (1 - smooth((f - 360) / 12)) * 0.80;
  } else if (f >= 590 && f <= 626) {
    speedColor = "#ffe45e";
    speedInt = smooth((f - 590) / 5) * (1 - smooth((f - 616) / 10)) * 0.85;
  } else if (f >= 1092 && f <= 1188) {
    speedColor = "#7ceeff";
    speedInt = smooth((f - 1092) / 8) * (1 - smooth((f - 1176) / 12)) * 0.65;
  } else if (f >= 1420 && f <= 1460) {
    speedColor = "#ffe14d";
    speedInt = smooth((f - 1420) / 4) * (1 - smooth((f - 1448) / 12)) * 0.88;
  } else if (f >= 1602 && f <= 1658) {
    speedColor = "#b5ff52";
    speedInt = smooth((f - 1602) / 4) * (1 - smooth((f - 1646) / 12)) * 0.92;
  }

  // 2. Subtle atmospheric vignette (deepens gently during candlelit hiding beat 6A!)
  const candleDim =
    f >= 1310 && f < 1420
      ? smooth((f - 1310) / 16) * 0.42
      : f >= 1420 && f < 1435
      ? (1 - smooth((f - 1420) / 15)) * 0.42
      : 0;

  // 3. Crisp 3-frame white impact flashes on major transitions
  let flash = 0;
  for (const ff of [231, 326, 592, 1420, 1602]) {
    if (f >= ff && f < ff + 3) {
      flash = Math.max(flash, [0.78, 0.42, 0.16][f - ff]);
    }
  }

  // 4. Active caption line
  const activeLine = CAPTION_LINES.find((l) => f >= l.a && f <= l.b) ?? null;

  // 5. Story HUD pill data
  const showTimer = f >= 4 && f <= 230;
  const secsLeft = Math.max(293, 300 - Math.floor(f / 30));
  const mm = String(Math.floor(secsLeft / 60)).padStart(2, "0");
  const ss = String(secsLeft % 60).padStart(2, "0");
  const showHotPill = f >= 135 && f <= 230;

  const showFreezerWarn = f >= 332 && f <= 486;

  const showTempHud = f >= 815 && f <= 1272;
  // 100% locked to 3D Thermometer drop curve (world.ts: 850..950 -> +30°C to -8°C, 1092..1160 -> -10°C!)
  const tempDropT =
    f < 1092
      ? smooth((f - 850) / 100) * 0.94
      : 0.94 + smooth((f - 1092) / 65) * 0.06;
  const degC = Math.round(lerp(30, -10, tempDropT));
  const isFreezing = degC <= 0;
  const isVictory = f >= 1222 && f <= 1272;

  const showSurpresaBanner = f >= 1420 && f <= 1476;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Soft cinematic vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(16,12,28,${(
            0.22 + candleDim
          ).toFixed(2)}) 100%)`,
        }}
      />

      {/* Comic radial impact speed-lines */}
      <SpeedLines f={f} color={speedColor} intensity={speedInt} />

      {/* ==================== TOP STORY HUD ZONE (top: 96px — clear of YouTube chrome & character heads!) ==================== */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 18,
          flexWrap: "wrap",
          padding: "0 48px",
        }}
      >
        {showTimer && (
          <div
            style={{
              ...pillBase,
              background: "linear-gradient(180deg, #ff584a 0%, #d92b28 100%)",
              transform: `scale(${(springPop(f - 4) * (1 + Math.sin(f * 0.35) * 0.03)).toFixed(3)})`,
            }}
          >
            <IconClock />
            <span>{mm}:{ss}</span>
          </div>
        )}

        {showHotPill && (
          <div
            style={{
              ...pillBase,
              background: "linear-gradient(180deg, #ff9638 0%, #e84e24 100%)",
              transform: `scale(${springPop(f - 135).toFixed(3)})`,
            }}
          >
            <IconFlame />
            <span>38°C QUENTE!</span>
          </div>
        )}

        {showFreezerWarn && (
          <div
            style={{
              ...pillBase,
              background: "linear-gradient(180deg, #3c7ea8 0%, #244e6e 100%)",
              transform: `scale(${springPop(f - 332).toFixed(3)})`,
            }}
          >
            <IconSnow />
            <span>FREEZER: ~60 MIN</span>
            <IconCross />
          </div>
        )}

        {showTempHud && !isVictory && (
          <div
            style={{
              ...pillBase,
              background: isFreezing
                ? "linear-gradient(180deg, #27b9f2 0%, #1469b8 100%)"
                : "linear-gradient(180deg, #ff6c42 0%, #cc3024 100%)",
              transform: `scale(${springPop(f - 815).toFixed(3)})`,
            }}
          >
            <IconThermo color={isFreezing ? "#6be8ff" : "#ff5238"} />
            <span>
              {degC > 0 ? `+${degC}°C` : `${degC}°C`}
            </span>
            {isFreezing && <IconSnow />}
          </div>
        )}

        {isVictory && (
          <div
            style={{
              ...pillBase,
              background: "linear-gradient(180deg, #32d2ff 0%, #1778d6 100%)",
              transform: `scale(${(springPop(f - 1222) * (1 + Math.sin(f * 0.3) * 0.03)).toFixed(3)})`,
            }}
          >
            <IconSnow />
            <span>2 MIN • TRINCANDO!</span>
          </div>
        )}

        {showSurpresaBanner && (
          <div
            style={{
              ...pillBase,
              fontSize: 54,
              padding: "16px 42px",
              background: "linear-gradient(180deg, #ff699e 0%, #e0386c 100%)",
              color: "#fff8d6",
              transform: `scale(${springPop(f - 1420).toFixed(3)}) rotate(${(
                Math.sin(f * 0.28) * 2.2
              ).toFixed(2)}deg)`,
            }}
          >
            <span>SURPRESA!</span>
          </div>
        )}
      </div>

      {/* ==================== KINETIC WORD-BY-WORD CAPTIONS (bottom: 245px — YouTube Shorts safe zone!) ==================== */}
      {activeLine && (
        <div
          style={{
            position: "absolute",
            bottom: 245,
            left: 52,
            right: 52,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px 32px",
            transform: `scale(${clamp01(0.88 + smooth((f - activeLine.a) / 4) * 0.12).toFixed(3)})`,
          }}
        >
          {activeLine.words.map((w, idx) => {
            const isActive = f >= w.a && f <= w.b;
            const spoken = f > w.b;
            const pop = isActive ? 1.09 - clamp01((f - w.a) / 6) * 0.04 : 1.0;
            const textColor = isActive ? w.col ?? C_GOLD : spoken ? "#fffdf5" : "rgba(255, 253, 245, 0.92)";
            return (
              <span
                key={idx}
                style={{
                  fontFamily: FONT_STACK,
                  fontWeight: 900,
                  fontSize: 62,
                  lineHeight: 1.15,
                  padding: "0 5px",
                  color: textColor,
                  textTransform: "uppercase",
                  letterSpacing: "0.01em",
                  WebkitTextStroke: "5px #1e1326",
                  paintOrder: "stroke fill",
                  textShadow: isActive
                    ? "0 9px 0 #1e1326, 0 14px 28px rgba(0,0,0,0.62)"
                    : "0 7px 0 #1e1326, 0 10px 20px rgba(0,0,0,0.48)",
                  transform: `scale(${pop.toFixed(3)}) translateY(${isActive ? -4 : 0}px)`,
                  display: "inline-block",
                }}
              >
                {w.t}
              </span>
            );
          })}
        </div>
      )}

      {/* Crisp 3-frame impact transition flash */}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
