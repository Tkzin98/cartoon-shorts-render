// Original 3D Syracuse world for "A Coroa de Arquimedes":
// 1. Palace Marble Terrace & Proof Courtyard (x=0): Greek columns, sea horizon, velvet pedestal, proof table with 2 water basins, wooden/iron jail cell.
// 2. Bathhouse Courtyard (x=42): Marble tub with rising animated turquoise water, spilling streams, glowing HDR lightbulb.
// 3. Sunny Greek Street (x=-45): Painted white/ochre cottages with terracotta roofs, cobbled road, Kenney CC0 trees & market stalls.
import * as THREE from "three";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, twoTone, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { lam, kitClone, Kit } from "../bridge/build";
import { grassHD, cobbleHD, stoneHD, facadeHD, roofHD, cloudHD, planksHD, ctex, rep } from "../bridge/paint";
import { ArchCast, ArchPose, KingPose, SmithPose } from "./cast";
import {
  SHOTS, BATH_X, STREET_X, SPLASH_F, IDEA_F, DUNK_GOLD_F, DUNK_CROWN_F,
  camAt, runnerZ, clamp01, smooth, lerp,
} from "./story";

const discTex = () => ctex("archSunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("archSunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - clamp01((u - 0.8) / 0.2));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

/** Reusable 3D gleaming golden crown with spikes & ruby gems */
function makeCrown(scale = 1) {
  const g = new THREE.Group();
  const gold = twoTone(new THREE.MeshPhongMaterial({ color: "#f5c236", specular: "#fff6cc", shininess: 90 }), 0.4);
  const gem = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.35, 0.35) }); // slight HDR gleam
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.21 * scale, 0.14 * scale, 16, 1, true), gold);
  band.material.side = THREE.DoubleSide;
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.2 * scale, 0.14 * scale, 16), gold);
  g.add(band, inner);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.055 * scale, 0.16 * scale, 6), gold);
    sp.position.set(Math.cos(a) * 0.21 * scale, 0.13 * scale, Math.sin(a) * 0.21 * scale);
    g.add(sp);
    const gm = new THREE.Mesh(new THREE.SphereGeometry(0.032 * scale, 8, 6), gem);
    gm.position.set(Math.cos(a) * 0.23 * scale, 0.0, Math.sin(a) * 0.23 * scale);
    g.add(gm);
  }
  return g;
}

/** Simple Mediterranean house with white/ochre walls + terracotta roof */
function makeHouse(w: number, h: number, d: number, wallHex: string, roofHex: string, key: string) {
  const g = new THREE.Group();
  const fMat = lam("f_" + key, () => ({ map: facadeHD("f_" + key, w, h, { wall: wallHex, shutter: "#3b6ea5", door: true }) }));
  const sMat = lam("s_" + key, () => ({ color: wallHex }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sMat, sMat, sMat, sMat, fMat, fMat]);
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true;
  g.add(body);
  const rGeo = new THREE.CylinderGeometry(0.1, d * 0.72, w + 0.5, 3);
  rGeo.rotateZ(Math.PI / 2); rGeo.rotateX(Math.PI / 6);
  const roof = new THREE.Mesh(rGeo, lam("r_" + key, () => ({ map: roofHD(roofHex) })));
  roof.scale.set(1, 0.55, 1.04); roof.position.y = h + d * 0.24; roof.castShadow = true;
  g.add(roof);
  return g;
}

export class ArchWorld {
  root = new THREE.Group();
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private cast: ArchCast;

  // Dynamic props
  private heroCrown: THREE.Group;
  private pedestal = new THREE.Group();
  private proofGroup = new THREE.Group();
  private goldBar: THREE.Mesh;
  private basinWaterL: THREE.Mesh;
  private basinWaterR: THREE.Mesh;
  private overflowL: THREE.Mesh;
  private overflowR: THREE.Mesh;
  private jailGroup = new THREE.Group();
  private tubWater: THREE.Mesh;
  private tubPuddle: THREE.Mesh;
  private lightbulb = new THREE.Group();
  private bulbRays: THREE.Mesh[] = [];

