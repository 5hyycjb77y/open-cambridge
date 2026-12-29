// The surveyed parking faces and estimated driving offsets come from
// different sources. On narrow blocks their centres can be a foot apart.
// Keep two moving lanes, then fit as much curb parking as there is room for.
// This is an illustration rule. Never change the map data or trip weights.
const SPACE = 9; // feet between vehicle centres including body and mirrors
const usable = (s, lane, off) => Math.abs(off - lane) >= SPACE &&
  (s.inner == null || Math.abs(off - s.inner) >= SPACE);

export function fitLanes(streets) {
  const pairs = new Map(), result = streets.slice();
  for (const s of streets) if (!s.oneWay) pairs.set(s.from + "/" + s.to, s);
  const lanes = new Map();
  for (const a of streets) {
    if (lanes.has(a) || !a.spaces.length || a.inner != null) continue;
    const b = !a.oneWay && pairs.get(a.to + "/" + a.from);
    if (b && b.inner != null) continue;
    let best = -Infinity;
    // If we have to move a lane, try the boundaries of parking strips.
    // A two-way road must still accommodate traffic in both directions.
    function options(s) {
      const offsets = new Set([s.lane]);
      // A little room toward a clear curb on the opposing side can
      // preserve a whole row of parking on a narrow two-way block.
      if (!s.oneWay && s.parked > s.lane) offsets.add(Math.min(s.parked, s.lane + 2));
      for (const [, off] of s.spaces) {
        const desired = off + (off < s.lane ? SPACE : -SPACE);
        if (Math.abs(desired - s.lane) <= 7 && (s.oneWay || desired <= s.lane)) offsets.add(desired);
      }
      return offsets;
    }
    const score = (s, lane) => s.spaces.filter(([, off]) => usable(s, lane, off)).length * 20 - Math.abs(lane - s.lane);
    const reverse = b ? options(b) : [0];
    for (const left of options(a)) for (const right of reverse) {
      if (b && left + right < Math.min(SPACE, a.lane + b.lane)) continue;
      const total = score(a, left) + (b ? score(b, right) : 0);
      if (total > best) {
        best = total;
        lanes.set(a, left);
        if (b) lanes.set(b, right);
      }
    }
  }
  streets.forEach((s, k) => {
    if (!s.spaces.length && !lanes.has(s)) return;
    const lane = lanes.get(s) ?? s.lane;
    // Preserve original slot indices for the parked-prop callback. If no
    // safe space remains, park() uses its existing off-street alternative.
    result[k] = { ...s, lane, usable: s.spaces.map(([,off]) => usable(s, lane, off)) };
  });
  return result;
}

// Separating axes for the actual bodies in the street. Headings run
// clockwise from north. Projecting onto both cars' axes catches side
// swipes on turns as well as regular front-to-back impacts.
const halfWidth = o => o.kind === "truck" ? 4.1 : o.car.service === "ambulance" ? 3.75 : 3.1;
export function overlaps(a, p, b, q) {
  const x = p.x - q.x, y = p.y - q.y;
  if (Math.abs(x) > 28 || Math.abs(y) > 28) return false;
  const u = Math.abs(Math.sin(p.heading - q.heading)), v = Math.abs(Math.cos(p.heading - q.heading));
  const inside = (o, h, other) => {
    const s = Math.sin(h), c = Math.cos(h);
    return Math.abs(x*s + y*c) < o.size/2 + v*other.size/2 + u*halfWidth(other) &&
      Math.abs(x*c - y*s) < halfWidth(o) + v*halfWidth(other) + u*other.size/2;
  };
  return inside(a, p.heading, b) && inside(b, q.heading, a);
}
