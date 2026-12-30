// Mount Auburn Hospital, Clark Building. The short hipped range, wider
// court range and tilted river elevation have separate floor lines.
import roof from "./clark-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { glazing } from "./glazing.mjs";
import { clarkCourt } from "./clark-court.mjs";

export const clark = {
  name: "Mount Auburn Hospital · Clark Building",
  kind: "brick",
  tone: 0x864b3d,
  roof: 0x53585b,
  floors: 3,
  bearing: 4.389,
  frontWidth: 75.938,
  minW: 2.8,
  minH: 4.1,
  surveyBase: 16.4152,
  groundSection: true,
  terrace: true,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [185, 321],
      [
        [5, 36.08, 0, 44.2],
        [8, -47.03, 0, 44.2],
        [14, -96, -79.25, 39.4],
        [17, -50.23, 2.03, 39.4],
        [34, -66.68, 5.43, 24.7],
        [111, -75.72, -141.47, 44.2],
        [132, -9.89, 1.66, 27.7],
      ],
    ),
  draw,
};

const stone = 0xd1c5af,
  pale = 0xefe4cc,
  wood = 0xf2eedc,
  putty = 0xdddaca,
  red = 0x934f3c,
  course = 0x713d30,
  charcoal = 0x383934,
  flashing = 0x557775;

function sash(f, p, x, y, w, h, small = false) {
  const bar = small ? 0.095 : 0.109;
  glazing(f, p, x, y, w, h, { cols: small ? 2 : 3, rows: small ? 2 : 4, kind: 1, z: 0.274, bar, tint: wood });
  if (f.dist > 335) return;
  p.box(x, y - 0.303, 0.231, w + 0.777, 0.219, 0.553, stone);
  p.box(x, y + h + 0.113, 0.144, w + 0.692, 0.331, 0.391, red);
  if (!f.fine) return;
  p.box(x, y + h / 2 - 0.079, 0.369, w + 0.168, 0.165, 0.142, putty);
  for (const side of [-1, 1]) p.box(x + side * (w / 2 + 0.154), y - 0.157, 0.253, 0.132, h + 0.321, 0.193, putty);
  p.box(x, y + h + 0.117, 0.327, w + 0.494, 0.083, 0.131, course);
}

// A deep soffit and widely spaced brackets under the original hips.
// The returns of the east block have a little over a foot of fall.
function eaves(f, p, depth, fall = 0, offset = 0, left = 0, right = 0) {
  const { w, h } = f;
  const edge = h - 0.68,
    y = edge + offset;
  const slope = Math.atan2(fall, w);
  const span = w + left + right,
    mid = span / 2 - left,
    base = y + ((right - left) * fall) / (2 * w);
  p.box(mid, base, depth / 2 - 0.057, span + 0.076, 0.523, depth + 0.136, stone, slope);
  p.box(mid, base + 0.338, depth - 0.034, span + 0.131, 0.276, 0.237, flashing, slope);
  p.box(w / 2, y - 0.423, 0.206, w + 0.023, 0.45, 0.526, course, slope);
  if (f.dist > 311) return;
  p.box(mid, base - 0.078, depth - 0.045, span + 0.144, 0.188, 0.127, pale, slope);
  const count = Math.max(2, Math.round(w / 2.55));
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) * w) / count,
      low = y + fall * (x / w - 0.5);
    p.box(x, low - 0.331, depth * 0.452, 0.334, 0.334, depth * 0.85, stone);
    if (f.fine) p.box(x, low - 0.719, 0.567, 0.288, 0.407, 0.834, pale);
  }
}

function highCourt(f, p) {
  eaves(f, p, 3.175, 0, 0, 2.324, 4.846);
  const L = 39.76;
  p.box(f.w / 2, 11.291, 0.088, f.w, 0.48, 0.254, course);
  // The narrow paired openings at the stair are close to the entry.
  for (const [x, w] of [
    [7.445, 4.119],
    [16.26, 4.065],
    [24.92, 4.071],
    [31.539, 2.315],
    [34.318, 2.315],
    [45.599, 2.315],
    [48.374, 2.315],
    [55.008, 4.071],
    [63.443, 4.071],
    [71.365, 4.058],
  ]) {
    const shaft = w < 3;
    for (const [y, h] of [
      [14.775, 5.885],
      [25.51, 5.316],
      [35.417, 5.013],
    ]) {
      sash(f, p, x, y, w, h, shaft);
    }
  }
  sash(f, p, L, 26.43, 3.539, 4.696);
  sash(f, p, L, 35.417, 3.553, 5.013);
  clarkCourt(f, p);
}

