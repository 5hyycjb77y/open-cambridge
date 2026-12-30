// Third structure in the 283 Norfolk assessment. The photo shows the
// two short-end sashes on the left and the door side running off right.
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";
import { sectionShell } from "./survey-section.mjs";
import roof from "./norfolk-roof.json" with { type: "json" };

const shell = 0xdcd9cd,
  trim = 0xe4e2db,
  drip = 0x918f84,
  steel = 0x45484a,
  skirt = 0xc1bbac;
const hinge = 0x70604e,
  post = 0x796d5b,
  deck = 0x635c53,
  landing = 2.586;

export const norfolkTrailer = {
  name: "Public Works · Norfolk Street trailer",
  kind: "vertical siding",
  tone: shell,
  roof: 0x444549,
  floors: 1,
  surveyBase: 11.56223,
  bearing: 114.0659,
  frontWidth: 50.0887,
  // The parcel pin sees the blank back of a different building.
  courtView: [3972.29, -2330.81, 3962.24, -2306.15],
  terrace: true,
  groundSection: true,
  minW: 3,
  minH: 4,
  shapeNote:
    "The 2021 laser survey resolves a shallow ridge and a raised landing. The windows and entrance follow the City’s September 2023 photograph.",
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [8, 12],
      [
        [0, 0.518, -23.437, -0.337],
        [1, 0, 0, 12.398],
        [2, 0.518, -23.437, 12.398],
        [4, 50.09, 0, 12.398],
        [6, 50.601, -23.101, 12.398],
        [7, 50.601, -23.101, -0.337],
      ],
    ),
  draw,
};

function sash(f, p, x, unit = false) {
  const low = 5.831;
  p.box(x, low - 0.062, 0.078, 2.59, 4.14, 0.262, drip);
  glazing(f, p, x, low + 0.062, 2.291, 3.798, { z: 0.257, tint: trim, bar: 0.131, rows: 2, kind: 4 });
  p.box(x, low - 0.044, 0.224, 2.604, 0.092, 0.372, trim);
  p.box(x, low + 3.97, 0.174, 2.622, 0.079, 0.418, trim);
  if (f.fine) {
    p.box(x, low + 1.909, 0.32, 2.404, 0.153, 0.141, trim);
    // Aluminium slats visible behind the upper sash.
    for (let i = 0; i < 8; i++) p.box(x, low + 2.206 + i * 0.216, 0.291, 2.226, 0.113, 0.059, 0xb1b0a7);
  }
  if (!unit) return;
  p.box(x, low + 0.154, 0.784, 1.896, 1.251, 1.135, 0xc7c9c4);
  p.box(x, low + 0.269, 1.366, 1.684, 1.009, 0.069, 0x3a4144);
  if (f.fine)
    for (let i = 0; i < 7; i++)
      for (const k of [-1, 1]) p.box(x + k * 0.956, low + 0.367 + i * 0.108, 0.8, 0.069, 0.049, 0.59, drip);
}

function fixture(p, x, y) {
  p.box(x, y, 0.093, 0.347, 0.324, 0.199, drip);
  for (const k of [-1, 1]) {
    p.box(x + 0.166 * k, y + 0.09, 0.316, 0.232, 0.25, 0.436, trim, 0.04, 0.63 * k);
    p.box(x + 0.28 * k, y + 0.069, 0.492, 0.33, 0.287, 0.128, 0xf4ebd3, 0.04, 0.63 * k);
  }
}

function guard(f, p, x, z) {
  const y = f.rise?.(x, z) ?? 0;
  p.column(x, y - 0.09, z, 0.505, 3.79, 0xe5b117);
  p.column(x, y + 3.66, z, 0.39, 0.092, 0xf1c932);
}

