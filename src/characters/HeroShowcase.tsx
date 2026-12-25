// Character Sheet (1920x1080) & 3D World Preview (1080x1920) for our Hero Protagonist.
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { Pen } from "../videos/bridge/toon";
import { loadKit } from "../videos/bridge/world";
import { InkPass, noInkFallback, NOINK } from "../videos/bridge/ink";
import { LensBlur } from "../videos/bridge/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../videos/bridge/grade";
import { LIGHTS, LOOK } from "../videos/bridge/lights";
import { TONE, CHAR, untone } from "../videos/bridge/shade";
import { cardShade } from "../videos/bridge/cardshade";
import { lam, kitClone, Kit } from "../videos/bridge/build";
import { grassHD, cobbleHD, facadeHD, roofHD, cloudHD, ctex, rep } from "../videos/bridge/paint";
import { drawHero, HERO_PALETTE, HeroOpts } from "./hero";

const HeroCanvas: React.FC<{ w: number; h: number; opts: HeroOpts; cropHead?: boolean }> = ({ w, h, opts, cropHead }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    if (cropHead) {
      // Zoom right into the head, face, hair tuft & detailed red cap
      const s = w / 410;
      g.setTransform(s, 0, 0, s, w / 2 - 302 * s, h / 2 - 335 * s);
    } else {
      const s = Math.min(w / 600, h / 1000);
      g.setTransform(s, 0, 0, s, (w - 600 * s) / 2, (h - 1000 * s) / 2);
    }
    drawHero(new Pen(g), opts);
  }, [w, h, opts, cropHead]);
  return <canvas ref={ref} width={w} height={h} style={{ width: w, height: h, display: "block" }} />;
};

const SWATCHES: [string, string][] = [
  ["Boné", HERO_PALETTE.cap],
  ["Raio", HERO_PALETTE.bolt],
  ["Jaqueta", HERO_PALETTE.jacket],
  ["Camiseta", HERO_PALETTE.tee],
  ["Calça", HERO_PALETTE.pants],
  ["Traço", "#241726"],
];

