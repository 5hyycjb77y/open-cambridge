// Smoot marks on the upstream sidewalk of the Harvard Bridge, as photographed
// on December 26, 2026. A Smoot is 5 ft 7 in, counted from the Boston end.
// Contributor transcription, with selected views in evidence/photos.
// Lettering is redrawn with simple strokes.
// See walk/AVENUE-BRIDGE.md.
import * as T from "three";

export const SMOOT = 67 / 12;
const LAST = 364.4,
  FIRST = -32;
// Station along the bridge, in feet toward Boston, of a Smoot count.
export const smootStation = (n) => FIRST + (LAST - n) * SMOOT;

const ink = {
  y: "#f1c52c", // yellow
  w: "#efe083", // worn pale yellow
  g: "#55b153", // green
  d: "#2f8a50", // dark green
  l: "#5dc63f", // lime
  p: "#8179cf", // purple
  r: "#9d3d50", // dark red
  k: "#33363b", // black
  b: "#2d73cc", // blue
  s: "#5470a3", // spray blue
  m: "#ec5f93", // pink
  c: "#6cc5e4", // light blue
  i: "#f2f1ec", // white
};

// [count, tick color, number, its colors, options]. A color string shorter
// than the number repeats its last color.
export const marks = [
  [364.4, "g", "364.4", "g", { word: "yyydyy", ear: true }],
  [360, "y", "360", "y"],
  [350, "y", "350", "y", { word: "ydydyd" }],
  [340, "y", "340", "y"],
  [333, "", "333rd", "w", { art: "patch", worn: 0.3 }],
  [330, "y", "330", "dyy"],
  [320, "y", "320", "y"],
  [314, "y", "3.14", "yddy"],
  [310, "d", "310", "d"],
  [303, "r", "", "", { art: "music" }],
  [300, "y", "300", "p", { word: "pyyyyp" }],
  [290, "p", "290", "p"],
  [280, "g", "280", "pgy"],
  [270, "y", "270", "pyp"],
  [260, "p", "260", "p"],
  [259, "s", "259", "s", { art: "hollow", worn: 0.2 }],
  [250, "p", "250", "ygy", { word: "ggppgg" }],
  [240, "p", "240", "p"],
  [230, "y", "230", "gpy"],
  [229, "y", "229", "ryr", { worn: 0.15 }],
  [220, "p", "220", "ypg"],
  [216.5, "w", "21", "w", { drop: 0.45 }],
  [214, "p", "2o14", "p", { worn: 0.35 }],
  [210, "g", "210", "pgp"],
  [200, "y", "200", "p", { word: "gygygy" }],
  [190, "g", "190", "y", { word: "gggggg" }],
  [182.2, "d", "", "", { art: "halfway" }],
  [180, "l", "180", "l"],
  [170, "p", "170", "p"],
  [160, "g", "160", "gpg"],
  [150, "p", "150", "pgp", { word: "gpggpg" }],
  [140, "p", "140", "l"],
  [130, "l", "130", "l", { cap: true }],
  [120, "g", "420", "ppl"],
  [110, "p", "110", "l"],
  [106, "p", "106", "p", { edge: "g", worn: 0.3, size: 1.75 }],
  [102, "r", "", "", { art: "flag" }],
  [100, "p", "100", "lpl", { word: "lpllpl" }],
  [99, "m", "99", "m", { art: "loved" }],
  [98, "k", "9", "k", { art: "ball" }],
  [94, "w", "94", "w", { worn: 0.45 }],
  [90, "p", "90", "p"],
  [89, "w", "AT9", "w", { worn: 0.2 }],
  [87, "d", "87.", "d", { worn: 0.35, size: 1.75 }],
  [86, "", "86", "w", { worn: 0.3, size: 1.6 }],
  [85, "p", "85", "p", { worn: 0.2 }],
  [84, "p", "84", "p", { edge: "l", worn: 0.2 }],
  [83, "p", "83", "p", { edge: "w", halo: true }],
  [82, "d", "82", "d", { size: 1.7 }],
  [81, "b", "B", "b", { art: "bone" }],
  [80, "l", "80", "pl"],
  [79, "g", "79", "g", { worn: 0.85, size: 1.15 }],
  [78.7, "i", "78 7", "rccr", { art: "star", size: 1.2 }],
  [77, "y", "77", "y", { worn: 0.35 }],
].map(([at, tick, text, colors, options = {}]) => ({ at, tick, text, colors, ...options }));

