// Original 3D Woolsthorpe orchard world for "Newton's Apple":
// Painted meadow, cobbled garden path, stone wall, 17th-century cottage, Kenney CC0 trees/props,
// hero apple tree with hanging glossy red apples, animated hero apple, tumbling book, and HDR glowing lightbulb!
import * as THREE from "three";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, twoTone, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { lam, kitClone, Kit } from "../bridge/build";
import { grassHD, cobbleHD, stoneHD, facadeHD, roofHD, cloudHD, beamHD, ctex, rep } from "../bridge/paint";
import { NewtonCast, NewtonPose } from "./cast";
import { SHOTS, BONK_F, SNAP_F, EUREKA_F, APPLE_BRANCH, NEWTON_POS, NEWTON_HEAD_Y, camAt, appleState, clamp01, smooth, V3 } from "./story";

const discTex = () => ctex("newtonSunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

const haloTex = () => ctex("newtonSunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - clamp01((u - 0.8) / 0.2));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
    im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const contactTex = () => ctex("newtonContact", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 10, 64, 64, 60);
  gr.addColorStop(0, "rgba(28,22,42,0.48)");
  gr.addColorStop(1, "rgba(28,22,42,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

export class NewtonWorld {
  root = new THREE.Group();
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private fill: THREE.DirectionalLight;
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private cast: NewtonCast;
  private heroApple = new THREE.Group();
  private flyingBook = new THREE.Group();
  private lightbulb = new THREE.Group();
  private bulbRays: THREE.Mesh[] = [];

  constructor(kit: Kit) {
    const R = this.root;

    // ---- Sky dome + Sun + Lights (exact cartoon-3d-short look) ----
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
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 36, 20), this.skyMat);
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
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -22; this.sun.shadow.camera.right = 22;
    this.sun.shadow.camera.top = 22; this.sun.shadow.camera.bottom = -22;
    this.sun.shadow.camera.near = 2; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.0005;
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // Clouds
    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25, d = 520 + (i % 3) * 50;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false })
      );
      const w = 135 + (i % 3) * 35;
      m.position.set(Math.cos(a) * d, 115 + (i % 4) * 32, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- Ground, Meadow Hills & Cobbled Path ----
    const grassMat = lam("nGrass", () => ({ map: rep(grassHD(), 60, 60) }));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), grassMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    R.add(ground);

    // Gentle distant hills around the orchard
    const hillMat = lam("nHill", () => ({ color: "#68a350" }));
    for (const [hx, hz, rx, ry, rz] of [
      [-35, -45, 38, 11, 26], [30, -52, 42, 13, 28], [0, -70, 65, 16, 32],
      [-55, -18, 28, 9, 24], [55, -22, 30, 10, 26],
    ] as const) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), hillMat);
      h.scale.set(rx, ry, rz);
      h.position.set(hx, -2.5, hz);
      h.receiveShadow = true;
      R.add(h);
    }

    // Cobbled garden path leading to the cottage
    const cobbleMat = lam("nCobble", () => ({ map: rep(cobbleHD(), 2, 8) }));
    const pathMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 18), cobbleMat);
    pathMesh.rotation.x = -Math.PI / 2;
    pathMesh.position.set(3.8, 0.015, -3.5);
    pathMesh.rotation.z = -0.18;
    pathMesh.receiveShadow = true;
    R.add(pathMesh);

    // Low English stone garden wall behind the orchard
    const wallMat = lam("nWall", () => ({ map: rep(stoneHD("nWallTex"), 8, 1) }));
    const copeMat = lam("nCope", () => ({ map: rep(stoneHD("nCopeTex", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293"), 8, 1) }));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(36, 1.35, 0.65), wallMat);
    wall.position.set(-4, 0.675, -8.5);
    wall.castShadow = true; wall.receiveShadow = true;
    const cope = new THREE.Mesh(new THREE.BoxGeometry(36.3, 0.2, 0.82), copeMat);
    cope.position.set(-4, 1.42, -8.5);
    cope.castShadow = true; cope.receiveShadow = true;
    R.add(wall, cope);

    // ---- 17th-Century Woolsthorpe Cottage (background right-rear) ----
    const cottage = new THREE.Group();
    const wallTex = facadeHD("cottageWall", 9.5, 6.2, { wall: "#e3d3ba", shutter: "#4a6c5a", door: true, timber: true });
    const cWallMat = lam("cWall", () => ({ map: wallTex }));
    const cSideMat = lam("cSide", () => ({ map: stoneHD("cSideStone") }));
    const body = new THREE.Mesh(new THREE.BoxGeometry(9.5, 6.2, 6.4), [cSideMat, cSideMat, cSideMat, cSideMat, cWallMat, cWallMat]);
    body.position.y = 3.1; body.castShadow = true; body.receiveShadow = true;
    cottage.add(body);
    // Pitched terracotta roof (4-sided prism via cone/cylinder)
    const roofMat = lam("cRoof", () => ({ map: roofHD("#b85d43") }));
    const roofGeo = new THREE.CylinderGeometry(0.1, 4.9, 10.2, 3);
    roofGeo.rotateZ(Math.PI / 2);
    roofGeo.rotateX(Math.PI / 6);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(1, 0.72, 1.02);
    roof.position.y = 7.45;
    roof.castShadow = true;
    cottage.add(roof);
    // Brick chimney
    const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 1.1), lam("cChim", () => ({ color: "#9c4b3a" })));
    chim.position.set(-2.6, 8.2, -0.6); chim.castShadow = true;
    cottage.add(chim);
    cottage.position.set(8.2, 0, -14.5);
    cottage.rotation.y = -0.35;
    R.add(cottage);

    // ---- Hero Apple Tree at [0, 0, 0] ----
    const barkMat = lam("bark", () => ({ map: rep(beamHD(), 2, 3), color: "#8c6142" }));
    const leafMat1 = lam("leaf1", () => ({ color: "#4d9c45" }));
    const leafMat2 = lam("leaf2", () => ({ color: "#5db34b" }));
    const leafMat3 = lam("leaf3", () => ({ color: "#3e853d" }));

    const tree = new THREE.Group();
    // Sturdy tapered trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 4.1, 12), barkMat);
    trunk.position.y = 2.05;
    trunk.castShadow = true; trunk.receiveShadow = true;
    tree.add(trunk);
    // Hero forward-reaching branch (holds the hero apple right over Newton!)
    const brFront = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 2.3, 8), barkMat);
    brFront.position.set(0.12, 4.05, 0.75);
    brFront.rotation.x = 1.12;
    brFront.castShadow = true;
    tree.add(brFront);
    // Side branches
    for (const [bx, by, bz, rx, rz] of [[-0.95, 3.85, -0.1, 0.1, 0.85], [0.95, 3.9, -0.25, -0.15, -0.82]] as const) {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.26, 2.1, 8), barkMat);
      br.position.set(bx, by, bz); br.rotation.set(rx, 0, rz); br.castShadow = true;
      tree.add(br);
    }
    // Lush clustered storybook foliage canopy (smooth spheres, well above Newton's head)
    const puffs: [number, number, number, number, THREE.Material][] = [
      [0, 5.5, -0.1, 2.05, leafMat1],
      [-1.55, 4.9, 0.2, 1.55, leafMat2],
      [1.55, 4.95, 0.15, 1.52, leafMat2],
      [0.2, 5.1, 1.35, 1.42, leafMat1],
      [-0.9, 5.65, -1.15, 1.55, leafMat3],
      [1.05, 5.55, -1.1, 1.48, leafMat3],
      [-0.1, 6.55, -0.2, 1.45, leafMat2],
    ];
    for (const [px, py, pz, pr, pm] of puffs) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(pr, 16, 12), pm);
      s.position.set(px, py, pz); s.scale.y = 0.86;
      s.castShadow = true; s.receiveShadow = true;
      tree.add(s);
    }

    // Glossy red apple material (shared by tree apples + hero apple)
    const appleMat = twoTone(new THREE.MeshPhongMaterial({ color: "#d92b2b", specular: "#ffb8a8", shininess: 75 }), 0.35);
    const stemMat = lam("stem", () => ({ color: "#4d311e" }));
    const aLeafMat = lam("aLeaf", () => ({ color: "#5cb844" }));

    const makeApple = (scale = 1) => {
      const g = new THREE.Group();
      const bodyA = new THREE.Mesh(new THREE.SphereGeometry(0.17 * scale, 16, 12), appleMat);
      bodyA.scale.set(1.04, 0.94, 1.04);
      bodyA.castShadow = true;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016 * scale, 0.02 * scale, 0.13 * scale, 6), stemMat);
      stem.position.y = 0.18 * scale;
      stem.rotation.z = 0.15;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 8, 6), aLeafMat);
      leaf.scale.set(1.3, 0.35, 0.7);
      leaf.position.set(0.07 * scale, 0.21 * scale, 0);
      leaf.rotation.z = 0.35;
      g.add(bodyA, stem, leaf);
      return g;
    };

    // 7 decorative apples in the canopy
    for (const [ax, ay, az] of [
      [-1.4, 4.15, 0.95], [1.45, 4.3, 0.85], [-0.85, 4.75, 1.45],
      [0.95, 4.65, 1.35], [-1.9, 4.5, -0.3], [1.85, 4.4, -0.25], [0.1, 5.4, 1.9],
    ] as const) {
      const a = makeApple(0.95);
      a.position.set(ax, ay, az);
      tree.add(a);
    }
    R.add(tree);

    // ---- Hero Animated Apple ----
    this.heroApple.add(makeApple(1.18));
    R.add(this.heroApple);

    // ---- Flying 3D Book (appears on BONK and tumbles onto grass!) ----
    const coverMat = lam("bookCov", () => ({ color: "#7a3b26" }));
    const pageMat = lam("bookPag", () => ({ color: "#f6f0e0" }));
    const bCov = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.34), coverMat);
    const bPag = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.30), pageMat);
    bPag.position.y = 0.02;
    this.flyingBook.add(bCov, bPag);
    this.flyingBook.visible = false;
    R.add(this.flyingBook);

    // ---- HDR Emissive Lightbulb (pops above Newton's head on EUREKA, triggers real Bloom!) ----
    const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.75, 0.85) });
    const bulbGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), bulbMat);
    bulbGlobe.position.y = 0.22;
    const bulbNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.16, 12), bulbMat);
    bulbNeck.position.y = 0.02;
    const bulbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.14, 12), lam("bulbBase", () => ({ color: "#6a6e7a" })));
    bulbBase.position.y = -0.10;
    this.lightbulb.add(bulbGlobe, bulbNeck, bulbBase);
    const rayMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.5, 0.9) });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 5) * Math.PI * 1.15 - Math.PI * 0.075;
      const ray = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.24, 0.04), rayMat);
      ray.position.set(Math.cos(ang) * 0.48, 0.22 + Math.sin(ang) * 0.48, 0);
      ray.rotation.z = ang - Math.PI / 2;
      ray.layers.set(NOINK);
      this.lightbulb.add(ray);
      this.bulbRays.push(ray);
    }
    this.lightbulb.visible = false;
    R.add(this.lightbulb);

    // ---- Kenney CC0 Orchard Props (well clear of camera sight-lines!) ----
    const placeKit = (name: string, x: number, z: number, h: number, ry = 0) => {
      const m = kitClone(kit, name, h);
      if (!m) return;
      m.position.set(x, 0, z);
      m.rotation.y = ry;
      R.add(m);
    };
    placeKit("tree_oak", -6.8, -5.5, 6.2, 0.6);
    placeKit("tree_detailed", -11.5, -10.5, 7.2, 1.4);
    placeKit("tree_fat", 5.8, -6.8, 5.4, 2.1);
    placeKit("tree-high-round", -3.2, -13.0, 6.8, 0.2);
    placeKit("tree_default", 14.5, -10.0, 6.5, 1.1);
    placeKit("plant_bushLarge", -2.9, -1.8, 1.4, 0.5);
    placeKit("plant_bushDetailed", 2.8, -2.2, 1.25, 1.8);
    placeKit("plant_bush", -4.2, -6.5, 1.2, 0.9);
    placeKit("cart", -5.2, -5.8, 1.55, 0.45);
    placeKit("lantern", 2.9, -6.8, 2.4, 0);
    // Scattered wildflowers in the orchard grass
    for (const [fn, fx, fz] of [
      ["flower_redA", -1.8, 2.1], ["flower_yellowA", 2.1, 2.5], ["flower_purpleA", -2.6, 0.6],
      ["flower_yellowA", 1.7, 0.3], ["flower_redA", 3.1, 1.6], ["flower_purpleA", -1.2, -2.5],
      ["grass_large", -1.4, 1.3], ["grass_large", 1.6, 1.2],
    ] as const) {
      placeKit(fn, fx, fz, 0.45, fx * 2.1);
    }

    // Contact shadow blob under Newton
    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.05),
      new THREE.MeshBasicMaterial({ map: contactTex(), transparent: true, depthWrite: false })
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.set(NEWTON_POS[0], 0.02, NEWTON_POS[2] + 0.05);
    blob.layers.set(NOINK);
    R.add(blob);

    // ---- 2D Cartoon Cast ----
    this.cast = new NewtonCast(R);
  }

  private applyLight(preset: LightPreset, light: "day" | "golden", azDeg: number, elDeg: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const lk = LOOK[light];
    const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180;
    // Camera-relative sun direction
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd); fwd.y = 0; if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1); fwd.normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const sdir = new THREE.Vector3()
      .addScaledVector(fwd, Math.cos(el) * Math.cos(az))
      .addScaledVector(right, Math.cos(el) * Math.sin(az))
      .addScaledVector(new THREE.Vector3(0, 1, 0), Math.sin(el))
      .normalize();

    this.sun.position.copy(sdir).multiplyScalar(42);
    this.sun.target.position.set(0, 1.5, 0);
    this.sun.color.set(preset.sunCol); this.sun.intensity = preset.sunI;
    this.hemi.color.set(preset.sky); this.hemi.groundColor.set(preset.ground); this.hemi.intensity = preset.hemiI;
    this.fill.position.copy(sdir).multiplyScalar(-30);
    this.fill.color.set("#9fb8ff"); this.fill.intensity = 0.3;

    // Two-tone shader globals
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

    // Sky stops + fog
    const u = this.skyMat.uniforms;
    lk.sky.c.forEach((h, i) => untone(h, u["c" + i].value));
    const elRad = lk.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    u.e.value.set(elRad[1], elRad[2], elRad[3], elRad[4]);
    untone(preset.fog, this.fog.color);
    this.fog.near = preset.fogNear;
    this.fog.far = preset.fogFar;
    scene.fog = this.fog; scene.background = null;

    // Golden sun disc + halo
    const showSun = light === "golden";
    this.sunDisc.visible = showSun; this.sunHalo.visible = showSun;
    if (showSun) {
      const p = cam.position.clone().addScaledVector(sdir, 720);
      this.sunDisc.position.copy(p); this.sunDisc.scale.set(95, 95, 1);
      this.sunHalo.position.copy(p); this.sunHalo.scale.set(380, 380, 1);
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(preset.sunDisc).multiplyScalar(1.3);
    }

    // Cloud tint per preset
    this.clouds.forEach((c, i) => {
      (c.material as THREE.MeshBasicMaterial).map = this.cloudMaps[light][i % 4];
      c.lookAt(cam.position);
    });
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const shot = SHOTS[id - 1];
    const c = camAt(id, f);
    cam.position.set(...c.pos);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
    const look = new THREE.Vector3(...c.look);
    cam.lookAt(look);
    if (c.roll) cam.rotateZ(c.roll);
    cam.updateMatrixWorld();

    this.sky.position.copy(cam.position);
    const preset = LIGHTS[shot.light];
    this.applyLight(preset, shot.light, shot.sunAz ?? preset.az, shot.sunEl ?? preset.el, cam, scene);

    // ---- Pose Hero Apple ----
    const a = appleState(f);
    this.heroApple.visible = a.visible;
    this.heroApple.position.set(...a.pos);
    this.heroApple.rotation.set(a.rotX, 0, a.rotZ);

    // ---- Pose Newton ----
    let pose: NewtonPose = "read";
    if (f >= 224) pose = "eureka";
    else if (f >= BONK_F) pose = "bonk";
    else if ((f >= 38 && f <= 41) || (f >= 78 && f <= 81)) pose = "read_blink";

    this.cast.newtonMat.map = this.cast.textures[pose];
    const nMesh = this.cast.newtonMesh;
    // Slight recoil bounce on BONK!
    const bonkSquash = f >= BONK_F && f < BONK_F + 10 ? Math.sin(((f - BONK_F) / 10) * Math.PI) * 0.08 : 0;
    nMesh.position.set(NEWTON_POS[0], NEWTON_POS[1] - bonkSquash * 0.4, NEWTON_POS[2]);
    nMesh.scale.set(1 + bonkSquash, 1 - bonkSquash, 1);
    // Yaw-only billboard facing camera
    nMesh.rotation.set(0, Math.atan2(cam.position.x - nMesh.position.x, cam.position.z - nMesh.position.z), 0);

    // Sheep face camera & gently bob grazing
    this.cast.sheep.forEach((s, i) => {
      s.position.y = Math.abs(Math.sin(f * 0.08 + i * 2.1)) * 0.04;
      s.rotation.set(0, Math.atan2(cam.position.x - s.position.x, cam.position.z - s.position.z), 0);
    });

    // ---- SNAP comic burst at f=126..135 ----
    const snapShow = f >= SNAP_F && f < SNAP_F + 10;
    this.cast.snapFx.visible = snapShow;
    if (snapShow) {
      const u = (f - SNAP_F) / 9;
      this.cast.snapFx.position.set(APPLE_BRANCH[0], APPLE_BRANCH[1] + 0.18, APPLE_BRANCH[2] + 0.12);
      const sc = 0.55 + u * 0.85;
      this.cast.snapFx.scale.set(sc, sc, 1);
      this.cast.snapFx.lookAt(cam.position);
      (this.cast.snapFx.material as THREE.MeshBasicMaterial).opacity = 1 - u;
    }

    // ---- BONK comic starburst at f=168..178 ----
    const bonkShow = f >= BONK_F && f < BONK_F + 12;
    this.cast.bonkFx.visible = bonkShow;
    if (bonkShow) {
      const u = (f - BONK_F) / 11;
      this.cast.bonkFx.position.set(NEWTON_POS[0], NEWTON_HEAD_Y + 0.25, NEWTON_POS[2] + 0.25);
      const sc = 0.65 + Math.sin(u * Math.PI) * 0.65;
      this.cast.bonkFx.scale.set(sc, sc, 1);
      this.cast.bonkFx.lookAt(cam.position);
      (this.cast.bonkFx.material as THREE.MeshBasicMaterial).opacity = 1 - u * 0.85;
    }

    // ---- Dizzy stars orbiting Newton's head at f=172..223 ----
    const starsShow = f >= BONK_F + 4 && f < 224;
    this.cast.stars.forEach((st, i) => {
      st.visible = starsShow;
      if (starsShow) {
        const ang = (f - BONK_F) * 0.22 + (i * Math.PI * 2) / 3;
        st.position.set(NEWTON_POS[0] + Math.cos(ang) * 0.44, NEWTON_HEAD_Y + 0.32 + Math.sin(ang * 2) * 0.04, NEWTON_POS[2] + Math.sin(ang) * 0.24 + 0.12);
        st.lookAt(cam.position);
      }
    });

    // ---- Flying Book on BONK (f=168..223) ----
    const bookShow = f >= BONK_F && f < 224;
    this.flyingBook.visible = bookShow;
    if (bookShow) {
      const u = clamp01((f - BONK_F) / 26);
      const y = 0.65 + Math.sin(u * Math.PI) * 1.15 - u * 0.56;
      this.flyingBook.position.set(NEWTON_POS[0] - 0.15 - u * 0.95, Math.max(0.06, y), NEWTON_POS[2] + 0.25 + u * 0.55);
      this.flyingBook.rotation.set(u * 4.2, u * 2.5, u * 5.0);
    }

    // ---- Glowing HDR Lightbulb on EUREKA (f=238..299) ----
    const bulbShow = f >= EUREKA_F;
    this.lightbulb.visible = bulbShow;
    if (bulbShow) {
      const u = clamp01((f - EUREKA_F) / 14);
      // Elastic pop-in scale
      const pop = u < 0.6 ? smooth(u / 0.6) * 1.18 : 1.18 - 0.18 * smooth((u - 0.6) / 0.4);
      const floatY = Math.sin((f - EUREKA_F) * 0.16) * 0.04;
      this.lightbulb.position.set(NEWTON_POS[0] + 0.02, NEWTON_HEAD_Y + 0.58 + floatY, NEWTON_POS[2] + 0.05);
      this.lightbulb.scale.setScalar(Math.max(0.01, pop));
      this.lightbulb.rotation.set(0, Math.atan2(cam.position.x - this.lightbulb.position.x, cam.position.z - this.lightbulb.position.z), 0);
      this.bulbRays.forEach((r, i) => {
        const pulse = 0.85 + 0.25 * Math.sin((f - EUREKA_F) * 0.3 + i);
        r.scale.set(1, pulse, 1);
      });
    }

    return look;
  }
}
