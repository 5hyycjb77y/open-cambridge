// John W. Weeks Footbridge between Memorial Drive and Soldiers Field Road.
// Station s runs from Cambridge toward Boston. Deck heights and edges follow
// 2021 USGS lidar. The balustrade, obelisks, lamps, paving and tablets follow
// photographs taken on December 27, 2026. See walk/WEEKS-BRIDGE.md.
import { addBarrier } from "./bridge-barriers.mjs";
import * as T from "three";
import { crossing, run, vaults, wall } from "./river-spans.mjs";

const HALF = 12;
export const weeks = crossing({
  name: "Weeks Footbridge",
  course: "Weeks",
  start: [-1430.3, -3200.7],
  axis: [-0.61627703, -0.78752945],
  right: -HALF,
  left: HALF,
  open: [160, 505],
  // Median deck return every 25 ft.
  level: {
    from: 75,
    step: 25,
    heights: [
      10.1, 11.2, 12.1, 13.2, 14.7, 16.8, 18.3, 19.4, 20.2, 20.8, 21, 21, 20.7, 20.1, 19.2, 18,
      16.3, 14.3, 13, 12, 11.1, 10.1,
    ],
  },
});
// Shore stations from the City's water outline. The piers are by eye.
export const arches = [
  { a: 190, b: 277, foot: 2.2, crown: 13.6 },
  { a: 287, b: 379, foot: 2.2, crown: 17.2 },
  { a: 389, b: 476, foot: 2.2, crown: 13.6 },
];
const RAIL = [152, 514]; // Balustrade between the obelisks.
const brick = 0x915b4b,
  lime = 0xcfc5b1,
  limeDark = 0xb9ad98,
  bronze = 0x2c2f2c,
  globe = 0xf3f0e6;

export const tablets = {
  weeks: ["IN RECOGNITION", "OF THE PUBLIC SERVICES OF", "JOHN WINGATE WEEKS", "SCHOOL TEACHER   ALDERMAN",
    "NAVAL OFFICER   MAYOR", "SURVEYOR   CONGRESSMAN", "BANKER   SENATOR", "SECRETARY OF WAR"],
  donors: ["ERECTED BY", "HENRY HORNBLOWER   JAMES A. FAYNE", "JAMES J. PHELAN   JAMES S. DUNSTAN",
    "EDWARD L. GEARY   HERBERT C. SIERCK", "JOHN W. PRENTISS   PAUL B. SKINNER", "HENRY N. SWEET   PERCY W. BROWN",
    "CHARLES T. LOVERING   ALFRED R. MEYER", "RALPH HORNBLOWER   JAMES H. WAINWRIGHT", "OVINGTON E. WELLER", "1926"],
};
function plate(lines) {
  if (typeof document === "undefined") return new T.MeshLambertMaterial({ color: 0x54382d });
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 420;
  const c = canvas.getContext("2d");
  c.fillStyle = "#3f4a44";
  c.fillRect(0, 0, 1024, 420);
  // Rope molding around the edge.
  c.strokeStyle = "#252d29";
  c.lineWidth = 5;
  for (let i = -20; i < 1044; i += 15)
    for (const y of [0, 398]) {
      c.beginPath();
      c.moveTo(i, y + 24);
      c.lineTo(i + 13, y - 2);
      c.stroke();
    }
  for (let i = 0; i < 420; i += 15)
    for (const x of [0, 1000]) {
      c.beginPath();
      c.moveTo(x - 2, i + 13);
      c.lineTo(x + 26, i);
      c.stroke();
    }
  c.fillStyle = "#54382d";
  c.fillRect(24, 24, 976, 372);
  c.textAlign = "center";
  c.textBaseline = "middle";
  const pitch = 350 / lines.length;
  lines.forEach((text, i) => {
    c.font = `600 ${Math.min(38, pitch * 0.86)}px Palatino, "Palatino Linotype", Georgia, serif`;
    for (const [d, color] of [[2.5, "#241712"], [0, "#9a7763"]]) {
      c.fillStyle = color;
      c.fillText(text, 512 + d, 36 + pitch * (i + 0.5) + d, 930);
    }
  });
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return new T.MeshLambertMaterial({ map });
}

