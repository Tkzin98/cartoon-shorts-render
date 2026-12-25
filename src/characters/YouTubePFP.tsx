// 1080x1080 YouTube Profile Picture (PFP) options for our Hero Protagonist:
// 1. YouTubePFP_Pop: Ultra-crisp iconic sunburst blue sky backdrop designed for maximum readability at 32px & 800px!
// 2. YouTubePFP_3D: Real 3D blurred city skyline + sunny sky backdrop matching the exact channel video look!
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
import { cloudHD } from "../videos/bridge/paint";
import { makeCartoonCity } from "../assets/city";
import { drawHero } from "./hero";

/** High-res zoomed Hero bust canvas (1080x1080) with optional crisp white sticker rim for extra YouTube pop */
const HeroBustCanvas: React.FC<{ stickerRim?: boolean; expr?: "confident" | "grin" }> = ({ stickerRim = false, expr = "grin" }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const g = cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 1080, 1080);

    // Frame perfectly inside YouTube's circular crop: cap top near y=135, eyes near y=485, jacket lapels filling bottom!
    const drawAt = (ox: number, oy: number) => {
      const s = 2.48;
      g.setTransform(s, 0, 0, s, 540 - 302 * s + ox, 575 - 405 * s + oy);
      drawHero(new Pen(g), { pose: "idle", expr, facing: 1 });
    };

    if (stickerRim) {
      // Soft crisp white silhouette halo behind hero so he pops even in YouTube dark mode!
      const off = document.createElement("canvas");
      off.width = 1080; off.height = 1080;
      const og = off.getContext("2d")!;
      const s = 2.48;
      og.setTransform(s, 0, 0, s, 540 - 302 * s, 575 - 405 * s);
      drawHero(new Pen(og), { pose: "idle", expr, facing: 1 });

      // Create solid white silhouette on a second buffer
      const sil = document.createElement("canvas");
      sil.width = 1080; sil.height = 1080;
      const sg = sil.getContext("2d")!;
      sg.drawImage(off, 0, 0);
      sg.globalCompositeOperation = "source-in";
      sg.fillStyle = "#ffffff";
      sg.fillRect(0, 0, 1080, 1080);

      // Stamp white outline in 16 directions (radius 18px) + subtle drop shadow
      g.save();
      g.shadowColor = "rgba(24, 18, 40, 0.35)";
      g.shadowBlur = 24;
      g.shadowOffsetY = 12;
      const r = 18;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        g.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r);
      }
      g.restore();
      g.drawImage(off, 0, 0);
    } else {
      drawAt(0, 0);
    }
  }, [stickerRim, expr]);

  return <canvas ref={ref} width={1080} height={1080} style={{ width: 1080, height: 1080, display: "block" }} />;
};

/** OPTION 1: Vibrant Pop/Sunburst YouTube Avatar (maximum readability at small & large sizes) */
export const YouTubePFP_Pop: React.FC = () => {
  const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 44%, #7ed4ff 0%, #3b93e8 58%, #1e5cb8 100%)", overflow: "hidden" }}>
      {/* Subtle comic sunburst rays */}
      <svg width="1080" height="1080" viewBox="0 0 1080 1080" style={{ position: "absolute", inset: 0, opacity: 0.2 }}>
        {rays.map((deg) => (
          <polygon key={deg} points="540,540 465,-160 615,-160" fill="#ffffff" transform={`rotate(${deg} 540 540)`} />
        ))}
      </svg>
      {/* Warm golden glow behind head */}
      <div style={{ position: "absolute", left: 165, top: 145, width: 750, height: 750, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,238,165,0.48) 0%, rgba(255,238,165,0) 68%)" }} />
      {/* Hero with crisp white sticker contour cleanly ABOVE rays and glow */}
      <AbsoluteFill style={{ zIndex: 2 }}>
        <HeroBustCanvas stickerRim expr="grin" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** OPTION 2: Real 3D City Bokeh Backdrop + Hero Close-Up */
const CityBg3D: React.FC<{ kit: Kit }> = ({ kit }) => {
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
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat);
    sky.renderOrder = -1; sky.frustumCulled = false; sky.layers.set(NOINK); R.add(sky);

    const hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    const sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    R.add(hemi, sun, sun.target);

    const cloud = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 90),
      new THREE.MeshBasicMaterial({ map: cloudHD(0, LOOK.day.cloud), transparent: true, depthWrite: false, fog: false })
    );
    cloud.position.set(-140, 120, -420); cloud.layers.set(NOINK); R.add(cloud);

    R.add(makeCartoonCity(kit));
    return { R, sky, skyMat, hemi, sun, fog: new THREE.Fog("#b8d0ec", 30, 320) };
  }, [kit]);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);

  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(-3.0, 2.5, 4.2); cam.fov = 44; cam.updateProjectionMatrix();
  cam.lookAt(-15.0, 3.4, -10.5); cam.updateMatrixWorld();
  world.sky.position.copy(cam.position);

  const preset = LIGHTS.day, lk = LOOK.day;
  world.sun.position.set(25, 38, 22);
  world.sun.color.set(preset.sunCol); world.sun.intensity = preset.sunI;
  world.hemi.color.set(preset.sky); world.hemi.groundColor.set(preset.ground); world.hemi.intensity = preset.hemiI;
  TONE.uLitCol.value.set(...preset.lit); TONE.uShadeCol.value.set(...preset.shade); TONE.uShadeLift.value.set(...preset.lift);
  TONE.uLambert.value = preset.lambert; TONE.uSideK.value = preset.sideK; TONE.uTerm.value = preset.term;
  TONE.uBounce.value.set(...lk.bounce); TONE.uSat.value = lk.sat;
  lk.sky.c.forEach((h, i) => untone(h, world.skyMat.uniforms["c" + i].value));
  const er = lk.sky.e.map((d) => THREE.MathUtils.degToRad(d));
  world.skyMat.uniforms.e.value.set(er[1], er[2], er[3], er[4]);
  untone(preset.fog, world.fog.color); world.fog.near = preset.fogNear; world.fog.far = preset.fogFar;
  scene.fog = world.fog; scene.background = null;
  noInkFallback(world.R);

  // Soft depth-of-field bokeh on the 3D city behind the crisp hero!
  fx.lens.focus = 3.2; fx.lens.cInf = 16;
  gradeFor(fx.grade, "day");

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

export const YouTubePFP_3D: React.FC = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("pfp city kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#5c9be6" }}>
      <ThreeCanvas width={1080} height={1080} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 44, near: 0.2, far: 1500 }}>
        <CityBg3D kit={kit} />
      </ThreeCanvas>
      <AbsoluteFill>
        <HeroBustCanvas stickerRim expr="confident" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
