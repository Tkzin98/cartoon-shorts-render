// High-Craft 3D Interior Kitchen & Surprise Party Living Room Diorama for Episode 2!
// Features:
// - Procedural HD honey oak hardwood planks, ceramic subway tile backsplash, speckled quartz counters,
//   woven geometric living room rug, paneled wainscoting walls, and framed family portrait!
// - Gourmet Cartoon Kitchen: L-cabinets, sink & gooseneck faucet, double-door stainless Fridge +
//   HINGED ANIMATED FREEZER DOOR with glowing icy interior & shelves, center Kitchen Island!
// - Festive Party Living Room: Bay window looking out to sunny 3D trees & sky, HINGED FRONT ENTRY DOOR
//   that Mom swings open, party table with Birthday Cake & Gifts, floating helium balloons, pennant bunting,
//   glowing warm fairy lights, ticking 3D wall clock, and bursting celebratory confetti!
import * as THREE from "three";
import { lam, kitClone, Kit } from "../bridge/build";
import { twoTone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { ctex, rep } from "../bridge/paint";
import { makeSofa, makeBookshelf, makeFloorLamp } from "../../assets/house";
import { makeBirthdayCake, makeGiftBox, BirthdayCakeRig } from "./props3d";

const solid = (key: string, hex: string) => lam(key, () => ({ color: hex }));
const metal = (hex: string, shininess = 100) =>
  twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#f2f6ff", shininess }), 0.28);

/** Procedural HD Warm Honey Oak Hardwood Floor Texture */
function hardwoodTex(): THREE.Texture {
  return rep(
    ctex("ep2Hardwood", 512, 512, (g) => {
      const cols = ["#c98e54", "#be8148", "#d49a60", "#b67942", "#cc9258"];
      const rows = 8;
      const rh = 512 / rows;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * 128 + ((r * 53) % 90);
        for (let k = -1; k < 3; k++) {
          const x = k * 256 + off;
          const col = cols[(r * 3 + k + 5) % cols.length];
          g.fillStyle = col;
          g.fillRect(x, r * rh, 256, rh);
          // Subtle warm wood grain fibers
          g.strokeStyle = "rgba(115, 65, 28, 0.14)";
          g.lineWidth = 2;
          for (let s = 0; s < 5; s++) {
            const gy = r * rh + 8 + s * 12;
            g.beginPath(); g.moveTo(x + 4, gy);
            g.quadraticCurveTo(x + 128, gy + ((s % 2) * 5 - 2.5), x + 252, gy);
            g.stroke();
          }
          // Plank seams
          g.strokeStyle = "rgba(74, 42, 22, 0.45)";
          g.lineWidth = 2.5;
          g.strokeRect(x, r * rh, 256, rh);
        }
      }
    }),
    3.5,
    3.5
  );
}

/** Procedural HD Ceramic Subway Tile Kitchen Backsplash */
function subwayTileTex(): THREE.Texture {
  return rep(
    ctex("ep2Tiles", 256, 256, (g) => {
      g.fillStyle = "#c8dcd8"; g.fillRect(0, 0, 256, 256);
      const rows = 8, cols = 4;
      const tw = 256 / cols, th = 256 / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (tw / 2);
        for (let c = -1; c <= cols; c++) {
          const x = c * tw + ox, y = r * th;
          g.fillStyle = (r + c) % 3 === 0 ? "#eef7f5" : "#f7fbfa";
          g.fillRect(x + 2, y + 2, tw - 4, th - 4);
          g.fillStyle = "rgba(255,255,255,0.6)";
          g.fillRect(x + 4, y + 4, tw - 8, 4);
        }
      }
    }),
    3,
    1.2
  );
}

/** Procedural Speckled Quartz Countertop Texture */
function quartzTex(): THREE.Texture {
  return rep(
    ctex("ep2Quartz", 256, 256, (g) => {
      g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 420; i++) {
        const x = (i * 73) % 256, y = (i * 139 + 17) % 256;
        g.fillStyle = i % 3 === 0 ? "rgba(180,170,155,0.32)" : i % 3 === 1 ? "rgba(218,195,158,0.28)" : "rgba(130,138,148,0.2)";
        g.fillRect(x, y, 3 + (i % 3), 2 + (i % 2));
      }
    }),
    2,
    1
  );
}

/** Procedural Cozy Geometric Woven Living Room Rug */
function rugTex(): THREE.Texture {
  return ctex("ep2Rug", 512, 384, (g) => {
    g.fillStyle = "#2f7486"; g.fillRect(0, 0, 512, 384);
    g.strokeStyle = "#f4ead8"; g.lineWidth = 18; g.strokeRect(24, 24, 464, 336);
    g.strokeStyle = "#e8a548"; g.lineWidth = 8; g.strokeRect(44, 44, 424, 296);
    // Warm cream geometric diamond weave
    g.strokeStyle = "rgba(248, 240, 224, 0.55)"; g.lineWidth = 6;
    for (let x = 96; x <= 416; x += 64) {
      for (let y = 96; y <= 288; y += 64) {
        g.beginPath();
        g.moveTo(x, y - 24); g.lineTo(x + 24, y); g.lineTo(x, y + 24); g.lineTo(x - 24, y); g.closePath();
        g.stroke();
      }
    }
  });
}