// Single strokes in a box 10 wide and 14 high.
const strokes = {
  0: "M5 1.5C8 1.5 8.6 4.5 8.6 7S8 12.5 5 12.5 1.4 9.5 1.4 7 2 1.5 5 1.5Z",
  1: "M5 1.2V12.8",
  2: "M1.6 4C2 1.5 4 1.2 5.2 1.3 8 1.5 8.6 4.5 7 6.8L1.6 12.4H8.8",
  3: "M1.8 2.2C5 .3 8.4 1.6 8 4.2 7.6 6.2 5.5 6.6 4 6.7 7 6.6 8.8 8 8.5 10 8 13 4.2 13.6 1.4 11.6",
  4: "M6.8 12.8V1.4L1.3 9H9",
  5: "M8.3 1.5H2.6L2 6.6C4 5.2 8.6 5.4 8.5 9 8.4 13 4 13.4 1.4 11.6",
  6: "M7.6 1.5C4 2.4 1.5 6 1.5 9.3 1.5 12 3.2 12.7 5 12.7 7.2 12.7 8.6 11.3 8.6 9.3 8.6 7.3 7.2 6.2 5.2 6.2 3.2 6.2 1.8 7.5 1.5 9.3",
  7: "M1.4 1.6H8.6L3.6 12.8",
  8: "M5 1.4C7.3 1.4 8 2.6 8 3.9S7 6.6 5 6.6 2 5.3 2 3.9 2.7 1.4 5 1.4ZM5 6.6C7.8 6.6 8.7 8.2 8.7 9.8S7.4 12.7 5 12.7 1.3 11.4 1.3 9.8 2.2 6.6 5 6.6Z",
  9: "M2.4 12.5C6 11.6 8.5 8 8.5 4.7 8.5 2 6.8 1.3 5 1.3 2.8 1.3 1.4 2.7 1.4 4.7 1.4 6.7 2.8 7.8 4.8 7.8 6.8 7.8 8.2 6.5 8.5 4.7",
  O: "M5 1.5C8 1.5 8.7 4.5 8.7 7S8 12.5 5 12.5 1.3 9.5 1.3 7 2 1.5 5 1.5Z",
  S: "M8.4 2.8C6 .7 1.8 1.1 1.9 4 2 7 8.4 6.4 8.4 10 8.4 13.2 3.6 13.4 1.4 11.2",
  M: "M1.4 12.8V1.5L5 8.5 8.6 1.5V12.8",
  T: "M1 1.6H9M5 1.6V12.8",
  H: "M1.6 1.2V12.8M8.4 1.2V12.8M1.6 7H8.4",
  A: "M1 12.8L5 1.3 9 12.8M2.6 9H7.4",
  L: "M2 1.2V12.4H8.4",
  F: "M8 1.6H2V12.8M2 7H7",
  W: "M.8 1.2L3 12.8 5 5 7 12.8 9.2 1.2",
  Y: "M1 1.2L5 7 9 1.2M5 7V12.8",
  E: "M8.2 1.6H2V12.4H8.4M2 7H7",
  U: "M1.6 1.2V9C1.6 13.8 8.4 13.8 8.4 9V1.2",
  R: "M2 12.8V1.6H5C9.4 1.6 9.4 7.2 5 7.2H2M5 7.2L8.6 12.8",
  V: "M1 1.2L5 12.8 9 1.2",
  D: "M2 1.6V12.4H4.4C10 12.4 10 1.6 4.4 1.6Z",
  B: "M2 1.4V12.7H5.4C9.6 12.7 9.4 6.9 5.4 6.9H2M2 1.4H5C8.6 1.4 8.6 6.9 5 6.9",
  r: "M2 5V12.8M2 8C3.5 5.4 5.5 5 7 5.6",
  d: "M8 1V12.8M8 9C8 5 2 5 2 9S8 13 8 9",
  o: "M4 5.5C6 5.5 6 9 4 9S2 5.5 4 5.5Z",
  "±": "M5 1.4V8M1.5 4.7H8.5M1.5 11.6H8.5",
  ".": "M2.6 12.2V12.3",
  "♥": "M5 11L1.8 6.6C1 3.4 4.4 2.6 5 5.2 5.6 2.6 9 3.4 8.2 6.6Z",
};
const slim = { ".": 0.45, 1: 0.62, o: 0.7, " ": 0.8 };

