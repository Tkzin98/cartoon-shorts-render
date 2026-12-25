// Family Model Sheet (1920x1080) & 3D World Family Portrait (1080x1920)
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
import { drawHero } from "./hero";
import { drawDad, drawMom, drawSister, FamOpts } from "./family";

type Member = "dad" | "mom" | "hero" | "sister";

const CharCanvas: React.FC<{ w: number; h: number; who: Member; opts?: FamOpts; cropHead?: boolean }> = ({ w, h, who, opts = {}, cropHead }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    if (cropHead) {
      const cy = who === "dad" ? 325 : who === "sister" ? 458 : 352;
      const s = w / 390;
      g.setTransform(s, 0, 0, s, w / 2 - 302 * s, h / 2 - cy * s);
    } else {
      const s = Math.min(w / 600, h / 1000);
      g.setTransform(s, 0, 0, s, (w - 600 * s) / 2, (h - 1000 * s) / 2);
    }
    const pen = new Pen(g);
    if (who === "dad") drawDad(pen, opts);
    else if (who === "mom") drawMom(pen, opts);
    else if (who === "sister") drawSister(pen, opts);
    else drawHero(pen, { pose: "idle", expr: "confident", facing: 1 });
  }, [w, h, who, opts, cropHead]);
  return <canvas ref={ref} width={w} height={h} style={{ width: w, height: h, display: "block" }} />;
};

