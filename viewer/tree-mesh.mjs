// Turn grown skeletons into wood and foliage batches for green.js, so grown
// trees share its bark, leaf sheet, lighting and autumn color.
import { crowd, crownTop, growTree, habitFor, habits, leafLayers, random, reach } from "./tree-growth.mjs";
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
  const key = item.seed + ":" + item.habit + ":" + item.size.height + ":" + item.size.dbh;
  let g = grown.get(key);
  if (g) grown.delete(key);
  else g = growTree(item.size, item.habit, item.seed);
  grown.set(key, g);
  if (grown.size > 500) grown.delete(grown.keys().next().value);
  return g;
}

export function toItem(x, z, shape) {
  return { x, z, seed: shape.seed, scientific: shape.scientific, habit: habitFor(shape.scientific), size: shapeSize(shape.row, shape.seed, shape.near) };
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

// One tilted leaf card. The raised middle vertex keeps it from looking flat.
function painter(b, { x: ox, z: oz, size, habit, seed, scientific }) {
  const rand = random(seed * 31 + 7);
  const crown = size.height - size.base, cy = size.base + crown / 2;
  const scale = Math.max(1, crown / 2, ...size.spread);
  const flat = habits[habit].needles;
  const spray = flat ? 7 : /^Ginkgo/.test(scientific) ? 6 : /^(Gleditsia|Robinia|Gymnocladus|Styphnolobium)/.test(scientific) ? 8 : -1;
  const tone = habits[habit].needles && habit !== "Redwood" ? 1 : Math.max(0, autumn(scientific) + (rand() - 0.5) * 0.14);
  // Evergreen needles are darker and bluer than summer leaves.
  const tint = habits[habit].needles && habit !== "Redwood" ? [0.66, 0.84, 0.88] : [[1.04, 1.02, 0.82], [0.84, 1, 0.87], [1.12, 1.07, 0.82], [0.86, 0.94, 0.8]][Math.floor(rand() * 4)];
  return (x, y, z, w, jitter) => {
    w *= 0.8 + 0.5 * rand();
    const h = w * (0.85 + 0.35 * rand());
    // Needles lie in flat layers along the bough. Broad leaves face every way.
    const az = rand() * TAU, tilt = flat ? 1.05 + rand() * 0.45 : 0.25 + rand() * 1.2, roll = (rand() - 0.5) * (flat ? 0.5 : 1.2);
    const A = [Math.cos(az), 0, -Math.sin(az)];
    const B = [Math.sin(az) * Math.sin(tilt), Math.cos(tilt), Math.cos(az) * Math.sin(tilt)];
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const S = A.map((v, n) => (v * cr - B[n] * sr) * w), U = A.map((v, n) => (v * sr + B[n] * cr) * h);
    const N = [S[1] * U[2] - S[2] * U[1], S[2] * U[0] - S[0] * U[2], S[0] * U[1] - S[1] * U[0]];
    const nl = Math.hypot(...N) || 1;
    const c = [x + (rand() - 0.5) * jitter, y + (rand() - 0.5) * jitter, z + (rand() - 0.5) * jitter];
    const variant = spray >= 0 ? spray : Math.floor(rand() * 4);
    const shade = 1.3 * (0.82 + 0.34 * rand()) * (0.9 + (0.32 * (c[1] - size.base)) / Math.max(1, crown));
    const start = b.pos.length / 3;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]]) {
      const lift = v === 0.5 ? (w * 0.16) / nl : 0;
      const p = c.map((q, n) => q + S[n] * (u - 0.5) + U[n] * (v - 0.5) + N[n] * lift);
      b.pos.push(ox + p[0], Math.max(0.2, p[1]), oz + p[2]);
      b.uv.push(((variant % 3) + 0.005 + u * 0.99) / 3, (2 - Math.floor(variant / 3) + 0.005 + v * 0.99) / 3);
      // Measured crowns are tall. Soften the dark-to-gold fade from bottom to top.
      b.off.push(p[0] / scale, 0.1 + (0.62 * (p[1] - cy)) / scale, p[2] / scale);
      b.tone.push(tone);
      const l = shade * (0.68 + v * 0.54);
      b.col.push(l * tint[0], l * tint[1], l * tint[2]);
    }
    b.ix.push(start, start + 1, start + 4, start + 1, start + 2, start + 4, start + 2, start + 3, start + 4, start + 3, start, start + 4);
  };
}

function foliage(b, g, item, level) {
  const { size } = item, card = painter(b, item), step = cube(size) / 23;
  // Beech and maple crowns are dense, honeylocust and birch airy. 1 is a middling tree.
  const dense = leafLayers(habits[item.habit]) / 3.7;
  // Every twig end carries three tips. Across the street fewer, larger cards cover them.
  if (level) return g.tips.forEach((i, n) => n % 2 || card(g.x[i], g.y[i], g.z[i], step * 5.8 * Math.sqrt(dense), step));
  // Close up, a spray is a few feet wide on any tree, so a big crown gets more of
  // them. Most sit along the shoots, so that leaves do not bunch at the twig ends.
  const wide = Math.min(step * 3.4, 2.7 + step * 0.45), more = Math.min(4.5, dense ** 1.5 * ((step * 3.4) / wide) ** 1.9), rand = random(item.seed + 77);
  const spray = (i, share, loose) => {
    for (let n = more * share, first = true; n > 0; n--, first = false)
      if (n >= 1 || rand() < n) card(g.x[i], g.y[i], g.z[i], wide, step * (first ? loose : loose + 1.3));
  };
  for (const i of g.tips) spray(i, 0.85, 0.5);
  for (const i of g.shoots) spray(i, 0.8, 1);
}

// A trunk and a few large sprays inside the same measured outline.
function distant(wood, leaves, item) {
  const { size, habit } = item, rand = random(item.seed), crown = size.height - size.base;
  const profile = size.profile || habits[habit].profile, card = painter(leaves, item);
  tube(wood, item, [{ x: 0, y: 0, z: 0, r: size.dbh / 24, root: true }, { x: 0, y: size.base + crown * 0.55, z: 0, r: size.dbh / 60 }], size.dbh / 24, 5, 0, 1);
  const width = cube(size) * 0.7;
  for (let i = 0; i < 16; i++) {
    const y = size.base + crown * (0.12 + (0.76 * (i + 0.5)) / 16), a = i * 2.4 + rand();
    const d = reach(size, profile, y, a) * (i % 4 === 3 ? 0.15 : 0.62);
    card(Math.cos(a) * d, y, -Math.sin(a) * d, width, 0);
  }
}
