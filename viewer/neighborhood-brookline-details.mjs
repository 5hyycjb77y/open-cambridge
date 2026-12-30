// Construction shared by the four dwellings at Brookline Street.
// All offsets are in feet in the local wall frame.
import { ground } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

export const ink = 0x29282a,
  slate = 0x525968,
  steel = 0x7d8387,
  ash = 0xa7a7a1;
export const cream = 0xdcdcd3,
  concrete = 0xcac7bc,
  rust = 0xb0663f;
const colors = [0xb46032, 0xc37446, 0xb5663b, 0xae5c30, 0xba6733, 0xad603d, 0xbf6f40];

export function skin(f, p, l, r, b, t, color, kind = "smooth") {
  const w = r - l,
    h = t - b,
    x = (l + r) / 2;
  // The inset panels cover some of the metal siding. Keep their
  // front faces proud of its courses at every drawing distance.
  const offset = kind === "siding" || kind === "vertical" ? 0 : 0.052;
  p.box(x, b, 0.036 + offset, w, h, 0.111, color);
  if (!f.fine) return;
  if (kind === "vertical") {
    const n = Math.round(w / 1.442);
    for (let i = 1; i < n; i++) p.box(l + (i * w) / n, b, 0.125, 0.054, h, 0.11, 0x938d83);
  } else if (kind === "siding" || kind === "wood") {
    const timber = kind === "wood",
      n = Math.round(h / (timber ? 0.433 : 0.492)),
      step = h / n;
    // Vary the tone of the cedar strips. The adjacent gray metal runs
    // in wider courses and has no changes of color between its joints.
    for (let i = 0; i < n; i++) {
      if (timber)
        p.box(
          x,
          b + i * step + 0.013,
          0.097 + offset,
          w,
          step - 0.023,
          0.053,
          colors[(i * 5 + Math.floor(i / 6)) % colors.length],
        );
      else p.box(x, b + i * step, 0.098, w, 0.026, 0.036, color === cream ? 0xb9b7b0 : 0x54585a);
    }
  }
}
export function plinth(p, w, h) {
  p.box(w / 2, -0.82, 0.033, w, h + 0.82, 0.156, concrete);
  p.box(w / 2, h - 0.133, 0.099, w, 0.139, 0.165, slate);
}

// One sheet per opening. Most of the tall panes have an asymmetric
// lower rail. The narrow casements at the ends open out beside them.
export function frame(f, p, x, b, w, h, { split, side, head, post = false } = {}) {
  const t = 0.143;
  p.glass(x, b, 0.224, w, h, 0);
  p.box(x, b - 0.117, 0.144, w + 0.226, h + 0.234, 0.124, ink);
  for (const d of [-1, 1]) {
    p.box(x + (d * (w + t)) / 2, b - 0.134, 0.225, t, h + 0.268, 0.158, ink);
    p.box(x, b + (d === 1 ? h : -t), 0.228, w, t, 0.16, ink);
  }
  if (split) p.box(x, b + split - 0.067, 0.254, w, 0.134, 0.173, ink);
  if (side != null) {
    const at = x - w / 2 + side;
    p.box(at, b, 0.249, 0.146, h, 0.161, ink);
    if (head) {
      const span = head > 0 ? side : w - side;
      p.box(head > 0 ? at - span / 2 : at + span / 2, b + Math.abs(head), 0.263, span, 0.123, 0.169, ink);
    }
  }
  if (!f.fine) return;
  p.box(x, b - 0.199, 0.221, w + 0.389, 0.073, 0.389, 0x484544);
  if (post) p.box(x, b, 0.257, 0.133, h, 0.171, ink);
  for (const s of [-1, 1]) p.box(x + s * (w / 2 + 0.08), b, 0.311, 0.04, h, 0.03, 0x524f4e);
}

// A painted door leaf, a fixed sidelight and an unbroken transom.
// The sides reverse across the garage. No unit numbers are inferred.
export function entry(f, p, x, b, doorOnLeft, head) {
  const s = doorOnLeft ? 1 : -1;
  const leaf = x - s * 0.885;
  p.box(x, b, 0.143, 5.21, head - b, 0.31, ink);
  p.box(leaf, b + 0.06, 0.305, 3.001, 7.592, 0.203, rust);
  p.glass(leaf, b + 0.446, 0.429, 2.346, 6.928, 0);
  p.glass(x + s * 1.624, b + 0.39, 0.332, 1.552, 7.078, 0);
  p.box(x, b + 7.559, 0.295, 5.11, 0.18, 0.206, ink);
  p.glass(x, b + 7.793, 0.353, 4.831, head - b - 8.021, 0);
  p.box(x, b - 0.073, 0.243, 5.217, 0.172, 0.67, ash);
  if (!f.fine) return;
  p.box(x + s * 1.624, b + 1.696, 0.38, 1.595, 0.109, 0.108, ink);
  p.box(leaf + s * 1.31, b + 2.917, 0.44, 0.084, 1.184, 0.157, 0xc7c3b5);
  p.box(x - s * 2.739, b + 5.324, 0.245, 0.293, 1.023, 0.231, ink);
  p.box(x - s * 2.739, b + 5.411, 0.368, 0.206, 0.857, 0.187, 0xffe7be);
}