const sizeOf = (m) => m.size ?? 1.45;
const wide = (text, size) => [...text].reduce((w, ch) => w + size * 0.56 * (slim[ch] ?? 1), 0);
// Painted footprint in feet: along the bridge, then from the tick to the curb.
export function footprint(m) {
  const along = {
      halfway: 10.2, loved: 4.6, music: 3.4, flag: 2.2, patch: 5.4, star: 2.4,
    }[m.art] ?? Math.max(wide(m.text, sizeOf(m)) + 1.4, m.word ? 4.2 : 2.3);
  const across = { halfway: 5.4, loved: 4.6, music: 4.4, flag: 3.6 }[m.art] ?? (m.ear ? 5.6 : m.word ? 4.5 : 3.4);
  return [along, across];
}

// The atlas packs every mark at one scale. The plaque takes the last cell.
const PLAQUE = [2.1, 1.7],
  WIDTH = 28;
export function layout() {
  const cells = [...marks.map(footprint), PLAQUE].map(([w, h], i) => ({ i, w, h }));
  let x = 0, y = 0, row = 0;
  for (const c of [...cells].sort((a, b) => b.h - a.h)) {
    if (x + c.w > WIDTH) {
      x = 0;
      y += row + 0.1;
      row = 0;
    }
    c.x = x;
    c.y = y;
    x += c.w + 0.1;
    row = Math.max(row, c.h);
  }
  return { cells, width: WIDTH, height: y + row };
}

function glyph(c, ch, x, y, size, color, weight = 2.5) {
  if (!strokes[ch]) return;
  c.save();
  c.translate(x, y);
  c.scale((size * 0.56) / 10, size / 14);
  if (slim[ch]) c.translate(-5 * (1 - slim[ch]), 0);
  c.lineWidth = ch === "." ? 3.4 : weight;
  c.lineCap = ch === "." ? "round" : "square";
  c.lineJoin = "round";
  c.strokeStyle = c.fillStyle = color;
  const path = new Path2D(strokes[ch]);
  c.stroke(path);
  if (ch === "♥") c.fill(path);
  c.restore();
}
function write(c, text, colors, x, y, size, weight, drop = 0) {
  [...text].forEach((ch, i) => {
    glyph(c, ch, x, y + drop * i, size, ink[colors[i] ?? colors.at(-1)], weight);
    x += size * 0.56 * (slim[ch] ?? 1);
  });
}
const bar = (c, color, x, y, w, h) => {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
};

