// 4-Angle Cinematic Showcase of the Reusable 3D Cartoon City ("Cidade da Família")
// Frame 0: Aerial Skyline Overview (Day)
// Frame 1: Main Street Shopping & Crosswalk with Hero + Dog (Day)
// Frame 2: Central Fountain Plaza with Family & Clock Tower (Day)
// Frame 3: Golden Hour Avenue Sunset with Glowing Street Lamps & Headlights!
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { Pen } from "../videos/bridge/toon";
import { loadKit } from "../videos/bridge/world";
import { InkPass, noInkFallback, NOINK } from "../videos/bridge/ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../videos/bridge/grade";
import { LIGHTS, LOOK } from "../videos/bridge/lights";
import { TONE, CHAR, untone } from "../videos/bridge/shade";
import { cardShade } from "../videos/bridge/cardshade";
import { Kit } from "../videos/bridge/build";
import { cloudHD, ctex } from "../videos/bridge/paint";
import { drawHero } from "../characters/hero";
import { drawDad, drawMom, drawSister } from "../characters/family";
import { drawDog } from "./petAndProps";
import { makeCartoonCity } from "./city";

const makeSpriteTex = (drawFn: (p: Pen) => void) => {
  const cv = document.createElement("canvas");
  cv.width = 750; cv.height = 1250;
  const g = cv.getContext("2d")!;
  g.setTransform(1.25, 0, 0, 1.25, 0, 0);
  drawFn(new Pen(g));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

const discTex = () => ctex("citySunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

const InnerCity: React.FC<{ kit: Kit }> = ({ kit }) => {
  const f = useCurrentFrame();
  const lightMode: "day" | "golden" = f === 3 ? "golden" : "day";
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

    const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.2, 2.2), fog: false, depthWrite: false }));
    sunDisc.renderOrder = -0.5; sunDisc.frustumCulled = false; sunDisc.layers.set(NOINK); R.add(sunDisc);

    const hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    const sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
    sun.shadow.camera.near = 2; sun.shadow.camera.far = 140;
    R.add(hemi, sun, sun.target);

    const cloudMaps = {
      day: [0, 1, 2].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2].map((k) => cloudHD(k, LOOK.golden.cloud)),
    };
    const clouds: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3, d = 480 + (i % 2) * 60;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(150, 75),
        new THREE.MeshBasicMaterial({ map: cloudMaps.day[i % 3], transparent: true, depthWrite: false, fog: false })
      );
      m.position.set(Math.cos(a) * d, 115 + (i % 3) * 28, Math.sin(a) * d);
      m.layers.set(NOINK); clouds.push(m); R.add(m);
    }

    const city = makeCartoonCity(kit);
    R.add(city);

    // Populate our Hero, Family & Dog in the street & plaza!
    const SU = 0.00215;
    const spGeo = new THREE.PlaneGeometry(600 * SU, 1000 * SU); spGeo.translate(0, (975 - 500) * SU, 0);
    const makeActor = (x: number, y: number, z: number, fn: (p: Pen) => void) => {
      const m = new THREE.Mesh(spGeo, cardShade(new THREE.MeshLambertMaterial({ map: makeSpriteTex(fn), alphaTest: 0.5, side: THREE.DoubleSide })));
      m.position.set(x, y, z); m.layers.set(NOINK); m.renderOrder = 1; R.add(m);
      return m;
    };
    const actors = [
      // Street hero + dog strolling past bakery & crosswalk
      makeActor(-9.8, 0.16, -5.2, (p) => drawHero(p, { pose: "walk_a", expr: "grin", facing: 1 })),
      makeActor(-8.7, 0.16, -5.0, (p) => drawDog(p, "walk_a")),
      // Family hanging out by the central plaza fountain!
      makeActor(14.5, 0.18, -14.2, (p) => drawDad(p, { pose: "explain", expr: "warm", facing: 1 })),
      makeActor(15.6, 0.18, -13.9, (p) => drawMom(p, { pose: "idle", expr: "grin", facing: 1 })),
      makeActor(16.6, 0.18, -13.6, (p) => drawSister(p, { pose: "celebrate", expr: "laugh", facing: -1 })),
    ];

    return { R, sky, skyMat, sunDisc, hemi, sun, clouds, cloudMaps, actors, fog: new THREE.Fog("#b8d0ec", 35, 340) };
  }, [kit]);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);

  const cam = camera as THREE.PerspectiveCamera;
  if (f === 0) {
    // 0: Aerial panoramic skyline of the whole city!
    cam.position.set(-28, 22, 34); cam.fov = 40; cam.updateProjectionMatrix(); cam.lookAt(5, 2.5, -12);
  } else if (f === 1) {
    // 1: Main street eye-level with Hero + Dog + shops + crosswalk + traffic light!
    cam.position.set(-2.5, 2.3, 4.5); cam.fov = 42; cam.updateProjectionMatrix(); cam.lookAt(-13.5, 2.2, -8.5);
  } else if (f === 2) {
    // 2: Central Fountain Plaza with Family & Clock Tower!
    cam.position.set(8.5, 3.0, -7.5); cam.fov = 42; cam.updateProjectionMatrix(); cam.lookAt(20.5, 3.2, -20.5);
  } else {
    // 3: Golden Hour Sunset down the Main Avenue!
    cam.position.set(-22, 3.4, 2.0); cam.fov = 42; cam.updateProjectionMatrix(); cam.lookAt(14, 3.8, -10.0);
  }
  cam.updateMatrixWorld();
  world.sky.position.copy(cam.position);

  const preset = LIGHTS[lightMode], lk = LOOK[lightMode];
  const azDeg = lightMode === "golden" ? 12 : 68, elDeg = lightMode === "golden" ? 8 : 48;
  const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180;
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const sdir = new THREE.Vector3().addScaledVector(fwd, Math.cos(el) * Math.cos(az)).addScaledVector(right, Math.cos(el) * Math.sin(az)).addScaledVector(new THREE.Vector3(0, 1, 0), Math.sin(el)).normalize();

  world.sun.position.copy(sdir).multiplyScalar(55);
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

  world.sunDisc.visible = lightMode === "golden";
  if (lightMode === "golden") {
    world.sunDisc.position.copy(cam.position).addScaledVector(sdir, 720);
    world.sunDisc.scale.set(95, 95, 1);
  }
  world.clouds.forEach((c, i) => {
    (c.material as THREE.MeshBasicMaterial).map = world.cloudMaps[lightMode][i % 3];
    c.lookAt(cam.position);
  });
  for (const m of world.actors) m.lookAt(cam.position.x, m.position.y, cam.position.z);
  noInkFallback(world.R);
  gradeFor(fx.grade, lightMode);

  return (
    <>
      <primitive object={world.R} dispose={null} />
      <EffectComposer multisampling={0}>
        <primitive object={fx.ink} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
      </EffectComposer>
    </>
  );
};

export const CityShowcase: React.FC = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("city kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#b8d0ec" }}>
      <ThreeCanvas width={1600} height={900} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <InnerCity kit={kit} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
