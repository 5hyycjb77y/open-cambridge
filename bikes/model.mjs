// The simulation behind the bike map. No page code here, so it can be tested alone.
// Everything follows from a month, a minute of the week and a seed: the same three always
// give the same bikes, which is why moving the clock never loses one.

export const SPEED = (11 * 5280) / 60; // feet a minute. Stops are left out
const VARY = 0.12; // riders go up to this much slower or faster
export const SLOT = 15; // minutes in one step of the counts
const WEEK = 7 * 1440, PATTERNS = 12;
export const KINDS = ["own", "bluebikes"];
// Bikes an hour where a street changes color. Bluebikes alone are far fewer, so they get their own scale.
export const LEVELS = { all: [20, 75, 200, 400], own: [20, 75, 200, 400], bluebikes: [2, 10, 25, 50] };

export const GRADES = {
  A: "City sensor, checked against counts by hand on two dates",
  B: "City sensor, checked against a count by hand on one date",
  C: "City sensor, never checked against a count by hand",
  D: "City sensor with a short history, never checked against a count by hand",
  R: "No sensor. People counted here on one day",
};

const wrap = (n, size) => ((n % size) + size) % size;

export function random(...parts) {
  let h = 2166136261;
  for (const c of parts.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Some servers unpack .gz files on the way, so look at the bytes.
export async function unpack(bytes) {
  if (bytes[0] !== 31) return JSON.parse(new TextDecoder().decode(bytes));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).json();
}

export function read(data) {
  const links = data.links.map(([line, way, from, to]) => ({ line, way, from, to }));
  // Lines that meet at a corner can stop a few feet apart. Join them at their middle, so no bike jumps across.
  const spots = new Map(), tips = links.flatMap(({ line, way, from, to }) => { const flat = data.lines[line][2], [a, b] = way > 0 ? [from, to] : [to, from]; return [[a, flat, 0], [b, flat, flat.length - 2]]; });
  for (const [node, flat, i] of tips) { const s = spots.get(node) ?? [0, 0, 0]; spots.set(node, [s[0] + flat[i] / 10, s[1] + flat[i + 1] / 10, s[2] + 1]); }
  const joint = (node) => { const [x, y, n] = spots.get(node); return [x / n, y / n]; };
  const nodesOf = new Map(links.map(({ line, way, from, to }) => [line, way > 0 ? [from, to] : [to, from]]));
  const lines = data.lines.map(([street, kind, flat], k) => {
    const points = [], along = [0], [start, stop] = nodesOf.get(k);
    for (let i = 0; i < flat.length; i += 2) points.push([flat[i] / 10, flat[i + 1] / 10]);
    points[0] = joint(start);
    points[points.length - 1] = joint(stop);
    for (let i = 1; i < points.length; i++) along.push(along[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    return { street: data.streets[street], kind, points, along, length: along.at(-1) };
  });
  const corners = new Map();
  for (const l of links) for (const n of [l.from, l.to]) {
    if (!corners.has(n)) corners.set(n, new Set());
    corners.get(n).add(lines[l.line].street);
  }
  // Each kind of bike: its trips, their weights in one flat array, and the weights added up by street piece.
  const groups = KINDS.map((kind) => {
    const kept = data[kind].filter(([, path]) => path.length), weights = new Float64Array(kept.length * PATTERNS), onLine = new Float64Array(lines.length * PATTERNS);
    const trips = kept.map(([w, path], i) => {
      weights.set(w, i * PATTERNS);
      for (const k of path) for (let p = 0; p < PATTERNS; p++) onLine[links[k].line * PATTERNS + p] += w[p];
      const ends = [];
      let feet = 0;
      for (const k of path) ends.push((feet += lines[links[k].line].length));
      return { kind, links: path, ends, feet };
    });
    return { kind, trips, weights, onLine };
  });
  // The estimates count riders going through a place, so leave out trips that end inside it.
  const gates = new Map(); // link to the places it leads into
  data.places.forEach((p, i) => p[6].forEach((k) => gates.set(k, [...(gates.get(k) ?? []), i])));
  const places = data.places.map(([name, x, y, grade, sensor, estimate, into]) => ({ name, x, y, grade, sensor: !!sensor, estimate, inside: new Set(into.map((k) => links[k].to)), own: Array(PATTERNS).fill(0), bluebikes: Array(PATTERNS).fill(0) }));
  for (const g of groups) g.trips.forEach((t, i) => {
    const last = links[t.links.at(-1)].to;
    for (const at of new Set(t.links.flatMap((k) => gates.get(k) ?? []))) if (!places[at].inside.has(last)) for (let p = 0; p < PATTERNS; p++) places[at][g.kind][p] += g.weights[i * PATTERNS + p];
  });
  const longest = Math.max(...groups.map((g) => g.trips.reduce((n, t) => Math.max(n, t.feet), 0)));
  return { ...data, own: groups[0], bluebikes: groups[1], lines, links, corners, places, lookback: longest / (SPEED * (1 - VARY)) };
}

// ---- rates
export const slotOf = (month, minute) => month * 672 + wrap(Math.floor(minute / SLOT), 672);

// How strong each of the 12 patterns is in one quarter hour.
export function mix(city, slot) {
  const { top, share } = city.patterns;
  return top.map((t, p) => (t * share[p][slot]) / 9999);
}
const dot = (w, at, m) => { let n = 0; for (let p = 0; p < PATTERNS; p++) n += w[at + p] * m[p]; return n; };

// Bikes an hour on every street piece, both directions together.
export function flows(city, slot) {
  const m = mix(city, slot);
  const each = (g) => Float64Array.from(city.lines, (_, k) => 4 * dot(g.onLine, k * PATTERNS, m));
  const own = each(city.own), bluebikes = each(city.bluebikes);
  return { own, bluebikes, all: own.map((n, k) => n + bluebikes[k]) };
}
// Bikes an hour for one set of 12 weights, now or in each quarter hour of a day.
export const perHour = (city, weights, slot) => 4 * dot(weights, 0, mix(city, slot));
export const throughDay = (city, weights, month, day) => Array.from({ length: 96 }, (_, q) => perHour(city, weights, (month * 7 + day) * 96 + q));
export const lineWeights = (city, kind, k) => city[kind].onLine.subarray(k * PATTERNS, (k + 1) * PATTERNS);
export const level = (n, show) => LEVELS[show].filter((edge) => n >= edge).length;

// ---- bikes
// Every ride that sets off in one quarter hour. Gaps between departures are random, so the
// number that leave varies the way real arrivals do, around the fitted rate.
function departures(city, seed, month, step) {
  const slot = slotOf(month, step * SLOT), m = mix(city, slot), rides = [];
  for (const kind of KINDS) {
    const { trips, weights } = city[kind], sums = new Float64Array(trips.length), next = random("ride", seed, kind, slot);
    let total = 0;
    for (let i = 0; i < trips.length; i++) sums[i] = total += dot(weights, i * PATTERNS, m);
    if (!total) continue;
    for (let at = -Math.log(1 - next()) / total, n = 0; at < 1; at -= Math.log(1 - next()) / total, n++) {
      const target = next() * total;
      let low = 0, high = trips.length - 1;
      while (low < high) { const middle = (low + high) >> 1; if (sums[middle] > target) high = middle; else low = middle + 1; }
      const trip = trips[low], start = (step + at) * SLOT, pace = SPEED * (1 + VARY * (2 * next() - 1));
      rides.push({ id: `${kind}.${step}.${n}`, kind, trip, start, pace, end: start + trip.feet / pace });
    }
  }
  return rides;
}

// Minutes count from midnight on Monday, and may run past the end of the week.
export function fleet(city, seed = 1) {
  const made = new Map();
  return (month, minute) => {
    const riding = [];
    for (let step = Math.floor((minute - city.lookback) / SLOT); step <= Math.floor(minute / SLOT); step++) {
      const key = `${month}.${step}`, rides = made.get(key) ?? departures(city, seed, month, step);
      made.delete(key); // move it to the end, so the oldest goes first
      made.set(key, rides);
      if (made.size > 24) made.delete(made.keys().next().value);
      for (const r of rides) if (r.start <= minute && minute < r.end) riding.push(r);
    }
    return riding;
  };
}

const after = (list, d) => { let low = 0, high = list.length - 1; while (low < high) { const mid = (low + high) >> 1; if (list[mid] > d) high = mid; else low = mid + 1; } return low; };

// The point this many feet into a trip.
export function along(city, trip, d) {
  const i = after(trip.ends, d), link = city.links[trip.links[i]], line = city.lines[link.line];
  const into = Math.max(0, Math.min(line.length, d - (i ? trip.ends[i - 1] : 0))), feet = link.way > 0 ? into : line.length - into;
  const j = Math.max(1, after(line.along, feet)), [ax, ay] = line.points[j - 1], [bx, by] = line.points[j], part = (feet - line.along[j - 1]) / (line.along[j] - line.along[j - 1] || 1);
  return { x: ax + (bx - ax) * part, y: ay + (by - ay) * part, link: i, line: link.line };
}

export function locate(city, ride, minute) {
  const d = Math.max(0, Math.min(ride.trip.feet, (minute - ride.start) * ride.pace));
  const state = minute < ride.start ? "before" : minute < ride.end ? "riding" : "done";
  return { state, feet: d, ...along(city, ride.trip, d) };
}

// ---- words
export function corner(city, node) {
  const [a, b] = [...(city.corners.get(node) ?? [])].map((name) => (!name || name === "Path" ? "a path" : name));
  return b ? `${a} and ${b}` : a === "a path" || !a ? "a path" : `the end of ${a}`;
}
export const ends = (city, trip) => [city.links[trip.links[0]].from, city.links[trip.links.at(-1)].to].map((n) => corner(city, n));

export function nearestPlace(city, x, y) {
  const far = (p) => Math.hypot(p.x - x, p.y - y), place = city.places.reduce((a, b) => (far(b) < far(a) ? b : a));
  return { place, miles: far(place) / 5280 };
}

// Rounded, because an estimate to the single bike would claim too much.
export const about = (n) => (n < 0.5 ? "under 1" : (n < 20 ? Math.round(n) : Math.round(n / 10) * 10).toLocaleString("en-US"));

export function clockText(minute) {
  const m = wrap(Math.floor(minute), 1440), h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

// ---- the address bar
const USUAL = { month: 8, day: 1, minute: 495, show: "all" }; // a September Tuesday at 8:15 AM
export function fromHash(city, hash) {
  const q = new URLSearchParams(hash.replace(/^#/, "")), at = { ...USUAL };
  if (/^([1-9]|1[0-2])$/.test(q.get("month") ?? "")) at.month = q.get("month") - 1;
  const day = city.days.findIndex((d) => d.toLowerCase() === q.get("day"));
  if (day >= 0) at.day = day;
  const time = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(q.get("time") ?? "");
  if (time) at.minute = time[1] * 60 + +time[2];
  if (Object.hasOwn(LEVELS, q.get("show") ?? "")) at.show = q.get("show");
  return at;
}
export function toHash(city, { month, day, minute, show }) {
  const two = (n) => String(Math.floor(n)).padStart(2, "0");
  return `#month=${month + 1}&day=${city.days[day].toLowerCase()}&time=${two(minute / 60)}:${two(minute % 60)}&show=${show}`;
}
