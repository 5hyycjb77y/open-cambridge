// Shady Hill 500. The Assembly Hall doors face the Green and
// the projecting entrance faces the east approach to the campus.
import { seamedPlane } from "../standing-seams.mjs";
import { sectionShell } from "../survey-section.mjs";
import fitted from "./green-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { hall } from "./green-steps.mjs";
import { lawn } from "./green-lawn.mjs";
import { westPorch, eastPorch, bow } from "./green-porches.mjs";

export const administration = {
  name: "Shady Hill School · Assembly Hall and Administration",
  kind: "wood",
  tone: 0xaaa9a3,
  roof: 0x5f5f5c,
  floors: 2,
  bearing: 167.2973,
  frontWidth: 81.8571,
  groundSection: "piers",
  minW: 1.32,
  minH: 3.12,
  surveyBase: 12.664,
  peak: 25.234,
  terrace: true,
  seams: true,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      fitted,
      [148, 264],
      [
        [0, 30.412, -33.278, 21.59],
        [12, 60.868, -33.398, 22.34],
        [20, 116.348, -14.861, 9.59],
        [25, -5.675, 0, 11.99],
        [31, -18.865, -19.525, 26.09],
        [35, 95.421, -2.775, 25.503],
        [42, 101.686, -19.525, 26.09],
        [57, 53.751, -67.653, 10.717],
        [66, 93.082, 11.677, 0.134],
        [100, 36.773, -37.289, 14.944],
        [106, 21.238, -59.389, 22.108],
        [110, 10.89, -59.389, 22.108],
        [118, -27.138, -38.41, 0.134],
        [141, 3.082, -20.349, 25.573],
        [147, 53.751, -57.966, 10.711],
      ],
    ),
  shapeNote:
    "The illustration follows the 2021 laser survey for the stepped north roof, the pitch over the hall and the overhang at the east entry. Geometry keeps the original 2010 shell.",
  draw,
};

const trim = 0xbebbb0,
  dark = 0x53534f,
  gray = 0x979084,
  ash = 0x71726f;

function sash(f, p, x, y, w, h, cols = 1, rows = 1, tint = dark, kind = 4) {
  glazing(f, p, x, y, w, h, { cols, rows, tint, kind, z: 0.27, bar: 0.147 });
  p.box(x, y - 0.273, 0.199, w + 0.546, 0.171, 0.452, trim);
  p.box(x, y + h + 0.149, 0.132, w + 0.308, 0.098, 0.288, ash);
}

function eave(p, x, w, y, z = 0.916) {
  p.box(x, y - 0.441, z / 2, w + z * 1.947, 0.316, z + 0.241, trim);
  p.box(x, y - 0.429, z, w + z * 2.156, 0.378, 0.196, gray);
  p.box(x, y - 0.098, z, w + z * 2.234, 0.151, 0.249, ash);
}
function triplet(f, p, x, y, w, h) {
  const third = w * 0.448,
    side = (w - third) * 0.5;
  sash(f, p, x, y, third - 0.261, h, 1, 2);
  for (const s of [-1, 1]) sash(f, p, x + (s * (w - side)) / 2, y, side - 0.403, h);
}

function high(f, p) {
  const { base, w, bearing: a } = f;
  if (a < 90 && base < 12 && base > 11 && w > 15) {
    // The high east end has short returns under a clipped gable.
    // Small projecting equipment boxes are visible in the City photo.
    for (const x of [3.166, 8.353, 13.531]) {
      sash(f, p, x, 1.089, 2.674, 5.509, 1, 2, ash);
      if (x !== 8.353) {
        p.box(x, 1.026, 0.741, 2.542, 1.393, 1.143, gray);
        if (f.fine) for (let j = 0; j < 6; j++) p.box(x, 1.372 + 0.14 * j, 1.322, 2.236, 0.088, 0.093, dark);
      }
    }
    p.box(w / 2, 8.267, 1.92, w + 0.471, 0.303, 0.516, trim);
    rail(p, -2.864, 6.986, 0.041, 8.439, 0.494, 0.318, 1.077, trim);
    rail(p, w - 0.031, 8.439, w + 10.423, 1.607, 0.494, 0.318, 1.077, trim);
  } else if (base > 13) {
    if (w > 15) {
      for (const x of [4.331, w / 2, w - 4.331]) sash(f, p, x, 1.327, 3.122, 4.522, 1, 2, ash);
    }
  } else if (base < 10 && w > 7) triplet(f, p, w / 2, 1.75, 6.417, 3.625);
}