const art = {
  // Black backing and a dark ring behind a yellow 333rd.
  patch(c) {
    bar(c, "rgba(58,58,72,.62)", -2.05, 1.05, 4.1, 2.1);
    c.strokeStyle = "rgba(45,60,56,.8)";
    c.lineWidth = 0.13;
    c.beginPath();
    c.ellipse(-2.3, 1.95, 0.34, 0.72, 0, 0, 7);
    c.stroke();
  },
  // Angular 303 in dark red with a white edge, a white and black paddle below
  // it, and small music notes around it.
  music(c) {
    const path = new Path2D(
      "M-1.1 1.15L-.5 1.75-.75 2.05-.45 2.4-1 3.15M1-1M.55 1L1.15 1.6 .85 2 1.15 2.45 .6 3.1M0 1.2C.4 1.2 .42 3 0 3S-.4 1.2 0 1.2Z",
    );
    c.lineJoin = "miter";
    for (const [w, color] of [[0.42, ink.i], [0.24, ink.r]]) {
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke(path);
    }
    bar(c, ink.k, -0.4, 3.72, 1.35, 0.18);
    c.fillStyle = ink.i;
    c.beginPath();
    c.ellipse(-0.75, 3.8, 0.4, 0.36, 0, 0, 7);
    c.fill();
    bar(c, ink.r, -0.86, 3.6, 0.08, 0.4);
    c.lineWidth = 0.05;
    c.strokeStyle = c.fillStyle = ink.k;
    for (const [x, y] of [[1.5, 1.3], [-1.45, 2.1], [1.4, 2.8]]) {
      c.beginPath();
      c.moveTo(x, y + 0.4);
      c.lineTo(x, y);
      c.lineTo(x + 0.13, y + 0.12);
      c.stroke();
      c.beginPath();
      c.arc(x - 0.05, y + 0.42, 0.07, 0, 7);
      c.fill();
    }
  },
  halfway(c) {
    write(c, "HALF WAY", "d", -2.3, 1.1, 1.05, 2.2);
    write(c, "TO HELL", "d", -2.1, 2.4, 1.05, 2.2);
    const arrows = new Path2D(
      "M1.35 3.3L1.75 3.3 1.95 3.75 2.25 3.6 2.2 4.5 1.3 4.05 1.6 3.92Z M2.65 2.35L3.7 2.45 3.75 1.75 4.95 2.95 3.55 4 3.6 3.3 2.6 3.2Z",
    );
    c.save();
    c.lineWidth = 0.1;
    c.strokeStyle = ink.p;
    c.stroke(arrows);
    c.fillStyle = ink.d;
    c.fill(arrows);
    c.restore();
  },
  flag(c) {
    const x = -0.9, y = 1.2, w = 1.8, h = 2.1;
    c.save();
    // The outline keeps notches and a round hole from an earlier number.
    const shape = new Path2D();
    shape.rect(x, y, w, h);
    shape.ellipse(x + 0.52, y + h / 2, 0.29, 0.45, 0, 0, 7);
    shape.rect(x, y + 0.45, 0.13, 1.2);
    c.clip(shape, "evenodd");
    bar(c, "#2f50a2", x, y, w, h);
    for (const [t, color] of [[0.42, ink.i], [0.16, "#c23a45"]]) {
      c.strokeStyle = color;
      c.lineWidth = t;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + w, y + h);
      c.moveTo(x + w, y);
      c.lineTo(x, y + h);
      c.stroke();
    }
    for (const [t, color] of [[0.52, ink.i], [0.3, "#c23a45"]]) {
      bar(c, color, x + w / 2 - t / 2, y, t, h);
      bar(c, color, x, y + h / 2 - t / 2, w, t);
    }
    c.restore();
  },
  loved(c) {
    write(c, "UR L♥VED", "m", -1.95, 3.2, 1.0, 1.7);
    // A small drumstick on the Boston side.
    c.fillStyle = "#b98379";
    c.beginPath();
    c.ellipse(-1.55, 0.95, 0.3, 0.42, -0.5, 0, 7);
    c.fill();
    bar(c, ink.i, -1.4, 1.15, 0.36, 0.17);
    c.fillStyle = ink.i;
    for (const y of [1.14, 1.32]) {
      c.beginPath();
      c.arc(-1.05, y, 0.1, 0, 7);
      c.fill();
    }
  },
  ball(c) {
    c.fillStyle = ink.k;
    c.beginPath();
    c.ellipse(0.42, 1.95, 0.5, 0.76, 0, 0, 7);
    c.fill();
    c.fillStyle = "#c9c7bf";
    c.beginPath();
    c.ellipse(0.3, 1.75, 0.23, 0.33, 0, 0, 7);
    c.fill();
    glyph(c, "8", 0.18, 1.54, 0.42, ink.k, 2);
  },
  bone(c) {
    c.fillStyle = c.strokeStyle = ink.i;
    c.lineWidth = 0.22;
    c.beginPath();
    c.moveTo(0.48, 1.45);
    c.lineTo(0.42, 2.35);
    c.stroke();
    for (const [x, y] of [[0.35, 1.4], [0.62, 1.42], [0.28, 2.38], [0.56, 2.42]]) {
      c.beginPath();
      c.arc(x, y, 0.17, 0, 7);
      c.fill();
    }
  },
  // 78.7, with a white star for the decimal point.
  star(c) {
    bar(c, "rgba(58,140,84,.72)", -1.12, 1.1, 2.24, 1.5);
    c.fillStyle = ink.i;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.11 : 0.27, a = (i * Math.PI) / 5 - Math.PI / 2;
      c.lineTo(0.36 + r * Math.cos(a), 2.35 + r * Math.sin(a));
    }
    c.fill();
  },
};

