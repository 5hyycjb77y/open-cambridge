// Anderson Memorial Bridge between JFK Street and North Harvard Street.
// Station s runs from Cambridge toward Boston, and positive offsets face
// downstream, toward Weld Boathouse. Deck heights, parapet lines, pillars and
// lamps follow 2021 USGS lidar. Brickwork and inscriptions follow photographs
// taken on December 27, 2026. See walk/ANDERSON-BRIDGE.md.
import { addBarrier } from "./bridge-barriers.mjs";
import * as T from "three";
import { crossing, floor, offset, parapet, skirt, vaults, wall } from "./river-spans.mjs";

const HALF = 32.4;
const flare = {
  right: [[150, -38], [206, -38], [208, -44], [243, -44], [245, -HALF], [488, -HALF], [490, -38], [508, -38.5], [520, -42], [532, -47], [545, -56], [556, -67]],
  left: [[152, 38], [243, 38], [245, HALF], [488, HALF], [490, 38.5], [510, 39], [520, 43], [530, 50], [540, 60], [544, 65]],
};
export const anderson = crossing({
  name: "Anderson Memorial Bridge",
  course: "Anderson",
  start: [-2807.4, -2989.9],
  axis: [-0.53334882, -0.8458954],
  right: -HALF,
  left: HALF,
  open: [236, 500],
  flare,
  // Median deck return every 25 ft.
  level: {
    from: 100,
    step: 25,
    heights: [12.2, 13.2, 14.4, 15.7, 17.3, 18.9, 20.1, 21.2, 21.9, 22.3, 22.6, 22.7, 22.5, 22.2, 21.6, 20.9, 19.9, 18.7, 17.6, 16.7, 15.9],
  },
});
// The outer ends are shore stations. The piers and rises are by eye.
export const arches = [
  { a: 257, b: 324, foot: 2.6, crown: 16.4 },
  { a: 335, b: 404, foot: 2.6, crown: 18.2 },
  { a: 415, b: 482, foot: 2.6, crown: 16.2 },
];
const LAMPS = [148, 188, 228, 264, 304, 346, 388, 432, 470, 516];
const brick = 0x8c5545,
  brickDark = 0x74443a,
  granite = 0xb3a094,
  graniteDark = 0x9a887d,
  panel = 0xa49e95,
  bronze = 0x33352f,
  iron = 0x1f2324,
  marble = "#dcdad3";

// Four pillars stand where the parapets end. `face` is the side with the text.
export const pillars = [
  { s: 560, o: -70.5, face: 1, text: ["ON EITHER SIDE OF THE", "RIVER THERE WAS THE", "TREE OF LIFE WHICH BARE", "TWELVE MANNER OF FRUITS",
    "AND YIELDED HER FRUIT EVERY", "MONTH AND THE LEAVES OF", "THE TREE WERE FOR THE", "HEALING OF THE NATIONS", ">REV XXII 2", "", "", "=ANDERSON BRIDGE", "=1913"] },
  { s: 547, o: 68.5, face: 1, text: ["THE MULTITUDE OF THE", "WISE IS THE WELFARE", "OF THE WORLD", ">WIS OF SOL VII 24", "", "=THIS BRIDGE WAS BUILT", "=UNDER THE DIRECTION OF THE",
    "=METROPOLITAN PARK COMMISSION", "=CHIEF ENGINEER", "=JOHN RICHARD RABLIN", "", "=ARCHITECTS", "=EDMUND MARCH WHEELWRIGHT", "=PARKMAN BLAKE HAVEN", "=EDWARD HARRISON HOYT", "", "=BUILDERS",
    "=HOLBROOK CABOT & ROLLINS CORPORATION"] },
  { s: 148.5, o: 38.5, face: -1, stars: true, text: ["=MAY THIS BRIDGE", "=BUILT IN MEMORY OF", "=A SCHOLAR AND SOLDIER", "=CONNECTING THE COLLEGE YARD", "=AND PLAYING FIELDS OF HARVARD",
    "=BE AN EVER PRESENT REMINDER", "=TO STUDENTS PASSING OVER IT", "=OF LOYALTY TO COUNTRY", "=AND ALMA MATER", "=AND A LASTING SUGGESTION", "=THAT THEY SHOULD DEVOTE",
    "=THEIR MANHOOD DEVELOPED", "=BY STUDY AND PLAY", "=ON THE BANKS OF THIS RIVER", "=TO THE NATION AND ITS NEEDS"] },
  // This one was only photographed from across the road, so it has no text.
  { s: 146.5, o: -38.5, face: -1, text: [] },
];
export const marker = ["GREAT BRIDGE", "", "STOOD ON THIS SITE. BUILT 1662.", "SWEPT AWAY BY FLOOD 1685.", "REBUILT 1690.", "FOR 130 YEARS THE ONLY BRIDGE OVER", "THE CHARLES RIVER ON THE ROAD FROM", "CAMBRIDGE TO BOSTON.", "",
  "APRIL 19, 1775. THE BRITISH RELIEF", "UNDER LORD PERCY CROSSED HERE", "ON ITS WAY TO LEXINGTON.", "", "OVER THIS BRIDGE COLONEL THOMAS", "GARDENER WAS CARRIED WOUNDED", "AND DYING AFTER THE BATTLE OF", "BUNKER HILL."];

