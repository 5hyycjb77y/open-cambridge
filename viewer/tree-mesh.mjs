// Turn grown skeletons into wood and foliage batches for green.js, so grown
// trees share its bark, leaf sheet, lighting and autumn color.
import { crowd, crownTop, growTree, habitFor, habits, leafLayers, random, reach } from "./tree-growth.mjs";
import { cells, groupCells, leafHang, leafKind, sheetUV, stemHeight } from "./leaf-shapes.mjs";
import { coreFaces, coreSpots, crownCore, inCore } from "./tree-core.mjs";
import { afterSurvey } from "../trees/history.mjs";
const TAU = 2 * Math.PI;
const cube = (size) => Math.cbrt((size.height - size.base) * Math.max(...size.spread) ** 2);

// Row format written by tree-models/city.py. Lengths are in feet.
//   lidar:    [trunk x10, height, crown base, 8 reaches x2, 6 relative widths x20]
//   estimate: [trunk x10, height, reach x2]
// near holds the limits set by neighbouring trees, for crowded trees only.
export function shapeSize(row, seed = 1, near = null) {
  return crowd(alone(row, seed), near);
}
function alone(row, seed) {
  const dbh = row[0] / 10, height = row[1];
  if (row.length < 17) {
    // Only the average size is estimated. Vary the outline so a row of young
    // trees does not repeat one perfect ball.
    const rand = random(seed * 17 + 3), reach = Math.max(1.2, row[2] / 2);
    return { dbh, height, base: Math.min(height * (0.24 + 0.14 * rand()), 14), spread: Array.from({ length: 8 }, () => reach * (0.68 + 0.6 * rand())), profile: null, rough: seed };
  }
  const spread = row.slice(3, 11).map((v) => v / 2);
  // A side blocked by a neighbour or a building can have no returns.
  const least = 0.3 * Math.sqrt(spread.reduce((s, v) => s + v * v, 0) / 8);
  const base = Math.min(row[2], height * 0.8);
  return { dbh, base, spread: spread.map((v) => Math.max(v, least)), ...crownTop(height, base, row.slice(11, 17).map((v) => v / 20)) };
}

// Match shapes to inventory records. Any mismatch falls back to the old trees.
export function treeShapes(inventory, data) {
  if (!inventory?.sha256 || !inventory.records || !data?.rows || data.sha256 !== inventory.sha256 || data.rows.length !== inventory.records.length)
    return () => undefined;
  return (i) => {
    const record = inventory.records[i], row = data.rows[i];
    // The vegetation sampled before a planting cannot identify that tree.
    // Leave the lidar file intact and use Walk's illustrated shape instead.
    if (row?.length === 17 && afterSurvey(inventory.sites?.[record[5]])) return undefined;
    return row && { row, near: data.near?.[i], seed: record[5], scientific: inventory.names[record[3]]?.[2] || "" };
  };
}

// Moving one block reuses most trees, so remember recent skeletons.
const grown = new Map();
function skeleton(item) {
  // A fitted crown can share a trunk, height and growth seed with its
  // ordinary counterpart when switching the district drawings on and off.
  const key = item.seed + ":" + item.habit + ":" + item.size.height + ":" + item.size.dbh +
    (item.variant ? ":" + item.variant : "");
  let g = grown.get(key);
  if (g) grown.delete(key);
  else g = growTree(item.size, item.habit, item.seed);
  grown.set(key, g);
  if (grown.size > 500) grown.delete(grown.keys().next().value);
  return g;
}

export function toItem(x, z, shape) {
  return { x, z, seed: shape.seed, scientific: shape.scientific, habit: habitFor(shape.scientific),
    variant: shape.variant, size: shapeSize(shape.row, shape.seed, shape.near) };
}

/** level 0 is close up, 1 is across the street and 2 is a distant crown. */
export function addTree(wood, leaves, item, level = 0) {
  if (level === 2) return distant(wood, leaves, item);
  const g = skeleton(item);
  limbs(wood, g, item, level);
  foliage(leaves, g, item, level);
}

