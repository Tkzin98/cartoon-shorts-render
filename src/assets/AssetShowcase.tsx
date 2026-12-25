// Visual Catalog Showcase for all 3 Asset Packs (House & Furniture, Vehicles, Family Dog & Daily Props)
// rendered through the full cartoon-3d-short Three.js + InkPass + Bloom + Grade pipeline.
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
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../videos/bridge/grade";
import { LIGHTS, LOOK } from "../videos/bridge/lights";
import { TONE, CHAR, untone } from "../videos/bridge/shade";
import { cardShade } from "../videos/bridge/cardshade";
import { lam, kitClone, Kit } from "../videos/bridge/build";
import { grassHD, cobbleHD, planksHD, cloudHD, rep } from "../videos/bridge/paint";
import { drawHero } from "../characters/hero";
import { makeFamilyHouse, makeSofa, makeTVStand, makeDiningTable, makeBookshelf, makeFloorLamp } from "./house";
import { makeFamilyCar, makeSkateboard, makeBicycle, makeBusStop } from "./vehicles";
import { drawDog, DogPose, makeSmartphone, makeBackpack, makeGamepad, makeMug, makeBookStack, makeLaptop } from "./petAndProps";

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

// Frame 0: Family House Exterior + Car + Hero + Dog
// Frame 1: Living & Dining Room Furniture Pack
// Frame 2: Vehicles & Bus Stop Pack
// Frame 3: Daily 3D Props Showcase Table
const InnerCatalog: React.FC<{ kit: Kit }> = ({ kit }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();

  const stages = useMemo(() => {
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
    sun.shadow.camera.left = -20; sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 20; sun.shadow.camera.bottom = -20;
    R.add(hemi, sun, sun.target);

    const cloud = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 90),
      new THREE.MeshBasicMaterial({ map: cloudHD(0, LOOK.day.cloud), transparent: true, depthWrite: false, fog: false })
    );
    cloud.position.set(-45, 130, -440); cloud.layers.set(NOINK); R.add(cloud);

    const grassMat = lam("acGrass", () => ({ map: rep(grassHD(), 45, 45) }));
    const cobbleMat = lam("acCobble", () => ({ map: rep(cobbleHD(), 16, 4) }));
    const woodFloor = lam("acFloor", () => ({ map: rep(planksHD(), 4, 4), color: "#d4a46c" }));
    const wallCream = lam("acWall", () => ({ color: "#f3eadb" }));

    // ---- STAGE 0: FAMILY HOUSE EXTERIOR ----
    const s0 = new THREE.Group();
    const g0 = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), grassMat);
    g0.rotation.x = -Math.PI / 2; g0.receiveShadow = true;
    const road0 = new THREE.Mesh(new THREE.PlaneGeometry(40, 5.5), cobbleMat);
    road0.rotation.x = -Math.PI / 2; road0.position.set(0, 0.015, 8.6); road0.receiveShadow = true;
    const house = makeFamilyHouse();
    const car0 = makeFamilyCar("#2e8fa8");
    car0.position.set(-6.6, 0, 5.2); car0.rotation.y = 0.25;
    s0.add(g0, road0, house, car0);
    for (const [kn, x, z, h] of [["tree_oak", -9.2, -1.5, 6.2], ["tree_detailed", 7.8, -1.0, 6.5], ["plant_bushLarge", -3.8, 4.2, 1.15], ["plant_bushDetailed", 4.5, 4.0, 1.1]] as const) {
      const m = kitClone(kit, kn, h); if (m) { m.position.set(x, 0, z); s0.add(m); }
    }
    const SU = 0.00215;
    const spGeo = new THREE.PlaneGeometry(600 * SU, 1000 * SU); spGeo.translate(0, (975 - 500) * SU, 0);
    const heroM = new THREE.Mesh(spGeo, cardShade(new THREE.MeshLambertMaterial({ map: makeSpriteTex((p) => drawHero(p, { pose: "explain", expr: "grin", facing: 1 })), alphaTest: 0.5, side: THREE.DoubleSide })));
    heroM.position.set(0.8, 0, 6.8); heroM.layers.set(NOINK); heroM.renderOrder = 1;
    const dogM = new THREE.Mesh(spGeo, cardShade(new THREE.MeshLambertMaterial({ map: makeSpriteTex((p) => drawDog(p, "happy")), alphaTest: 0.5, side: THREE.DoubleSide })));
    dogM.position.set(1.9, 0, 7.1); dogM.layers.set(NOINK); dogM.renderOrder = 1;
    s0.add(heroM, dogM);
    R.add(s0);

    // ---- STAGE 1: LIVING & DINING FURNITURE PACK ----
    const s1 = new THREE.Group();
    const fl1 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.2, 7.5), woodFloor);
    fl1.position.set(0, -0.1, 0); fl1.receiveShadow = true;
    const rw1 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.0, 0.25), wallCream);
    rw1.position.set(0, 2.0, -3.6); rw1.receiveShadow = true;
    const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 2.2), lam("acRug", () => ({ color: "#e8d3b0" })));
    rug.position.set(-2.0, 0.015, 0.2); rug.receiveShadow = true;
    const sofa = makeSofa(); sofa.position.set(-2.2, 0, -1.2); sofa.rotation.y = 0.12;
    const lamp = makeFloorLamp(); lamp.position.set(-3.9, 0, -1.5);
    const shelf = makeBookshelf(); shelf.position.set(-0.2, 0, -3.1);
    const tv = makeTVStand(); tv.position.set(2.4, 0, -2.9); tv.rotation.y = -0.2;
    const dining = makeDiningTable(); dining.position.set(2.1, 0, 0.7); dining.rotation.y = -0.15;
    s1.add(fl1, rw1, rug, sofa, lamp, shelf, tv, dining);
    s1.visible = false;
    R.add(s1);

    // ---- STAGE 2: VEHICLES & TRANSIT PACK ----
    const s2 = new THREE.Group();
    const g2 = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), grassMat);
    g2.rotation.x = -Math.PI / 2; g2.receiveShadow = true;
    const road2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 7.5), cobbleMat);
    road2.rotation.x = -Math.PI / 2; road2.position.set(0, 0.015, 0.8); road2.receiveShadow = true;
    const car2 = makeFamilyCar("#2e8fa8"); car2.position.set(-2.5, 0, 1.2); car2.rotation.y = 0.65;
    const busStop = makeBusStop(); busStop.position.set(2.4, 0, -2.2); busStop.rotation.y = -0.15;
    const bike = makeBicycle("#d96638"); bike.position.set(0.9, 0, 1.3); bike.rotation.y = -0.95;
    const skate = makeSkateboard(); skate.position.set(2.8, 0, 2.2); skate.rotation.y = 0.75; skate.scale.setScalar(1.35);
    s2.add(g2, road2, car2, busStop, bike, skate);
    for (const [kn, x, z, h] of [["tree_oak", -6.2, -3.2, 5.8], ["tree_detailed", 6.4, -3.0, 6.0]] as const) {
      const m = kitClone(kit, kn, h); if (m) { m.position.set(x, 0, z); s2.add(m); }
    }
    s2.visible = false;
    R.add(s2);

    // ---- STAGE 3: DAILY 3D PROPS SHOWCASE TABLE ----
    const s3 = new THREE.Group();
    const desk = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.25, 3.0), woodFloor);
    desk.position.set(0, -0.125, 0); desk.receiveShadow = true;
    const back3 = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 0.2), lam("acBg3", () => ({ color: "#e8eef5" })));
    back3.position.set(0, 2.0, -2.0);
    const bp = makeBackpack(); bp.position.set(-1.95, 0, -0.2); bp.rotation.y = 0.28;
    const lap = makeLaptop(); lap.position.set(-0.75, 0, -0.15); lap.rotation.y = 0.18;
    const phone = makeSmartphone(); phone.position.set(0.18, 0.34, 0.25); phone.rotation.set(-0.18, -0.22, 0);
    const pad = makeGamepad(); pad.position.set(0.95, 0, 0.25); pad.rotation.y = -0.25;
    const mug = makeMug("#d96638"); mug.position.set(1.78, 0, 0.2); mug.rotation.y = -0.4;
    const books = makeBookStack(); books.position.set(1.55, 0, -0.45); books.rotation.y = -0.15;
    s3.add(desk, back3, bp, lap, phone, pad, mug, books);
    s3.visible = false;
    R.add(s3);

    return { R, skyMat, hemi, sun, s0, s1, s2, s3, heroM, dogM, fog: new THREE.Fog("#b8d0ec", 30, 320) };
  }, [kit]);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);

  const cam = camera as THREE.PerspectiveCamera;
  stages.s0.visible = f === 0;
  stages.s1.visible = f === 1;
  stages.s2.visible = f === 2;
  stages.s3.visible = f === 3;

  if (f === 0) {
    cam.position.set(2.0, 4.4, 19.2); cam.fov = 39; cam.updateProjectionMatrix(); cam.lookAt(-0.8, 4.1, 1.0);
  } else if (f === 1) {
    cam.position.set(0.0, 3.6, 7.6); cam.fov = 38; cam.updateProjectionMatrix(); cam.lookAt(0.0, 1.15, -0.8);
  } else if (f === 2) {
    cam.position.set(0.4, 2.7, 9.2); cam.fov = 38; cam.updateProjectionMatrix(); cam.lookAt(0.2, 1.15, 0.2);
  } else {
    cam.position.set(0.0, 1.65, 3.55); cam.fov = 36; cam.updateProjectionMatrix(); cam.lookAt(0.0, 0.36, 0.0);
  }
  cam.updateMatrixWorld();

  const preset = LIGHTS.day, lk = LOOK.day;
  const az = (68 * Math.PI) / 180, el = (46 * Math.PI) / 180;
  const sdir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).normalize();
  stages.sun.position.copy(sdir).multiplyScalar(32);
  stages.sun.color.set(preset.sunCol); stages.sun.intensity = preset.sunI;
  stages.hemi.color.set(preset.sky); stages.hemi.groundColor.set(preset.ground); stages.hemi.intensity = preset.hemiI;
  TONE.uLitCol.value.set(...preset.lit); TONE.uShadeCol.value.set(...preset.shade); TONE.uShadeLift.value.set(...preset.lift);
  TONE.uLambert.value = preset.lambert; TONE.uSideK.value = preset.sideK; TONE.uTerm.value = preset.term;
  TONE.uBounce.value.set(...lk.bounce); TONE.uSat.value = lk.sat;
  CHAR.uCharTint.value.set(...preset.charTint); CHAR.uCharShade.value = preset.charShade;
  CHAR.uGrad.value = preset.charGrad; CHAR.uBodyGrad.value = preset.bodyGrad; CHAR.uSideTint.value.set(...preset.sideTint);
  lk.sky.c.forEach((h, i) => untone(h, stages.skyMat.uniforms["c" + i].value));
  const er = lk.sky.e.map((d) => THREE.MathUtils.degToRad(d));
  stages.skyMat.uniforms.e.value.set(er[1], er[2], er[3], er[4]);
  untone(preset.fog, stages.fog.color); stages.fog.near = 40; stages.fog.far = 360;
  scene.fog = stages.fog; scene.background = null;
  stages.heroM.lookAt(cam.position.x, stages.heroM.position.y, cam.position.z);
  stages.dogM.lookAt(cam.position.x, stages.dogM.position.y, cam.position.z);
  noInkFallback(stages.R);
  gradeFor(fx.grade, "day");

  return (
    <>
      <primitive object={stages.R} dispose={null} />
      <EffectComposer multisampling={0}>
        <primitive object={fx.ink} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
      </EffectComposer>
    </>
  );
};

