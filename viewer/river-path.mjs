// Shelters, benches, granite setts and the green railing along the Charles
// River Basin path. City outlines place the shelters and the railing. The
// author's photographs give their form, and the City's 2026 aerial gives the
// benches and pads. Heights and small parts are estimates. See
// walk/river-basin.md.
import * as T from "three";
import data from "../walk/river-basin.json" with { type: "json" };
import { offset, pathAt } from "./river-level.mjs";

const green = 0x1f6b57,
  rim = 0x2a7a64,
  slat = 0x1d4a37,
  iron = 0x18382c,
  concrete = 0xb9b3a4,
  post = 0xaaa392,
  granite = 0xa9acae,
  shingle = [0x83878a, 0x777c80, 0x8d9092, 0x7d8184],
  timber = 0x5c5145;
const shelterIds = new Map([[6, "999-3"], [9, "999-6"], [12, "999-9"],
  [39, "999-34"], [46, "999-41"], [55, "999-50"]]);
const outlines = new Map(data.shelters.map(([row, height, ...line]) => [row, { height, line }]));
const sameLine = (a, b) => !!a && a.length === b?.length && a.every((value, i) => b[i] === value);
export function isShelter(b) {
  const source = outlines.get(b?.[4]);
  return !!source && b[0] === shelterIds.get(b[4]) && b[2] === "OUTBLDG" && b[1] === source.height &&
    b[3]?.length === 1 && b[3][0]?.length === 1 && sameLine(source.line, b[3][0][0]);
}

export function sheltersAt(x, y, byRow, keep) {
  const selected = new Map();
  if (Math.abs(offset(x, y)) > 700) return selected;
  for (const record of data.shelters) {
    const b = byRow.get(record[0]);
    if (Math.abs(record[2] / 10 - x) < 740 && isShelter(b) && keep(b)) selected.set(record[0], record);
  }
  return selected;
}

// Replacing the wall requires a match to all four surveyed runs, including
// their unadjusted coordinates. A changed survey keeps the ordinary fences.
const sourceLines = new Map([
  ["RETWALL 7602", [
    41291, -81669, 45956, -79538, 46503, -79292, 49807, -77784, 50921, -77269, 52751, -76431,
  ]],
  ["RETWALL 7603", [
    36042, -83758, 36407, -83895, 41135, -81741,
  ]],
  ["FENCE 12850", [
    41124, -81743, 39647, -82416, 39202, -82624, 37877, -83228, 37129, -83563, 36789, -83724,
    36409, -83899, 36035, -83752, 35346, -83913, 35248, -83939, 35155, -83970, 34973, -84051,
    34799, -84145, 34628, -84250,
  ]],
  ["FENCE 18425", [
    41295, -81664, 41745, -81461, 42840, -80958, 45288, -79847, 47295, -78928, 47556, -78804,
    48066, -78576, 50027, -77681, 51649, -76933, 52465, -76560, 52765, -76430, 57611, -89538,
    57733, -89880,
  ]],
]);
export const railingRun = (id, kind, path) => sameLine(sourceLines.get(kind + " " + id), path);
const checked = new WeakMap();
export function matchingRailings(perimeters) {
  if (!perimeters?.walls || !perimeters.fences) return false;
  if (!checked.has(perimeters)) {
    const seen = new Set();
    let matched = true;
    for (const runs of [perimeters.walls, perimeters.fences])
      for (const [id, kind, , path] of runs) {
        const key = kind + " " + id;
        if (!sourceLines.has(key)) continue;
        if (seen.has(key) || !railingRun(id, kind, path)) matched = false;
        seen.add(key);
      }
    checked.set(perimeters, matched && data.replaced.every(key => seen.has(key)));
  }
  return checked.get(perimeters);
}

// The splitter returns undefined to keep a run, [] to omit it or a list
// of retained pieces. Past the joint the City's railing continues.
export function railingRest(id, kind, path) {
  if (!railingRun(id, kind, path)) return;
  if (!data.cut.runs.includes(kind + " " + id)) return [];
  let i = 0;
  while (i < path.length && path[i] <= data.cut.from[0]) i += 2;
  return path.length - i >= 2 ? [[...data.cut.from, ...path.slice(i)]] : [];
}

