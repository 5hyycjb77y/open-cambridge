// Level ground between Memorial Drive and the Charles River Basin.
//
// The walk bends its ground on a 25 ft lattice. Every lattice cell that touches
// the river takes the water's level, so the path 30 ft from the shore rose and
// fell up to 4 ft every few steps, and pulled the near lanes with it. Here the
// land keeps the measured bare earth instead, averaged along the river path.
// The water keeps its own level. See walk/river-basin.md.
import * as T from "three";
import data from "../walk/river-basin.json" with { type: "json" };

// The path runs west to east here without doubling back, so x is a station.
export const WEST = 1330,
  EAST = 5120;
const FADE = 150, // ft over which each end returns to the ordinary surface
  INLAND = 110, // ft north of the path where the average starts to give way
  EDGE = 200, // ft north of the path where the measured ground is used as is
  REACH = 200, // ft averaged each way along the path
  STEP = 10;
const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (n) => ((n = clamp(n)), n * n * (3 - 2 * n));

// The river path's center line from memorial-paths.json, resampled every STEP ft
// so that small pages need not carry the full file. A test compares the two.
const first = data.path.from,
  table = data.path.y;
// The path's y at x, and the cosine of its heading.
export function pathAt(x) {
  const u = Math.min(Math.max((x - first) / STEP, 1), table.length - 2.001),
    i = Math.floor(u),
    y = table[i] + (table[i + 1] - table[i]) * (u - i);
  return [y, STEP / Math.hypot(STEP, table[i + 1] - table[i])];
}
// Feet north of the path's center line, measured square to it.
export function offset(x, y) {
  const [py, c] = pathAt(x);
  return (y - py) * c;
}

// River edge as an offset from the path, every STEP ft, from the City's water.
export function shoreline(water) {
  const edge = new Array(table.length).fill(-Infinity);
  for (const polygon of water)
    for (const ring of polygon)
      for (let k = 0; k < ring.length; k += 2) {
        const e = (k + 2) % ring.length,
          [x, y, X, Y] = [ring[k] / 10, ring[k + 1] / 10, ring[e] / 10, ring[e + 1] / 10];
        if (Math.max(x, X) < first || Math.min(x, X) > EAST + REACH + 40) continue;
        const n = Math.max(1, Math.ceil(Math.hypot(X - x, Y - y) / 4));
        for (let s = 0; s <= n; s++) {
          const a = x + ((X - x) * s) / n,
            o = offset(a, y + ((Y - y) * s) / n),
            i = Math.round((a - first) / STEP);
          if (o < 0 && o > -140 && i >= 0 && i < edge.length) edge[i] = Math.max(edge[i], o);
        }
      }
  let last = edge.find(Number.isFinite) ?? -30;
  return edge.map((o) => (last = Number.isFinite(o) ? o : last));
}

export const nearBasin = (x, y, reach = 950) => {
  if (x < WEST - reach || x > EAST + reach) return false;
  return Math.abs(offset(x, y)) < reach;
};

export function basinLevels(water, measured) {
  const edge = shoreline(water);
  const bank = (x) => {
    const u = Math.min(Math.max((x - first) / STEP, 0), edge.length - 1.001),
      i = Math.floor(u);
    return edge[i] + (edge[i + 1] - edge[i]) * (u - i);
  };
  // A weighted average of the measured ground at one distance from the path.
  function average(x, o) {
    let sum = 0,
      weight = 0;
    for (let s = -REACH; s <= REACH; s += 25) {
      const [y, c] = pathAt(x + s),
        w = 1 - Math.abs(s) / (REACH + 25),
        slope = Math.sqrt(1 - c * c) * Math.sign(pathAt(x + s + STEP)[0] - y);
      sum += w * measured(x + s - slope * o, y + c * o);
      weight += w;
    }
    return sum / weight;
  }
  return {
    bank,
    // True for land that uses these levels in place of the leveled river.
    raised(x, y) {
      if (x <= WEST || x >= EAST) return false;
      const o = offset(x, y);
      return o < EDGE && o > bank(x) - 2.6;
    },
    level(x, y, ordinary) {
      if (x <= WEST - 30 || x >= EAST + 30) return ordinary;
      const o = offset(x, y);
      if (o > EDGE + 40 || o < -190) return ordinary;
      const ends = ease((x - WEST) / FADE) * ease((EAST - x) / FADE),
        side = 1 - ease((o - INLAND) / (EDGE - INLAND)),
        k = ends * side;
      return k ? ordinary * (1 - k) + average(x, Math.max(o, 8)) * k : ordinary;
    },
  };
}

