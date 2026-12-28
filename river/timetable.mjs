// Fills a day with outings so that no two boats ever come close, and writes
// river/timetable.json. Run: node river/timetable.mjs
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { TYPES, OUTINGS, WAIT, along, courseOf, docksOf } from "./crews.mjs";

export const TICK = 4; // Seconds between checks.
// Do two boats, oars out, come within a few feet? Separating axes.
export function close(a, A, b, B, gap = 3) {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (dx * dx + dy * dy > 6400) return false;
  const u = [Math.sin(a.heading), Math.cos(a.heading)], v = [Math.sin(b.heading), Math.cos(b.heading)];
  const span = (T, w, n) => (T.length / 2) * Math.abs(w[0] * n[0] + w[1] * n[1]) + T.reach * Math.abs(w[1] * n[0] - w[0] * n[1]);
  return [u, [u[1], -u[0]], v, [v[1], -v[0]]].every((n) => Math.abs(dx * n[0] + dy * n[1]) < span(A, u, n) + span(B, v, n) + gap);
}

// How many crews to aim for, by hour. College and club mornings, a quiet
// middle of the day, and full afternoons. An estimate, not a count.
const WANTED = [[5.4, 0], [6, 24], [8.6, 26], [10, 16], [13.5, 15], [15, 24], [17.8, 26], [19, 12], [20, 0]];
function wanted(hour) {
  for (let i = 1; i < WANTED.length; i++) if (hour <= WANTED[i][0]) {
    const [a, p] = WANTED[i - 1], [b, q] = WANTED[i];
    return Math.max(0, p + ((q - p) * (hour - a)) / (b - a));
  }
  return 0;
}
const college = (club) => ["newell", "radcliffe", "bu", "mit"].includes(club);
const suits = (club, hour) => (college(club) ? (hour < 8.8 || (hour > 14.8 && hour < 18) ? 1 : 0.12) : hour < 9 || hour > 16.5 ? 0.75 : 1);

export function build() {
  let seed = 1636;
  const random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const tracks = OUTINGS.map((o, i) => docksOf(o.club).map((_, d) => {
    const c = courseOf(i, d), out = [];
    for (let t = -WAIT; t <= c.total + WAIT; t += TICK) out.push(along(c, t));
    return { c, out };
  }));
  const day = [], used = OUTINGS.map(() => 0);
  const clear = (i, d, start) => {
    const { out } = tracks[i][d], T = TYPES[OUTINGS[i].type], from = (start - WAIT) / TICK;
    return day.every((q) => {
      const a = Math.max(from, q.from), b = Math.min(from + out.length, q.from + q.out.length);
      for (let k = a; k < b; k++) if (close(out[k - from], T, q.out[k - q.from], q.T)) return false;
      return true;
    });
  };
  for (let t = 5.5 * 3600; t < 19 * 3600; t += TICK * 5) {
    const hour = t / 3600, now = day.filter((q) => q.start < t + 1 && q.start + q.total > t).length;
    if (now >= wanted(hour)) continue;
    const order = OUTINGS.map((o, i) => [(suits(o.club, hour) * (0.35 + random())) / (1 + used[i]), i]).sort((a, b) => b[0] - a[0]);
    // At most one boat shoves off at each step, so launches look unhurried.
    search: for (const [, i] of order.slice(0, 12)) for (let d = 0; d < tracks[i].length; d++) {
      const { c, out } = tracks[i][d];
      if (t + c.total > 20 * 3600 || !clear(i, d, t)) continue;
      day.push({ i, d, start: t, total: c.total, from: (t - WAIT) / TICK, out, T: TYPES[OUTINGS[i].type] });
      used[i]++;
      break search;
    }
  }
  return day.map((q) => [q.i, q.d, q.start]);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const day = build();
  writeFileSync(new URL("./timetable.json", import.meta.url), JSON.stringify(day) + "\n");
  console.log(day.length, "outings");
}