function eastRange(f, p) {
  const { w, bearing: b, h } = f;
  if (b < 12 && w > 37) {
    // Three broad upper sashes over the shallow hipped entrance.
    eaves(f, p, 3.532, -1.204, 0.602, 2.568, 4.465);
    for (const x of [8.051, 20.214, 31.836]) {
      sash(f, p, x, 26.092, 4.343, 6.781);
      if (x !== 20.214) sash(f, p, x, 15.087, 4.109, 5.426);
    }
  } else if (w > 9.9 && w < 10.2 && b < 10) {
    // Link. The two pairs frame the edge of the older wing.
    p.box(w / 2, h - 0.51, 0.313, w + 0.536, 0.491, 0.835, flashing);
    for (const x of [3.452, 6.511]) {
      sash(f, p, x, 15.066, 2.519, 5.718, true);
      sash(f, p, x, 26.106, 2.519, 6.251, true);
    }
  } else if (w > 7.9) {
    const court = b > 260;
    const drive = b > 90 && b < 100;
    const side = drive || court;
    const main = w > 21,
      ledge = h < 38 ? 4.52 : 2.422;
    const addition = drive && w < 18 && w > 17;
    eaves(f, p, side ? ledge : 1.16, side ? 0 : w * 0.031);
    const xs = main ? [0.171, 0.5, 0.829] : w > 14 ? [0.236, 0.754] : [0.5];
    for (const slot of xs) {
      const x = slot * w;
      sash(f, p, x, 26.008, 3.726, 6.251);
      if (addition) continue;
      sash(f, p, x, 14.689, 3.661, 5.784);
      if (f.rise && f.rise(x) > 5.7) continue;
      sash(f, p, x, 6.147, 2.82, 2.831, true);
    }
  }
}

// Projecting pale mouldings wrap both the angled river wall and
// its chisel-shaped eastern corner. Stop at the covered links.
function limestone(f, p, top = true) {
  const { h, w } = f,
    x = w / 2;
  if (top) {
    p.box(x, h - 1.883, 0.144, w + 0.19, 0.392, 0.61, course);
    p.box(x, h - 1.491, 0.273, w + 0.597, 0.793, 0.818, stone);
    p.box(x, h - 0.696, 0.357, w + 0.896, 0.571, 1.07, pale);
    p.box(x, h - 0.122, 0.375, w + 0.946, 0.208, 1.084, flashing);
  }
  for (const y of [11.056, 32.204]) {
    if (y < f.base || y + 1 > h + f.base) continue;
    p.box(x, y - f.base, 0.125, w + 0.29, 0.73, 0.428, stone);
    p.box(x, y - f.base + 0.73, 0.241, w + 0.482, 0.176, 0.552, pale);
    if (f.fine) p.box(x, y - f.base - 0.178, 0.118, w + 0.128, 0.18, 0.281, course);
  }
}

function pediment(p, x) {
  const rim = 42.631;
  p.form(
    [
      [x - 8.7, rim],
      [x + 8.7, rim],
      [x, rim + 2.325],
    ],
    0.897,
    stone,
  );
  p.form(
    [
      [x - 7.1, rim + 0.197],
      [x + 7.1, rim + 0.197],
      [x, rim + 1.972],
    ],
    0.937,
    red,
  );
  for (const i of [-1, 1]) {
    const a = Math.atan2(-i * 2.339, 9.096);
    p.box(x + i * 4.53, rim + 1.047, 0.795, 9.512, 0.297, 1.27, pale, a);
    p.box(x + i * 4.53, rim + 1.339, 0.788, 9.53, 0.165, 1.32, flashing, a);
  }
  p.box(x, rim - 0.24, 0.921, 18.339, 0.487, 1.129, stone);
  p.box(x, rim + 0.236, 0.926, 18.787, 0.133, 1.167, pale);
}

function riverOpening(f, p, x, { bottom = true, paired = false } = {}) {
  if (bottom) {
    if (paired) {
      for (const a of [-1.869, 1.869]) sash(f, p, x + a, 3.878, 2.792, 5.394, true);
    } else sash(f, p, x, 4.335, 3.386, 4.972);
  }
  sash(f, p, x, 14.056, 3.476, 5.615);
  sash(f, p, x, 24.173, 3.444, 5.647);
  sash(f, p, x, 34.857, 3.315, 5.393);
}

