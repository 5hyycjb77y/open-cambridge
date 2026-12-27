import { axis, point, sign } from "./junctions.mjs";

const layouts = {
  hampshire: { N: [247, -29, -11], E: [245, -9, 45.5], S: [246, 27.5, 9.5], W: 248 },
  "broadway-trowbridge": { E: [414, -10.5, 29], W: 412, S: [15, 11, 6.6, 10.1] },
  "broadway-fayette": { S: 239, E: 238, W: 129 },
  "broadway-inman": { N: [133, 3.5, -35], E: 131, W: 132 },
  "broadway-prospect": { N: [137, -35, -21], E: [136, -10, 33], S: 240, W: [135, 19.5, -39.5] },
  "broadway-columbia": { N: [96, -34, -33], E: 94, S: [232, 30, 28.5], W: 95 },
  "broadway-windsor": { N: [90, -31, -22], E: 230, S: [231, 29.5, 27.5], W: 89 },
  cambridge: { N: [244, -36.5, -30], S: 56, E: 241, W: [243, 16.5, -31.5] },
  "cambridge-webster": { E: 233, S: 51, W: 234, N: [-24, -28, -4.8, -29.6] },
  "broadway-hampshire": { N: 218, S: 214, E: [220, -23.7, 36.6], W: [216, 19.1, -45.2] },
  "broadway-portland": { N: [81, -33.5, -17.5], E: 80, S: [221, 36.5, 25.5], W: [222, 17.5, -37.5] },
  "kirkland-quincy": { E: 668, S: [670, 3, 26], W: 669 },
  "j31094_-15454": { N: 255, S: [252, -89.2, -17.5], E: 265, W: [59, -32, 60.9, -17.9] },
  "j54859_-42287": { N: 228, W: 213, S: 212, E: 229 },
  "j64650_-41555": { E: 176, N: [147, -43, 10.5], W: [150, -43, 10.5], S: [25, 5, 47.1, -39.1] },
  "j94904_-26273": { E: 67, W: [71, 53, -38], N: [-32, -21, -24.3, -20.3], S: [40, 27, 7.4, 32.2] },
  "j80208_-44414": { N: 193, S: 23, E: 20, W: 24 },
  "j91566_-46310": { E: [2, -42.7, 47.7], N: [162, -23.7, -53.3], S: [3, 32.8, 42.3], W: [160, 47, -46] },
  "j94076_-31303": { E: 49, W: 48, N: [23, -10, 17.6, -4.1] },
  "j46585_-64708": { E: [343, -3.2, 36.8], N: 344, S: 340, W: 346 },
  "j87024_-24913": { S: 64, W: 62, N: 60, E: [-25, 31, -28.8, 10] },
  "j-19248_-10431": { N: 702, W: 725 },
  "j-46841_21266": { N: [595, -42.6, -9.5], S: 590, W: [36, -41, 41.2, -31.3] },
  "j21876_-45070": { N: 114, S: 111, E: [113, -5.6, 38.4], W: 116 },
  "j-10987_-25166": { N: 380, W: 379 },
  "j-2354_-28705": { E: 405, S: [30, 18, 22.2, 15.6] },
  "j-65180_83418": { E: 555, W: 558, N: 471, S: 556 },
  "j-20943_39979": { W: 619, E: 611, N: [-36, 7, -31.8, 27.8] },
  "j-122279_46665": { W: 489, E: [494, -47.3, 57.3], N: [-5, -60, 6.7, -57], S: [-4, 85, -11.7, 83] },
  "j-97238_-11363": { N: [581, -4, -29], E: 568, W: 570 },
  "j-3454_-28725": { S: 406, W: 378 },
  "j-21894_-19789": { S: [734, 1.5, 41.8], W: 737 },
  "j61298_-47739": { N: 175, S: 170, W: [40, -81, 61.1, -38.9] },
  "j75075_-55412": { W: 143, E: [145, -19.1, 58], N: 188 },
  "j29189_-15071": { W: 249, E: [-25, 52, -31.4, 12.3], N: [24.6, -28.8, -7.8, -18] },
};

const supports = {
  "j-91991_40369": [
    [-26, 47, ["E", -20.7, 20.5], ["E", -18.7, 10.7], ["W", -18, 6.8], ["W", -16, -3]],
    [-7, -27, ["N"]],
  ],
  "j-50143_-12136": [
    [-34.8, 28.9, ["E", -36, 13.9], ["E"]],
    [35.3, -22.9, ["W", 39.5, -8.2], ["W"]],
    [-7.7, -20.5, ["N"]],
    [2.3, -21.3, ["N"]],
  ],
  "j-91150_-10223": [
    [-22.2, -36.7, ["W", -23.7, -21.7], ["E", -24.8, -11.7], ["N"]],
    [-30.7, -32.1, ["N"]],
  ],
  "broadway-ellery": [
    [25.1, -34.4, ["W", 29.1, -26.9], ["W", 32.6, -20.2], ["E", 34, -17.6]],
    [-17.5, 36.6, ["E"]],
    [-38.2, -3, ["E"]],
    [-0.8, 44.2, ["N"]],
    [-27, -18.5, ["N"]],
    [0.9, -34.4, ["N"]],
  ],
};

const adjacent = {
  20: [19, 21], 24: [191], 193: [192], 2: [1], 3: [4], 162: [163],
  343: [342], 344: [345], 340: [341], 346: [347], 113: [112],
  241: [55], 220: [219], 216: [215], 252: [251], 595: [592],
  556: [535], 494: [495], 568: [567], 734: [735], 170: [169], 145: [144],
};

export function signalLayout(id, site, fixtures = site.signals) {
  const local = (x, y) => [site.origin[0] + x, site.origin[1] + y];
  const results = [];
  function add(d, base, head = base, row = null) {
    const s = sign(d) * (site.stops[d] + 24);
    const stop = point(site, d, s, site.offset(d, s, true, false, false));
    const [u, v] = axis(site, d).map((a) => a * sign(d));
    const dx = stop[0] - head[0], dy = stop[1] - head[1];
    const angle = Math.atan2(v, u) + Math.max(-0.32, Math.min(0.32, Math.atan2(dy * u - dx * v, dx * u + dy * v)));
    results.push({ d, head, base, facing: [Math.cos(angle), Math.sin(angle)], row, post: head === base });
  }
  for (const [x, y, ...heads] of supports[id] ?? []) {
    const base = local(x, y);
    for (const [d, u, v] of heads) add(d, base, u == null ? base : local(u, v));
  }
  const mapped = (row) => fixtures.find(([kind, , , , i]) => kind === "signal" && i === row);
  for (const [d, item] of Object.entries(layouts[id] ?? {})) {
    if (item.length === 4) {
      const [x, y, u, v] = item;
      const base = local(x, y);
      add(d, base, local(u, v));
      continue;
    }
    const row = Array.isArray(item) ? item[0] : item;
    const [, x, y, [, u, v]] = mapped(row);
    const base = item === row ? [u / 10, v / 10] : local(item[1], item[2]);
    add(d, base, [x / 10, y / 10], row);
    for (const other of adjacent[row] ?? []) {
      const [, a, b] = mapped(other);
      add(d, base, [a / 10, b / 10], other);
    }
  }
  if (layouts[id]) {
    const groups = Map.groupBy(results, (f) => f.base.join());
    for (const heads of groups.values()) if (heads.length === 1) add(heads[0].d, heads[0].base);
  }
  return results;
}