export function treeBuffers(items) {
  const batch = () => ({ pos: [], uv: [], col: [], ix: [], off: [], tone: [] });
  const wood = batch(), leaf = batch();
  for (const item of items) addTree(wood, leaf, item);
  const index = (b) => new (b.pos.length / 3 > 65535 ? Uint32Array : Uint16Array)(b.ix);
  const f = (a) => new Float32Array(a);
  const base = (b) => ({ pos: f(b.pos), uv: f(b.uv), col: f(b.col), ix: index(b) });
  return {
    wood: wood.ix.length ? base(wood) : null,
    leaves: leaf.ix.length ? { ...base(leaf), crownOffset: f(leaf.off), leafTone: f(leaf.tone) } : null,
    shadows: null,
  };
}

function limbs(b, g, item, level) {
  const forks = new Uint8Array(g.x.length);
  for (let i = 1; i < g.x.length; i++) if (g.heir[g.parent[i]] !== i) forks[g.parent[i]] = 1;
  const tubes = new Map(), owner = new Int32Array(g.x.length);
  for (let i = 0; i < g.x.length; i++) {
    const p = g.parent[i];
    if (p >= 0 && g.heir[p] === i) continue;
    const run = [];
    for (let k = i; k >= 0; k = g.heir[k]) run.push(k), (owner[k] = i);
    if (p < 0 && run.length < 2) continue;
    const lead = g.r[i];
    // Across the street, foliage hides the finest twigs.
    if (level && lead < Math.max(0.045, g.r[0] * 0.075)) continue;
    const sides = level ? (lead > 0.4 ? 6 : 3) : lead > 0.8 ? 18 : lead > 0.4 ? 11 : lead > 0.16 ? 6 : 3;
    // A thin limb needs fewer points, but keeps each one where a side branch starts.
    const thin = level ? 3 : lead > 0.16 ? 1 : 2, fine = level ? 1 : lead > 0.5 ? 3 : lead > 0.2 ? 2 : 1;
    const line = run.filter((k, j) => !j || j === run.length - 1 || j % thin === 0 || (forks[k] && !level));
const pts = curve([...(p < 0 ? [] : joint(g, i, level)), ...line.map((k) => ({ x: g.x[k], y: g.y[k], z: g.z[k], r: g.r[k], root: g.parent[k] < 0 }))], fine);
    const self = { pts, lead, sides, welds: [] };
    tubes.set(i, self);
    // Remember which wood meets here, so both surfaces can be merged. Parents come first.
    const base = p < 0 ? null : tubes.get(owner[p]);
    if (!base || lead < (level ? 0.3 : 0.12)) continue;
    const at = { x: g.x[p], y: g.y[p], z: g.z[p] }, span = g.r[p] * 2.5 + lead * 5, blend = Math.min(lead * 1.8, g.r[p] * 1.2);
    const near = (pts) => {
      const hit = pts.map((q) => Math.hypot(q.x - at.x, q.y - at.y, q.z - at.z) < span);
      return pts.filter((_, n) => hit[n] || hit[n - 1] || hit[n + 1]);
    };
    base.welds.push({ at, span, blend, line: near(pts) });
    self.welds.push({ at, span, blend, line: near(base.pts) });
  }
  for (const [i, t] of tubes) tube(b, item, t.pts, t.lead, t.sides, (i * 0.37) % 1, i, t.welds);
}

// Distance from a point to the surface of a tapering line, and the way out from it.
function outside(line, x, y, z) {
  let best = Infinity, way = null;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / (dx * dx + dy * dy + dz * dz || 1)));
    const u = x - a.x - dx * t, v = y - a.y - dy * t, w = z - a.z - dz * t, l = Math.hypot(u, v, w) || 0.01, d = l - a.r - (b.r - a.r) * t;
    if (d < best) (best = d), (way = [u / l, v / l, w / l]);
  }
  return [best, way];
}