export const AssetCatalog3D: React.FC = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("asset catalog kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#b8d0ec" }}>
      <ThreeCanvas width={1600} height={900} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 38, near: 0.2, far: 1500 }}>
        <InnerCatalog kit={kit} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// Dedicated 2D Pet Model Sheet (Caramelo dog in 4 poses + scale comparison with Hero)
const PetCanvas: React.FC<{ w: number; h: number; pose: DogPose; zoom?: boolean }> = ({ w, h, pose, zoom }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const g = cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    if (zoom) {
      const s = Math.min(w / 440, h / 460);
      g.setTransform(s, 0, 0, s, w / 2 - 295 * s, h / 2 - 785 * s);
    } else {
      const s = Math.min(w / 600, h / 1000);
      g.setTransform(s, 0, 0, s, (w - 600 * s) / 2, (h - 1000 * s) / 2);
    }
    drawDog(new Pen(g), pose);
  }, [w, h, pose, zoom]);
  return <canvas ref={ref} width={w} height={h} style={{ width: w, height: h, display: "block" }} />;
};

export const PetSheet: React.FC = () => {
  const poses: [DogPose, string][] = [["happy", "Feliz (ofegante)"], ["sit", "Sentado"], ["bark", "Latindo!"], ["walk_a", "Andando / Correndo"]];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #f7f3ea 0%, #ebe3d5 100%)", fontFamily: "DejaVu Sans, sans-serif", padding: 30, color: "#241726" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
        <div style={{ fontSize: 36, fontWeight: 900 }}>PET DA FAMÍLIA — MODEL SHEET</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: "#5e4e5c" }}>Cachorrinho caramelo • Coleira vermelha combinando com o boné • 5 poses</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 22, flex: 1 }}>
        {poses.map(([pose, label]) => (
          <div key={pose} style={{ background: "#fff", borderRadius: 22, border: "4px solid #241726", boxShadow: "6px 6px 0 #241726", padding: "16px 12px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
            <PetCanvas w={320} h={390} pose={pose} zoom />
            <div style={{ fontSize: 18, fontWeight: 800, background: "#f2ece0", padding: "5px 16px", borderRadius: 99, border: "2.5px solid #241726" }}>{label}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
