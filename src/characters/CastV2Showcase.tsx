// High-Res Character Rig V2 Upgrade Showcase Sheet (1920x1080):
// Displays:
// Top row: Upgraded Hero, Sister, Mom, Dad & Caramel Dog V2 with REAL articulated sleeves, skin forearms,
// hands with thumb/fingers, proportional bending legs, ears, glossy eyes & rich expressions!
// Bottom row: 6 Reaction & Animation Motion samples (Hero Panic, Hero Eureka, Mom Teary Joy,
// Dad Salty Cringe >_<, Smooth Walk Cycle Step A, Smooth Walk Cycle Step B)!
import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen } from "../videos/bridge/toon";
import { drawFamilyV2, drawDogV2, CastRole, RigPoseV2, DogOptsV2, walkCyclePose } from "./rigV2";

const RigCanvas: React.FC<{ w: number; h: number; role: CastRole | "dog"; pose?: RigPoseV2; dog?: DogOptsV2; cropTop?: number }> = ({
  w, h, role, pose = {}, dog = {}, cropTop = 140,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    const srcH = 1000 - cropTop;
    const s = Math.min(w / 600, h / srcH);
    g.setTransform(s, 0, 0, s, (w - 600 * s) / 2, (h - srcH * s) / 2 - cropTop * s);
    const pen = new Pen(g);
    if (role === "dog") drawDogV2(pen, dog);
    else drawFamilyV2(pen, role, pose);
  }, [w, h, role, pose, dog, cropTop]);
  return <canvas ref={ref} width={w} height={h} style={{ width: w, height: h, display: "block" }} />;
};