function batch() {
  const p = [],
    c = [],
    ix = [],
    tone = new T.Color();
  function quad(points, color) {
    const n = p.length / 3;
    tone.set(color);
    for (const [x, y, h] of points) {
      p.push(x, h, -y);
      c.push(tone.r, tone.g, tone.b);
    }
    for (let i = 2; i < points.length; i++) ix.push(n, n + i - 1, n + i);
  }
  // A square bar between two points, w wide on the ground and t high.
  function bar([x, y, h], [X, Y, H], w, t, color) {
    const l = Math.hypot(X - x, Y - y) || 1,
      u = (-(Y - y) / l) * (w / 2),
      v = ((X - x) / l) * (w / 2);
    const a = (s, k) => [x + s * u, y + s * v, h + k * t],
      b = (s, k) => [X + s * u, Y + s * v, H + k * t];
    quad([a(-1, 1), b(-1, 1), b(1, 1), a(1, 1)], color);
    quad([a(-1, 0), a(1, 0), b(1, 0), b(-1, 0)], color);
    for (const s of [-1, 1]) quad([a(s, 0), b(s, 0), b(s, 1), a(s, 1)], color);
    for (const e of [a, b]) quad([e(-1, 0), e(1, 0), e(1, 1), e(-1, 1)], color);
  }
  // A tapered post, turned by the unit direction (u, v).
  function shaft([x, y, h], [u, v], r, R, height, color) {
    const at = (a, b, s, k) => [x + (a * u - b * v) * s, y + (a * v + b * u) * s, h + k];
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    q.forEach(([a, b], i) => {
      const [A, B] = q[(i + 1) % 4];
      quad([at(a, b, r, 0), at(A, B, r, 0), at(A, B, R, height), at(a, b, R, height)], color);
    });
    quad(q.map(([a, b]) => at(a, b, R, height)), color);
  }
  function mesh(name) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    const flat = g.toNonIndexed();
    g.dispose();
    flat.computeVertexNormals();
    const m = new T.Mesh(flat, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  return { quad, bar, shaft, mesh, get size() { return ix.length; } };
}

// The direction along the path at x, west to east, with the river to its right.
export function heading(x) {
  const [a] = pathAt(x - 10),
    [b] = pathAt(x + 10),
    l = Math.hypot(20, b - a);
  return [20 / l, (b - a) / l];
}

// A bench on iron legs. It faces (v, -u), away from its back.
function bench(b, x, y, [u, v], h) {
  const at = (s, out, up) => [x + s * u + out * v, y + s * v - out * u, h + up];
  const board = (out, up, w, t) => b.bar(at(-3.1, out, up), at(3.1, out, up), w, t, slat);
  for (let i = 0; i < 4; i++) board(-0.55 + i * 0.4, 1.42, 0.34, 0.12);
  for (let i = 0; i < 3; i++) board(-0.85 - i * 0.1, 1.72 + i * 0.44, 0.12, 0.36);
  for (const s of [-2.3, 2.3]) {
    b.bar(at(s, -0.8, 0), at(s, -0.55, 1.4), 0.34, 0.2, iron);
    b.bar(at(s, 0.85, 0), at(s, 0.55, 1.4), 0.34, 0.2, iron);
    b.bar(at(s, -0.75, 1.24), at(s, 0.75, 1.24), 0.3, 0.2, iron);
    b.shaft(at(s, -0.95, 1.4), [u, v], 0.1, 0.08, 1.6, iron);
  }
}

// Center, long direction and half sizes of a surveyed shelter outline.
export function shelterFrame([row, height, ...q]) {
  const c = [0, 2, 4, 6].map((i) => [q[i] / 10, q[i + 1] / 10]),
    x = c.reduce((n, a) => n + a[0], 0) / 4,
    y = c.reduce((n, a) => n + a[1], 0) / 4;
  let [ax, ay] = [c[0][0] - c[1][0], c[0][1] - c[1][1]],
    [bx, by] = [c[1][0] - c[2][0], c[1][1] - c[2][1]];
  if (Math.hypot(bx, by) > Math.hypot(ax, ay)) [ax, ay, bx, by] = [bx, by, ax, ay];
  const l = Math.hypot(ax, ay),
    s = Math.sign(ax);
  return { row, height, x, y, dir: [(s * ax) / l, (s * ay) / l], long: l / 2, half: Math.hypot(bx, by) / 2 };
}

function shelter(b, record, ground) {
  const { x, y, dir, long, half, height } = shelterFrame(record),
    [u, v] = dir;
  const h = ground(x, y) + 0.62;
  // out runs toward the river.
  const at = (s, out, up) => [x + s * u + out * v, y + s * v - out * u, h + up];
  const pad = (s, S, o, O, up, color) =>
    b.quad([at(s, o, up), at(S, o, up), at(S, O, up), at(s, O, up)], color);
  pad(-long - 1, long + 1, -half - 1.2, half + 2.6, 0, concrete);
  for (const s of [-1, 1]) {
    b.bar(at(s * (long + 1), -half - 1.2, -0.35), at(s * (long + 1), half + 2.6, -0.35), 0.9, 0.43, granite);
    b.bar(at(s * (long + 1), half + 2.6, -0.35), at(s * (long + 7), half + 3.2, -0.35), 0.9, 0.4, granite);
  }
  b.bar(at(-long - 1, -half - 1.2, -0.35), at(long + 1, -half - 1.2, -0.35), 0.9, 0.43, granite);
  // The measured height is the ridge. A hipped roof falls to low eaves.
  const top = Math.max(9.6, height),
    eave = top - 2.35,
    end = long - half * 1.25;
  const ridge = [at(-end, 0, top), at(end, 0, top)];
  const corner = (s, o, up = eave) => at(s * long, o * half, up);
  const mix = (a, c, k) => a.map((n, i) => n + (c[i] - n) * k);
  const face = (a, c, d, e, key) => {
    // Courses of shingles from the eave a-c to the ridge e-d, over a solid deck.
    b.quad([a, c, d, e], shingle[1]);
    for (let i = 0; i < 7; i++) {
      const k = i / 7,
        K = (i + 1) / 7;
      const lift = (q) => [q[0], q[1], q[2] + 0.07];
      b.quad([lift(mix(a, e, k)), lift(mix(c, d, k)), mix(c, d, K), mix(a, e, K)], shingle[(i * 3 + key) % 4]);
    }
  };
  face(corner(-1, 1), corner(1, 1), ridge[1], ridge[0], 0);
  face(corner(1, -1), corner(-1, -1), ridge[0], ridge[1], 1);
  face(corner(1, 1), corner(1, -1), ridge[1], ridge[1], 2);
  face(corner(-1, -1), corner(-1, 1), ridge[0], ridge[0], 3);
  // Rafters, fascia and the beam over three concrete posts in one row.
  b.quad([corner(-1, -1, eave - 0.05), corner(1, -1, eave - 0.05), corner(1, 1, eave - 0.05), corner(-1, 1, eave - 0.05)], timber);
  for (const [a, c] of [[corner(-1, 1), corner(1, 1)], [corner(1, 1), corner(1, -1)], [corner(1, -1), corner(-1, -1)], [corner(-1, -1), corner(-1, 1)]])
    b.bar([a[0], a[1], a[2] - 0.32], [c[0], c[1], c[2] - 0.32], 0.16, 0.36, timber);
  b.bar(at(-end - 1.6, 0, eave - 0.6), at(end + 1.6, 0, eave - 0.6), 0.6, 0.6, timber);
  for (const s of [-1, 0, 1]) {
    const e = s * (long - 3.4);
    b.shaft(at(e, 0, 0), dir, 0.68, 0.5, eave - 0.5, post);
    b.bar(at(e, -half * 0.86, eave - 0.36), at(e, half * 0.86, eave - 0.36), 0.36, 0.34, timber);
    for (const o of [-1, 1]) b.bar(at(e, 0, eave - 1.9), at(e, o * half * 0.68, eave - 0.35), 0.24, 0.24, timber);
  }
  for (const s of [-1, 1]) {
    const e = (s * (long - 3.4)) / 2,
      [a, c] = at(e, 0.1, 0);
    bench(b, a, c, dir, h);
  }
}

// Posts every 9 ft, a rail over a row of rings, and close balusters.
function railing(b, rings, line, x, ground, fine) {
  const gap = 9;
  let last = null;
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [ax, ay, bx, by] = line.slice(i, i + 4).map((n) => n / 10),
      l = Math.hypot(bx - ax, by - ay),
      n = Math.max(1, Math.round(l / gap));
    for (let k = 0; k <= n; k++) {
      const q = [ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n];
      if (Math.abs(q[0] - x) > 640) {
        last = null;
        continue;
      }
      const p = [...q, ground(...q) + 0.55],
        dir = [(bx - ax) / l, (by - ay) / l];
      if (k || !last) {
        b.shaft([p[0], p[1], p[2]], dir, 0.32, 0.28, 0.35, green);
        b.shaft(p, dir, 0.17, 0.17, 3.95, green);
        b.shaft([p[0], p[1], p[2] + 3.9], dir, 0.23, 0.23, 0.16, rim);
      }
      if (last && k) {
        const up = (t) => [[last[0], last[1], last[2] + t], [p[0], p[1], p[2] + t]];
        // The concrete edge under the railing.
        b.bar([last[0], last[1], last[2] - 0.6], [p[0], p[1], p[2] - 0.6], 2.3, 0.62, concrete);
        b.bar(...up(3.6), 0.27, 0.2, green);
        b.bar(...up(3.08), 0.12, 0.1, green);
        b.bar(...up(0.42), 0.17, 0.14, green);
        const w = Math.hypot(p[0] - last[0], p[1] - last[1]);
        if (fine && Math.abs(q[0] - x) < 330) {
          const m = Math.round(w / 0.46);
          for (let j = 1; j < m; j++) {
            const t = j / m,
              s = last.map((c, e) => c + (p[e] - c) * t);
            b.bar([s[0], s[1], s[2] + 0.5], [s[0] + 0.05 * dir[0], s[1] + 0.05 * dir[1], s[2] + 0.5], 0.06, 2.62, green);
            rings.push([s[0], s[1], s[2] + 3.39, dir]);
          }
        } else {
          const m = Math.round(w / 1.5);
          for (let j = 1; j < m; j++) {
            const s = last.map((c, e) => c + (p[e] - c) * (j / m));
            b.bar([s[0], s[1], s[2] + 0.5], [s[0] + 0.05 * dir[0], s[1] + 0.05 * dir[1], s[2] + 0.5], 0.08, 2.62, green);
          }
        }
      }
      last = p;
    }
  }
}

