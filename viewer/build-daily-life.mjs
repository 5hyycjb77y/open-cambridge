// Run from the repository root with Node 24. Reuse Walk's measured sidewalk
// fitting offline, without running a route planner on every visitor's phone.
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { createRouter } from "./commute-route.mjs";
import { createSurfaces, buildPath } from "./commute-path.mjs";
import { createWalls } from "./roam.mjs";
import buses from "../data/bus-routes.json" with { type: "json" };

const read = name => JSON.parse(gunzipSync(readFileSync("walk/" + name)));
const { B } = read("sites.dat"), streets = read("streets.json.gz");
const router = createRouter(read("commute-graph.json.gz")), surfaces = createSurfaces(streets);
const sites = [];
for (const b of B) {
  const box = b.box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [ring] of b[3]) for (let i = 0; i < ring.length; i++) {
    box[i % 2] = Math.min(box[i % 2], ring[i] / 10);
    box[2 + i % 2] = Math.max(box[2 + i % 2], ring[i] / 10);
  }
  if (b[2] === "BLDG") sites.push({ x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, height: b[1] });
}
const { inside } = createWalls(B);
let state = 431462;
const random = () => ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296);
const pick = list => list[Math.floor(random() * list.length)];

// Keep bends within 0.35 ft of the fitted route while compressing straight runs.
function compress(points) {
  const xy = [];
  function keep(lo, hi) {
    const [a, b] = points[lo], dx = points[hi][0] - a, dy = points[hi][1] - b, d2 = dx * dx + dy * dy || 1;
    let worst = .35 ** 2, at = -1;
    for (let i = lo + 1; i < hi; i++) {
      const x = points[i][0] - a, y = points[i][1] - b;
      const t = Math.min(1, Math.max(0, (x * dx + y * dy) / d2));
      const gap = (x - t * dx) ** 2 + (y - t * dy) ** 2;
      if (gap > worst) { worst = gap; at = i; }
    }
    if (at < 0) xy.push(Math.round(a * 10), Math.round(b * 10));
    else { keep(lo, at); keep(at, hi); }
  }
  keep(0, points.length - 1);
  xy.push(...points.at(-1).slice(0, 2).map(n => Math.round(n * 10)));
  return xy;
}
function fit(start, end) {
  const route = router.route(start, end, "walk");
  if (!route.ok || route.feet < 280 || route.feet > 8000) return;
  const path = buildPath(route, { surfaces, inside });
  if (path.points.some(([x, y]) => inside(x, y))) return;
  const xy = compress(path.points);
  return [route.legs[0].street, route.legs.at(-1).street, xy];
}
const routes = [];
const stops = buses.stops.map(({ name, point: [x, y] }) => ({ name, x, y }));
const workplaces = sites.filter(b => b.height > 43);
for (const [purpose, count] of [["work", 660], ["bus", 450], ["visit", 1250]]) {
  let done = 0;
  for (let attempt = 0; done < count && attempt < count * 12; attempt++) {
    const home = pick(sites), options = purpose === "bus" ? stops : purpose === "work" ? workplaces : sites;
    const max = { work: 5200, bus: 1900, visit: 2600 }[purpose];
    const nearby = options.filter(p => (p.x - home.x) ** 2 + (p.y - home.y) ** 2 <= max ** 2);
    if (!nearby.length) continue;
    const goal = pick(nearby), row = fit(home, goal);
    if (!row || !row[0] || !row[1]) continue;
    if (purpose === "bus") row[1] = goal.name;
    routes.push([purpose, ...row]);
    done++;
  }
  if (done !== count) throw Error("Too few routes for " + purpose);
  console.log(purpose, done);
}

// A fictional day. End the 75 above ground at the Common before the
// Harvard tunnel. The rider walks through the square to meet the 68.
const stop = id => buses.stops.find(s => s.id === id).point;
const pattern = (id, name) => buses.routes.find(r => r.id === id).patterns.find(p => p.name === name);
const first = pattern("75", "Belmont Center - Harvard Station").line;
const second = pattern("68", "Harvard Square - Kendall/MIT Station").line;
const huron = stop("2083"), common = first[82], office = [6550, -5210], central = [2140, -4435];
const home = [-7400, 1058];
function scene(start, title, from, to, via) {
  const points = via && [from, ...via, to];
  const route = via ? { mode: "drive", legs: [{ street: title, points, class: 2, oneWay: 0 }] } :
    router.route({ x: from[0], y: from[1] }, { x: to[0], y: to[1] }, "walk");
  const path = buildPath(route, { surfaces, inside });
  const xy = compress(path.points);
  if (to === home && (xy.at(-2) !== home[0] * 10 || xy.at(-1) !== home[1] * 10)) xy.push(...home.map(v => v * 10));
  if (path.points.some(([x, y]) => inside(x, y))) throw Error("Obstructed route " + title);
  return [start, title, xy];
}
const story = [
  // Trace the south sidewalk toward the inbound stop. The router chose
  // the opposite curb here, requiring two extra crossings of Huron.
  [457, "Huron Ave porch → Gurney St", [home, [-7360, 1068], [-7300, 1085], [-7200, 1111],
    [-7160, 1119], [-7141, 1122], [-7100, 1128], [-7060, 1134], [-7020, 1136], huron]
    .flatMap(p => p.map(n => Math.round(n * 10)))],
  scene(460, "75 · Harvard via Huron Ave", [-7007, 1160], common, first.slice(55, 82)),
  scene(472, "Cambridge Common → Harvard Square", common, second[0]),
  scene(481, "68 · Kendall/MIT", second[0], second.at(-1), second.slice(1,-1)),
  scene(495, "Kendall Square → the lab", second.at(-1), office),
  scene(1035, "Meet friends at a Central Square bar", office, central),
  scene(1200, "Walk home to Huron Ave", central, home),
];
writeFileSync("walk/daily-life.json.gz", gzipSync(JSON.stringify({ routes, story }), { level: 9 }));
