// Illustrative trackless trolley wires on Huron Avenue, from Larch Road to
// Concord Avenue, then on Concord to just past Bond Street. The City's utility poles give the supports. Returns
// in the 2021 laser scan place the curves at Huron Avenue, and photographs
// taken there on December 28, 2026 show the hardware. Away from the junction
// the line and sag are assumed. Surveyed utility wires stay in overhead.js. See
// walk/concord-avenue.md.
import * as T from "three";

// Facing INFRA_UtilityPoles rows on Concord, north side then south, west to east.
// The City maps no pole across from 1675, so that end is left open.
export const pairs = [[1680, 2152], [1681, 2153], [1682, 2154], [1683, 2151], [1684, 2155],
  [1675, null], [1676, 2148], [1677, 2149], [1678, 2150], [1671, 2146], [1670, 2145]];
// The same on Huron Avenue, from the junction west to Larch Road. Where only
// one side has a mapped pole, the other end is left open.
export const huron = [[2163, 2162], [2161, null], [2160, 2159], [2158, 2157], [2188, 2189], [2194, 2190],
  [2193, 2191], [2206, 2192], [2203, 2198], [2202, 2201], [2200, 2197], [1402, null], [1404, null], [null, 1379],
  [1405, null], [1371, 1378], [1377, null], [1380, null], [1382, 1381], [null, 1383], [1386, 1385], [2409, null],
  [1387, 1388], [1390, 1389], [2431, 1391], [1392, 2440], [2432, 2439], [1393, 1394]];
// The contact wires stop just past the west curb of Larch Road, and guys hold
// their ends to the facing poles by 500 Huron Avenue.
export const guyed = [1395, 2438];
export const END = 42; // from the last crossing toward those poles, ft
export const HEIGHT = 17.5, // contact wire over the road at each support, ft
  LANE = 3, // each direction's wires from the middle of the span, on Concord
  WIDE = 8, // on Huron, a wider road
  TURN = 5, // at the first Huron pair, between the two
  GAP = 2, // between the two wires of a pair
  HANGER = 0.45,
  RISE = 3; // cross wire at the poles, above the highest contact wire
const SAG = 0.00004, MAXSAG = 1; // times span length squared, ft
const dark = 0x262828, steel = 0x6d7473, block = 0x2b2523, clamp = 0xc9bd92, loop = 0xd8d4c4;
const up = new T.Vector3(0, 1, 0);

// Middle of each pair where a support holds it in the curve, in city feet.
// The outer pair passes the west corner. The inner pair rounds the market.
export const outer = [[-5190.5, 1571.6], [-5172, 1581], [-5153, 1585], [-5125.4, 1581.1], [-5104, 1571.3]];
export const inner = [[-5175, 1546.8], [-5145, 1569.5], [-5128, 1570.6], [-5111, 1563.5]];
// Which supports hold them: a pole or a pair ("o" outer, "i" inner) at each end.
const pulls = [[2164, "o0"], [2164, "o1"], ["o1", "i0"], [2164, "o2"], [1688, "o2"], ["o2", "i1"],
  ["i1", 2156], [1689, "o3"], ["o3", "i2"], ["i2", 2156], [1680, "o4"], ["i3", 2152]];