// A square shaft with sloping sides, for the plinths and obelisks.
function taper(quad, s, o, low, high, w, W, color) {
  const p = (x, z, h, r) => [s + x * r, h, o + z * r];
  for (const [x, z, X, Z] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]])
    quad(p(x, z, low, w), p(X, Z, low, w), p(X, Z, high, W), p(x, z, high, W), color);
}
function obelisk({ group, skin: { quad }, solid: { rod, ball }, ground }, s, side, base, material) {
  const o = side * 15.2;
  const foot = Math.min(ground(s, o), base) - 2;
  taper(quad, s, o, foot, base + 0.5, 3.75, 3.75, lime);
  taper(quad, s, o, base + 0.5, base + 1.3, 3.75, 3, lime);
  taper(quad, s, o, base + 1.3, base + 3.8, 3, 3, lime);
  taper(quad, s, o, base + 3.8, base + 4.1, 3.3, 3.45, limeDark);
  taper(quad, s, o, base + 4.1, base + 4.35, 3.45, 3.45, lime);
  taper(quad, s, o, base + 4.35, base + 4.75, 3.45, 2.35, limeDark);
  taper(quad, s, o, base + 4.75, base + 5.35, 2.35, 1.8, lime);
  taper(quad, s, o, base + 5.35, base + 7, 1.8, 1.72, lime);
  taper(quad, s, o, base + 7, base + 15.8, 1.68, 1.08, lime);
  taper(quad, s, o, base + 15.8, base + 18.2, 1.08, 0.02, limeDark);
  // Scrolled brackets hold white globes on the two faces along the river.
  for (const x of [-1, 1]) {
    const at = (r, h) => [s + x * r, base + h, o];
    rod(at(1.3, 11), at(1.9, 11.1), 0.5, bronze);
    rod(at(1.9, 11.1), at(2.3, 12), 0.45, bronze);
    rod(at(2.3, 12), at(2.3, 12.7), 0.4, bronze);
    ball(s + x * 2.3, base + 13.2, o, 1.15, globe);
  }
  if (material) {
    const mesh = new T.Mesh(new T.PlaneGeometry(4.9, 2), material);
    mesh.name = "Weeks Footbridge tablet";
    mesh.position.set(s - 3.03, base + 2.55, -o);
    mesh.rotation.y = -Math.PI / 2;
    group.add(mesh);
  }
}

// Turned balusters, as one instanced shape.
function balusters(group, spots) {
  const outline = [[0.3, 0], [0.3, 0.28], [0.15, 0.32], [0.2, 0.42], [0.3, 0.66], [0.27, 0.95], [0.14, 1.42], [0.12, 1.62], [0.19, 1.68], [0.16, 1.74], [0.29, 1.82], [0.29, 2.02]];
  const shape = new T.LatheGeometry(outline.map(([r, h]) => new T.Vector2(r, h)), 8);
  const mesh = new T.InstancedMesh(shape, new T.MeshLambertMaterial({ color: lime, side: T.DoubleSide }), spots.length);
  const m = new T.Matrix4();
  spots.forEach(([s, h, o], i) => mesh.setMatrixAt(i, m.makeTranslation(s, h, -o)));
  mesh.name = "Weeks Footbridge balusters";
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
}