function stairs(f, p) {
  const toe = 10.952,
    top = 15.094,
    end = 20.624,
    depth = 5.022;
  const ground = f.rise?.(toe, depth / 2) ?? 0;
  const foot = ground + 0.36,
    run = (top - toe) / 4;
  const rise = (landing - foot) / 5;
  f.walkLevel = (x, z) => {
    if (x < toe || x > end || z < 0 || z > depth) return;
    return x < top ? foot + ((x - toe) / (top - toe)) * (landing - foot) : landing;
  };
  p.box((top + end) / 2, landing - 0.331, depth / 2, end - top, 0.315, depth, post);
  p.box((top + end) / 2, landing - 0.112, depth / 2, end - top + 0.125, 0.112, depth + 0.117, deck);
  for (const x of [top + 0.136, end - 0.162])
    for (const z of [0.22, depth - 0.169]) {
      const base = f.rise?.(x, z) ?? 0;
      p.box(x, base - 0.132, z, 0.32, landing - base + 0.137, 0.332, post);
    }
  for (let i = 0; i < 4; i++) {
    const h = foot + rise * (i + 1);
    p.box(toe + (i + 0.5) * run, h - 0.117, depth / 2, run + 0.114, 0.117, depth, deck);
  }
  for (const z of [0.37, depth / 2, depth - 0.334])
    rail(p, toe, foot - 0.03, top, landing - 0.268, z, 0.443, 0.204, post);
  const fence = depth - 0.13,
    high = landing + 3.051;
  for (const [a, b, low] of [
    [toe + 0.112, fence, ground],
    [top + 0.153, fence, landing],
    [end - 0.123, fence, landing],
    [end - 0.123, 0.234, landing],
  ]) {
    const h = a < top ? high - rise * 4 : high;
    p.box(a, low - 0.047, b, 0.285, h - low + 0.058, 0.285, post);
    p.box(a, h, b, 0.327, 0.071, 0.327, steel);
  }
  const q = pivot(p, end - 0.124, 0, -Math.PI / 2);
  for (const h of [1.486, 2.857]) {
    rail(p, toe + 0.112, landing - rise * 4 + h, top + 0.153, landing + h, fence, 0.138, 0.136, steel);
    p.box((top + end) / 2, landing + h - 0.072, fence, end - top - 0.254, 0.144, 0.134, steel);
    q.box((fence + 0.234) / 2, landing + h - 0.072, 0, fence - 0.23, 0.144, 0.134, steel);
  }
}

function entrance(f, p) {
  const x = 17.936,
    h = landing + 0.084;
  p.box(x, h - 0.092, 0.083, 3.866, 7.372, 0.282, drip);
  p.box(x, h, 0.234, 3.404, 7.024, 0.139, 0xded7c5);
  p.box(x, h - 0.047, 0.242, 3.705, 0.095, 0.409, steel);
  p.box(x, 9.991, 0.293, 4.91, 0.845, 0.511, 0xb7b8b5);
  p.box(x, 10.77, 0.41, 5.225, 0.294, 0.984, steel);
  glazing(f, p, x, h + 4.714, 1.071, 1.386, { z: 0.421, bar: 0.137, tint: trim, kind: 4 });
  p.box(x, h + 4.025, 0.327, 2.591, 0.47, 0.056, trim);
  if (f.fine) {
    // Preserve the bands of colour without inventing legible notices.
    for (let i = 0; i < 3; i++) p.box(x + (i - 1) * 0.753, h + 4.16, 0.372, 0.563, 0.196, 0.04, 0x9b5046);
    for (const y of [2.902, 3.342]) p.box(x - 1.435, h + y, 0.387, 0.15, 0.158, 0.273, steel);
    for (const y of [0.857, 3.651, 6.415]) p.box(x + 1.683, h + y, 0.313, 0.101, 0.288, 0.085, hinge);
    p.box(x - 2.65, h + 4.114, 0.155, 1.031, 1.627, 0.16, 0x606c79);
    p.box(x - 2.65, h + 4.211, 0.253, 0.9, 1.399, 0.067, trim);
    for (const y of [4.398, 5.356]) p.box(x - 2.65, h + y, 0.302, 0.69, 0.084, 0.051, steel);
    p.box(x + 2.262, h + 4.219, 0.206, 0.648, 0.367, 0.438, 0x713930);
    fixture(p, x - 2.374, 9.586);
  }
  stairs(f, p);
}

