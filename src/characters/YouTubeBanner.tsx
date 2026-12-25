// 2560x1440 YouTube Channel Banner ("Cidade da Família — Golden Hour")
// Clean art (no text) engineered for YouTube's safe zones:
//   - Full TV: 2560x1440
//   - Desktop strip: 2560x423 (y = 508..931)
//   - Mobile / All-device safe zone: 1546x423 (x = 507..2053, y = 508..931)
// All 5 family characters (Dad, Mom, Hero center, Sister, Caramel Dog) + sunset sun & Clock Tower
// sit cleanly inside the central safe band so nothing gets clipped on mobile, desktop, or TV!
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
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
import { Kit } from "../videos/bridge/build";
import { cloudHD, ctex } from "../videos/bridge/paint";
import { makeCartoonCity } from "../assets/city";
import { drawHero } from "./hero";
import { drawDad, drawMom, drawSister } from "./family";
import { drawDog } from "../assets/petAndProps";

const discTex = () => ctex("banSunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("banSunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.58 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const GoldenCityBg: React.FC<{ kit: Kit }> = ({ kit }) => {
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
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 36, 18), skyMat);
    sky.renderOrder = -1; sky.frustumCulled = false; sky.layers.set(NOINK); R.add(sky);

    const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.2, 4.4, 2.2), fog: false, depthWrite: false }));
    const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTex(), color: new THREE.Color(1.3, 1.05, 0.78), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
    }));
    sunDisc.renderOrder = -0.5; sunHalo.renderOrder = 4;
    for (const m of [sunDisc, sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    const hemi = new THREE.HemisphereLight("#d8b0b8", "#8a6a60", 0.55);
    const sun = new THREE.DirectionalLight("#ffab5e", 5.5);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
    R.add(hemi, sun, sun.target);

    const cloudMaps = [0, 1, 2].map((k) => cloudHD(k, LOOK.golden.cloud));
    const clouds: THREE.Mesh[] = [];
    for (const [cx, cy, cz, w, idx] of [
      [-130, 125, -420, 190, 0], [160, 145, -450, 210, 1], [15, 195, -480, 175, 2], [-260, 95, -360, 160, 1],
    ] as const) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, w / 2),
        new THREE.MeshBasicMaterial({ map: cloudMaps[idx], transparent: true, depthWrite: false, fog: false })
      );
      m.position.set(cx, cy, cz); m.layers.set(NOINK); clouds.push(m); R.add(m);
    }

    R.add(makeCartoonCity(kit));
    return { R, sky, skyMat, sunDisc, sunHalo, hemi, sun, clouds, fog: new THREE.Fog("#efb489", 50, 380) };
  }, [kit]);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 22, nearScale: 1.1 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.golden, GRADE_STRENGTH.golden),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);

  const cam = camera as THREE.PerspectiveCamera;
  // Wide cinematic vista looking right down the sunlit avenue toward the plaza, clock tower & golden sunset!
  cam.position.set(-22.5, 3.6, 2.2);
  cam.fov = 40; cam.updateProjectionMatrix();
  cam.lookAt(14.0, 4.4, -10.5);
  cam.updateMatrixWorld();
  world.sky.position.copy(cam.position);

  const preset = LIGHTS.golden, lk = LOOK.golden;
  const az = (6 * Math.PI) / 180, el = (5.2 * Math.PI) / 180;
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const sdir = new THREE.Vector3().addScaledVector(fwd, Math.cos(el) * Math.cos(az)).addScaledVector(right, Math.cos(el) * Math.sin(az)).addScaledVector(new THREE.Vector3(0, 1, 0), Math.sin(el)).normalize();

  world.sun.position.copy(sdir).multiplyScalar(60);
  world.sun.target.position.set(0, 0, -5);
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

  // Glowing golden sun positioned right behind the family in the center safe zone!
  const sunPos = cam.position.clone().addScaledVector(sdir, 720);
  world.sunDisc.position.copy(sunPos); world.sunDisc.scale.set(92, 92, 1);
  world.sunHalo.position.copy(sunPos); world.sunHalo.scale.set(360, 360, 1);
  world.clouds.forEach((c) => c.lookAt(cam.position));
  noInkFallback(world.R);

  // Subtle background bokeh so the crisp family foreground pops!
  fx.lens.focus = 6.5; fx.lens.cInf = 9;
  gradeFor(fx.grade, "golden");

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