// A limb starts out as part of the wood below it, then peels away. Begin inside the
// parent, running along its grain, and bend out to the limb's first node.
export function joint(g, i, level) {
  const p = g.parent[i];
  // Twigs just start on their branch.
  if (g.r[i] < (level ? 0.2 : 0.07)) return [{ x: g.x[p], y: g.y[p], z: g.z[p], r: Math.min(g.r[i], g.r[p]) }];
  const q = g.parent[p] < 0 ? g.heir[p] : p, o = g.parent[q];
  const at = [g.x[p], g.y[p], g.z[p]], out = [g.x[i] - at[0], g.y[i] - at[1], g.z[i] - at[2]], l = Math.hypot(...out) || 0.01;
  const up = [g.x[q] - g.x[o], g.y[q] - g.y[o], g.z[q] - g.z[o]], m = Math.hypot(...up) || 1;
  for (let k = 0; k < 3; k++) (up[k] /= m), (out[k] /= l);
  const along = out[0] * up[0] + out[1] * up[1] + out[2] * up[2], side = out.map((v, k) => v - along * up[k]), n = Math.hypot(...side) || 1;
  const big = g.r[p], r = Math.min(g.r[i], big * 0.95), room = (big - r) * 0.62;
  // Steeper limbs share the parent's wood for longer.
  const back = big * 1.2 + r * 2.4, far = Math.min(l * 0.8, big * 1.2 + r * 2.2);
  const a = at.map((v, k) => v - up[k] * back + (side[k] / n) * room), c = at.map((v, k) => v + (side[k] / n) * room), e = at.map((v, k) => v + out[k] * far);
  const path = [], steps = level || g.r[i] < 0.14 ? 2 : g.r[i] < 0.3 ? 3 : 5;
  for (let j = 0; j < steps; j++) {
    const t = j / steps, u = 1 - t, [x, y, z] = [0, 1, 2].map((k) => u * u * a[k] + 2 * u * t * c[k] + t * t * e[k]);
    // Widest in the crotch, easing down to the limb's own size.
    path.push({ x, y, z, r: Math.min(big * 0.95, r * (1 + 0.3 * u)) });
  }
  if (far < l * 0.6) path.push({ x: e[0], y: e[1], z: e[2], r });
  return path;
}

// Round off a chain of straight pieces, passing through every point.
function curve(pts, fine) {
  if (fine < 2 || pts.length < 3) return pts;
  const line = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], before = pts[i - 2] || a, after = pts[i + 1] || b;
    const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), n = d < a.r * 1.5 ? 1 : fine;
    // Tangents scaled to each piece, so uneven spacing cannot make a loop.
    const slope = (p, q, k) => ((q[k] - p[k]) / (Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) || 1)) * d;
    for (let j = 1; j < n; j++) {
      const t = j / n, h = t * t * (3 - 2 * t), u = t * (1 - t) ** 2, v = t * t * (t - 1), at = { r: a.r + (b.r - a.r) * t };
      for (const k of ["x", "y", "z"]) at[k] = a[k] * (1 - h) + b[k] * h + slope(before, b, k) * u + slope(a, after, k) * v;
      line.push(at);
    }
    line.push(b);
  }
  return line;
}

// Bark tint over the shared brown bark sheet, at height y. mix picks a patch.
function bark(scientific, y, mix) {
  if (/^Platanus/.test(scientific)) {
    // Sycamores and planes shed bark in plates: gray-brown low down, cream above.
    const pale = Math.min(1, Math.max(0, (y - 4) / 16)) * 0.75 + mix * 0.45;
    return [1.25 + 0.75 * pale, 1.3 + 0.95 * pale, 1.32 + 0.95 * pale];
  }
  if (/^Betula (papyrifera|populifolia|pendula|utilis)/.test(scientific)) return mix > 0.82 ? [0.7, 0.7, 0.7] : [2.2, 2.45, 2.6];
  if (/^Betula/.test(scientific)) return [1.6, 1.45, 1.35];
  if (/^(Fagus|Acer rubrum|Carpinus)/.test(scientific)) return [1.2, 1.28, 1.34];
  return [1.04, 1, 0.96];
}