function river(f, p) {
  limestone(f, p);
  const centers = [
    5.522, 15.555, 24.145, 32.574, 44.31, 53.911, 63.172, 72.466, 81.577, 90.708, 100.311, 109.146, 118.126,
    129.121, 137.485, 145.467,
  ];
  for (let i = 0; i < centers.length; i++) {
    riverOpening(f, p, centers[i], { paired: i === 4 || i === 8 || i === 11 });
  }
  for (const x of [24.145, 137.485]) {
    pediment(p, x);
    for (const i of [-1, 1]) {
      const at = x + i * 11.533;
      p.box(at, 11.935, 0.125, 0.915, 20.181, 0.327, red);
      p.box(at, 31.493, 0.211, 1.347, 0.683, 0.428, stone);
      p.box(at, 11.894, 0.199, 1.261, 0.755, 0.43, stone);
    }
  }
}
// A small cover in the river-side angle, beyond the last pediment.
// Its top is separate from the much higher roof on the City mesh.
function insetDoor(f, p) {
  const x = 4.801,
    y = (f.rise?.(x) ?? 0) + 0.421,
    clear = Math.min(7.406, 8.629 - y);
  p.box(x, y - 0.278, 0.435, 5.493, 0.277, 1.142, stone);
  p.box(x, y, 0.233, 5.023, clear, 0.518, pale);
  p.box(x, y, 0.493, 3.635, clear - 0.283, 0.153, charcoal);
  glazing(f, p, x, y + 0.581, 3.225, clear - 0.948, { kind: 3, z: 0.606, tint: course, transom: 1.227 });
  p.box(x + 1.236, y + 3.136, 0.768, 0.104, 0.846, 0.132, pale);
  p.box(x, y + clear - 0.27, 0.487, 5.369, 0.291, 0.787, stone);

  // A shallow fall from the back to the front. Sides are schematic.
  const depth = 8.403,
    side = 8.193;
  p.box(4.829, 8.959, depth / 2, depth, 0.253, 7.337, stone, -0.032, -Math.PI / 2);
  p.box(4.829, 9.184, depth / 2, depth + 0.033, 0.094, 7.46, charcoal, -0.032, -Math.PI / 2);
  p.box(4.829, 8.706, depth, 7.38, 0.345, 0.147, stone);
  p.box(4.829, 9.003, depth + 0.074, 7.429, 0.137, 0.217, flashing);
  for (const u of [1.484, side]) {
    const foot = (f.rise?.(u, depth - 0.375) ?? 0) + 0.151;
    p.box(u, foot, depth - 0.375, 0.49, 8.898 - foot, 0.564, pale);
    p.box(u, 8.745, depth / 2, depth, 0.265, 0.48, stone, -0.032, -Math.PI / 2);
    p.box(u, foot, depth - 0.375, 0.612, 0.787, 0.713, stone);
  }
  p.box(side, 0.077, 3.684, 0.313, 8.752, 7.373, pale);
  // The drive extends beyond the edge of mapped lot 1193. Follow
  // the visible concrete around the corner to the wider apron.
  p.apron(
    [
      [1.486, 0.095],
      [side, 0.095],
      [side, 10.962],
      [1.486, 10.962],
    ],
    0xb9b4a9,
  );
  p.apron(
    [
      [1.486, 10.962],
      [side, 10.962],
      [11.545, 9.768],
      [13.102, 8.874],
      [18.41, 6.672],
      [20.211, 4.811],
      [20.318, 18.758],
      [10.293, 18.623],
      [10.069, 15.422],
      [1.486, 15.21],
    ],
    0xb9b4a9,
  );
  p.apron(
    [
      [1.486, 15.21],
      [10.069, 15.422],
      [10.293, 18.623],
      [20.318, 18.758],
      [20.571, 29.328],
      [2.093, 28.52],
    ],
    0xc3bca9,
  );
  p.apron(
    [
      [20.211, 4.811],
      [20.237, -22.283],
      [23.367, -20.381],
      [24.82, -15.98],
      [25.877, 29.68],
      [20.571, 29.328],
      [20.318, 18.758],
    ],
    0x797872,
    false,
    "asphalt",
  );
  p.apron(
    [
      [23.847, -19.213],
      [24.183, -19.213],
      [25.439, 28.815],
      [25.081, 28.815],
    ],
    0xd4ccb6,
    true,
    "stripe",
  );
}