function yard(f, p) {
  // The parking polygon has a grass seam across the stair. The actual
  // strip starts beyond the landing and has a low curb and dark bars.
  p.apron(
    [
      [0.023, 0.035],
      [20.87, 0.035],
      [20.73, 5.934],
      [12.68, 5.965],
      [12.58, 4.97],
      [0.023, 3.037],
    ],
    0x74716f,
    false,
    "asphalt",
  );
  p.apron(
    [
      [12.68, 5.965],
      [20.73, 5.934],
      [20.297, 35.392],
      [19.006, 36.016],
      [16.442, 35.928],
      [14.54, 34.433],
      [13.183, 32.393],
      [12.89, 29.971],
    ],
    0x8b8272,
    false,
    "asphalt",
  );
  const gate = pivot(p, 19.118, 5.975, -Math.PI / 2);
  // Median of ten high returns on this line is about 17.5 ft NAVD88.
  const top = 17.51 - norfolkTrailer.surveyBase;
  for (let j = 0; j < 5; j++) {
    const at = j * 5.93,
      y = (f.rise?.(19.118, 5.975 + at + 2.965) ?? 0) + 0.291;
    gate.box(at + 2.965, y - 0.127, 0, 5.93, 0.521, 0.788, 0x928f85);
    for (const h of [y + 0.761, top - 1.373]) gate.box(at + 2.965, h, 0, 5.93, 0.163, 0.129, 0x363a38);
    if (f.dist < 160)
      for (let k = 0; k < 13; k++) {
        const x = at + ((k + 0.5) * 5.93) / 13;
        gate.box(x, y + 0.37, 0, 0.131, top - y - 0.49, 0.148, 0x363a38);
        gate.box(x, top - 0.139, 0, 0.17, 0.139, 0.185, 0x4a4c45);
      }
    if (!j) gate.box(0, y, 0, 0.247, top - y + 0.056, 0.242, 0x353a36);
    gate.box(at + 5.93, y, 0, 0.247, top - y + 0.056, 0.242, 0x353a36);
  }
  if (f.dist > 225) return;
  // The two runs of paint meet at an angle beside the trailer.
  const stripe = (x, z, a, b) => {
    const scale = 0.142 / Math.hypot(a - x, b - z),
      dx = (b - z) * scale,
      dz = (x - a) * scale;
    p.apron(
      [
        [x + dx, z + dz],
        [x - dx, z - dz],
        [a - dx, b - dz],
        [a + dx, b + dz],
      ],
      0xd2cebd,
      true,
      "stripe",
    );
  };
  stripe(0.123, 10.29, 0.106, 34.706);
  for (const z of [10.37, 18.49, 26.55, 34.64]) stripe(0.146, z, 12.483, z - 4.09);
  stripe(20.91, 20.994, 39.624, 20.671);
  stripe(29.291, 1.47, 29.779, 32.216);
}

function draw(f, p) {
  const long = f.w > 40;
  // Split the hem at the join between the two trailer halves.
  const lower = landing + 0.034;
  p.box(f.w / 2, -0.26, 0.025, f.w, 0.26 + lower, 0.079, skirt);
  p.box(f.w / 2, lower - 0.125, 0.103, f.w + 0.096, 0.293, 0.225, trim);
  p.box(f.w / 2, lower + 0.163, 0.113, f.w + 0.055, 0.079, 0.246, drip);
  p.box(f.w / 2, 10.92, 0.066, f.w + 0.111, 1.734, 0.163, 0xd6d3c8);
  p.box(f.w / 2, 10.864, 0.128, f.w + 0.202, 0.11, 0.302, drip);
  if (long) {
    const y = f.front ? 12.793 : 12.735;
    p.box(f.w / 2, y, 0.121, f.w + 0.25, 0.128, 0.293, drip);
  } else {
    const left = f.bearing > 180;
    const axis = left ? f.w - 10.463 : 10.419;
    rail(p, 0, left ? 12.755 : 12.834, axis, 13.089, 0.093, 0.145, 0.232, drip);
    rail(p, axis, 13.089, f.w, left ? 12.827 : 12.767, 0.093, 0.145, 0.232, drip);
  }
  if (f.fine)
    for (let i = 1; i < Math.round(f.w / 4); i++) {
      const x = (f.w * i) / Math.round(f.w / 4);
      p.box(x, 10.962, 0.157, 0.035, 1.728, 0.036, drip);
      p.box(x, 0.162, 0.081, 0.041, 2.31, 0.06, drip);
    }
  if (f.front) {
    for (const x of [5.011, 23.727, 30.239, 41.935]) sash(f, p, x, x === 5.011 || x === 41.935);
    fixture(p, 1.185, 9.487);
    guard(f, p, 1.765, 2.156);
    entrance(f, p);
    yard(f, p);
  } else if (!long && f.bearing > 180) {
    sash(f, p, 5.711);
    sash(f, p, 17.434);
    fixture(p, f.w - 1.301, 9.498);
    guard(f, p, 3.564, 1.677);
    guard(f, p, 20.66, 1.817);
  }
  return true;
}