function draw(kit) {
  const { group, solid, skin, paint, g, ground } = kit,
    { from, to } = weeks;
  const up = (h) => (s) => g(s) + h;
  // Square concrete slabs, three to a side.
  skin.strip(from, to, -HALF + 0.6, HALF - 0.6, up(0.45), up(0.45), 0xa2998c);
  for (const o of [-7.6, -3.8, 0, 3.8, 7.6]) paint.strip(from, to, o - 0.05, o + 0.05, up(0.47), up(0.47), 0x6e675d);
  for (let s = from; s < to; s += 3.8) paint.strip(s, s + 0.1, -HALF + 1, HALF - 1, up(0.47), up(0.47), 0x6e675d);
  const faces = [-HALF, HALF];
  vaults(skin, { g, arches, faces, ring: 1.6, wall: brick, stones: [lime, lime, limeDark], under: 0x6b625a, top: -0.4 });
  const stops = [from, ...arches.flatMap(({ a, b }) => [a, b]), to],
    spots = [];
  for (const o of faces) {
    const out = Math.sign(o);
    for (let i = 0; i < stops.length; i += 2) {
      const wet = i > 0 && i < stops.length - 2;
      wall(skin, g, stops[i], stops[i + 1], o, wet ? () => -4 : (s, p) => ground(s, p + out * 3) - 2, brick, -0.4);
    }
    // String course, plinth and broad moulded handrail.
    addBarrier(group, RAIL.map(s => [s, o - out * 0.5]), 1.4, 3.75, g);
    run(solid, g, RAIL[0], RAIL[1], o, -0.7, 0.3, 1.1, lime);
    run(solid, g, RAIL[0], RAIL[1], o - out * 0.5, 0.3, 1.05, 1.1, lime);
    run(solid, g, RAIL[0], RAIL[1], o - out * 0.5, 3.05, 3.35, 0.95, limeDark);
    run(solid, g, RAIL[0], RAIL[1], o - out * 0.5, 3.35, 3.75, 1.4, lime);
    // Piers every bay, with six balusters between.
    const bays = 26,
      bay = (RAIL[1] - RAIL[0]) / bays;
    for (let i = 0; i <= bays; i++) {
      const s = RAIL[0] + i * bay;
      solid.block(s, o - out * 0.5, g(s) + 0.3, g(s) + 3.3, 1.9, 1.15, lime);
      if (i < bays) for (let k = 1; k <= 9; k++) {
        const x = s + 0.95 + ((bay - 1.9) * (k - 0.5)) / 9;
        spots.push([x, g(x) + 1.05, o - out * 0.5]);
      }
    }
    // White tube handrails on the steep ends.
    for (const [a, b] of [[156, 236], [430, 510]])
      for (const h of [2, 3.1])
        for (let s = a; s < b; s += 10) solid.rod([s, g(s) + h, o - out * 1.7], [s + 10, g(s + 10) + h, o - out * 1.7], 0.15, 0xd9d9d3);
    for (const [a, b] of [[156, 236], [430, 510]])
      for (let s = a; s <= b; s += 8) solid.rod([s, g(s) + 0.45, o - out * 1.7], [s, g(s) + 3.1, o - out * 1.7], 0.15, 0xd9d9d3);
    for (const s of [282, 384]) {
      const h = g(s);
      solid.block(s, o + out * 0.7, -4, 3, 11.4, 2.6, limeDark);
      solid.block(s, o + out * 0.5, 3, h - 0.4, 9, 1.4, lime);
      // Round stone panel on each pier.
      solid.rod([s, h - 6.6, o + out * 1.1], [s, h - 6.6, o + out * 1.55], 5.4, limeDark);
      solid.rod([s, h - 6.6, o + out * 1.3], [s, h - 6.6, o + out * 1.7], 4, brick);
      // Tall lamps with globes, in pairs above each pier.
      for (const d of [-3.4, 3.4]) {
        solid.block(s + d, o - out * 0.5, h + 0.3, h + 3.9, 2, 1.5, lime);
        solid.rod([s + d, h + 3.8, o - out * 0.5], [s + d, h + 4.6, o - out * 0.5], 0.75, bronze);
        solid.rod([s + d, h + 4.6, o - out * 0.5], [s + d, h + 11.4, o - out * 0.5], 0.36, bronze);
        solid.ball(s + d, h + 12, o - out * 0.5, 1.2, globe);
      }
    }
    for (const s of [185, 481]) solid.block(s, o + out * 0.5, -4, 3, 9.6, 2, limeDark);
  }
  balusters(group, spots);
  const recognition = plate(tablets.weeks),
    donors = plate(tablets.donors);
  for (const s of [RAIL[0] - 3, RAIL[1] + 3])
    for (const side of [-1, 1]) obelisk(kit, s, side, g(s), s < 300 ? (side > 0 ? recognition : donors) : null);
}
export const weeksBridge = (scene, terrain) => weeks.build(scene, terrain, draw);
