import { construction, passageLight, shadeShell } from "./tunnel-geometry.mjs";
import { tunnelArt } from "./tunnel-art.mjs";
import { workshop, garden, glassCeiling, vitrines as fronts, courtWindows, windows } from "./workshops.mjs";
import { mural } from "./navigation.mjs";
import { tunnelGrade } from "./grade.mjs";

const neutral = 0xfaf9f2,
  alum = 0xb2b2a9,
  steel = 0x656e6e,
  charcoal = 0x292d2c,
  enamel = 0x8a2824;
const regions = {
  old: { color: 0xfffbf1, trim: 0x655a47, panel: 1, door: 0x755042 },
  north: { color: 0xedf3ee, trim: 0x37535c, panel: 3, door: 0x526773 },
  stata: { color: 0xf3f7f8, trim: 0x374b51, panel: 4, door: 0x426489 },
  east: { color: 0xfef8ef, trim: 0x68675e, panel: 0, door: 0xd6c9ae },
  exhibit: { color: 0xfaf6ed, trim: 0x4b5952, panel: 2, door: 0x9e302d },
};
function region(id) {
  if (id === "32") return regions.stata;
  if (["66", "68", "56"].includes(id)) return regions.exhibit;
  if (["12", "16", "18", "26", "36", "76"].includes(id)) return regions.north;
  if (id.startsWith("E")) return regions.east;
  return regions.old;
}
function handrails(g, len, twin) {
  const { box, tube } = g;
  for (const y of twin ? [0.48, 0.935] : [0.91]) {
    tube(0.01, len - 0.01, y, 0.108, 0.024, twin ? enamel : 0x585650, 9, 1.5);
    for (let t = 0.24; t < len - 0.04; t += 1.39) {
      box(t - 0.042, t + 0.042, y - 0.115, y - 0.045, 0.004, 0.024, twin ? enamel : steel);
      box(t - 0.017, t + 0.017, y - 0.098, y - 0.074, 0.025, 0.122, twin ? enamel : steel);
      box(t - 0.012, t + 0.012, y - 0.079, y - 0.02, 0.097, 0.118, twin ? enamel : steel);
    }
  }
}
function lift(g, m) {
  const { panel, box } = g;
  box(m - 0.911, m + 0.911, 0.012, 2.211, 0.008, 0.092, charcoal);
  for (const i of [-1, 1]) {
    const x = m + i * 0.402;
    panel(x - 0.397, x + 0.397, 0.02, 2.119, 0.094, 0xc0c0b5, 8, 1, 1.35);
    box(x + i * 0.405 - 0.035, x + i * 0.405 + 0.035, 0.02, 2.166, 0.097, 0.154, steel);
  }
  box(m - 0.836, m + 0.836, 2.108, 2.168, 0.095, 0.152, alum);
  box(m - 0.164, m + 0.164, 2.25, 2.35, 0.015, 0.059, charcoal);
  panel(m - 0.046, m + 0.046, 2.275, 2.303, 0.061, 0xffba44, 15, 1.56);
  box(m + 1.02, m + 1.138, 0.911, 1.262, 0.01, 0.047, alum);
  for (const y of [1.01, 1.116]) panel(m + 1.054, m + 1.093, y, y + 0.038, 0.05, charcoal);
}
function door(g, m, r, wide, solid) {
  const { box, panel } = g,
    wood = r === regions.old;
  const count = wide ? 2 : 1,
    w = wide ? 0.79 : 0.499;
  box(m - w - 0.086, m + w + 0.086, 0.01, 2.224, 0.002, 0.035, charcoal);
  for (let i = 0; i < count; i++) {
    const a = m - w + (i * 2 * w) / count + 0.014,
      b = a + (2 * w) / count - 0.028;
    panel(a, b, 0.02, 2.144, 0.04, wood ? neutral : r.door, wood ? 36 : 15, 0.66, 1.15);
    panel(a, b, 0.035, 0.223, 0.044, 0xa9aaa4, 8);
    if (!solid) {
      const x = (a + b) / 2 - 0.052,
        half = wide ? 0.152 : 0.218;
      box(x - half - 0.034, x + half + 0.034, 1.19, 1.894, 0.041, 0.061, charcoal);
      panel(x - half, x + half, 1.222, 1.86, 0.063, 0xbcc8c7, wide ? 13 : 11);
    }
    if (wide) box(a + 0.065, b - 0.065, 0.887, 0.955, 0.044, 0.116, alum);
    else {
      box(b - 0.121, b - 0.04, 0.844, 1.049, 0.044, 0.066, steel);
      box(b - 0.239, b - 0.072, 0.921, 0.96, 0.067, 0.133, 0xd1cdb9);
    }
    for (const y of [0.32, 1.074, 1.89]) panel(a - 0.011, a + 0.011, y, y + 0.1, 0.078, alum);
    box(a + 0.073, a + 0.27, 2.01, 2.09, 0.044, 0.114, steel);
  }
  for (let i = -1; i <= 1; i += 2)
    box(m + w * i - 0.037, m + w * i + 0.037, 0.01, 2.221, 0.035, 0.109, r.trim);
  box(m - w, m + w, 2.149, 2.22, 0.035, 0.109, r.trim);
  const x = m + w + 0.247;
  box(x - 0.122, x + 0.122, 1.433, 1.577, 0.005, 0.024, charcoal);
  for (const y of [1.477, 1.51, 1.541])
    panel(x - 0.08, x + (y === 1.51 ? 0.04 : 0.077), y, y + 0.009, 0.025, neutral);
  panel(x - 0.065, x + 0.059, 1.036, 1.173, 0.026, alum);
}
function railCase(g, m, span, exhibit, tile) {
  const { panel, box } = g,
    w = Math.min(0.409 * span, exhibit ? 2.15 : 1.42);
  const y = exhibit ? 0.86 : 1.018,
    top = exhibit ? 2.23 : 2.026;
  box(m - w, m + w, y, top, 0.003, 0.066, exhibit ? 0xe5dcca : charcoal);
  const n = exhibit ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const x = m - w + 0.04 + (i * (w * 2 - 0.08)) / n;
    const piece = exhibit ? 58 + ((tile + i) % 6) : tile;
    panel(x, x + (w * 2 - 0.08) / n - 0.012, y + 0.045, top - 0.042, 0.069, neutral, piece, 0.86, 1.22);
    if (exhibit) {
      box(x - 0.025, x - 0.012, y + 0.02, top - 0.018, 0.071, 0.09, steel);
      for (const y0 of [y + 0.06, top - 0.1]) box(x + 0.021, x + 0.053, y0, y0 + 0.03, 0.071, 0.087, alum);
    }
  }
  box(m - w, m + w, y - 0.035, y, 0.005, 0.124, steel);
  if (exhibit) {
    box(m - w, m + w, top, top + 0.052, 0.003, 0.145, alum);
    panel(m - w + 0.04, m + w - 0.04, top - 0.024, top, 0.122, 0xffffe8, 15, 1.56);
  }
}
function riser(g, m, ordinal) {
  const { box, stem, panel } = g;
  for (let j = 0; j < 2; j++)
    stem(m + j * 0.09, 0.071, 0.06, 2.978, j ? 0.025 : 0.04, ordinal % 2 ? 0xaaa898 : 0x8e9287, 6);
  for (const y of [0.35, 2.18]) box(m - 0.053, m + 0.135, y, y + 0.028, 0.025, 0.131, steel);
  box(m - 0.16, m + 0.21, 1.25, 1.69, 0.019, 0.152, 0xabafa7);
  panel(m - 0.083, m + 0.123, 1.515, 1.581, 0.154, 0x41443f);
  panel(m - 0.052, m + 0.048, 1.542, 1.556, 0.157, 0xfbe7ba);
}
function artWall(g, light, len, painted, start, count) {
  const { panel, box, world } = g;
  const pitch = len / count;
  for (let i = 0; i < count; i++) {
    const a = i * pitch,
      b = a + pitch,
      m = (a + b) * 0.5;
    panel(a - 0.001, b + 0.001, -0.1, 3.106, 0, 0xfff9ed, painted ? 16 + start + i : 5, 1.18, 1.06);
    if (!painted) {
      box(m - 0.224, m + 0.224, 1.726, 2.313, 0.006, 0.062, steel);
      box(m - 0.172, m + 0.172, 1.766, 2.277, 0.064, 0.15, 0xffffe6, 15, 2.1);
      for (const y of [1.76, 2.268]) box(m - 0.192, m + 0.192, y, y + 0.018, 0.062, 0.167, alum);
      light(...world(m, 1.23), 2.97, true, 0.86);
    }
  }
  box(0, len, 0, 0.182, 0, 0.038, neutral, 6);
  box(0, len, 0.182, 0.212, 0, 0.041, 0xc8aa82);
  handrails(g, len, true);
}