function returns(f, p) {
  const { w, h, bearing: b } = f;
  if (w > 145) return river(f, p);
  limestone(f, p);
  if (w > 80) {
    const court = b < 35;
    const bays = court ? 11 : 10;
    for (let i = 0; i < bays; i++) {
      const x = ((i + 0.5) * w) / bays;
      if (court && x < 9) continue;
      const ground = f.rise?.(x) ?? 0;
      riverOpening(f, p, x, { bottom: ground < 4.31, paired: court && i === 7 });
      if (!court && ground >= 4.31 && ground < 8) sash(f, p, x, 8.102, 3.113, 2.294, true);
    }
    return;
  }
  if (w > 33 && b < 12) {
    for (const x of [4.791, 12.894, 20.354, 29.178]) {
      if (x !== 20.354) sash(f, p, x, 14.199, 3.424, 5.736);
      sash(f, p, x, 24.173, 3.529, 5.647);
      sash(f, p, x, 34.549, 3.124, 5.467);
    }
    return;
  }
  if (w < 5.9) return;
  if (b > 200 && b < 205 && w < 9) insetDoor(f, p);
  const n = Math.round(w / 8.736);
  for (let i = 0; i < n; i++) {
    const x = (w * (i + 0.5)) / n;
    if (w > 12 || b < 113) {
      sash(f, p, x, 14.277, 3.179, 5.646);
      sash(f, p, x, 24.325, 3.338, 5.325);
    }
    sash(f, p, x, 34.474, 3.148, 5.349);
  }
}

function courtWalls(f, p) {
  const { w, h, base } = f;
  const first = base ? 25.511 : 14.781;
  p.box(w / 2, h - 0.681, 0.288, w + 0.211, 0.589, 0.806, stone);
  p.box(w / 2, h - 0.159, 0.439, w + 0.473, 0.159, 0.837, flashing);
  const positions = w > 30 ? [4.532, 13.316, 21.673, 30.404] : w > 19 ? [4.945, 13.223] : [w / 2];
  for (const x of positions)
    for (const y of [14.781, 25.511, 35.417]) if (y >= first) sash(f, p, x, y - base, 3.615, y > 31 ? 5.004 : 5.68);
}

function upper(f, p) {
  const { w, h, base } = f;
  if (base < 25) {
    if (w > 35) return courtWalls(f, p);
    if (w > 16) {
      for (const x of [4.881, 12.952]) sash(f, p, x, 27.433 - base, 3.593, 5.378);
    } else sash(f, p, w / 2, 27.417 - base, 3.522, 5.428);
    return;
  }
  if (base < 26 && w > 17) {
    eaves(f, p, 2.33);
    for (const x of [3.121, w / 2, w - 3.121]) sash(f, p, x, 1.263, 3.821, 6.281);
    return;
  }
  const chimney = w < 4;
  p.box(w / 2, h - 0.338, 0.154, w + 0.563, 0.339, 0.482, chimney ? course : flashing);
  if (chimney) {
    p.box(w / 2, h - 0.728, 0.062, w + 0.229, 0.349, 0.267, red);
    return;
  }
  const width = w - 1.118;
  p.box(w / 2, 0.681, 0.1, width, h - 1.52, 0.246, charcoal);
  for (let j = 0; j < 9; j++)
    p.box(w / 2, 0.893 + (j * (h - 1.883)) / 9, 0.243, width - 0.173, 0.161, 0.109, flashing);
  const count = Math.ceil(w / 3.196);
  for (let j = 1; j < count; j++) p.box(0.559 + (width * j) / count, 0.638, 0.286, 0.146, h - 1.425, 0.145, stone);
}

function low(f, p) {
  const { w, h, bearing: b } = f;
  p.box(w / 2, h - 0.525, 0.16, w + 0.376, 0.451, 0.528, stone);
  if (w < 8.18) return;
  const addition = b > 90 && b < 99 && w < 19;
  const n = addition ? 3 : Math.round(w / 7.401);
  for (let i = 0; i < n; i++) {
    const x = (w * (i + 0.5)) / n;
    if (!addition) sash(f, p, x, 6.444, 3.161, 3.623);
    sash(f, p, x, 14.789, 3.578, 5.836);
  }
}

function draw(f, p) {
  const { w, h, bearing: b } = f;
  if (f.base) return upper(f, p);
  if (f.front) return highCourt(f, p);
  if (h < 27) return low(f, p);
  if (h < 39 && b > 90 && b < 95 && w < 6 && w > 4.98) return eaves(f, p, 2.33);
  if (h < 39) return eastRange(f, p);
  if (b > 183 && b < 186 && w > 19) return courtWalls(f, p);
  return returns(f, p);
}