// Sweep a ring of bark along points that each have a position and a radius.
function tube(b, { x: ox, z: oz, scientific, seed }, run, lead, sides, along, key, welds = []) {
  const patch = random((seed || 1) * 7 + key * 131), turn = patch() * TAU;
  const wrap = Math.max(1, Math.round(lead * 1.58));
  let rx = 1, ry = 0, rz = 0, last = -1;
  for (let j = 0; j < run.length; j++) {
    const k = run[j], a = run[Math.max(0, j - 1)], c = run[Math.min(run.length - 1, j + 1)];
    let dx = c.x - a.x, dy = c.y - a.y, dz = c.z - a.z;
    const l = Math.hypot(dx, dy, dz) || 1;
    dx /= l; dy /= l; dz /= l;
    let d = rx * dx + ry * dy + rz * dz;
    if (Math.abs(d) > 0.95) {
      rx = 0; ry = Math.abs(dy) > 0.9 ? 0 : 1; rz = ry ? 0 : 1;
      d = rx * dx + ry * dy + rz * dz;
    }
    rx -= d * dx; ry -= d * dy; rz -= d * dz;
    const m = Math.hypot(rx, ry, rz) || 1;
    rx /= m; ry /= m; rz /= m;
    const fx = ry * dz - rz * dy, fy = rz * dx - rx * dz, fz = rx * dy - ry * dx;
    if (j) along += Math.hypot(k.x - a.x, k.y - a.y, k.z - a.z) / 7;
    const start = b.pos.length / 3, tint = [];
    const here = welds.filter(({ at, span }) => Math.hypot(k.x - at.x, k.y - at.y, k.z - at.z) < span + k.r);
    // Set the root collar slightly into sloping ground.
    const y = k.root ? -0.4 : k.y;
    for (let s = 0; s <= sides; s++) {
      const t = (s / sides) * TAU, u = Math.cos(t), v = Math.sin(t);
      const nx = rx * u + fx * v, ny = ry * u + fy * v, nz = rz * u + fz * v;
      // Big stems are lobed, most of all at the roots, instead of perfectly round.
      const lobe = lead < 0.4 ? 1 : 1 + (y < 3 && run[0].root ? 0.11 : 0.035) * Math.sin(3 * t + turn + along * 2.2) + 0.03 * Math.sin(5 * t - turn);
      const wide = k.r * lobe;
      let px = k.x + nx * wide, py = y + ny * wide, pz = k.z + nz * wide, lx = nx, ly = ny, lz = nz, crease = 0;
      // Merge with the wood that joins here. Both surfaces swell toward each other and
      // share one direction where they meet, so light and shape run on across the seam.
      for (const { line, blend } of here) {
        const [d, way] = outside(line, px, py, pz), h = Math.max(0, 1 - Math.abs(d) / blend);
        if (!h) continue;
        // Only a crease needs filling. Where one surface runs along inside the other, both
        // face the same way and the stem keeps its width.
        const apart = Math.min(1, Math.max(0, 1 - lx * way[0] - ly * way[1] - lz * way[2]));
        lx += (way[0] - lx) * h * 0.5; ly += (way[1] - ly) * h * 0.5; lz += (way[2] - lz) * h * 0.5;
        const l = Math.hypot(lx, ly, lz) || 1, push = (h * h * blend * apart) / 4;
        lx /= l; ly /= l; lz /= l;
        px += lx * push; py += ly * push; pz += lz * push;
        crease = Math.max(crease, h * apart);
      }
      b.pos.push(ox + px, py, oz + pz);
      b.uv.push((s / sides) * wrap, along);
      const sun = Math.max(0, lx * 0.53 + ly * 0.78 + lz * 0.33);
      const light = (0.42 + sun * 1.15 + 0.1 * ly) * (y < 1.5 ? 0.75 : 1) * (1 - 0.1 * crease);
      // The seam is one line of bark drawn twice, so both copies share a patch.
      if (s < sides) tint[s] = bark(scientific, y, patch());
      const [red, green, blue] = tint[s % sides];
      b.col.push(light * red, light * green, light * blue);
      if (s && last >= 0) b.ix.push(last + s - 1, start + s - 1, start + s, last + s - 1, start + s, last + s);
    }
    last = start;
  }
}

// Usual autumn color by species, on the green.js scale: near 0 is red, .25 orange,
// .5 gold and above .68 increasingly green. Illustrated, since color varies by year.
const fall = {
  "Acer rubrum": 0.08, "Acer saccharum": 0.26, "Acer platanoides": 0.5, "Acer ginnala": 0.08, "Acer palmatum": 0.08,
  "Fraxinus americana": 0.24, "Quercus rubra": 0.2, "Quercus palustris": 0.18, "Quercus coccinea": 0.08,
  Acer: 0.4, Quercus: 0.28, Pyrus: 0.16, Liquidambar: 0.16, Nyssa: 0.06, Cornus: 0.1, Amelanchier: 0.2, Prunus: 0.3,
  Metasequoia: 0.24, Taxodium: 0.24, Zelkova: 0.32, Platanus: 0.7, Syringa: 0.7, Malus: 0.62,
};
const autumn = (name) => fall[name.split(" ").slice(0, 2).join(" ")] ?? fall[name.split(" ")[0]] ?? 0.52;