// East of the overlook by the shelter the basin has an upright wall. West of it
// boulders slope down from the shrubs.
export const WALL = 3641;
const noise = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;

// The river's edge, from the land down past the water.
export function riverBank(group, x, y, terrain) {
  if (!terrain.enabled || !terrain.basin || !nearBasin(x, y)) return;
  const p = [],
    c = [],
    tint = new T.Color(),
    rock = [0x8f897c, 0x7b766c, 0xa09a8c, 0x6d6a63, 0x91806a, 0x847f76],
    brush = [0x6a5f49, 0x5d6240, 0x71664c, 0x545a3b],
    stone = [0x8d8b84, 0x84827b, 0x95928a, 0x7e7c76];
  const from = Math.max(WEST, x - 900),
    to = Math.min(EAST, x + 900),
    block = 3,
    rows = 9;
  const top = (e) => terrain.elevationAt(...point(e, 1)) + 0.42,
    foot = (e) => terrain.waterAt(...point(e, -6)) - 5.2;
  function point(e, out) {
    const [py, k] = pathAt(e);
    return [e, py + (terrain.basin.bank(e) + out) / k];
  }
  // One corner of the bank: i blocks along, j rows down.
  function corner(i, j) {
    const e = Math.min(i * block, to),
      wall = e >= WALL,
      n = noise(i, j),
      k = j / rows,
      out = wall ? 1.7 - k * 0.5 : 2.6 - k * 8.5 + (j && j < rows ? (n - 0.5) * 1.5 : 0),
      [a, b] = point(e, out),
      h = top(e) + (foot(e) - top(e)) * k + (!wall && j && j < rows ? (noise(j, i) - 0.5) * 0.9 : 0);
    return [a, h, -b];
  }
  for (let i = Math.ceil(from / block); i * block < to; i++) {
    if (top(i * block) - foot(i * block) < 0.6) continue;
    const wall = i * block >= WALL;
    for (let j = 0; j < rows; j++) {
      // Wall courses keep one tone for two blocks, offset row by row.
      const n = noise(wall ? Math.floor((i + (j % 2)) / 2) : i, j + 0.5),
        palette = wall ? stone : j < 4 ? brush : rock;
      tint.setHex(palette[Math.floor(n * palette.length)]);
      if (j > rows - 3) tint.multiplyScalar(0.72);
      const [q, r, s, t] = [corner(i + 1, j), corner(i, j), corner(i, j + 1), corner(i + 1, j + 1)];
      for (const v of [q, r, s, q, s, t]) {
        p.push(...v);
        c.push(tint.r, tint.g, tint.b);
      }
    }
  }
  if (!p.length) return;
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  mesh.name = "Stone bank along the basin";
  mesh.receiveShadow = true;
  group.add(mesh);
}

// Ground under the land's edge, so gaps between survey dates never open onto
// the river floor. One strip, in tenths of a foot like the City's polygons.
export function landFloor(x, basin) {
  const from = Math.max(WEST, x - 925),
    to = Math.min(EAST, x + 925),
    south = [],
    north = [];
  for (let e = from; e < to + STEP; e += STEP) {
    const s = Math.min(e, to),
      [py, k] = pathAt(s);
    south.push(10 * s, 10 * (py + (basin.bank(s) + 1.5) / k));
    north.unshift(10 * s, 10 * (py + EDGE / k));
  }
  return [south.concat(north)];
}