function texture(width, height, paint) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d"));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
// Harvard's arms on a wreath under a loop of ribbon.
function wreath(c, x, y, k) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.strokeStyle = c.fillStyle = "#3a3b35";
  c.lineCap = "round";
  c.lineWidth = 13;
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(0, -84);
    c.bezierCurveTo(d * 12, -128, d * 48, -122, d * 40, -92);
    c.bezierCurveTo(d * 62, -128, d * 108, -118, d * 92, -70);
    c.stroke();
    c.beginPath();
    c.moveTo(0, 92);
    c.bezierCurveTo(d * 14, 128, d * 52, 124, d * 40, 100);
    c.stroke();
    for (let i = 0; i < 9; i++) {
      const t = 0.35 + i * 0.27;
      c.beginPath();
      c.ellipse(d * 76 * Math.sin(t + 0.5), -88 * Math.cos(t + 0.25) + 14, 19, 10, d * (t - 1.2), 0, 7);
      c.fill();
    }
  }
  c.beginPath();
  c.moveTo(-52, -62);
  c.quadraticCurveTo(0, -48, 52, -62);
  c.lineTo(50, 14);
  c.quadraticCurveTo(44, 62, 0, 84);
  c.quadraticCurveTo(-44, 62, -50, 14);
  c.closePath();
  c.fill();
  c.strokeStyle = "#6d6c61";
  c.lineWidth = 4;
  c.stroke();
  c.fillStyle = "#77766a";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "700 22px Georgia, serif";
  for (const [word, a, b] of [["VE", -24, -28], ["RI", 24, -28], ["TAS", 0, 26]]) {
    c.lineWidth = 2;
    c.strokeRect(a - 20, b - 16, 40, 32);
    c.fillText(word, a, b + 1);
  }
  c.restore();
}
function star(c, x, y, points) {
  c.fillStyle = "#3a3b35";
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? 17 : 38,
      t = (Math.PI * i) / points;
    c.lineTo(x + r * Math.sin(t), y - r * Math.cos(t));
  }
  c.fill();
}
const tablet = ({ text, stars }) =>
  texture(512, 1152, (c) => {
    c.fillStyle = marble;
    c.fillRect(0, 0, 512, 1152);
    for (let i = 0; i < 700; i++) {
      c.fillStyle = "rgba(120,124,122,.07)";
      c.fillRect((i * 197) % 512, (i * 331 + ((i * 17) % 13)) % 1152, 24, 5);
    }
    wreath(c, 256, stars ? 180 : 230, stars ? 1.15 : 1.45);
    if (stars) {
      star(c, 120, 385, 8);
      star(c, 392, 385, 4);
    }
    const top = stars ? 470 : 450,
      pitch = Math.min(46, (1090 - top) / Math.max(1, text.length));
    c.fillStyle = "#33342f";
    c.textBaseline = "middle";
    text.forEach((line, i) => {
      const mode = "=>".includes(line[0]) && line ? line[0] : "";
      c.textAlign = mode === "=" ? "center" : mode === ">" ? "right" : "left";
      c.font = `600 ${mode === "=" ? pitch * 0.7 : pitch * 0.8}px Optima, Candara, "Gill Sans", sans-serif`;
      c.fillText(line.slice(mode ? 1 : 0), mode === "=" ? 256 : mode === ">" ? 476 : 52, top + pitch * i, 452);
    });
  });
function plane(group, name, width, height, map, color, [s, h, o], turn) {
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshLambertMaterial(map ? { map } : { color }));
  mesh.name = name;
  mesh.position.set(s, h, -o);
  mesh.rotation.y = turn;
  group.add(mesh);
}

