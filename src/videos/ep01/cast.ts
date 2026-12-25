// Episode 1 Cast ("A Chave no Quintal") — all 5 canonical family characters + comic FX cards.
// Uses drawHero, drawSister, drawMom, drawDad, and drawDog at their exact 600x1000 design scale
// (soles/paws at y = 975), pre-rendered to cached CanvasTextures for fast, crisp 3D rendering!
import * as THREE from "three";
import { Pen, INK } from "../bridge/toon";
import { NOINK } from "../bridge/ink";
import { cardShade } from "../bridge/cardshade";
import { ctex } from "../bridge/paint";
import { drawHero, HeroOpts } from "../../characters/hero";
import { drawDad, drawMom, drawSister, FamOpts } from "../../characters/family";
import { drawDog, DogPose } from "../../assets/petAndProps";

const SU = 0.00215;

const makeCharTex = (drawFn: (p: Pen) => void) => {
  const cv = document.createElement("canvas");
  cv.width = 600;
  cv.height = 1000;
  const g = cv.getContext("2d")!;
  drawFn(new Pen(g));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

const makeFxTex = (w: number, h: number, drawFn: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!;
  drawFn(g);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const contactTex = () => ctex("ep1Contact", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 10, 64, 64, 60);
  gr.addColorStop(0, "rgba(28,22,42,0.44)");
  gr.addColorStop(1, "rgba(28,22,42,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

export type HeroState =
  | "shock"
  | "shovel_grin"
  | "wince"
  | "think"
  | "idea"
  | "explain"
  | "run_a"
  | "run_b"
  | "focus"
  | "panic"
  | "celebrate"
  | "innocent"
  | "freeze";

export type SisterState =
  | "curious"
  | "stern"
  | "explain"
  | "impressed"
  | "alert"
  | "laugh"
  | "grin";

export type MomState =
  | "walk_a"
  | "walk_b"
  | "warm"
  | "grin"
  | "curious";

export type DadState =
  | "idle_warm"
  | "sip_grin"
  | "explain_smug";

export type DogCardState = DogPose;

export class ActorCard<T extends string> {
  group = new THREE.Group();
  mesh: THREE.Mesh;
  blob: THREE.Mesh;
  private mat: THREE.MeshLambertMaterial;
  private drawMap: Record<T, (p: Pen) => void>;
  private cache: Partial<Record<T, THREE.Texture>> = {};

  constructor(drawMap: Record<T, (p: Pen) => void>, initKey: T, geo: THREE.PlaneGeometry, blobW = 0.92, blobD = 0.56) {
    this.drawMap = drawMap;
    const firstTex = this.getTex(initKey);
    this.mat = cardShade(new THREE.MeshLambertMaterial({
      map: firstTex,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    }));
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.layers.set(NOINK);
    this.mesh.renderOrder = 2;
    this.group.add(this.mesh);

    this.blob = new THREE.Mesh(
      new THREE.PlaneGeometry(blobW, blobD),
      new THREE.MeshBasicMaterial({ map: contactTex(), transparent: true, depthWrite: false })
    );
    this.blob.rotation.x = -Math.PI / 2;
    this.blob.position.y = 0.025;
    this.blob.layers.set(NOINK);
    this.group.add(this.blob);
  }

  private getTex(key: T): THREE.Texture {
    let t = this.cache[key];
    if (!t) {
      t = makeCharTex(this.drawMap[key]);
      this.cache[key] = t;
    }
    return t;
  }

  pose(
    key: T,
    x: number,
    y: number,
    z: number,
    camPos: THREE.Vector3,
    opts: { flipX?: boolean; bobY?: number; leanZ?: number; visible?: boolean; scale?: number } = {}
  ) {
    const vis = opts.visible ?? true;
    this.group.visible = vis;
    if (!vis) return;
    const tex = this.getTex(key);
    if (this.mat.map !== tex) {
      this.mat.map = tex;
      this.mat.needsUpdate = true;
    }
    this.group.position.set(x, y, z);
    const sc = opts.scale ?? 1;
    const fx = opts.flipX ? -sc : sc;
    this.mesh.scale.set(fx, sc, sc);
    this.mesh.position.y = opts.bobY ?? 0;
    const ang = Math.atan2(camPos.x - x, camPos.z - z);
    this.mesh.rotation.set(0, ang, opts.leanZ ?? 0);
    this.blob.position.y = 0.025;
    this.blob.scale.setScalar(sc);
  }
}

export class Ep01Cast {
  root = new THREE.Group();
  hero: ActorCard<HeroState>;
  sister: ActorCard<SisterState>;
  mom: ActorCard<MomState>;
  dad: ActorCard<DadState>;
  dog: ActorCard<DogCardState>;

  // Comic 2D overlay FX billboards (NOINK)
  fxBadX: THREE.Mesh;
  fxAlert: THREE.Mesh;
  fxSpark: THREE.Mesh;
  fxDust: THREE.Mesh;

  constructor() {
    const charGeo = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
    charGeo.translate(0, (975 - 500) * SU, 0);

    const h = (o: HeroOpts) => (p: Pen) => drawHero(p, o);
    const heroMaps: Record<HeroState, (p: Pen) => void> = {
      shock: h({ pose: "idle", expr: "shock", facing: 1 }),
      shovel_grin: h({ pose: "explain", expr: "grin", facing: 1 }),
      wince: h({ pose: "idle", expr: "shock", facing: -1 }),
      think: h({ pose: "think", expr: "think", facing: 1 }),
      idea: h({ pose: "explain", expr: "confident", facing: 1 }),
      explain: h({ pose: "explain", expr: "explain", facing: 1 }),
      run_a: h({ pose: "walk_a", expr: "serious", facing: 1 }),
      run_b: h({ pose: "walk_b", expr: "serious", facing: 1 }),
      focus: h({ pose: "think", expr: "serious", facing: 1 }),
      panic: h({ pose: "idle", expr: "shock", facing: 1 }),
      celebrate: h({ pose: "celebrate", expr: "laugh", facing: 0 }),
      innocent: h({ pose: "idle", expr: "grin", facing: 0 }),
      freeze: h({ pose: "idle", expr: "shock", facing: -1 }),
    };

    const s = (o: FamOpts) => (p: Pen) => drawSister(p, o);
    const sisterMaps: Record<SisterState, (p: Pen) => void> = {
      curious: s({ pose: "idle", expr: "curious", facing: -1 }),
      stern: s({ pose: "stern", expr: "stern", facing: -1 }),
      explain: s({ pose: "explain", expr: "explain", facing: -1 }),
      impressed: s({ pose: "idle", expr: "grin", facing: -1 }),
      alert: s({ pose: "explain", expr: "shock", facing: -1 }),
      laugh: s({ pose: "celebrate", expr: "laugh", facing: 0 }),
      grin: s({ pose: "idle", expr: "warm", facing: -1 }),
    };

    const m = (o: FamOpts) => (p: Pen) => drawMom(p, o);
    const momMaps: Record<MomState, (p: Pen) => void> = {
      walk_a: m({ pose: "walk_a", expr: "warm", facing: 1 }),
      walk_b: m({ pose: "walk_b", expr: "warm", facing: 1 }),
      warm: m({ pose: "idle", expr: "warm", facing: 1 }),
      grin: m({ pose: "idle", expr: "grin", facing: 0 }),
      curious: m({ pose: "stern", expr: "curious", facing: 1 }),
    };

    const d = (o: FamOpts) => (p: Pen) => drawDad(p, o);
    const dadMaps: Record<DadState, (p: Pen) => void> = {
      idle_warm: d({ pose: "idle", expr: "warm", facing: 1 }),
      sip_grin: d({ pose: "idle", expr: "grin", facing: 1 }),
      explain_smug: d({ pose: "explain", expr: "explain", facing: 1 }),
    };

    const dg = (pose: DogPose) => (p: Pen) => drawDog(p, pose);
    const dogMaps: Record<DogCardState, (p: Pen) => void> = {
      sit: dg("sit"),
      happy: dg("happy"),
      bark: dg("bark"),
      walk_a: dg("walk_a"),
      walk_b: dg("walk_b"),
    };

    this.hero = new ActorCard<HeroState>(heroMaps, "shock", charGeo, 0.92, 0.56);
    this.sister = new ActorCard<SisterState>(sisterMaps, "curious", charGeo, 0.78, 0.48);
    this.mom = new ActorCard<MomState>(momMaps, "walk_a", charGeo, 0.94, 0.56);
    this.dad = new ActorCard<DadState>(dadMaps, "idle_warm", charGeo, 1.02, 0.60);
    this.dog = new ActorCard<DogCardState>(dogMaps, "happy", charGeo, 0.72, 0.45);

    this.root.add(this.hero.group, this.sister.group, this.mom.group, this.dad.group, this.dog.group);

    // ---- Comic FX Cards ----
    const fxCard = (tex: THREE.Texture, w: number, h: number) => {
      const msh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
      );
      msh.layers.set(NOINK);
      msh.renderOrder = 5;
      msh.visible = false;
      this.root.add(msh);
      return msh;
    };

    // Bold Red Cartoon X ("Péssima escolha!")
    this.fxBadX = fxCard(makeFxTex(256, 256, (g) => {
      g.lineCap = "round";
      g.strokeStyle = INK; g.lineWidth = 44;
      g.beginPath(); g.moveTo(52, 52); g.lineTo(204, 204); g.moveTo(204, 52); g.lineTo(52, 204); g.stroke();
      g.strokeStyle = "#e83b36"; g.lineWidth = 26;
      g.beginPath(); g.moveTo(52, 52); g.lineTo(204, 204); g.moveTo(204, 52); g.lineTo(52, 204); g.stroke();
    }), 0.82, 0.82);

    // Shock/Alert "!!" lines
    this.fxAlert = fxCard(makeFxTex(256, 256, (g) => {
      g.font = "900 170px DejaVu Sans, sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.lineJoin = "round";
      g.strokeStyle = INK; g.lineWidth = 24; g.strokeText("!!", 128, 134);
      g.fillStyle = "#ffd23f"; g.fillText("!!", 128, 134);
    }), 0.76, 0.76);

    // Metallic Snap Starburst ("CLIC!" / key catch sparkle)
    this.fxSpark = fxCard(makeFxTex(256, 256, (g) => {
      g.translate(128, 128);
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = i % 2 === 0 ? 105 : 42;
        if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = "#fff176"; g.fill();
      g.strokeStyle = INK; g.lineWidth = 14; g.stroke();
    }), 0.72, 0.72);

    // Dirt digging dust puff
    this.fxDust = fxCard(makeFxTex(256, 192, (g) => {
      const blobs: [number, number, number][] = [[82, 112, 46], [134, 86, 54], [182, 118, 42], [128, 128, 44]];
      g.fillStyle = "#c9a682"; g.strokeStyle = INK; g.lineWidth = 14;
      for (const [bx, by, br] of blobs) {
        g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      for (const [bx, by, br] of blobs) {
        g.beginPath(); g.arc(bx, by, br - 6, 0, Math.PI * 2); g.fill();
      }
    }), 0.92, 0.68);
  }
}
