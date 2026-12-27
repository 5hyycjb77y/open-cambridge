// Turn grown skeletons into wood and foliage batches for green.js, so grown
// trees share its bark, leaf sheet, lighting and autumn color.
import { crowd, crownTop, growTree, habitFor, habits, random, reach } from "./tree-growth.mjs";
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
  if (!inventory?.records || !data?.rows || data.sha256 !== inventory.sha256 || data.rows.length !== inventory.records.length)
    return () => undefined;
  return (i) => {
    const record = inventory.records[i], row = data.rows[i];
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
  for (let i = 0; i < g.x.length; i++) {
    const p = g.parent[i];
    if (p >= 0 && g.heir[p] === i) continue;
    const run = p < 0 ? [] : [p];
    for (let k = i; k >= 0; k = g.heir[k]) run.push(k);
    if (run.length < 2) continue;
    const lead = g.r[p < 0 ? run[0] : run[1]];
    // Across the street, foliage hides the finest twigs.
    if (level && lead < Math.max(0.045, g.r[0] * 0.075)) continue;
    const sides = level ? (lead > 0.4 ? 6 : 3) : lead > 0.8 ? 14 : lead > 0.4 ? 9 : lead > 0.16 ? 5 : 3;
    // Thin limbs need fewer rings along their length.
    const skip = level ? (lead > 0.4 ? 2 : 4) : lead > 0.4 ? 1 : lead > 0.16 ? 2 : 3;
    tube(b, g, item, run.filter((_, j) => j < 2 || j === run.length - 1 || j % skip === 0), lead, sides, (i * 0.37) % 1);
  }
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

function tube(b, g, { x: ox, z: oz, scientific, seed }, run, lead, sides, along) {
  const patch = random((seed || 1) * 7 + run[1] * 131), turn = patch() * TAU;
  const wrap = Math.max(1, Math.round(lead * 1.58));
  let rx = 1, ry = 0, rz = 0, last = -1;
  for (let j = 0; j < run.length; j++) {
    const k = run[j], a = run[Math.max(0, j - 1)], c = run[Math.min(run.length - 1, j + 1)];
    let dx = g.x[c] - g.x[a], dy = g.y[c] - g.y[a], dz = g.z[c] - g.z[a];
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
    const radius = j === 0 ? lead : g.r[k];
    if (j) along += Math.hypot(g.x[k] - g.x[a], g.y[k] - g.y[a], g.z[k] - g.z[a]) / 7;
    const start = b.pos.length / 3, tint = [];
    // Set the root collar slightly into sloping ground.
    const y = g.parent[k] < 0 ? -0.4 : g.y[k];
    for (let s = 0; s <= sides; s++) {
      const t = (s / sides) * TAU, u = Math.cos(t), v = Math.sin(t);
      const nx = rx * u + fx * v, ny = ry * u + fy * v, nz = rz * u + fz * v;
      // Big stems are lobed, most of all at the roots, instead of perfectly round.
      const lobe = lead < 0.4 ? 1 : 1 + (y < 3 && g.parent[k] < 1 ? 0.11 : 0.035) * Math.sin(3 * t + turn + along * 2.2) + 0.03 * Math.sin(5 * t - turn);
      const wide = radius * lobe;
      b.pos.push(ox + g.x[k] + nx * wide, y + ny * wide, oz + g.z[k] + nz * wide);
      b.uv.push((s / sides) * wrap, along);
      const sun = Math.max(0, nx * 0.53 + ny * 0.78 + nz * 0.33);
      const light = (0.42 + sun * 1.15 + 0.1 * ny) * (y < 1.5 ? 0.75 : 1);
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
  // Every twig end carries three tips. Across the street one larger card covers them.
  if (level) return g.tips.forEach((i, n) => n % 3 || card(g.x[i], g.y[i], g.z[i], step * 7.2, step));
  // Close up, a spray is a few feet wide on any tree, so a big crown gets more of
  // them. Most sit along the shoots, so that leaves do not bunch at the twig ends.
  const wide = Math.min(step * 3.4, 2.7 + step * 0.45), more = Math.min(3, ((step * 3.4) / wide) ** 1.7), rand = random(item.seed + 77);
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
  const stem = { x: [0, 0], y: [0, size.base + crown * 0.55], z: [0, 0], r: [size.dbh / 24, size.dbh / 60], parent: [-1, 0] };
  tube(wood, stem, item, [0, 1], stem.r[0], 5, 0);
  const width = cube(size) * 0.7;
  for (let i = 0; i < 16; i++) {
    const y = size.base + crown * (0.12 + (0.76 * (i + 0.5)) / 16), a = i * 2.4 + rand();
    const d = reach(size, profile, y, a) * (i % 4 === 3 ? 0.15 : 0.62);
    card(Math.cos(a) * d, y, -Math.sin(a) * d, width, 0);
  }
}