/** Foreground Family Cast Overlay (2560x1440) carefully placed inside YouTube's 1546x423 safe zone (x=507..2053, y=508..931) */
const FamilyForeground: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const g = cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 2560, 1440);

    // Draw all 5 characters onto an offscreen canvas first so we can add a unified warm golden-hour rim + drop shadow!
    const off = document.createElement("canvas");
    off.width = 2560; off.height = 1440;
    const og = off.getContext("2d")!;

    // Ground line y = 922 sits right at the bottom edge of YouTube's 423px mobile/desktop safe strip (y=508..931)!
    // Scale 0.455 makes full-body adults ~370px tall (top of Hero's cap at y ~ 558, well inside y=508..931!)
    // So on mobile, desktop, AND TV, you see ALL 5 family members HEAD-TO-TOE with breathing room!
    const place = (cx: number, groundY: number, sc: number, fn: (p: Pen) => void) => {
      og.save();
      og.setTransform(sc, 0, 0, sc, cx - 302 * sc, groundY - 975 * sc);
      fn(new Pen(og));
      og.restore();
    };

    // Draw back-to-front so Hero is front-and-center hero, optically centered around x = 1280!
    place(965, 912, 0.445, (p) => drawDad(p, { pose: "idle", expr: "warm", facing: 1 }));
    place(1140, 914, 0.450, (p) => drawMom(p, { pose: "idle", expr: "grin", facing: 1 }));
    place(1515, 914, 0.455, (p) => drawSister(p, { pose: "celebrate", expr: "laugh", facing: -1 }));
    place(1685, 918, 0.460, (p) => drawDog(p, "happy"));
    place(1325, 922, 0.485, (p) => drawHero(p, { pose: "explain", expr: "grin", facing: 0 }));

    // Subtle warm golden-hour color tint (source-atop) so the cast blends naturally into the sunset world!
    og.save();
    og.globalCompositeOperation = "source-atop";
    const warmGrad = og.createLinearGradient(0, 520, 0, 930);
    warmGrad.addColorStop(0, "rgba(255, 198, 128, 0.16)");
    warmGrad.addColorStop(1, "rgba(110, 78, 138, 0.10)");
    og.fillStyle = warmGrad;
    og.fillRect(0, 0, 2560, 1440);
    og.restore();

    // Soft warm-white backlit rim silhouette (makes the whole family pop crisply against the sunset city!)
    const sil = document.createElement("canvas");
    sil.width = 2560; sil.height = 1440;
    const sg = sil.getContext("2d")!;
    sg.drawImage(off, 0, 0);
    sg.globalCompositeOperation = "source-in";
    sg.fillStyle = "#fff5e0";
    sg.fillRect(0, 0, 2560, 1440);

    // Subtle grounded elliptical shadow beneath the group
    g.save();
    const sh = g.createRadialGradient(1280, 924, 40, 1280, 924, 480);
    sh.addColorStop(0, "rgba(32, 18, 48, 0.42)");
    sh.addColorStop(1, "rgba(32, 18, 48, 0)");
    g.fillStyle = sh;
    g.beginPath(); g.ellipse(1280, 924, 480, 34, 0, 0, Math.PI * 2); g.fill();
    g.restore();

    // Stamp warm backlit sticker halo (7px) + crisp drop shadow
    g.save();
    g.shadowColor = "rgba(36, 18, 48, 0.42)";
    g.shadowBlur = 18;
    g.shadowOffsetY = 8;
    const r = 7;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r);
    }
    g.restore();
    g.drawImage(off, 0, 0);
  }, []);

  return <canvas ref={ref} width={2560} height={1440} style={{ width: 2560, height: 1440, display: "block" }} />;
};

export const YouTubeBanner: React.FC = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("banner city kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#e8967c" }}>
      <ThreeCanvas width={2560} height={1440} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <GoldenCityBg kit={kit} />
      </ThreeCanvas>
      {/* Subtle warm sunset vignette framing edges */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(255,215,150,0) 45%, rgba(42,20,56,0.28) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ zIndex: 2 }}>
        <FamilyForeground />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
