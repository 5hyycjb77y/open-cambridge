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
// Green wood by genus: weight relative to water, then stiffness in million psi. Means for
// the common species here, from Table 5-3b of the USDA Wood Handbook, chapter 5, 2021.
// Zelkova borrows elm, dawn redwood borrows bald cypress and the last entry is a middle value.
const greenWood = {
  Acer: [0.5, 1.29], Tilia: [0.32, 1.04], Platanus: [0.46, 1.06], Fraxinus: [0.54, 1.42], Robinia: [0.66, 1.85], Fagus: [0.56, 1.38],
  Betula: [0.52, 1.34], Liriodendron: [0.4, 1.22], Prunus: [0.47, 1.31], Quercus: [0.6, 1.4], "Quercus palustris": [0.58, 1.32],
  Gleditsia: [0.6, 1.29], Ulmus: [0.46, 1.11], Zelkova: [0.46, 1.11], Liquidambar: [0.46, 1.2], Pinus: [0.38, 1.14], Redwood: [0.42, 1.18],
  other: [0.5, 1.25],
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
// Leaf layers over the ground a crown covers. Trees that tolerate shade hold more.
export const leafLayers = (rule) => 1.6 + 0.75 * rule.shade;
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

// Ready six measured widths for drawing. A zero between two of them means too few
// returns, not a bare gap. Each rests on few returns, so smooth them, and keep a
// crown from pinching in between two wide parts.
export function fillProfile(p) {
  const full = p.map((w, i) => {
    if (w > 0) return w;
    const below = p.slice(0, i).findLast((v) => v > 0), above = p.slice(i + 1).find((v) => v > 0);
    return below && above ? (below + above) / 2 : w;
  });
  // One empty slice at the top is a thin tip.
  const n = full.length;
  if (!(full[n - 1] > 0) && full[n - 2] > 0) full[n - 1] = full[n - 2] * 0.6;
  const smooth = full.map((w, i) => (w > 0 ? 0.5 * w + 0.25 * (full[i - 1] || w) + 0.25 * (full[i + 1] || w) : w));
  return smooth.map((w, i) => (i && i < p.length - 1 ? Math.max(w, 0.92 * Math.min(Math.max(...smooth.slice(0, i)), Math.max(...smooth.slice(i + 1)))) : w));
}

// Lidar meets treetops first, so two or more empty slices at the top are not crown.
// The height then came from a stray return, such as a wire. Draw only up to the crown
// that was seen, with the six widths spread over that height.
export function crownTop(height, base, p) {
  const n = p.length, seen = p.findLastIndex((w) => w > 0) + 1;
  if (!seen || seen > n - 2) return { height, profile: fillProfile(p) };
  const at = (u) => p[Math.min(seen - 1, Math.floor(u))];
  return { height: base + ((height - base) * seen) / n, profile: fillProfile(p.map((_, i) => at(((i + 0.5) * seen) / n))) };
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
    return { dbh, base: tree.base, spread: tree.spread.map((r) => Math.max(r, least)), ...crownTop(tree.height, tree.base, tree.profile) };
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
  // A straight leader keeps short side twigs right up to its tip.
  if (rule.leader > 0.6) for (let i = 0; i < 6; i++) {
    const y = size.base + crown * (0.8 + i * 0.03), a = i * 2.4 + seed, d = reach(size, profile, y, a) * 0.8;
    ends.push([Math.cos(a) * d + cx * 0.6, y, cz * 0.6 - Math.sin(a) * d]);
  }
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
    : Math.min(Math.max(size.height * 0.1, size.base * 0.85), Math.max(lowest, Math.min(lowest * 1.35, size.base + crown * 0.15 - (widest * 0.9) / Math.tan((rule.low * Math.PI) / 180))));
  // Under a narrow, high crown a low limb could only run up beside the trunk, so the
  // last term above starts it up to a third higher.
  const top = fork + (size.height - fork) * rule.leader * 0.95;
  const limbs = Math.max(3, Math.round(rule.limbs * Math.min(1, 0.45 + size.dbh / 28)));

  // An old tree was once a young one. Size runs from 0 to 1 as the tree grows to
  // today's crown. born holds the size at which each piece of wood appeared.
  // The end of a shoot has three terminal sprays that never
  // carry another branch. Keep them off the next wood search.
  const forks = [];
  const stem = new Set([0]), born = [0], length = [0], main = [0], way = [[0, 1, 0]];
  // main numbers the main limb each piece belongs to. 0 is the trunk.
  let limbNumber = 0;
  const put = (x, y, z, p, size) => {
    const dx = x - X[p], dy = y - Y[p], dz = z - Z[p], l = Math.hypot(dx, dy, dz) || 0.01;
    if (size <= 1 && y >= fork) forks.push(X.length);
    born.push(size);
    main.push(main[p] || limbNumber);
    length.push(length[p] + l);
    way.push([dx / l, dy / l, dz / l]);
    return add(x, y, z, p);
  };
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
      stem.add((node = put(x + sx, y, z + sz, node, y / size.height)));
    }
  };
  // Where a limb leaving here toward angle a ends today: the point on the edge of
  // the crown that best fits its species' slope.
  const aim = (a, slope) => {
    let best = null, miss = Infinity;
    // A limb from well below the foliage climbs into it, not just to its lower edge.
    for (let u = 0.04 + 0.4 * Math.max(0, 1 - Y[node] / size.base); u < 0.97; u += 0.04) {
      const y = size.base + crown * u, d = reach(size, profile, y, a) * 0.94;
      const p = [Math.cos(a) * d, y, -Math.sin(a) * d], out = Math.hypot(p[0] - X[node], p[2] - Z[node]);
      const off = Math.abs((Math.atan2(out, y - Y[node]) * 180) / Math.PI - slope);
      if (off < miss) (miss = off), (best = p);
    }
    return best;
  };
  // Grow one shoot from a node, starting along dir. Limbs also wander a little.
  const shoot = (from, dir, to, keep, last, sway) => {
    const q = [to[0] - X[from], to[1] - Y[from], to[2] - Z[from]], l = Math.hypot(...q) || 0.01;
    const n = Math.max(2, Math.min(16, Math.round(l / (step * 0.6)))), x = X[from], y = Y[from], z = Z[from], first = born[from];
    const turn = rand() * TAU, wave = l * sway;
    let at = from;
    for (let i = 1; i <= n; i++) {
      // Hermite curve that starts along dir and arrives heading outward.
      const t = i / n, a = t * (1 - t) ** 2, b = t * t * (3 - 2 * t), c = t * t * (t - 1);
      const w = Math.sin(t * Math.PI) * wave, along = b + a * (1 - keep) + c;
      const px = dir[0] * l * keep * a * 1.6 + q[0] * along;
      const py = dir[1] * l * keep * a * 1.6 + q[1] * along;
      const pz = dir[2] * l * keep * a * 1.6 + q[2] * along;
      const jog = i < n ? step * 0.07 : 0;
      at = put(x + px + Math.sin(turn + t * 5) * w + (rand() - 0.5) * jog, y + py + Math.sin(turn * 2 + t * 6) * w * 0.7 + (rand() - 0.5) * jog,
        z + pz + Math.cos(turn + t * 4) * w + (rand() - 0.5) * jog, at, first + (last - first) * t);
    }
    return at;
  };
  // lead marks each limb's own axis, which side branches rarely overtake.
  let limbCount = 0;
  const lead = new Set();
  const limb = (a, leave, slope) => {
    const to = aim(a, slope), rise = Math.atan2(Math.hypot(to[0] - X[node], to[2] - Z[node]), to[1] - Y[node]);
    // Limbs bend outward with age, so they never start flatter than they end.
    const l = Math.min((leave * Math.PI) / 180, rise + 0.1);
    limbNumber = ++limbCount;
    const first = X.length;
    shoot(node, [Math.cos(a) * Math.sin(l), Math.cos(l), -Math.sin(a) * Math.sin(l)], to, 0.8, 1, 0.022);
    for (let i = first; i < X.length; i++) lead.add(i);
    limbNumber = 0;
  };
  // The lowest limb is the oldest, and heads for the widest side of the crown.
  let bottom = -1, around = (size.spread.indexOf(widest) * TAU) / size.spread.length - 2.4 + (rand() - 0.5) * 0.4;
  // Limbs form one after another as the leader climbs, each on a fresh side.
  const crowned = rule.leader > 0.85 ? 1 : 3, along = Math.max(1, limbs - crowned);
  for (let i = 0; i < along; i++) {
    const t = (i + (i ? (rand() - 0.5) * 0.7 : 0)) / along;
    climb(fork + (top - fork) * t);
    if (bottom < 0) bottom = X.length;
    around += 2.4 + (rand() - 0.5) * 0.7;
    const up = (Y[node] - fork) / (size.height - fork);
    limb(around, rule.leave + (rand() - 0.5) * 14, rule.low + (rule.high - rule.low) * Math.min(1, up * 1.6) + (rand() - 0.5) * 12);
    wantX = (wantX - (Math.cos(around) * Math.min(crown, widest) * 0.3) / limbs) * 0.8;
    wantZ = (wantZ + (Math.sin(around) * Math.min(crown, widest) * 0.3) / limbs) * 0.8;
  }
  climb(top);
  // The leader carries on to the treetop. Where it gives way early, others match it.
  const crest = X.length;
  shoot(node, [0, 1, 0], [axis(size.height)[0], size.height * 0.98, axis(size.height)[2]], 0.6, 1, 0.03);
  for (let i = crest; i < X.length; i++) lead.add(i);
  for (let i = 1; i < crowned; i++) limb((around += 2.6), rule.high * 0.6, rule.high * 0.8);

  // Twigs, oldest first. An end appeared when the young crown, the same shape but
  // smaller, first reached it. It joins the wood that was there at the time.
  const branches = X.length;
  const young = { ...size, base: Math.min(size.base, size.height * 0.2) };
  const age = (p) => {
    const d = Math.hypot(p[0], p[2]), a = Math.atan2(-p[2], p[0]);
    let lo = Math.min(1, p[1] / size.height), hi = 1;
    for (let i = 0; i < 5; i++) {
      const t = (lo + hi) / 2;
      d / t <= reach(young, profile, p[1] / t, a) ? (hi = t) : (lo = t);
    }
    return hi;
  };
  for (const { p, t } of ends.map((p) => ({ p, t: age(p) })).sort((a, b) => a.t - b.t)) {
    let at = 0, least = Infinity;
    // Which way the crown was growing here, and how far it grew in total.
    // Mostly along the species' limb slope, and partly straight out from the fork.
    const out = Math.hypot(p[0], p[2]) || 0.01, far = Math.hypot(out, p[1] - fork * 0.7) || 1;
    const slope = ((rule.low + ((rule.high - rule.low) * Math.max(0, p[1] - size.base)) / crown) * Math.PI) / 180;
    const own = ((0.7 + 0.28 * rule.leader) * out) / (out + widest * 0.15);
    const side = ((1 - own) * out) / far + own * Math.sin(slope), f = [(p[0] / out) * side, ((1 - own) * (p[1] - fork * 0.7)) / far + own * Math.cos(slope), (p[2] / out) * side];
    for (let j = 0; j < forks.length; j++) {
      const i = forks[j];
      if (born[i] > t) continue;
      const dx = p[0] - X[i], dy = p[1] - Y[i], dz = p[2] - Z[i], d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > least * least) continue;
      const d = Math.sqrt(d2) || 0.01, w = way[i];
      // Shoots grow only so fast. Wood that is too young could not have got here in
      // time, which stops twigs creeping around the outside of the crown.
      const late = Math.max(0, born[i] + (0.75 * d) / far - t - 0.02);
      // Prefer near wood that points this way, outward growth and short routes to the root.
      const cost = d * (1.9 - (0.45 * (dx * w[0] + dy * w[1] + dz * w[2]) + 0.45 * (dx * f[0] + dy * f[1] + dz * f[2])) / d)
        + 0.1 * length[i] + late * far * 5 + (i < branches && stem.has(i) ? step * (straight ? 0.4 : 2.5) : 0);
      // The lowest limb had the space to itself first, so it holds more of the crown,
      // except under a straight leader, which outgrows every limb.
      const claim = (main[i] === 1 && !straight ? cost * 0.9 : cost) * (i < branches && lead.has(i) ? 0.8 : 1);
      if (claim < least) (least = claim), (at = i);
    }
    const to = [p[0] - X[at], p[1] - Y[at], p[2] - Z[at]], l = Math.hypot(...to) || 0.01;
    // Leave at a clear angle, then follow the light out.
    const d = way[at].map((c, k) => c * 0.45 + (to[k] / l) * 0.75), h = Math.hypot(...d) || 1;
    const end = shoot(at, d.map((c) => c / h), p, 0.5, t, 0.02);
    // Finish with a small spray of twigs. They are never joined by later growth.
    for (let i = 0; i < 3; i++) {
      const reachOut = step * (0.45 + 0.5 * rand());
      const v = way[end].map((c, k) => c + (rand() - 0.5) * 1.1 + (k === 1 ? rule.lift : 0)), m = Math.hypot(...v) || 1;
      put(X[end] + (v[0] / m) * reachOut, Math.min(size.height, Y[end] + (v[1] / m) * reachOut), Z[end] + (v[2] / m) * reachOut, end, 2);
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
    // The heaviest child continues each limb, with a preference for the trunk
    // and for the limb's own axis.
    const rank = (i) => area[i] * (stem.has(i) ? 6 : lead.has(i) ? 2.5 : 1);
    for (let i = 1; i < X.length; i++) if (heir[P[i]] < 0 || rank(i) > rank(heir[P[i]])) heir[P[i]] = i;
    return kids;
  };
  let kids = measure();
  let shed = 0, rubbed = 0;
  const dead = prune();
  if (dead.some(Boolean)) {
    const to = new Int32Array(X.length).fill(-1), keep = [];
    for (let i = 0; i < X.length; i++) dead[i] ? kids[i] || shed++ : (to[i] = keep.push(i) - 1);
    [X, Y, Z] = [X, Y, Z].map((c) => keep.map((i) => c[i]));
    const P0 = P;
    P = keep.map((i) => (i ? to[P0[i]] : -1));
    // Wood added for a lost branch counts for less, since limbs keep growing after it.
    const held = new Float64Array(dead.length);
    for (let i = dead.length - 1; i > 0; i--) {
      if (dead[i]) dead[P0[i]] || (held[P0[i]] += area[i] * 0.35);
      else held[P0[i]] += held[i] = held[i] || 1;
    }
    held[0] ||= 1;
    area = Float64Array.from(keep, (i) => held[i]);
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
    const layers = leafLayers(rule), footprint = Math.PI * size.spread.reduce((s, r) => s + r * r, 0) / size.spread.length;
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
            const side = dark * 0.15;
            grid[below + 1] += side;
            grid[below - 1] += side;
            grid[below + n] += side;
            grid[below - n] += side;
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
    // A limb that lost most of its twigs would be a bare arm. It dies back too, and
    // so does a whip that never found room to branch. Limbs near the top are young
    // and small by nature, so they stay.
    const left = new Uint16Array(X.length), end = Float64Array.from(length);
    for (let i = X.length - 1; i > 0; i--) if (!gone[i]) {
      if (!kids[i]) left[i] = 1;
      left[P[i]] += left[i];
      if (heir[P[i]] === i) end[P[i]] = end[i];
    }
    const whip = (i) => (stem.has(P[i]) && Y[i] < size.base + crown * 0.5 && area[i] < area[0] * (i === bottom ? 0.05 : 0.02))
      || (left[i] <= 6 && end[i] - length[P[i]] > step * 5);
    for (let i = 1; i < X.length; i++) if (gone[P[i]] || (heir[P[i]] !== i && ((area[i] > 3 && left[i] < area[i] * 0.4) || whip(i)))) gone[i] = 1;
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
    const radius = new Float64Array(X.length);
    const thick = (i) => radius[i] ||= (size.dbh / 24) * (area[i] / area[0]) ** (1 / N);
    const close = (i, j) => {
      const x = X[i] - X[j], y = Y[i] - Y[j], z = Z[i] - Z[j];
      return x * x + y * y + z * z < cell * cell;
    };
    const sway = step * 0.04, hits = [];
    for (const i of wood) {
      const [a, b, c] = mid(i);
      for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) for (let w = c - 1; w <= c + 1; w++) {
        const neighbours = cells.get((u * 1024 + v) * 1024 + w);
        if (!neighbours) continue;
        for (const j of neighbours) {
          if (base[i] === base[j]) continue;
          // Wood always meets where a branch joins. Only count contact beyond that.
          if (close(i, P[base[j]]) || close(j, P[base[i]])) continue;
          if (segments(i, j) < thick(i) + thick(j) + sway) hits.push([i, j]);
        }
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
    return Math.hypot(r[0] + d1[0] * s - d2[0] * t, r[1] + d1[1] * s - d2[1] * t, r[2] + d1[2] * s - d2[2] * t);
  }

  const count = X.length;
  // Ease the elbows out of each limb.
  for (let pass = 0; pass < 3; pass++)
    for (let i = 1; i < count; i++) {
      const h = heir[i], p = P[i];
      if (h < 0) continue;
      for (const c of [X, Y, Z]) c[i] = c[i] * 0.5 + (c[p] + c[h]) * 0.25;
    }
  const r = new Float32Array(count);
  const trunk = size.dbh / 24;
  const tip = Math.min(0.02, trunk * 0.12);
  // At each fork the pipe model shares out the wood. Between forks a real limb also feeds
  // many small side twigs that are not drawn, so it thins with the distance left to its tip.
  // With this power, limbs come near the 1.5 that keeps the bend alike at any size.
  const long = new Float64Array(count), span = new Float64Array(count);
  const seg = (i) => Math.hypot(X[i] - X[P[i]], Y[i] - Y[P[i]], Z[i] - Z[P[i]]);
  for (let i = count - 1; i > 0; i--) {
    span[i] = seg(i);
    long[P[i]] = Math.max(long[P[i]], long[i] + span[i]);
  }
  r[0] = trunk;
  for (let i = 1; i < count; i++) {
    const p = P[i], far = long[i] + step, thin = Y[i] < 4.5 ? 1 : (far / (far + span[i])) ** 0.5;
    r[i] = Math.max(tip, r[p] * (area[i] / area[p]) ** (1 / N) * thin);
  }
  for (let i = 0; i < count; i++) {
    // Diameter is recorded 4.5 ft up. Flare the root collar below it.
    const flare = Math.min(3, 1 + size.dbh / 12);
    if (Y[i] < flare && P[i] < 1) r[i] *= 1 + 0.42 * (1 - Y[i] / flare) ** 2;
  }
  // Wood tapers between forks too, not in one step at each.
  for (let pass = 0; pass < 3; pass++)
    for (let i = 1; i < count; i++) if (Y[i] > 6 && heir[i] >= 0 && heir[P[i]] === i) r[i] = r[i] * 0.4 + (r[P[i]] + r[heir[i]]) * 0.3;
  for (let i = 1; i < count; i++) r[i] = Math.min(r[i], r[P[i]]);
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
  sag();
  // Points along the last runs, where a leafy shoot also carries leaves.
  const shoots = [];
  for (let i = 1; i < count; i++) if (kids[i] && area[i] <= 3) shoots.push(i);

  // Bend every limb under its own wood and leaves, as a beam held at the trunk. Loads go on
  // in quarters, since a limb that has dropped is pulled down with less leverage. The trunk
  // stays put: it was measured under load, and new wood keeps it upright.
  function sag() {
    const [heavy, stiff] = greenWood[habit] || greenWood.other;
    // Pounds per cubic foot with 80% water, and pounds per square foot of bending stiffness.
    const wood = heavy * 1.8 * 62.4, E = stiff * 144e6;
    // A leaf and its twiglet weigh about 0.05 lb per square foot of leaf.
    const leaf = (0.05 * leafLayers(rule) * Math.PI * size.spread.reduce((t, v) => t + v * v, 0)) / size.spread.length;
    // Leaves hang all along the thin wood, not only at its ends.
    const leafy = (i) => (r[i] < 0.08 || !kids[i] ? span[i] : 0);
    let shoots = 0;
    for (let i = 1; i < count; i++) shoots += leafy(i);
    // Wood under load for years keeps bending, to about three times its first bend. Twigs
    // are too young for that, and their new growth turns up to the light.
    const set = (thick) => 0.5 + 2.5 * Math.min(1, thick / 0.15), fixed = new Uint8Array(count), before = X.map((x, i) => Math.hypot(x, Z[i]));
    for (let i = 0; i >= 0; i = heir[i]) fixed[i] = 1;
    // Radius, stiffness and wood properties are the same in each
    // round. Only the mass distribution and segment lengths change.
    const stiffness = new Float64Array(count), settle = new Float64Array(count);
    for (let i = 1; i < count; i++) if (!fixed[i]) {
      const thick = (r[i] + Math.min(r[P[i]], r[i] * 1.3)) / 2;
      stiffness[i] = E * Math.PI * thick ** 4 / 4;
      settle[i] = set(thick);
    }
    const m = new Float64Array(count), mx = new Float64Array(count), mz = new Float64Array(count);
    const ax = new Float64Array(count), az = new Float64Array(count);
    for (let round = 0; round < 4; round++) {
      m.fill(0), mx.fill(0), mz.fill(0);
      for (let i = count - 1; i > 0; i--) {
        // Mass and bending use the same segment before it rotates. Measure
        // it once per round, retaining the original order of the rotations.
        if (round) span[i] = seg(i);
        const p = P[i], own = Math.PI * r[i] * r[i] * span[i] * wood + (leaf * leafy(i)) / shoots;
        m[i] += own, mx[i] += own * X[i], mz[i] += own * Z[i];
        m[p] += m[i], mx[p] += mx[i], mz[p] += mz[i];
      }
      const x = X.slice(), y = Y.slice(), z = Z.slice();
      for (let i = 1; i < count; i++) {
        if (fixed[i]) continue;
        const p = P[i], dx = x[i] - x[p], dy = y[i] - y[p], dz = z[i] - z[p];
        // Turn per piece = load x leverage x length / stiffness, about a level axis.
        const k = (settle[i] * span[i]) / stiffness[i] / 4;
        ax[i] = ax[p] + (mz[i] - m[i] * (z[i] + z[p]) / 2) * k;
        az[i] = az[p] - (mx[i] - m[i] * (x[i] + x[p]) / 2) * k;
        const a = Math.hypot(ax[i], az[i]);
        let v = [dx, dy, dz];
        if (a > 1e-6) {
          const u = ax[i] / a, w = az[i] / a, c = Math.cos(a), n = Math.sin(a), dot = (u * dx + w * dz) * (1 - c);
          v = [dx * c - w * dy * n + u * dot, dy * c + (w * dx - u * dz) * n, dz * c + u * dy * n + w * dot];
        }
        X[i] = X[p] + v[0], Y[i] = Y[p] + v[1], Z[i] = Z[p] + v[2];
      }
    }
    // The measured crown already hung under its load, so bending cannot make it wider.
    for (let i = 1; i < count; i++) {
      const out = Math.hypot(X[i], Z[i]), most = Math.max(before[i], reach(size, [1], size.base + crown / 2, Math.atan2(-Z[i], X[i])));
      if (out > most) (X[i] *= most / out), (Z[i] *= most / out);
    }
  }
  return { x: Float32Array.from(X), y: Float32Array.from(Y), z: Float32Array.from(Z), r, parent: Int32Array.from(P), heir, tips, shoots, shed, rubbed };
}