// Points are three.js positions: east, height, minus north.
export function trolleyLayout(rows, terrain) {
  const at = new Map(rows.filter((r) => r[0] === "pole" && r[1] === "INFRA_UtilityPoles").map((r) => [r[2], r[8][0].map((v) => v / 10)]));
  const ground = (x, y) => terrain?.elevationAt(x, y) ?? 0;
  const over = (x, y) => new T.Vector3(x, ground(x, y) + HEIGHT, -y);
  // Four contact wires across a facing pair: north to south, or outer to inner.
  const crossing = (list, i, lane) => {
    const [north, south] = list[i];
    let a = at.get(north), b = at.get(south);
    if (north === null || south === null) {
      // Square to the road, from the nearest facing pairs on either side.
      const full = (pair) => pair[0] !== null && pair[1] !== null;
      const beside = [list.slice(0, i).findLast(full), list.slice(i + 1).find(full)].map((pair) => pair.map((id) => at.get(id)));
      if ((a || b) && beside.flat().every(Boolean)) {
        const across = [0, 1].map((k) => (beside[0][1][k] - beside[0][0][k] + beside[1][1][k] - beside[1][0][k]) / 2);
        if (a) b = a.map((v, k) => v + across[k]);
        else a = b.map((v, k) => v - across[k]);
      }
    }
    if (!a || !b) return null;
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const to = (d) => [0, 1].map((i) => a[i] + ((b[i] - a[i]) * d) / width);
    const contacts = [-1, 1].flatMap((side) => [-0.5, 0.5].map((k) => over(...to(width / 2 + side * lane + k * GAP))));
    // Level across the road, whatever the ground does at each pole. Start at
    // the face of the drawn pole, not its center.
    const top = Math.max(...contacts.map((p) => p.y)) + RISE;
    const ends = [0.37, width - 0.37].map((d, side) => {
      if (list[i][side] === null) return null;
      const [x, y] = to(d);
      return new T.Vector3(x, top, -y);
    });
    return { ends, contacts };
  };
  const spans = pairs.map((_, i) => crossing(pairs, i, LANE));
  const far = huron.map((_, i) => crossing(huron, i, i ? WIDE : TURN)), west = far[0];
  const runs = [];
  const run = (a, b) => {
    const sag = Math.min(MAXSAG, SAG * a.distanceTo(b) ** 2), n = 8;
    runs.push(Array.from({ length: n + 1 }, (_, j) => {
      const p = a.clone().lerp(b, j / n);
      p.y -= 4 * sag * (j / n) * (1 - j / n);
      return p;
    }));
  };
  for (const line of [spans, far])
    for (let i = 1; i < line.length; i++)
      if (line[i - 1] && line[i]) for (let k = 0; k < 4; k++) run(line[i - 1].contacts[k], line[i].contacts[k]);

  const held = {}, lines = [];
  const last = far.at(-1), posts = guyed.map((id) => at.get(id));
  if (last && posts.every(Boolean)) {
    const mid = last.contacts[1].clone().lerp(last.contacts[2], 0.5);
    const way = new T.Vector3((posts[0][0] + posts[1][0]) / 2, 0, -(posts[0][1] + posts[1][1]) / 2).sub(mid).setY(0).normalize();
    last.contacts.forEach((p, k) => {
      const x = p.x + way.x * END, y = -p.z - way.z * END, end = over(x, y), post = posts[k < 2 ? 0 : 1];
      run(p, end);
      const to = new T.Vector3(post[0], last.ends[0].y, -post[1]);
      to.addScaledVector(end.clone().sub(to).setY(0).normalize(), 0.37);
      lines.push({ from: end, to, poles: [false, true] });
    });
  }

  // The curves need every pole at the junction. None is ever substituted.
  if (west && spans[0] && pulls.flat().every((id) => typeof id === "string" || at.has(id))) {
    for (const [name, middles, k] of [["o", outer, 0], ["i", inner, 2]]) {
      const mid = (s) => s.contacts[k].clone().lerp(s.contacts[k + 1], 0.5);
      const line = [mid(west), ...middles.map(([x, y]) => over(x, y)), mid(spans[0])];
      const nodes = middles.map(([x, y], i) => {
        // Square to the wire. North or outer wire first, as in a crossing.
        const way = line[i + 2].clone().sub(line[i]).setY(0).normalize();
        const side = new T.Vector3(way.z, 0, -way.x).multiplyScalar(GAP / 2);
        return (held[name + i] = [over(x + side.x, y - side.z), over(x - side.x, y + side.z)]);
      });
      const all = [west.contacts.slice(k, k + 2), ...nodes, spans[0].contacts.slice(k, k + 2)];
      for (let i = 1; i < all.length; i++) for (const w of [0, 1]) run(all[i - 1][w], all[i][w]);
    }
    const tops = Object.values(held).flat().map((p) => p.y), top = Math.max(...tops) + RISE;
    const near = (id, q) => {
      const hang = (p) => p.clone().addScaledVector(up, HANGER);
      if (typeof id === "string") return hang(held[id].reduce((a, b) => (a.distanceTo(q) < b.distanceTo(q) ? a : b)));
      const [x, y] = at.get(id), p = new T.Vector3(x, top, -y);
      return p.addScaledVector(q.clone().sub(p).setY(0).normalize(), 0.37);
    };
    const rough = (id) => (typeof id === "string" ? held[id][0].clone().lerp(held[id][1], 0.5) : new T.Vector3(at.get(id)[0], top, -at.get(id)[1]));
    for (const [a, b] of pulls) lines.push({ from: near(a, rough(b)), to: near(b, rough(a)), poles: [a, b].map((id) => typeof id === "number") });
  }
  return { spans: spans.concat(far).filter(Boolean), runs, held: Object.values(held), lines };
}

