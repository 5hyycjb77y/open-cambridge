import { cambridgeClock } from "../traffic/model.mjs";
import { finishNow } from "./slices.mjs";

// The shared traffic clock resolves the time zone to whole seconds.
// Keep the same instant's fraction for a smooth walking pose.
export function localSeconds(instant) {
  return cambridgeClock(instant).minute * 60 + new Date(instant).getMilliseconds() / 1000;
}

// Synthetic weekdays in local feet. The ACS counts *usual* modes. The
// likelihood of going out and the timing are model inputs, see DAILY-LIFE.md.
export const population = 121203;
export const totals = { work: Math.round(15844 * .8), bus: Math.round(14143 * .8), visit: Math.round(population * .45) };
const day = 86400, width = 512;
const key = (i, j) => i * 1000 + j;
const wrap = t => ((t % day) + day) % day;
function unit(n) {
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function plan(id, kind, seconds) {
  const roll = i => unit(id * 19 + i);
  const spread = roll(1) + roll(2) + roll(3) - 1.5;
  // One main shift, earlier and later shifts, and some night workers.
  const shift = roll(4);
  const start = kind === "visit"
    ? roll(5) < .05 ? 1440 * roll(6) : roll(5) < .55 ? 510 + 740 * roll(6) : (roll(6) < .5 ? 720 : 1050) + spread * 118
    : (shift < .06 ? 1290 : shift < .16 ? 825 : shift < .3 ? 375 : 495) + spread * 107;
  const wait = kind === "visit" ? 12 + roll(7) * 73 : 420 + roll(7) * 120;
  const out = wrap(Math.round(start * 60)), back = wrap(out + Math.round(seconds + wait * 60));
  return [out, back];
}

function track(xy) {
  const points = [], along = [];
  let length = 0;
  for (let k = 0; k < xy.length; k += 2) {
    const x = xy[k] / 10, y = xy[k + 1] / 10;
    if (points.length) {
      const [a, b] = points.at(-1), d = Math.hypot(x - a, y - b);
      if (!d) continue;
      length += d;
    }
    points.push([x, y]);
    along.push(length);
  }
  function sample(d) {
    d = Math.max(0, Math.min(length, d));
    let i = 0, j = points.length - 1;
    while (i + 1 < j) {
      const m = (i + j) >> 1;
      if (d < along[m]) j = m;
      else i = m;
    }
    const [x, y] = points[i], [a, b] = points[j], t = (d - along[i]) / (along[j] - along[i]);
    return [x + (a - x) * t, y + (b - y) * t];
  }
  return { points, length, sample };
}

// Estimate a tangent from samples on either side, also at a corner or endpoint.
function heading(line, station, reverse, bus) {
  const look = (bus ? 10 : 3) * (reverse ? -1 : 1);
  const [a, b] = line.sample(station - look), [c, e] = line.sample(station + look);
  return Math.atan2(c - a, e - b);
}

// Same positions for a background walker and for the neighbor on a shared walk.
export function travelPath(leg, start = 0) {
  const { line, reverse, seconds, title, bus } = leg, speed = line.length / seconds;
  const duration = seconds - start;
  function at(t) {
    const elapsed = Math.max(0, Math.min(duration, t)), d = speed * (elapsed + start);
    if (leg.pose) {
      const p = leg.pose(elapsed + start);
      return { x: p.x, y: p.y, d, travel: p.travel, effort: p.effort, heading: -p.yaw,
        speed: elapsed < duration ? leg.pace * p.effort : 0, street: title, done: elapsed === duration };
    }
    const station = reverse ? line.length - d : d;
    const [x, y] = line.sample(station);
    return { x, y, d, heading: heading(line, station, reverse, bus), speed: elapsed < duration ? speed : 0, street: title, done: elapsed === duration };
  }
  return { at, duration, length: speed * duration };
}

const first = ["Jules", "Ashley", "Jordan", "Noor", "Ren", "Alex", "Kit", "Sam", "Lee", "Riley", "Sky", "Taylor", "Robin", "Dee", "Harper", "Mika"];
const jobs = ["Teacher", "Cook", "Engineer", "Biologist", "Designer", "Nurse", "Librarian", "Lab assistant", "Cashier", "Researcher", "Accountant", "Technician"];
const errands = ["See a friend", "Pick up groceries", "Meet for coffee", "Take a break", "Run an errand"];
function profile(route, id, out, back, seconds) {
  const { kind, home, destination, line } = route;
  const name = first[Math.floor(unit(id) * first.length)];
  const job = jobs[Math.floor(unit(id + 392) * jobs.length)];
  const purpose = kind === "work" ? "Work" : kind === "bus" ? "Bus to work" : errands[id % errands.length];
  return { name, job, id, kind, legs: [
    { start: out, title: purpose + " · " + destination, line, seconds },
    { start: back, title: "Home · " + home, line, seconds, reverse: true },
  ] };
}

export function storyResident(records) {
  return { name: "Ari", job: "Lab technician", id: 999, legs: records.map(([time, title, xy], i) => {
    const line = track(xy), bus = i === 1 ? "75" : i === 3 ? "68" : "";
    return { line, title, bus, start: time * 60, seconds: bus ? (bus === "75" ? 660 : 780) : Math.round(line.length / 4.25) };
  }) };
}

export function createDailyLife(data, streetAt) {
  return finishNow(dailyLifeSteps(data, streetAt));
}

// Index routes once in travel order. A route crossing a cell several times
// still has one entry. A camera query only evaluates cohorts near that block.
export function* dailyLifeSteps({ routes, story }, streetAt = () => "") {
  // Preserve the existing hand-fitted sidewalk and jogging loops. Cache only
  // their fixed features. Playback must snapshot both clocks at selection.
  const lines = new WeakMap();
  function onLane(lane, seconds, now, pose) {
    const { id, role, cycle, offset, speed, area, length } = lane;
    let line = lines.get(lane);
    if (!line) {
      const points = lane.points.map(({ x, y }) => [x, y]);
      const place = p => streetAt(...p) || (area === "avenue" ? "Mass Ave" : "Charles River path");
      const goal = role === "jog" ? "Run to the turnaround" : area === "avenue" ? errands[id % errands.length] : "Riverside stroll";
      line = { points, length, titles: [goal + " · " + place(points.at(-1)), "Return · " + place(points[0])] };
      lines.set(lane, line);
    }
    const phase = (seconds + offset) % (2 * cycle), index = phase >= cycle ? 1 : 0;
    const legs = line.titles.map((title, i) => ({
      title, line, reverse: !!i, start: wrap(now - phase + i * cycle), seconds: cycle, pace: speed,
      pose: t => pose(id, Math.max(-offset, seconds - phase + i * cycle + t)),
    }));
    const name = first[Math.floor(unit(id) * first.length)], job = jobs[Math.floor(unit(id + 392) * jobs.length)];
    const resident = { name, job, id, kind: role === "jog" ? "run" : "visit", role, legs };
    return { resident, index, elapsed: phase - index * cycle };
  }
  const tiles = new Map(), count = {}, tally = {}, change = new Int32Array(1441);
  for (const [kind] of routes) count[kind] = (count[kind] ?? 0) + 1;
  let serial = 1000, midnight = 0;
  function add(out, duration) {
    const a = Math.ceil(out / 60), b = Math.ceil((out + duration) / 60);
    change[a]++;
    change[b % 1440]--;
    if (b >= 1440) midnight++;
  }
  // Let Walk handle input and paint while the index is being built. Only the
  // completed index is visible to the street and the Walk with a neighbor panel.
  let built = 0;
  for (const [kind, home, destination, xy] of routes) {
    const line = track(xy), n = tally[kind] ?? 0;
    const size = Math.floor((n + 1) * totals[kind] / count[kind]) - Math.floor(n * totals[kind] / count[kind]);
    tally[kind] = n + 1;
    const index = new Set();
    for (let d = 0; d < line.length + 100; d += 100) {
      const [x, y] = line.sample(d);
      index.add(key(Math.floor(x / width), Math.floor(y / width)));
    }
    const route = {
      line, home, destination, kind, times: new Uint32Array(size * 3),
      begin: serial, end: serial + size, last: -1, minuteEnd: -1, active: [],
    };
    for (const cell of index) {
      if (!tiles.has(cell)) tiles.set(cell, []);
      tiles.get(cell).push(route);
    }
    for (; serial < route.end; serial++) {
      const duration = Math.round(line.length / (3.75 + unit(serial + 7) * .98));
      const [out, back] = plan(serial, kind, duration), offset = (serial - route.begin) * 3;
      route.times[offset] = out;
      route.times[offset + 1] = back;
      route.times[offset + 2] = duration;
      add(out, duration);
      add(back, duration);
    }
    if (++built % 16 === 0) yield;
  }
  for (let i = 0; i < 1440; i++) change[i] = midnight += change[i];
  // Reuse one minute of candidates per route while the clock moves. Test actual
  // departures and arrivals again at the exact frame time, in either direction.
  function possible(route, minuteEnd) {
    if (route.minuteEnd === minuteEnd) return route.active;
    route.minuteEnd = minuteEnd;
    const { times, active } = route;
    active.length = 0;
    for (let k = 0; k < times.length; k += 3) {
      // At the end of this minute, a leg that intersects it has started at
      // most its duration plus a minute ago, including through midnight.
      const span = times[k + 2] + 60;
      if (wrap(minuteEnd - times[k]) <= span || wrap(minuteEnd - times[k + 1]) <= span) active.push(k);
    }
    return active;
  }
  let query = 0;
  function nearby(x, y, radius, now, visit, omit) {
    query++;
    const reach = radius + 100, minuteEnd = (Math.floor(now / 60) + 1) * 60;
    for (let i = Math.floor((x - reach) / width); i <= (x + reach) / width; i++) {
      for (let j = Math.floor((y - reach) / width); j <= (y + reach) / width; j++) {
        for (const route of tiles.get(key(i, j)) ?? []) {
          if (route.last === query) continue;
          route.last = query;
          for (const offset of possible(route, minuteEnd)) {
            const id = route.begin + offset / 3;
            if (id === omit) continue;
            const a = route.times[offset], b = route.times[offset + 1], seconds = route.times[offset + 2];
            const index = wrap(now - a) < seconds ? 0 : wrap(now - b) < seconds ? 1 : -1;
            if (index < 0) continue;
            // Only a short portion of a long route is in range. Check the position
            // before building an itinerary and looking both ways for a heading.
            const elapsed = wrap(now - (index ? b : a)), { line } = route;
            const travel = line.length / seconds * elapsed, station = index ? line.length - travel : travel;
            const [east, north] = line.sample(station);
            if ((east - x) ** 2 + (north - y) ** 2 > radius ** 2) continue;
            const resident = profile(route, id, a, b, seconds), yaw = -heading(line, station, index === 1);
            visit({ x: east, y: north, yaw, role: "walk", travel, effort: 1,
              fade: Math.min(1, elapsed, seconds - elapsed), resident, index, elapsed }, id);
          }
        }
      }
    }
  }
  return { nearby, onLane, story: storyResident(story), outside: t => change[Math.floor(wrap(t) / 60)] };
}
