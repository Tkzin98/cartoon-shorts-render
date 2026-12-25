// Episode 2 Live Procedural Cast V2 Manager:
// Instead of snapping between static images, each family member has a dedicated 600x1000 live CanvasTexture
// redrawn smoothly every frame with continuous 2-bone arm/leg angles, blinking, lip-sync & rich reactions!
import * as THREE from "three";
import { Pen, INK } from "../bridge/toon";
import { NOINK } from "../bridge/ink";
import { cardShade } from "../bridge/cardshade";
import { ctex } from "../bridge/paint";
import { drawFamilyV2, drawDogV2, CastRole, RigPoseV2, DogOptsV2 } from "../../characters/rigV2";

const SU = 0.00215;

const contactTex = () => ctex("ep2Contact", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 10, 64, 64, 60);
  gr.addColorStop(0, "rgba(28,22,42,0.44)");
  gr.addColorStop(1, "rgba(28,22,42,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

const makeFxTex = (w: number, h: number, drawFn: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  drawFn(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export class LiveActorV2 {
  group = new THREE.Group();
  mesh: THREE.Mesh;
  blob: THREE.Mesh;
  private cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;
  private role: CastRole;

  constructor(role: CastRole, geo: THREE.PlaneGeometry, blobW = 0.92, blobD = 0.56) {
    this.role = role;
    this.cv = document.createElement("canvas");
    this.cv.width = 600;
    this.cv.height = 1000;
    this.ctx = this.cv.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;

    const mat = cardShade(new THREE.MeshLambertMaterial({
      map: this.tex,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    }));
    this.mesh = new THREE.Mesh(geo, mat);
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

  update(
    x: number,
    y: number,
    z: number,
    camPos: THREE.Vector3,
    rigPose: RigPoseV2,
    opts: { flipX?: boolean; bobY?: number; visible?: boolean; scale?: number } = {}
  ) {
    const vis = opts.visible ?? true;
    this.group.visible = vis;
    if (!vis) return;

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, 600, 1000);
    drawFamilyV2(new Pen(this.ctx), this.role, rigPose);
    this.tex.needsUpdate = true;

    this.group.position.set(x, y, z);
    const sc = opts.scale ?? 1;
    this.mesh.scale.set(opts.flipX ? -sc : sc, sc, sc);
    this.mesh.position.y = opts.bobY ?? 0;
    const ang = Math.atan2(camPos.x - x, camPos.z - z);
    this.mesh.rotation.set(0, ang, 0);
    this.blob.scale.setScalar(sc);
  }
}

export class LiveDogV2 {
  group = new THREE.Group();
  mesh: THREE.Mesh;
  blob: THREE.Mesh;
  private cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;

  constructor(geo: THREE.PlaneGeometry) {
    this.cv = document.createElement("canvas");
    this.cv.width = 600;
    this.cv.height = 1000;
    this.ctx = this.cv.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;

    const mat = cardShade(new THREE.MeshLambertMaterial({
      map: this.tex,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    }));
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.layers.set(NOINK);
    this.mesh.renderOrder = 2;
    this.group.add(this.mesh);

    this.blob = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.45),
      new THREE.MeshBasicMaterial({ map: contactTex(), transparent: true, depthWrite: false })
    );
    this.blob.rotation.x = -Math.PI / 2;
    this.blob.position.y = 0.025;
    this.blob.layers.set(NOINK);
    this.group.add(this.blob);
  }

  update(
    x: number,
    y: number,
    z: number,
    camPos: THREE.Vector3,
    dogOpts: DogOptsV2,
    opts: { flipX?: boolean; bobY?: number; visible?: boolean; scale?: number } = {}
  ) {
    const vis = opts.visible ?? true;
    this.group.visible = vis;
    if (!vis) return;

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, 600, 1000);
    drawDogV2(new Pen(this.ctx), dogOpts);
    this.tex.needsUpdate = true;

    this.group.position.set(x, y, z);
    const sc = opts.scale ?? 1;
    this.mesh.scale.set(opts.flipX ? -sc : sc, sc, sc);
    this.mesh.position.y = opts.bobY ?? 0;
    const ang = Math.atan2(camPos.x - x, camPos.z - z);
    this.mesh.rotation.set(0, ang, 0);
    this.blob.scale.setScalar(sc);
  }
}