function* draw(c, m, random) {
  const [w, h] = footprint(m),
    size = sizeOf(m),
    x = -wide(m.text, size) / 2;
  const tick = (grow, color) => bar(c, color, -0.14 - grow, 0.08 - grow, 0.28 + 2 * grow, 0.92 + 2 * grow);
  if (m.art && m.art !== "hollow") art[m.art](c);
  if (m.edge) {
    if (m.tick) tick(0.05, ink[m.edge]);
    write(c, m.text, m.edge, x, 1.2, size, m.halo ? 5 : 3.2);
  }
  if (m.tick) tick(0, ink[m.tick]);
  if (m.cap) bar(c, ink[m.tick], -0.42, 0.08, 0.84, 0.16);
  if (m.art === "loved") {
    glyph(c, "9", -0.42, 1.05, 2, ink.m, 2.4);
    glyph(c, "9", 0.75, 1.4, 1.25, ink.m, 1.8);
  } else if (m.art === "ball") glyph(c, "9", -0.86, 1.2, 1.45, ink.k, 2);
  else if (m.art === "bone") glyph(c, "B", -0.62, 1.2, 1.4, ink.b);
  else if (m.art === "patch") {
    write(c, "333", "w", x, 1.2, size, 2.2);
    write(c, "rd", "w", x + wide("333", size), 0.85, size, 2.2);
  } else write(c, m.text, m.colors, x, 1.2, size, m.art === "hollow" ? 3.6 : 2.5, m.drop);
  if (m.art === "hollow") {
    c.globalCompositeOperation = "destination-out";
    write(c, m.text, "s", x, 1.2, size, 1.7);
    c.globalCompositeOperation = "source-over";
  }
  if (m.word) write(c, "SMOOTS", m.word, -wide("SMOOTS", 1.2) / 2 + 0.1, 3, 1.2, 2.7);
  if (m.ear) write(c, "± 1 EAR", "y", -wide("± 1 EAR", 1) / 2, 4.4, 1, 2.3);
  // Stone chips and foot wear show through the paint.
  c.globalCompositeOperation = "destination-out";
  const worn = m.worn ?? 0.05;
  for (let i = 0; i < w * h * (90 + 1500 * worn); i++) {
    if (i && i % 512 === 0) yield;
    const r = 0.008 + 0.014 * random();
    c.globalAlpha = 0.35 + 0.6 * random();
    c.beginPath();
    c.arc((random() - 0.5) * w, random() * h, r, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
}

function plaque(c, w, h) {
  bar(c, "#a9aaa6", -w / 2, 0, w, h);
  c.strokeStyle = c.fillStyle = "#3d4142";
  c.lineWidth = 0.025;
  c.strokeRect(-w / 2 + 0.05, 0.05, w - 0.1, h - 0.1);
  // A dome over the river and the bridge railing.
  c.beginPath();
  c.arc(0.1, 0.32, 0.13, Math.PI, 0);
  c.moveTo(-0.7, 0.42);
  c.lineTo(1, 0.42);
  c.moveTo(-0.95, 1.35);
  c.lineTo(-0.5, 0.42);
  c.stroke();
  c.textAlign = "center";
  const line = (text, y, px) => {
    c.save();
    c.translate(0.12, y);
    c.scale(0.01, 0.01);
    c.font = `600 ${px}px sans-serif`;
    c.fillText(text, 0, 0, 165);
    c.restore();
  };
  line("In Commemoration of the 50th Anniversary of", 0.57, 8);
  line("THE SMOOT", 0.72, 14);
  for (let i = 0; i < 6; i++) bar(c, "#6b7071", -0.65, 0.81 + i * 0.075, 1.5 - (i % 3) * 0.05, 0.022);
  line("October 4, 2008 by the MIT Class of 1962", 1.52, 8);
}

// One sheet per scale while the bridge is visible or under construction.
// Only finished artwork is attached to a mesh.
const sheets = new Map();

function* paint(scale, { cells, width, height }) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const c = canvas.getContext("2d");
  let state = 3644;
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const [i, cell] of cells.entries()) {
    yield;
    c.save();
    c.scale(scale, scale);
    c.beginPath();
    c.rect(cell.x, cell.y, cell.w, cell.h);
    c.clip();
    c.translate(cell.x + cell.w / 2, cell.y);
    if (marks[i]) yield* draw(c, marks[i], random);
    else plaque(c, cell.w, cell.h);
    c.restore();
  }
  return canvas;
}