  constructor(kit: Kit) {
    const R = this.root;

    // ---- Sky + Lights ----
    this.skyMat = new THREE.ShaderMaterial({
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
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 18), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
    }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024); // fast crisp shadows
    this.sun.shadow.camera.left = -22; this.sun.shadow.camera.right = 22;
    this.sun.shadow.camera.top = 22; this.sun.shadow.camera.bottom = -22;
    this.sun.shadow.camera.near = 2; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.0005;
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2, d = 520 + (i % 3) * 50;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false })
      );
      const w = 135 + (i % 3) * 35;
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 30, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // Shared materials
    const marbleMat = lam("marble", () => ({ map: rep(stoneHD("marbleTex", ["#efe9dc", "#e6dfd0", "#f5f0e6", "#ded6c5"], "#c4bba8"), 4, 4) }));
    const colMat = lam("col", () => ({ color: "#f2ece0" }));
    const cobbleMat = lam("aCobble", () => ({ map: rep(cobbleHD(), 16, 16) }));
    const grassMat = lam("aGrass", () => ({ map: rep(grassHD(), 50, 50) }));
    const woodMat = lam("aWood", () => ({ map: rep(planksHD(), 2, 2), color: "#c99a65" }));
    const waterMat = twoTone(new THREE.MeshPhongMaterial({ color: "#28b4cc", specular: "#ccf8ff", shininess: 90 }), 0.45);
    const ironMat = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#9a9da8", shininess: 60 }), 0.2);

    // Base ground + Turquoise Mediterranean sea beyond terrace
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), grassMat);
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true;
    R.add(ground);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(360, 180), waterMat);
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.005, -108);
    R.add(sea);

    // ==================== STAGE 1: PALACE TERRACE (x=0, z=0) ====================
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 18), marbleMat);
    terrace.position.set(0, -0.15, 0); terrace.receiveShadow = true;
    R.add(terrace);
    // Low marble balustrade along rear overlooking sea
    const rail = new THREE.Mesh(new THREE.BoxGeometry(24, 1.05, 0.5), marbleMat);
    rail.position.set(0, 0.52, -7.2); rail.castShadow = true; rail.receiveShadow = true;
    R.add(rail);
    // Classic Greek Doric columns framing the terrace
    for (const cx of [-6.5, -3.2, 3.2, 6.5]) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 5.2, 12), colMat);
      shaft.position.set(cx, 2.6, -6.5); shaft.castShadow = true; shaft.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 1.05), colMat);
      cap.position.set(cx, 5.3, -6.5);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.28, 1.05), colMat);
      base.position.set(cx, 0.14, -6.5);
      R.add(shaft, cap, base);
    }
    // Architrave beam across top of columns
    const beamTop = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.65, 1.15), colMat);
    beamTop.position.set(0, 5.75, -6.5); beamTop.castShadow = true;
    R.add(beamTop);

    // Velvet cushion pedestal (for Shot 2)
    const pedCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.0, 12), colMat);
    pedCol.position.y = 0.5; pedCol.castShadow = true;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.68), lam("velvet", () => ({ color: "#a82436" })));
    cushion.position.y = 1.08;
    this.pedestal.add(pedCol, cushion);
    this.pedestal.position.set(0.35, 0, 0.55);
    R.add(this.pedestal);

    // Hero 3D Golden Crown
    this.heroCrown = makeCrown(1.15);
    R.add(this.heroCrown);

    // Proof Table with TWO water basins (Shot 5)
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.35), woodMat);
    tableTop.position.set(0, 0.96, 1.25); tableTop.castShadow = true; tableTop.receiveShadow = true;
    this.proofGroup.add(tableTop);
    for (const [lx, lz] of [[-1.35, 0.72], [1.35, 0.72], [-1.35, 1.78], [1.35, 1.78]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.96, 0.16), woodMat);
      leg.position.set(lx, 0.48, lz); leg.castShadow = true;
      this.proofGroup.add(leg);
    }
    const makeBasin = (bx: number) => {
      const g = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.56, 18, 1, true), colMat);
      rim.material.side = THREE.DoubleSide; rim.position.y = 0.28; rim.castShadow = true;
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 18), colMat);
      bot.position.y = 0.04;
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 24), colMat);
      lip.rotation.x = Math.PI / 2; lip.position.y = 0.56;
      g.add(rim, bot, lip);
      g.position.set(bx, 1.04, 1.25);
      this.proofGroup.add(g);
    };
    makeBasin(-0.78);
    makeBasin(0.78);
    this.basinWaterL = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.06, 16), waterMat);
    this.basinWaterL.position.set(-0.78, 1.54, 1.25);
    this.basinWaterR = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.06, 16), waterMat);
    this.basinWaterR.position.set(0.78, 1.54, 1.25);
    this.overflowL = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.04, 16), waterMat);
    this.overflowL.position.set(-0.78, 1.06, 1.25); this.overflowL.visible = false;
    this.overflowR = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.96, 0.05, 16), waterMat);
    this.overflowR.position.set(0.78, 1.06, 1.25); this.overflowR.visible = false;
    // Pure 3D Gold Bar for left basin
    this.goldBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.16, 0.18),
      twoTone(new THREE.MeshPhongMaterial({ color: "#f5c236", specular: "#fff6cc", shininess: 90 }), 0.4)
    );
    this.goldBar.position.set(-0.78, 2.0, 1.25);
    this.proofGroup.add(this.basinWaterL, this.basinWaterR, this.overflowL, this.overflowR, this.goldBar);
    this.proofGroup.visible = false;
    R.add(this.proofGroup);

    // Stone & Iron Jail Cell for Finale Callback (Shot 6, background right)
    const jFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.6, 1.8), marbleMat);
    jFrame.position.set(0, 1.3, -1.0); // back wall
    const jTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 2.0), marbleMat);
    jTop.position.set(0, 2.65, 0);
    this.jailGroup.add(jFrame, jTop);
    for (let bx = -0.82; bx <= 0.85; bx += 0.33) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 8), ironMat);
      bar.position.set(bx, 1.3, 0.82); bar.castShadow = true;
      this.jailGroup.add(bar);
    }
    this.jailGroup.position.set(1.35, 0, -1.6);
    this.jailGroup.visible = false;
    R.add(this.jailGroup);

    // ==================== STAGE 2: BATHHOUSE COURTYARD (x=42, z=0) ====================
    const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 16), marbleMat);
    bathFloor.position.set(BATH_X, -0.1, 0); bathFloor.receiveShadow = true;
    const bathWall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.2, 0.6), marbleMat);
    bathWall.position.set(BATH_X, 2.1, -4.5); bathWall.receiveShadow = true;
    // Decorative blue Greek wall frieze stripe
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(16.05, 0.45, 0.64), lam("frieze", () => ({ color: "#3d72b3" })));
    frieze.position.set(BATH_X, 3.3, -4.5);
    R.add(bathFloor, bathWall, frieze);

    // Marble Greek Bathtub
    const tubWall = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.0, 1.08, 20, 1, true), colMat);
    tubWall.material.side = THREE.DoubleSide; tubWall.position.set(BATH_X, 0.54, 0); tubWall.castShadow = true;
    const tubLip = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.09, 10, 28), colMat);
    tubLip.rotation.x = Math.PI / 2; tubLip.position.set(BATH_X, 1.08, 0);
    this.tubWater = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.08, 20), waterMat);
    this.tubWater.position.set(BATH_X, 0.94, 0);
    this.tubPuddle = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.95, 0.04, 20), waterMat);
    this.tubPuddle.position.set(BATH_X, 0.02, 0.15); this.tubPuddle.visible = false;
    R.add(tubWall, tubLip, this.tubWater, this.tubPuddle);

    // Glowing HDR Lightbulb (pops above Archimedes in Shot 3 on IDEA_F!)
    const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.8, 0.85) });
    const bGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), bulbMat); bGlobe.position.y = 0.22;
    const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.16, 10), bulbMat); bNeck.position.y = 0.02;
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.14, 10), ironMat); bBase.position.y = -0.1;
    this.lightbulb.add(bGlobe, bNeck, bBase);
    const rayMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.5, 0.9) });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 5) * Math.PI * 1.15 - Math.PI * 0.075;
      const ray = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.04), rayMat);
      ray.position.set(Math.cos(ang) * 0.46, 0.22 + Math.sin(ang) * 0.46, 0);
      ray.rotation.z = ang - Math.PI / 2; ray.layers.set(NOINK);
      this.lightbulb.add(ray); this.bulbRays.push(ray);
    }
    this.lightbulb.visible = false;
    R.add(this.lightbulb);

    // ==================== STAGE 3: GREEK TOWN STREET (x=-45, z=10..-24) ====================
    const road = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 42), cobbleMat);
    road.rotation.x = -Math.PI / 2; road.position.set(STREET_X, 0.01, -6); road.receiveShadow = true;
    R.add(road);
    const streetHouses: [number, number, string, string][] = [
      [-49.8, 4, "#f0e6d2", "#c46245"], [-49.8, -4.5, "#e6cfab", "#b8553b"], [-49.8, -13, "#f4ecdc", "#cc6b4b"], [-49.8, -21.5, "#e8d5b8", "#b8553b"],
      [-40.2, 3, "#e8d5b8", "#b8553b"], [-40.2, -5.5, "#f2eadb", "#c46245"], [-40.2, -14, "#e3cca6", "#b04f36"], [-40.2, -22.5, "#f0e6d2", "#c46245"],
    ];
    streetHouses.forEach(([hx, hz, wc, rc], idx) => {
      const house = makeHouse(6.2, 5.4 + (idx % 2) * 1.1, 6.0, wc, rc, "st" + idx);
      house.position.set(hx, 0, hz);
      house.rotation.y = hx < STREET_X ? Math.PI / 2 : -Math.PI / 2;
      R.add(house);
    });

    // ---- Kenney CC0 Mediterranean Trees & Market Props ----
    const placeKit = (name: string, x: number, z: number, h: number, ry = 0) => {
      const m = kitClone(kit, name, h);
      if (!m) return;
      m.position.set(x, 0, z); m.rotation.y = ry;
      R.add(m);
    };
    // Around palace terrace
    placeKit("tree_cone", -9.5, -5.5, 6.5, 0.3);
    placeKit("tree_cone", 9.2, -5.0, 6.2, 1.2);
    placeKit("tree_oak", -11.5, -1.5, 5.8, 0.8);
    placeKit("tree_fat", 10.8, -1.0, 5.5, 2.0);
    placeKit("plant_bushLarge", -5.2, -5.5, 1.2, 0.4);
    placeKit("plant_bushDetailed", 5.2, -5.5, 1.2, 1.6);
    // Around bathhouse
    placeKit("tree_cone", BATH_X - 5.5, -3.2, 5.5, 0.4);
    placeKit("tree_oak", BATH_X + 5.2, -3.0, 5.8, 1.1);
    placeKit("plant_bushLarge", BATH_X - 3.2, -3.2, 1.25, 0.2);
    placeKit("plant_bushDetailed", BATH_X + 3.1, -3.2, 1.2, 1.5);
    // Along Greek street
    placeKit("stall-red", STREET_X - 3.3, -2.5, 2.3, Math.PI / 2);
    placeKit("stall-green", STREET_X + 3.3, -9.5, 2.3, -Math.PI / 2);
    placeKit("tree_cone", STREET_X - 3.5, -13.0, 5.0, 0.7);
    placeKit("tree_cone", STREET_X + 3.5, -1.5, 5.2, 1.9);

    // ---- 2D Cartoon Cast ----
    this.cast = new ArchCast(R);
  }

  private applyLight(preset: LightPreset, light: "day" | "golden", azDeg: number, elDeg: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const lk = LOOK[light];
    const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180;
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd); fwd.y = 0; if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1); fwd.normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const sdir = new THREE.Vector3()
      .addScaledVector(fwd, Math.cos(el) * Math.cos(az))
      .addScaledVector(right, Math.cos(el) * Math.sin(az))
      .addScaledVector(new THREE.Vector3(0, 1, 0), Math.sin(el))
      .normalize();

    this.sun.position.copy(cam.position).addScaledVector(sdir, 42);
    this.sun.target.position.copy(cam.position);
    this.sun.color.set(preset.sunCol); this.sun.intensity = preset.sunI;
    this.hemi.color.set(preset.sky); this.hemi.groundColor.set(preset.ground); this.hemi.intensity = preset.hemiI;
    this.fill.position.copy(cam.position).addScaledVector(sdir, -30);
    this.fill.color.set("#9fb8ff"); this.fill.intensity = 0.3;

    TONE.uLitCol.value.set(...preset.lit); TONE.uShadeCol.value.set(...preset.shade); TONE.uShadeLift.value.set(...preset.lift);
    TONE.uLambert.value = preset.lambert; TONE.uSideK.value = preset.sideK; TONE.uTerm.value = preset.term;
    TONE.uBounce.value.set(...lk.bounce); TONE.uSat.value = lk.sat;
    CHAR.uCharTint.value.set(...preset.charTint); CHAR.uCharShade.value = preset.charShade;
    CHAR.uGrad.value = preset.charGrad; CHAR.uBodyGrad.value = preset.bodyGrad; CHAR.uSideTint.value.set(...preset.sideTint);

    const u = this.skyMat.uniforms;
    lk.sky.c.forEach((h, i) => untone(h, u["c" + i].value));
    const elRad = lk.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    u.e.value.set(elRad[1], elRad[2], elRad[3], elRad[4]);
    untone(preset.fog, this.fog.color); this.fog.near = preset.fogNear; this.fog.far = preset.fogFar;
    scene.fog = this.fog; scene.background = null;

    const showSun = light === "golden";
    this.sunDisc.visible = showSun; this.sunHalo.visible = showSun;
    if (showSun) {
      const p = cam.position.clone().addScaledVector(sdir, 720);
      this.sunDisc.position.copy(p); this.sunDisc.scale.set(95, 95, 1);
      this.sunHalo.position.copy(p); this.sunHalo.scale.set(380, 380, 1);
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(preset.sunDisc).multiplyScalar(1.3);
    }
    this.clouds.forEach((c, i) => {
      (c.material as THREE.MeshBasicMaterial).map = this.cloudMaps[light][i % 4];
      c.lookAt(cam.position);
    });
  }

  private faceCam(m: THREE.Object3D, cam: THREE.PerspectiveCamera) {
    m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const shot = SHOTS[id - 1];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.fov = c.fov; cam.updateProjectionMatrix();
    const look = new THREE.Vector3(...c.look);
    cam.lookAt(look);
    if (c.roll) cam.rotateZ(c.roll);
    cam.updateMatrixWorld();

    this.sky.position.copy(cam.position);
    const preset = LIGHTS[shot.light];
    this.applyLight(preset, shot.light, shot.sunAz ?? preset.az, shot.sunEl ?? preset.el, cam, scene);

    // Reset stage-specific toggles
    const { archMesh, archMat, archTex, kingMesh, kingMat, kingTex, smithMesh, smithMat, smithTex, splashFx, burstFx, qMarks } = this.cast;
    this.pedestal.visible = false;
    this.proofGroup.visible = false;
    this.jailGroup.visible = false;
    this.heroCrown.visible = false;
    this.lightbulb.visible = false;
    splashFx.visible = false;
    burstFx.visible = false;
    qMarks.forEach((q) => (q.visible = false));
    archMesh.visible = kingMesh.visible = smithMesh.visible = false;

    if (id === 1) {
      // Shot 1: King Hiero II holding sparkling crown, suspicious; nervous goldsmith on right
      kingMesh.visible = true; kingMat.map = kingTex.suspicious;
      kingMesh.position.set(-0.45, 0, 0.25); this.faceCam(kingMesh, cam);
      smithMesh.visible = true; smithMat.map = smithTex.nervous;
      smithMesh.position.set(1.15, Math.sin(f * 0.45) * 0.015, -0.35); this.faceCam(smithMesh, cam);
      this.heroCrown.visible = true;
      this.heroCrown.position.set(0.08, 1.32 + Math.sin(f * 0.1) * 0.03, 0.55);
      this.heroCrown.rotation.set(0.18, f * 0.04, 0);
    } else if (id === 2) {
      // Shot 2: Archimedes puzzling over crown on pedestal, King wagging stern finger
      this.pedestal.visible = true;
      this.heroCrown.visible = true;
      this.heroCrown.position.set(0.35, 1.24, 0.55);
      this.heroCrown.rotation.set(0, f * 0.035, 0);
      archMesh.visible = true; archMat.map = archTex.think;
      archMesh.position.set(-0.75, 0, 0.35); this.faceCam(archMesh, cam);
      kingMesh.visible = true; kingMat.map = kingTex.stern;
      kingMesh.position.set(1.25, 0, -0.35); this.faceCam(kingMesh, cam);
      // Floating comic '?' bubbles over Archimedes
      qMarks.forEach((q, i) => {
        q.visible = true;
        q.position.set(-0.92 + i * 0.42, 2.02 + Math.sin(f * 0.14 + i * 2) * 0.08, 0.45);
        q.lookAt(cam.position);
      });
    } else if (id === 3) {
      // Shot 3: Bathhouse! Archimedes sinks into tub -> water rises & overflows -> glowing HDR lightbulb!
      const sinkU = smooth((f - 295) / (SPLASH_F - 295));
      const hasIdea = f >= IDEA_F;
      archMesh.visible = true;
      archMat.map = hasIdea ? archTex.bath_idea : archTex.bath_sit;
      const archY = lerp(0.72, 0.16, sinkU) + (hasIdea ? 0.18 * smooth((f - IDEA_F) / 10) : 0);
      archMesh.position.set(BATH_X, archY, 0); this.faceCam(archMesh, cam);

      this.tubWater.position.y = lerp(0.88, 1.07, sinkU);
      const puddleU = smooth((f - SPLASH_F) / 22);
      this.tubPuddle.visible = f >= SPLASH_F;
      this.tubPuddle.scale.set(0.5 + puddleU * 0.65, 1, 0.5 + puddleU * 0.65);

      // Comic water splash at SPLASH_F..SPLASH_F+18
      if (f >= SPLASH_F && f < SPLASH_F + 20) {
        const u = (f - SPLASH_F) / 19;
        splashFx.visible = true;
        splashFx.position.set(BATH_X, 1.38 + Math.sin(u * Math.PI) * 0.35, 0.55);
        const sc = 0.6 + Math.sin(u * Math.PI) * 0.7;
        splashFx.scale.set(sc, sc, 1); splashFx.lookAt(cam.position);
        (splashFx.material as THREE.MeshBasicMaterial).opacity = 1 - u * 0.85;
      }

      // Glowing HDR lightbulb + comic burst at IDEA_F
      if (hasIdea) {
        const u = clamp01((f - IDEA_F) / 14);
        const pop = u < 0.6 ? smooth(u / 0.6) * 1.18 : 1.18 - 0.18 * smooth((u - 0.6) / 0.4);
        this.lightbulb.visible = true;
        this.lightbulb.position.set(BATH_X, 2.38 + Math.sin((f - IDEA_F) * 0.18) * 0.04, 0.1);
        this.lightbulb.scale.setScalar(Math.max(0.01, pop));
        this.faceCam(this.lightbulb, cam);
        this.bulbRays.forEach((r, i) => r.scale.set(1, 0.85 + 0.25 * Math.sin((f - IDEA_F) * 0.3 + i), 1));
        if (f < IDEA_F + 14) {
          burstFx.visible = true;
          burstFx.position.set(BATH_X, 2.52, -0.05);
          const bs = 0.5 + ((f - IDEA_F) / 13) * 0.9;
          burstFx.scale.set(bs, bs, 1); burstFx.lookAt(cam.position);
          (burstFx.material as THREE.MeshBasicMaterial).opacity = 1 - (f - IDEA_F) / 13;
        }
      }
    } else if (id === 4) {
      // Shot 4: Archimedes sprints down Greek street in towel shouting EUREKA!
      const rz = runnerZ(f);
      const stride = Math.floor(f / 4) % 2 === 0;
      archMesh.visible = true;
      archMat.map = stride ? archTex.run_a : archTex.run_b;
      archMesh.position.set(STREET_X, Math.abs(Math.sin(f * 0.55)) * 0.14, rz);
      this.faceCam(archMesh, cam);
      this.cast.crowd.forEach((m, i) => {
        m.position.y = Math.abs(Math.sin(f * 0.3 + i)) * 0.05;
        this.faceCam(m, cam);
      });
    } else if (id === 5) {
      // Shot 5: The Proof Table! Left basin = pure gold bar (small overflow); Right basin = fake crown (HUGE splash!)
      this.proofGroup.visible = true;
      const gU = smooth((f - (DUNK_GOLD_F - 24)) / 24);
      this.goldBar.position.set(-0.78, lerp(2.15, 1.38, gU), 1.25);
      this.basinWaterL.position.y = lerp(1.52, 1.58, gU);
      this.overflowL.visible = f >= DUNK_GOLD_F;
      this.overflowL.scale.setScalar(0.55 + 0.45 * smooth((f - DUNK_GOLD_F) / 16));

      const cU = smooth((f - (DUNK_CROWN_F - 24)) / 24);
      this.heroCrown.visible = true;
      this.heroCrown.position.set(0.78, lerp(2.25, 1.38, cU), 1.25);
      this.heroCrown.rotation.set(0, f * 0.04, 0);
      this.basinWaterR.position.y = lerp(1.52, 1.62, cU);
      this.overflowR.visible = f >= DUNK_CROWN_F;
      this.overflowR.scale.setScalar(0.45 + 0.95 * smooth((f - DUNK_CROWN_F) / 18));

      // Big comic splash over right basin when crown dunks!
      if (f >= DUNK_CROWN_F && f < DUNK_CROWN_F + 22) {
        const u = (f - DUNK_CROWN_F) / 21;
        splashFx.visible = true;
        splashFx.position.set(0.78, 1.85 + Math.sin(u * Math.PI) * 0.45, 1.45);
        const sc = 0.7 + Math.sin(u * Math.PI) * 0.85;
        splashFx.scale.set(sc, sc, 1); splashFx.lookAt(cam.position);
        (splashFx.material as THREE.MeshBasicMaterial).opacity = 1 - u * 0.85;
      }

      // Archimedes explaining, King amazed after crown dunk, Goldsmith panicking!
      archMesh.visible = true; archMat.map = archTex.explain;
      archMesh.position.set(-1.35, 0, -0.15); this.faceCam(archMesh, cam);
      kingMesh.visible = true; kingMat.map = f >= DUNK_CROWN_F ? kingTex.amazed : kingTex.suspicious;
      kingMesh.position.set(0.0, 0, -0.45); this.faceCam(kingMesh, cam);
      smithMesh.visible = true; smithMat.map = f >= DUNK_CROWN_F ? smithTex.panic : smithTex.nervous;
      const shake = f >= DUNK_CROWN_F ? Math.sin(f * 1.4) * 0.05 : 0;
      smithMesh.position.set(1.45 + shake, 0, -0.15); this.faceCam(smithMesh, cam);
    } else {
      // Shot 6: Golden-hour finale — proud Archimedes in front holding crown, goldsmith behind bars!
      this.jailGroup.visible = true;
      archMesh.visible = true; archMat.map = archTex.proud;
      archMesh.position.set(-0.55, 0, 0.65); this.faceCam(archMesh, cam);
      this.heroCrown.visible = true;
      this.heroCrown.position.set(-0.02, 1.32 + Math.sin(f * 0.1) * 0.03, 0.85);
      this.heroCrown.rotation.set(0.15, f * 0.04, 0);
      smithMesh.visible = true; smithMat.map = smithTex.jailed;
      smithMesh.position.set(1.35, 0, -1.55); this.faceCam(smithMesh, cam);
    }

    return look;
  }
}