export const FamilySheet: React.FC = () => {
  const members: { who: Member; name: string; tag: string; color: string; opts: FamOpts }[] = [
    { who: "dad", name: "PAI", tag: "Camisa xadrez • Óculos • Botas", color: "#2e6154", opts: { pose: "idle", expr: "warm", facing: 1 } },
    { who: "mom", name: "MÃE", tag: "Cardigã terracota • Saia jeans • Argolas", color: "#d96638", opts: { pose: "idle", expr: "warm", facing: 1 } },
    { who: "hero", name: "PROTAGONISTA", tag: "Boné vermelho • Jaqueta jeans", color: "#e03530", opts: {} },
    { who: "sister", name: "IRMÃ", tag: "Jardineira jeans • Rabo de cavalo • Estrela", color: "#8a5ec9", opts: { pose: "idle", expr: "grin", facing: -1 } },
  ];

  const extras: { who: Member; label: string; opts: FamOpts }[] = [
    { who: "dad", label: "Pai explicando", opts: { pose: "explain", expr: "explain", facing: 1 } },
    { who: "mom", label: "Mãe brava", opts: { pose: "stern", expr: "stern", facing: 0 } },
    { who: "sister", label: "Irmã animada", opts: { pose: "celebrate", expr: "laugh", facing: 0 } },
    { who: "dad", label: "Pai perfil", opts: { pose: "side", expr: "warm", facing: 1 } },
    { who: "mom", label: "Mãe perfil", opts: { pose: "side", expr: "warm", facing: 1 } },
    { who: "sister", label: "Irmã perfil", opts: { pose: "side", expr: "grin", facing: 1 } },
  ];

  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #f7f3ea 0%, #ebe3d5 100%)", fontFamily: "DejaVu Sans, sans-serif", padding: "26px 34px", color: "#241726" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
        <div style={{ fontSize: 38, fontWeight: 900, letterSpacing: -0.5 }}>FAMÍLIA DO PROTAGONISTA — MODEL SHEET</div>
        <div style={{ fontSize: 17, color: "#5e4e5c", fontWeight: 700 }}>Escala real comparada • Pai, Mãe, Protagonista e Irmã</div>
      </div>

      {/* Top Row: 4 family members full body at true height scale + head zoom */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20, height: 610, marginBottom: 20 }}>
        {members.map((m) => (
          <div key={m.name} style={{ background: "#ffffff", borderRadius: 22, border: "4px solid #241726", boxShadow: "6px 6px 0 #241726", padding: "14px 12px 12px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
            <div style={{ alignSelf: "flex-start", background: m.color, color: "#fff", fontWeight: 900, fontSize: 15, padding: "4px 14px", borderRadius: 99, border: "3px solid #241726" }}>
              {m.name}
            </div>
            {m.who !== "hero" && (
              <div style={{ position: "absolute", top: 12, right: 12, width: 126, height: 126, borderRadius: "50%", background: "#e3f0fb", border: "3.5px solid #241726", overflow: "hidden", boxShadow: "3px 3px 0 #241726" }}>
                <CharCanvas w={126} h={126} who={m.who} opts={m.opts} cropHead />
              </div>
            )}
            <CharCanvas w={310} h={505} who={m.who} opts={m.opts} />
            <div style={{ fontSize: 13.5, fontWeight: 700, color: "#4e414d", textAlign: "center" }}>{m.tag}</div>
          </div>
        ))}
      </div>

      {/* Bottom Row: 6 expression & side-view cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, flex: 1 }}>
        {extras.map((ex) => (
          <div key={ex.label} style={{ background: "#ffffff", borderRadius: 18, border: "3.5px solid #241726", boxShadow: "5px 5px 0 #241726", padding: "8px 6px 10px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
            <CharCanvas w={175} h={272} who={ex.who} opts={ex.opts} />
            <div style={{ fontSize: 14, fontWeight: 800, background: "#f2ece0", padding: "3px 10px", borderRadius: 99, border: "2px solid #241726" }}>
              {ex.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ==================== 3D WORLD FAMILY PORTRAIT (frame 0 = day, frame 1 = golden hour) ====================
const makeTex = (drawFn: (p: Pen) => void) => {
  const cv = document.createElement("canvas");
  cv.width = 750; cv.height = 1250;
  const g = cv.getContext("2d")!;
  g.setTransform(1.25, 0, 0, 1.25, 0, 0);
  drawFn(new Pen(g));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

const contactTex = () => ctex("famContact", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 10, 64, 64, 60);
  gr.addColorStop(0, "rgba(28,22,42,0.46)"); gr.addColorStop(1, "rgba(28,22,42,0)");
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

    const grass = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), lam("fgGrass", () => ({ map: rep(grassHD(), 40, 40) })));
    grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; R.add(grass);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 60), lam("fgRoad", () => ({ map: rep(cobbleHD(), 2, 16) })));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, -10); road.receiveShadow = true; R.add(road);

    for (const [hx, hz, wc, rc, idx] of [
      [-7.2, -11, "#e8d6be", "#c46245", 1], [7.2, -12, "#d8c3a5", "#5a728a", 2],
      [-6.0, -21, "#e5c59c", "#b8553b", 3], [6.2, -22, "#efe7d6", "#c46245", 4],
    ] as const) {
      const fMat = lam("ff" + idx, () => ({ map: facadeHD("ff" + idx, 7, 7, { wall: wc, shutter: "#3b6ea5", door: true }) }));
      const sMat = lam("fs" + idx, () => ({ color: wc }));
      const b = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 6), [sMat, sMat, sMat, sMat, fMat, fMat]);
      b.position.set(hx, 3.5, hz); b.castShadow = true; b.receiveShadow = true;
      const rg = new THREE.CylinderGeometry(0.1, 4.4, 7.5, 3); rg.rotateZ(Math.PI / 2); rg.rotateX(Math.PI / 6);
      const rf = new THREE.Mesh(rg, lam("fr" + idx, () => ({ map: roofHD(rc) })));
      rf.scale.set(1, 0.55, 1.04); rf.position.set(hx, 8.2, hz);
      R.add(b, rf);
    }

    for (const [kn, x, z, h] of [
      ["tree_oak", -4.8, -6.0, 5.4], ["tree_detailed", 5.2, -6.5, 5.8],
      ["plant_bushLarge", -3.4, -3.8, 1.2], ["plant_bushDetailed", 3.5, -4.2, 1.15],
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

    const actors: THREE.Mesh[] = [];
    const castDefs: [number, number, (p: Pen) => void][] = [
      [-1.08, -0.35, (p) => drawDad(p, { pose: "idle", expr: "warm", facing: 1 })],
      [-0.38, -0.15, (p) => drawMom(p, { pose: "idle", expr: "grin", facing: 1 })],
      [0.36, 0.10, (p) => drawHero(p, { pose: "explain", expr: "confident", facing: -1 })],
      [1.04, 0.22, (p) => drawSister(p, { pose: "celebrate", expr: "laugh", facing: -1 })],
    ];
    const cTex = contactTex();
    for (const [ax, az, fn] of castDefs) {
      const mat = cardShade(new THREE.MeshLambertMaterial({ map: makeTex(fn), alphaTest: 0.5, side: THREE.DoubleSide }));
      const m = new THREE.Mesh(geo, mat);
      m.position.set(ax, 0, az); m.layers.set(NOINK); m.renderOrder = 1; R.add(m);
      actors.push(m);
      const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), new THREE.MeshBasicMaterial({ map: cTex, transparent: true, depthWrite: false }));
      blob.rotation.x = -Math.PI / 2; blob.position.set(ax, 0.02, az); blob.layers.set(NOINK); R.add(blob);
    }

    return { R, skyMat, hemi, sun, cloud, cloudMaps, actors, fog: new THREE.Fog("#b8d0ec", 25, 300) };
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
  cam.position.set(lightMode === "day" ? 0.1 : -0.15, 1.48, 7.65);
  cam.fov = 39; cam.updateProjectionMatrix();
  cam.lookAt(0, 1.05, 0); cam.updateMatrixWorld();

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
  for (const m of world.actors) m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0);
  noInkFallback(world.R);

  fx.lens.focus = 5.2; fx.lens.cInf = 10;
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

export const FamilyWorldPreview: React.FC = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("family preview kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#b8d0ec" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 39, near: 0.2, far: 1500 }}>
        <Inner3D kit={kit} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
