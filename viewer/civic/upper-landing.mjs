// Three different surfaces on the entrance drive. The tall glass wall
// follows the short City facets behind a shallow copper vestibule. Draw
// the vestibule once, in the coordinate system of the long brick wing.
import { pivot } from "../neighborhood-joinery.mjs";
import { stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

const teal = 0x569095,
  pale = 0x80b3ad,
  seam = 0x38666d,
  head = 0x8faaa4,
  night = 0x394b4e,
  steel = 0x38454c,
  gold = 0xd9bd83,
  silver = 0xc3cdc4;

function sheet(p, l, b, w, h) {
  p.box(l + w / 2, b, -0.045, w, h, 0.32, teal);
  // Scored panels on either side of the brass doors.
  for (let i = 0; i < 4; i++) {
    const y = b + (i * h) / 4,
      t = y + h / 4;
    stroke(p, l, y, l + w, y, 0.154, 0.052, seam);
    stroke(p, l, y, l + w, t, 0.157, 0.055, pale);
    stroke(p, l + w, y, l, t, 0.159, 0.049, seam);
  }
  stroke(p, l + w / 2, b, l + w / 2, b + h, 0.167, 0.058, seam);
}

export function vestibule(f, p) {
  const x = -99.57,
    z = -23.18;
  const q = pivot(p, x, z, -0.135);
  const floor = (f.rise?.(x, z) ?? 0) + 0.39;
  const reveal = 12.66,
    shoulder = 16.57;
  // Return to the lobby on both sides. The right cheek terminates at
  // the diagonal classroom wing and the left meets the curved glass.
  for (const s of [-1, 1]) {
    const d = s < 0 ? 12.93 : 9.88;
    q.box(s * 10.32, 0, -d / 2, 0.36, shoulder, d, teal);
    for (let i = 1; i < d / 3; i++) q.box(s * 10.51, floor, -3 * i, 0.083, shoulder - floor, 0.073, seam);
    q.box(s * 6.39, 0, -1.29, 0.4, reveal, 2.61, night);
    sheet(q, s === 1 ? 6.32 : -10.47, 0, 4.15, reveal);
  }
  q.box(0, shoulder - 0.42, -5.72, 21.07, 0.48, 11.67, head);
  sheet(q, -10.47, reveal, 20.94, shoulder - reveal);
  q.box(0, reveal - 0.51, -1.05, 13.36, 0.48, 4.28, night);
  q.box(0, reveal - 0.58, 1.19, 13.98, 0.913, 0.711, head);
  if (f.dist < 299) q.sign(0, reveal - 0.448, 1.57, 12.24, 0.592, "BUCKINGHAM BROWNE & NICHOLS", null, 0x263e44);
  q.box(0, 0, -2.75, 12.97, reveal, 0.42, night);
  q.box(0, 0, -1.22, 12.78, floor, 2.91, 0xbcb4a6);
  glazing(f, q, 0, floor, 12.24, reveal - floor - 0.46, { z: -2.48, cols: 4, kind: 4, transom: 1.25, tint: steel });
  for (const s of [-1, 1]) {
    q.box(s * 1.62, floor, -2.25, 3.23, 6.97, 0.226, gold);
    glazing(f, q, s * 1.62, floor + 0.44, 2.65, 6.13, { z: -2.06, kind: 3, tint: gold });
    q.box(s * 0.29, floor + 2.95, -1.914, 0.154, 0.88, 0.26, steel);
  }
  // Fit the threshold to the end of City footpath 559. Wall 514
  // already describes the curved edge of the bed to the left.
  q.apron(
    [
      [-6.46, -2.82],
      [6.46, -2.82],
      [6.46, 1.78],
      [2.74, 5.56],
      [-6.46, 1.56],
    ],
    0xd7cbb9,
  );
}

export function lobby(f, p) {
  const { w, h } = f;
  f.kind = "metal";
  f.tone = night;
  const n = w > 9 ? 2 : 1;
  p.box(w / 2, h - 2.54, 0.145, w + 0.146, 2.59, 0.46, head);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n,
      left = (i * w) / n;
    glazing(f, p, x, 2.83, w / n - 0.41, h - 5.47, { kind: 5, rows: 5, z: 0.234, tint: night, bar: 0.167 });
    // A patinated fin on alternating panel edges.
    const wide = i === 0 && (n === 2 || f.bearing < 86 || f.bearing > 101 || w < 5.3);
    p.box(left, 2.62, 0.42, wide ? 1.29 : 0.244, h - 5.08, wide ? 1.06 : 0.66, wide ? teal : seam);
    if (wide && f.dist < 214)
      for (let j = -2; j <= 2; j++) p.box(left + 0.24 * j, 2.62, 0.98, 0.089, h - 5.12, 0.102, pale);
  }
}

