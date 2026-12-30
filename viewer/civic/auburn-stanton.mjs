// The north curtain wall runs eight bays. Each story has a broad
// metal band, two pale spandrels and a projecting blade which changes
// bays on alternate floors. The last strip turns toward the West Garage.
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";

const mint = 0x95c1b7,
  jade = 0x8bb1aa,
  white = 0xe3e7e5,
  bright = 0xf7f7ef,
  aluminum = 0xbec9c7,
  zinc = 0x929e9d,
  liner = 0x4c5856,
  dark = 0x263b43;

function curtain(f, p, bays, bottom, height, offset) {
  const width = f.w / bays,
    step = 12.638;
  f.tone = jade;
  f.kind = "metal";
  p.box(f.w / 2, bottom, 0.054, f.w, height, 0.149, jade);
  for (let floor = 0; floor < 4; floor++) {
    const y = bottom + floor * step;
    const head = y + 5.73;
    const cap = floor === 3 ? bottom + height : y + step - 1.91;
    const stripe = cap - (floor === 3 ? 2.307 : 2.011);
    p.box(f.w / 2, head, 0.146, f.w, stripe - head, 0.104, mint);
    p.box(f.w / 2, head - 0.042, 0.686, f.w + 0.31, 0.348, 1.33, aluminum);
    p.box(f.w / 2, stripe, 0.488, f.w + 0.17, cap - stripe, 0.83, white);
    if (floor !== 3) {
      p.box(f.w / 2, cap, 0.165, f.w, y + step - cap, 0.188, jade);
      p.box(f.w / 2, y + step - 0.145, 0.429, f.w + 0.095, 0.164, 0.644, zinc);
    }
    for (let j = 0; j < bays; j++) {
      const x = j * width;
      p.glass(x + width / 2, y, 0.295, width - 0.069, 5.755, 5, 0.164 + ((j * 11 + floor) % 9) * 0.066);
      if (f.dist < 394) {
        // Left third-light bar and the thin line between the two larger lights.
        p.box(x + width * 0.248, y, 0.423, 0.134, stripe - y, 0.351, aluminum);
        p.box(x + width * 0.745, y, 0.404, 0.084, 5.635, 0.171, dark);
        if (floor > 0) {
          p.box(x + width * 0.248, y - 1.918, 0.387, 0.136, 1.924, 0.305, aluminum);
          p.box(x + width * 0.745, y - 1.913, 0.303, 0.074, 1.935, 0.173, liner);
        }
      }
      if (bays === 8 && (j + floor) % 2) {
        const blade = x + 0.746 * width;
        p.box(blade, y - 1.871, 1.296, 0.257, 7.85, 2.174, liner);
        p.box(blade, y - 1.866, 2.388, 0.265, 7.844, 0.089, white);
      }
    }
  }
  for (let j = 0; j <= bays; j++) {
    const x = j === bays ? f.w - offset : j * width;
    p.box(x, bottom - 0.067, 0.665, 0.48, height + 0.157, 1.007, white);
    if (f.fine) p.box(x + 0.2, bottom, 0.992, 0.054, height, 0.479, zinc);
  }
}

function penthouse(f, p) {
  f.kind = "metal";
  f.tone = liner;
  const segments = Math.round(f.w / 13.83),
    d = f.w / segments;
  for (let k = 0; k < segments; k++) {
    const x = d * (k + 0.5);
    p.box(x, 0.125, 0.159, d - 0.15, f.h - 0.25, 0.308, 0x414948);
    p.box(k * d, 0, 0.236, 0.369, f.h, 0.46, aluminum);
    const count = f.dist < 256 ? 19 : 8;
    for (let i = 1; i < count; i++) p.box(x, 0.042 + (f.h * i) / count, 0.357, d - 0.27, 0.113, 0.362, 0x7f8c8d);
  }
  p.box(f.w / 2, f.h - 0.371, 0.131, f.w + 0.48, 0.426, 0.857, white);
  p.box(f.w / 2, 0, 0.299, f.w, 0.28, 0.563, aluminum);
}

// Recessed link next to the brick tower. Its glazing starts below
// the roof of the porch. The facing wall of the office block remains.
function link(f, p) {
  const a = pivot(p, -0.17, -21.29, -0.001);
  a.box(5.204, 28.137, -0.35, 10.87, 51.907, 0.623, liner);
  for (let j = 0; j < 4; j++) {
    const y = 31.92 + 12.47 * j;
    glazing(f, a, 5.136, y, 10.76, 9.14, { cols: 3, rows: 2, tint: aluminum, kind: 5 });
    a.box(5.107, y + 9.211, 0.238, 10.99, 2.916, 0.573, aluminum);
    a.box(5.117, y + 9.127, 0.624, 10.99, 0.193, 0.63, bright);
  }
  const end = pivot(p, 10.395, -20.91, -Math.PI / 2);
  end.box(2.591, 32.41, 0.02, 5.243, 47.913, 0.339, jade);
  for (let i = 0; i < 4; i++)
    glazing(f, end, 2.571, 33.5 + i * 12.612, 5.118, 5.77, { z: 0.219, cols: 2, tint: aluminum, kind: 5 });
}