function northLights(f, p) {
  // The stepped rear has a gabled upper floor and three separate
  // dormers. Their sills follow two different planes below.
  const double = pivot(p, 5.142, -58.628, Math.PI, 13.422);
  for (const x of [-12.483, -6.561, 0, 6.548, 12.461]) sash(f, double, x, 1.386, 3.041, 4.731, 1, 2, ash);
  rail(double, -18.327, 7.353, 2.062, 10.371, 0.327, 0.331, 0.998, trim);
  rail(double, 2.062, 10.371, 18.225, 7.353, 0.327, 0.331, 0.998, trim);
  for (const [x, z, sill, span] of [
    [34.814, -33.28, 16.712, 8.228],
    [48.59, -33.28, 16.732, 8.036],
    [66.677, -33.399, 16.793, 10.78],
  ]) {
    const q = pivot(p, x, z, Math.PI, sill);
    const pitch = span / 3;
    for (const a of [-pitch, 0, pitch]) sash(f, q, a, 0.095, pitch - 0.421, 3.345, 1, 1, ash);
    eave(q, 0, span, 3.879, 0.541);
  }
  // The white ridge cap is visible beyond the entrance in the
  // assessor view and in both recent spring aerials.
  p.box(95.574, 24.486, -19.563, 9.097, 0.641, 2.471, 0xa8a9a2);
  p.box(95.574, 25.102, -19.563, 9.224, 0.302, 2.617, 0xd6d7ca);
  for (let i = 0; i <= 6; i++) p.box(91.187 + 1.465 * i, 25.394, -19.563, 0.081, 0.062, 2.603, trim);
}

function back(f, p) {
  const { w, h } = f;
  if (w > 52) {
    for (const x of [4.72, 12.313, 20.12, 28.391, 37.16, 45.32, 53.96])
      sash(f, p, x, 6.666, 4.235, 5.297, 2, 2, trim);
  } else if (w > 26) {
    // The covered service walk opens onto the short retaining wall.
    for (let j = 0; j < 6; j++) sash(f, p, 2.574 + j * 5.025, 4.732, 4.136, 3.856, 2, 1, ash);
    for (const x of [1.117, 11.641, 21.886, 29.817]) p.box(x, 1.556, 1.979, 0.324, 7.243, 0.342, trim);
    p.box(w / 2, 8.616, 1.194, w + 0.328, 0.337, 2.617, ash);
  } else if (w > 19) {
    for (const x of [3.78, 9.34, 15.236]) sash(f, p, x, 5.469, 3.807, 3.769, 2, 1, ash);
  } else if (w > 14) {
    for (const x of [4.486, 11.754]) sash(f, p, x, 4.589, 5.634, 6.917, 2, 2);
  } else if (w > 8) {
    sash(f, p, 4.828, 3.637, 2.966, 5.054, 1, 1, 0x545c6c, 3);
    p.box(4.828, 3.351, 0.162, 3.551, 0.423, 0.624, gray);
  }
}

