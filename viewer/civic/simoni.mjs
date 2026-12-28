// Simoni Memorial Rink. Frame zero here is the 124 ft low brick wall
// facing Gore Street. The barrel begins 58 ft behind the door line.
import { disk, rail, stroke } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { apex, arch, rinkShell } from "./simoni-roof.mjs";
import { lobby, lowReturn } from "./simoni-lobby.mjs";

const brick = 0x976053,
  steel = 0xd7d6cb,
  white = 0xe6e6dc,
  cladding = 0xbdbbae,
  seam = 0xaea99c,
  iron = 0x574746,
  charcoal = 0x383e40,
  tin = 0x838d92,
  brown = 0x9e8c79;

export const simoni = {
  name: "Simoni Memorial Rink",
  kind: "brick",
  tone: brick,
  roof: 0xdbdcd6,
  roofShade: 0.496,
  bearing: 205.69,
  frontWidth: 124.41,
  minW: 6,
  minH: 4.3,
  groundSection: true,
  floors: 1,
  peak: apex,
  displayShape: rinkShell,
  shapeNote:
    "The arch follows a section fitted to 2021 laser returns. Door and sign details reflect photographs from different years.",
  draw,
};

// Original shorthand figures for the rink’s metal silhouettes.
function skater(p, x, y, d, h, pose) {
  const a = (l, b, r, t, w) => stroke(p, x + l * h, y + b * h, x + r * h, y + t * h, d, h * w, tin);
  if (pose === 0) {
    disk(p, x - 0.04 * h, y + 0.88 * h, d, 0.077 * h, tin, 10);
    a(-0.04, 0.79, 0.03, 0.45, 0.172);
    a(0.01, 0.5, -0.11, 0.24, 0.104);
    a(-0.11, 0.24, -0.12, 0.04, 0.085);
    a(-0.14, 0.04, -0.03, 0.03, 0.054);
    a(0.02, 0.46, 0.29, 0.62, 0.106);
    a(0.28, 0.6, 0.45, 0.81, 0.08);
    a(0.01, 0.69, -0.27, 0.84, 0.071);
    a(-0.25, 0.82, -0.402, 0.98, 0.055);
    a(0.01, 0.7, 0.18, 0.99, 0.065);
  } else {
    disk(p, x + 0.123 * h, y + 0.88 * h, d, 0.085 * h, tin, 10);
    a(0.115, 0.806, -0.094, 0.54, 0.189);
    a(-0.098, 0.541, -0.287, 0.27, 0.111);
    a(-0.28, 0.284, -0.485, 0.187, 0.085);
    a(-0.114, 0.512, 0.107, 0.393, 0.111);
    a(0.119, 0.407, 0.098, 0.057, 0.087);
    a(0.078, 0.04, 0.239, 0.04, 0.062);
    a(0.087, 0.69, 0.274, 0.476, 0.09);
    a(0.271, 0.495, 0.319, 0.314, 0.074);
    a(0.342, 0.509, 0.523, 0.032, 0.036);
    a(0.502, 0.028, 0.692, 0.018, 0.051);
    a(0.034, 0.724, -0.21, 0.793, 0.099);
    a(-0.191, 0.795, -0.31, 0.672, 0.061);
  }
}
function side(f, p, west) {
  const { w, h } = f;
  const n = 11,
    k = w / n;
  f.kind = "metal";
  f.tone = cladding;
  p.box(w / 2, h - 0.673, 0.484, w + 0.073, 0.804, 1.96, white);
  p.box(w / 2, 22.197, 0.276, w, 1.911, 0.616, iron);
  p.box(w / 2, 9.537, 0.239, w, 1.043, 0.716, iron);
  for (let i = 0; i <= n; i++) {
    const x = i * k;
    p.box(x, 0, 0.382, i === 0 || i === n ? 1.479 : 1.027, h - 0.56, 1.021, brick);
    if (f.dist < 216 && i % 3 === 1) p.box(x, 0.102, 0.975, 0.396, 23.118, 0.29, iron);
    if (i === n) break;
    const a = x + k / 2;
    p.box(a, -0.438, 0.099, k - 0.744, 10.138, 0.319, i === n - 1 && west ? 0x968371 : brown);
    if (f.dist < 238) for (let j = 1; j < 8; j++) p.box(x + (j * k) / 8, 10.527, 0.119, 0.039, 11.696, 0.167, seam);
    if (west && (i === n - 2 || i === n - 4) && f.dist < 273)
      skater(p, a, 12.341, 0.319, 8.446, i === n - 2 ? 0 : 1);
  }
  if (west) {
    const x = w - k / 2;
    p.box(x, 0.09, 0.292, 11.491, 9.39, 0.347, iron);
    p.box(x, 0.315, 0.495, 10.374, 8.673, 0.212, cladding);
    if (f.dist < 223) for (let j = 1; j <= 13; j++) p.box(x, 0.383 + j * 0.612, 0.616, 10.355, 0.058, 0.072, ash);
    p.box(84.918, 8.181, 1.041, 24.668, 0.44, 2.494, iron);
    for (const a of [74.384, 95.204]) p.box(a, 0, 1.945, 0.257, 8.293, 0.274, iron);
  }
}
const ash = 0x8a837b;
function banner(f, p, x) {
  const bg = 0xcbd6d6,
    navy = 0x20344a;
  p.box(x, 20.82, 0.328, 16.772, 9.168, 0.633, navy);
  p.box(x, 21.134, 0.637, 16.294, 8.587, 0.218, bg);
  p.sign(x, 26.809, 0.822, 8.267, 1.912, "SIMONI", null, navy);
  p.sign(x, 24.446, 0.822, 14.884, 1.874, "MEMORIAL RINK", null, navy);
  if (f.dist < 238) {
    p.sign(x, 22.203, 0.821, 11.553, 0.78, "PUBLIC SKATING", null, navy);
    for (const a of [-1, 1]) skater(p, x + a * 12.614, 21.374, 0.453, 7.27, a > 0 ? 1 : 0);
    p.box(x, 30.497, 0.469, 0.536, 2.744, 1.249, iron);
    p.box(x, 32.632, 1.356, 1.871, 0.831, 1.617, charcoal);
    p.box(x, 32.591, 1.728, 1.571, 0.191, 0.761, white);
  }
  for (const a of [x - 19.902, x + 20.516]) {
    p.box(a, 23.01, 0.162, 4.831, 4.516, 0.284, charcoal);
    for (let i = 0; i < 7; i++) p.box(a, 23.058 + i * 0.68, 0.418, 4.75, 0.169, 0.36, tin);
  }
}
function end(f, p, reverse) {
  const x0 = arch[0][0],
    x1 = arch.at(-1)[0];
  const project = (x) => (reverse ? x1 - x : x);
  const d = reverse ? 0 : -58.094,
    low = reverse ? 12.364 : 15.1;
  const q = pivot({ ...p, form: p.object ?? p.form }, 0, d, 0);
  // Follow all eight roof bays over both the lobby and rear wall.
  for (let j = 1; j < arch.length; j++) {
    const a = arch[j - 1],
      b = arch[j];
    const x = project(a[0]),
      r = project(b[0]);
    rail(q, x, a[1] - 0.249, r, b[1] - 0.249, 0.258, 0.579, 0.987, white);
    if (f.dist < 295) {
      for (const t of [0, 0.5]) {
        const y = (1 - t) * a[1] + t * b[1];
        q.box((1 - t) * x + t * r, low, 0.054, 0.043, y - low - 0.353, 0.136, seam);
      }
    }
  }
  if (!reverse) return;
  const w = x1 - x0;
  q.box(w / 2, -0.32, 0.094, w, 12.697, 0.239, 0x957b71);
  for (let j = 0; j <= 10; j++) q.box((j * w) / 10, -0.107, 0.276, 0.493, 12.526, 0.597, iron);
  for (const a of [w * 0.15, w * 0.85]) {
    const base = (f.rise?.(a) ?? 0) + 0.379;
    q.box(a, base, 0.278, 7.733, 8.764, 0.354, iron);
    q.box(a, base + 0.037, 0.493, 7.038, 8.04, 0.118, 0x374d47);
    q.box(a, base + 0.073, 0.588, 0.146, 7.99, 0.106, charcoal);
  }
  banner(f, q, w / 2);
}
function plant(f, p) {
  if (f.dist > 390) return;
  const y = f.h;
  p.box(12.985, y - 0.107, -18.45, 7.836, 2.542, 18.882, charcoal);
  p.box(12.985, y + 2.398, -18.45, 7.986, 0.288, 19.021, iron);
  p.box(72.268, y - 0.107, -48.22, 14.893, 7.723, 14.948, ash);
  p.box(72.268, y + 7.194, -48.22, 14.996, 0.606, 15.033, tin);
  for (let i = 0; i < 9; i++) p.box(72.367, y + 0.573 + i * 0.69, -40.611, 11.87, 0.221, 0.45, iron);
  for (const x of [52.427, 80.665, 92.438, 104.579]) {
    for (const z of x === 52.427 ? [-48.8] : [-41.558, -18.729]) {
      const k = x === 52.427 ? 0.698 : 1;
      p.box(x, y - 0.11, z, 4.151, 0.658, 19.638 * k, ash);
      for (const t of [-6.475, 0, 6.475]) {
        p.box(x, y + 0.356, z + t * k, 3.71, 0.482, 5.849 * k, 0x515858);
        p.box(x, y + 0.684, z + (t - 0.97) * k, 2.973, 0.387, 2.447 * k, tin);
      }
    }
  }
}
function draw(f, p) {
  const { w, h, bearing } = f;
  if (f.front) {
    lobby(f, p);
    end(f, p, false);
    plant(f, p);
  } else if (w > 200) side(f, p, bearing > 270);
  else if (h > 20 || f.base > 10) {
    f.kind = "metal";
    f.tone = steel;
    if (w > 119 && bearing < 40) end(f, p, true);
  } else lowReturn(f, p);
}
