// Episode 2 World ("Operação Festa Surpresa") — Full 3D Interior Party Diorama + Continuous Live Rig V2 Animation!
import * as THREE from "three";
import { LIGHTS, LOOK } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Kit } from "../bridge/build";
import { walkCyclePose, idleBreath } from "../../characters/rigV2";
import { makePartyRoom, PartyRoomRig } from "./room3d";
import {
  makeSodaCan,
  makeIceSaltBowl,
  makeSaltShaker,
  makeThermometer3D,
  makePartyCup,
  SodaCanRig,
  IceBowlRig,
  ThermometerRig,
} from "./props3d";
import { Ep02Cast } from "./cast";
import { LIP_ENV } from "./lipsync";
import {
  SHOTS, camAt, clamp01, smooth, lerp,
  FREEZER_OPEN_F, SISTER_BLOCK_F, IDEA_F, ICE_IN_F, SALT_POUR_F,
  THERMO_DROP_F, SPIN_START_F, FROST_WIN_F, LIGHTS_OFF_F,
  MOM_DOOR_F, SURPRISE_F, TOAST_F, DAD_SIP_F, DAD_CRINGE_F, DOG_REVEAL_F,
} from "./story";

export class Ep02World {
  root = new THREE.Group();
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#d8e6f4", 20, 260);
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private fill: THREE.DirectionalLight;

  private room: PartyRoomRig;
  private cast: Ep02Cast;

  // Dynamic Hero Science & Party Props
  private sodaCans: SodaCanRig[];
  private iceBowl: IceBowlRig;
  private saltShaker: THREE.Group;
  private fallenSaltShaker: THREE.Group;
  private spilledSaltPile: THREE.Mesh;
  private thermo: ThermometerRig;
  private heroCup: THREE.Group;
  private sisCup: THREE.Group;
  private momCup: THREE.Group;
  private dadSaltyCup: THREE.Group;