export function windowsOnDrive(f, p) {
  const { w, h } = f;
  f.kind = "metal";
  f.tone = steel;
  const n = w > 70 ? 6 : 2;
  const sill = 4.27,
    width = w / n;
  p.box(w / 2, h - 0.66, 0.33, w + 0.44, 0.692, 2.31, night);
  p.box(w / 2, 3.79, 0.415, w + 0.13, 0.582, 1.115, silver);
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * width;
    for (const y of [sill, 16.07]) {
      glazing(f, p, x, y, width - 0.85, 6.79, {
        cols: 3,
        transom: 1.83,
        kind: 5,
        tint: night,
        z: 0.22,
        bar: 0.218,
      });
      if (f.dist < 245) for (const s of [-1, 1]) p.box(x + (s * width) / 6, y, 0.41, 0.208, 7.02, 0.315, night);
    }
    p.box(x, 11.12, 0.161, width - 0.59, 4.83, 0.353, 0x556264);
    for (const s of [-1, 1]) p.box(x + (s * width) / 6, 11.12, 0.36, 0.16, 4.86, 0.258, night);
    if (i % 2 === 1) p.box(x, 13.15, 0.361, 2.39, 0.86, 0.234, steel);
  }
  for (let i = 0; i <= n; i++) {
    p.box(width * i, 0, 0.69, 0.947, h - 0.649, 1.54, 0x373c47);
    p.box(width * i, 3.45, 1.437, 0.68, h - 4.1, 0.122, 0x50585d);
  }
}

export function hall(f, p) {
  const { w, h } = f;
  f.kind = "metal";
  f.tone = 0xd0c9b2;
  const high = 13.18;
  p.box(w / 2, high - 0.62, 0.5, w + 0.38, 0.65, 1.318, 0x363e46);
  p.box(w / 2, h - 0.67, 0.396, w + 0.47, 0.68, 1.52, steel);
  p.box(w / 2, h - 2.04, 0.322, w + 0.26, 1.39, 0.87, 0xe5dfcd);
  const count = Math.ceil(w / 5.42);
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) * w) / count;
    glazing(f, p, x, 4.45, w / count - 0.29, 8.04, { z: 0.226, kind: 5, tint: steel });
    p.box(x, 1.58, 0.173, w / count, 2.89, 0.31, 0x9b9b8c);
    p.box(x, 3.07, 0.337, w / count - 0.94, 0.81, 0.136, 0x656c69);
    p.box((i * w) / count, 0, 0.389, 0.267, high, 0.622, steel);
  }
  const ribs = Math.round(w / 1.02);
  if (f.dist < 397)
    for (let i = 0; i < ribs; i++) {
      const x = ((i + 0.5) * w) / ribs;
      p.box(x, high, 0.283, 0.349, h - high - 1.42, 0.811, 0xd9d2bb);
      if (f.fine) p.box(x - 0.112, high + 0.04, 0.725, 0.104, h - high - 1.53, 0.092, 0xf1edd8);
    }
}