/** Framed Wall Painting of the Family House & Sunshine */
function paintingTex(): THREE.Texture {
  return ctex("ep2Painting", 256, 192, (g) => {
    g.fillStyle = "#8bc4f0"; g.fillRect(0, 0, 256, 192);
    g.fillStyle = "#ffe178"; g.beginPath(); g.arc(204, 44, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#6bb558"; g.fillRect(0, 126, 256, 66);
    // Cute mini family house silhouette
    g.fillStyle = "#f4e5cc"; g.fillRect(76, 86, 102, 58);
    g.fillStyle = "#c4583c"; g.beginPath(); g.moveTo(64, 88); g.lineTo(127, 46); g.lineTo(190, 88); g.closePath(); g.fill();
    g.fillStyle = "#d63832"; g.fillRect(116, 112, 22, 32);
    // 5 colorful family hearts/dots
    const hc = ["#2e6154", "#d96638", "#e03530", "#8a5ec9", "#d99b52"];
    hc.forEach((c, i) => {
      g.fillStyle = c; g.beginPath(); g.arc(62 + i * 33, 158, 10, 0, Math.PI * 2); g.fill();
    });
  });
}

export type PartyRoomRig = {
  group: THREE.Group;
  freezerDoorPivot: THREE.Group;
  freezerGlow: THREE.PointLight;
  freezerMist: THREE.Sprite[];
  frontDoorPivot: THREE.Group;
  cakeRig: BirthdayCakeRig;
  balloons: { mesh: THREE.Group; baseY: number; phase: number }[];
  fairyBulbs: THREE.Mesh[];
  clockMin: THREE.Mesh;
  clockSec: THREE.Mesh;
  confetti: { mesh: THREE.Mesh; vx: number; vy: number; vz: number; rx: number; ry: number }[];
  sunbeams: THREE.Mesh[];
  ceilingLight: THREE.PointLight;
};

/** Soft airy radial mist cloud texture for cold freezer vapor (replaces hard spheres!) */
function mistTex(): THREE.Texture {
  return ctex("ep2MistCloud", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 6, 64, 64, 60);
    gr.addColorStop(0.0, "rgba(215, 248, 255, 0.58)");
    gr.addColorStop(0.45, "rgba(175, 236, 255, 0.28)");
    gr.addColorStop(1.0, "rgba(175, 236, 255, 0.0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
}

/** Soft diagonal warm golden sunbeam gradient texture */
function sunbeamTex(): THREE.Texture {
  return ctex("ep2Sunbeam", 256, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0.0, "rgba(255, 242, 195, 0.0)");
    gr.addColorStop(0.14, "rgba(255, 238, 178, 0.55)");
    gr.addColorStop(0.65, "rgba(255, 226, 150, 0.22)");
    gr.addColorStop(1.0, "rgba(255, 220, 140, 0.0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 512);
    // Feather horizontal edges smoothly
    g.globalCompositeOperation = "destination-in";
    const gh = g.createLinearGradient(0, 0, 256, 0);
    gh.addColorStop(0.0, "rgba(255,255,255,0)");
    gh.addColorStop(0.22, "rgba(255,255,255,1)");
    gh.addColorStop(0.78, "rgba(255,255,255,1)");
    gh.addColorStop(1.0, "rgba(255,255,255,0)");
    g.fillStyle = gh;
    g.fillRect(0, 0, 256, 512);
    g.globalCompositeOperation = "source-over";
  });
}

/** Crisp festive "PARABÉNS!" wall banner with colorful pennants & stars */
function bannerTex(): THREE.Texture {
  return ctex("ep2Banner", 768, 192, (g) => {
    g.clearRect(0, 0, 768, 192);
    // Curved ribbon backdrop
    g.fillStyle = "#e84a5f";
    g.strokeStyle = "#241726";
    g.lineWidth = 10;
    g.lineJoin = "round";
    g.beginPath();
    g.roundRect(24, 30, 720, 128, 28);
    g.fill();
    g.stroke();

    // Inner golden stitch border
    g.strokeStyle = "#ffd23f";
    g.lineWidth = 6;
    g.setLineDash([16, 10]);
    g.beginPath();
    g.roundRect(42, 46, 684, 96, 18);
    g.stroke();
    g.setLineDash([]);

    // Decorative golden stars on both ends
    const drawStar = (cx: number, cy: number, r: number) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 === 0 ? r : r * 0.45;
        if (i === 0) g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        else g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      g.closePath();
      g.fillStyle = "#ffd23f"; g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 5; g.stroke();
    };
    drawStar(92, 94, 28);
    drawStar(676, 94, 28);

    // Crisp cartoon "PARABÉNS!" title
    g.font = "900 78px DejaVu Sans, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.strokeStyle = "#241726";
    g.lineWidth = 16;
    g.strokeText("PARABÉNS!", 384, 98);
    g.fillStyle = "#fff8dc";
    g.fillText("PARABÉNS!", 384, 98);
  });
}

