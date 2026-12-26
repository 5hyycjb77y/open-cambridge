// Build one branching skeleton inside a crown envelope. No DOM, no Three.js.
//
// Twig ends are scattered through the measured crown and grouped into a few main
// limbs. Each limb leaves the trunk at its species' angle, heads for the middle of
// its group, then divides until every twig end is reached. Branches in deep shade
// and weak branches that rub on others are shed. See tree-models/README.md for
// the papers and scans behind each step.
//
// Units are feet, y up, with the trunk base at the origin. Sectors run
// counterclockwise from east. North is -z, matching the Walk scene.
const TAU = 2 * Math.PI;

// Branching by genus or species.
// limbs: main limbs on a mature tree. Young trees get fewer.
// leave: angle from vertical at which a limb leaves the trunk, degrees.
// low, high: angle from vertical of the whole limb, at the bottom and top of the crown.
// leader: how far up the crown the trunk continues before it gives way to limbs.
// lift: whether the finest twigs turn up (positive) or hang (negative).
// shade: tolerance from 1 to 5, Niinemets and Valladares 2006. It sets self-pruning.
// profile: relative crown width in six slices, used when lidar has none.
// scans: laser-scanned street trees behind the angles, from TreeML-Data (Munich).
//   Zero means the angles follow published descriptions of the tree's form.
const outline = {
  round: [0.78, 0.96, 1, 0.95, 0.8, 0.52],
  broad: [0.86, 1, 0.98, 0.9, 0.74, 0.48],
  vase: [0.42, 0.62, 0.82, 0.97, 1, 0.72],
  tall: [1, 0.92, 0.82, 0.7, 0.54, 0.32],
  open: [0.7, 0.92, 1, 0.97, 0.84, 0.56],
  low: [0.74, 0.96, 1, 0.94, 0.78, 0.5],
  cone: [1, 0.86, 0.7, 0.53, 0.35, 0.16],
};
const form = (limbs, leave, low, high, leader, lift, shade, profile, scans = 0, needles = false) =>
  ({ limbs, leave, low, high, leader, lift, shade, profile: outline[profile], scans, needles });
