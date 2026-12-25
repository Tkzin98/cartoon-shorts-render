// Episode 1 World ("A Chave no Quintal") — Canonical Family House, Car, Skateboard,
// Mom's Flower Bed + 6 Dirt Mounds, City Corner with Shops & Clock Tower, and full 5-character animation.
import * as THREE from "three";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { lam, kitClone, Kit } from "../bridge/build";
import { grassHD, stoneHD, cloudHD, ctex, rep } from "../bridge/paint";
import { makeFamilyHouse } from "../../assets/house";
import { makeFamilyCar, makeSkateboard, makeBusStop } from "../../assets/vehicles";
import { makeMug } from "../../assets/petAndProps";
import { makeShopBuilding, makeClockTower, makeStreetLamp, makeParkBench } from "../../assets/city";
import {
  makeKeyWithRing,
  makeHorseshoeMagnet,
  makeDirtMound,
  makeFlowerBed,
  makeShovel,
  makeBottleCap,
  makeGroceryBags,
  makePicketFence,
} from "./props";
import { Ep01Cast } from "./cast";
import {
  SHOTS, MOUNDS, camAt, clamp01, smooth, lerp,
  DIG_START_F, KEY_BURY_F, SHOVEL_BAD_F, SISTER_STOP_F, CAP_IDEA_F,
  BRASS_NO_F, STEEL_SNAP_F, FIELD_ON_F, MOUND1_F, MOUND2_CAP_F,
  MOM_CORNER_F, BACK_YARD_F, KEY_PULL_F, KEY_JUMP_F, GOLDEN_F,
  DAD_OUT_F, DAD_SIP_F, PUNCHLINE_F, END_BARK_F,
} from "./story";

const discTex = () => ctex("ep1SunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("ep1SunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - clamp01((u - 0.8) / 0.2));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const solid = (key: string, hex: string) => lam(key, () => ({ color: hex }));

