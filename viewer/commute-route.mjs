// Finds a route through walk/commute-graph.json.gz, which commute_graph.py writes from the
// City's street centerlines. Bikes use the simulated bikes' streets, lanes and paths instead, from
// bikeGraph below. Everything runs here, so no address leaves the browser.
// Units are local feet and seconds. Headings are radians clockwise from north.
const MPH = 5280 / 3600;
// Feet per second. Driving depends on the City's street class: 0 local, 1 highway, 2 main street.
export const SPEED = { walk: 3 * MPH, bike: 12 * MPH, drive: [16 * MPH, 25 * MPH, 22 * MPH] };
const BLOCK = 6; // seconds a car loses at each corner it passes, as in traffic/trips.py

// Limited-access roads. The City maps no sidewalk along Route 2, and the other is a bridge for cars.
const CARS_ONLY = ["Concord Tpk", "Memorial Dr overpass"];
// Roads where City sidewalks and footpaths are missing for long stretches. Walkers use them only
// when the other way around is twice as long.
const AVOID = ["Alewife Brook Pkwy", "Alewife T Station Access Rd", "Gerrys Landing Rd"];
// How far a rider will go to use one kind of street instead of another, as FEEL in bikes/network.py.
const FEEL = { path: 0.85, separated: 0.85, lane: 0.95, quiet: 1, main: 1.2, highway: 2.5 };
// What a right turn, a left turn and turning back at a dead end add when comparing routes:
// feet for walk and bike, seconds for drive. Reported distances and times leave this out.
const TURN = { walk: [20, 20, 40], bike: [60, 90, 150], drive: [8, 14, 30] };

const REACH = 750; // ft. A point farther than this from every street is not in Cambridge
// The street in the address wins if it is at most this far, and not far behind the nearest one.
const NAMED = { most: 1000, behind: (away) => 250 + 2 * away };
const CORNER = 1; // ft. Closer than this to a corner is at the corner
const APART = 15; // ft. A trip shorter than this is no trip
const LOOK = 40; // ft of street used to measure its direction at a corner

const names = { street: "st", avenue: "ave", road: "rd", drive: "dr", tpke: "tpk", turnpike: "tpk", mass: "massachusetts" };
const plain = (street = "") =>
  street.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(/\s+/).map((w) => names[w] ?? w).join("");
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function turnName(angle) {
  const a = Math.abs(angle) * (180 / Math.PI);
  if (a < 20) return "straight";
  return (a < 50 ? "slight " : a < 130 ? "" : "sharp ") + (angle > 0 ? "right" : "left");
}

// The part of a line between two distances along it.
function trim(points, along, from, to) {
  const at = (d) => {
    let i = 1;
    while (i < points.length - 1 && along[i] < d) i++;
    const t = Math.min(1, Math.max(0, (d - along[i - 1]) / (along[i] - along[i - 1] || 1)));
    const [a, b] = [points[i - 1], points[i]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  return [at(from), ...points.filter((_, i) => along[i] > from + 0.01 && along[i] < to - 0.01), at(to)];
}

// A binary heap of [cost, state] pairs.
function createQueue() {
  const heap = [];
  return {
    push(cost, state) {
      let i = heap.push([cost, state]) - 1;
      while (i && heap[(i - 1) >> 1][0] > heap[i][0]) {
        const up = (i - 1) >> 1;
        [heap[i], heap[up]] = [heap[up], heap[i]];
        i = up;
      }
    },
    pop() {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let i = 0; ;) {
          let least = i;
          for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[least][0]) least = c;
          if (least === i) break;
          [heap[i], heap[least]] = [heap[least], heap[i]];
          i = least;
        }
      }
      return top;
    },
  };
}

// The simulated bikes' network, from read() in bikes/model.mjs, as a graph for createRouter.
export function bikeGraph({ lines, links }) {
  const names = [...new Set(lines.map((l) => l.street))], edges = [];
  for (const { line, way, from, to } of links) {
    const { street, kind, points } = lines[line];
    if (edges[line]) edges[line][3] = 0; // a second link means both directions are open
    else edges[line] = [names.indexOf(street), ...(way > 0 ? [from, to] : [to, from]), way, kind, 0, points.flat().map((v) => v * 10)];
  }
  return { names, edges };
}

