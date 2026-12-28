// Everything the page works out from the data, without the page itself.
export const MPH = 3600 / 1609.344;
export const FIRST = 5, LAST = 25;
export const KINDS = ["weekday", "saturday", "sunday"];
export const DAYS = [[0, 1, 2, 3, 4], [5], [6]];
export const ENOUGH = 100, SOME = 20;   // fewer than 20 events: no figure. Fewer than 100: marked.
export const FREQUENT = 1000;           // weekday headways a route needs for a bunching score

// Rust is always worse and blue always better. Gray is about the Cambridge average.
export const INK = ["#9b2a0a", "#d2602b", "#eba56e", "#bdb9a9", "#86b9c6", "#2f8aa3", "#0b5266"];
export const NONE = "#dddcd0";
export const SHOWS = {
  speed: {name: "Speed", unit: " mph", cuts: [4, 6, 8, 10, 13, 17], top: 14, digits: 1,
    legend: ["<4", "4–6", "6–8", "8–10", "10–13", "13–17", "17+"]},
  ontime: {name: "On time", unit: "%", cuts: [35, 45, 55, 65, 75, 85], top: 100, digits: 0,
    legend: ["<35", "35–45", "45–55", "55–65", "65–75", "75–85", "85+"]},
  bunching: {name: "Bunching", unit: "%", cuts: [2, 4, 6, 9, 12, 16], top: 20, digits: 0, worse: true,
    legend: ["16+", "12–16", "9–12", "6–9", "4–6", "2–4", "<2"]},
};

export function shade(show, value) {
  if (value == null) return NONE;
  const {cuts, worse} = SHOWS[show], step = cuts.filter(c => value >= c).length;
  return INK[worse ? INK.length - 1 - step : step];
}
export const figure = (show, value) => value == null ? "–" : value.toFixed(SHOWS[show].digits) + SHOWS[show].unit;