export class Ep02Cast {
  root = new THREE.Group();
  hero: LiveActorV2;
  sister: LiveActorV2;
  mom: LiveActorV2;
  dad: LiveActorV2;
  dog: LiveDogV2;

  fxBadX: THREE.Mesh;
  fxBulb: THREE.Mesh;
  fxHeart: THREE.Mesh;
  fxCringe: THREE.Mesh;

  constructor() {
    const charGeo = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
    charGeo.translate(0, (975 - 500) * SU, 0);

    this.hero = new LiveActorV2("hero", charGeo, 0.92, 0.56);
    this.sister = new LiveActorV2("sister", charGeo, 0.78, 0.48);
    this.mom = new LiveActorV2("mom", charGeo, 0.94, 0.56);
    this.dad = new LiveActorV2("dad", charGeo, 1.02, 0.60);
    this.dog = new LiveDogV2(charGeo);

    this.root.add(this.hero.group, this.sister.group, this.mom.group, this.dad.group, this.dog.group);

    const fxCard = (tex: THREE.Texture, w: number, h: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
      );
      m.layers.set(NOINK); m.renderOrder = 6; m.visible = false;
      this.root.add(m);
      return m;
    };

    // Bold Red X for failed freezer plan
    this.fxBadX = fxCard(makeFxTex(256, 256, (g) => {
      g.lineCap = "round";
      g.strokeStyle = INK; g.lineWidth = 42;
      g.beginPath(); g.moveTo(52, 52); g.lineTo(204, 204); g.moveTo(204, 52); g.lineTo(52, 204); g.stroke();
      g.strokeStyle = "#e83b36"; g.lineWidth = 24;
      g.beginPath(); g.moveTo(52, 52); g.lineTo(204, 204); g.moveTo(204, 52); g.lineTo(52, 204); g.stroke();
    }), 0.85, 0.85);

    // Bright Golden Idea Lightbulb!
    this.fxBulb = fxCard(makeFxTex(256, 256, (g) => {
      g.strokeStyle = "#ffd23f"; g.lineWidth = 14; g.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.beginPath(); g.moveTo(128 + Math.cos(a) * 68, 108 + Math.sin(a) * 68);
        g.lineTo(128 + Math.cos(a) * 98, 108 + Math.sin(a) * 98); g.stroke();
      }
      g.fillStyle = "#fff176"; g.strokeStyle = INK; g.lineWidth = 14;
      g.beginPath(); g.arc(128, 108, 52, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#b8c4d4";
      g.fillRect(104, 156, 48, 34); g.strokeRect(104, 156, 48, 34);
    }), 0.72, 0.72);

    // Floating Warm Pink Heart (for Mom's emotional birthday surprise!)
    this.fxHeart = fxCard(makeFxTex(256, 256, (g) => {
      g.fillStyle = "#ff5c8a"; g.strokeStyle = INK; g.lineWidth = 16; g.lineJoin = "round";
      g.beginPath();
      g.moveTo(128, 212);
      g.bezierCurveTo(36, 152, 24, 68, 82, 52);
      g.bezierCurveTo(112, 44, 128, 72, 128, 88);
      g.bezierCurveTo(128, 72, 144, 44, 174, 52);
      g.bezierCurveTo(232, 68, 220, 152, 128, 212);
      g.closePath(); g.fill(); g.stroke();
    }), 0.65, 0.65);

    // Comic Salty Shock Burst ("BLEH!!" / zigzag aura for Dad's salty gulp!)
    this.fxCringe = fxCard(makeFxTex(256, 256, (g) => {
      g.translate(128, 128);
      g.beginPath();
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const r = i % 2 === 0 ? 108 : 54;
        if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = "#b5f25c"; g.fill();
      g.strokeStyle = INK; g.lineWidth = 14; g.stroke();
    }), 0.85, 0.85);
  }
}