export function createRouter(graph) {
  const edges = graph.edges.map(([name, from, to, oneWay, kind, footOnly, flat]) => {
    const points = [];
    for (let i = 0; i < flat.length; i += 2) points.push([flat[i] / 10, flat[i + 1] / 10]);
    const along = [0];
    for (let i = 1; i < points.length; i++)
      along.push(along[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const street = graph.names[name];
    return { street, key: plain(street), from, to, oneWay, class: kind, footOnly, points, along, feet: along.at(-1) };
  });
  // Search over a street and a direction, not over corners, so a turn can have a cost.
  // Way 2e runs along edge e from its first point to its last. Way 2e + 1 runs back.
  const tail = (w) => (w & 1 ? edges[w >> 1].to : edges[w >> 1].from);
  const head = (w) => (w & 1 ? edges[w >> 1].from : edges[w >> 1].to);
  const leaving = new Map();
  for (let w = 0; w < edges.length * 2; w++) {
    if (!leaving.has(tail(w))) leaving.set(tail(w), []);
    leaving.get(tail(w)).push(w);
  }
  // Direction of travel at the start and end of each way.
  const heading = (e, a, b) => {
    const line = trim(edges[e].points, edges[e].along, a, b), p = line[0], q = line.at(-1);
    return Math.atan2(q[0] - p[0], q[1] - p[1]);
  };
  const outward = [], inward = [];
  edges.forEach((e, i) => {
    const first = heading(i, 0, Math.min(LOOK, e.feet)), last = heading(i, Math.max(0, e.feet - LOOK), e.feet);
    outward.push(first, last + Math.PI);
    inward.push(last, first + Math.PI);
  });
  const angle = (a, b) => wrap(outward[b] - inward[a]);

  const allowed = (w, mode) => {
    const e = edges[w >> 1];
    if (mode === "walk") return !CARS_ONLY.includes(e.street);
    if (e.footOnly) return false;
    return !e.oneWay || (e.oneWay === 1) === !(w & 1);
  };

  const modes = {};
  function rules(mode) {
    if (modes[mode]) return modes[mode];
    const open = Array.from({ length: edges.length * 2 }, (_, w) => allowed(w, mode));
    // Where each way can go next. Turning back is only for dead ends.
    const next = open.map((ok, w) => {
      if (!ok) return [];
      const on = leaving.get(head(w)).filter((v) => open[v]);
      const ahead = on.filter((v) => v !== (w ^ 1));
      return ahead.length ? ahead : on;
    });
    const back = open.map(() => []);
    next.forEach((to, w) => to.forEach((v) => back[v].push(w)));
    // The main network: the largest set of ways that can all reach each other.
    const spread = (links, start) => {
      const seen = new Set([start]);
      for (const w of seen) for (const v of links[w]) seen.add(v);
      return seen;
    };
    let main = new Set(), first = -1;
    const tried = new Set();
    for (let w = 0; w < open.length; w++) {
      if (!open[w] || tried.has(w)) continue;
      const there = spread(next, w), andBack = spread(back, w);
      const group = new Set([...there].filter((v) => andBack.has(v)));
      group.forEach((v) => tried.add(v));
      if (group.size > main.size) [main, first] = [group, w];
    }
    // Near the city line some one-way streets only leave for Somerville, and others only come
    // from there. A trip can end on the first kind and start on the second.
    const usable = first < 0 ? { start: main, end: main } : { start: spread(back, first), end: spread(next, first) };
    const weight = edges.map((e) => mode === "drive" ? 1 / SPEED.drive[e.class] : mode === "bike" ? FEEL[e.class] ?? 1 : AVOID.includes(e.street) ? 2 : 1);
    const [right, left, around] = TURN[mode];
    const turning = (a, b) => {
      if (b === (a ^ 1)) return around;
      const t = angle(a, b) / (Math.PI / 2), size = Math.min(1.5, Math.abs(t));
      return size < 0.3 ? 0 : size * (t > 0 ? right : left);
    };
    return (modes[mode] = { open, next, usable, weight, turning, corner: mode === "drive" ? BLOCK : 0 });
  }

  // The nearest street that can be used for a trip, or the named one when it is reasonably
  // close. use says whether the trip starts or ends here. Without it the street must suit both.
  function locate({ x, y, street }, mode, use) {
    const { usable } = rules(mode), wanted = plain(street);
    const fits = (w) => (use ? usable[use].has(w) : usable.start.has(w) && usable.end.has(w));
    let best = null, named = null;
    edges.forEach((e, edge) => {
      if (!fits(2 * edge) && !fits(2 * edge + 1)) return;
      const same = wanted && e.key === wanted;
      for (let i = 1; i < e.points.length; i++) {
        const [ax, ay] = e.points[i - 1], dx = e.points[i][0] - ax, dy = e.points[i][1] - ay;
        const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        const away = Math.hypot(ax + dx * t - x, ay + dy * t - y);
        const nearest = away < (best?.away ?? REACH), nearestNamed = same && away < (named?.away ?? NAMED.most);
        if (!nearest && !nearestNamed) continue;
        const hit = { edge, d: e.along[i - 1] + (e.along[i] - e.along[i - 1]) * t, x: ax + dx * t, y: ay + dy * t, away };
        if (nearest) best = hit;
        if (nearestNamed) named = hit;
      }
    });
    return named && named.away <= NAMED.behind(best?.away ?? REACH) ? named : best;
  }

  // The corner a point stands on, or null when it is partway along a street.
  const cornerAt = ({ edge, d }) =>
    d < CORNER ? edges[edge].from : edges[edge].feet - d < CORNER ? edges[edge].to : null;

  // Dijkstra's algorithm. Returns [way, from, to] pieces, with distances measured along each way.
  function search(start, end, mode) {
    const { open, next, weight, turning, corner } = rules(mode);
    const cost = new Float64Array(edges.length * 2).fill(Infinity);
    const before = new Int32Array(edges.length * 2).fill(-1);
    const queue = createQueue();
    const startCorner = cornerAt(start), endCorner = cornerAt(end);
    const along = (w, p) => (w & 1 ? edges[p.edge].feet - p.d : p.d);
    let best = Infinity, last = -1, final = -1;
    const finish = (total, from, way) => {
      if (total < best) [best, last, final] = [total, from, way];
    };
    const relax = (total, from, way) => {
      if (total >= cost[way]) return;
      cost[way] = total;
      before[way] = from;
      queue.push(total, way);
    };
    const enter = (so_far, from, way) => {
      if (endCorner === null && way >> 1 === end.edge) finish(so_far + along(way, end) * weight[end.edge], from, way);
      relax(so_far + edges[way >> 1].feet * weight[way >> 1], from, way);
    };
    if (startCorner !== null) for (const w of leaving.get(startCorner)) open[w] && enter(0, -1, w);
    else
      for (const w of [2 * start.edge, 2 * start.edge + 1]) {
        if (!open[w]) continue;
        const from = along(w, start), to = along(w, end);
        if (endCorner === null && end.edge === start.edge && to > from) finish((to - from) * weight[start.edge], -1, w);
        relax((edges[start.edge].feet - from) * weight[start.edge], -1, w);
      }
    for (let top; (top = queue.pop()) && top[0] < best;) {
      const [total, w] = top;
      if (total > cost[w]) continue;
      if (endCorner !== null && head(w) === endCorner) {
        finish(total, before[w], w);
        break;
      }
      for (const v of next[w]) enter(total + corner + turning(w, v), w, v);
    }
    if (final < 0) return null;
    const ways = [final];
    for (let w = last; w >= 0; w = before[w]) ways.unshift(w);
    return ways.map((w, i) => [w,
      i || startCorner !== null ? 0 : along(w, start),
      i < ways.length - 1 || endCorner !== null ? edges[w >> 1].feet : along(w, end)]);
  }

  // One line of directions for each street, in order.
  function directions(ways, legs) {
    const steps = [];
    legs.forEach((leg, i) => {
      const same = steps.at(-1);
      if (same?.street === leg.street) same.feet += leg.feet;
      else steps.push({ street: leg.street, feet: leg.feet, turn: i ? turnName(angle(ways[i - 1], ways[i])) : null });
    });
    // Crossing a wide street can put a few feet of it in the middle of another.
    for (let i = steps.length - 2; i > 0; i--)
      if (steps[i].feet < 60 && steps[i - 1].street === steps[i + 1].street) {
        steps[i - 1].feet += steps[i].feet + steps[i + 1].feet;
        steps.splice(i, 2);
      }
    return steps;
  }

  function route(from, to, mode) {
    const start = locate(from, mode, "start");
    if (!start) return { ok: false, reason: "start" };
    const end = locate(to, mode, "end");
    if (!end) return { ok: false, reason: "end" };
    if (Math.hypot(end.x - start.x, end.y - start.y) < APART) return { ok: false, reason: "same" };
    const pieces = search(start, end, mode);
    if (!pieces) return { ok: false, reason: "none" };
    const legs = pieces.map(([w, a, b]) => {
      const e = edges[w >> 1], reversed = Boolean(w & 1);
      const points = trim(e.points, e.along, ...(reversed ? [e.feet - b, e.feet - a] : [a, b]));
      if (reversed) points.reverse();
      return { street: e.street, class: e.class, footOnly: e.footOnly, edge: w >> 1, reversed, oneWay: e.oneWay, points, from: a, feet: b - a };
    });
    const feet = legs.reduce((sum, l) => sum + l.feet, 0);
    const seconds = mode === "drive"
      ? legs.reduce((sum, l) => sum + l.feet / SPEED.drive[l.class], BLOCK * (legs.length - 1)) : feet / SPEED[mode];
    return { ok: true, mode, feet, seconds, legs, steps: directions(pieces.map((p) => p[0]), legs),
      start: legs[0].points[0], end: legs.at(-1).points.at(-1) };
  }

  return { locate, route };
}