function pillar({ group, solid, ground, g }, spec) {
  const { s, o, face } = spec,
    h = g(s) + 0.2;
  const slab = (low, high, w, color) => solid.block(s, o, h + low, h + high, w, w, color);
  slab(Math.min(0, ground(s, o) - h) - 1, 0.7, 4.7, granite);
  slab(0.7, 1.9, 4.1, brick);
  slab(1.9, 2.15, 4.2, granite);
  slab(2.15, 3.2, 4.1, brick);
  slab(3.2, 3.8, 4.4, granite);
  slab(3.8, 9.4, 3.5, brick);
  // Granite blocks alternate with brick up each corner.
  for (let i = 0; i < 5; i++) slab(3.8 + i * 1.13, 4.45 + i * 1.13, 3.72, i % 2 ? granite : graniteDark);
  slab(9.4, 9.75, 4.1, granite);
  slab(9.75, 10.1, 4.7, graniteDark);
  slab(10.1, 10.45, 4.3, granite);
  plane(group, "Anderson Memorial Bridge tablet", 2.42, 5.4, tablet(spec), 0xdcdad3, [s + face * 1.93, h + 6.6, o], (face * Math.PI) / 2);
  solid.block(s + face * 1.8, o, h + 3.85, h + 9.35, 0.2, 2.6, 0xcfcdc6);
  // Bronze armor, flags and shields, with an eagle on top.
  const b = h + 10.45;
  solid.ball(s, b + 0.55, o, 3, bronze);
  solid.ball(s + face * 0.35, b + 1.3, o, 2, 0x3c4038);
  solid.ball(s + face * 0.5, b + 2.2, o, 1, bronze);
  for (let i = 0; i < 10; i++) {
    const t = (Math.PI * 2 * i) / 10;
    solid.rod([s + 1.6 * Math.cos(t), b + 0.05, o + 1.6 * Math.sin(t)], [s + 0.45 * Math.cos(t + 0.5), b + 2.5, o + 0.45 * Math.sin(t + 0.5)], 0.22, i % 2 ? 0x44493f : bronze);
  }
  solid.block(s, o, b + 2.5, b + 2.68, 0.9, 1.7, bronze);
  const at = (d, h, w) => [s + face * d, b + h, o + w];
  solid.rod(at(0, 2.7, 0), at(0.06, 3.5, 0), 0.8, bronze);
  solid.rod(at(0.06, 3.5, 0), at(0.12, 4.15, 0), 0.62, bronze);
  solid.rod(at(0.12, 4.15, 0), at(0.2, 4.6, 0), 0.36, bronze);
  solid.ball(s + face * 0.24, b + 4.72, o, 0.42, bronze);
  solid.rod(at(0.4, 4.74, 0), at(0.6, 4.62, 0), 0.12, 0x5a5d50);
  // Wings raised at the shoulder and folded down past the perch.
  for (const d of [-1, 1])
    for (let k = 0; k < 5; k++)
      solid.rod(at(0.1 - k * 0.04, 4.45 - k * 0.12, d * (0.42 + k * 0.12)), at(-0.22, 2.35 + k * 0.17, d * (0.3 + k * 0.15)), 0.2, k % 2 ? 0x44493f : bronze);
}

// A rough granite stone with a green bronze plate, beside the pillar.
function greatBridge({ group, solid, ground, g }) {
  const s = 566,
    o = -79.5,
    h = Math.max(ground(s, o), g(s) - 1.2);
  solid.block(s, o, h - 1.5, h + 0.55, 1.7, 3, 0xb9b8b2);
  solid.block(s, o, h + 0.55, h + 3.7, 1.35, 2.6, 0xcfcdc6);
  solid.block(s, o, h + 3.7, h + 3.85, 1.1, 2.3, 0xcfcdc6);
  const map = texture(640, 704, (c) => {
    c.fillStyle = "#a9713c";
    c.fillRect(0, 0, 640, 704);
    c.fillStyle = "#6f9d8c";
    c.fillRect(22, 22, 596, 660);
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = i % 2 ? "rgba(52,92,80,.16)" : "rgba(170,206,190,.14)";
      c.fillRect(22 + ((i * 397) % 588), 22 + ((i * 211 + ((i * 17) % 13)) % 652), 8, 4);
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    marker.forEach((line, i) => {
      c.font = `700 ${i ? 25 : 36}px Palatino, Georgia, serif`;
      for (const [d, color] of [[2, "#2f4d43"], [0, "#c08a4d"]]) {
        c.fillStyle = color;
        c.fillText(line, 320 + d, 62 + i * 35 + d, 560);
      }
    });
  });
  plane(group, "Great Bridge marker", 1.75, 1.92, map, 0x6f9d8c, [s + 0.69, h + 2.35, o], Math.PI / 2);
}

function lamp({ rod, ball, block }, s, o, h) {
  rod([s, h, o], [s, h + 0.7, o], 1.1, iron);
  rod([s, h + 0.7, o], [s, h + 3, o], 0.62, iron);
  rod([s, h + 3, o], [s, h + 11.2, o], 0.36, iron);
  rod([s, h + 11.2, o - 0.7], [s, h + 11.2, o + 0.7], 0.12, iron);
  rod([s, h + 11.2, o], [s, h + 11.7, o], 0.7, iron);
  block(s, o, h + 11.7, h + 12.9, 0.95, 0.95, 0xe9dfc2);
  for (const a of [-0.48, 0.48]) for (const b of [-0.48, 0.48]) rod([s + a, h + 11.7, o + b], [s + a, h + 13, o + b], 0.1, iron);
  rod([s, h + 12.9, o], [s, h + 13.2, o], 1.5, iron);
  ball(s, h + 13.4, o, 0.8, iron);
  rod([s, h + 13.6, o], [s, h + 14.2, o], 0.14, iron);
}

