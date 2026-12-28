// 420 Broadway, brick office with a glass pavilion above the old roof.
import { smokedBlinds } from "../screened-glass.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { pavilion, swissPanels } from "./swiss-roof.mjs";
import { landing } from "./swiss-approach.mjs";
const low = 15.58,
  high = 26.74;
const brick = 0x794d3e;
function shell(model, { base }) {
  const { vertices, index } = model;
  if (vertices.length !== 216 || index.length !== 420) return model;
  const copy = Array.from(vertices);
  let top = 0,
    sill = 0;
  for (let i = 2; i < copy.length; i += 3) {
    const h = copy[i] - base;
    if (Math.abs(h - 16.446) < 0.01) {
      copy[i] = base + low;
      sill++;
    } else if (Math.abs(h - 28.206) < 0.01) {
      copy[i] = base + high;
      top++;
    } else if (h > 0.5) return model;
  }
  return top === 29 && sill === 34 ? { ...model, vertices: copy } : model;
}
export const swiss = {
  name: "Swissnex · 420 Broadway",
  frontWidth: 74.54,
  bearing: 27.75,
  tone: brick,
  kind: "brick",
  roof: 0xdbd8c9,
  roofShade: 0.545,
  minW: 0.83,
  minH: 4,
  groundSection: true,
  floors: 2,
  peak: high,
  seams: true,
  terrace: true,
  displayShape: shell,
  shapeNote:
    "The laser sections put the two roof decks at 15.6 and 26.7 feet. The rooftop panels follow the later aerial. Glazing, blinds and lighting are illustrated.",
  draw,
};
const alloy = 0xabb1ac,
  silver = 0xccccbf,
  white = 0xeeeade,
  black = 0x373632,
  umber = 0x563429,
  dark = 0x323538,
  mortar = 0x9d8474;