// How a level's leaves change with distance, as four numbers for each corner. Close up,
// they are the offset of a card's raised middle from flat, then 0. After that they are the
// offset from the point where a card shrinks or grows, then its turn from 0.01 to 1. Without
// a point, a flat card never changes. A close card with a point draws in to the core.
export function fade(list, pos, start, corners, at, turn = 0) {
  for (let i = start; i < pos.length; i += 3 * corners) for (let n = 0, j = i; n < corners; n++, j += 3) {
    if (at && corners === 5) list.push(pos[j] - at[0], pos[j + 1] - at[1], pos[j + 2] - at[2]);
    else if (n === 4) for (let k = 0; k < 3; k++) list.push(pos[j + k] - (pos[i + k] + pos[i + 3 + k] + pos[i + 6 + k] + pos[i + 9 + k]) / 4);
    else if (at) list.push(pos[j] - at[0], pos[j + 1] - at[1], pos[j + 2] - at[2]);
    else list.push(0, 0, 0);
    list.push(turn);
  }
}
// A steady value from 0.01 to 1 for a place, so an order never changes between visits.
function scatter(x, y, z) {
  const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return 0.01 + 0.99 * (v - Math.floor(v));
}

const corners = [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]];
// Every spray in an atlas cell uses the same five texture coordinates.
const sprayUVs = [];
// One spray of leaves on a card. It starts on the wood, runs along the twig and sinks
// under its own weight. The leaves painted on it hang down, so the card never turns over.
function painter(b, { x: ox, z: oz, size, habit, seed, scientific }, level) {
  const own = random(seed * 31 + 7), needles = habits[habit].needles;
  const crown = size.height - size.base, cy = size.base + crown / 2;
  const scale = Math.max(1, crown / 2, ...size.spread);
  const kind = leafKind(scientific, needles), sheet = level === 2 ? groupCells(kind) : cells[kind], hang = leafHang(scientific, needles);
  const evergreen = needles && habit !== "Redwood";
  const tone = evergreen ? 1 : Math.max(0, autumn(scientific) + (own() - 0.5) * 0.14);
  // Evergreen needles are darker and bluer than summer leaves.
  const tint = evergreen ? [0.66, 0.84, 0.88] : [[1.04, 1.02, 0.82], [0.84, 1, 0.87], [1.12, 1.07, 0.82], [0.86, 0.94, 0.8]][Math.floor(own() * 4)];
  // Steepest climb of a spray, as a slope. Firm twigs hold theirs up.
  const climb = 0.75 - 0.6 * hang;
  // at: a point on the wood. way: the direction the twig grows. held: the share of the
  // spray that lies back along its twig. turn: see fade(). Each spray has its own random
  // numbers, by its number n, so the first two levels draw it alike. tip: the most it leans.
  return (n, at, way, wide, { held, turn = 0, tip = 1.05, buried = false }) => {
    const rand = random(seed * 31 + 7919 * (n + 1));
    const w = wide * (0.85 + 0.35 * rand()), h = w * (0.88 + 0.24 * rand());
    let dx = way[0], dz = way[2], flat = Math.hypot(dx, dz);
    if (flat < 0.15) {
      // A twig that points straight up flops over to some side.
      const a = rand() * TAU;
      (dx = Math.cos(a)), (dz = Math.sin(a)), (flat = 1);
    }
    dx /= flat; dz /= flat;
    const slope = Math.max(-1, Math.min(climb, way[1] / Math.max(0.3, flat)) - 0.55 * hang), m = Math.hypot(1, slope);
    // Axes along the twig (A), up the card (B) and out of it (N), in plain numbers since
    // a street can hold a hundred thousand sprays.
    const ax = dx / m, ay = slope / m, az = dz / m, ux = -dx * ay, uy = 1 / m, uz = -dz * ay;
    // Lean to either side, so crowns look full from below. Needles lie almost level.
    const lean = (rand() < 0.5 ? -1 : 1) * (needles ? 1.1 + rand() * 0.35 : 0.25 + (tip - 0.35 * hang) * rand());
    const c = Math.cos(lean), s = Math.sin(lean);
    const bx = ux * c - dz * s, by = uy * c, bz = uz * c + dx * s, nx = -dz * c - ux * s, ny = -uy * s, nz = dx * c - uz * s;
    const cell = sheet[Math.floor(rand() * sheet.length)], sink = w * (0.06 + 0.2 * hang), bulge = w * 0.13 * (rand() < 0.5 ? -1 : 1);
    const middle = at[1] + ay * w * (0.5 - held) + by * h * (0.5 - stemHeight) + ny * bulge - sink * 0.25;
    const shade = 1.3 * (0.82 + 0.34 * rand()) * (0.9 + (0.32 * (middle - size.base)) / Math.max(1, crown));
    const uv = sprayUVs[cell] ??= corners.map(([u, v]) => sheetUV(cell, u, v));
    const start = b.pos.length / 3;
    // Close up, the raised middle gives a spray some depth. Flat, it needs half the triangles.
    for (let q = 0; q < (level ? 4 : 5); q++) {
      const u = corners[q][0], v = corners[q][1], along = w * (u - held), over = h * (v - stemHeight), bow = q === 4 ? bulge : 0;
      const x = at[0] + ax * along + bx * over + nx * bow, z = at[2] + az * along + bz * over + nz * bow;
      const y = Math.max(0.2, at[1] + ay * along + by * over + ny * bow - sink * u * u);
      b.pos.push(ox + x, y, oz + z);
      const spot = uv[q];
      b.uv.push(spot[0], spot[1]);
      // Measured crowns are tall. Soften the dark-to-gold fade from bottom to top.
      b.off.push(x / scale, 0.1 + (0.62 * (y - cy)) / scale, z / scale);
      b.tone.push(tone);
      const l = shade * (0.68 + v * 0.54);
      b.col.push(l * tint[0], l * tint[1], l * tint[2]);
    }
    if (b.fade) fade(b.fade, b.pos, 3 * start, level ? 4 : 5, level || buried ? [ox + at[0], at[1], oz + at[2]] : null, buried ? 1 : turn);
    if (level) b.ix.push(start, start + 1, start + 2, start, start + 2, start + 3);
    else b.ix.push(start, start + 1, start + 4, start + 1, start + 2, start + 4, start + 2, start + 3, start + 4, start + 3, start, start + 4);
  };
}