export const HeroSheet: React.FC = () => {
  const poses: { label: string; opts: HeroOpts }[] = [
    { label: "Explicando", opts: { pose: "explain", expr: "explain", facing: 1 } },
    { label: "Pensando", opts: { pose: "think", expr: "think", facing: -1 } },
    { label: "Comemorando", opts: { pose: "celebrate", expr: "laugh", facing: 0 } },
    { label: "Chocado", opts: { pose: "idle", expr: "shock", facing: 0 } },
    { label: "Andando (3/4)", opts: { pose: "walk_a", expr: "grin", facing: 1 } },
    { label: "Perfil (lado)", opts: { pose: "side", expr: "confident", facing: 1 } },
  ];

  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #f7f3ea 0%, #ebe3d5 100%)", fontFamily: "DejaVu Sans, sans-serif", padding: 36, color: "#241726" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div>
          <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: -0.5 }}>PROTAGONISTA — MODEL SHEET</div>
          <div style={{ fontSize: 18, color: "#5e4e5c", fontWeight: 600 }}>Estilo cartoon-3d-short • Boné vermelho com raio • Jaqueta jeans aberta • Tênis clássico</div>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {SWATCHES.map(([name, hex]) => (
            <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: hex, border: "3px solid #241726" }} />
              <span style={{ fontSize: 12, fontWeight: 700 }}>{name}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 28, flex: 1 }}>
        {/* Main full-body showcase + head close-up */}
        <div style={{ width: 620, background: "#ffffff", borderRadius: 24, border: "4px solid #241726", boxShadow: "8px 8px 0 #241726", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: 20, position: "relative" }}>
          <div style={{ position: "absolute", top: 18, right: 18, width: 220, height: 220, borderRadius: "50%", background: "#dcebfa", border: "4px solid #241726", overflow: "hidden", boxShadow: "4px 4px 0 #241726" }}>
            <HeroCanvas w={220} h={220} opts={{ pose: "idle", expr: "confident", facing: 1 }} cropHead />
          </div>
          <div style={{ alignSelf: "flex-start", background: "#e03530", color: "#fff", fontWeight: 800, fontSize: 15, padding: "6px 14px", borderRadius: 99, border: "3px solid #241726" }}>
            POSE PRINCIPAL (CONFIANTE)
          </div>
          <HeroCanvas w={500} h={820} opts={{ pose: "idle", expr: "confident", facing: 1 }} />
        </div>

        {/* 6 expression & action poses grid */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(2, 1fr)", gap: 20 }}>
          {poses.map((item) => (
            <div key={item.label} style={{ background: "#ffffff", borderRadius: 20, border: "4px solid #241726", boxShadow: "6px 6px 0 #241726", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "12px 10px 14px" }}>
              <HeroCanvas w={265} h={385} opts={item.opts} />
              <div style={{ fontSize: 18, fontWeight: 800, background: "#f2ece0", padding: "4px 14px", borderRadius: 99, border: "2.5px solid #241726" }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ==================== 3D WORLD LIGHTING PREVIEW (frame 0 = day, frame 1 = golden hour) ====================
const makeHeroTex = (opts: HeroOpts) => {
  const cv = document.createElement("canvas");
  cv.width = 900; cv.height = 1500;
  const g = cv.getContext("2d")!;
  g.setTransform(1.5, 0, 0, 1.5, 0, 0);
  drawHero(new Pen(g), opts);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

const contactTex = () => ctex("heroContact", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 10, 64, 64, 60);
  gr.addColorStop(0, "rgba(28,22,42,0.48)"); gr.addColorStop(1, "rgba(28,22,42,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

const Inner3D: React.FC<{ kit: Kit }> = ({ kit }) => {
  const f = useCurrentFrame();
  const lightMode: "day" | "golden" = f === 0 ? "day" : "golden";
  const { camera, scene } = useThree();

  const world = useMemo(() => {
    const R = new THREE.Group();
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat);
    sky.renderOrder = -1; sky.frustumCulled = false; sky.layers.set(NOINK); R.add(sky);

    const hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    const sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    const fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(hemi, sun, sun.target, fill, fill.target);

    const grass = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), lam("hGrass", () => ({ map: rep(grassHD(), 40, 40) })));
    grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; R.add(grass);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 60), lam("hRoad", () => ({ map: rep(cobbleHD(), 2, 16) })));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, -10); road.receiveShadow = true; R.add(road);

    // Colorful painted town houses framing background
    for (const [hx, hz, wc, rc, idx] of [
      [-6.8, -11, "#e8d6be", "#c46245", 1], [6.8, -12, "#d8c3a5", "#5a728a", 2],
      [-5.5, -21, "#e5c59c", "#b8553b", 3], [5.8, -22, "#efe7d6", "#c46245", 4],
    ] as const) {
      const fMat = lam("hf" + idx, () => ({ map: facadeHD("hf" + idx, 7, 7, { wall: wc, shutter: "#3b6ea5", door: true }) }));
      const sMat = lam("hs" + idx, () => ({ color: wc }));
      const b = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 6), [sMat, sMat, sMat, sMat, fMat, fMat]);
      b.position.set(hx, 3.5, hz); b.castShadow = true; b.receiveShadow = true;
      const rg = new THREE.CylinderGeometry(0.1, 4.4, 7.5, 3); rg.rotateZ(Math.PI / 2); rg.rotateX(Math.PI / 6);
      const rf = new THREE.Mesh(rg, lam("hr" + idx, () => ({ map: roofHD(rc) })));
      rf.scale.set(1, 0.55, 1.04); rf.position.set(hx, 8.2, hz);
      R.add(b, rf);
    }

    for (const [kn, x, z, h] of [
      ["tree_oak", -4.2, -5.5, 5.4], ["tree_detailed", 4.6, -6.2, 5.8],
      ["plant_bushLarge", -2.8, -3.5, 1.2], ["plant_bushDetailed", 2.9, -4.0, 1.15],
      ["lantern", 2.5, -2.2, 2.5],
    ] as const) {
      const m = kitClone(kit, kn, h);
      if (m) { m.position.set(x, 0, z); R.add(m); }
    }

    const cloudMaps = { day: cloudHD(0, LOOK.day.cloud), golden: cloudHD(0, LOOK.golden.cloud) };
    const cloud = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 80),
      new THREE.MeshBasicMaterial({ map: cloudMaps.day, transparent: true, depthWrite: false, fog: false })
    );
    cloud.position.set(-40, 120, -450); cloud.layers.set(NOINK); R.add(cloud);

    const SU = 0.00215;
    const geo = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
    geo.translate(0, (975 - 500) * SU, 0);
    const texDay = makeHeroTex({ pose: "explain", expr: "grin", facing: 1 });
    const texGold = makeHeroTex({ pose: "idle", expr: "confident", facing: 1 });
    const heroMat = cardShade(new THREE.MeshLambertMaterial({ map: texDay, alphaTest: 0.5, side: THREE.DoubleSide }));
    const hero = new THREE.Mesh(geo, heroMat);
    hero.position.set(0, 0, 0); hero.layers.set(NOINK); hero.renderOrder = 1; R.add(hero);

    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.72),
      new THREE.MeshBasicMaterial({ map: contactTex(), transparent: true, depthWrite: false })
    );
    blob.rotation.x = -Math.PI / 2; blob.position.set(0, 0.02, 0); blob.layers.set(NOINK); R.add(blob);

    return { R, sky, skyMat, hemi, sun, fill, cloud, cloudMaps, hero, heroMat, texDay, texGold, fog: new THREE.Fog("#b8d0ec", 25, 300) };
  }, [kit]);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);

  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(lightMode === "day" ? 0.35 : -0.45, 1.22, 3.65);
  cam.fov = 38; cam.updateProjectionMatrix();
  cam.lookAt(0, 1.12, 0); cam.updateMatrixWorld();

  const preset = LIGHTS[lightMode], lk = LOOK[lightMode];
  const az = (preset.az * Math.PI) / 180, el = (preset.el * Math.PI) / 180;
  const sdir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
  world.sun.position.copy(sdir).multiplyScalar(35);
  world.sun.color.set(preset.sunCol); world.sun.intensity = preset.sunI;
  world.hemi.color.set(preset.sky); world.hemi.groundColor.set(preset.ground); world.hemi.intensity = preset.hemiI;
  TONE.uLitCol.value.set(...preset.lit); TONE.uShadeCol.value.set(...preset.shade); TONE.uShadeLift.value.set(...preset.lift);
  TONE.uLambert.value = preset.lambert; TONE.uSideK.value = preset.sideK; TONE.uTerm.value = preset.term;
  TONE.uBounce.value.set(...lk.bounce); TONE.uSat.value = lk.sat;
  CHAR.uCharTint.value.set(...preset.charTint); CHAR.uCharShade.value = preset.charShade;
  CHAR.uGrad.value = preset.charGrad; CHAR.uBodyGrad.value = preset.bodyGrad; CHAR.uSideTint.value.set(...preset.sideTint);
  lk.sky.c.forEach((h, i) => untone(h, world.skyMat.uniforms["c" + i].value));
  const er = lk.sky.e.map((d) => THREE.MathUtils.degToRad(d));
  world.skyMat.uniforms.e.value.set(er[1], er[2], er[3], er[4]);
  untone(preset.fog, world.fog.color); world.fog.near = preset.fogNear; world.fog.far = preset.fogFar;
  scene.fog = world.fog; scene.background = null;
  (world.cloud.material as THREE.MeshBasicMaterial).map = world.cloudMaps[lightMode];
  world.heroMat.map = lightMode === "day" ? world.texDay : world.texGold;
  world.hero.rotation.set(0, Math.atan2(cam.position.x, cam.position.z), 0);
  noInkFallback(world.R);

  fx.lens.focus = 3.65; fx.lens.cInf = 11;
  gradeFor(fx.grade, lightMode);

  return (
    <>
      <primitive object={world.R} dispose={null} />
      <EffectComposer multisampling={0}>
        <primitive object={fx.ink} dispose={null} />
        <primitive object={fx.lens.pre} dispose={null} />
        <primitive object={fx.lens.main} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
      </EffectComposer>
    </>
  );
};

export const HeroWorldPreview: React.FC = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("hero preview kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#b8d0ec" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 38, near: 0.2, far: 1500 }}>
        <Inner3D kit={kit} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