// The 2009 photography notes contrast a run of mesh panels with
// plain plaster on the east arm in 13. Divide its long face into bays.
function eastWing(g, len, screen) {
  const { box, panel, stem, tube } = g;
  const n = Math.ceil(len / 1.83);
  for (let i = 0; i < n; i++) {
    const l = (len * i) / n,
      h = (len * (i + 1)) / n;
    panel(l - 0.002, h + 0.002, -0.02, 3.1, 0, neutral, 0, 0.91, 1.06);
    if (!screen) continue;
    const m = (l + h) / 2;
    panel(l, h, 0.12, 2.48, 0.017, 0xc4c8c0, 13, 0.56, 1.09);
    box(l, h, 0.102, 0.186, 0.01, 0.082, steel);
    box(l, h, 2.435, 2.503, 0.01, 0.082, steel);
    stem(l, 0.064, 0.08, 2.53, 0.044, alum);
    if (i % 3 === 2) {
      box(l + 0.06, h - 0.06, 1.86, 2.2, 0.02, 0.07, steel);
      panel(m - 0.706, m + 0.706, 1.898, 2.16, 0.079, neutral, 48, 1.22);
    }
  }
  tube(0, len, 2.539, 0.069, 0.033, alum);
  box(0, len, 0, 0.114, 0.002, 0.059, steel);
}
// A cut-off at a bend is conspicuous from below. A quarter-turn and collar
// continue a small conduit up into the soffit at the end of long runs.
function returnBend(g, u, side, v, y, r, color) {
  const ring = (i, j) => {
    const a = (i * Math.PI) / 10,
      b = (j * Math.PI) / 4;
    const radius = 0.19 + r * Math.cos(b);
    return [u + side * Math.sin(a) * radius, y + 0.19 - Math.cos(a) * radius, v + r * Math.sin(b)];
  };
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 8; j++)
      g.face(
        ring(i, j),
        ring(i + 1, j),
        ring(i + 1, j + 1),
        ring(i, j + 1),
        color,
        15,
        0.68 + 0.26 * Math.sin(j * 0.78),
      );
  g.stem(u + 0.19 * side, v, y + 0.19, 3.08, r, color);
  g.stem(u + 0.19 * side, v, 2.982, 3.037, r + 0.022, steel);
}
function paint(g, light, plan, network) {
  const used = new Set();
  const { frame, box, panel, world, tube } = g;
  for (const [x, z, u, v] of plan.levels.lower.walls) {
    const len = frame([x, z], [u, v]);
    const mid = [(x + u) / 2, (z + v) / 2, "lower"];
    const { a, b, building } = network.nearest(mid);
    const r = region(building),
      old = r === regions.old,
      exhibit = r === regions.exhibit,
      stata = r === regions.stata;
    if (Math.abs(mid[1] + 60.27) < 1.57 && Math.min(x, u) > 112 && Math.max(x, u) < 138 && len > 20) {
      eastWing(g, len, u > x);
      continue;
    }
    if (mural.has(a) && mural.has(b) && len > 10) {
      const straight = len > 30;
      artWall(g, light, len, u > x, straight ? 5 : 0, straight ? 15 : 5);
      continue;
    }
    const ranges = [[0, len]];
    // Interrupt the wall skin at the actual display volumes. Their glazed
    // faces line up with the same collision boundary as the adjacent wall.
    const vitrines = fronts(mid[1]);
    if (Math.abs(mid[1]) < 1.6 && Math.min(x, u) < vitrines[0] && Math.max(x, u) > vitrines[1]) {
      const [l, h] = vitrines.map((t) => Math.abs(t - x)).sort((a, b) => a - b);
      ranges.splice(0, 1, [0, l + 0.015], [h - 0.015, len]);
    } else if (Math.abs(x - 93.98) < 0.05 && z > courtWindows[1] && v < courtWindows[0]) {
      ranges.splice(0, 1, [0, z - courtWindows[1] + 0.015], [z - courtWindows[0] - 0.015, len]);
    }
    for (const [first, end] of ranges) {
      const n = Math.max(1, Math.round((end - first) / (exhibit ? 3.58 : 4.04))),
        span = (end - first) / n;
      for (let j = 0; j < n; j++) {
        const lo = first + j * span,
          hi = lo + span,
          m = (lo + hi) * 0.5;
        const [px, pz] = world(m);
        const k = Math.abs(Math.floor(px * 81.7 + pz * 111)) % 31;
        panel(
          lo - 0.005,
          hi + 0.005,
          -0.107,
          3.143,
          0,
          r.color,
          stata && j % 3 === 0 ? 0 : r.panel,
          1.03,
          0.96,
        );
        if (span < 1.52) continue;
        const node = network.nearest([px, pz, "lower"]);
        const change = network.near.get(node.id).some((e) => e.link);
        const d = Math.hypot(px - plan.nodes[node.id][0], pz - plan.nodes[node.id][1]);
        const wide = span > 2.26;
        if (change && d < 3.96 && span > 2.94 && (u > x + 0.01 || v > z + 0.01) && !used.has(node.id)) {
          used.add(node.id);
          lift(g, m);
        } else if (exhibit && k % 6 !== 0 && span > 2.41) {
          railCase(g, m, span, true, (k + 2 * j) % 6);
        } else if (k % 4 === 0 || k % 7 === 0 || !wide || (n === 1 && len < 3.7)) {
          door(g, m, r, wide && (k % 5 < 2 || span < 3.2), k % 5 === 0);
        } else if (k % 5 === 1 || (stata && k % 3 === 0)) {
          railCase(g, m, span, false, k % 4 === 1 ? 14 : stata ? 58 + (k % 6) : k % 2 ? 41 : 40);
        } else if (k % 3 === 1 && wide) {
          const h = old ? 1.6 : 1.95;
          box(m - 0.585, m + 0.585, 0.224, h, 0.002, 0.039, r.trim);
          panel(m - 0.533, m + 0.533, 0.29, h - 0.06, 0.04, old ? 0xa3a096 : alum, 38);
          box(m - 0.016, m + 0.016, 0.254, h, 0.035, 0.055, steel);
        } else if (k % 3 === 2) riser(g, m, k);
        else if (stata || r === regions.north) {
          box(m - 0.884, m + 0.884, 0.83, 2.195, 0.008, 0.058, charcoal);
          panel(m - 0.842, m + 0.842, 0.871, 2.151, 0.06, alum, 10, 1.3, 1.7);
          box(m - 0.02, m + 0.02, 0.84, 2.195, 0.061, 0.104, steel);
        }
        if (j !== 0 && span > 2.47 && (stata || old || exhibit || k % 4 === 0)) {
          const color = stata ? [0x345779, 0xad482b, 0xc7a74c][j % 3] : exhibit ? 0x953c32 : 0xc9c4b6;
          box(lo - 0.121, lo + 0.121, 0, 2.68, 0.004, 0.155, color);
          box(lo - 0.185, lo + 0.185, 2.361, 2.55, 0.004, 0.212, color);
          box(lo - 0.135, lo + 0.135, 0.01, 0.155, 0.012, 0.171, r.trim);
        }
      }
      box(first, end, -0.008, 0.136, 0.003, 0.046, r.trim);
      if (end - first > 2) {
        const d = stata ? 0.178 : 0.064;
        panel(first, end, 2.29, 2.29 + d, 0.006, stata ? 0xbdb49d : exhibit ? 0x963735 : r.trim);
        if (old || exhibit) tube(first, end, 2.408, 0.052, 0.026, old ? 0xa09a84 : 0xf7f3d6, 6);
        if (r === regions.east && x > 480 && mid[1] > -32) handrails(g, end - first, false);
      }
    }
  }
  workshop(g, true);
  workshop(g, false);
  garden(g, light);
}