function setts(b, [ax, ay, bx, by], ground) {
  const l = Math.hypot(bx - ax, by - ay) / 10,
    u = (bx - ax) / l / 10,
    v = (by - ay) / l / 10,
    size = 0.82;
  for (let i = 0; i * size < l; i++)
    for (let j = 0; j < 4; j++) {
      const x = ax / 10 + i * size * u + (j - 1.5) * size * v,
        y = ay / 10 + i * size * v - (j - 1.5) * size * u,
        h = ground(x, y) + 0.56,
        k = 0.37;
      b.quad([[-k, -k], [k, -k], [k, k], [-k, k]].map(([s, o]) => [x + s * u + o * v, y + s * v - o * u, h]), [0xa5a9ae, 0x999da3, 0xb1b4b7, 0x9fa2a6][(i * 7 + j * 3) % 4]);
    }
}

export function riverPath(group, x, y, terrain, mobile = false, shelters = new Map(), railingVisible = true) {
  if (!terrain.enabled || !terrain.basin || Math.abs(offset(x, y)) > 700) return;
  const ground = (a, b) => terrain.elevationAt(a, b),
    b = batch(),
    rings = [];
  const close = (a, r = 640) => Math.abs(a / 10 - x) < r;
  for (const record of shelters.values()) shelter(b, record, ground);
  for (const ring of data.pads) {
    if (!close(ring[0])) continue;
    const pts = [];
    for (let i = 0; i < ring.length; i += 2) pts.push([ring[i] / 10, ring[i + 1] / 10]);
    const flat = Math.max(...pts.map((q) => ground(...q))) + 0.6;
    b.quad(pts.map((q) => [...q, flat]), concrete);
    pts.forEach((q, i) => {
      const r = pts[(i + 1) % pts.length];
      b.quad([[...q, flat], [...r, flat], [...r, flat - 1], [...q, flat - 1]], granite);
    });
  }
  for (const [a, c, turn] of data.benches) {
    if (!close(a)) continue;
    const [u, v] = heading(a / 10),
      t = (turn * Math.PI) / 180,
      dir = [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)];
    bench(b, a / 10, c / 10, dir, ground(a / 10, c / 10) + 0.62);
  }
  for (const s of data.setts) if (close(s[0], 700)) setts(b, s, ground);
  if (railingVisible) for (const line of data.rails) railing(b, rings, line, x, ground, !mobile);
  if (b.size) group.add(b.mesh("River path shelters, benches and railing"));
  if (rings.length) {
    const m = new T.InstancedMesh(
      new T.RingGeometry(0.135, 0.2, 9),
      new T.MeshLambertMaterial({ color: green, side: T.DoubleSide }),
      rings.length,
    );
    const matrix = new T.Matrix4();
    rings.forEach(([a, c, h, [u, v]], i) => m.setMatrixAt(i, matrix.makeRotationY(Math.atan2(v, u)).setPosition(a, h, -c)));
    m.name = "Rings in the river railing";
    m.computeBoundingSphere();
    group.add(m);
  }
}