/** Cute 3D Potted Cartoon Monstera/Indoor Plant for warm lived-in corners */
function makePottedPlant(key: string, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.16, 0.34, 14),
    solid("ep2Pot_" + key, "#d16b47")
  );
  pot.position.y = 0.17; pot.castShadow = true; pot.receiveShadow = true;
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.245, 0.23, 0.06, 14),
    solid("ep2PotR_" + key, "#df7b56")
  );
  rim.position.y = 0.34;
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.20, 0.03, 12),
    solid("ep2Soil_" + key, "#593b2a")
  );
  soil.position.y = 0.35;
  g.add(pot, rim, soil);

  const leafMat1 = solid("ep2Leaf1_" + key, "#3fa65d");
  const leafMat2 = solid("ep2Leaf2_" + key, "#2d8247");
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const h = 0.28 + (i % 3) * 0.14;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, h, 6), leafMat2);
    stem.position.set(Math.cos(a) * 0.08, 0.35 + h * 0.45, Math.sin(a) * 0.08);
    stem.rotation.z = -Math.cos(a) * 0.36;
    stem.rotation.x = Math.sin(a) * 0.36;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), i % 2 === 0 ? leafMat1 : leafMat2);
    leaf.scale.set(1.0, 0.18, 1.38);
    leaf.position.set(Math.cos(a) * 0.22, 0.36 + h * 0.88, Math.sin(a) * 0.22);
    leaf.rotation.set(Math.sin(a) * 0.55, -a, -Math.cos(a) * 0.55);
    leaf.castShadow = true;
    g.add(stem, leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

export function makePartyRoom(kit: Kit): PartyRoomRig {
  const group = new THREE.Group();

  const floorMat = lam("ep2Floor", () => ({ map: hardwoodTex() }));
  const wallUpper = solid("ep2WallU", "#f7edd8");
  const wallLower = solid("ep2WallL", "#dce8df");
  const trimW = solid("ep2TrimW", "#fbf8f1");
  const cabBlue = solid("ep2CabBlue", "#3a6e82");
  const cabDark = solid("ep2CabDark", "#2b5566");
  const woodShelf = solid("ep2WoodShelf", "#c48d55");
  const quartzMat = lam("ep2QuartzM", () => ({ map: quartzTex() }));
  const tileMat = lam("ep2TileM", () => ({ map: subwayTileTex() }));
  const brass = metal("#e8c052", 95);
  const chrome = metal("#dce4ee", 120);
  const fridgeMetal = metal("#d0dae6", 110);

  // ==================== 1. FLOOR, RUG & WAINSCOTED WALLS ====================
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 11.5), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0.4, 0, 0.2); floor.receiveShadow = true;
  group.add(floor);

  // Cozy living room area rug under the party table & entry zone
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.8), lam("ep2RugM", () => ({ map: rugTex() })));
  rug.rotation.x = -Math.PI / 2; rug.position.set(2.5, 0.012, -0.45); rug.receiveShadow = true;
  group.add(rug);

  // Back wall (z = -4.2) with cutaway for Panoramic Bay Window (x = -0.3..+2.3) & Front Door (x = 3.7..5.1)
  const addWallSeg = (x: number, y: number, w: number, h: number, z = -4.2) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.24), wallUpper);
    m.position.set(x, y, z); m.receiveShadow = true;
    group.add(m);
  };
  addWallSeg(-3.4, 2.25, 6.2, 4.5);
  addWallSeg(1.0, 0.55, 2.6, 1.1);
  addWallSeg(1.0, 3.85, 2.6, 1.3);
  addWallSeg(2.975, 2.25, 1.35, 4.5);
  addWallSeg(4.4, 3.65, 1.5, 1.7);
  addWallSeg(6.275, 2.25, 2.25, 4.5);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.5, 11.5), wallUpper);
  leftWall.position.set(-6.4, 2.25, 0.2); leftWall.receiveShadow = true;
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.5, 11.5), wallUpper);
  rightWall.position.set(7.2, 2.25, 0.2); rightWall.receiveShadow = true;
  group.add(leftWall, rightWall);

  const wain = new THREE.Mesh(new THREE.BoxGeometry(7.54, 1.05, 0.06), wallLower);
  wain.position.set(-0.13, 0.525, -4.06);
  // Split chair-rail cleanly around front entry doorway (x = 3.64..5.16) so open door is 100% unobstructed!
  const railL = new THREE.Mesh(new THREE.BoxGeometry(10.04, 0.08, 0.09), trimW);
  railL.position.set(-1.38, 1.08, -4.05);
  const railR = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.08, 0.09), trimW);
  railR.position.set(6.18, 1.08, -4.05);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.14, 0.14), trimW);
  crown.position.set(0.4, 4.42, -4.04);
  group.add(wain, railL, railR, crown);

  // ==================== 2. BAY WINDOW + EXTERIOR TREES & CURTAINS ====================
  const winFrameT = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.28), trimW); winFrameT.position.set(1.0, 3.22, -4.14);
  const winFrameB = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 0.36), trimW); winFrameB.position.set(1.0, 1.08, -4.10);
  const winFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.28), trimW); winFrameL.position.set(-0.34, 2.15, -4.14);
  const winFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.28), trimW); winFrameR.position.set(2.34, 2.15, -4.14);
  const mulV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.12), trimW); mulV.position.set(1.0, 2.15, -4.16);
  const mulH = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.12), trimW); mulH.position.set(1.0, 2.22, -4.16);
  group.add(winFrameT, winFrameB, winFrameL, winFrameR, mulV, mulH);

  const curtMat = solid("ep2Curtain", "#eb8a6c");
  const curtRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.2, 10), brass);
  curtRod.rotation.z = Math.PI / 2; curtRod.position.set(1.0, 3.36, -3.96);
  group.add(curtRod);
  for (const s of [-1, 1]) {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.45, 10), curtMat);
    drape.scale.set(1.0, 1.0, 0.45);
    drape.position.set(1.0 + s * 1.32, 2.12, -3.94); drape.castShadow = true;
    group.add(drape);
  }

  const extGrass = new THREE.Mesh(new THREE.PlaneGeometry(55, 25), solid("ep2ExtG", "#74bd55"));
  extGrass.rotation.x = -Math.PI / 2; extGrass.position.set(2, -0.05, -16);
  group.add(extGrass);
  for (const [kname, tx, tz, th] of [
    ["tree_oak", -0.5, -9.5, 5.4], ["tree_detailed", 2.8, -10.5, 5.8], ["tree_oak", 6.2, -9.2, 5.6],
  ] as const) {
    const tr = kitClone(kit, kname, th);
    if (tr) { tr.position.set(tx, -0.05, tz); group.add(tr); }
  }

  // ==================== 3. HINGED FRONT ENTRY DOOR (MOM SWINGS IT OPEN!) ====================
  const doorFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.30), trimW); doorFrameL.position.set(3.64, 1.42, -4.14);
  const doorFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.30), trimW); doorFrameR.position.set(5.16, 1.42, -4.14);
  const doorFrameT = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.30), trimW); doorFrameT.position.set(4.40, 2.84, -4.14);
  group.add(doorFrameL, doorFrameR, doorFrameT);

  const frontDoorPivot = new THREE.Group();
  frontDoorPivot.position.set(5.08, 0, -4.14);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.74, 0.10), solid("ep2FrontDoor", "#d63832"));
  doorLeaf.position.set(-0.69, 1.37, 0); doorLeaf.castShadow = true;
  for (const py of [0.78, 1.98]) {
    const pnl = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.84, 0.12), solid("ep2DoorPnl", "#bd2d28"));
    pnl.position.set(-0.69, py, 0);
    frontDoorPivot.add(pnl);
  }
  const dKnob = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), brass);
  dKnob.position.set(-1.22, 1.28, 0.09);
  frontDoorPivot.add(doorLeaf, dKnob);
  group.add(frontDoorPivot);

  // ==================== 4. GOURMET CARTOON KITCHEN (BACK-LEFT + SLEEK ISLAND + ANIMATED FREEZER!) ====================
  const splash = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.25, 0.05), tileMat);
  splash.position.set(-2.35, 1.62, -4.06);
  group.add(splash);

  const bCab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.92, 0.82), cabBlue);
  bCab.position.set(-2.35, 0.46, -3.65); bCab.castShadow = true; bCab.receiveShadow = true;
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.08, 0.92), quartzMat);
  bTop.position.set(-2.35, 0.96, -3.62); bTop.receiveShadow = true;
  group.add(bCab, bTop);

  for (let i = 0; i < 4; i++) {
    const cx = -3.75 + i * 0.92;
    const dr = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.05), cabDark);
    dr.position.set(cx, 0.46, -3.23);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), brass);
    kn.position.set(cx + 0.25, 0.52, -3.19);
    group.add(dr, kn);
  }

  const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.56), metal("#95a6b8", 110));
  sinkBasin.position.set(-1.45, 1.005, -3.62);
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.32, 10), chrome);
  fBase.position.set(-1.45, 1.16, -3.86);
  const fArch = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 16, Math.PI), chrome);
  fArch.position.set(-1.45, 1.32, -3.75); fArch.rotation.y = Math.PI / 2;
  group.add(sinkBasin, fBase, fArch);

  // Lived-in gourmet kitchen appliances: retro chrome toaster + pastel mint kettle + floating spice shelf!
  const toaster = new THREE.Group();
  toaster.position.set(-3.42, 1.00, -3.62);
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.18), metal("#e6edf5", 130));
  tBody.position.y = 0.10; tBody.castShadow = true;
  const toast1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 0.03), solid("ep2Toast", "#df9a4c"));
  toast1.position.set(-0.04, 0.22, -0.03);
  const toast2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 0.03), solid("ep2Toast2", "#d48d3e"));
  toast2.position.set(0.04, 0.21, 0.03);
  toaster.add(tBody, toast1, toast2);
  group.add(toaster);

  const kettle = new THREE.Group();
  kettle.position.set(-2.62, 1.00, -3.60);
  const kBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.145, 0.22, 16), solid("ep2Kettle", "#6ec9b8"));
  kBody.position.y = 0.11; kBody.castShadow = true;
  const kLid = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), chrome);
  kLid.position.y = 0.22;
  const kHandle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 12, Math.PI), solid("ep2KHand", "#2b2530"));
  kHandle.position.set(0, 0.23, 0);
  kettle.add(kBody, kLid, kHandle);
  group.add(kettle);

  // Wooden backsplash shelf with 4 colorful spice jars & 2 ceramic mugs!
  const kShelf = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.055, 0.24), woodShelf);
  kShelf.position.set(-2.72, 2.02, -3.94); kShelf.castShadow = true;
  group.add(kShelf);
  const spiceCols = ["#e84a5f", "#ffd23f", "#58b868", "#f28c38"];
  spiceCols.forEach((hex, idx) => {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.16, 10), solid("ep2Jar" + idx, hex));
    jar.position.set(-3.55 + idx * 0.22, 2.13, -3.92); jar.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 10), chrome);
    cap.position.set(-3.55 + idx * 0.22, 2.22, -3.92);
    group.add(jar, cap);
  });
  for (let m = 0; m < 2; m++) {
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.056, 0.14, 12),
      solid("ep2Mug" + m, m === 0 ? "#4cc3f0" : "#ff8fab")
    );
    mug.position.set(-2.22 + m * 0.26, 2.12, -3.92); mug.castShadow = true;
    group.add(mug);
  }

  const uCab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.92, 0.48), cabBlue);
  uCab.position.set(-2.35, 2.98, -3.82); uCab.castShadow = true;
  const uTrim = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.08, 0.52), trimW);
  uTrim.position.set(-2.35, 3.46, -3.80);
  group.add(uCab, uTrim);
  for (let i = 0; i < 3; i++) {
    const ux = -3.42 + i * 1.06;
    const udr = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.72, 0.05), cabDark);
    udr.position.set(ux, 2.98, -3.57);
    const ukn = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), brass);
    ukn.position.set(ux + 0.28, 2.76, -3.53);
    group.add(udr, ukn);
  }

  // ---- HERO DOUBLE-DOOR STAINLESS FRIDGE + HINGED ANIMATED FREEZER (x = -4.85, z = -3.45)! ----
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(-4.85, 0, -3.45);
  const fLower = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.48, 0.98), fridgeMetal);
  fLower.position.y = 0.74; fLower.castShadow = true; fLower.receiveShadow = true;
  const fLowerHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 10), chrome);
  fLowerHandle.position.set(0.42, 1.05, 0.55);
  const fBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.14), fridgeMetal);
  fBack.position.set(0, 1.94, -0.42);
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.10, 0.98), fridgeMetal);
  fTop.position.set(0, 2.38, 0);
  const fSideL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.88, 0.98), fridgeMetal);
  fSideL.position.set(-0.54, 1.94, 0);
  const fSideR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.88, 0.98), fridgeMetal);
  fSideR.position.set(0.54, 1.94, 0);
  const icyInner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.78),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 1.65, 2.15) })
  );
  icyInner.position.set(0, 1.94, -0.34); icyInner.layers.set(NOINK);
  const fShelf = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.04, 0.72), solid("ep2FrzSh", "#e4f6ff"));
  fShelf.position.set(0, 1.88, 0);
  const iceTray = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.24), solid("ep2IceTray", "#52b6e8"));
  iceTray.position.set(-0.22, 1.94, 0.05);
  fridgeGroup.add(fLower, fLowerHandle, fBack, fTop, fSideL, fSideR, icyInner, fShelf, iceTray);

  const freezerDoorPivot = new THREE.Group();
  freezerDoorPivot.position.set(-0.56, 1.94, 0.48);
  const frzDoor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.86, 0.09), fridgeMetal);
  frzDoor.position.set(0.58, 0, 0); frzDoor.castShadow = true;
  const frzHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 10), chrome);
  frzHandle.position.set(1.00, 0, 0.09);
  freezerDoorPivot.add(frzDoor, frzHandle);
  fridgeGroup.add(freezerDoorPivot);

  const freezerGlow = new THREE.PointLight("#6ed8ff", 0.0, 5.5, 1.6);
  freezerGlow.position.set(0, 1.95, 0.55);
  fridgeGroup.add(freezerGlow);

  // Soft wispy radial-gradient mist sprites wafting out of the open freezer!
  const mTex = mistTex();
  const freezerMist: THREE.Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: mTex, transparent: true, opacity: 0.62, depthWrite: false })
    );
    sp.layers.set(NOINK);
    sp.visible = false;
    fridgeGroup.add(sp);
    freezerMist.push(sp);
  }
  group.add(fridgeGroup);

  // ---- SLEEK OPEN-LEG CARTOON KITCHEN ISLAND (x = -1.10, z = -1.32, top y = 0.72m — ZERO character blocking!) ----
  const island = new THREE.Group();
  island.position.set(-1.10, 0, -1.32);
  // Speckled quartz countertop (1.30m wide x 0.82m deep, top surface at exact y = 0.72m!)
  const islTop = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.06, 0.82), quartzMat);
  islTop.position.y = 0.69; islTop.castShadow = true; islTop.receiveShadow = true;
  // Blue shaker drawer apron right beneath countertop
  const islApron = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.72), cabBlue);
  islApron.position.y = 0.54; islApron.castShadow = true; islApron.receiveShadow = true;
  // Two crisp shaker drawers + brass pulls on front face
  for (const dx of [-0.28, 0.28]) {
    const drw = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.04), cabDark);
    drw.position.set(dx, 0.54, 0.365);
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.05), brass);
    pull.position.set(dx, 0.54, 0.39);
    island.add(drw, pull);
  }
  // 4 sturdy cartoon painted legs + warm butcher-block open bottom shelf (lets hardwood floor breathe!)
  for (const lx of [-0.54, 0.54]) {
    for (const lz of [-0.31, 0.31]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.08), cabBlue);
      leg.position.set(lx, 0.33, lz); leg.castShadow = true;
      island.add(leg);
    }
  }
  const islShelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.045, 0.64), woodShelf);
  islShelf.position.y = 0.16; islShelf.receiveShadow = true;
  // Cute folded red kitchen towel on right edge of island!
  const towel = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.025, 0.34), solid("ep2Towel", "#e85d56"));
  towel.position.set(0.50, 0.73, 0.14); towel.rotation.y = 0.18;
  island.add(islTop, islApron, islShelf, towel);
  group.add(island);

  // ==================== 5. FESTIVE PARTY LIVING ROOM (SLEEK CAKE TABLE, FLOOR GIFTS, PLANTS, BANNER!) ====================
  // Sleek Waist-High Party Table (x = 2.65, z = -1.68, top y = 0.72m!) so family faces & arms stay 100% clear!
  const pTable = new THREE.Group();
  pTable.position.set(2.65, 0, -1.68);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.72, 0.82), solid("ep2Cloth", "#f7ede0"));
  cloth.position.y = 0.36; cloth.castShadow = true; cloth.receiveShadow = true;
  const runner = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.10, 0.34), solid("ep2Runner", "#e85d56"));
  runner.position.y = 0.68;
  pTable.add(cloth, runner);

  // Festive stacked pastel party plates & folded napkins on table right edge
  for (let p = 0; p < 3; p++) {
    const plt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.11, 0.018, 16),
      solid("ep2Plt" + p, p === 2 ? "#ffd23f" : p === 1 ? "#4cc3f0" : "#ff8fab")
    );
    plt.position.set(0.50, 0.73 + p * 0.022, 0.12);
    pTable.add(plt);
  }
  const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.14), solid("ep2Napk", "#64c973"));
  napkin.position.set(-0.52, 0.73, -0.18); napkin.rotation.y = 0.45;
  pTable.add(napkin);

  // Hero 3D Two-Tier Birthday Cake centered cleanly on the Party Table (y = 0.72m)!
  const cakeRig = makeBirthdayCake(0.92);
  cakeRig.group.position.set(0, 0.72, 0.02);
  pTable.add(cakeRig.group);

  // Wrapped 3D Gift Boxes tucked neatly ON THE FLOOR beside table ends (ZERO blocking of Mom/Dad/Hero!)
  const g1 = makeGiftBox(0.36, 0.28, 0.36, "#4cc3f0", "#ffd23f", "g1"); g1.position.set(-0.96, 0, -0.18); g1.rotation.y = 0.28;
  const g2 = makeGiftBox(0.26, 0.22, 0.26, "#a86de8", "#ff8fab", "g2"); g2.position.set(-0.92, 0.30, -0.16); g2.rotation.y = -0.32;
  const g3 = makeGiftBox(0.36, 0.28, 0.32, "#64c973", "#e03530", "g3"); g3.position.set(0.96, 0, -0.22); g3.rotation.y = -0.22;
  pTable.add(g1, g2, g3);
  group.add(pTable);

  // Lush Potted Monstera Indoor Plants flanking the bay window & entry wall!
  const plant1 = makePottedPlant("win", 1.15);
  plant1.position.set(-0.22, 0, -3.42);
  const plant2 = makePottedPlant("door", 1.25);
  plant2.position.set(5.65, 0, -3.55);
  group.add(plant1, plant2);

  // Canonical Family Sofa + Bookshelf + Floor Lamp framing the right living room!
  const sofa = makeSofa();
  sofa.position.set(5.4, 0, 0.65); sofa.rotation.y = -Math.PI / 2;
  const shelf = makeBookshelf();
  shelf.position.set(5.95, 0, -2.55); shelf.rotation.y = -Math.PI / 2;
  const lamp = makeFloorLamp();
  lamp.position.set(5.85, 0, -1.25);
  group.add(sofa, shelf, lamp);

  // Framed Family Portrait hanging on wall between window and door!
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.74, 0.06), solid("ep2Frame", "#8a5a36"));
  frame.position.set(2.98, 2.32, -4.05);
  const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.60), new THREE.MeshBasicMaterial({ map: paintingTex() }));
  canvasMesh.position.set(2.98, 2.32, -4.015); canvasMesh.layers.set(NOINK);
  group.add(frame, canvasMesh);

  // Festive "PARABÉNS!" Party Wall Banner placed cleanly right of curtain drape above portrait & door!
  const bannerMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 0.44),
    new THREE.MeshBasicMaterial({ map: bannerTex(), alphaTest: 0.45, side: THREE.DoubleSide })
  );
  bannerMesh.position.set(3.42, 3.16, -3.72);
  bannerMesh.layers.set(NOINK);
  group.add(bannerMesh);

  // Animated 3D Kitchen Wall Clock (x = -0.95, y = 3.12, z = -4.05 — ticking down 5 minutes!)
  const clockGrp = new THREE.Group();
  clockGrp.position.set(-0.95, 3.12, -4.04);
  const cRim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 24), solid("ep2ClkRim", "#e03530"));
  cRim.rotation.x = Math.PI / 2;
  const cFace = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.08, 24), solid("ep2ClkFace", "#fffdf8"));
  cFace.rotation.x = Math.PI / 2;
  // 12 crisp hour markers
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const mk = new THREE.Mesh(new THREE.BoxGeometry(0.022, i % 3 === 0 ? 0.055 : 0.032, 0.02), solid("ep2ClkMk", "#241726"));
    mk.position.set(Math.sin(a) * 0.21, Math.cos(a) * 0.21, 0.042);
    mk.rotation.z = -a;
    clockGrp.add(mk);
  }
  const clockMin = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.19, 0.02), solid("ep2ClkH", "#241726"));
  clockMin.geometry.translate(0, 0.08, 0);
  clockMin.position.z = 0.052;
  const clockSec = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.22, 0.02), solid("ep2ClkS", "#e03530"));
  clockSec.geometry.translate(0, 0.09, 0);
  clockSec.position.z = 0.062;
  clockGrp.add(cRim, cFace, clockMin, clockSec);
  group.add(clockGrp);

  // ==================== 6. PARTY BUNTING, FLOATING HELIUM BALLOONS, SUNBEAMS, FAIRY LIGHTS & 72 CONFETTI! ====================
  // Warm golden volumetric sunbeams streaming diagonally through the bay window!
  const sbTex = sunbeamTex();
  const sunbeams: THREE.Mesh[] = [];
  for (const [sx, sy, sz, rotZ, w, h] of [
    [0.55, 1.55, -2.55, 0.24, 1.55, 4.4],
    [1.45, 1.60, -2.65, 0.20, 1.35, 4.2],
  ] as const) {
    const sb = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: sbTex,
        transparent: true,
        opacity: 0.20,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    sb.position.set(sx, sy, sz);
    sb.rotation.set(-0.42, 0.12, rotZ);
    sb.layers.set(NOINK);
    sb.renderOrder = 3;
    group.add(sb);
    sunbeams.push(sb);
  }

  // Festive triangular pennant bunting strung across ceiling!
  const buntCols = ["#e84a5f", "#ffd23f", "#4cc3f0", "#64c973", "#a86de8", "#f28c38"];
  const buntStrings: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-4.2, 3.65, -3.5), new THREE.Vector3(1.0, 3.45, -2.6)],
    [new THREE.Vector3(1.0, 3.45, -2.6), new THREE.Vector3(5.6, 3.65, -3.4)],
    [new THREE.Vector3(-3.2, 3.75, -1.2), new THREE.Vector3(4.8, 3.72, -1.4)],
  ];
  for (const [pA, pB] of buntStrings) {
    const flags = 11;
    for (let i = 0; i < flags; i++) {
      const t = (i + 0.5) / flags;
      const pos = new THREE.Vector3().lerpVectors(pA, pB, t);
      pos.y -= Math.sin(t * Math.PI) * 0.38; // natural catenary sag!
      const tri = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 3), solid("ep2Flag" + (i % 6), buntCols[i % 6]));
      tri.rotation.x = Math.PI;
      tri.position.copy(pos);
      group.add(tri);
    }
  }

  // Warm Glowing Fairy Lights draped above window & front door (magical bloom when lights dim!)
  const fairyBulbs: THREE.Mesh[] = [];
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.1, 0.9) });
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const x = -0.8 + t * 6.4;
    const y = 3.55 - Math.sin(t * Math.PI * 2) * 0.16;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), bulbMat);
    b.position.set(x, y, -3.96);
    b.layers.set(NOINK);
    group.add(b);
    fairyBulbs.push(b);
  }

  // 10 Glossy 3D Floating Helium Balloons bobbing near the ceiling (framed clear of PARABÉNS banner!)
  const balloonSpecs: [number, number, number, string][] = [
    [-3.1, 2.75, -2.5, "#e84a5f"],
    [-2.5, 3.05, -2.7, "#ffd23f"],
    [0.1, 2.95, -2.6, "#4cc3f0"],
    [1.35, 2.85, -2.2, "#a86de8"],
    [1.92, 3.12, -2.4, "#64c973"],
    [4.45, 2.92, -2.5, "#f28c38"],
    [4.85, 3.12, -2.1, "#e84a5f"],
    [5.10, 2.75, -1.5, "#ffd23f"],
    [1.35, 2.78, -0.4, "#4cc3f0"],
    [4.15, 2.82, -0.3, "#ff7aa2"],
  ];
  const balloons: PartyRoomRig["balloons"] = [];
  balloonSpecs.forEach(([bx, by, bz, hex], idx) => {
    const bg = new THREE.Group();
    const mat = twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#ffffff", shininess: 130 }), 0.25);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), mat);
    body.scale.set(0.92, 1.15, 0.92); body.castShadow = true;
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.06, 8), mat);
    knot.position.y = -0.28;
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.15, 4), solid("ep2BStr", "#f7f3ea"));
    str.position.y = -0.88; str.layers.set(NOINK);
    bg.add(body, knot, str);
    bg.position.set(bx, by, bz);
    group.add(bg);
    balloons.push({ mesh: bg, baseY: by, phase: idx * 0.9 });
  });

  // 72 Vibrant Celebratory 3D Confetti Ribbons (lush lens-filling burst on "SURPRESA!")
  const confetti: PartyRoomRig["confetti"] = [];
  for (let i = 0; i < 72; i++) {
    const isRibbon = i % 3 === 0;
    const cm = new THREE.Mesh(
      new THREE.PlaneGeometry(isRibbon ? 0.14 : 0.095, isRibbon ? 0.045 : 0.068),
      new THREE.MeshBasicMaterial({ color: buntCols[i % buntCols.length], side: THREE.DoubleSide })
    );
    cm.layers.set(NOINK);
    cm.visible = false;
    group.add(cm);
    const a = (i / 72) * Math.PI * 2 + (i % 7) * 0.13;
    confetti.push({
      mesh: cm,
      vx: Math.cos(a) * (0.85 + (i % 6) * 0.44),
      vy: 1.55 + (i % 5) * 0.56,
      vz: Math.sin(a) * (0.85 + (i % 4) * 0.42),
      rx: 0.14 + (i % 5) * 0.06,
      ry: 0.16 + (i % 4) * 0.07,
    });
  }

  // Warm overhead interior ceiling light (dims down dramatically for "Luzes apagadas, velas acesas!")
  const ceilingLight = new THREE.PointLight("#fff2dc", 1.8, 18, 1.2);
  ceilingLight.position.set(0.8, 4.1, 0.2);
  group.add(ceilingLight);

  return {
    group,
    freezerDoorPivot,
    freezerGlow,
    freezerMist,
    frontDoorPivot,
    cakeRig,
    balloons,
    fairyBulbs,
    clockMin,
    clockSec,
    confetti,
    sunbeams,
    ceilingLight,
  };
}