export const habits = {
  // Scanned species.
  Acer: form(11, 46, 51, 46, 0.32, 0.1, 4.2, "round", 56),
  Tilia: form(17, 57, 82, 58, 0.35, -0.15, 3.75, "tall", 33),
  Platanus: form(10, 51, 53, 32, 0.38, 0.2, 2.86, "open", 30),
  Fraxinus: form(9, 44, 38, 30, 0.5, 0.5, 3, "round", 30),
  Aesculus: form(8, 39, 35, 42, 0.34, 0.1, 3.5, "round", 30),
  Robinia: form(10, 45, 62, 52, 0.25, 0.1, 1.72, "open", 40),
  Corylus: form(23, 54, 78, 66, 0.4, -0.25, 3.5, "tall", 30),
  Sorbus: form(13, 50, 53, 46, 0.25, 0.15, 2.66, "low", 23),
  Fagus: form(17, 50, 55, 52, 0.5, 0.1, 4.5, "broad", 12),
  Betula: form(20, 64, 66, 46, 0.5, -0.3, 1.54, "open", 11),
  Carpinus: form(17, 48, 48, 36, 0.4, 0, 3.5, "round", 30),
  Liriodendron: form(10, 49, 54, 38, 0.55, 0.15, 2.07, "tall", 9),
  Prunus: form(9, 55, 55, 52, 0.2, 0.05, 2.13, "low", 30),
  // Few scans, so adjusted toward published descriptions.
  Quercus: form(12, 45, 58, 40, 0.45, 0.1, 2.6, "broad", 4),
  Gleditsia: form(8, 52, 66, 52, 0.25, 0, 1.61, "open", 4),
  Ginkgo: form(16, 53, 62, 36, 0.7, 0.2, 1.34, "tall", 5),
  // Form from published descriptions, not scans.
  "Quercus palustris": form(24, 65, 88, 42, 0.92, -0.05, 2.49, "tall"),
  Ulmus: form(6, 28, 32, 18, 0.15, -0.2, 3.14, "vase"),
  Zelkova: form(8, 28, 32, 16, 0.12, 0.35, 2.09, "vase"),
  Pyrus: form(14, 30, 32, 18, 0.55, 0.6, 2.26, "tall"),
  Liquidambar: form(20, 55, 65, 38, 0.92, 0.15, 1.59, "tall"),
  Conifer: form(30, 75, 88, 60, 0.98, 0.05, 3, "cone", 0, true),
  Pinus: form(24, 72, 82, 50, 0.95, 0.3, 1.67, "cone", 0, true),
  // Dawn redwood and bald cypress. Conifers that turn russet and drop their needles.
  Redwood: form(24, 62, 76, 45, 0.97, 0.15, 2.6, "cone", 0, true),
  // Shared forms for genera with neither scans nor their own entry.
  spreading: form(9, 48, 58, 40, 0.5, 0.1, 2.7, "broad"),
  upright: form(16, 45, 52, 32, 0.85, 0.2, 2.5, "tall"),
  open: form(8, 45, 52, 38, 0.4, 0.1, 2.5, "open"),
  small: form(7, 42, 50, 38, 0.2, 0.2, 2.8, "low"),
  rounded: form(10, 46, 50, 42, 0.5, 0.1, 3, "round"),
};
// Height of the lowest main limb on a 50 ft tree, in feet, from the same scans. A limb
// stays where it formed, so this rises only with the square root of tree height.
const firstLimb = {
  Acer: 9.7, Tilia: 12.6, Platanus: 11.2, Fraxinus: 11.6, Aesculus: 8.1, Robinia: 13.5, Corylus: 10.8, Sorbus: 9.5,
  Fagus: 7.8, Betula: 9.1, Carpinus: 6.8, Prunus: 8.4, Liriodendron: 17.5,
};
const genera = {
  Redwood: "Metasequoia Taxodium",
  Conifer: "Picea Abies Thuja Juniperus Tsuga Cedrus Taxus Chamaecyparis",
  spreading: "Celtis Catalpa Juglans Carya Salix",
  upright: "Nyssa Populus Ostrya",
  open: "Gymnocladus Styphnolobium Sophora Cladrastis",
  small: "Amelanchier Syringa Cornus Malus Cercis Magnolia Crataegus Hamamelis",
};
const byGenus = new Map(Object.entries(genera).flatMap(([k, v]) => v.split(" ").map((g) => [g, k])));
export function habitFor(scientific = "") {
  const [genus, species] = scientific.split(" "), full = genus + " " + species;
  return Object.hasOwn(habits, full) ? full : /^[A-Z]/.test(genus) && Object.hasOwn(habits, genus) ? genus : byGenus.get(genus) || "rounded";
}