function roof(f, p) {
  // Deep beams and four-light panels, viewed from below. The upper
  // surface remains the surveyed shell, including the shallow return.
  const span = f.w + 4.395,
    n = 9,
    width = span / n;
  p.box(57.027, 33.027, -7.961, span + 0.26, 0.39, 16.11, zinc);
  for (let i = 0; i <= n; i++) {
    const x = i * width - 4.395;
    p.box(x, 31.69, -7.959, 0.378, 1.409, 15.919, liner);
    p.box(x, 31.589, -7.959, 0.81, 0.152, 15.919, aluminum);
    if (i === n) break;
    p.box(x + width / 2, 32.802, -7.86, width - 0.309, 0.254, 12.936, 0xb4cbc1);
    for (let j = 1; j < 4; j++) p.box(x + (j * width) / 4, 32.623, -7.879, 0.128, 0.203, 13.257, zinc);
    if (f.fine)
      for (let j = 1; j <= 3; j++) p.box(x + width / 2, 32.566, -1.48 - j * 3.23, width, 0.089, 0.103, zinc);
    if (f.dist < 276) {
      p.box(x + width / 2, 31.782, -13.968, width - 0.338, 0.347, 0.267, liner);
      p.box(x + width / 2, 31.774, -13.899, width - 0.429, 0.193, 0.216, 0xffdf99);
    }
  }
  for (const z of [-0.657, -14.86]) {
    p.box(57.015, 31.819, z, span + 0.344, 1.418, 1.571, liner);
    p.box(57.015, 31.817, z + 0.027, span + 0.44, 0.137, 1.624, zinc);
  }
  p.box(57.015, 32.38, 0.148, span + 0.69, 0.965, 0.556, aluminum);
  p.box(57.015, 33.104, 0.14, span + 0.73, 0.455, 0.668, bright);
  p.box(57.015, 33.544, 0.033, span + 0.663, 0.093, 0.883, zinc);
  if (f.dist < 267)
    for (let i = 1; i < 34; i++) p.box(-4.395 + (span * i) / 34, 32.351, 0.469, 0.047, 1.153, 0.038, zinc);
  p.box(57.302, 33.585, 0.169, 42.352, 0.096, 0.159, liner);
  // Small caps with raised initials, cut free of the canopy rim.
  for (const [text, x, w, h] of [
    ["S", 38.02, 3.3, 4.93],
    ["T A N T O N", 46.279, 16.942, 3.56],
    ["B", 57.339, 3.38, 4.93],
    ["U I L D I N G", 67.238, 20.471, 3.56],
  ])
    p.sign(x, 33.69 - h * 0.293, 0.294, w, h, text, null, 0xc4c8c5, 0, false, 0);
  // West end is open to the covered walkway past the entrance.
  p.box(f.w, 32.196, -7.927, 0.619, 1.343, 15.975, aluminum);
  p.box(f.w + 0.17, 33.164, -7.931, 0.391, 0.381, 15.997, white);
}

function revolving(f, p, g) {
  const cx = 54.159,
    cz = -15.252,
    r = 5.38,
    steps = f.dist < 227 ? 12 : 8;
  p.column(cx, g, cz, r * 2 + 0.376, 0.16, liner);
  p.column(cx, g + 7.968, cz, r * 2 + 0.522, 1.532, aluminum);
  p.column(cx, g + 9.484, cz, r * 2 + 0.609, 0.116, bright);
  p.column(cx, g + 7.913, cz, r * 2 + 0.618, 0.129, zinc);
  p.sign(cx, g + 8.21, cz + r + 0.341, 6.714, 1.147, "MAIN ENTRANCE", null, dark, 0, false, 0);
  const pitch = Math.PI / steps,
    width = r * 2 * Math.tan(pitch / 2);
  for (let i = 0; i < steps; i++) {
    const theta = pitch * (i + 0.5) - Math.PI / 2;
    const q = pivot(p, cx + r * Math.sin(theta), cz + r * Math.cos(theta), theta);
    if (p.clearGlass && f.dist < 266)
      p.clearGlass(cx + r * Math.sin(theta), g + 0.188, cz + r * Math.cos(theta), width + 0.042, 7.755, theta);
    else q.glass(0, g + 0.188, 0.053, width + 0.055, 7.755, 5, 0.462);
    q.box(-width / 2, g + 0.147, 0.142, 0.149, 7.862, 0.202, aluminum);
    q.box(0, g + 0.127, 0.208, width + 0.06, 0.196, 0.246, zinc);
    if (f.fine) {
      q.box(0, g + 3.271, 0.119, width, 0.069, 0.144, white);
      q.box(0, g + 7.762, 0.187, width + 0.028, 0.151, 0.175, liner);
    }
  }
  if (f.dist < 183) {
    // Central spindle and three glass wings beneath the circular drum.
    p.column(cx, g + 0.128, cz, 0.459, 7.941, aluminum);
    for (const theta of [0.256, 2.35, 4.445]) {
      const q = pivot(p, cx, cz, theta);
      const length = r - 0.137;
      for (const y of [0.251, 3.274, 7.438]) q.box(length / 2, g + y, 0, length, 0.185, 0.164, aluminum);
      q.box(length, g + 0.226, 0, 0.186, 7.553, 0.161, white);
      if (p.clearGlass)
        p.clearGlass(
          cx + (Math.cos(theta) * length) / 2,
          g + 0.342,
          cz - (Math.sin(theta) * length) / 2,
          length,
          7.366,
          theta,
        );
    }
    // A pair of narrow pulls on the manual leaf just east of the drum.
    for (const x of [44.68, 45.37]) {
      p.column(x, g + 2.193, -14.752, 0.116, 2.307, white);
      for (const y of [2.31, 4.385]) p.box(x, g + y, -14.926, 0.094, 0.079, 0.423, aluminum);
    }
  }
}