export function trolleyWires(rows, terrain) {
  const { spans, runs, held, lines } = trolleyLayout(rows, terrain);
  if (!spans.length) return null;
  const bars = [];
  const bar = (a, b, r, color) => bars.push([a, b, r, color]);
  // One pair of hangers: a stiff insulated bar, two bells and a long clamp
  // gripping each contact wire.
  const hold = (pair) => {
    const across = pair[1].clone().sub(pair[0]).setY(0).normalize(), along = new T.Vector3(-across.z, 0, across.x);
    const tops = pair.map((p) => p.clone().addScaledVector(up, HANGER));
    bar(tops[0], tops[1], 0.07, dark);
    pair.forEach((p, i) => {
      bar(p, tops[i], 0.1, dark);
      bar(p.clone().addScaledVector(along, -0.6), p.clone().addScaledVector(along, 0.6), 0.065, clamp);
    });
  };
  // A support wire, with a dark strain insulator by a pole and a pale loop by the pair.
  const support = (a, b, poleA, poleB) => {
    const way = b.clone().sub(a), length = way.length();
    way.divideScalar(length);
    bar(a, b, 0.035, steel);
    const on = (d0, d1, r, color) => bar(a.clone().addScaledVector(way, d0), a.clone().addScaledVector(way, d1), r, color);
    for (const [pole, d] of [[poleA, (v) => v], [poleB, (v) => length - v]]) {
      if (pole) on(d(2.5), d(3.1), 0.13, block);
      else if (length > 9) on(d(1.6), d(2.8), 0.08, loop);
    }
    for (const [pole, p] of [[poleA, a], [poleB, b]])
      if (pole) bar(p.clone().addScaledVector(up, -0.2), p.clone().addScaledVector(up, 0.2), 0.1, steel);
  };
  for (const run of runs) for (let i = 1; i < run.length; i++) bar(run[i - 1], run[i], 0.045, dark);
  for (const { ends: [a, b], contacts } of spans) {
    const top = contacts.map((p) => p.clone().addScaledVector(up, HANGER));
    if (a) support(a, top[0], true, false);
    bar(top[1], top[2], 0.035, steel);
    if (b) support(top[3], b, false, true);
    hold(contacts.slice(0, 2));
    hold(contacts.slice(2));
  }
  for (const { from, to, poles } of lines) support(from, to, ...poles);
  held.forEach(hold);
  const mesh = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), new T.MeshLambertMaterial(), bars.length);
  const color = new T.Color(), turn = new T.Quaternion(), m = new T.Matrix4();
  bars.forEach(([a, b, r, c], i) => {
    const d = b.clone().sub(a), length = d.length();
    turn.setFromUnitVectors(up, d.divideScalar(length));
    mesh.setMatrixAt(i, m.compose(a.clone().lerp(b, 0.5), turn, new T.Vector3(r, length, r)));
    mesh.setColorAt(i, color.set(c));
  });
  mesh.userData.flightRod = 1;
  mesh.name = "Huron and Concord avenues · illustrative trolley wires";
  return mesh;
}
