// Western Avenue Bridge. Station s runs from Cambridge toward Boston, and
// positive offsets face downstream. Deck heights and parapet lines follow 2021
// USGS lidar. The masonry and tablet follow photographs taken on
// December 27, 2026. See walk/WESTERN-AVENUE-BRIDGE.md.
import * as T from "three";
import { crossing } from "./river-spans.mjs";
import { stoneArches } from "./stone-arches.mjs";

const RIGHT = -29.2,
  LEFT = 31.7;
const flare = {
  right: [[24, -62], [48, -34], [64, RIGHT], [356, RIGHT], [372, -30.5], [400, -42], [416, -56]],
  left: [[44, 58], [60, 34], [66, LEFT], [358, LEFT], [374, 33.5], [396, 42], [414, 56]],
};
export const western = crossing({
  name: "Western Avenue Bridge",
  course: "Western Avenue",
  start: [-1075, -4985.6],
  axis: [-0.99505094, -0.09936612],
  right: RIGHT,
  left: LEFT,
  open: [56, 388],
  flare,
  // Median deck return every 25 ft.
  level: {
    from: -50,
    step: 25,
    heights: [12.7, 13, 14, 14.5, 15.9, 16.9, 17.6, 18.1, 18.8, 19.5, 19.8, 19.8, 19.5, 19.1, 18.5, 18, 17.5, 16.6, 15.5, 14.4, 13.7],
  },
});
// The outer ends are shore stations. The piers and rises are by eye.
export const arches = [
  { a: 84, b: 165, foot: 2, crown: 14 },
  { a: 176, b: 261, foot: 2, crown: 15.9 },
  { a: 272, b: 353, foot: 2, crown: 14 },
];

export const inscription = [
  ["WESTERN AVENUE BRIDGE", 512, 54, 58],
  ["BUILT 1924", 512, 96, 26],
  ["COMMONWEALTH OF MASSACHUSETTS", 512, 132, 38],
  ["METROPOLITAN DISTRICT COMMISSION", 512, 172, 38],
  ["JAMES A. BAILEY   COMMISSIONER", 512, 208, 26],
  ["ASSOCIATE COMMISSIONERS", 512, 238, 26],
  ["FRANK A. BAYRD", 270, 270, 26],
  ["WILLIAM H. SQUIRE", 270, 300, 26],
  ["FRANK G. HALL", 754, 270, 26],
  ["GEORGE B. WASON", 754, 300, 26],
  ["JOHN R. RABLIN", 270, 336, 20],
  ["CHIEF ENGINEER", 270, 358, 20],
  ["DESMOND & LORD", 754, 336, 20],
  ["ARCHITECTS", 754, 358, 20],
  ["T. STUART & SON CO. CONTRACTORS", 512, 398, 22],
];
function tablet({ group, solid, g }) {
  const s = 98,
    o = LEFT - 1.7,
    h = g(s) + 1.75;
  solid.block(s, o, h - 1.2, h + 1.2, 5.6, 0.12, 0x46554d);
  let map = null;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 430;
    const c = canvas.getContext("2d");
    c.fillStyle = "#5d6b62";
    c.fillRect(0, 0, 1024, 430);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = i % 3 ? "rgba(40,54,48,.16)" : "rgba(178,196,184,.16)";
      c.fillRect((i * 397) % 1024, (i * 211 + ((i * 17) % 13)) % 430, 5, 2);
    }
    c.lineWidth = 9;
    c.strokeStyle = "#3b4841";
    c.strokeRect(10, 10, 1004, 410);
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (const [text, x, y, size] of inscription) {
      c.font = `700 ${size}px Palatino, "Palatino Linotype", Georgia, serif`;
      for (const [d, color] of [[2, "#26312c"], [0, "#a9b8ad"]]) {
        c.fillStyle = color;
        c.fillText(text, x + d, y + d, 930);
      }
    }
    // State seal between the two columns of names.
    c.strokeStyle = "#a9b8ad";
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(512, 318, 36, 52, 0, 0, 7);
    c.moveTo(494, 296);
    c.lineTo(530, 296);
    c.lineTo(530, 324);
    c.quadraticCurveTo(528, 342, 512, 350);
    c.quadraticCurveTo(496, 342, 494, 324);
    c.closePath();
    c.stroke();
    map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
  }
  const plate = new T.Mesh(new T.PlaneGeometry(5.4, 2.27), new T.MeshLambertMaterial(map ? { map } : { color: 0x5d6b62 }));
  plate.name = "Western Avenue Bridge tablet";
  plate.position.set(s, h, -(o - 0.09));
  group.add(plate);
}

const draw = (kit) => {
  stoneArches(kit, western, {
    arches,
    flare,
    ends: [[30, 410], [48, 408]],
    tone: { wall: 0x9b948a, trim: 0xaaa295, dark: 0x7d776d, cap: 0x9a938a, ashlar: 0x8b857b, under: 0x5d5952 },
    poles: [[70, 1], [70, -1], [140, -1], [190, 1], [260, -1], [310, 1], [372, -1]],
  });
  tablet(kit);
};
export const westernBridge = (scene, terrain) => western.build(scene, terrain, draw);