export class Ep01World {
  root = new THREE.Group();
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 320);
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private fill: THREE.DirectionalLight;
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;

  private cast: Ep01Cast;

  // Dynamic Episode 1 props
  private keyProp: THREE.Group;
  private dadCarKey: THREE.Group;
  private demoBrassKey: THREE.Group;
  private demoSteelRing: THREE.Mesh;
  private magnetRig: { group: THREE.Group; fieldRings: THREE.Mesh[] };
  private stringMesh: THREE.Mesh;
  private shovelProp: THREE.Group;
  private bottleCapProp: THREE.Group;
  private groceryBagsProp: THREE.Group;
  private dadMugProp: THREE.Group;

  constructor(kit: Kit) {
    const R = this.root;

    // ---- Sky Dome + Three-point Cartoon Lighting ----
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
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);

    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.near = 2; this.sun.shadow.camera.far = 140;
    this.sun.shadow.camera.left = -28; this.sun.shadow.camera.right = 28;
    this.sun.shadow.camera.top = 28; this.sun.shadow.camera.bottom = -28;
    this.sun.shadow.bias = -0.0005;
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({
      map: discTex(), color: new THREE.Color(2.2, 1.75, 1.25), fog: false, depthWrite: false,
    }));
    this.sunDisc.scale.set(90, 90, 1); this.sunDisc.layers.set(NOINK);
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTex(), color: new THREE.Color(1.8, 1.25, 0.72), transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, fog: false, depthWrite: false,
    }));
    this.sunHalo.scale.set(320, 320, 1); this.sunHalo.layers.set(NOINK);
    R.add(this.sunDisc, this.sunHalo);

    this.cloudMaps = {
      day: [cloudHD(0, LOOK.day.cloud), cloudHD(1, LOOK.day.cloud), cloudHD(2, LOOK.day.cloud)],
      golden: [cloudHD(0, LOOK.golden.cloud), cloudHD(1, LOOK.golden.cloud), cloudHD(2, LOOK.golden.cloud)],
    };
    const cloudSpots: [number, number, number, number, number][] = [
      [-110, 130, -480, 180, 90], [95, 115, -460, 170, 82], [260, 135, -360, 165, 80], [-240, 120, -340, 160, 78],
    ];
    for (let i = 0; i < cloudSpots.length; i++) {
      const [cx, cy, cz, cw, ch] = cloudSpots[i];
      const cm = new THREE.Mesh(
        new THREE.PlaneGeometry(cw, ch),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 3], transparent: true, depthWrite: false, fog: false })
      );
      cm.position.set(cx, cy, cz); cm.layers.set(NOINK);
      R.add(cm); this.clouds.push(cm);
    }

    // ---- Ground, Neighborhood Avenue, Sidewalks & Horizon Hills ----
    const grassM = lam("ep1Grass", () => ({ map: rep(grassHD(), 55, 55) }));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), grassM);
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.receiveShadow = true;
    R.add(ground);

    const hillM = solid("ep1Hill", "#63a34c");
    for (const [hx, hz, rx, ry, rz] of [
      [-50, -68, 46, 13, 28], [40, -72, 50, 15, 30], [0, -86, 72, 17, 34], [80, -20, 36, 12, 38],
    ] as const) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), hillM);
      h.scale.set(rx, ry, rz); h.position.set(hx, -3, hz); R.add(h);
    }

    // Front sidewalk along z = 4.6..7.6 + Main Avenue z = 7.6..15.6 + Cross Street at x = 22
    const walkM = lam("ep1Walk", () => ({ map: rep(stoneHD("ep1WalkTex", ["#e6dfd3", "#ddd6c9", "#eee8dc", "#d4cdc0"], "#b8b0a3"), 20, 2) }));
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(110, 0.14, 3.0), walkM);
    sidewalk.position.set(10, 0.05, 6.1); sidewalk.receiveShadow = true;
    R.add(sidewalk);

    // Driveway stone pad under the Family Car (left of house)
    const drive = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 9.6), walkM);
    drive.position.set(-6.9, 0.03, 0.2); drive.receiveShadow = true;
    R.add(drive);

    const roadM = solid("ep1Road", "#4c5363");
    const ave = new THREE.Mesh(new THREE.PlaneGeometry(130, 8.2), roadM);
    ave.rotation.x = -Math.PI / 2; ave.position.set(10, 0.015, 11.7); ave.receiveShadow = true;
    R.add(ave);
    const stripeY = solid("ep1StrY", "#f0c648");
    for (let x = -40; x <= 60; x += 4.5) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 0.2), stripeY);
      d.position.set(x, 0.025, 11.7); R.add(d);
    }

    // ---- THE CANONICAL FAMILY HOUSE, CAR & SKATEBOARD ----
    const house = makeFamilyHouse();
    house.position.set(0, 0, -5.5); // Porch sits cleanly at z = -1.0, step at z = +0.35!
    R.add(house);

    const car = makeFamilyCar("#2e8fa8");
    car.position.set(-6.9, 0.06, -1.8);
    car.rotation.y = 0.08;
    R.add(car);

    const skate = makeSkateboard();
    skate.position.set(-2.95, 0.06, 0.15);
    skate.rotation.y = 0.55;
    R.add(skate);

    // ---- MOM'S PRECIOUS FLOWER BED & 6 DIRT MOUNDS ----
    const flowerBed = makeFlowerBed(7.2, 2.35);
    flowerBed.position.set(0, 0, 2.15);
    R.add(flowerBed);

    MOUNDS.forEach(([mx, my, mz], i) => {
      const mound = makeDirtMound(i + 1, i === 2 ? 1.12 : 0.94);
      mound.position.set(mx, my, mz);
      R.add(mound);
    });

    // White picket fence framing left & right of the yard (wide open center so cameras never clip!)
    const fL = makePicketFence(4.2); fL.position.set(-6.1, 0, 4.55);
    const fR = makePicketFence(4.6); fR.position.set(6.3, 0, 4.55);
    R.add(fL, fR);

    // ---- NEIGHBORHOOD & SUNNY CITY CORNER (for Shot 5: Mom turning the corner!) ----
    const neighL = makeShopBuilding(7.6, 6.2, 6.2, "#e8dec8", "#587562", "#356396", "ep1NeighL");
    neighL.position.set(-15.5, 0, -5.2); R.add(neighL);

    // Sunny Bakery & Bookshop on the East Corner where Mom arrives!
    const bakery = makeShopBuilding(7.4, 6.4, 6.2, "#f5e3c6", "#c4583c", "#e03530", "ep1Bakery");
    bakery.position.set(15.2, 0, -0.5); R.add(bakery);

    const bookshop = makeShopBuilding(7.4, 7.6, 6.2, "#dce7f0", "#4d6782", "#2e8fa8", "ep1Book");
    bookshop.position.set(23.6, 0, -0.5); R.add(bookshop);

    const tower = makeClockTower();
    tower.position.set(25.5, 0, -14.5); tower.rotation.y = -0.35;
    R.add(tower);

    const busStop = makeBusStop();
    busStop.position.set(20.5, 0.12, 4.2);
    R.add(busStop);

    const bench = makeParkBench();
    bench.position.set(11.4, 0.12, 4.1);
    R.add(bench);

    for (const lx of [-8.8, 9.5, 19.2]) {
      const lamp = makeStreetLamp();
      lamp.position.set(lx, 0.12, 4.8);
      R.add(lamp);
    }

    // Kenney CC0 Cartoon Trees & Bushes softening the neighborhood
    const foliage: [string, number, number, number][] = [
      ["tree_oak", -10.5, -1.8, 6.0],
      ["tree_detailed", 8.8, -4.5, 6.4],
      ["tree_oak", -11.5, -11.0, 6.8],
      ["tree_detailed", 11.2, -12.0, 7.0],
      ["tree_oak", 19.5, -11.0, 6.5],
      ["plant_bushLarge", -5.1, -1.3, 1.15],
      ["plant_bushDetailed", 4.9, -1.2, 1.10],
      ["plant_bushLarge", 9.6, 1.2, 1.25],
      ["plant_bushDetailed", -9.2, 2.2, 1.15],
    ];
    for (const [name, tx, tz, h] of foliage) {
      const m = kitClone(kit, name, h);
      if (m) { m.position.set(tx, 0, tz); R.add(m); }
    }

    // ---- CAST & EXCLUSIVE ANIMATED PROPS ----
    this.cast = new Ep01Cast();
    R.add(this.cast.root);

    this.keyProp = makeKeyWithRing(0.62, true);
    this.dadCarKey = makeKeyWithRing(0.65, true);
    this.demoBrassKey = makeKeyWithRing(0.86, false); // Pure brass key WITHOUT ring!
    // Floating bright silver steel ring close-up for the physics explanation
    this.demoSteelRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.044, 12, 26),
      new THREE.MeshPhongMaterial({ color: "#e4ecf5", specular: "#ffffff", shininess: 120 })
    );
    this.demoSteelRing.castShadow = true;

    this.magnetRig = makeHorseshoeMagnet(0.80);
    // Crisp dark-tan string connecting Hero's hand to the magnet loop
    this.stringMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 1.0, 6),
      solid("ep1String", "#d4b483")
    );
    this.stringMesh.visible = false;

    this.shovelProp = makeShovel(1.0);
    this.bottleCapProp = makeBottleCap(1.25);
    this.groceryBagsProp = makeGroceryBags(1.1);
    this.dadMugProp = makeMug("#d96638");
    this.dadMugProp.scale.setScalar(0.55);

    R.add(
      this.keyProp,
      this.dadCarKey,
      this.demoBrassKey,
      this.demoSteelRing,
      this.magnetRig.group,
      this.stringMesh,
      this.shovelProp,
      this.bottleCapProp,
      this.groceryBagsProp,
      this.dadMugProp
    );
  }

  /** Connects a 3D string cylinder cleanly between point A and point B */
  private setString(a: THREE.Vector3, b: THREE.Vector3) {
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len < 0.02) { this.stringMesh.visible = false; return; }
    this.stringMesh.visible = true;
    this.stringMesh.position.copy(a).add(b).multiplyScalar(0.5);
    this.stringMesh.scale.set(1, len, 1);
    this.stringMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  }

  private applyLight(mode: "day" | "golden", sunAz: number, sunEl: number, camPos: THREE.Vector3, camTarget: THREE.Vector3) {
    const preset = LIGHTS[mode];
    const lk = LOOK[mode];

    // Sky stops (pre-inverted for PBR Neutral tone map via untone)
    lk.sky.c.forEach((h, i) => untone(h, this.skyMat.uniforms["c" + i].value));
    const er = lk.sky.e.map((d) => THREE.MathUtils.degToRad(d));
    this.skyMat.uniforms.e.value.set(er[1], er[2], er[3], er[4]);

    untone(preset.fog, this.fog.color);
    this.fog.near = preset.fogNear;
    this.fog.far = preset.fogFar;

    // Camera-relative sun azimuth so silhouettes and golden rim lights pop in every shot!
    const azBase = Math.atan2(camTarget.x - camPos.x, camTarget.z - camPos.z);
    const az = azBase + THREE.MathUtils.degToRad(sunAz);
    const el = THREE.MathUtils.degToRad(sunEl);
    const dist = 55;
    const sx = Math.sin(az) * Math.cos(el);
    const sy = Math.sin(el);
    const sz = Math.cos(az) * Math.cos(el);

    this.sun.position.set(camTarget.x + sx * dist, camTarget.y + sy * dist, camTarget.z + sz * dist);
    this.sun.target.position.copy(camTarget);
    this.sun.target.updateMatrixWorld();
    this.sun.color.set(preset.sunCol);
    this.sun.intensity = preset.sunI;
    this.sun.shadow.bias = preset.bias;
    this.sun.shadow.normalBias = preset.normalBias;

    this.hemi.color.set(preset.sky);
    this.hemi.groundColor.set(preset.ground);
    this.hemi.intensity = preset.hemiI;
    this.fill.position.set(camTarget.x - sx * 30, camTarget.y + 18, camTarget.z - sz * 30);
    this.fill.target.position.copy(camTarget);
    this.fill.color.set("#9fb8ff");
    this.fill.intensity = 0.25;

    // Two-tone shader & character card lighting uniforms
    TONE.uLitCol.value.set(...preset.lit);
    TONE.uShadeCol.value.set(...preset.shade);
    TONE.uShadeLift.value.set(...preset.lift);
    TONE.uLambert.value = preset.lambert;
    TONE.uSideK.value = preset.sideK;
    TONE.uTerm.value = preset.term;
    TONE.uBounce.value.set(...lk.bounce);
    TONE.uSat.value = lk.sat;

    CHAR.uCharTint.value.set(...preset.charTint);
    CHAR.uCharShade.value = preset.charShade;
    CHAR.uGrad.value = preset.charGrad;
    CHAR.uBodyGrad.value = preset.bodyGrad;
    CHAR.uSideTint.value.set(...preset.sideTint);

    // Sun disc + golden halo (visible during Golden Hour finale!)
    const isGold = mode === "golden";
    this.sunDisc.visible = isGold;
    this.sunHalo.visible = isGold;
    if (isGold) {
      const sd = 420;
      this.sunDisc.position.set(camPos.x + sx * sd, camPos.y + sy * sd + 18, camPos.z + sz * sd);
      this.sunHalo.position.copy(this.sunDisc.position);
    }

    this.clouds.forEach((c, i) => {
      const mat = c.material as THREE.MeshBasicMaterial;
      mat.map = this.cloudMaps[mode][i % 3];
      mat.needsUpdate = true;
    });
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const shot = SHOTS[id - 1];
    const c = camAt(id, f);
    cam.position.set(...c.pos);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
    const target = new THREE.Vector3(...c.look);
    cam.lookAt(target);
    if (c.roll !== 0) cam.rotateZ(c.roll);
    cam.updateMatrixWorld();

    this.applyLight(shot.light, shot.sunAz, shot.sunEl, cam.position, target);
    scene.fog = this.fog;
    scene.background = null;

    // Reset dynamic props & FX visibility every frame before posing the active shot
    this.keyProp.visible = false;
    this.dadCarKey.visible = false;
    this.demoBrassKey.visible = false;
    this.demoSteelRing.visible = false;
    this.magnetRig.group.visible = false;
    this.magnetRig.fieldRings.forEach((r) => (r.visible = false));
    this.stringMesh.visible = false;
    this.shovelProp.visible = false;
    this.bottleCapProp.visible = false;
    this.groceryBagsProp.visible = false;
    this.dadMugProp.visible = false;
    this.cast.fxBadX.visible = false;
    this.cast.fxAlert.visible = false;
    this.cast.fxSpark.visible = false;
    this.cast.fxDust.visible = false;

    const cp = cam.position;
    const faceCam = (mesh: THREE.Object3D) => {
      mesh.rotation.set(0, Math.atan2(cp.x - mesh.position.x, cp.z - mesh.position.z), 0);
    };

    // Default offscreen/hidden for Mom & Dad until their beats
    this.cast.mom.pose("warm", 18, 0, 5.8, cp, { visible: false });
    this.cast.dad.pose("idle_warm", -0.4, 0.68, -1.0, cp, { visible: false });
    this.cast.sister.pose("curious", 2.0, 0, 3.1, cp, { visible: false });

    // ==================== SHOT 1: THE HOOK (f = 0..210) ====================
    if (id === 1) {
      const digPhase = f >= DIG_START_F;
      const heroBob = digPhase ? Math.abs(Math.sin(f * 0.45)) * 0.04 : Math.sin(f * 0.12) * 0.015;
      this.cast.hero.pose(digPhase ? "shock" : "think", -0.82, 0.02, 3.25, cp, { bobY: heroBob, leanZ: digPhase ? -0.05 : 0 });

      // Caramel Dog enthusiastically digging Mound #3 (0.58, 0.14, 2.75)!
      const dogX = f < DIG_START_F ? lerp(1.9, 0.92, smooth(f / DIG_START_F)) : 0.88;
      const dogPose = f < DIG_START_F
        ? (Math.floor(f / 6) % 2 === 0 ? "walk_a" : "walk_b")
        : (Math.floor(f / 5) % 2 === 0 ? "bark" : "happy");
      const dogBob = digPhase ? Math.abs(Math.sin(f * 0.85)) * 0.12 : Math.abs(Math.sin(f * 0.4)) * 0.05;
      this.cast.dog.pose(dogPose, dogX, 0.08, 3.10, cp, { bobY: dogBob, leanZ: digPhase ? 0.08 : 0 });

      // Dust puff flying up from Mound #3 as Dog buries the key!
      if (f >= DIG_START_F + 6 && f < 200) {
        const dp = ((f - DIG_START_F) % 18) / 18;
        this.cast.fxDust.visible = true;
        this.cast.fxDust.position.set(0.58 + Math.sin(f * 0.4) * 0.14, 0.48 + dp * 0.52, 2.95);
        const ds = 0.58 + dp * 0.52;
        this.cast.fxDust.scale.set(ds, ds, 1);
        faceCam(this.cast.fxDust);
      }

      // Gleaming Brass Key + Steel Ring arcing into Mound #3 and disappearing!
      if (f >= KEY_BURY_F - 20 && f <= KEY_BURY_F + 38) {
        const u = clamp01((f - (KEY_BURY_F - 20)) / 52);
        this.keyProp.visible = true;
        const arcY = lerp(1.05, 0.18, u) + Math.sin(u * Math.PI) * 0.48;
        this.keyProp.position.set(lerp(0.82, 0.58, u), arcY, 2.92);
        this.keyProp.rotation.set(0, f * 0.16, u * 1.4);
      }
    }

    // ==================== SHOT 2: OBVIOUS SHOVEL PLAN FAILS (f = 211..501) ====================
    else if (id === 2) {
      const bad = f >= SHOVEL_BAD_F;
      const sisIn = f >= SISTER_STOP_F - 12;

      this.cast.hero.pose(bad ? "wince" : "shovel_grin", -0.72, 0.02, 3.55, cp, {
        bobY: bad ? 0 : Math.sin(f * 0.25) * 0.03,
        leanZ: bad ? -0.07 : 0.04,
      });

      // Garden shovel raised heroically, then drops on "Péssima escolha!"
      this.shovelProp.visible = true;
      const dropT = smooth((f - SHOVEL_BAD_F) / 18);
      this.shovelProp.position.set(-0.08, lerp(0.55, 0.14, dropT), 3.62);
      this.shovelProp.rotation.set(0.15, 0.35, lerp(-0.32, -1.28, dropT));

      // Big Red Cartoon X centered cleanly on the shovel (never covering Hero's face!)
      if (f >= SHOVEL_BAD_F && f < SHOVEL_BAD_F + 38) {
        const pop = Math.min(1.10, 0.4 + (f - SHOVEL_BAD_F) * 0.14);
        this.cast.fxBadX.visible = true;
        this.cast.fxBadX.position.set(0.14, 1.15, 3.78);
        this.cast.fxBadX.scale.setScalar(pop > 1 ? 1.0 + Math.sin(f * 0.6) * 0.05 : pop);
        faceCam(this.cast.fxBadX);
      }

      // Sister pops in from the right pointing sternly at Mom's flowers!
      if (sisIn) {
        const st = smooth((f - (SISTER_STOP_F - 12)) / 18);
        const sx = lerp(1.9, 0.62, st);
        const sp = f < SISTER_STOP_F + 48 ? "stern" : "explain";
        this.cast.sister.pose(sp, sx, 0.02, 3.55, cp, { bobY: st < 1 ? Math.abs(Math.sin(f * 0.7)) * 0.08 : 0 });
      }

      // Caramel Dog sitting innocently right beside the flower bed!
      this.cast.dog.pose("sit", 1.12, 0.04, 3.75, cp);
    }

    // ==================== SHOT 3: CAP IDEA + PHYSICS DEMO (f = 502..819) ====================
    else if (id === 3) {
      const hasIdea = f >= CAP_IDEA_F;
      const explaining = f >= 605;
      this.cast.hero.pose(explaining ? "explain" : hasIdea ? "idea" : "think", -0.68, 0.02, 3.52, cp, {
        bobY: hasIdea && f < CAP_IDEA_F + 16 ? Math.sin(((f - CAP_IDEA_F) / 16) * Math.PI) * 0.12 : 0,
      });
      this.cast.sister.pose(explaining ? "impressed" : "curious", 0.66, 0.02, 3.52, cp);
      this.cast.dog.pose("happy", 1.18, 0.04, 3.72, cp);

      // Bright idea spark next to Hero's red lightning cap!
      if (f >= CAP_IDEA_F && f < CAP_IDEA_F + 30) {
        const sc = 0.65 + Math.sin(((f - CAP_IDEA_F) / 30) * Math.PI) * 0.45;
        this.cast.fxSpark.visible = true;
        this.cast.fxSpark.position.set(-0.36, 2.02, 3.68);
        this.cast.fxSpark.scale.setScalar(sc);
        faceCam(this.cast.fxSpark);
      }

      // Floating 3D Science Demo cleanly ABOVE Hero & Sister's heads!
      if (explaining) {
        const intro = smooth((f - 605) / 16);
        const magY = lerp(3.25, 2.74, intro);
        this.magnetRig.group.visible = true;
        this.magnetRig.group.scale.setScalar(0.92);
        this.magnetRig.group.position.set(0.02, magY, 3.62);
        this.magnetRig.group.rotation.set(0.08, Math.sin(f * 0.06) * 0.24, 0);

        // Pure Brass Key (no ring!) hangs left and refuses to stick ("não gruda no ímã")
        this.demoBrassKey.visible = true;
        const shake = f >= BRASS_NO_F && f < STEEL_SNAP_F ? Math.sin(f * 0.9) * 0.18 : 0;
        this.demoBrassKey.position.set(-0.46, 2.02, 3.68);
        this.demoBrassKey.rotation.set(0, f * 0.05, shake);

        // Shiny Steel Split Ring SNAPS right onto the magnet's silver pole ("é de aço puro!")
        const snapT = smooth((f - STEEL_SNAP_F) / 10);
        this.demoSteelRing.visible = f >= STEEL_SNAP_F - 28;
        this.demoSteelRing.position.set(
          lerp(0.44, 0.22, snapT),
          lerp(2.02, magY - 0.34, snapT),
          3.66
        );
        this.demoSteelRing.rotation.set(0.2, f * 0.08, 0);

        // Starburst spark right on steel ring snap!
        if (f >= STEEL_SNAP_F + 4 && f < STEEL_SNAP_F + 26) {
          this.cast.fxSpark.visible = true;
          this.cast.fxSpark.position.set(0.24, magY - 0.30, 3.82);
          this.cast.fxSpark.scale.setScalar(0.75);
          faceCam(this.cast.fxSpark);
        }

        // Pulsing blue magnetic field rings flowing downward ("campo magnético atravessa a terra")
        if (f >= FIELD_ON_F) {
          this.magnetRig.fieldRings.forEach((ring, idx) => {
            ring.visible = true;
            const phase = ((f - FIELD_ON_F) * 0.075 + idx * 0.33) % 1;
            ring.position.y = -0.22 - phase * 0.72;
            const sc = 0.68 + phase * 0.85;
            ring.scale.set(sc, sc, 1);
            (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.85;
          });
        }
      }
    }

    // ==================== SHOT 4: SWEEPING MOUNDS #1 & #2 (f = 820..1099) ====================
    else if (id === 4) {
      // Hero moves smoothly outside the flower bed border, dangling magnet over Mounds #1 & #2!
      const moveT = smooth((f - 820) / 55);
      const sweep12 = smooth((f - 1018) / 26);
      const heroX = lerp(lerp(-2.4, -1.95, moveT), -1.02, sweep12);
      const heroZ = 3.55;
      const gotCap = f >= MOUND2_CAP_F + 10;

      this.cast.hero.pose(gotCap ? "wince" : f < 868 ? (Math.floor(f / 6) % 2 === 0 ? "run_a" : "run_b") : "focus", heroX, 0.02, heroZ, cp, {
        bobY: f < 868 ? Math.abs(Math.sin(f * 0.6)) * 0.06 : 0,
      });
      this.cast.sister.pose(gotCap ? "stern" : "curious", heroX + 1.48, 0.02, 3.55, cp);
      this.cast.dog.pose("happy", heroX + 2.02, 0.04, 3.72, cp, { bobY: Math.abs(Math.sin(f * 0.2)) * 0.03 });

      // Dangling Horseshoe Magnet sweeping cleanly above Mound #1 then Mound #2!
      const magX = lerp(MOUNDS[0][0], MOUNDS[1][0], sweep12) + Math.sin(f * 0.16) * 0.14;
      const magZ = lerp(MOUNDS[0][2], MOUNDS[1][2], sweep12);
      const magY = gotCap ? lerp(0.75, 1.12, smooth((f - (MOUND2_CAP_F + 10)) / 18)) : 0.75 + Math.sin(f * 0.22) * 0.05;

      this.magnetRig.group.visible = true;
      this.magnetRig.group.scale.setScalar(0.84);
      this.magnetRig.group.position.set(magX, magY, magZ);
      this.magnetRig.group.rotation.set(0, 0.3, Math.sin(f * 0.16) * 0.15);

      // String from Hero's hand to the magnet top loop
      this.setString(new THREE.Vector3(heroX + 0.32, 1.25, heroZ - 0.1), new THREE.Vector3(magX, magY + 0.38, magZ));

      // Magnetic field rings pulsing while scanning
      if (f >= 920) {
        this.magnetRig.fieldRings.forEach((ring, idx) => {
          ring.visible = true;
          const phase = ((f - 920) * 0.08 + idx * 0.33) % 1;
          ring.position.y = -0.22 - phase * 0.45;
          const sc = 0.6 + phase * 0.72;
          ring.scale.set(sc, sc, 1);
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.75;
        });
      }

      // Rusty bottle cap leaps out of Mound #2 onto the magnet on "Segundo: só uma tampinha velha!"
      if (f >= MOUND2_CAP_F) {
        const ct = smooth((f - MOUND2_CAP_F) / 10);
        this.bottleCapProp.visible = true;
        this.bottleCapProp.position.set(
          lerp(MOUNDS[1][0], magX, ct),
          lerp(0.28, magY - 0.26, ct),
          lerp(MOUNDS[1][2], magZ, ct)
        );
        this.bottleCapProp.rotation.set(0.3, f * 0.2, 0.2);

        if (f < MOUND2_CAP_F + 16) {
          this.cast.fxSpark.visible = true;
          this.cast.fxSpark.position.set(magX, magY - 0.20, magZ + 0.25);
          this.cast.fxSpark.scale.setScalar(0.72);
          faceCam(this.cast.fxSpark);
        }
      }
    }

    // ==================== SHOT 5: MOM TURNS THE CITY CORNER! (f = 1100..1207) ====================
    else if (id === 5) {
      const u = clamp01((f - MOM_CORNER_F) / (BACK_YARD_F - MOM_CORNER_F));
      const momX = lerp(15.4, 12.1, u);
      const momZ = 5.85;
      const walkPose = Math.floor(f / 6) % 2 === 0 ? "walk_a" : "walk_b";
      this.cast.mom.pose(walkPose, momX, 0.12, momZ, cp, {
        flipX: true,
        bobY: Math.abs(Math.sin(f * 0.52)) * 0.06,
      });

      // Grocery bags carried right beside Mom!
      this.groceryBagsProp.visible = true;
      this.groceryBagsProp.position.set(momX - 0.55, 0.62 + Math.abs(Math.sin(f * 0.52)) * 0.05, momZ + 0.18);
      this.groceryBagsProp.rotation.y = -0.35;

      // Hide yard cast during corner cut so nothing photobombs
      this.cast.hero.pose("panic", 0, 0, 3, cp, { visible: false });
      this.cast.dog.pose("sit", 0, 0, 3, cp, { visible: false });
    }

    // ==================== SHOT 6: LAST MOUND CLIMAX! (f = 1208..1338) ====================
    else if (id === 6) {
      const pulled = f >= KEY_PULL_F;
      const caught = f >= KEY_JUMP_F + 26;
      const heroX = -0.35, heroZ = 3.55;

      this.cast.hero.pose(caught ? "celebrate" : pulled ? "idea" : "panic", heroX, 0.02, heroZ, cp, {
        bobY: caught ? Math.abs(Math.sin(f * 0.55)) * 0.10 : 0,
      });
      this.cast.sister.pose(caught ? "laugh" : "alert", 1.02, 0.02, 3.55, cp, {
        bobY: caught ? Math.abs(Math.sin(f * 0.6)) * 0.09 : 0,
      });
      this.cast.dog.pose(caught ? "bark" : "happy", -0.98, 0.04, 3.72, cp, { bobY: caught ? 0.08 : 0 });

      // Suspense "!!" alert over Hero before the snap
      if (f < KEY_PULL_F) {
        this.cast.fxAlert.visible = true;
        this.cast.fxAlert.position.set(heroX, 2.15, heroZ + 0.12);
        this.cast.fxAlert.scale.setScalar(0.82 + Math.sin(f * 0.7) * 0.08);
        faceCam(this.cast.fxAlert);
      }

      // Magnet swoops low over Mound #3 (0.58, 0.14, 2.48) and SNAPS!
      const dip = smooth((f - BACK_YARD_F) / 36);
      const yank = pulled ? smooth((f - KEY_PULL_F) / 14) : 0;
      const magX = MOUNDS[2][0];
      const magZ = MOUNDS[2][2];
      const magY = lerp(1.18, 0.58, dip) - (pulled && f < KEY_JUMP_F ? 0.10 : 0) + yank * 0.42;

      if (!caught) {
        this.magnetRig.group.visible = true;
        this.magnetRig.group.scale.setScalar(0.86);
        this.magnetRig.group.position.set(magX, magY, magZ);
        this.magnetRig.group.rotation.set(0, 0.2, 0);
        this.setString(new THREE.Vector3(heroX + 0.34, 1.32, heroZ - 0.1), new THREE.Vector3(magX, magY + 0.38, magZ));

        // Rapid intense blue magnetic rings!
        this.magnetRig.fieldRings.forEach((ring, idx) => {
          ring.visible = true;
          const phase = ((f - BACK_YARD_F) * 0.12 + idx * 0.33) % 1;
          ring.position.y = -0.20 - phase * 0.45;
          const sc = 0.65 + phase * 0.85;
          ring.scale.set(sc, sc, 1);
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.9;
        });
      }

      // BIG Starburst on snap!
      if (f >= KEY_PULL_F && f < KEY_PULL_F + 22) {
        this.cast.fxSpark.visible = true;
        this.cast.fxSpark.position.set(magX, 0.55, magZ + 0.35);
        this.cast.fxSpark.scale.setScalar(0.95);
        faceCam(this.cast.fxSpark);
      }

      // Key leaps out of Mound #3 in a gleaming arc straight into Hero's raised hand!
      if (f >= KEY_PULL_F + 6) {
        this.keyProp.visible = true;
        const jt = smooth((f - KEY_JUMP_F) / 26);
        const kx = lerp(magX, heroX + 0.34, jt);
        const kz = lerp(magZ, heroZ + 0.22, jt);
        const ky = lerp(0.32, 1.48, jt) + Math.sin(jt * Math.PI) * 0.62;
        this.keyProp.position.set(kx, ky, kz);
        this.keyProp.rotation.set(0, f * 0.22, (1 - jt) * 0.6);
      }
    }

    // ==================== SHOT 7: GOLDEN HOUR FINALE & DAD'S TWIST! (f = 1339..1709) ====================
    else {
      const punch = f >= PUNCHLINE_F;
      const dadOut = f >= DAD_OUT_F - 14;
      const dadSip = f >= DAD_SIP_F && f < DAD_SIP_F + 32;
      const dadShowKey = f >= 1612;

      // Mom arrives at the front gate smiling warmly at the spotless flower bed!
      const momWalk = smooth((f - GOLDEN_F) / 24);
      const momX = lerp(2.3, 1.08, momWalk);
      this.cast.mom.pose(momWalk < 0.9 ? (Math.floor(f / 6) % 2 === 0 ? "walk_a" : "walk_b") : punch ? "grin" : "warm", momX, 0.02, 3.60, cp, {
        flipX: true,
        bobY: momWalk < 0.9 ? Math.abs(Math.sin(f * 0.5)) * 0.05 : 0,
      });
      // Grocery bags resting cleanly beside Mom
      this.groceryBagsProp.visible = true;
      this.groceryBagsProp.position.set(momX + 0.45, 0.04, 3.78);
      this.groceryBagsProp.rotation.y = 0.25;

      // Hero innocent smile -> FREEZES IN SHOCK on Dad's deadpan twist!
      this.cast.hero.pose(punch ? "freeze" : "innocent", -1.04, 0.02, 3.55, cp, {
        leanZ: punch ? -0.06 : 0,
      });
      // Hero holds the rescued gate key slightly to his side (never blocking his shocked face!)
      this.keyProp.visible = true;
      this.keyProp.position.set(-0.56, punch ? 0.98 : 1.24, 3.68);
      this.keyProp.rotation.set(0, f * 0.04, 0.15);

      // Sister smiles -> bursts out LAUGHING on Dad's punchline!
      this.cast.sister.pose(punch ? "laugh" : "grin", 0.36, 0.02, 3.55, cp, {
        bobY: punch ? Math.abs(Math.sin(f * 0.55)) * 0.09 : 0,
      });

      // Caramel Dog right up front on the grass/walkway -> joyful closing bark!
      const endBark = f >= END_BARK_F;
      this.cast.dog.pose(endBark ? "bark" : "happy", -0.25, 0.04, 3.92, cp, {
        bobY: endBark ? Math.abs(Math.sin(f * 0.85)) * 0.12 : Math.abs(Math.sin(f * 0.2)) * 0.03,
      });

      // DAD steps smoothly onto the elevated Front Porch (y = 0.68, z = -0.85) with Coffee Mug & Real Car Key!
      if (dadOut) {
        const dt = smooth((f - (DAD_OUT_F - 14)) / 24);
        const dadX = lerp(0.55, -0.15, dt);
        const dadY = 0.68;
        const dadZ = -0.85;
        const dPose = dadSip ? "sip_grin" : f >= 1495 ? "explain_smug" : "idle_warm";
        this.cast.dad.pose(dPose, dadX, dadY, dadZ, cp, { scale: 1.12 });

        // Coffee mug in Dad's left hand (lifts up when he takes a calm sip!)
        const sipLift = dadSip ? Math.sin(((f - DAD_SIP_F) / 32) * Math.PI) * 0.34 : 0;
        this.dadMugProp.visible = true;
        this.dadMugProp.position.set(dadX - 0.38, dadY + 1.08 + sipLift, dadZ + 0.28);
        this.dadMugProp.rotation.set(0, 0.4, sipLift * 0.7);

        // Dad dangles the REAL CAR KEY on "A do carro tava comigo."!
        if (dadShowKey) {
          this.dadCarKey.visible = true;
          this.dadCarKey.position.set(dadX + 0.48, dadY + 1.32, dadZ + 0.36);
          this.dadCarKey.rotation.set(0, f * 0.12, Math.sin(f * 0.45) * 0.28);
          if (f < 1645) {
            this.cast.fxSpark.visible = true;
            this.cast.fxSpark.position.set(dadX + 0.50, dadY + 1.46, dadZ + 0.52);
            this.cast.fxSpark.scale.setScalar(0.75);
            faceCam(this.cast.fxSpark);
          }
        }
      }
    }

    return target;
  }
}