export const CastV2Showcase: React.FC = () => {
  const mainCast: { role: CastRole | "dog"; name: string; badge: string; color: string; cropTop: number; pose?: RigPoseV2; dog?: DogOptsV2 }[] = [
    {
      role: "hero", name: "PROTAGONISTA V2", badge: "Braços/mãos reais • Olhos com brilho", color: "#e03530", cropTop: 155,
      pose: { expr: "confident", facing: 1, lookX: 0.4, lShoulder: 36, lElbow: -62, lHand: "fist", rShoulder: 64, rElbow: 68, rHand: "thumbsUp", lHip: -7, rHip: 7 },
    },
    {
      role: "sister", name: "IRMÃ V2", badge: "Gestos naturais • Expressiva", color: "#8a5ec9", cropTop: 255,
      pose: { expr: "explain", facing: -1, lookX: -0.4, mouthOpen: 0.45, lShoulder: 88, lElbow: 26, lHand: "point", rShoulder: 38, rElbow: -66, rHand: "fist", lHip: -7, rHip: 7 },
    },
    {
      role: "mom", name: "MÃE V2", badge: "Emoção real • Brincos & orelhas", color: "#d96638", cropTop: 155,
      pose: { expr: "warm", facing: 1, lookX: 0.3, blush: 0.4, lShoulder: 22, lElbow: 26, lHand: "open", rShoulder: 64, rElbow: 76, rHand: "wave", lHip: -6, rHip: 6 },
    },
    {
      role: "dad", name: "PAI V2", badge: "Mangas dobradas • Óculos com reflexo", color: "#2e6154", cropTop: 130,
      pose: { expr: "smug", facing: 1, lookX: 0.3, lShoulder: 32, lElbow: -58, lHand: "fist", rShoulder: 52, rElbow: 68, rHand: "hold", lHip: -7, rHip: 7 },
    },
    {
      role: "dog", name: "CARAMELO V2", badge: "Rabo contínuo • Olhar culpado", color: "#d99b52", cropTop: 515,
      dog: { expr: "guilty", tailPhase: 0.8, headTilt: -10 },
    },
  ];

  const reactions: { role: CastRole; label: string; color: string; cropTop: number; pose: RigPoseV2 }[] = [
    {
      role: "hero", label: "Pânico + Suor", color: "#e03530", cropTop: 155,
      pose: { expr: "panic", sweat: 0.95, sparkle: 0.9, mouthOpen: 0.8, lShoulder: 108, lElbow: 52, lHand: "wave", rShoulder: 108, rElbow: 52, rHand: "wave", bodyTilt: -5 },
    },
    {
      role: "hero", label: "Eureka / Ideia!", color: "#e8a528", cropTop: 155,
      pose: { expr: "idea", sparkle: 1.0, headTilt: -6, lShoulder: 34, lElbow: -60, lHand: "fist", rShoulder: 92, rElbow: 84, rHand: "point" },
    },
    {
      role: "mom", label: "Emocionada 🥹", color: "#f26b8a", cropTop: 155,
      pose: { expr: "touched", blush: 0.9, sparkle: 1.0, lShoulder: 52, lElbow: 122, lHand: "open", rShoulder: 52, rElbow: 122, rHand: "open" },
    },
    {
      role: "dad", label: "Careta Salgada >_<", color: "#64a838", cropTop: 130,
      pose: { expr: "cringe", sweat: 0.95, sparkle: 1.0, bodyTilt: -6, headTilt: 10, squashY: 0.92, squashX: 1.08, lShoulder: 76, lElbow: 86, lHand: "wave", rShoulder: 76, rElbow: 86, rHand: "hold" },
    },
    {
      role: "hero", label: "Corrida (Passo A)", color: "#2e8fa8", cropTop: 155,
      pose: { ...walkCyclePose(1.15, 1.15, 1), expr: "determined", facing: 1, lookX: 0.6, lHand: "fist", rHand: "fist" },
    },
    {
      role: "hero", label: "Corrida (Passo B)", color: "#2e8fa8", cropTop: 155,
      pose: { ...walkCyclePose(4.29, 1.15, 1), expr: "determined", facing: 1, lookX: 0.6, lHand: "fist", rHand: "fist" },
    },
  ];

  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #f8f4ec 0%, #eae1d2 100%)", fontFamily: "DejaVu Sans, sans-serif", padding: "24px 32px", color: "#241726" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
        <div style={{ fontSize: 36, fontWeight: 900, letterSpacing: -0.5 }}>UPGRADE BONECOS V2 — BRAÇOS/PERNAS NORMAIS + REAÇÕES</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#5e4e5c" }}>Animação contínua 30fps • Mãos com dedos • Lip-sync & Piscar</div>
      </div>

      {/* Top Row: 5 Upgraded Cast */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16, height: 550, marginBottom: 18 }}>
        {mainCast.map((m) => (
          <div key={m.name} style={{ background: "#fff", borderRadius: 20, border: "4px solid #241726", boxShadow: "5px 5px 0 #241726", padding: "12px 10px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ alignSelf: "flex-start", background: m.color, color: "#fff", fontWeight: 900, fontSize: 13.5, padding: "4px 12px", borderRadius: 99, border: "2.5px solid #241726" }}>
              {m.name}
            </div>
            <RigCanvas w={300} h={455} role={m.role} pose={m.pose} dog={m.dog} cropTop={m.cropTop} />
            <div style={{ fontSize: 12.5, fontWeight: 700, color: "#4e414d", textAlign: "center" }}>{m.badge}</div>
          </div>
        ))}
      </div>

      {/* Bottom Row: 6 Reactions & Walk Cycle Samples */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14, flex: 1 }}>
        {reactions.map((rx) => (
          <div key={rx.label} style={{ background: "#fff", borderRadius: 18, border: "3.5px solid #241726", boxShadow: "4px 4px 0 #241726", padding: "8px 6px 10px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
            <RigCanvas w={245} h={328} role={rx.role} pose={rx.pose} cropTop={rx.cropTop} />
            <div style={{ fontSize: 13.5, fontWeight: 800, background: rx.color, color: "#fff", padding: "3px 12px", borderRadius: 99, border: "2px solid #241726" }}>
              {rx.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
