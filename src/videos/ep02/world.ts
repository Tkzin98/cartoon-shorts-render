// Episode 2 V3 World ("Operação Festa Surpresa") — Full 3D Interior Party Diorama + Rig V3 Choreography + 3D Particle VFX!
import * as THREE from "three";
import { LIGHTS, LOOK } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { ctex } from "../bridge/paint";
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
  beatAt, camAt, clamp01, smooth, easeOut, lerp,
  BURN_HAND_F, CAN_MACRO_F, RUN_START_F, FREEZER_OPEN_F, SISTER_BLOCK_F, LECTURE_F,
  IDEA_TURN_F, SHAKER_MACRO_F, EUREKA_F, BOWL_PREP_F, ICE_IN_F, SALT_POUR_F,
  SCIENCE_ORBIT_F, THERMO_SHOW_F, THERMO_DROP_F, BATH_MACRO_F, SPIN_START_F,
  VICTORY_F, FROST_WIN_F, DOORBELL_F, LIGHTS_OFF_F, MOM_DOOR_F, SURPRISE_F,
  MOM_CLOSE_F, TOAST_F, DAD_SIP_F, DAD_CRINGE_F, DOG_REVEAL_F,
} from "./story";

/** Soft cartoon dust cloud texture for sneaker sprint & skid puffs */
function dustCloudTex(): THREE.Texture {
  return ctex("ep2DustCloud", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 12, 64, 64, 58);
    gr.addColorStop(0.0, "rgba(255, 248, 232, 0.92)");
    gr.addColorStop(0.62, "rgba(240, 224, 198, 0.65)");
    gr.addColorStop(1.0, "rgba(235, 215, 185, 0.0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
}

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
  private floorSaltPile: THREE.Mesh;
  private thermo: ThermometerRig;
  private heroCup: THREE.Group;
  private sisCup: THREE.Group;
  private momCup: THREE.Group;
  private dadSaltyCup: THREE.Group;

  // New V3 3D Particle FX: Sprint/Skid Dust Puffs & Ice-Water Splash Droplets!
  private dustPuffs: THREE.Sprite[];
  private waterDrops: THREE.Mesh[];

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

    // Build Ultra-Detailed 3D Interior Party Room V3
    this.room = makePartyRoom(kit);
    R.add(this.room.group);

    // Live Per-Frame Cast V3
    this.cast = new Ep02Cast();
    R.add(this.cast.root);

    // Dynamic Science & Party Props
    this.sodaCans = [
      makeSodaCan("#e03530", "#ffd23f", "cola1", 0.78),
      makeSodaCan("#f28c38", "#fff3db", "orange2", 0.78),
      makeSodaCan("#2e8fa8", "#a8ecff", "berry3", 0.78),
      makeSodaCan("#e03530", "#ffd23f", "cola4", 0.78),
    ];
    this.sodaCans.forEach((c) => R.add(c.group));

    this.iceBowl = makeIceSaltBowl(0.94);
    this.saltShaker = makeSaltShaker(1.08);
    this.fallenSaltShaker = makeSaltShaker(1.12);
    this.spilledSaltPile = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.19, 0.032, 14),
      new THREE.MeshLambertMaterial({ color: "#ffffff" })
    );
    this.floorSaltPile = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.24, 0.028, 16),
      new THREE.MeshLambertMaterial({ color: "#ffffff" })
    );
    this.thermo = makeThermometer3D(0.78);

    this.heroCup = makePartyCup("#e03530", false, 0.98);
    this.sisCup = makePartyCup("#8a5ec9", false, 0.98);
    this.momCup = makePartyCup("#f26b8a", false, 0.98);
    this.dadSaltyCup = makePartyCup("#2e8fa8", true, 1.08);

    R.add(
      this.iceBowl.group,
      this.saltShaker,
      this.fallenSaltShaker,
      this.spilledSaltPile,
      this.floorSaltPile,
      this.thermo.group,
      this.heroCup,
      this.sisCup,
      this.momCup,
      this.dadSaltyCup
    );

    // 10 Soft 3D Sprint/Skid Dust Puffs (NOINK!)
    const dTex = dustCloudTex();
    this.dustPuffs = [];
    for (let i = 0; i < 10; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: dTex, transparent: true, opacity: 0.78, depthWrite: false })
      );
      sp.layers.set(NOINK);
      sp.renderOrder = 4;
      sp.visible = false;
      R.add(sp);
      this.dustPuffs.push(sp);
    }

    // 16 Glossy 3D Cyan-White Water Splash Droplets (NOINK!)
    const dropMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.85, 1.85, 2.35),
      transparent: true,
      opacity: 0.9,
    });
    this.waterDrops = [];
    for (let i = 0; i < 16; i++) {
      const dr = new THREE.Mesh(new THREE.SphereGeometry(0.026 + (i % 3) * 0.008, 8, 6), dropMat);
      dr.layers.set(NOINK);
      dr.visible = false;
      R.add(dr);
      this.waterDrops.push(dr);
    }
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

    const bright = lerp(1.0, 0.30, dimFactor);
    this.sun.color.set(dimFactor > 0.3 ? "#ffb970" : "#fff4e4");
    this.sun.intensity = preset.sunI * 0.85 * bright;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.02;

    this.hemi.color.set(dimFactor > 0.3 ? "#4b4a85" : "#fff5e6");
    this.hemi.groundColor.set(dimFactor > 0.3 ? "#2b2442" : "#a88f75");
    this.hemi.intensity = lerp(0.75, 0.38, dimFactor);

    this.room.ceilingLight.intensity = lerp(1.9, 0.22, dimFactor);

    // Smoothly fade sunbeams when interior lights turn off for candlelit hiding!
    this.room.sunbeams.forEach((sb) => {
      const op = lerp(0.18, 0.0, dimFactor);
      sb.visible = op > 0.01;
      (sb.material as THREE.MeshBasicMaterial).opacity = op;
    });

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

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const beat = beatAt(f);
    const c = camAt(f);
    cam.position.set(...c.pos);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
    const target = new THREE.Vector3(...c.look);
    cam.lookAt(target);
    if (c.roll !== 0) cam.rotateZ(c.roll);
    cam.updateMatrixWorld();

    // Candlelit dimming during "Luzes apagadas, velas acesas" (1315..1419), explodes back warm gold at SURPRISE_F (1420)!
    let dim = 0;
    if (f >= LIGHTS_OFF_F && f < SURPRISE_F) {
      dim = smooth((f - LIGHTS_OFF_F) / 10);
    } else if (f >= SURPRISE_F && f < TOAST_F) {
      dim = 1 - smooth((f - SURPRISE_F) / 10) * 0.84;
    }
    this.applyInteriorLight(beat.light, dim, beat.sunAz, beat.sunEl, cam.position, target);
    scene.fog = this.fog;
    scene.background = null;

    // ---- Continuous ambient room animations (balloons bobbing, clock ticking, candle flames flickering!) ----
    for (const b of this.room.balloons) {
      b.mesh.position.y = b.baseY + Math.sin(f * 0.08 + b.phase) * 0.09;
      b.mesh.rotation.z = Math.sin(f * 0.055 + b.phase) * 0.09;
    }
    this.room.clockMin.rotation.z = -0.3 - (f / 1815) * 0.55;
    this.room.clockSec.rotation.z = -(f * 0.16);

    const candlesLit = f >= LIGHTS_OFF_F - 35;
    this.room.cakeRig.candleLight.intensity = candlesLit
      ? (dim > 0.3 ? 4.2 : 1.7) + Math.sin(f * 0.65) * 0.3
      : 0.45;
    this.room.cakeRig.flames.forEach((fl, i) => {
      fl.visible = true;
      const sc = (candlesLit ? 1.05 : 0.65) + Math.sin(f * 0.55 + i * 1.4) * 0.18;
      fl.scale.set(0.95, sc, 0.95);
      fl.rotation.z = Math.sin(f * 0.42 + i) * 0.14;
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
    this.saltShaker.scale.setScalar(1.08);
    this.fallenSaltShaker.visible = false;
    this.spilledSaltPile.visible = false;
    this.floorSaltPile.visible = false;
    this.thermo.group.visible = false;
    this.heroCup.visible = false;
    this.sisCup.visible = false;
    this.momCup.visible = false;
    this.dadSaltyCup.visible = false;

    this.dustPuffs.forEach((d) => (d.visible = false));
    this.waterDrops.forEach((w) => (w.visible = false));

    this.cast.fxBadX.visible = false;
    this.cast.fxBulb.visible = false;
    this.cast.fxHeart.visible = false;
    this.cast.fxCringe.visible = false;

    const cp = cam.position;
    const faceCam = (mesh: THREE.Object3D) => {
      mesh.rotation.set(0, Math.atan2(cp.x - mesh.position.x, cp.z - mesh.position.z), 0);
    };
    const lip = LIP_ENV[Math.min(LIP_ENV.length - 1, Math.max(0, f))] ?? 0;

    // Default hide characters offscreen unless placed in active beat
    this.cast.hero.update(0, 0, 0, cp, {}, { visible: false });
    this.cast.sister.update(0, 0, 0, cp, {}, { visible: false });
    this.cast.mom.update(4.4, 0, -4.4, cp, {}, { visible: false });
    this.cast.dad.update(1.4, 0, -1.6, cp, {}, { visible: false });
    this.cast.dog.update(0, 0, 0, cp, {}, { visible: false });

    const ISL_X = -1.10, ISL_Y = 0.72, ISL_Z = -1.32;
    const TBL_Y = 0.72;
    const canX = [-1.44, -1.21, -0.98, -0.75];

    // Helper: place 4 steaming hot cans on island
    const showHotCans = (scale = 0.78) => {
      this.sodaCans.forEach((sc, i) => {
        sc.group.visible = true;
        sc.group.scale.setScalar(scale);
        sc.group.position.set(canX[i], ISL_Y, ISL_Z + (i % 2) * 0.12);
        sc.steamGroup.visible = true;
        sc.steamGroup.position.y = Math.sin(f * 0.28 + i * 1.3) * 0.04;
        sc.steamGroup.rotation.y = f * 0.1 + i;
      });
    };

    // ==================== BEATS 1A & 1B: WIDE SWOOP -> BURNT HAND COMEDY GAG! (f = 0..188) ====================
    if (f < CAN_MACRO_F) {
      showHotCans(0.80);
      const burnt = f >= BURN_HAND_F;
      const reachT = f < BURN_HAND_F ? smooth((f - 102) / 38) : 0;
      const burnAge = f - BURN_HAND_F;
      const burnRecoil = burnt ? easeOut(burnAge / 10) : 0;
      const burnJump = burnt && burnAge < 16 ? Math.sin((burnAge / 16) * Math.PI) * 0.14 : 0;
      const capPop = burnt ? Math.max(0.22, (1 - clamp01(burnAge / 28)) * 0.95) : f >= 60 ? 0.15 : 0;
      const wave = Math.sin(f * 0.72);
      const hb = idleBreath(f, 1);

      const hx = lerp(-1.86, -1.72, reachT) - burnRecoil * 0.24;
      const hz = lerp(-0.84, -0.92, reachT) + burnRecoil * 0.14;

      this.cast.hero.update(hx, 0, hz, cp, {
        ...hb,
        expr: burnt ? "panic" : f >= 75 ? "shock" : "curious",
        facing: 1,
        lookX: burnt ? 0.45 : 0.85,
        lookY: burnt ? -0.1 : 0.28,
        mouthOpen: burnt ? 0.85 : lip * 0.5,
        sweat: burnt ? 1.0 : f >= 55 ? 0.45 : 0,
        sweatPhase: f * 0.18,
        sparkle: burnt ? 0.95 : 0,
        capPop,
        handRed: burnt ? "right" : undefined,
        bodyTilt: burnt ? -10 + wave * 4 : lerp(-2, 13, reachT),
        headTilt: burnt ? -8 + wave * 5 : lerp(0, 8, reachT),
        squashY: burnt && burnAge < 12 ? 1.09 : hb.squashY,
        squashX: burnt && burnAge < 12 ? 0.92 : hb.squashX,
        lShoulder: burnt ? 78 - wave * 12 : 34,
        lElbow: burnt ? 72 : 42,
        lHand: burnt ? "wave" : "open",
        rShoulder: burnt ? 108 + wave * 20 : lerp(48, 86, reachT),
        rElbow: burnt ? 78 + wave * 18 : lerp(58, 22, reachT),
        rHand: burnt ? "wave" : "point",
        lHip: burnt ? -14 : -7,
        rHip: burnt ? 14 : 7,
      }, { bobY: burnJump });

      // Sister dashes in from right pointing frantically at the ticking wall clock!
      const sisRunT = smooth((f - 28) / 36);
      const sx = lerp(0.75, -0.34, sisRunT);
      const sisPose = sisRunT < 0.95 ? walkCyclePose(f * 0.48, 0.95, -1) : idleBreath(f, 4);
      this.cast.sister.update(sx, 0, -0.82, cp, {
        ...sisPose,
        expr: burnt ? "shock" : "panic",
        facing: -1,
        lookX: -0.75,
        lookY: f < 95 ? -0.35 : 0.15,
        sweat: burnt ? 0.7 : 0.35,
        sweatPhase: f * 0.15 + 1.2,
        hairSway: sisRunT < 0.95 ? 20 : Math.sin(f * 0.35) * 9,
        lShoulder: burnt ? 62 : 95,
        lElbow: burnt ? 112 : 42,
        lHand: burnt ? "open" : "point",
        rShoulder: burnt ? 62 : 42,
        rElbow: burnt ? 112 : -55,
        rHand: burnt ? "open" : "fist",
      }, { bobY: sisRunT < 0.95 ? Math.abs(Math.sin(f * 0.48)) * 0.07 : 0 });

      this.cast.dog.update(-1.08, 0, 0.02, cp, {
        expr: burnt ? "bark" : "curious",
        tailPhase: f * 0.45,
        tailBlur: burnt,
        earBounce: Math.sin(f * 0.32) * 0.5,
        headTilt: burnt ? -10 : 12,
      }, { bobY: burnt ? Math.abs(Math.sin(f * 0.5)) * 0.06 : 0 });
    }

    // ==================== BEAT 1C: TIGHT MACRO ON 4 STEAMING HOT CANS + PANICKED HERO! (f = 189..230) ====================
    else if (f < RUN_START_F) {
      showHotCans(0.84);
      const w = Math.sin(f * 0.85);
      this.cast.hero.update(-1.10, 0, -1.98, cp, {
        ...idleBreath(f, 2),
        expr: "panic",
        facing: 0,
        lookX: 0,
        lookY: 0.32,
        mouthOpen: 0.85,
        sweat: 1.0,
        sweatPhase: f * 0.22,
        sparkle: 0.9,
        capPop: 0.38 + Math.abs(w) * 0.18,
        handRed: "right",
        crouch: 0.18,
        bodyTilt: w * 4,
        lShoulder: 76, lElbow: 92, lHand: "wave",
        rShoulder: 102 + w * 14, rElbow: 86 - w * 12, rHand: "wave",
      });
    }

    // ==================== BEAT 2A: LOW SIDEWAYS TRACKING RUN + 3D DUST PUFFS! (f = 231..323) ====================
    else if (f < SISTER_BLOCK_F) {
      const t = smooth((f - RUN_START_F) / 88);
      const heroX = lerp(-1.45, -3.72, t);
      const heroZ = lerp(-1.02, -2.02, t);
      const runPhase = f * 0.54;
      const runP = walkCyclePose(runPhase, 1.2, -1);

      // Hinged Freezer Door begins swinging open with icy cyan glow as Hero nears!
      const openAmt = smooth((f - FREEZER_OPEN_F) / 28);
      this.room.freezerDoorPivot.rotation.y = -openAmt * 1.45;
      this.room.freezerGlow.intensity = openAmt * 3.4;

      // Forearms curled INWARD (negative elbowDeg!) hugging the two hot soda cans tightly against his chest!
      this.cast.hero.update(heroX, 0, heroZ, cp, {
        ...runP,
        expr: "determined",
        facing: -1,
        lookX: -0.75,
        mouthOpen: 0.45,
        sweat: 0.65,
        sweatPhase: f * 0.2,
        capPop: Math.abs(Math.sin(runPhase)) * 0.14,
        bodyTilt: -10,
        lShoulder: 16, lElbow: -84, lHand: "hold",
        rShoulder: 16, rElbow: -84, rHand: "hold",
      }, { bobY: Math.abs(Math.sin(runPhase)) * 0.10 });

      // 2 steaming cans cradled snugly right inside Hero's folded arms!
      for (let i = 0; i < 2; i++) {
        this.sodaCans[i].group.visible = true;
        this.sodaCans[i].group.scale.setScalar(0.62);
        this.sodaCans[i].group.position.set(heroX - 0.10 + i * 0.18, 0.58 + Math.abs(Math.sin(runPhase)) * 0.08, heroZ + 0.18);
        this.sodaCans[i].group.rotation.z = 0.12;
        this.sodaCans[i].steamGroup.visible = true;
      }

      // 3D Cartoon Sneaker Sprint Dust Puffs visibly billowing right behind Hero's running heels!
      for (let i = 0; i < 6; i++) {
        const puff = this.dustPuffs[i];
        const ph = ((f - RUN_START_F) * 0.095 + i * 0.17) % 1;
        puff.visible = true;
        puff.position.set(
          heroX + 0.34 + ph * 0.82,
          0.26 + ph * 0.48 + Math.sin(i * 2.1) * 0.06,
          heroZ + 0.12 + (i % 2 === 0 ? 0.10 : -0.08)
        );
        const sc = 0.32 + ph * 0.48;
        puff.scale.set(sc, sc * 0.85, 1);
        (puff.material as THREE.SpriteMaterial).opacity = (1 - ph) * 0.78;
      }

      // Caramelo bounding energetically on all 4 legs right alongside Hero!
      const dogX = lerp(-0.95, -3.10, t);
      const dogZ = lerp(-0.25, -1.18, t);
      this.cast.dog.update(dogX, 0, dogZ, cp, {
        expr: "excited",
        walkPhase: f * 0.62,
        tailPhase: f * 0.75,
        tailBlur: true,
        earBounce: Math.sin(f * 0.62) * 0.6,
        headTilt: 6,
      }, { flipX: false, bobY: Math.abs(Math.sin(f * 0.62)) * 0.09 });
    }

    // ==================== BEATS 2B & 2C: SISTER SKIDS IN BLOCKING FREEZER -> LECTURE TWO-SHOT! (f = 324..485) ====================
    else if (f < IDEA_TURN_F) {
      const lecturing = f >= LECTURE_F;
      const skidT = easeOut((f - SISTER_BLOCK_F) / 16);

      // Freezer open with glowing cyan interior & wispy mist!
      const openAmt = 1.0 - smooth((f - 375) / 30) * 0.38;
      this.room.freezerDoorPivot.rotation.y = -openAmt * 1.48;
      this.room.freezerGlow.intensity = openAmt * 3.4;
      this.room.freezerMist.forEach((sp, i) => {
        sp.visible = true;
        const ph = (f * 0.045 + i * 0.17) % 1;
        sp.position.set(-0.24 + (i % 3) * 0.24, 1.94 - ph * 0.48, 0.36 + ph * 0.62);
        const sc = 0.44 + ph * 0.68;
        sp.scale.set(sc, sc * 0.82, 1);
        (sp.material as THREE.SpriteMaterial).opacity = (1 - ph) * 0.56;
      });

      // Sister SKIDS in blocking the freezer door -> ponytail whips -> then lectures emphatically!
      const sx = lerp(-3.35, -4.58, skidT);
      const sz = lerp(-1.60, -2.14, skidT);
      const skidAge = f - SISTER_BLOCK_F;
      const hairSway =
        skidAge < 18
          ? lerp(28, -22, skidT)
          : skidAge < 34
          ? Math.sin((skidAge - 18) * 0.45) * 14 * (1 - (skidAge - 18) / 16)
          : Math.sin(f * 0.22) * 5;
      const gWave = Math.sin(f * 0.38);

      this.cast.sister.update(sx, 0, sz, cp, {
        ...idleBreath(f, 5),
        expr: lecturing ? "explain" : "stern",
        facing: 1,
        lookX: 0.75,
        mouthOpen: lecturing ? lip * 0.92 : 0.45,
        hairSway,
        bodyTilt: skidAge < 18 ? lerp(15, -5, skidT) : gWave * 3,
        headTilt: lecturing ? gWave * 5 : -4,
        lShoulder: lecturing ? 78 + gWave * 14 : 92,
        lElbow: lecturing ? 54 - gWave * 10 : 14,
        lHand: lecturing ? "open" : "wave",
        rShoulder: lecturing ? 84 - gWave * 12 : 84,
        rElbow: lecturing ? 66 + gWave * 14 : 26,
        rHand: "point",
        lHip: skidAge < 18 ? -26 : -8,
        rHip: skidAge < 18 ? 22 : 8,
        lKnee: skidAge < 18 ? 16 : 0,
      });

      // 3D Sneaker Skid Dust Cloud puffing around Sister's feet!
      if (skidAge >= 0 && skidAge < 26) {
        const dt = skidAge / 26;
        for (let i = 0; i < 6; i++) {
          const puff = this.dustPuffs[i];
          puff.visible = true;
          const ang = (i / 6) * Math.PI;
          puff.position.set(
            sx + 0.24 + Math.cos(ang) * (0.18 + dt * 0.55),
            0.16 + dt * 0.36 + (i % 2) * 0.08,
            sz + 0.14 + Math.sin(ang) * 0.22
          );
          const sc = 0.28 + dt * 0.48;
          puff.scale.set(sc, sc * 0.85, 1);
          (puff.material as THREE.SpriteMaterial).opacity = (1 - dt) * 0.78;
        }
      }

      // Hero recoils cleanly right (hx = -3.44) with snug cradling arms -> then visibly SLUMPS during Sister's lecture!
      const recoilT = easeOut((f - SISTER_BLOCK_F) / 14);
      const slumpT = lecturing ? smooth((f - LECTURE_F) / 28) : 0;
      const hx = lerp(-3.68, -3.44, recoilT);
      const hz = lerp(-2.02, -1.94, recoilT);
      this.cast.hero.update(hx, 0, hz, cp, {
        ...idleBreath(f, 2),
        expr: lecturing ? "think" : "panic",
        facing: -1,
        lookX: -0.75,
        lookY: lecturing ? 0.22 : 0,
        sweat: lecturing ? 0.45 : 0.9,
        sweatPhase: f * 0.18,
        capPop: skidAge < 22 ? (1 - skidAge / 22) * 0.72 : 0,
        crouch: slumpT * 0.28,
        bodyTilt: lecturing ? -5 * slumpT : 9 * (1 - recoilT * 0.5),
        headTilt: lecturing ? -9 * slumpT : 6,
        lShoulder: 16, lElbow: -82, lHand: "hold",
        rShoulder: 16, rElbow: -82, rHand: "hold",
        lHip: -8, rHip: 8,
      });

      // Hot cans cradled right inside Hero's folded arms!
      for (let i = 0; i < 2; i++) {
        this.sodaCans[i].group.visible = true;
        this.sodaCans[i].group.scale.setScalar(0.60);
        this.sodaCans[i].group.position.set(hx - 0.10 + i * 0.18, 0.58 - slumpT * 0.10, hz + 0.18);
        this.sodaCans[i].steamGroup.visible = true;
      }

      // Bold Red X slammed cleanly over open freezer!
      if (f >= SISTER_BLOCK_F + 6 && f < LECTURE_F + 24) {
        const pop = Math.min(1.0, 0.35 + (f - (SISTER_BLOCK_F + 6)) * 0.16);
        this.cast.fxBadX.visible = true;
        this.cast.fxBadX.position.set(-4.85, 2.04, -2.72);
        this.cast.fxBadX.scale.setScalar(pop);
        faceCam(this.cast.fxBadX);
      }

      this.cast.dog.update(-3.12, 0, -1.08, cp, { expr: "curious", tailPhase: f * 0.26, headTilt: -10 });
    }

    // ==================== BEATS 3A & 3B: HERO TURNS -> SALT SHAKER MACRO -> EUREKA CRASH-ZOOM! (f = 486..625) ====================
    else if (f < BOWL_PREP_F) {
      const eureka = f >= EUREKA_F;
      const eAge = f - EUREKA_F;
      const eJump = eureka && eAge < 16 ? Math.sin((eAge / 16) * Math.PI) * 0.12 : 0;
      const hb = idleBreath(f, 3);

      this.cast.hero.update(-1.84, 0, -0.85, cp, {
        ...hb,
        expr: eureka ? "idea" : f < 520 ? "confident" : "think",
        facing: 1,
        lookX: eureka ? 0.15 : 0.85,
        lookY: eureka ? -0.15 : 0.20,
        mouthOpen: eureka ? 0.65 : lip * 0.7,
        sparkle: eureka ? 1.0 : 0,
        capPop: eureka ? Math.max(0.08, (1 - clamp01(eAge / 22)) * 0.55) : 0,
        headTilt: eureka ? -6 : 7,
        bodyTilt: eureka ? -4 : 3,
        squashY: eureka && eAge < 12 ? 1.08 : hb.squashY,
        squashX: eureka && eAge < 12 ? 0.93 : hb.squashX,
        lShoulder: 34, lElbow: -58, lHand: "fist",
        rShoulder: eureka ? 116 : 48,
        rElbow: eureka ? 58 : 114,
        rHand: eureka ? "point" : "fist",
        lHip: -7, rHip: 7,
      }, { bobY: eJump });

      this.cast.sister.update(-0.34, 0, -0.85, cp, {
        ...idleBreath(f, 7),
        expr: eureka ? "grin" : "curious",
        facing: -1, lookX: -0.7,
        lShoulder: eureka ? 58 : 36, lElbow: eureka ? 76 : 52, lHand: "open",
        rShoulder: 34, rElbow: -60, rHand: "fist",
      });

      // Hero Salt Shaker gleaming & hopping excitedly on the quartz island!
      this.saltShaker.visible = true;
      const bounce = f >= SHAKER_MACRO_F ? Math.abs(Math.sin((f - SHAKER_MACRO_F) * 0.36)) * 0.05 : 0;
      this.saltShaker.scale.setScalar(f >= SHAKER_MACRO_F && !eureka ? 1.24 : 1.08);
      this.saltShaker.position.set(ISL_X, ISL_Y + bounce, ISL_Z + 0.08);
      this.saltShaker.rotation.y = f * 0.10;

      // Glowing Golden Idea Lightbulb right above Hero's red cap (perfectly framed in Beat 3B!)
      if (eureka) {
        const sc = 0.62 + Math.sin(eAge * 0.35) * 0.08;
        this.cast.fxBulb.visible = true;
        this.cast.fxBulb.position.set(-1.84, 1.90 + eJump, -0.82);
        this.cast.fxBulb.scale.setScalar(sc);
        faceCam(this.cast.fxBulb);
      }

      this.cast.dog.update(-1.08, 0, -0.04, cp, { expr: "excited", tailPhase: f * 0.45, headTilt: 10 });
    }

    // ==================== BEATS 4A-4D: ICE SPLASH -> SALT POUR -> 3D ORBIT THERMOMETER -> FROST MACRO! (f = 626..1091) ====================
    else if (f < SPIN_START_F) {
      const inPrep = f < SALT_POUR_F;
      const pouring = f >= SALT_POUR_F && f < 830;
      const showThermo = f >= THERMO_SHOW_F && f < BATH_MACRO_F;
      const inMacro = f >= BATH_MACRO_F;

      this.iceBowl.group.visible = true;
      this.iceBowl.group.position.set(ISL_X, ISL_Y, ISL_Z);

      // Ice cubes rain into the bowl with 3D water splash droplets!
      const hasIce = f >= ICE_IN_F;
      this.iceBowl.iceCubes.forEach((cube, i) => {
        cube.visible = hasIce;
        const drop = smooth((f - (ICE_IN_F + (i % 6) * 2)) / 9);
        cube.position.y = lerp(0.88, 0.285 + (i % 2) * 0.02 + Math.sin(f * 0.20 + i) * 0.016, drop);
        cube.rotation.y = f * 0.05 + i;
      });

      // Explosive 3D Water Splash Droplets leaping from bowl rim when ice cubes plunge in (f = 682..716)!
      if (f >= ICE_IN_F + 4 && f < SALT_POUR_F + 14) {
        this.waterDrops.forEach((dr, i) => {
          const ph = ((f - (ICE_IN_F + 4)) * 0.075 + (i % 5) * 0.14) % 1;
          const a = (i / 16) * Math.PI * 2 + 0.3;
          dr.visible = ph < 0.92;
          dr.position.set(
            ISL_X + Math.cos(a) * (0.14 + ph * 0.42),
            ISL_Y + 0.28 + ph * 0.56 - ph * ph * 0.62,
            ISL_Z + Math.sin(a) * (0.14 + ph * 0.42)
          );
          const sc = (1 - ph) * 1.1;
          dr.scale.setScalar(Math.max(0.2, sc));
        });
      }

      // 3 Soda cans swirling cleanly in the icy brine bath + frost creeping onto cans!
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + f * (inMacro ? 0.08 : 0.035);
        this.sodaCans[i].group.visible = true;
        this.sodaCans[i].group.position.set(ISL_X + Math.cos(a) * 0.17, ISL_Y + 0.15, ISL_Z + Math.sin(a) * 0.17);
        this.sodaCans[i].group.rotation.set(0.2 * Math.sin(a), a, 0.2 * Math.cos(a));
        this.sodaCans[i].frostGroup.visible = f >= 925;
      }

      // Hero left of sleek island (-1.82, 0, -0.78) — clean front depth so arms NEVER clip behind steel bowl!
      const shakePour = pouring ? Math.sin(f * 0.95) * 14 : 0;
      const gExplain = Math.sin(f * 0.32);
      this.cast.hero.update(-1.82, 0, -0.78, cp, {
        ...idleBreath(f, 2),
        expr: showThermo ? "explain" : inMacro ? "grin" : "determined",
        facing: 1,
        lookX: 0.72,
        lookY: showThermo ? -0.22 : 0.26,
        mouthOpen: f >= SCIENCE_ORBIT_F ? lip * 0.85 : 0.25,
        bodyTilt: pouring ? 10 + Math.sin(f * 0.95) * 2.5 : showThermo ? gExplain * 3 : 5,
        lShoulder: 36, lElbow: -56, lHand: "fist",
        rShoulder: pouring ? 104 + shakePour * 0.45 : 84 + gExplain * 10,
        rElbow: pouring ? 50 - shakePour * 0.35 : 74 - gExplain * 8,
        rHand: pouring ? "hold" : "point",
        lHip: -7, rHip: 7,
      });

      // Sister stands slightly further right during 4A macro so her face never gets awkwardly half-cropped on border!
      this.cast.sister.update(inPrep ? -0.05 : -0.38, 0, -0.78, cp, {
        ...idleBreath(f, 5),
        expr: f >= 900 ? "idea" : "curious",
        facing: -1,
        lookX: -0.72,
        lookY: showThermo ? -0.22 : 0.26,
        sparkle: f >= 900 ? 0.75 : 0,
        hairSway: Math.sin(f * 0.18) * 5,
        bodyTilt: -4,
        lShoulder: 56, lElbow: 78, lHand: "open",
        rShoulder: 34, rElbow: -60, rHand: "fist",
        lHip: -6, rHip: 6,
      });

      // Vigorous inverted Salt Shaker gripped right at Hero's outstretched pouring hand!
      if (pouring) {
        this.saltShaker.visible = true;
        this.saltShaker.scale.setScalar(1.16);
        this.saltShaker.position.set(-1.32, 1.24 + Math.sin(f * 0.95) * 0.045, -1.04);
        this.saltShaker.rotation.set(0.14, 0, -2.30 + Math.sin(f * 0.95) * 0.16);
        this.iceBowl.saltParticles.forEach((pt, i) => {
          pt.visible = true;
          const ph = ((f - SALT_POUR_F) * 0.13 + i * 0.13) % 1;
          pt.position.set(
            -0.12 + ph * 0.14 + Math.sin(i * 2.3) * 0.08,
            lerp(0.74, 0.26, ph),
            Math.cos(i * 1.9) * (0.04 + ph * 0.12)
          );
        });
      }

      // Giant 3D Science Thermometer dropping from +30°C red -> -8°C glowing cyan during 3D orbit (100% synced to HUD!)
      if (showThermo) {
        const pop = easeOut((f - THERMO_SHOW_F) / 14);
        this.thermo.group.visible = true;
        this.thermo.group.scale.setScalar(0.76);
        this.thermo.group.position.set(ISL_X, lerp(2.75, 1.38, pop), ISL_Z + 0.14);
        faceCam(this.thermo.group);
        const dropT = smooth((f - THERMO_DROP_F) / 100) * 0.94;
        this.thermo.setTemp(lerp(0.96, 0.08, dropT));
      }

      // Glowing Cyan Supercooled Energy Rings pulsing upward!
      if (f >= 905) {
        this.iceBowl.coldRings.forEach((ring, idx) => {
          ring.visible = true;
          const ph = ((f - 905) * 0.085 + idx * 0.33) % 1;
          ring.position.y = 0.28 + ph * 0.48;
          const sc = 0.68 + ph * 0.54;
          ring.scale.set(sc, sc, 1);
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.85;
        });
      }

      this.cast.dog.update(-1.08, 0, -0.02, cp, { expr: "excited", tailPhase: f * 0.5, tailBlur: f >= 900, headTilt: -8 });
    }

    // ==================== BEATS 5A & 5B: DUTCH TURBO SPIN MONTAGE -> HEROIC UPWARD VICTORY LEAP! (f = 1092..1271) ====================
    else if (f < DOORBELL_F) {
      const won = f >= FROST_WIN_F;
      const inVictoryBeat = f >= VICTORY_F;
      const spinA = (f - SPIN_START_F) * 0.52;

      this.iceBowl.group.visible = true;
      this.iceBowl.group.position.set(ISL_X, ISL_Y, ISL_Z);
      this.iceBowl.iceCubes.forEach((cube, i) => {
        cube.visible = true;
        const a = (i / 18) * Math.PI * 2 + spinA * 0.6;
        const r = i < 6 ? 0.14 : 0.28;
        cube.position.set(Math.cos(a) * r, 0.29 + Math.sin(f * 0.35 + i) * 0.018, Math.sin(a) * r);
      });
      this.iceBowl.coldRings.forEach((ring, idx) => {
        ring.visible = true;
        const ph = ((f - SPIN_START_F) * 0.10 + idx * 0.33) % 1;
        ring.position.y = 0.28 + ph * 0.52;
        ring.scale.setScalar(0.68 + ph * 0.58);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.88;
      });

      // Spraying 3D Water Splash Droplets during turbo spin (Beat 5A)!
      if (!inVictoryBeat) {
        this.waterDrops.forEach((dr, i) => {
          const ph = ((f - SPIN_START_F) * 0.11 + i * 0.19) % 1;
          const a = spinA * 0.7 + (i / 16) * Math.PI * 2;
          dr.visible = true;
          dr.position.set(
            ISL_X + Math.cos(a) * (0.28 + ph * 0.34),
            ISL_Y + 0.30 + ph * 0.42 - ph * ph * 0.48,
            ISL_Z + Math.sin(a) * (0.28 + ph * 0.34)
          );
          dr.scale.setScalar(Math.max(0.25, 1 - ph));
        });
      }

      // Thermometer plunging to -10°C cyan during 5A (scaled & positioned with clean gap below top HUD!)
      if (!inVictoryBeat) {
        this.thermo.group.visible = true;
        this.thermo.group.scale.setScalar(0.72);
        this.thermo.group.position.set(ISL_X, 1.32, ISL_Z + 0.12);
        faceCam(this.thermo.group);
        this.thermo.setTemp(lerp(0.14, 0.05, smooth((f - SPIN_START_F) / 65)));
      }

      const sw = Math.sin(f * 0.72);
      const jump = won ? Math.abs(Math.sin((f - FROST_WIN_F) * 0.45)) * 0.15 : 0;
      const hx = inVictoryBeat ? -1.66 : -1.84;
      const sx = inVictoryBeat ? -0.54 : -0.36;

      this.cast.hero.update(hx, 0, -0.78, cp, {
        ...idleBreath(f, 1),
        expr: won ? "laugh" : "determined",
        facing: 1, lookX: won ? 0.25 : 0.65,
        sparkle: won ? 1.0 : 0,
        capPop: won ? jump * 2.2 : 0,
        bodyTilt: won ? -4 : 9 + sw * 4,
        squashY: won ? 1 + jump * 0.65 : 1,
        squashX: won ? 1 - jump * 0.28 : 1,
        lShoulder: won ? 114 : 62 + sw * 20, lElbow: won ? 56 : 72, lHand: won ? "thumbsUp" : "hold",
        rShoulder: won ? 108 : 66 - sw * 20, rElbow: won ? 64 : 66, rHand: "hold",
        lHip: won ? -14 : -8, rHip: won ? 14 : 8,
      }, { bobY: jump });

      this.cast.sister.update(sx, 0, -0.78, cp, {
        ...idleBreath(f, 4),
        expr: won ? "laugh" : "grin",
        facing: -1, lookX: won ? -0.25 : -0.65,
        sparkle: won ? 0.95 : 0,
        hairSway: won ? Math.sin(f * 0.5) * 14 : sw * 12,
        bodyTilt: won ? 4 : -9 - sw * 4,
        squashY: won ? 1 + jump * 0.6 : 1,
        lShoulder: won ? 108 : 66 + sw * 20, lElbow: won ? 64 : 66, lHand: "hold",
        rShoulder: won ? 116 : 62 - sw * 20, rElbow: won ? 54 : 72, rHand: won ? "wave" : "hold",
        lHip: won ? -12 : -7, rHip: won ? 12 : 7,
      }, { bobY: jump * 0.92 });

      for (let i = 0; i < 2; i++) {
        this.sodaCans[i].group.visible = true;
        this.sodaCans[i].frostGroup.visible = true;
        if (!won) {
          const a = spinA + i * Math.PI;
          this.sodaCans[i].group.position.set(ISL_X + Math.cos(a) * 0.18, ISL_Y + 0.18, ISL_Z + Math.sin(a) * 0.18);
          this.sodaCans[i].group.rotation.y = a * 2;
        } else {
          // Sparkling frosted cans gripped RIGHT INSIDE Hero & Sister's raised hands!
          this.sodaCans[i].group.scale.setScalar(0.84);
          this.sodaCans[i].group.position.set(i === 0 ? -1.36 : -0.82, 1.12 + jump, -0.72);
          this.sodaCans[i].group.rotation.set(0, f * 0.15, i === 0 ? -0.18 : 0.18);
        }
      }

      this.cast.dog.update(-1.08, 0, -0.02, cp, {
        expr: won ? "bark" : "excited",
        tailPhase: f * 0.85,
        tailBlur: true,
        earBounce: won ? 0.8 : 0.35,
      }, { bobY: jump * 0.78 });
    }

    // ==================== BEATS 6A, 6B, 6C: CANDLELIT CROUCHING HIDERS -> DOOR REVEAL -> CONFETTI SURPRESA -> MOM CLOSE-UP! ====================
    else if (f < TOAST_F) {
      const momDoor = f >= MOM_DOOR_F;
      const surprised = f >= SURPRISE_F;
      const momClose = f >= MOM_CLOSE_F;

      // Hinged Red Front Entry Door swings wide open smoothly!
      const doorOpen = smooth((f - (MOM_DOOR_F - 8)) / 22);
      this.room.frontDoorPivot.rotation.y = -doorOpen * 1.48;

      // Mom steps through open red door in 6B -> arrives in warm party room for 6C!
      const walkDoorT = smooth((f - MOM_DOOR_F) / 30);
      const momX = surprised ? (momClose ? 3.68 : 3.84) : lerp(4.36, 4.10, walkDoorT);
      const momZ = surprised ? -1.25 : lerp(-4.22, -3.12, walkDoorT);
      const momMoving = !surprised && walkDoorT < 0.95;
      const momMotion = momMoving ? walkCyclePose(f * 0.38, 0.85, -1) : idleBreath(f, 8);
      this.cast.mom.update(momX, 0, momZ, cp, {
        ...momMotion,
        expr: surprised ? "touched" : momDoor ? "curious" : "warm",
        facing: -1,
        lookX: momClose ? -0.15 : -0.38,
        blush: surprised ? 0.92 : 0.2,
        sparkle: surprised ? 1.0 : 0,
        hairSway: momMoving ? 10 : Math.sin(f * 0.15) * 3,
        lShoulder: surprised ? 54 : momMotion.lShoulder,
        lElbow: surprised ? 124 : momMotion.lElbow,
        lHand: "open",
        rShoulder: surprised ? 54 : momMotion.rShoulder,
        rElbow: surprised ? 124 : momMotion.rElbow,
        rHand: "open",
      }, { visible: f >= MOM_DOOR_F - 6 });

      // Floating warm pink heart right above Mom's hair (cleanly framed in BOTH wide & Mom close-up!)
      if (surprised) {
        this.cast.fxHeart.visible = true;
        this.cast.fxHeart.position.set(momX, (momClose ? 1.84 : 1.98) + Math.sin((f - SURPRISE_F) * 0.22) * 0.05, momZ + 0.08);
        this.cast.fxHeart.scale.setScalar((momClose ? 0.56 : 0.68) + Math.sin((f - SURPRISE_F) * 0.28) * 0.07);
        faceCam(this.cast.fxHeart);
      }

      // Physical Hiding Crouch behind Party Table (6A) -> EXPLOSIVE POP-UP JUMP on SURPRESA (6C)!
      const hideCrouch = surprised
        ? 1 - easeOut((f - SURPRISE_F) / 8)
        : smooth((f - (LIGHTS_OFF_F - 6)) / 14);
      const popJump = surprised ? Math.abs(Math.sin((f - SURPRISE_F) * 0.48)) * 0.16 : 0;

      // Cleanly spaced around Birthday Cake so ZERO candles or ponytails block ANY face!
      this.cast.hero.update(surprised ? 1.66 : 1.94, 0, surprised ? -2.02 : -2.20, cp, {
        ...idleBreath(f, 1),
        expr: surprised ? "laugh" : "grin",
        facing: 1, lookX: 0.6,
        crouch: hideCrouch,
        capPop: surprised && f < SURPRISE_F + 18 ? (1 - (f - SURPRISE_F) / 18) * 0.45 : 0,
        squashY: surprised ? 1 + popJump * 0.55 : 1,
        lShoulder: surprised ? 124 : 32, lElbow: surprised ? 42 : 76, lHand: surprised ? "wave" : "open",
        rShoulder: surprised ? 124 : 32, rElbow: surprised ? 42 : 76, rHand: surprised ? "wave" : "open",
      }, { bobY: popJump });

      this.cast.sister.update(surprised ? 2.18 : 3.06, 0, -2.18, cp, {
        ...idleBreath(f, 4),
        expr: surprised ? "laugh" : "grin",
        facing: 1, lookX: 0.45,
        crouch: hideCrouch,
        hairSway: surprised ? Math.sin(f * 0.52) * 16 : -14,
        lShoulder: surprised ? 126 : 36, lElbow: surprised ? 40 : 84, lHand: "wave",
        rShoulder: surprised ? 126 : 36, rElbow: surprised ? 40 : 84, rHand: "wave",
      }, { bobY: popJump * 1.12 });

      this.cast.dad.update(surprised ? 3.16 : 3.58, 0, surprised ? -2.26 : -2.35, cp, {
        ...idleBreath(f, 9),
        expr: surprised ? "laugh" : "warm",
        facing: 1, lookX: 0.35,
        crouch: hideCrouch,
        lShoulder: surprised ? 118 : 28, lElbow: surprised ? 44 : 68, lHand: "wave",
        rShoulder: surprised ? 118 : 28, rElbow: surprised ? 44 : 68, rHand: "wave",
      }, { bobY: popJump * 0.6 });

      this.cast.dog.update(2.65, 0, -0.68, cp, {
        expr: surprised ? "bark" : "curious",
        tailPhase: f * (surprised ? 0.85 : 0.25),
        tailBlur: surprised,
        earBounce: surprised ? 0.85 : 0.3,
        headTilt: surprised ? 6 : -8,
      }, { bobY: popJump * 0.85 });

      // Burst ALL 72 vibrant 3D Confetti Ribbons into the air on SURPRESA!!
      if (surprised) {
        const dt = (f - SURPRISE_F) / 30;
        this.room.confetti.forEach((cf, i) => {
          cf.mesh.visible = true;
          cf.mesh.position.set(
            2.76 + cf.vx * dt * 1.18,
            Math.max(0.06, 1.58 + cf.vy * dt - 1.25 * dt * dt),
            -1.45 + cf.vz * dt
          );
          cf.mesh.rotation.set(f * cf.rx, f * cf.ry, i);
        });
      }
    }

    // ==================== BEATS 7A-7D: TOAST -> DAD SMUG SIP -> EXTREME LIME-GREEN CRINGE -> GUILTY CARAMELO! ====================
    else {
      this.room.frontDoorPivot.rotation.y = -1.1;
      const sipping = f >= DAD_SIP_F && f < DAD_CRINGE_F;
      const cringed = f >= DAD_CRINGE_F;
      const dogSeen = f >= DOG_REVEAL_F;

      const sipT = sipping ? smooth((f - DAD_SIP_F) / 20) : cringed ? 1 : 0;
      const cringeAge = f - DAD_CRINGE_F;
      const cringeGreen = cringed ? smooth(cringeAge / 6) * 0.92 : 0;
      const cringeShake = cringed && cringeAge < 55 ? Math.sin(f * 2.1) * 7.5 : 0;

      // DAD foreground-left (1.72, 0, -0.52): smug sip -> EXTREME LIME-GREEN CRINGE RECOIL!!
      this.cast.dad.update(1.72, 0, -0.52, cp, {
        ...idleBreath(f, 9),
        expr: cringed ? "cringe" : sipping ? "smug" : "laugh",
        facing: 1,
        lookX: cringed ? 0.05 : 0.18,
        sweat: cringed ? 1.0 : 0,
        sweatPhase: f * 0.24,
        sparkle: cringed ? 1.0 : 0,
        tintGreen: cringeGreen,
        crouch: cringed ? 0.14 : 0,
        bodyTilt: cringed ? -7 + cringeShake * 0.45 : sipping ? -3 * sipT : 0,
        headTilt: cringed ? 11 + cringeShake : sipping ? -5 * sipT : 0,
        squashY: cringed && cringeAge < 16 ? 0.87 : 1.0,
        squashX: cringed && cringeAge < 16 ? 1.14 : 1.0,
        lShoulder: cringed ? 84 : 32, lElbow: cringed ? 94 : -56, lHand: cringed ? "wave" : "fist",
        rShoulder: cringed ? 82 : lerp(48, 54, sipT),
        rElbow: cringed ? 88 : lerp(74, 122, sipT),
        rHand: "hold",
        lHip: cringed ? -14 : -8, rHip: cringed ? 14 : 8,
      });

      // Dad's Salty Party Cup (with visible snowy salt mound right on top!)
      this.dadSaltyCup.visible = true;
      this.dadSaltyCup.position.set(
        1.72 + (cringed ? 0.36 : lerp(0.32, 0.16, sipT)),
        cringed ? 1.04 : lerp(1.04, 1.28, sipT),
        -0.34
      );
      this.dadSaltyCup.rotation.z = sipping ? 0.40 * sipT : cringed ? -0.48 : 0;

      // Electric lime-green comic shock burst right behind Dad's cringing head!
      if (cringed && cringeAge < 56) {
        this.cast.fxCringe.visible = true;
        this.cast.fxCringe.position.set(1.72, 1.44, -0.68);
        this.cast.fxCringe.scale.setScalar(0.98 + Math.sin(f * 0.85) * 0.10);
        faceCam(this.cast.fxCringe);
      }

      // Mom, Hero & Sister toasting warmly -> cracking up laughing!
      this.cast.mom.update(3.46, 0, -0.82, cp, {
        ...idleBreath(f, 5),
        expr: cringed ? "laugh" : "touched",
        facing: -1, lookX: -0.7,
        blush: 0.65,
        lShoulder: cringed ? 50 : 58, lElbow: cringed ? 114 : 78, lHand: cringed ? "open" : "hold",
        rShoulder: 28, rElbow: 46, rHand: "open",
        lHip: -6, rHip: 6,
      });
      this.momCup.visible = true;
      this.momCup.position.set(3.16, 1.04, -0.68);

      this.cast.hero.update(2.22, 0, -2.28, cp, {
        ...idleBreath(f, 2),
        expr: cringed ? "laugh" : "grin",
        facing: -1, lookX: -0.5,
        lShoulder: cringed ? 102 : 66, lElbow: cringed ? 62 : 68, lHand: cringed ? "point" : "hold",
        rShoulder: 34, rElbow: -58, rHand: "fist",
      }, { bobY: cringed ? Math.abs(Math.sin(f * 0.5)) * 0.08 : 0 });
      this.heroCup.visible = true;
      this.heroCup.position.set(2.12, TBL_Y, -1.62);

      this.cast.sister.update(3.08, 0, -2.28, cp, {
        ...idleBreath(f, 6),
        expr: cringed ? "laugh" : "grin",
        facing: -1, lookX: -0.6,
        hairSway: cringed ? Math.sin(f * 0.55) * 10 : 0,
        lShoulder: cringed ? 112 : 62, lElbow: cringed ? 54 : 64, lHand: "wave",
        rShoulder: cringed ? 112 : 34, rElbow: cringed ? 54 : -58, rHand: cringed ? "wave" : "fist",
      }, { bobY: cringed ? Math.abs(Math.sin(f * 0.55 + 1)) * 0.09 : 0 });
      this.sisCup.visible = true;
      this.sisCup.position.set(3.12, TBL_Y, -1.62);

      // Spilled Salt Pile on table edge + Knocked-over Salt Shaker & Floor Salt Pile RIGHT BESIDE Caramelo's lifted paw!
      this.spilledSaltPile.visible = true;
      this.spilledSaltPile.position.set(2.14, TBL_Y + 0.015, -1.34);

      this.fallenSaltShaker.visible = true;
      this.fallenSaltShaker.position.set(2.24, 0.095, -0.14);
      this.fallenSaltShaker.rotation.set(0.14, 0.45, Math.PI / 2);

      this.floorSaltPile.visible = true;
      this.floorSaltPile.position.set(2.40, 0.025, -0.08);

      // CARAMELO GUILTY CLOSE-UP FINALE: awkwardly lifted guilty paw, trembling side-eye, nervous sweat drop!
      const pawLift = dogSeen ? smooth((f - DOG_REVEAL_F) / 14) * 0.92 : cringed ? 0.45 : 0;
      const tremor = dogSeen ? Math.sin(f * 1.4) * 1.8 : 0;
      this.cast.dog.update(2.66, 0, -0.22, cp, {
        expr: dogSeen || cringed ? "guilty" : "happy",
        tailPhase: f * (dogSeen ? 0.14 : 0.45),
        tailBlur: !dogSeen && !cringed,
        earBounce: dogSeen ? -0.42 : 0.2,
        guiltyPaw: pawLift,
        headTilt: (dogSeen ? -13 : 4) + tremor,
        squashY: dogSeen ? 0.96 + Math.sin(f * 0.22) * 0.015 : 1,
      });
    }

    return target;
  }
}