// Seat the bottom of each stair on the terrain at its own foot. Match
// the elevation of the adjacent landing, including the top riser.
// The stairs and doorways have different centers. A broader landing
// carries the full threshold and returns the cable rail to the wall.
export function flight(
  f,
  p,
  x,
  w,
  h,
  platform,
  run,
  risers,
  { wood = false, landing = w, shift = 0, overhang = 0 } = {},
) {
  const top = wood ? 0x95684e : concrete,
    low = ground(f, x, platform + run);
  const rise = (h - low) / risers,
    tread = run / (risers - 1);
  p.box(x + shift, -0.574, platform / 2, landing + 0.201, h + 0.43, platform, wood ? slate : ash);
  p.box(x + shift, h - 0.156, platform / 2, landing + 0.31, 0.156, platform + 0.047, top);
  if (overhang) {
    // Beyond the left return of the linked pair the slab extends
    // sideways to meet the outer stringer of the mapped stair.
    const l = x - w / 2 - 0.106,
      r = x + shift - landing / 2 - 0.121;
    p.box((l + r) / 2, h - 0.318, platform - overhang / 2, r - l, 0.318, overhang, top);
  }
  for (let j = 1; j < risers; j++) {
    const level = h - j * rise,
      z = platform + tread * (j - 0.5);
    p.box(x, low - 0.64, z, w, level - low + 0.563, tread + 0.015, wood ? slate : ash);
    p.box(x, level - 0.11, z + 0.051, w + 0.13, 0.11, tread + 0.113, top);
  }
  for (const s of [-1, 1]) {
    const a = x + s * (w / 2 - 0.096),
      from = platform - 0.06,
      to = platform + run - 0.395 * tread;
    const edge = pivot(p, a, 0, -Math.PI / 2);
    const corner = x + shift + s * (landing / 2 - 0.031);
    const returning = s * (corner - a) > 0.24;
    for (const [depth, level] of [
      [from, h],
      [to, low + rise],
    ]) {
      p.box(a, level - 0.085, depth, 0.108, 3.245, 0.109, steel);
      p.box(a, level, depth, 0.246, 0.055, 0.276, slate);
    }
    if (returning) {
      p.box(corner, h - 0.045, from, 0.106, 3.243, 0.106, steel);
      p.box(corner, h - 0.045, 0.352, 0.11, 3.243, 0.109, steel);
    }
    for (const y of f.fine ? [0.39, 0.93, 1.47, 2.01, 2.55, 3.121] : [3.121]) {
      const t = y > 3 ? 0.127 : 0.037,
        c = y > 3 ? steel : ash;
      rail(edge, from, h + y, to, low + rise + y, 0, t, t, c);
      if (!returning) continue;
      p.box((a + corner) / 2, h + y - t / 2, from, Math.abs(a - corner), t, t, c);
      p.box(corner, h + y - t / 2, (from + 0.249) / 2, t, t, from - 0.249, c);
    }
  }
}
export function well(p, x, w, depth, cap) {
  for (const s of [-1, 1]) p.box(x + (w * s) / 2, -0.83, depth / 2, 0.245, cap + 0.83, depth + 0.127, concrete);
  p.box(x, -0.83, depth, w + 0.245, cap + 0.83, 0.252, concrete);
  p.apron(
    [
      [x - w / 2, 0],
      [x + w / 2, 0],
      [x + w / 2, depth],
      [x - w / 2, depth],
    ],
    0x686664,
    true,
  );
}

// The dark coping stands just above the flat roof on all four sides.
export function cap(p, l, r, h, end = h) {
  for (const [offset, y, t, d, c] of [
    [0.068, -0.321, 0.392, 0.281, slate],
    [0.092, 0.006, 0.108, 0.357, ink],
  ])
    rail(p, l, h + y, r, end + y, offset, t, d, c);
}

export function lights(p, panes, surface) {
  for (const [x, z, w, d] of panes) {
    const points = [];
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const a = x + (i * w) / 2,
        b = z + (j * d) / 2;
      points.push([a, surface(a, b) + 0.399, b]);
    }
    p.form(points, 0, 0x88a8b0, "plan");
    p.box(x, surface(x, z) - 0.106, z, w + 0.183, 0.347, d + 0.177, ink);
    for (const s of [-1, 1]) {
      const a = x + (s * w) / 2,
        b = z + (s * d) / 2;
      p.box(a, surface(a, z) + 0.171, z, 0.124, 0.263, d + 0.118, steel);
      p.box(x, surface(x, b) + 0.171, b, w + 0.113, 0.263, 0.124, steel);
    }
  }
}