// The first two levels draw every spray, in the same place and at the same size. Only the
// triangles differ, so no leaves come or go between them.
function foliage(b, g, item, level) {
  const { size } = item, step = cube(size) / 23, card = painter(b, item, level), rand = random(item.seed + 77);
  // Beech and maple crowns are dense, honeylocust and birch airy. 1 is a middling tree.
  const dense = leafLayers(habits[item.habit]) / 3.7;
  // Close up, a spray is a few feet wide on any tree, so a big crown gets more of them.
  const wide = sprayWidth(size), more = Math.min(5.5, 1.25 * dense ** 1.3 * ((step * 3.6) / wide) ** 1.9);
  const list = [];
  const spray = (i, share, tip) => {
    const p = g.parent[i], way = [g.x[i] - g.x[p], g.y[i] - g.y[p], g.z[i] - g.z[p]], l = Math.hypot(...way) || 1;
    for (let n = more * share, k = 0; n > 0; n--, k++) {
      if (n < 1 && rand() >= n) break;
      // The first spray carries a twig on past its end. The others branch off it, on
      // alternate sides, from points back along the wood.
      const first = tip && !k, turn = first ? (rand() - 0.5) * 0.5 : ((k + i) % 2 ? 1 : -1) * (0.5 + 0.8 * rand()), back = first ? 0 : rand();
      const c = Math.cos(turn), s = Math.sin(turn), x = way[0] / l, z = way[2] / l;
      list.push([[g.x[i] - way[0] * back, g.y[i] - way[1] * back, g.z[i] - way[2] * back], [x * c - z * s, way[1] / l + (rand() - 0.5) * 0.3, x * s + z * c], first ? 0.3 : 0.1]);
    }
  };
  for (const i of g.tips) spray(i, 0.85, true);
  for (const i of g.shoots) spray(i, 0.8, false);
  // A spray gives way together with its neighbors, once the card for their group is there.
  const { cards: far, core: farCore } = level && b.fade ? groupCards(item, true) : {};
  // Walk fills the crown with a core before a tree reaches the lighter level, which can then
  // leave out the sprays inside it.
  const core = b.fade ? coreFor(item, list.map(([at]) => at)) : null;
  // If the distant crown has a core too, that one arrives first and this one leaves early.
  if (core) body(b, item, core, !level ? -1 : farCore ? 0.15 : 1);
  list.forEach(([at, way, held], n) => {
    const buried = !!core && inCore(core, at);
    if (level && buried) return;
    let turn = 0, least = Infinity;
    if (far) {
      const x = at[0], y = at[1], z = at[2];
      for (let i = 0; i < far.length; i++) {
        const p = far[i].at;
        const d = (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2;
        if (d < least) (least = d), (turn = far[i].turn);
      }
    }
    card(n, at, way, wide, { held, turn, buried });
  });
}

// Far away, one card shows a whole group of sprays. The groups fill the measured outline,
// and are placed without growing the tree, since hundreds can come into range together.
function groupCards(item, filled) {
  const { size, habit, seed } = item, rand = random(seed), crown = size.height - size.base, count = 96;
  const profile = size.profile || habits[habit].profile;
  const cards = Array.from({ length: count }, (_, i) => {
    const y = size.base + crown * (0.1 + (0.86 * (i + 0.5)) / count), a = i * 2.4 + rand();
    const d = reach(size, profile, y, a) * (i % 5 === 4 ? 0.3 : 0.6 + 0.3 * rand()), at = [Math.cos(a) * d, y, -Math.sin(a) * d];
    // Some point outward and some run around the crown, so no side is seen only edge-on.
    const face = a + [0, 1.3, -1.3][i % 3];
    return { at, way: [Math.cos(face), 0.4, -Math.sin(face)], turn: scatter(...at) };
  });
  const core = filled ? coreFor(item, cards.map((c) => c.at)) : null;
  // Every fifth card is near the middle and only fills gaps, which a core does better.
  return { cards: core ? cards.filter((_, i) => i % 5 !== 4) : cards, core };
}
const sprayWidth = (size) => Math.min((cube(size) / 23) * 3.6, 2.9 + (cube(size) / 23) * 0.45);
function coreFor({ size, habit }, points) {
  // Needles grow in open layers, so conifers have no core. Airy crowns get a smaller one.
  if (habits[habit].needles) return null;
  const core = crownCore(points, 0.74 * Math.min(1, 0.55 + (0.45 * leafLayers(habits[habit])) / 3.7));
  // A small crown is only a few sprays deep, so they could not cover a core.
  return core.deep > Math.max(6, 2.2 * sprayWidth(size)) ? core : null;
}
// Draw a core with the middle of a group's cell, which is solid.
function body(b, { x: ox, z: oz, size, habit, seed, scientific }, core, code) {
  const needles = habits[habit].needles, cell = groupCells(leafKind(scientific, needles))[seed & 1], start = b.pos.length / 3;
  const crown = size.height - size.base, cy = size.base + crown / 2, scale = Math.max(1, crown / 2, ...size.spread), tone = Math.max(0, autumn(scientific));
  core.corners.forEach(([x, y, z], i) => {
    const dx = x - core.center[0], dz = z - core.center[2], spot = coreSpots[i];
    b.pos.push(ox + x, y, oz + z);
    b.uv.push(...sheetUV(cell, spot & 1 ? 0.7 : 0.3, spot & 2 ? 0.7 : 0.3));
    b.off.push(x / scale, 0.1 + (0.62 * (y - cy)) / scale, z / scale);
    b.tone.push(tone);
    // The shade deep inside a crown.
    const l = 0.46 + (0.3 * (y - size.base)) / crown;
    b.col.push(l, l, l * 0.9);
    b.fade.push(dx, y - core.center[1], dz, code);
  });
  for (const f of coreFaces) b.ix.push(start + f[0], start + f[1], start + f[2]);
}
function distant(wood, leaves, item) {
  const { size, habit } = item, crown = size.height - size.base, card = painter(leaves, item, 2);
  tube(wood, item, [{ x: 0, y: 0, z: 0, r: size.dbh / 24, root: true }, { x: 0, y: size.base + crown * 0.55, z: 0, r: size.dbh / 60 }], size.dbh / 24, 5, 0, 1);
  const width = cube(size) * (habits[habit].needles ? 0.3 : 0.44);
  const { cards, core } = groupCards(item, !!leaves.fade);
  if (core) body(leaves, item, core, 0.01);
  cards.forEach(({ at, way, turn }, i) => card(i, at, way, width, { held: 0.45, turn, tip: 0.7 }));
}
