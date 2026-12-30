// Where the river and Memorial Drive run, and which buildings belong to them.
// Walk asks this on every block. The scenery itself is in memorial-layer.mjs.
import { isCharles } from "./charles.mjs";
import route from "../walk/memorial-route.json" with { type: "json" };

// Bridges, islands and the eastern end of the Charles can be well
// beyond the Memorial Drive centerline. Index the outer water boundary
// once, in feet. Skip whole runs of shoreline for each camera sample.
export function riverDistance(water) {
  return shoreDistance(water.find(isCharles)?.[0]);
}

// Keep this separate from the Charles index. A view over a lake needs
// clear air without requesting river landmarks or Boston on the ground.
export function lakeDistance(water) {
  const shores = [];
  for (const poly of water) {
    if (isCharles(poly)) continue;
    const ring = poly[0];
    let area = 0;
    for (let i=0, j=ring.length-2; i<ring.length; j=i, i+=2)
      area += ring[j]*ring[i+1]-ring[j+1]*ring[i];
    // Twice area in square tenths of a foot. Exclude small garden ponds.
    if (Math.abs(area) >= 200 * 10 * 43560) shores.push(shoreDistance(ring));
  }
  return (x,y,limit) => {
    for (const distance of shores) limit = Math.min(limit, distance(x,y,limit));
    return limit;
  };
}

function shoreDistance(outer) {
  if (!outer) return () => Infinity;
  const ring = Float64Array.from(outer, v => v / 10), runs = [];
  for (let start = 0; start < ring.length; start += 128) {
    const end = Math.min(start + 128, ring.length), prev = start || ring.length;
    let l = ring[prev - 2], r = l, s = ring[prev - 1], n = s;
    for (let i = start; i < end; i += 2) {
      l = Math.min(l, ring[i]);
      r = Math.max(r, ring[i]);
      s = Math.min(s, ring[i + 1]);
      n = Math.max(n, ring[i + 1]);
    }
    runs.push({ l, r, s, n, start, end, prev });
  }
  return (x, y, limit) => {
    let inside = false, best = limit * limit;
    for (const run of runs) {
      const dx = Math.max(0, run.l - x, x - run.r), dy = Math.max(0, run.s - y, y - run.n);
      // Keep runs that can cross a ray to the east for the inside test.
      if (dx * dx + dy * dy >= best && (dy || x > run.r)) continue;
      let a = ring[run.prev - 2], b = ring[run.prev - 1];
      for (let i = run.start; i < run.end; i += 2) {
        const c = ring[i], d = ring[i + 1], u = c - a, v = d - b;
        if ((b > y) !== (d > y) && x < a + (y - b) * u / v) inside = !inside;
        const t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)));
        best = Math.min(best, (x - a - u * t) ** 2 + (y - b - v * t) ** 2);
        a = c;
        b = d;
      }
    }
    return inside ? 0 : Math.sqrt(best);
  };
}

export function nearMemorial(x, y, radius = 525) {
  return memorialDistance(x, y) < radius;
}
export function memorialDistance(x, y) {
  let best = Infinity;
  for (let i = 1; i < route.length; i++) {
    const [a, b] = route[i - 1],
      dx = route[i][0] - a,
      dy = route[i][1] - b;
    const k = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, (x - a - dx * k) ** 2 + (y - b - dy * k) ** 2);
  }
  return Math.sqrt(best);
}

// Load the detailed mesh cache only when entering the corridor. Walk can
// always show the original tiles, including if the optional layer is offline.
let loading;
export function memorialRecords() {
  return (loading ??= fetch("walk/memorial-buildings.json?v=@@MEMORIAL@@", { signal: AbortSignal.timeout?.(8000) })
    .then((r) => {
      if (!r.ok) throw Error("Could not load the Memorial Drive buildings");
      return r.json();
    })
    .then((data) => new Map(data.map((b) => [b[0], b])))
    .catch((e) => {
      console.warn(e);
      loading = null;
      return null;
    }));
}
export const courtBuildings = new Map([
  [17066, "668-1"],
  [17068, "668-2"],
  [17067, "668-3"],
  [17172, "668-4"],
  [17173, "668-10"],
]);

// The City lists the Great Dome peak for all five parts of the complex.
// In the illustrated skyline only the centre rises above the court wings.
// Match the main roof in campusSide() before the detailed block arrives.
export function courtWingHeight(b) {
  if (b[4] !== 17173 && courtBuildings.get(b[4]) === b[0]) return 62;
}