// Lines of corner points between two stations.
const cut = (line, a, b) => [[a, offset(line, a)], ...line.filter(([s]) => s > a && s < b), [b, offset(line, b)]];

function draw(kit) {
  const { solid, skin, g, ground } = kit,
    faces = [-HALF, HALF],
    wet = () => -4;
  floor(skin, anderson, g, 150, 556, 21, 0x55565a, 0xb8b5ac);
  vaults(skin, { g, arches, faces, ring: 1.7, wall: panel, stones: [brickDark, brick], under: 0x6a665f, top: -2.4 });
  for (const o of faces) {
    const out = Math.sign(o),
      line = out < 0 ? flare.right : flare.left,
      start = line[0][0],
      end = line.at(-1)[0];
    for (let i = 1; i < arches.length; i++) wall(skin, g, arches[i - 1].b, arches[i].a, o, wet, panel, -2.4);
    const foot = (s, p) => (s > 240 && s < 498 ? -4 : ground(s, p + out * 3) - 2);
    skirt(skin, g, cut(line, start, arches[0].a), foot, brick, -0.6);
    skirt(skin, g, cut(line, arches.at(-1).b, end), foot, brick, -0.6);
    // Brick parapet with granite panels and coping, over a granite belt and
    // four projecting courses of brick.
    const inner = cut(line, start, end).map(([s, p]) => [s, p - out * 1.05]);
    addBarrier(kit.group, inner, 2.25, 3.85, g);
    parapet(solid, g, inner, [
      [-0.1, 3.1, 1.6, brick],
      [3.1, 3.85, 2.25, granite],
    ]);
    const face = cut(line, start, end).map(([s, p]) => [s, p - out * 0.2]);
    parapet(solid, g, face, [
      [-1.3, -0.1, 1.1, granite],
      [-1.75, -1.3, 0.9, brick],
      [-2.05, -1.85, 0.7, brickDark],
      [-2.5, -2.1, 0.55, brick],
    ]);
    for (let i = 1; i < inner.length; i++) {
      const [a, p] = inner[i - 1],
        [b, q] = inner[i],
        length = Math.hypot(b - a, q - p),
        n = Math.floor(length / 7);
      for (let k = 0; k < n; k++) {
        const at = (t) => [a + (b - a) * t, p + (q - p) * t],
          [s, w] = at((k + 0.17) / n),
          [e, z] = at((k + 0.83) / n);
        solid.beam([s, g(s) + 1.75, w], [e, g(e) + 1.75, z], 1.74, 1.5, k % 2 ? granite : graniteDark);
      }
    }
    // Banded piers of brick and granite, from the water to the coping.
    for (const s of [329.5, 409.5]) {
      solid.block(s, o + out * 1, -4, 1.8, 13.4, 4.4, 0xc7c0b2);
      solid.block(s, o + out * 0.9, 1.8, 2.6, 12, 3.6, granite);
      const top = g(s) + 3;
      for (let h = 2.6, i = 0; h < top; h += 0.95, i++)
        solid.block(s, o + out * 0.35, h, Math.min(top, h + 0.95), i % 2 ? 9 : 8.7, i % 2 ? 2.5 : 2.3, i % 2 ? granite : brick);
      solid.block(s, o - out * 0.5, g(s) - 0.1, g(s) + 3.2, 9, 3.4, brick);
      solid.block(s, o - out * 0.4, g(s) + 3.1, g(s) + 4.1, 9.6, 4, granite);
    }
    // Tall granite panels on the bastions beside the outer arches.
    for (const s of [226, 249.5, 494]) {
      const p = offset(line, s),
        w = s === 226 ? 12 : 5;
      solid.block(s, p + out * 0.05, 4.5, g(s) - 3.4, w, 0.4, panel);
    }
    for (const s of LAMPS) lamp(solid, s, out * 22.5, g(s) + 0.4);
  }
  // Red brick paving rounds the corner at North Harvard Street.
  const corner = [[545, -56], [549, -84], [562, -88], [576, -86], [586, -76], [590, -62], [588, -46], [556, -44]];
  for (let i = 1; i < corner.length - 1; i++) {
    const at = ([s, o]) => [s, g(s) + 0.22, o];
    skin.quad(at(corner[0]), at(corner[i]), at(corner[i + 1]), at(corner[i + 1]), 0xa8756a);
  }
  for (const spec of pillars) pillar(kit, spec);
  greatBridge(kit);
}
export const andersonBridge = (scene, terrain) => anderson.build(scene, terrain, draw);