// A paired portal at a building boundary. Open leaves sit against the
// walls, clear of the walkable centre. The trim colors distinguish wings.
function portal(g, u, style) {
  const { box, panel, face } = g;
  const col =
    style === regions.old
      ? 0x72422e
      : style === regions.exhibit
        ? 0xb9312d
        : style === regions.stata
          ? 0x486c8b
          : 0x747d77;
  const wood = style === regions.old;
  for (const side of [-1, 1]) {
    const v = side * 1.408;
    box(u - 0.154, u + 0.154, 0, 2.39, v - 0.068, v + 0.068, charcoal);
    const leaf = v - side * 0.17;
    box(u + 0.075, u + 1.27, 0.021, 2.229, leaf - 0.038, leaf + 0.038, wood ? neutral : col, wood ? 36 : 15);
    const d = leaf - side * 0.041;
    panel(u + 0.169, u + 1.188, 1.15, 2.08, d, 0x372f2b);
    panel(u + 0.222, u + 1.136, 1.21, 2.025, d - side * 0.006, 0x9caaa6, 13);
    box(u + 0.16, u + 1.19, 0.865, 0.941, d, d - side * 0.072, alum);
    panel(u + 0.121, u + 1.25, 0.037, 0.218, d - side * 0.016, alum, 8);
  }
  box(u - 0.145, u + 0.145, 2.24, 2.38, -1.475, 1.475, col);
  if (wood) {
    for (const side of [-1, 1]) {
      const p = u + 0.15 * side,
        w = 0.55 * side;
      face([p, 2.24, w], [p, 2.24, -w], [p, 2.38, -w], [p, 2.38, w], neutral, 52, 1.26);
    }
  }
  face(
    [u - 0.068, 0.008, -1.468],
    [u + 0.068, 0.008, -1.468],
    [u + 0.068, 0.008, 1.468],
    [u - 0.068, 0.008, 1.468],
    alum,
  );
}
const oldPipes = [
  [-1.14, 0.144, 0xbdb6a3],
  [-0.865, 0.099, 0xa59e8d],
  [-0.63, 0.047, 0x973b2f],
  [0.62, 0.065, 0x565b59],
  [0.786, 0.067, 0xbeb8a3],
  [1.078, 0.165, 0xddd6c6],
];
const modernPipes = [
  [-1.109, 0.129, 0xe0dace],
  [-0.86, 0.078, 0xb3b3ad],
  [-0.69, 0.051, 0xa34228],
  [0.652, 0.056, 0x959b92],
  [0.844, 0.091, 0x747c77],
  [1.101, 0.121, 0xd5d4ca],
];
const portalRuns = new Set([
  "t7/t3",
  "t3/t10w",
  "t4/t8w",
  "t8b/t8c",
  "t26s/t26",
  "t26/t32sw",
  "t32sw/t32s",
  "t32s/t32se",
  "t32e/t32",
  "t16/t16e",
  "t16e/t56",
  "t66/t66e",
  "t68s/t66e",
  "t18x/t18e",
  "t19a/tE19",
  "t10nw/t10a",
]);
function serviceRun(g, light, style, start, end, art, portalAt) {
  const { face, box, world, tube, stem } = g;
  const old = style === regions.old,
    east = style === regions.east,
    stata = style === regions.stata;
  const count = Math.max(1, Math.round((end - start) / (old ? 4.2 : 4.86)));
  const span = (end - start) / count;
  const pipes = old || art ? oldPipes : modernPipes;
  const height = art ? 2.62 : 2.744;
  for (const [v, r, col] of pipes) {
    if (end - start > 11 && r < 0.08 && !art) {
      tube(start + 0.24, end - 0.24, height, v, r, col, 7);
      for (const sign of [-1, 1])
        returnBend(g, sign === 1 ? end - 0.24 : start + 0.24, sign, v, height, r, col);
    } else tube(start, end, height, v, r, col, r > 0.075 ? 8 : 5);
    if (span > 2.9 && r > 0.12) {
      for (let i = 0; i < count; i++) {
        const t = start + (i + 0.22) * span;
        tube(t - 0.039, t + 0.039, height, v, r + 0.007, i % 4 === 2 ? 0xc59d52 : 0x77766d, 8);
      }
    }
  }
  if (art || stata || old || east) {
    // Flat-bottomed sheet metal with folded joints.
    box(start, end, height - 0.039, 2.99, -0.422, 0.422, art ? 0x9b9178 : 0xa7a69f);
    for (let i = 0; i < count * 2; i++) {
      const u = start + i * span * 0.5;
      box(u - 0.019, u + 0.018, height - 0.062, 2.998, -0.44, 0.44, 0x6a706c);
    }
  } else {
    for (let j = -3; j <= 3; j++) tube(start, end, 2.785, j * 0.133, 0.047, j % 2 ? 0x959c98 : 0xbcb5a6, 5);
  }
  for (let i = 0; i < count; i++) {
    const u = start + (i + 0.5) * span,
      d = start + (i + 0.83) * span;
    box(d - 0.063, d + 0.063, height - 0.218, height - 0.165, -1.46, 1.46, steel);
    if (i % 3 === 1 || art) {
      for (const v of [-1.14, 1.11]) {
        const y = height - 0.17;
        box(d - 0.037, d + 0.037, y, y + 0.27, v - 0.187, v - 0.163, steel);
        box(d - 0.037, d + 0.037, y, y + 0.27, v + 0.17, v + 0.19, steel);
      }
    }
    for (const v of [-1.288, 1.291]) stem(d, v, height - 0.197, 3.05, 0.017, alum, 5);
    if (art) continue;
    light(...world(u), Math.max(2.65, span * 0.785), old || east, 1.04);
    const across = old || style === regions.north || east;
    const a = across ? 0.166 : 0.882,
      b = across ? 0.89 : 0.172,
      y = stata ? 2.518 : 2.476;
    box(u - a, u + a, y, 2.595, -b, b, 0x797b75);
    box(u - a + 0.02, u + a - 0.02, y - 0.042, y - 0.009, -b + 0.018, b - 0.018, 0xfffff1, 15, 2.68);
    face(
      [u - a, y - 0.046, -b],
      [u + a, y - 0.046, -b],
      [u + a, y - 0.046, b],
      [u - a, y - 0.046, b],
      old ? 0xfff6d9 : 0xe8fbff,
      15,
      1.88,
    );
    for (const v of [-1, 1]) {
      const px = u + v * a * 0.68;
      stem(px, b * 0.58 * v, y + 0.06, height, 0.012, steel, 5);
    }
    if (portalAt && i === (portalAt === "entry" ? 1 : Math.floor(count * 0.46)) && span > 3.45)
      portal(g, u, style);
  }
}
function ceiling(g, light, signs, uv, plan, network) {
  const { nodes } = plan;
  for (const [a, b] of network.pairs.lower) {
    const p = nodes[a],
      q = nodes[b],
      len = g.frame(p, q);
    const style = region(p[3] || q[3]),
      art = mural.has(a) && mural.has(b);
    const glass = a === "t10e" && b === "t4";
    if (glass) {
      serviceRun(g, light, style, 0, 137 - p[0], false, false);
      serviceRun(g, light, style, 154 - p[0], len, false, false);
      glassCeiling(g, light);
    } else
      serviceRun(
        g,
        light,
        style,
        0,
        len,
        art,
        a === "t7" && b === "t3" ? "entry" : portalRuns.has(a + "/" + b) || portalRuns.has(b + "/" + a),
      );
    if (art || len < 10) continue;
    for (const side of [1, -1]) {
      const id = side === 1 ? a : b,
        key = nodes[id][3];
      if (!uv.has(key) || plan.stops[key]?.lower !== id) continue;
      const u = side === 1 ? 3.15 : len - 3.15,
        top = 2.462;
      g.frame(p, q);
      signs.frame(p, q);
      g.box(u - 0.034, u + 0.034, top - 0.317, top, -0.488, 0.488, charcoal);
      for (const v of [-0.43, 0.43]) g.stem(u, v, top, 2.72, 0.011, steel);
      for (const sign of [1, -1]) {
        const t = u + 0.039 * sign,
          w = 0.478 * sign;
        signs.face(
          [t, top - 0.31, w],
          [t, top - 0.31, -w],
          [t, top - 0.008, -w],
          [t, top - 0.008, w],
          neutral,
          uv.get(key),
        );
      }
    }
  }
}

export function underground(plan, network, signs, letters) {
  const material = tunnelArt();
  const g = construction(plan, material),
    { light, bake, origin } = passageLight(plan);
  paint(g, light, plan, network);
  ceiling(g, light, letters, signs.uv, plan, network);
  const map = bake();
  shadeShell(material, map, origin);
  const group = g.finish(),
    grade = tunnelGrade(plan.ramp);
  group.add(windows());
  function visibility(x, z) {
    for (const mesh of group.children) {
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      const { center, radius } = mesh.geometry.boundingSphere;
      mesh.visible = Math.hypot(x - center.x, z - center.z) < radius + 84;
    }
  }
  return { group, grade, map, origin, visibility };
}