function vestibule(f, p, g) {
  // Enough depth to read the sill and the warm band through the lobby
  // glass. No hospital rooms or interior circulation are modelled.
  f.recess = 24.51;
  f.kind = "metal";
  f.tone = liner;
  const h = 30.748 - g;
  p.box(59.15, g - 0.462, -18.602, 118.615, 0.509, 11.297, 0xaba694);
  p.box(59.14, 30.762, -19.672, 118.66, 1.013, 9.936, aluminum);
  p.box(59.14, 31.754, -19.672, 118.66, 1.714, 9.936, liner);
  for (const x of [0.1, 118.327]) p.box(x, g - 1, -20, 0.287, h + 3.718, 10.172, dark);
  if (p.clearGlass && f.dist < 266) {
    p.box(57.399, g + 6.829, -23.879, 106.19, 1.791, 0.792, 0xbd8139);
    p.box(57.399, g + 8.137, -23.834, 106.19, 0.282, 1.101, 0xffdc87);
    for (let x = 3.963; x < 117; x += 13.32) p.box(x, g, -21.241, 1.031, h, 1.367, 0x91684b);
    p.box(58.973, g + 0.043, -22.97, 118, 0.869, 1.048, 0x71624c);
  }
  const wall = -15.724;
  for (const [x0, x1, count] of [
    [0.119, 41.18, 11],
    [41.18, 48.66, 2],
    [48.66, 59.637, 3],
    [59.637, 118.331, 16],
  ]) {
    const d = (x1 - x0) / count;
    const manual = x0 === 41.18;
    for (let j = 0; j < count; j++) {
      const x = x0 + (j + 0.5) * d;
      const at = manual ? -15.23 : wall;
      if (!p.clearGlass || f.dist >= 266) p.glass(x, g + 0.141, at, d - 0.042, h - 0.183, 5);
      else p.clearGlass(x, g + 0.141, at, d - 0.042, h - 0.183);
      p.box(x - d / 2, g, at + 0.127, 0.143, h + 0.064, 0.371, aluminum);
      if (f.fine) p.box(x, g + 9.62, at + 0.122, d, 0.138, 0.236, aluminum);
    }
  }
  p.box(44.905, g + 7.807, -15.06, 7.62, 1.717, 0.585, white);
  p.box(59.07, g, -15.688, 118.31, 0.218, 0.698, zinc);
  p.box(59.07, 30.688, -15.618, 118.81, 0.387, 0.784, white);
  // Fold the glass around the corner under the recessed link.
  const east = pivot(p, -0.05, 0, Math.PI / 2);
  east.box(7.98, g - 1, -0.44, 16.088, h + 2.995, 0.836, liner);
  for (let j = 0; j < 4; j++)
    glazing(f, east, 2 + j * 4, g + 0.227, 3.912, 28.022 - g, { z: 0.236, kind: 5, tint: aluminum, transom: 2.39 });
  east.box(8, 28.371, 0.022, 16, 3.467, 0.653, zinc);
  east.box(8, g - 0.302, 0.117, 16, 0.544, 0.538, aluminum);
  revolving(f, p, g);
}

export function stanton(f, p, at, landing) {
  if (f.front) {
    const grade = landing(f, p);
    vestibule(f, p, grade);
    link(f, p);
    roof(f, p);
  } else if (at(-18.49, -66.9, 275)) f.omit = true;
  else if (at(-126.23, -82.86, 5)) curtain(f, p, 8, 0, f.h, 1.41);
  else if (at(-18.46, -82.69, 5)) {
    curtain(f, p, 1, 31.159, 48.813, 0.177);
    glazing(f, p, f.w / 2, 16.1, f.w - 0.23, 14.87, { kind: 5, tint: zinc, cols: 2 });
    p.box(f.w / 2, 79.95, 0.088, f.w, 2.488, 0.211, 0x8f5743);
  } else if (at(-99.6, -105.1, 5)) penthouse(f, p);
  else if (at(-98.5, -124.9, 5)) penthouse(f, p);
  else return false;
  return true;
}