export function clock(hour) {
  const h = hour % 24;
  return `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
}
export function span(hour) {
  const [a, b] = [clock(hour), clock(hour + 1)];
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
}

// Sum a [day][hour] grid over some days and one hour, or every hour.
export function sum(grid, days, hour = null) {
  let n = 0;
  for (const d of days) n += hour == null ? grid[d].reduce((a, b) => a + b, 0) : grid[d][hour - FIRST];
  return n;
}
const over = (list, group, key, days, hour) => list.reduce((n, r) => n + (r[group] ? sum(r[group][key], days, hour) : 0), 0);
const share = (part, whole) => whole >= SOME ? 100 * part / whole : null;

// One figure for any set of blocks, stop rows or routes.
export function measure(show, list, days, hour = null, needed = 1) {
  if (show === "speed") {
    const s = over(list, "travel", "s", days, hour), counts = list[0]?.travel?.n;
    const seen = counts ? over(list, "travel", "n", days, hour) : Infinity;
    return {value: s && seen >= needed * list.length ? over(list, "travel", "m", days, hour) / s * MPH : null, n: counts ? seen : s};
  }
  if (show === "ontime") {
    const n = over(list, "on_time", "n", days, hour), early = over(list, "on_time", "early", days, hour), late = over(list, "on_time", "late", days, hour);
    return {value: share(n - early - late, n), n, early: share(early, n), late: share(late, n)};
  }
  const n = over(list, "headways", "n", days, hour);
  return {value: share(over(list, "headways", "bunched", days, hour), n), n, gapped: share(over(list, "headways", "gapped", days, hour), n)};
}

// Average wait for someone who just turns up, against the wait the timetable plans.
export function waits(list, days, hour = null) {
  const hours = Array.isArray(hour) ? hour : [hour];
  const add = (group, key) => hours.reduce((total, h) => total + over(list, group, key, days, h), 0);
  const n = add("headways", "n");
  if (n < ENOUGH) return null;
  const wait = add("headways", "s2") / 2 / add("headways", "s1"), planned = add("plan", "p2") / 2 / add("plan", "p1");
  return {wait, planned, extra: wait - planned};
}

export const series = (show, list, days, needed) =>
  Array.from({length: LAST - FIRST + 1}, (_, i) => measure(show, list, days, FIRST + i, needed));

// A block's path in map feet, with its box and a smooth direction at every vertex.
export function shape(block, index) {
  const points = [];
  for (let i = 0; i < block.path.length; i += 2) points.push([block.path[i] / 10, block.path[i + 1] / 10]);
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const right = points.map((p, i) => {
    const a = points[Math.max(i - 1, 0)], b = points[Math.min(i + 1, points.length - 1)];
    const x = b[0] - a[0], y = b[1] - a[1], size = Math.hypot(x, y) || 1;
    return [y / size, -x / size];
  });
  return {...block, index, points, right, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]};
}

// The two directions of a street sit side by side, each on the right-hand side as driven.
export const beside = (block, feet) => block.points.map(([x, y], i) => [x + block.right[i][0] * feet, y + block.right[i][1] * feet]);

export function nearestBlock(blocks, x, y, reach, aside) {
  let best = reach, found = null;
  for (const b of blocks) {
    const room = best + aside;
    if (x < b.box[0] - room || x > b.box[2] + room || y < b.box[1] - room || y > b.box[3] + room) continue;
    const line = beside(b, aside);
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1], u = line[i][0] - ax, v = line[i][1] - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * u + (y - ay) * v) / (u * u + v * v || 1)));
      const d = Math.hypot(x - ax - t * u, y - ay - t * v);
      if (d < best) { best = d; found = b; }
    }
  }
  return found;
}

// Links: #route=1&show=bunching&days=saturday&hour=17
export function readHash(hash) {
  const text = hash.replace(/^#/, "");
  if (["method", "scorecard", "week"].includes(text)) return null;
  const q = new URLSearchParams(text), hour = Number(q.get("hour"));
  return {
    show: Object.hasOwn(SHOWS, q.get("show")) ? q.get("show") : "speed",
    days: Math.max(0, KINDS.indexOf(q.get("days"))),
    hour: q.has("hour") && Number.isInteger(hour) && hour >= FIRST && hour <= LAST ? hour : null,
    route: q.get("route"), stop: q.get("stop"), street: q.get("street"),
  };
}
export function writeHash({show, days, hour, route, stop, street}) {
  const q = new URLSearchParams();
  if (route) q.set("route", route);
  if (stop) q.set("stop", stop);
  if (street) q.set("street", street);
  if (show !== "speed") q.set("show", show);
  if (days) q.set("days", KINDS[days]);
  if (hour != null) q.set("hour", hour);
  return q.size ? "#" + q : "";
}

const plain = text => text.toLowerCase().replaceAll(".", "").replace(/\bmass\b/, "massachusetts").replace(/\bavenue\b/, "ave")
  .replace(/\bstreet\b/, "st").replace(/\broad\b/, "rd").replace(/^route\s+/, "").replace(/\s*[@&/]\s*|\s+and\s+/, " at ").replace(/\s+/g, " ").trim();
// Routes first, then streets, then stops.
export function search(things, words) {
  const term = plain(words);
  if (!term) return [];
  const rank = t => { const key = plain(t.name); return key === term ? 0 : key.startsWith(term) ? 1 : 2; };
  return things.filter(t => t.kind === "route" ? t.id === term || term.length > 2 && plain(t.note).includes(term) : plain(t.name).includes(term) || t.id === term)
    .map((t, i) => [t, rank(t), i]).sort((a, b) => (a[0].kind !== "route") - (b[0].kind !== "route") || a[1] - b[1] || a[2] - b[2]).slice(0, 14).map(([t]) => t);
}

export function blend(a, b, t) {
  const part = i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0");
  return "#" + part(1) + part(3) + part(5);
}
