// A dark, leafy body inside a crown. From across the street it stops daylight showing
// through, so leaves buried in it need not be drawn.

// The 42 corners and 80 faces of a ball: an icosahedron with every edge split once.
const g = (1 + Math.sqrt(5)) / 2, unit = (p) => p.map((v) => v / Math.hypot(...p));
const ball = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit);
const faces = [];
const halves = new Map();
function half(a, b) {
  const key = Math.min(a, b) * 100 + Math.max(a, b);
  if (!halves.has(key)) halves.set(key, ball.push(unit(ball[a].map((v, k) => v + ball[b][k]))) - 1);
  return halves.get(key);
}
for (const [a, b, c] of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) {
  const d = half(a, b), e = half(b, c), f = half(c, a);
  faces.push([a, d, f], [b, e, d], [c, f, e], [d, e, f]);
}
const near = ball.map((p) => ball.flatMap((q, i) => (q !== p && p[0] * q[0] + p[1] * q[1] + p[2] * q[2] > 0.8 ? [i] : [])));
// Each direction has an exact opposite on the icosphere. One dot
// product places a spray in the forward or backward part of a pair.
const axes = [];
ball.forEach(([x, y, z], i) => {
  const j = ball.findIndex(p => p[0] === -x && p[1] === -y && p[2] === -z);
  if (i < j) axes.push({ x, y, z, forward: i, back: j });
});
export const coreFaces = faces;

// Give each corner one of four numbers, so that no face has the same one twice. Each number
// is a corner of a square of leaves, and every face then shows half of the square.
export const coreSpots = (() => {
  const beside = ball.map((_, i) => new Set(faces.filter((f) => f.includes(i)).flat())), spots = [];
  const fill = (i) => {
    if (i === ball.length) return true;
    for (let s = 0; s < 4; s++) if (![...beside[i]].some((k) => k < i && spots[k] === s)) {
      spots[i] = s;
      if (fill(i + 1)) return true;
    }
    spots.length = i;
    return false;
  };
  fill(0);
  return spots;
})();

// The crown needs just one distance from each direction. Partition
// around the requested rank instead of sorting every list completely.
function at(list, share) {
  const rank = Math.floor(list.length * share);
  let lo = 0, hi = list.length - 1;
  while (lo < hi) {
    const pivot = list[(lo + hi) >> 1];
    let i = lo, j = hi;
    while (i <= j) {
      while (list[i] < pivot) i++;
      while (list[j] > pivot) j--;
      if (i <= j) {
        const a = list[i];
        list[i++] = list[j];
        list[j--] = a;
      }
    }
    if (rank <= j) hi = j;
    else if (rank >= i) lo = i;
    else break;
  }
  return list[rank];
}

// Fit a core to points where leaves grow. In each direction it reaches a share of the way
// to the outer leaves, and stays small where the crown is open.
export function crownCore(points, share) {
  const n = points.length, center = [0, 1, 2].map((k) => points.reduce((sum, p) => sum + p[k], 0) / n);
  const lists = ball.map(() => []), all = [];
  for (const p of points) {
    const x = p[0] - center[0], y = p[1] - center[1], z = p[2] - center[2], d = Math.hypot(x, y, z) || 0.01;
    all.push(d);
    const edge = 0.84 * d;
    for (let i = 0; i < axes.length; i++) {
      const a = axes[i], dot = a.x * x + a.y * y + a.z * z;
      if (dot > edge) lists[a.forward].push(d);
      else if (dot < -edge) lists[a.back].push(d);
    }
  }
  const middling = at(all, 0.5);
  // It sits high in the crown, or it would show as a ball from the sidewalk.
  const reach = lists.map((list, i) => (ball[i][1] < -0.3 ? 0.72 : 1) * (list.length < n * 0.015 ? middling * 0.3 : at(list, 0.8)) * share);
  // No direction runs far past its neighbors, so one long limb does not make a spike.
  const radii = reach.map((r, i) => Math.min(r, (1.15 * near[i].reduce((sum, k) => sum + reach[k], 0)) / near[i].length));
  // How far it reaches on average, whichever is less of sideways and upright.
  const mean = (test) => radii.filter((_, i) => test(Math.abs(ball[i][1]))).reduce((a, b, _, list) => a + b / list.length, 0);
  return { center, radii, deep: Math.min(mean((y) => y < 0.6), mean((y) => y > 0.8)), corners: ball.map((p, i) => p.map((v, k) => center[k] + v * radii[i])) };
}
export function inCore({ center, radii }, p) {
  const x = p[0] - center[0], y = p[1] - center[1], z = p[2] - center[2];
  let best = -Infinity, k = 0;
  for (let i = 0; i < ball.length; i++) {
    const d = ball[i][0] * x + ball[i][1] * y + ball[i][2] * z;
    if (d > best) (best = d), (k = i);
  }
  return Math.hypot(x, y, z) < 0.92 * radii[k];
}