function store(f, p, x, w, base = 0.877) {
  const head = 11.142,
    bench = 3.084;
  p.box(x, base - 0.158, 0.052, w + 0.296, head - base + 0.311, 0.157, umber);
  p.box(x, base, 0.156, w, bench - base, 0.158, alloy);
  p.box(x, base - 0.221, 0.114, w + 0.349, 0.198, 0.438, silver);
  glazing(f, p, x, bench, w, head - bench, { tint: dark, kind: smokedBlinds, z: 0.249, bar: 0.121 });
  p.box(x + w * 0.183, bench, 0.309, 0.102, head - bench, 0.138, silver);
  p.box(x, head + 0.132, 0.126, w + 0.347, 0.172, 0.297, mortar);
  for (const s of [-1, 1])
    p.box(x + s * (w / 2 + 0.16), base - 0.162, 0.167, 0.215, head - base + 0.547, 0.283, umber);
  p.box(x, head + 0.456, 0.091, w + 0.776, 0.872, 0.177, 0x744535);
  if (f.fine) {
    const n = Math.round(w / 0.294);
    for (let j = 0; j < n; j++)
      p.box(x + w * ((j + 0.5) / n - 0.5), head + 0.469, 0.196, 0.231, 0.862, 0.094, j % 3 ? brick : 0x85523f);
  }
  p.box(x, 12.668, 0.287, 0.458, 0.871, 0.545, black);
  p.box(x, 12.698, 0.409, 0.341, 0.067, 0.384, white);
}
function joint(p, x) {
  p.box(x, 0.721, 0.126, 0.348, 12.369, 0.232, silver);
  p.box(x, 13.74, 0.116, 0.371, 0.59, 0.293, white);
  p.box(x, 0.242, 0.118, 0.503, 0.691, 0.428, dark);
}
function cornice(f, p) {
  for (const [y, h, d, c] of [
    [14.269, 0.284, 0.467, alloy],
    [14.528, 0.651, 0.612, white],
    [15.102, 0.268, 0.881, alloy],
    [15.328, 0.367, 0.959, silver],
  ])
    p.box(f.w / 2, y, d * 0.358, f.w + d * 0.65, h, d, c);
  p.box(f.w / 2, 15.655, 0.073, f.w + 0.353, 0.124, 0.832, white);
}
function corner(f, p) {
  const x = f.w / 2;
  f.recess = arcade(f, 14.473, [[-Infinity, Infinity, 2.834]]);
  p.box(x, -0.42, -1.39, f.w - 0.08, 1.228, 2.875, 0xbcb4a5);
  p.box(x, 0.651, -2.735, 9.223, 13.941, 0.368, alloy);
  p.box(x, 0.652, -2.512, 6.954, 7.909, 0.431, dark);
  p.box(x, 9.46, -1.451, f.w, 4.898, 2.811, 0xb8b5ac);
  p.box(x, 9.421, -1.279, f.w, 0.087, 3.112, silver);
  for (const s of [-1, 1]) {
    const a = x + s * (x - 0.191);
    p.box(a, 0.295, -1.365, 0.396, 14.247, 3.011, silver);
    p.box(x + s * 3.451, 0.721, -2.227, 1.647, 8.681, 0.267, alloy);
  }
  glazing(f, p, x + 0.389, 0.985, 4.343, 7.221, { kind: 3, tint: white, bar: 0.278, z: -2.013 });
  p.box(x + 0.389, 3.718, -1.857, 4.356, 0.19, 0.242, alloy);
  p.box(x - 1.638, 0.941, -1.863, 0.386, 7.58, 0.295, silver);
  p.box(x - 2.439, 0.854, -2.029, 1.048, 7.862, 0.212, 0x5e665f);
  p.box(x + 0.039, 8.648, -2.252, 5.958, 0.704, 0.281, silver);
  p.box(1.164, 0.726, -1.546, 0.869, 1.766, 0.93, 0x4b5750);
  for (let j = 0; j < 3; j++) p.sign(0.214, 8.302 - j * 0.733, 0.222, 0.483, 0.682, "420"[j], null, black);
}
function greenRoof(p) {
  for (const [x, z, w, d] of [
    [8.32, -21, 8.91, 36.59],
    [42.05, -2.891, 53.574, 3.659],
    [74.22, -21.297, 8.85, 29.211],
    [68.56, -5.22, 11.533, 5.637],
  ]) {
    p.box(x, low + 0.021, z, w, 0.136, d, 0x636344);
    const n = Math.ceil(w / 2.54),
      m = Math.ceil(d / 2.525);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const v = (i * 29 + j * 17 + i * j) % 7;
        p.box(
          x + w * ((i + 0.5) / n - 0.5),
          low + 0.138,
          z + d * ((j + 0.5) / m - 0.5),
          w / n - 0.045,
          0.04 + 0.033 * v,
          d / m - 0.035,
          [0x73673f, 0x7a703d, 0x6a743a, 0x696742][v % 4],
        );
      }
  }
}
function draw(f, p) {
  if (f.base > 0) {
    pavilion(f, p);
    return true;
  }
  const { w, h } = f;
  cornice(f, p);
  if (f.front) {
    for (const [x, width] of [
      [11.43, 6.31],
      [26.931, 6.483],
      [42.705, 6.134],
      [58.991, 6.062],
      [70.434, 5.91],
    ])
      store(f, p, x, width);
    for (const x of [0.381, 17.528, 32.073, 53.681, 74.211]) joint(p, x);
    p.box(16.871, -0.507, 0.081, 33.67, 1.572, 0.236, umber);
    p.box(16.873, 0.483, 1.114, 5.761, 0.269, 2.527, mortar);
    p.box(32.418, -0.429, 4.278, 1.08, 0.917, 6.271, alloy);
    landing(f, p);
    if (f.dist < 414) greenRoof(p);
    swissPanels(f, p, high);
  } else if (w > 9 && w < 10) corner(f, p);
  else if (w > 33 && w < 34) {
    store(f, p, 15.778, 6.274, 0.289);
    for (const x of [0.38, 10.732, 28.463]) joint(p, x);
    p.box(24.269, 0.421, 0.168, 0.863, 0.832, 0.324, alloy);
  } else if (h > 22) {
    if (w > 34) {
      for (let j = 0; j < 5; j++)
        glazing(f, p, 4.021 + j * 7.811, 18.144, 4.35, 6.67, { kind: 5, cols: 2, tint: alloy });
      p.box(w / 2, 0.238, 0.165, w, 1.443, 0.47, umber);
      p.box(w / 2, high - 0.392, 0.149, w + 0.541, 0.489, 0.529, silver);
    }
  } else {
    p.box(w / 2, -0.64, 0.067, w, 1.867, 0.173, umber);
    if (w > 39) for (const x of [6.67, 18.46, 30.227]) joint(p, x);
  }
  return true;
}