export function random(seed) {
  let a = seed | 0 || 12345;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A zero between two measured slices means too few returns, not a bare gap.
export function fillProfile(p) {
  return p.map((w, i) => {
    if (w > 0) return w;
    const below = p.slice(0, i).findLast((v) => v > 0), above = p.slice(i + 1).find((v) => v > 0);
    return below && above ? (below + above) / 2 : w;
  });
}

// Limit a crown by its neighbours: 8 reaches x2, then the height of the tree
// touching each side, or 0. Written by tree-models/neighbors.py.
export function crowd(size, near) {
  if (!near) return size;
  return { ...size, spread: size.spread.map((r, i) => Math.min(r, near[i] / 2)), tops: near.slice(8) };
}

// Fill missing dimensions from the fitted diameter curves.
export function treeSize(tree, curves) {
  return crowd(ownSize(tree, curves), tree.near);
}
function ownSize(tree, curves) {
  const dbh = tree.dbh > 0 ? tree.dbh : 2;
  const at = (c) => Math.exp(c.a + c.b * Math.log(dbh));
  if (tree.source === "lidar") {
    // A sector blocked by a neighbour or a building can have no returns.
    const least = tree.radius * 0.3;
    return { dbh, height: tree.height, base: tree.base, spread: tree.spread.map((r) => Math.max(r, least)), profile: fillProfile(tree.profile) };
  }
  const height = at(curves.height);
  return { dbh, height, base: Math.min(height * 0.32, 14), spread: Array(8).fill(Math.max(1.2, at(curves.radius))), profile: null };
}

// Horizontal reach of the crown at height y toward angle a. Zero when outside.
export function reach(size, profile, y, a) {
  const t = (y - size.base) / (size.height - size.base);
  if (t < 0 || t > 1) return 0;
  const n = profile.length;
  const u = Math.min(n - 1, Math.max(0, t * n - 0.5));
  const i = Math.floor(u), f = u - i;
  let w = profile[i] * (1 - f) + profile[Math.min(n - 1, i + 1)] * f;
  // Close the crown at both ends.
  w *= Math.sqrt(Math.min(1, (1 - t) * 6, 0.35 + t * 7));
  const m = size.spread.length;
  const s = (((a / TAU) % 1) + 1) % 1 * m;
  const j = Math.floor(s) % m, g = s - Math.floor(s);
  const smooth = g * g * (3 - 2 * g);
  return w * (size.spread[j] * (1 - smooth) + size.spread[(j + 1) % m] * smooth);
}

const middle = (set) => {
  const m = [0, 0, 0];
  for (const p of set) for (let k = 0; k < 3; k++) m[k] += p[k] / set.length;
  return m;
};

// Split points into compact groups. tall weights height against direction.
function cluster(set, count, rand, tall) {
  if (set.length <= count) return set.map((p) => [p]);
  const gap = (p, q) => (p[0] - q[0]) ** 2 + ((p[1] - q[1]) * tall) ** 2 + (p[2] - q[2]) ** 2;
  // Start far apart, beginning at an end rather than the middle.
  const m = middle(set);
  const seeds = [set.reduce((a, b) => (gap(b, m) > gap(a, m) ? b : a))];
  while (seeds.length < count) {
    let best = set[0], far = -1;
    for (const p of set) {
      const d = Math.min(...seeds.map((q) => gap(p, q))) * (0.8 + 0.4 * rand());
      if (d > far) (far = d), (best = p);
    }
    seeds.push(best);
  }
  let groups;
  for (let round = 0, centers = seeds; round < 4; round++) {
    groups = centers.map(() => []);
    for (const p of set) {
      let k = 0;
      for (let i = 1; i < centers.length; i++) if (gap(p, centers[i]) < gap(p, centers[k])) k = i;
      groups[k].push(p);
    }
    groups = groups.filter((g) => g.length);
    centers = groups.map(middle);
  }
  // Coincident points can collapse into one group. Always make progress.
  return groups.length > 1 ? groups : [set.slice(0, set.length >> 1), set.slice(set.length >> 1)];
}

/**
 * Returns { x, y, z, r, parent, heir, tips, shoots, shed, rubbed }. heir continues the same limb. Node 0 is
 * the trunk base and every parent index is lower than its child's. shed counts the twig ends
 * lost to self-pruning, and rubbed counts those of them lost to rubbing.
 */
export function growTree(size, habit = "rounded", seed = 1, detail = 1) {
  const rule = typeof habit === "object" ? habit : habits[habit] || habits.rounded;
  const rand = random(seed);
  let profile = size.profile || rule.profile;
  if (size.rough) {
    const vary = random(size.rough * 13 + 5);
    profile = profile.map((w) => w * (0.74 + 0.36 * vary()));
  }
  const crown = size.height - size.base;
  const widest = Math.max(...size.spread);
  // Lengths follow tree size, so a sapling and an old oak cost about the same.
  const step = Math.max(0.1, Math.cbrt(crown * widest * widest) / 12);
  let X = [0], Y = [0], Z = [0], P = [-1];
  const add = (x, y, z, p) => (X.push(x), Y.push(y), Z.push(z), P.push(p), X.length - 1);

  // The crown center can be off the trunk. Lean the leader partway toward it.
  let cx = 0, cz = 0;
  size.spread.forEach((r, i) => {
    cx += (Math.cos((i * TAU) / size.spread.length) * r) / size.spread.length;
    cz -= (Math.sin((i * TAU) / size.spread.length) * r) / size.spread.length;
  });
  const wander = rand() * TAU, bend = Math.min(0.9, size.height * 0.014);
  const axis = (y) => {
    const t = y / size.height;
    return [cx * 0.8 * t * t + Math.sin(wander + t * 7) * bend * t, y, cz * 0.8 * t * t + Math.cos(wander + t * 5) * bend * t];
  };

  // Twig ends fill the whole crown. Shade then decides which of them survive.
  const ends = [], want = Math.round((170 + Math.min(170, size.dbh * 8)) * detail);
  const apart = Math.cbrt((crown * widest * widest * 2.2) / want) * 0.62;
  for (let tries = 0; ends.length < want && tries < want * 24; tries++) {
    const y = size.base + rand() * crown, a = rand() * TAU, d = Math.sqrt(rand()) * widest;
    const limit = reach(size, profile, y, a);
    if (d > limit) continue;
    const p = [Math.cos(a) * d, y, -Math.sin(a) * d];
    const gap = tries > want * 14 ? apart * 0.5 : apart;
    if (ends.every((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2 > gap * gap)) ends.push(p);
  }
  // A sliver of a crown can reject every sample.
  if (ends.length < 3) for (let i = 0; i < 3; i++) ends.push([Math.cos(i * 2.1) * 0.5, size.height * (0.8 + i * 0.09), Math.sin(i * 2.1) * 0.5]);

  // Main limbs. Each leaves the trunk where its measured slope meets the axis.
  const lowest = (firstLimb[habit] || 10) * Math.sqrt(size.height / 50) * (0.8 + 0.4 * rand());
  // Trees with a leader to the top, such as pin oak, hold level limbs just under the
  // foliage instead of a few rising ones from low down.
  const straight = rule.leader > 0.6;
  const fork = straight
    ? Math.max(size.height * 0.1, Math.min(size.base * 0.72, size.height * 0.32))
    : Math.min(lowest, Math.max(size.height * 0.1, size.base * 0.85));
  const top = fork + (size.height - fork) * rule.leader * 0.95;
  const limbs = Math.max(3, Math.round(rule.limbs * Math.min(1, 0.45 + size.dbh / 28)));
  const groups = cluster(ends, limbs, rand, 1 + rule.leader).map((set) => {
    const m = middle(set), [ax, , az] = axis(m[1]);
    const out = Math.hypot(m[0] - ax, m[2] - az), up = Math.max(0, (m[1] - size.base) / crown);
    const slope = (rule.low + (rule.high - rule.low) * up + (rand() - 0.5) * 16) * (Math.PI / 180);
    return { set, m, at: Math.min(top, Math.max(fork * (1 + 0.12 * rand()), m[1] - out / Math.tan(Math.max(0.15, slope)))) };
  }).sort((a, b) => a.at - b.at);
  // Space the lowest limbs out, as they rarely share one point on the trunk.
  const least = groups[0].at, stretch = !straight && top > least ? (top - fork) / (top - least) : 1;
  for (const g of groups) g.at = top - (top - g.at) * stretch;
  const ceiling = Math.max(top, fork * 1.25), room = (ceiling - fork) / (groups.length * 2.2);
  for (let i = 1; i < groups.length; i++) groups[i].at = Math.min(ceiling, Math.max(groups[i].at, groups[i - 1].at + room));

  // The trunk shifts away from each limb it gives off, so it is never a straight pole.
  let node = 0, sx = 0, sz = 0, wantX = 0, wantZ = 0;
  const climb = (to) => {
    const from = Y[node], n = Math.max(1, Math.ceil((to - from) / Math.min(step, 2.5)));
    if (to - from < 0.02) return;
    const fx = sx, fz = sz, ease = Math.min(1, (to - from) / (step * 1.5));
    for (let i = 1; i <= n; i++) {
      const [x, y, z] = axis(from + ((to - from) * i) / n), t = (i / n) * ease;
      sx = fx + (wantX - fx) * t;
      sz = fz + (wantZ - fz) * t;
      node = add(x + sx, y, z + sz, node);
    }
  };
  const last = groups.pop();
  let bottom = -1;
  for (const g of groups) {
    climb(g.at);
    // Leave the trunk at the species' angle, on the side the limb is heading for.
    const a = (rule.leave + (rand() - 0.5) * 14) * (Math.PI / 180);
    if (bottom < 0) bottom = X.length;
    const dx = g.m[0] - X[node], dz = g.m[2] - Z[node], h = Math.hypot(dx, dz) || 1;
    branch(node, [(dx / h) * Math.sin(a), Math.cos(a), (dz / h) * Math.sin(a)], g.set, 0.75, 0);
    const push = (crown * 0.3 * g.set.length) / ends.length;
    wantX = (wantX - (dx / h) * push) * 0.8;
    wantZ = (wantZ - (dz / h) * push) * 0.8;
  }
  climb(last.at);
  branch(node, [0, 1, 0], last.set, 0.7, 0);

  // One limb: bend from its first direction toward the middle of its twig ends,
  // stop partway, then let the far group carry on while the near one turns aside.
  function branch(from, dir, set, keep, depth) {
    const m = set.length === 1 ? set[0] : middle(set);
    const v = [m[0] - X[from], m[1] - Y[from], m[2] - Z[from]];
    const far = Math.hypot(...v) || 0.01;
    const go = set.length === 1 ? 1 : depth === 0 ? 0.3 + 0.16 * rand() : 0.3 + 0.24 * rand();
    const length = far * go;
    const q = v.map((c, i) => c * go + (rand() - 0.5) * length * (i === 1 ? 0.12 : 0.18));
    const l = Math.hypot(...q) || 0.01;
    const n = Math.max(2, Math.min(9, Math.round(l / (step * 0.55))));
    const pull = l * keep;
    let at = from, end = dir;
    const x = X[from], y = Y[from], z = Z[from];
    for (let i = 1; i <= n; i++) {
      // Hermite curve that starts along dir and arrives heading outward.
      const t = i / n, a = t * (1 - t) ** 2, b = t * t * (3 - 2 * t), c = t * t * (t - 1);
      const w = i < n ? step * 0.05 : 0;
      const p = [0, 1, 2].map((k) => dir[k] * pull * a * 1.6 + q[k] * (b + a * (1 - keep) + c));
      const next = add(x + p[0] + (rand() - 0.5) * w, y + p[1] + (rand() - 0.5) * w, z + p[2] + (rand() - 0.5) * w, at);
      end = [X[next] - X[at], Y[next] - Y[at], Z[next] - Z[at]];
      at = next;
    }
    const e = Math.hypot(...end) || 1;
    end = end.map((c) => c / e);
    if (set.length > 1) {
      const halves = cluster(set, 2, rand, 1).map((s) => {
        const t = middle(s).map((c, k) => c - [X[at], Y[at], Z[at]][k]), d = Math.hypot(...t) || 1;
        return { s, t: t.map((c) => c / d), along: (t[0] * end[0] + t[1] * end[1] + t[2] * end[2]) / d };
      }).sort((a, b) => b.along - a.along);
      halves.forEach((g, i) => {
        // A side branch sets off at a clear angle instead of peeling away slowly.
        const d = i ? end.map((c, k) => c * 0.1 + g.t[k] * 0.9) : end, h = Math.hypot(...d) || 1;
        branch(at, d.map((c) => c / h), g.s, i ? 0.4 : 0.7, depth + 1);
      });
      return;
    }
    // Finish each end with a small spray of twigs.
    for (let i = 0; i < 3; i++) {
      const reachOut = step * (0.45 + 0.5 * rand());
      const d = end.map((c, k) => c + (rand() - 0.5) * 1.5 + (k === 1 ? rule.lift : 0));
      const h = Math.hypot(...d) || 1;
      add(X[at] + (d[0] / h) * reachOut, Math.min(size.height, Y[at] + (d[1] / h) * reachOut), Z[at] + (d[2] / h) * reachOut, at);
    }
  }

  // Pipe model: wood area at each node follows the twigs it has ever fed. Shed
  // branches still count, because the trunk grew thick while it carried them.
  const N = 2.4;
  let area = [], heir = [];
  const measure = () => {
    const kids = new Uint16Array(X.length);
    area = new Float64Array(X.length);
    heir = new Int32Array(X.length).fill(-1);
    for (let i = X.length - 1; i > 0; i--) {
      if (!kids[i]) area[i] = 1;
      area[P[i]] += area[i];
      kids[P[i]]++;
    }
    // The heaviest child continues each limb.
    for (let i = 1; i < X.length; i++) if (heir[P[i]] < 0 || area[i] > area[heir[P[i]]]) heir[P[i]] = i;
    return kids;
  };
  let kids = measure();
  let shed = 0, rubbed = 0;
  const dead = prune();
  if (dead.some(Boolean)) {
    const to = new Int32Array(X.length).fill(-1), keep = [];
    for (let i = 0; i < X.length; i++) dead[i] ? kids[i] || shed++ : (to[i] = keep.push(i) - 1);
    [X, Y, Z] = [X, Y, Z].map((c) => keep.map((i) => c[i]));
    P = keep.map((i) => (i ? to[P[i]] : -1));
    area = Float64Array.from(keep, (i) => area[i]);
    heir = Int32Array.from(keep, (i) => (heir[i] < 0 ? -1 : to[heir[i]]));
    kids = new Uint16Array(X.length);
    for (let i = 1; i < X.length; i++) kids[P[i]]++;
  }

  // Self-pruning after Palubicki et al., "Self-organizing tree models for image
  // synthesis", 2009. Every twig casts shade on a widening patch below it. A
  // side branch is dropped when the light it gathers per twig is too low.
  function prune() {
    const cell = step * 1.5, gone = new Uint8Array(X.length), tip = [];
    for (let i = 1; i < X.length; i++) if (!kids[i]) tip.push(i);
    const wide = Math.ceil((widest * 1.3) / cell) + 5, n = 2 * wide + 1, high = Math.ceil((size.height * 1.1) / cell) + 2;
    const spot = (i) => [Math.round(X[i] / cell) + wide, Math.max(0, Math.round(Y[i] / cell)), Math.round(Z[i] / cell) + wide];
    // Leaf layers over the crown's footprint: denser on shade-tolerant trees.
    const layers = 1.6 + 0.75 * rule.shade, footprint = Math.PI * size.spread.reduce((s, r) => s + r * r, 0) / size.spread.length;
    const leaf = (layers * footprint) / tip.length / (cell * cell);
    // Light a branch needs, as a share of full sun. Tolerance 1.6 needs about
    // 31%, 4.2 about 9%. The ranking is published. This scale is our choice.
    const least = 0.7 * Math.exp(-0.5 * rule.shade);
    let light, live;
    // The scans show the lowest limb after pruning, so that one is kept.
    // Three rounds, because each loss lets light through to the branches below.
    for (let round = 0; round < 3; round++) {
      const grid = new Float32Array(n * n * high);
      for (const i of tip) {
        if (gone[i]) continue;
        const [a, h, c] = spot(i);
        if (h > 0 && h < high && a > 0 && a < n - 1 && c > 0 && c < n - 1) grid[((h - 1) * n + a) * n + c] += leaf;
      }
      // Pass each layer's shade down, spreading it one cell sideways.
      for (let h = high - 1; h > 0; h--)
        for (let u = 1; u < n - 1; u++)
          for (let w = 1; w < n - 1; w++) {
            const dark = grid[(h * n + u) * n + w];
            if (!dark) continue;
            const below = ((h - 1) * n + u) * n + w;
            grid[below] += dark * 0.4;
            for (const k of [1, -1, n, -n]) grid[below + k] += dark * 0.15;
          }
      light = new Float32Array(X.length);
      live = new Uint16Array(X.length);
      for (let i = X.length - 1; i > 0; i--) {
        if (gone[i]) continue;
        if (!kids[i]) {
          const [a, h, c] = spot(i);
          light[i] = Math.exp(-0.5 * (grid[(Math.min(high - 1, h) * n + Math.min(n - 1, Math.max(0, a))) * n + Math.min(n - 1, Math.max(0, c))] || 0));
          // A neighbour's crown darkens the side facing it, more so lower down.
          if (size.tops) {
            const k = Math.round((Math.atan2(-Z[i], X[i]) / TAU + 1) * 8) % 8, d = Math.min(1, Math.hypot(X[i], Z[i]) / size.spread[k]);
            light[i] *= Math.exp(-1.6 * d * Math.min(1, Math.max(0, (size.tops[k] - Y[i]) / (size.height * 0.5))));
          }
          live[i] = 1;
        }
        light[P[i]] += light[i];
        live[P[i]] += live[i];
      }
      let lost = 0;
      for (let i = 1; i < X.length; i++) {
        if (gone[i]) continue;
        if (gone[P[i]] || (heir[P[i]] !== i && i !== bottom && live[i] > 2 && live[i] < live[0] * 0.3 && light[i] < least * live[i])) (gone[i] = 1), lost++;
      }
      if (!lost) break;
    }
    rub(gone, light, live);
    // A limb that lost most of its twigs would be a bare arm. It dies back too.
    const left = new Uint16Array(X.length);
    for (let i = X.length - 1; i > 0; i--) if (!gone[i]) {
      if (!kids[i]) left[i] = 1;
      left[P[i]] += left[i];
    }
    for (let i = 1; i < X.length; i++) if (gone[P[i]] || (heir[P[i]] !== i && area[i] > 3 && left[i] < area[i] * 0.4)) gone[i] = 1;
    return gone;
  }

  // Branches that cross and touch wear each other down in the wind. Where two
  // do, drop the one gathering less light. Fine twigs may tangle, so skip them.
  function rub(gone, light, live) {
    const base = new Int32Array(X.length), wood = [], cells = new Map(), cell = step * 1.2;
    for (let i = 1; i < X.length; i++) {
      base[i] = heir[P[i]] === i ? base[P[i]] : i;
      if (!gone[i] && area[i] > 3) wood.push(i);
    }
    const mid = (i) => [X, Y, Z].map((c) => Math.floor((c[i] + c[P[i]]) / 2 / cell) + 512);
    const thick = (i) => (size.dbh / 24) * (area[i] / area[0]) ** (1 / N);
    const between = (i, j) => Math.hypot(X[i] - X[j], Y[i] - Y[j], Z[i] - Z[j]);
    const sway = step * 0.04, hits = [];
    for (const i of wood) {
      const [a, b, c] = mid(i);
      for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) for (let w = c - 1; w <= c + 1; w++)
        for (const j of cells.get((u * 1024 + v) * 1024 + w) || []) {
          if (base[i] === base[j]) continue;
          // Wood always meets where a branch joins. Only count contact beyond that.
          const near = step * 1.2;
          if (between(i, P[base[j]]) < near || between(j, P[base[i]]) < near) continue;
          if (segments(i, j) < thick(i) + thick(j) + sway) hits.push([i, j]);
        }
      const key = (a * 1024 + b) * 1024 + c;
      cells.has(key) ? cells.get(key).push(i) : cells.set(key, [i]);
    }
    const drop = new Uint8Array(X.length), fell = (i) => {
      for (let k = i; k > 0; k = P[base[k]]) if (drop[base[k]]) return true;
      return false;
    };
    for (const [i, j] of hits) {
      if (fell(i) || fell(j)) continue;
      const weak = light[base[i]] < light[base[j]] ? base[i] : base[j];
      // Losing a major limb would open a hole that the measured crown does not show.
      if (weak && weak !== bottom && live[weak] < live[0] * 0.06) drop[weak] = 1;
    }
    for (let i = 1; i < X.length; i++) {
      if (gone[i] || !(drop[i] || gone[P[i]])) continue;
      gone[i] = 1;
      if (!kids[i]) rubbed++;
    }
  }

  // Shortest distance between two pieces of wood, each running from parent to node.
  function segments(i, j) {
    const p = P[i], q = P[j];
    const d1 = [X[i] - X[p], Y[i] - Y[p], Z[i] - Z[p]], d2 = [X[j] - X[q], Y[j] - Y[q], Z[j] - Z[q]], r = [X[p] - X[q], Y[p] - Y[q], Z[p] - Z[q]];
    const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], fit = (v) => Math.min(1, Math.max(0, v));
    const a = dot(d1, d1) || 1e-9, e = dot(d2, d2) || 1e-9, b = dot(d1, d2), c = dot(d1, r), f = dot(d2, r), m = a * e - b * b;
    let s = m > 1e-9 ? fit((b * f - c * e) / m) : 0;
    const t = fit((b * s + f) / e);
    s = fit((b * t - c) / a);
    return Math.hypot(...r.map((v, k) => v + d1[k] * s - d2[k] * t));
  }

  const count = X.length;
  // Ease the joint at each fork.
  for (let i = 1; i < count; i++) {
    const h = heir[i], p = P[i];
    if (h < 0) continue;
    for (const c of [X, Y, Z]) c[i] = c[i] * 0.5 + (c[p] + c[h]) * 0.25;
  }
  const r = new Float32Array(count);
  const trunk = size.dbh / 24;
  const tip = Math.min(0.02, trunk * 0.12);
  // The skeleton stops well short of real twigs, so taper each last run to a point.
  const left = new Uint16Array(count);
  for (let i = count - 1; i > 0; i--) left[P[i]] = Math.max(left[P[i]], left[i] + 1);
  for (let i = 0; i < count; i++) {
    r[i] = Math.max(tip, trunk * (area[i] / area[0]) ** (1 / N) * Math.min(1, 0.4 + left[i] / 6));
    // Diameter is recorded 4.5 ft up. Flare the root collar below it.
    const flare = Math.min(3, 1 + size.dbh / 12);
    if (Y[i] < flare && P[i] < 1) r[i] *= 1 + 0.42 * (1 - Y[i] / flare) ** 2;
  }
  // Swell each limb where it joins, as a branch collar does.
  for (let i = 1; i < count; i++) {
    const p = P[i];
    if (heir[p] === i || r[i] < 0.05) continue;
    for (let k = i; k >= 0; k = heir[k]) {
      const out = Math.hypot(X[k] - X[p], Y[k] - Y[p], Z[k] - Z[p]) - r[p];
      if (out > r[i] * 5) break;
      r[k] = Math.min(r[p], r[k] * (1 + 0.45 * Math.exp(-Math.max(0, out) / (r[i] * 1.6))));
    }
  }
  const tips = [];
  for (let i = 1; i < count; i++) if (!kids[i]) tips.push(i);
  // Points along the last runs, where a leafy shoot also carries leaves.
  const shoots = [];
  for (let i = 1; i < count; i++) if (kids[i] && area[i] <= 3) shoots.push(i);
  return { x: Float32Array.from(X), y: Float32Array.from(Y), z: Float32Array.from(Z), r, parent: Int32Array.from(P), heir, tips, shoots, shed, rubbed };
}