function end(f, p) {
  const { w, h, bearing: a } = f;
  if (w > 34) {
    for (const x of [4.196, 12.297, 21.65, 30.849]) sash(f, p, x, 3.322, 4.43, 6.715, 2, 2);
    for (const x of [14.379, 19.286, 24.17]) sash(f, p, x, 14.252, 3.682, 3.795, 1, 2);
  } else if (w > 27) {
    for (const x of [5.296, 12.873, 19.991, 25.383]) sash(f, p, x, 5.133, 3.031, 5.657, 1, 2);
  } else if (h > 18) {
    if (a > 250) {
      for (const y of [3.376, 11.371]) triplet(f, p, 5.392, y, 6.186, 5.211);
      p.box(1.311, 7.911, 0.167, 0.463, 1.024, 0.36, trim);
      if (f.fine) {
        p.box(1.311, 8.648, 0.107, 0.084, 3.479, 0.161, trim);
        p.box(1.465, 8.648, 0.107, 0.068, 3.479, 0.161, trim);
        p.box(1.61, 0.412, 0.127, 0.063, 6.912, 0.117, ash);
        p.box(1.61, 7.256, 0.177, 0.159, 0.251, 0.186, gray);
        rail(p, 1.311, 7.922, 1.61, 7.283, 0.203, 0.067, 0.085, dark);
      }
    } else {
      for (const u of [4.137, 13.37]) for (const y of [3.618, 11.492]) sash(f, p, u, y, 3.013, 5.822, 1, 2, ash);
    }
  } else if (w > 9) {
    for (const x of [2.977, w - 2.785]) sash(f, p, x, 3.741, 3.19, 4.444, 1, 1, ash);
  } else if (w > 7) sash(f, p, w / 2, 3.884, 2.41, 5.18, 1, 2);
}
function draw(f, p) {
  const { w, h, bearing: a } = f;
  if (f.base) return high(f, p);
  if (w < 2) return bow(f, p);
  const south = Math.abs(a - 167.3) < 1,
    east = Math.abs(a - 77.3) < 1;
  if (w < 5 && h < 10) {
    f.omit = true;
    eave(p, w / 2, w, h - 0.041, 0.931);
    p.box(w / 2, h - 0.832, 0.161, w + 0.227, 0.437, 0.429, trim);
    return;
  }
  if (south && w < 11 && h < 10 && w > 9) {
    eave(p, w / 2, w, h, 0.852);
    return westPorch(f, p);
  }
  if (east && w > 19 && h < 10) {
    eave(p, w / 2, w, h, 0.763);
    return eastPorch(f, p);
  }
  if (w < 7 && h < 10) {
    f.omit = true;
    eave(p, w / 2, w, h - 0.066, 0.706);
    p.box(w / 2, 8.232, 0.083, w + 0.117, 0.366, 0.227, trim);
    return;
  }
  eave(p, w / 2, w, h - (south || a > 340 ? 0 : 0.025));
  const y = a > 340 ? 3.19 : 1.261;
  p.box(w / 2, -2.31, 0.026, w, 2.31 + y, 0.178, 0x978d80);
  p.box(w / 2, y - 0.057, 0.076, w, 0.113, 0.195, gray);
  for (const x of [0.123, w - 0.123]) p.box(x, -1.877, 0.142, 0.201, h + 1.417, 0.252, trim);
  if (f.front) {
    hall(f, p);
    lawn(f, p);
    northLights(f, p);
    shingles(f, p);
  } else if (south) {
    if (w > 13) {
      for (const x of [4.789, 10.821]) sash(f, p, x, 3.371, 4.664, 5.361, 2, 1);
      for (const x of [9.863, 12.611, 15.32]) sash(f, p, x, 13.456, 2.267, 3.278, 1, 2);
    } else if (h > 17) for (const y of [3.579, 12.067]) sash(f, p, w / 2, y, 3.297, 4.874, 1, 2, trim);
  } else if (a > 340) back(f, p);
  else end(f, p);
}

function shingles(f, p) {
  const { X, Y, u, v } = f;
  for (const face of f.roof ?? []) {
    const tri = face.map(([a, b, y]) => [(a - X) * u + (b - Y) * v, (a - X) * v - (b - Y) * u, y]);
    const [[x, z, h], [a, b, s], [c, d, t]] = tri;
    const area = (a - x) * (d - z) - (b - z) * (c - x);
    if (Math.abs(area) < 1 || Math.min(h, s, t) < 8) continue;
    const gradient =
      Math.hypot((s - h) * (d - z) - (t - h) * (b - z), (a - x) * (t - h) - (c - x) * (s - h)) / Math.abs(area);
    if (gradient < 0.18 || gradient > 1.12) continue;
    seamedPlane(f, p, tri, ({ dz }) => ({
      tone: dz < -0.25 ? 0x6e6c69 : 0x64635f,
      seam: 0x585654,
      courses: true,
      spacing: 0.677,
    }));
  }
}