function* texture(material, scale, sheet) {
  if (typeof document === "undefined") return;
  let entry = sheets.get(scale);
  if (!entry) {
    entry = { drawing: paint(scale, sheet), map: null, users: 0 };
    sheets.set(scale, entry);
  }
  entry.users++;
  function release() {
    material.removeEventListener("dispose", release);
    if (--entry.users === 0) {
      sheets.delete(scale);
      entry.drawing?.return();
      entry.map?.dispose();
    }
  }

  try {
    // A forced visit can finish a suspended block's drawing. Check the
    // cache at each checkpoint before advancing the shared iterator.
    while (!entry.map) {
      const step = entry.drawing.next();
      if (!step.done) {
        yield;
        continue;
      }
      const map = new T.CanvasTexture(step.value);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 8;
      entry.map = map;
      entry.drawing = null;
    }
    material.map = entry.map;
    material.userData.sharedMap = true;
    material.addEventListener("dispose", release);
  } finally {
    // A cancelled block may have no mesh to dispose yet.
    if (!material.map) release();
  }
}

export function* smootSteps(parent, { mid, grade, mobile }) {
  const sheet = layout();
  const { cells, width, height } = sheet;
  const material = new T.MeshLambertMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide,
  });
  yield* texture(material, mobile ? 48 : 73, sheet);
  const pos = [], uv = [], index = [], normal = [];
  function quad(corners, cell, n) {
    const i = pos.length / 3;
    [[0, 1], [1, 1], [1, 0], [0, 0]].forEach(([a, b], k) => {
      pos.push(...corners[k]);
      uv.push((cell.x + a * cell.w) / width, 1 - (cell.y + b * cell.h) / height);
      normal.push(...n);
    });
    index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // Read facing the river: words run toward Cambridge, tops toward the rail.
  marks.forEach((m, i) => {
    const cell = cells[i], t = smootStation(m.at), rail = mid(t) - 34, y = grade(t) + 0.572;
    const left = t + cell.w / 2, right = t - cell.w / 2;
    quad([[left, y, -(rail + cell.h)], [right, y, -(rail + cell.h)], [right, y, -rail], [left, y, -rail]], cell, [0, 1, 0]);
  });
  // The Smoot plaque is set in a concrete marker beside the last railing post. It faces the riverside path on the Cambridge bank.
  const t = -40.2, d = mid(t) - 37.6, y = grade(t);
  const [pw, ph] = PLAQUE;
  quad(
    [[0, 1], [1, 1], [1, 0], [0, 0]].map(([a, b]) => [
      t - 0.8, y + 1.75 + (1 - b) * ph, -(d + (a - 0.5) * pw * -1),
    ]),
    cells.at(-1),
    [-1, 0, 0],
  );
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const mesh = new T.Mesh(geometry, material);
  mesh.name = "Smoot marks and plaque";
  mesh.receiveShadow = true;
  parent.add(mesh);
}