  constructor(kit: Kit) {
    const R = this.root;

    // Sky visible through panoramic bay window & front door!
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
    const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 14), this.skyMat);
    sky.renderOrder = -1; sky.frustumCulled = false; sky.layers.set(NOINK);
    R.add(sky);

    // Rich Interior Three-Point Cartoon Lighting
    this.hemi = new THREE.HemisphereLight("#fff6e8", "#8f7a68", 0.95);
    this.sun = new THREE.DirectionalLight("#fff2dc", 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 45;
    this.sun.shadow.camera.left = -12; this.sun.shadow.camera.right = 12;
    this.sun.shadow.camera.top = 12; this.sun.shadow.camera.bottom = -12;
    this.fill = new THREE.DirectionalLight("#a8c8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // Build Ultra-Detailed 3D Interior Party Room
    this.room = makePartyRoom(kit);
    R.add(this.room.group);

    // Live Per-Frame Cast V2
    this.cast = new Ep02Cast();
    R.add(this.cast.root);

    // Dynamic Science & Party Props (scaled harmoniously with sleek 0.72m island & full-body cast!)
    this.sodaCans = [
      makeSodaCan("#e03530", "#ffd23f", "cola1", 0.78),
      makeSodaCan("#f28c38", "#fff3db", "orange2", 0.78),
      makeSodaCan("#2e8fa8", "#a8ecff", "berry3", 0.78),
      makeSodaCan("#e03530", "#ffd23f", "cola4", 0.78),
    ];
    this.sodaCans.forEach((c) => R.add(c.group));

    this.iceBowl = makeIceSaltBowl(0.94);
    this.saltShaker = makeSaltShaker(1.08);
    this.fallenSaltShaker = makeSaltShaker(1.02);
    this.spilledSaltPile = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.20, 0.032, 14),
      new THREE.MeshLambertMaterial({ color: "#ffffff" })
    );
    this.thermo = makeThermometer3D(0.78);

    this.heroCup = makePartyCup("#e03530", false, 0.98);
    this.sisCup = makePartyCup("#8a5ec9", false, 0.98);
    this.momCup = makePartyCup("#f26b8a", false, 0.98);
    this.dadSaltyCup = makePartyCup("#2e8fa8", true, 1.05);

    R.add(
      this.iceBowl.group,
      this.saltShaker,
      this.fallenSaltShaker,
      this.spilledSaltPile,
      this.thermo.group,
      this.heroCup,
      this.sisCup,
      this.momCup,
      this.dadSaltyCup
    );
  }

  private applyInteriorLight(
    mode: "day" | "golden",
    dimFactor: number, // 0 = bright warm party room, 1 = darkened candlelit surprise!
    sunAz: number,
    sunEl: number,
    camPos: THREE.Vector3,
    camTarget: THREE.Vector3
  ) {
    const preset = LIGHTS[mode];
    const lk = LOOK[mode];

    lk.sky.c.forEach((h, i) => untone(h, this.skyMat.uniforms["c" + i].value));
    const er = lk.sky.e.map((d) => THREE.MathUtils.degToRad(d));
    this.skyMat.uniforms.e.value.set(er[1], er[2], er[3], er[4]);
    untone(preset.fog, this.fog.color);

    const azBase = Math.atan2(camTarget.x - camPos.x, camTarget.z - camPos.z);
    const az = azBase + THREE.MathUtils.degToRad(sunAz);
    const el = THREE.MathUtils.degToRad(sunEl);
    const sx = Math.sin(az) * Math.cos(el);
    const sy = Math.sin(el);
    const sz = Math.cos(az) * Math.cos(el);

    this.sun.position.set(camTarget.x + sx * 18, camTarget.y + sy * 18 + 4, camTarget.z + sz * 18);
    this.sun.target.position.copy(camTarget);
    this.sun.target.updateMatrixWorld();

    const bright = lerp(1.0, 0.34, dimFactor);
    this.sun.color.set(dimFactor > 0.3 ? "#ffb970" : "#fff4e4");
    this.sun.intensity = preset.sunI * 0.85 * bright;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.02;

    this.hemi.color.set(dimFactor > 0.3 ? "#4b4a85" : "#fff5e6");
    this.hemi.groundColor.set(dimFactor > 0.3 ? "#2b2442" : "#a88f75");
    this.hemi.intensity = lerp(0.75, 0.42, dimFactor);

    this.room.ceilingLight.intensity = lerp(1.9, 0.25, dimFactor);

    // Two-tone shader & character tint smoothly shift to magical candlelit mood when dimFactor -> 1!
    TONE.uLitCol.value.set(
      lerp(preset.lit[0], 1.15, dimFactor),
      lerp(preset.lit[1], 0.82, dimFactor),
      lerp(preset.lit[2], 0.52, dimFactor)
    );
    TONE.uShadeCol.value.set(
      lerp(preset.shade[0], 0.16, dimFactor),
      lerp(preset.shade[1], 0.16, dimFactor),
      lerp(preset.shade[2], 0.34, dimFactor)
    );
    TONE.uShadeLift.value.set(
      lerp(preset.lift[0], 0.04, dimFactor),
      lerp(preset.lift[1], 0.05, dimFactor),
      lerp(preset.lift[2], 0.14, dimFactor)
    );
    TONE.uLambert.value = preset.lambert;
    TONE.uSideK.value = preset.sideK;
    TONE.uTerm.value = preset.term;
    TONE.uBounce.value.set(...lk.bounce);
    TONE.uSat.value = lk.sat;

    CHAR.uCharTint.value.set(
      lerp(preset.charTint[0], 1.0, dimFactor),
      lerp(preset.charTint[1], 0.86, dimFactor),
      lerp(preset.charTint[2], 0.72, dimFactor)
    );
    CHAR.uCharShade.value = preset.charShade;
    CHAR.uGrad.value = preset.charGrad;
    CHAR.uBodyGrad.value = preset.bodyGrad;
    CHAR.uSideTint.value.set(...preset.sideTint);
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

    // Candlelit dimming during "Luzes apagadas, velas acesas" (f = 1315..1417), brightens back up on SURPRESA!
    let dim = 0;
    if (id === 6) {
      if (f < SURPRISE_F) dim = smooth((f - LIGHTS_OFF_F) / 14);
      else dim = 1 - smooth((f - SURPRISE_F) / 12) * 0.78; // stays warm golden party glow!
    }
    this.applyInteriorLight(shot.light, dim, shot.sunAz, shot.sunEl, cam.position, target);
    scene.fog = this.fog;
    scene.background = null;

    // ---- Continuous ambient room animations (balloons bobbing, clock ticking, candle flames flickering!) ----
    for (const b of this.room.balloons) {
      b.mesh.position.y = b.baseY + Math.sin(f * 0.07 + b.phase) * 0.08;
      b.mesh.rotation.z = Math.sin(f * 0.05 + b.phase) * 0.08;
    }
    this.room.clockMin.rotation.z = -0.3 - (f / 1815) * 0.55;
    this.room.clockSec.rotation.z = -(f * 0.14);

    // Birthday cake flames flicker warmly (glowing brightest in candlelit Shot 6 & festive Shot 7!)
    const candlesLit = f >= LIGHTS_OFF_F - 30;
    this.room.cakeRig.candleLight.intensity = candlesLit ? (dim > 0.3 ? 3.8 : 1.6) + Math.sin(f * 0.65) * 0.25 : 0.4;
    this.room.cakeRig.flames.forEach((fl, i) => {
      fl.visible = true;
      const sc = (candlesLit ? 1.0 : 0.65) + Math.sin(f * 0.55 + i * 1.4) * 0.16;
      fl.scale.set(0.95, sc, 0.95);
      fl.rotation.z = Math.sin(f * 0.4 + i) * 0.12;
    });

    // Reset dynamic props & FX each frame
    this.room.freezerDoorPivot.rotation.y = 0;
    this.room.freezerGlow.intensity = 0;
    this.room.freezerMist.forEach((m) => (m.visible = false));
    this.room.frontDoorPivot.rotation.y = 0;
    this.room.confetti.forEach((cf) => (cf.mesh.visible = false));

    this.sodaCans.forEach((sc) => {
      sc.group.visible = false;
      sc.group.rotation.set(0, 0, 0);
      sc.group.scale.setScalar(0.78);
      sc.steamGroup.visible = false;
      sc.frostGroup.visible = false;
    });
    this.iceBowl.group.visible = false;
    this.iceBowl.saltParticles.forEach((p) => (p.visible = false));
    this.iceBowl.coldRings.forEach((r) => (r.visible = false));
    this.saltShaker.visible = false;
    this.saltShaker.rotation.set(0, 0, 0);
    this.fallenSaltShaker.visible = false;
    this.spilledSaltPile.visible = false;
    this.thermo.group.visible = false;
    this.heroCup.visible = false;
    this.sisCup.visible = false;
    this.momCup.visible = false;
    this.dadSaltyCup.visible = false;

    this.cast.fxBadX.visible = false;
    this.cast.fxBulb.visible = false;
    this.cast.fxHeart.visible = false;
    this.cast.fxCringe.visible = false;

    const cp = cam.position;
    const faceCam = (mesh: THREE.Object3D) => {
      mesh.rotation.set(0, Math.atan2(cp.x - mesh.position.x, cp.z - mesh.position.z), 0);
    };
    const lip = LIP_ENV[Math.min(LIP_ENV.length - 1, Math.max(0, f))] ?? 0;

    // Default hide characters offscreen unless placed in active shot
    this.cast.mom.update(4.4, 0, -4.4, cp, {}, { visible: false });
    this.cast.dad.update(1.4, 0, -1.6, cp, {}, { visible: false });
    this.cast.dog.update(0, 0, 0, cp, {}, { visible: false });

    const ISL_X = -1.10, ISL_Y = 0.72, ISL_Z = -1.32;
    const TBL_Y = 0.72;

    // ==================== SHOT 1: HOOK — STEAMING HOT SODAS ON SLEEK ISLAND (f = 0..235) ====================
    if (id === 1) {
      const panic = f >= 120;
      const wave = Math.sin(f * 0.42);
      const hb = idleBreath(f, 1);

      // Hero FULL-BODY left of Kitchen Island (-1.92, 0, -0.82) — arms, hands & legs 100% visible inside frame!
      this.cast.hero.update(-1.92, 0, -0.82, cp, {
        ...hb,
        expr: panic ? "panic" : "shock",
        facing: 1,
        lookX: 0.75,
        lookY: 0.25,
        mouthOpen: panic ? lip * 0.85 : 0.4,
        sweat: panic ? 0.9 : 0.35,
        sparkle: panic ? 0.85 : 0,
        bodyTilt: panic ? wave * 5 : -3,
        lShoulder: panic ? 92 + wave * 16 : 54,
        lElbow: panic ? 62 + wave * 12 : 68,
        lHand: panic ? "wave" : "open",
        rShoulder: panic ? 98 - wave * 16 : 66,
        rElbow: panic ? 56 - wave * 12 : 52,
        rHand: panic ? "wave" : "point",
        lHip: -8, rHip: 8,
      });

      // Sister FULL-BODY right of Island (-0.22, 0, -0.82) — shocked hands near cheeks!
      this.cast.sister.update(-0.22, 0, -0.82, cp, {
        ...idleBreath(f, 4),
        expr: panic ? "shock" : "curious",
        facing: -1,
        lookX: -0.7,
        lookY: 0.25,
        sweat: panic ? 0.65 : 0,
        lShoulder: panic ? 58 : 42, lElbow: panic ? 108 : 65, lHand: "open",
        rShoulder: panic ? 58 : 34, rElbow: panic ? 108 : -60, rHand: panic ? "open" : "fist",
        lHip: -7, rHip: 7,
      });

      // Caramel Dog sitting excitedly right on the honey oak floor in front!
      this.cast.dog.update(-1.08, 0, -0.02, cp, {
        expr: "curious", tailPhase: f * 0.35, earBounce: Math.sin(f * 0.25) * 0.4, headTilt: 10,
      });

      // 4 Steaming HOT Soda Cans sitting cleanly on the 0.72m quartz island counter!
      const canX = [-1.44, -1.21, -0.98, -0.75];
      this.sodaCans.forEach((sc, i) => {
        sc.group.visible = true;
        sc.group.position.set(canX[i], ISL_Y, ISL_Z + (i % 2) * 0.12);
        sc.steamGroup.visible = true;
        sc.steamGroup.position.y = Math.sin(f * 0.24 + i * 1.3) * 0.035;
        sc.steamGroup.rotation.y = f * 0.08 + i;
      });
    }

    // ==================== SHOT 2: FAILED FREEZER PLAN (f = 236..497) ====================
    else if (id === 2) {
      const sprintT = smooth((f - 236) / 68);
      const blocked = f >= SISTER_BLOCK_F;

      // Hinged Freezer Door swings open cleanly, revealing glowing icy cyan interior + soft wispy mist sprites!
      const openAmt = smooth((f - FREEZER_OPEN_F) / 22) * (1 - smooth((f - (SISTER_BLOCK_F + 38)) / 24) * 0.45);
      this.room.freezerDoorPivot.rotation.y = -openAmt * 1.48;
      this.room.freezerGlow.intensity = openAmt * 3.2;
      if (openAmt > 0.25) {
        this.room.freezerMist.forEach((sp, i) => {
          sp.visible = true;
          const ph = ((f * 0.042 + i * 0.17) % 1);
          sp.position.set(-0.26 + (i % 3) * 0.24, 1.94 - ph * 0.46, 0.35 + ph * 0.58);
          const sc = 0.42 + ph * 0.65;
          sp.scale.set(sc, sc * 0.82, 1);
          (sp.material as THREE.SpriteMaterial).opacity = (1 - ph) * 0.52;
        });
      }

      // Hero sprints LEFT toward Fridge (-2.2 -> -3.65) with TRUE scissor-stride running legs!
      const heroX = lerp(-2.2, -3.65, sprintT);
      const heroZ = lerp(-1.05, -1.98, sprintT);
      const runP = sprintT < 0.96 ? walkCyclePose(f * 0.45, 1.1, -1) : idleBreath(f, 2);
      this.cast.hero.update(heroX, 0, heroZ, cp, {
        ...runP,
        expr: blocked ? "panic" : "determined",
        facing: -1,
        lookX: blocked ? 0.5 : -0.6,
        sweat: blocked ? 0.85 : 0.2,
        lShoulder: 36, lElbow: 88, lHand: "hold",
        rShoulder: 36, rElbow: 88, rHand: "hold",
        bodyTilt: blocked ? 6 : -6,
      }, { bobY: sprintT < 0.96 ? Math.abs(Math.sin(f * 0.45)) * 0.08 : 0 });

      // Two hot soda cans cradled cleanly at chest/belly height (y = 0.62) — 100% BELOW Hero's face!
      for (let i = 0; i < 2; i++) {
        this.sodaCans[i].group.visible = true;
        this.sodaCans[i].group.scale.setScalar(0.64);
        this.sodaCans[i].group.position.set(heroX - 0.10 + i * 0.20, 0.60, heroZ + 0.20);
        this.sodaCans[i].steamGroup.visible = true;
      }

      // Sister jumps in between Hero and Freezer blocking the door with stern expression & pointing hand!
      if (f >= SISTER_BLOCK_F - 18) {
        const st = smooth((f - (SISTER_BLOCK_F - 18)) / 20);
        const sx = lerp(-2.4, -4.58, st);
        const sz = lerp(-1.3, -2.02, st);
        const sisMove = st < 0.95 ? walkCyclePose(f * 0.48, 1.0, -1) : idleBreath(f, 6);
        this.cast.sister.update(sx, 0, sz, cp, {
          ...sisMove,
          expr: f >= SISTER_BLOCK_F + 24 ? "explain" : "stern",
          facing: 1,
          lookX: 0.7,
          mouthOpen: f >= SISTER_BLOCK_F ? lip * 0.9 : 0,
          lShoulder: 86, lElbow: 18, lHand: "wave",
          rShoulder: 76, rElbow: 64, rHand: "point",
        });
      }

      // Bold Red X framed cleanly over open freezer!
      if (f >= SISTER_BLOCK_F + 4 && f < SISTER_BLOCK_F + 58) {
        const pop = Math.min(1.0, 0.35 + (f - SISTER_BLOCK_F) * 0.14);
        this.cast.fxBadX.visible = true;
        this.cast.fxBadX.position.set(-4.85, 2.02, -2.72);
        this.cast.fxBadX.scale.setScalar(pop);
        faceCam(this.cast.fxBadX);
      }

      this.cast.dog.update(-3.08, 0, -1.05, cp, { expr: "curious", tailPhase: f * 0.25, headTilt: -10 });
    }

    // ==================== SHOT 3: SPOTS SALT SHAKER -> EUREKA LIGHTBULB! (f = 498..644) ====================
    else if (id === 3) {
      const eureka = f >= IDEA_F;
      const hb = idleBreath(f, 3);
      // Hero FULL-BODY left of sleek island with iconic Eureka finger-up gesture!
      this.cast.hero.update(-1.90, 0, -0.85, cp, {
        ...hb,
        expr: eureka ? "idea" : "think",
        facing: 1,
        lookX: eureka ? 0.25 : 0.85,
        lookY: eureka ? -0.18 : 0.22,
        sparkle: eureka ? 1.0 : 0,
        headTilt: eureka ? -6 : 8,
        squashY: eureka && f < IDEA_F + 14 ? 1 + Math.sin(((f - IDEA_F) / 14) * Math.PI) * 0.08 : hb.squashY,
        lShoulder: 34, lElbow: -62, lHand: "fist",
        rShoulder: eureka ? 88 : 48,
        rElbow: eureka ? 86 : 118,
        rHand: eureka ? "point" : "fist",
        lHip: -7, rHip: 7,
      });

      // Sister FULL-BODY right of sleek island grinning at Hero's idea!
      this.cast.sister.update(-0.28, 0, -0.85, cp, {
        ...idleBreath(f, 7),
        expr: eureka ? "grin" : "curious",
        facing: -1, lookX: -0.7,
        lShoulder: eureka ? 54 : 36, lElbow: eureka ? 72 : 52, lHand: "open",
        rShoulder: 34, rElbow: -62, rHand: "fist",
        lHip: -6, rHip: 6,
      });

      // Hero Salt Shaker gleaming right on the sleek 0.72m Kitchen Island!
      this.saltShaker.visible = true;
      const bounce = f >= 565 ? Math.abs(Math.sin((f - 565) * 0.35)) * 0.055 : 0;
      this.saltShaker.position.set(ISL_X, ISL_Y + bounce, ISL_Z + 0.08);
      this.saltShaker.rotation.y = f * 0.08;

      if (eureka) {
        const sc = 0.68 + Math.sin((f - IDEA_F) * 0.25) * 0.1;
        this.cast.fxBulb.visible = true;
        this.cast.fxBulb.position.set(-1.90, 2.02, -0.80);
        this.cast.fxBulb.scale.setScalar(sc);
        faceCam(this.cast.fxBulb);
      }

      this.cast.dog.update(-1.08, 0, -0.05, cp, { expr: "excited", tailPhase: f * 0.4, headTilt: 8 });
    }

    // ==================== SHOT 4: ICE + WATER + POURING SALT + 3D THERMOMETER SCIENCE DEMO! (f = 645..1074) ====================
    else if (id === 4) {
      const pouring = f >= SALT_POUR_F && f < 860;
      const showThermo = f >= 815;

      // Brushed Steel Ice Bowl centered on sleek 0.72m Kitchen Island!
      this.iceBowl.group.visible = true;
      this.iceBowl.group.position.set(ISL_X, ISL_Y, ISL_Z);
      const hasIce = f >= ICE_IN_F;
      this.iceBowl.iceCubes.forEach((cube, i) => {
        cube.visible = hasIce;
        const drop = smooth((f - (ICE_IN_F + (i % 5) * 2)) / 10);
        cube.position.y = lerp(0.85, 0.285 + (i % 2) * 0.02 + Math.sin(f * 0.18 + i) * 0.015, drop);
        cube.rotation.y = f * 0.04 + i;
      });

      // 3 Soda cans nestled cleanly in the icy water bath!
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + f * 0.03;
        this.sodaCans[i].group.visible = true;
        this.sodaCans[i].group.position.set(ISL_X + Math.cos(a) * 0.17, ISL_Y + 0.15, ISL_Z + Math.sin(a) * 0.17);
        this.sodaCans[i].group.rotation.set(0.2 * Math.sin(a), a, 0.2 * Math.cos(a));
        this.sodaCans[i].frostGroup.visible = f >= 935;
      }

      // Hero FULL-BODY left of island pouring salt -> then enthusiastically explaining physics!
      const shakePour = pouring ? Math.sin(f * 0.85) * 12 : 0;
      this.cast.hero.update(-1.92, 0, -0.88, cp, {
        ...idleBreath(f, 2),
        expr: showThermo ? "explain" : "determined",
        facing: 1,
        lookX: 0.7, lookY: showThermo ? -0.25 : 0.22,
        mouthOpen: showThermo ? lip * 0.85 : 0.2,
        lShoulder: 34, lElbow: -58, lHand: "fist",
        rShoulder: pouring ? 86 + shakePour * 0.45 : 82,
        rElbow: pouring ? 58 - shakePour * 0.35 : 74,
        rHand: pouring ? "hold" : "point",
        lHip: -7, rHip: 7,
      });

      // Sister FULL-BODY right of island watching amazed!
      this.cast.sister.update(-0.26, 0, -0.88, cp, {
        ...idleBreath(f, 5),
        expr: f >= 930 ? "idea" : "curious",
        facing: -1, lookX: -0.7, lookY: showThermo ? -0.25 : 0.22,
        lShoulder: 52, lElbow: 74, lHand: "open",
        rShoulder: 34, rElbow: -60, rHand: "fist",
        lHip: -6, rHip: 6,
      });

      // Salt Shaker held right above bowl rim at Hero's outstretched right hand, cascading white crystals!
      if (pouring) {
        this.saltShaker.visible = true;
        this.saltShaker.position.set(-1.32, 1.38 + Math.sin(f * 0.85) * 0.04, -1.14);
        this.saltShaker.rotation.set(0.12, 0, -2.25 + Math.sin(f * 0.85) * 0.14);
        this.iceBowl.saltParticles.forEach((pt, i) => {
          pt.visible = true;
          const ph = ((f - SALT_POUR_F) * 0.11 + i * 0.13) % 1;
          pt.position.set(
            -0.14 + ph * 0.16 + Math.sin(i * 2.3) * 0.08,
            lerp(0.76, 0.26, ph),
            Math.cos(i * 1.9) * (0.04 + ph * 0.12)
          );
        });
      }

      // Floating 3D Science Thermometer (scale 0.78, y = 1.44..2.44 — 100% INSIDE FRAME!)
      if (showThermo) {
        const pop = smooth((f - 815) / 14);
        this.thermo.group.visible = true;
        this.thermo.group.position.set(ISL_X, lerp(2.85, 1.44, pop), ISL_Z + 0.14);
        this.thermo.group.rotation.y = Math.sin(f * 0.05) * 0.14;
        const dropT = smooth((f - THERMO_DROP_F) / 105);
        this.thermo.setTemp(lerp(0.96, 0.08, dropT));

        if (f >= 920) {
          this.iceBowl.coldRings.forEach((ring, idx) => {
            ring.visible = true;
            const ph = ((f - 920) * 0.075 + idx * 0.33) % 1;
            ring.position.y = 0.28 + ph * 0.46;
            const sc = 0.68 + ph * 0.50;
            ring.scale.set(sc, sc, 1);
            (ring.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.82;
          });
        }
      }

      this.cast.dog.update(-1.08, 0, -0.05, cp, { expr: "excited", tailPhase: f * 0.45, headTilt: -8 });
    }

    // ==================== SHOT 5: RAPID SPIN MONTAGE & FROSTY VICTORY! (f = 1075..1277) ====================
    else if (id === 5) {
      const won = f >= FROST_WIN_F;
      const spinA = (f - SPIN_START_F) * 0.42;

      this.iceBowl.group.visible = true;
      this.iceBowl.group.position.set(ISL_X, ISL_Y, ISL_Z);
      this.iceBowl.iceCubes.forEach((cube, i) => {
        cube.visible = true;
        const a = (i / 18) * Math.PI * 2 + spinA * 0.5;
        const r = i < 6 ? 0.14 : 0.28;
        cube.position.set(Math.cos(a) * r, 0.29 + Math.sin(f * 0.3 + i) * 0.015, Math.sin(a) * r);
      });
      this.iceBowl.coldRings.forEach((ring, idx) => {
        ring.visible = true;
        const ph = ((f - 1075) * 0.09 + idx * 0.33) % 1;
        ring.position.y = 0.28 + ph * 0.48;
        ring.scale.setScalar(0.68 + ph * 0.55);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.85;
      });

      // Thermometer cleanly inside frame at rock-bottom -10°C cyan!
      this.thermo.group.visible = true;
      this.thermo.group.position.set(ISL_X, 1.48, ISL_Z + 0.12);
      this.thermo.setTemp(lerp(0.28, 0.06, smooth((f - 1130) / 45)));

      // Hero & Sister FULL-BODY jumping in victory holding frosty glowing cans!
      const sw = Math.sin(f * 0.55);
      const jump = won ? Math.abs(Math.sin((f - FROST_WIN_F) * 0.42)) * 0.11 : 0;
      this.cast.hero.update(-1.92, 0, -0.88, cp, {
        ...idleBreath(f, 1),
        expr: won ? "laugh" : "determined",
        facing: 1, lookX: 0.4,
        sparkle: won ? 1.0 : 0,
        squashY: won ? 1 + jump * 0.45 : 1,
        lShoulder: won ? 88 : 54 + sw * 16, lElbow: won ? 68 : 68, lHand: won ? "thumbsUp" : "hold",
        rShoulder: won ? 92 : 66 - sw * 16, rElbow: won ? 62 : 58, rHand: "hold",
        lHip: -8, rHip: 8,
      }, { bobY: jump });

      this.cast.sister.update(-0.26, 0, -0.88, cp, {
        ...idleBreath(f, 4),
        expr: won ? "laugh" : "grin",
        facing: -1, lookX: -0.4,
        sparkle: won ? 0.9 : 0,
        lShoulder: won ? 92 : 66 + sw * 16, lElbow: won ? 62 : 58, lHand: "hold",
        rShoulder: won ? 96 : 54 - sw * 16, rElbow: won ? 64 : 68, rHand: won ? "wave" : "hold",
        lHip: -7, rHip: 7,
      }, { bobY: jump * 0.9 });

      for (let i = 0; i < 2; i++) {
        this.sodaCans[i].group.visible = true;
        this.sodaCans[i].frostGroup.visible = true;
        if (!won) {
          const a = spinA + i * Math.PI;
          this.sodaCans[i].group.position.set(ISL_X + Math.cos(a) * 0.18, ISL_Y + 0.18, ISL_Z + Math.sin(a) * 0.18);
          this.sodaCans[i].group.rotation.y = a * 2;
        } else {
          // Sparkling frosty cans held cleanly right at Hero & Sister's raised hands!
          this.sodaCans[i].group.position.set(i === 0 ? -1.52 : -0.66, 1.24 + jump, -0.78);
          this.sodaCans[i].group.rotation.set(0, f * 0.12, i === 0 ? -0.18 : 0.18);
        }
      }

      this.cast.dog.update(-1.08, 0, -0.05, cp, {
        expr: won ? "bark" : "excited", tailPhase: f * 0.65, earBounce: won ? 0.7 : 0.2,
      }, { bobY: jump * 0.7 });
    }

    // ==================== SHOT 6: CANDLELIT SURPRISE -> MOM OPENS DOOR -> CONFETTI! (f = 1278..1494) ====================
    else if (id === 6) {
      const momEntered = f >= MOM_DOOR_F;
      const surprised = f >= SURPRISE_F;

      // Hinged Red Front Entry Door swings wide open smoothly!
      const doorOpen = smooth((f - (MOM_DOOR_F - 14)) / 24);
      this.room.frontDoorPivot.rotation.y = -doorOpen * 1.45;

      // Mom steps through open red door into clear right-foreground — 100% FULL BODY UNOBSTRUCTED!
      const momWalkT = smooth((f - (MOM_DOOR_F - 8)) / 36);
      const momX = lerp(4.25, 3.68, momWalkT);
      const momZ = lerp(-4.05, -1.25, momWalkT);
      const momMotion = momWalkT < 0.92 ? walkCyclePose(f * 0.36, 0.85, -1) : idleBreath(f, 8);
      this.cast.mom.update(momX, 0, momZ, cp, {
        ...momMotion,
        expr: surprised ? "touched" : momEntered ? "shock" : "warm",
        facing: -1, lookX: -0.35,
        blush: surprised ? 0.88 : 0.2,
        sparkle: surprised ? 0.95 : 0,
        lShoulder: surprised ? 52 : momMotion.lShoulder,
        lElbow: surprised ? 122 : momMotion.lElbow, // hands clasped warmly UP to cheeks/heart!
        lHand: "open",
        rShoulder: surprised ? 52 : momMotion.rShoulder,
        rElbow: surprised ? 122 : momMotion.rElbow,
        rHand: "open",
      }, { visible: f >= MOM_DOOR_F - 12 });

      // Floating warm pink heart cleanly above Mom's head!
      if (surprised) {
        this.cast.fxHeart.visible = true;
        this.cast.fxHeart.position.set(momX, 2.04 + Math.sin((f - SURPRISE_F) * 0.18) * 0.06, momZ + 0.10);
        this.cast.fxHeart.scale.setScalar(0.68 + Math.sin((f - SURPRISE_F) * 0.25) * 0.08);
        faceCam(this.cast.fxHeart);
      }

      // Hero, Sister, Dad & Caramelo around the sleek 0.72m Birthday Cake Table — ALL clearly visible!
      const cheer = surprised ? Math.abs(Math.sin((f - SURPRISE_F) * 0.45)) * 0.12 : 0;
      this.cast.hero.update(1.66, 0, -1.08, cp, {
        ...idleBreath(f, 1),
        expr: surprised ? "laugh" : "grin",
        facing: 1, lookX: 0.65,
        lShoulder: surprised ? 116 : 26, lElbow: surprised ? 46 : 36, lHand: surprised ? "wave" : "open",
        rShoulder: surprised ? 116 : 26, rElbow: surprised ? 46 : 36, rHand: surprised ? "wave" : "open",
        lHip: -8, rHip: 8,
      }, { bobY: cheer });

      this.cast.sister.update(2.16, 0, -2.32, cp, {
        ...idleBreath(f, 4),
        expr: surprised ? "laugh" : "grin",
        facing: 1, lookX: 0.55,
        lShoulder: surprised ? 122 : 28, lElbow: surprised ? 42 : 42, lHand: "wave",
        rShoulder: surprised ? 122 : 28, rElbow: surprised ? 42 : 42, rHand: "wave",
      }, { bobY: cheer * 1.1 });

      this.cast.dad.update(3.16, 0, -2.32, cp, {
        ...idleBreath(f, 9),
        expr: surprised ? "laugh" : "warm",
        facing: 1, lookX: 0.4,
        lShoulder: surprised ? 114 : 24, lElbow: surprised ? 44 : 30, lHand: "wave",
        rShoulder: surprised ? 114 : 24, rElbow: surprised ? 44 : 30, rHand: "wave",
      }, { bobY: cheer * 0.5 });

      this.cast.dog.update(2.65, 0, -0.35, cp, {
        expr: surprised ? "bark" : "excited", tailPhase: f * 0.6, earBounce: surprised ? 0.8 : 0.2,
      }, { bobY: cheer * 0.8 });

      // Burst 42 colorful 3D Confetti pieces into the air on SURPRESA!!
      if (surprised) {
        const dt = (f - SURPRISE_F) / 30;
        this.room.confetti.forEach((cf, i) => {
          cf.mesh.visible = true;
          cf.mesh.position.set(
            2.70 + cf.vx * dt * 1.15,
            Math.max(0.05, 1.50 + cf.vy * dt - 1.35 * dt * dt),
            -1.55 + cf.vz * dt
          );
          cf.mesh.rotation.set(f * cf.rx, f * cf.ry, i);
        });
      }
    }

    // ==================== SHOT 7: FAMILY TOAST -> DAD'S SALTY CRINGE -> GUILTY CARAMELO! (f = 1495..1814) ====================
    else {
      this.room.frontDoorPivot.rotation.y = -1.1;
      const sipping = f >= DAD_SIP_F && f < DAD_CRINGE_F;
      const cringed = f >= DAD_CRINGE_F;
      const dogSeen = f >= DOG_REVEAL_F;

      // DAD FULL-BODY foreground-left (1.72, 0, -0.52): smug sip -> EXPLOSIVE FULL-BODY SALTY CRINGE!!
      const sipT = sipping ? smooth((f - DAD_SIP_F) / 22) : cringed ? 1 : 0;
      const cringeShake = cringed && f < DAD_CRINGE_F + 34 ? Math.sin(f * 1.8) * 6 : 0;
      this.cast.dad.update(1.72, 0, -0.52, cp, {
        ...idleBreath(f, 9),
        expr: cringed ? "cringe" : sipping ? "smug" : "laugh",
        facing: 1,
        lookX: 0.2,
        sweat: cringed ? 0.95 : 0,
        sparkle: cringed ? 1.0 : 0,
        bodyTilt: cringed ? -6 + cringeShake * 0.4 : 0,
        headTilt: cringed ? 10 + cringeShake : 0,
        squashY: cringed && f < DAD_CRINGE_F + 12 ? 0.89 : 1.0,
        squashX: cringed && f < DAD_CRINGE_F + 12 ? 1.11 : 1.0,
        lShoulder: cringed ? 76 : 32, lElbow: cringed ? 86 : -56, lHand: cringed ? "wave" : "fist",
        rShoulder: cringed ? 76 : lerp(48, 52, sipT),
        rElbow: cringed ? 86 : lerp(72, 118, sipT), // smooth natural arm curl bringing cup right to Dad's mouth!
        rHand: "hold",
        lHip: -8, rHip: 8,
      });

      // Dad's Salty Party Cup (with visible white salt mound!) positioned RIGHT AT Dad's right hand!
      this.dadSaltyCup.visible = true;
      this.dadSaltyCup.position.set(
        1.72 + (cringed ? 0.34 : lerp(0.32, 0.16, sipT)),
        cringed ? 1.06 : lerp(1.02, 1.24, sipT),
        -0.34
      );
      this.dadSaltyCup.rotation.z = sipping ? 0.36 * sipT : cringed ? -0.42 : 0;

      // Green-yellow comic cringe burst centered RIGHT BEHIND Dad's head!
      if (cringed && f < DAD_CRINGE_F + 48) {
        this.cast.fxCringe.visible = true;
        this.cast.fxCringe.position.set(1.72, 1.48, -0.68);
        this.cast.fxCringe.scale.setScalar(0.95 + Math.sin(f * 0.7) * 0.08);
        faceCam(this.cast.fxCringe);
      }

      // Mom FULL-BODY right of table (3.46, 0, -0.82) — toasting warmly -> cracking up laughing at Dad!
      this.cast.mom.update(3.46, 0, -0.82, cp, {
        ...idleBreath(f, 5),
        expr: cringed ? "laugh" : "touched",
        facing: -1, lookX: -0.7,
        blush: 0.65,
        lShoulder: cringed ? 48 : 56, lElbow: cringed ? 112 : 76, lHand: cringed ? "open" : "hold",
        rShoulder: 28, rElbow: 46, rHand: "open",
        lHip: -6, rHip: 6,
      });
      this.momCup.visible = true;
      this.momCup.position.set(3.16, 1.02, -0.68);

      // Hero & Sister laughing joyfully behind the Birthday Cake!
      this.cast.hero.update(2.22, 0, -2.28, cp, {
        ...idleBreath(f, 2),
        expr: cringed ? "laugh" : "grin",
        facing: -1, lookX: -0.5,
        lShoulder: cringed ? 98 : 66, lElbow: cringed ? 64 : 68, lHand: cringed ? "point" : "hold",
        rShoulder: 34, rElbow: -58, rHand: "fist",
      }, { bobY: cringed ? Math.abs(Math.sin(f * 0.5)) * 0.08 : 0 });
      this.heroCup.visible = true;
      this.heroCup.position.set(2.12, TBL_Y, -1.62);

      this.cast.sister.update(3.08, 0, -2.28, cp, {
        ...idleBreath(f, 6),
        expr: cringed ? "laugh" : "grin",
        facing: -1, lookX: -0.6,
        lShoulder: cringed ? 108 : 62, lElbow: cringed ? 56 : 64, lHand: "wave",
        rShoulder: cringed ? 108 : 34, rElbow: cringed ? 56 : -58, rHand: cringed ? "wave" : "fist",
      }, { bobY: cringed ? Math.abs(Math.sin(f * 0.55 + 1)) * 0.09 : 0 });
      this.sisCup.visible = true;
      this.sisCup.position.set(3.12, TBL_Y, -1.62);

      // Knocked-over Salt Shaker + White Spilled Salt Pile cleanly on front-left edge of Party Table!
      this.fallenSaltShaker.visible = true;
      this.fallenSaltShaker.position.set(2.34, TBL_Y + 0.06, -1.36);
      this.fallenSaltShaker.rotation.set(0.1, 0.5, Math.PI / 2);
      this.spilledSaltPile.visible = true;
      this.spilledSaltPile.position.set(2.14, TBL_Y + 0.015, -1.34);

      // CARAMEL DOG V2 sitting right beside the evidence giving the HILARIOUS GUILTY SIDE-EYE!!
      this.cast.dog.update(2.66, 0, -0.22, cp, {
        expr: dogSeen || cringed ? "guilty" : "happy",
        tailPhase: f * (dogSeen ? 0.18 : 0.45),
        earBounce: dogSeen ? -0.35 : 0.2,
        headTilt: dogSeen ? -12 : 4,
      });
    }

    return target;
  }
}
