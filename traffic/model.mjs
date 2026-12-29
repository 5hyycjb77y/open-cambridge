// The simulation behind the traffic map. No page code here, so it can be tested alone.
// Everything follows from a day type, a time and a seed: the same three always give
// the same cars and crashes, which is why moving the clock never loses a car.

export const SPEED = { 1: 25, 2: 22, 0: 16 }; // miles per hour with nothing in the way
export const LEVELS = [0.35, 0.6, 0.85]; // share of a street's rough capacity where the color changes
const STEP = 2; // minutes of departures made at a time
const LOOKBACK = 60; // longest time, in minutes, a car stays on the map after setting off
export const CRUISE = 1300; // feet a driver goes on looking for a legal space before using a lot or garage
const NEAR = 130; // feet from a crash to the streets it blocks
export const CRASH_KINDS = {
  "SIDESWIPE, SAME DIRECTION": "Sideswipe in the same direction",
  ANGLE: "Crash at an angle",
  "REAR-END": "Rear-end crash",
  UNKNOWN: "Crash type unknown",
  "SINGLE VEHICLE CRASH": "Single-vehicle crash",
  "SIDESWIPE, OPPOSITE DIRECTION": "Sideswipe in opposite directions",
  "HEAD ON": "Head-on crash",
  "REAR TO REAR": "Rear-to-rear crash",
};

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

const wrap = (n, size) => ((n % size) + size) % size;

// Use the same Cambridge clock and the same simulated day in the map and Walk.
let fields;
export function cambridgeClock(instant) {
  fields ??= new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" });
  const p = Object.fromEntries(fields.formatToParts(instant).map(({ type, value }) => [type, value]));
  const day = p.weekday === "Sun" ? "sunday" : p.weekday === "Sat" ? "saturday" : "weekday";
  return { day, minute: +p.hour * 60 + +p.minute + +p.second / 60 };
}

export function carTime(day, minute, seed = 1) {
  return day + "-" + wrap(Math.floor(minute), 1440) + (seed === 1 ? "" : "-" + seed);
}

export function walkLink(day, minute, seed, { x, y }) {
  return `../walk.html?cars=${carTime(day, minute, seed)}#point=${x},${y}`;
}

// Counter locations are fitted and interpolated too. The source describes the
// input to the model, never a direct observation of the displayed volume.
export function basisLabel(basis) {
  switch (basis) {
    case "counter": return "Estimated with City sensor data.";
    case "recent": return "Estimated with a City turning count.";
    case "older": return "Estimated with an older City count.";
    default: return "Estimated without a local count.";
  }
}

// Feet of driving from the end of each street to the nearest one with a legal space, and which
// street to take next. One pass outward from every space at once serves every car: each just
// goes downhill. The idea is the "Dijkstra map" from Brogue, described on RogueBasin. With
// way -1 it runs backwards, for where a car that set off here had been parked.
function spaceMap(streets, way) {
  const [enter, leave] = way > 0 ? ["from", "to"] : ["to", "from"], feeds = new Map(), exits = new Map();
  for (const s of streets) exits.set(s[enter], (exits.get(s[enter]) ?? 0) + 1);
  streets.forEach((s, k) => feeds.set(s[leave], [...(feeds.get(s[leave]) ?? []), k]));
  const feet = streets.map((s) => (s.spaces.length ? 0 : Infinity)), next = streets.map(() => -1);
  // Roads with parking are all at distance zero. Settle them in street
  // order before searching positive distances. Repeatedly scanning the
  // whole set to find the next zero was quadratic in the parking supply.
  const parked = [];
  for (let k = 0; k < streets.length; k++) if (feet[k] === 0) parked.push(k);
  const open = new Set();
  let first = 0;
  while (first < parked.length || open.size) {
    let k = -1;
    if (first < parked.length) k = parked[first++];
    else {
      for (const j of open) if (k < 0 || feet[j] < feet[k]) k = j;
      open.delete(k);
    }
    if (feet[k] > CRUISE) break;
    for (const j of feeds.get(streets[k][enter]) ?? []) {
      if (streets[j][enter] === streets[k][leave] && exits.get(streets[j][leave]) > 1) continue; // turn around only at a dead end
      const total = feet[k] + streets[k].length;
      if (total < feet[j]) { feet[j] = total; next[j] = k; open.add(j); }
    }
  }
  return { feet, next };
}

// The streets a car takes from the block it wanted to the nearest one where it can park.
function downhill({ feet, next }, k) {
  const path = [];
  if (feet[k] <= CRUISE) while (next[k] >= 0 && path.length < 12) path.push((k = next[k]));
  return path;
}

export function read(data) {
  const streets = data.streets.map(([street, major, capacity, basis, from, to, oneWay, line, vehicles, lane = 6, parked = 14, curb = [], inner = null]) => {
    const points = [], along = [0];
    for (let i = 0; i < line.length; i += 2) points.push([line[i] / 10, line[i + 1] / 10]);
    for (let i = 1; i < points.length; i++) along.push(along[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    return { street, major, capacity, basis, from, to, oneWay: !!oneWay, points, along, length: along.at(-1) || 1, vehicles, lane, inner, parked, spaces: curb.flatMap((d, i) => (i % 2 ? [] : [[d, curb[i + 1]]])) };
  });
  const into = new Map(), busy = new Set(), corner = new Map();
  streets.forEach((s, k) => {
    into.set(s.to, [...(into.get(s.to) ?? []), k]);
    if (s.major !== "0") busy.add(s.to);
    for (const n of [s.from, s.to]) if (s.street) corner.set(n, (corner.get(n) ?? new Set()).add(s.street));
  });
  const routes = data.trips.routes.map(([startsParked, endsParked, perHour, path]) => ({ startsParked: !!startsParked, endsParked: !!endsParked, perHour, path }));
  const sums = data.trips.periods.map((_, p) => {
    let total = 0;
    return routes.map((r) => (total += r.perHour[p]));
  });
  return { ...data, streets, into, busy, corner, routes, sums, toSpace: spaceMap(streets, 1), fromSpace: spaceMap(streets, -1) };
}

// Counts describe whole hours, so ease between the middle of one hour and the next.
const eased = (minute, value) => {
  const h = wrap(minute, 1440) / 60 - 0.5, a = Math.floor(h), part = h - a;
  return value(wrap(a, 24)) * (1 - part) + value(wrap(a + 1, 24)) * part;
};

export const vehiclesPerHour = (city, k, day, minute) => {
  const row = city.streets[k].vehicles[city.days.indexOf(day)];
  return eased(minute, (h) => row[h]);
};

export function crashes(city, day, seed) {
  const next = random("crash", seed, day), found = [];
  const kinds = Object.entries(city.crashes.kinds);
  for (const [place, x, y, perYear] of city.crashes.places) {
    for (let h = 0; h < 24; h++) {
      if (next() >= perYear * city.crashes.clock[day][h]) continue;
      const minute = h * 60 + Math.floor(next() * 60);
      const [kind] = pick(kinds, ([, n]) => n, next());
      found.push({ place, x, y, perYear, minute, clear: minute + 25 + Math.floor(next() * 35), kind: CRASH_KINDS[kind] ?? CRASH_KINDS.UNKNOWN });
    }
  }
  found.sort((a, b) => a.minute - b.minute);
  for (const c of found) c.slow = around(city, c);
  return found;
}

// Streets that back up behind a crash: those leading to it, then the ones that feed them.
function around(city, { x, y }) {
  const slow = new Map();
  city.streets.forEach((s, k) => {
    const end = s.points.at(-1), middle = s.points[s.points.length >> 1];
    if (Math.hypot(end[0] - x, end[1] - y) < NEAR || Math.hypot(middle[0] - x, middle[1] - y) < 5) slow.set(k, 3);
  });
  for (const k of [...slow.keys()]) for (const j of city.into.get(city.streets[k].from) ?? []) if (!slow.has(j)) slow.set(j, 1.8);
  return slow;
}

export const slowdown = (list, k, minute) => list.reduce((most, c) => (minute >= c.minute && minute < c.clear ? Math.max(most, c.slow.get(k) ?? 1) : most), 1);

export const busyness = (city, k, day, minute, list = []) => (vehiclesPerHour(city, k, day, minute) / city.streets[k].capacity) * slowdown(list, k, wrap(minute, 1440));
export const level = (share) => LEVELS.filter((edge) => share >= edge).length;

// Seconds to drive one block, then seconds waiting at its far corner.
function block(city, k, day, minute, list, next) {
  const s = city.streets[k], full = Math.min(1.3, vehiclesPerHour(city, k, day, minute) / s.capacity);
  const drive = (s.length / (SPEED[s.major] * 1.467)) * (1 + 0.6 * full ** 4) * slowdown(list, k, wrap(minute, 1440));
  return [drive, city.busy.has(s.to) ? next() * 22 : next() * 5];
}

function tripPath(city, trip) {
  if (!trip.startsParked && !trip.endsParked) return trip.path;
  const before = trip.startsParked ? downhill(city.fromSpace, trip.path[0]).reverse() : [];
  return [...before, ...trip.path, ...(trip.endsParked ? downhill(city.toSpace, trip.path.at(-1)) : [])];
}

function tripIndex(sums, roll) {
  const target = roll * sums.at(-1);
  let low = 0, high = sums.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (sums[middle] > target) high = middle; else low = middle + 1;
  }
  return low;
}

function car(city, day, seed, list, bucket, n, trip, next) {
  const start = bucket * STEP + next() * STEP;
  const path = tripPath(city, trip), last = path.length - 1;
  const from = trip.startsParked ? 0.15 + next() * 0.3 : 0, to = trip.endsParked ? 0.55 + next() * 0.3 : 1;
  const legs = [];
  let clock = start;
  path.forEach((k, i) => {
    const a = i ? 0 : from, b = i === last ? to : 1, [drive, wait] = block(city, k, day, clock, list, next);
    const arrive = clock + (drive * (b - a)) / 60, leave = i === last ? arrive : arrive + wait / 60;
    legs.push({ k, a, b, start: clock, arrive, leave });
    clock = leave;
  });
  return { id: `${bucket}.${n}`, key: [seed, day, bucket, n].join("|"), day, trip, start, end: clock, legs, shade: next() };
}

// Route weights sum to different numbers of trips per hour in each period.
// Convert to departures before blending so both the rate and mix change smoothly.
export function departureRates(city, day, minute) {
  const h = wrap(minute, 1440) / 60 - 0.5, a = Math.floor(h), part = h - a;
  const [left, l] = city.trips.pace[day][wrap(a, 24)], [right, r] = city.trips.pace[day][wrap(a + 1, 24)];
  const before = l * city.sums[left].at(-1) * (1 - part), after = r * city.sums[right].at(-1) * part;
  return { left, right, before, after, total: before + after };
}

// Walk only needs departures that could pass near the camera. Index a
// route under every street it can use, including the search for parking
// before and after its main trip. The final test still uses locate().
const routeIndex = new WeakMap();
function nearbyRoutes(city, x, y, range) {
  let streets = routeIndex.get(city);
  if (!streets) {
    streets = city.streets.map(s => {
      let left = Infinity, bottom = Infinity, right = -Infinity, top = -Infinity;
      for (const [a, b] of s.points) {
        left = Math.min(left, a);
        bottom = Math.min(bottom, b);
        right = Math.max(right, a);
        top = Math.max(top, b);
      }
      return { left, bottom, right, top, routes: [] };
    });
    city.routes.forEach((trip, i) => {
      for (const k of tripPath(city, trip)) streets[k].routes.push(i);
    });
    routeIndex.set(city, streets);
  }
  const possible = new Uint8Array(city.routes.length);
  for (const street of streets) {
    if (street.left > x + range || street.right < x - range || street.bottom > y + range || street.top < y - range) continue;
    for (const i of street.routes) possible[i] = 1;
  }
  return possible;
}

export function traffic(city, day, seed, list) {
  const made = new Map();
  const bucket = (b, possible) => {
    // Keep the most recently viewed buckets when scrubbing backwards.
    if (made.has(b)) {
      const cached = made.get(b);
      made.delete(b);
      made.set(b, cached);
      return cached;
    }
    const rates = departureRates(city, day, b * STEP);
    const count = Math.floor((rates.total * STEP) / 60 + random("count", seed, day, b)());
    const mix = random("period", seed, day, b);
    const trips = new Uint32Array(count), cars = new Array(count);
    for (let n = 0; n < count; n++) {
      // The mixture is shared by the whole bucket. Select every trip
      // in order even when its route never enters the current view.
      const period = rates.left === rates.right || mix() * rates.total < rates.before ? rates.left : rates.right;
      const next = random("car", seed, day, b, n);
      const i = tripIndex(city.sums[period], next());
      trips[n] = i;
      if (!possible || possible[i]) cars[n] = car(city, day, seed, list, b, n, city.routes[i], next);
    }
    // Keep a little more than one hour of trips and ten minutes of upcoming
    // departures. A time jump can reproduce older buckets from the seed.
    if (made.size >= 42) made.delete(made.keys().next().value);
    const batch = { trips, cars };
    made.set(b, batch);
    return batch;
  };
  // Departures in the last hour (even finished trips), plus parked
  // cars setting off in the next "ahead" minutes. Without a location
  // the map receives the whole fleet.
  let area;
  return (minute, ahead = 0, x, y, range) => {
    let possible;
    if (Number.isFinite(range) && Number.isFinite(x) && Number.isFinite(y)) {
      if (!area || range + Math.hypot(x - area.x, y - area.y) > area.range) {
        const reach = range + 90;
        area = { x, y, range: reach, routes: nearbyRoutes(city, x, y, reach) };
      }
      possible = area.routes;
    }
    const cars = [];
    for (let b = Math.floor((minute - LOOKBACK) / STEP); b <= Math.floor((minute + ahead) / STEP); b++) {
      const batch = bucket(b, possible);
      for (let n = 0; n < batch.trips.length; n++) {
        const i = batch.trips[n];
        if (possible && !possible[i]) continue;
        let c = batch.cars[n];
        if (!c) {
          // We have moved closer. Restore this car's own generator
          // just after the draw that picked its route.
          const next = random("car", seed, day, b, n);
          next();
          c = batch.cars[n] = car(city, day, seed, list, b, n, city.routes[i], next);
        }
        if (c.start <= minute || (c.trip.startsParked && c.start <= minute + ahead)) cars.push(c);
      }
    }
    return cars;
  };
}

function spot(s, share) {
  const d = share * s.length;
  let i = 1;
  while (i < s.along.length - 1 && s.along[i] < d) i++;
  const [ax, ay] = s.points[i - 1], [bx, by] = s.points[i], size = s.along[i] - s.along[i - 1] || 1, t = (d - s.along[i - 1]) / size;
  return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, dx: (bx - ax) / size, dy: (by - ay) / size };
}

// Where a car is. "gone" means it drove off the edge of the map, and nothing else does.
export function locate(city, c, minute) {
  const first = c.legs[0], last = c.legs.at(-1);
  let leg = last, share = last.b, state = c.trip.endsParked ? "parked" : "gone";
  if (minute < c.start) [leg, share, state] = [first, first.a, c.trip.startsParked ? "parked" : "gone"];
  else if (minute < c.end) {
    leg = c.legs.find((l) => minute < l.leave) ?? last;
    const part = Math.min(1, (minute - leg.start) / (leg.arrive - leg.start || 1));
    share = leg.a + (leg.b - leg.a) * part;
    state = part < 1 ? "driving" : "waiting";
  }
  return { state, k: leg.k, share, ...spot(city.streets[leg.k], share) };
}

const pick = (items, weight, roll) => {
  let left = roll * items.reduce((n, x) => n + weight(x), 0);
  return items.find((x) => (left -= weight(x)) < 0) ?? items.at(-1);
};

// Share of commuters heading to work rather than home. The Census counts who lives and
// works where, not when they drive, so this split by hour is our assumption.
export const toWork = (day, hour) => (day !== "weekday" ? 0.5 : hour < 11 ? 0.9 : hour < 15 ? 0.5 : 0.12);

// The towns at each end of a trip that crosses the edge of the map. A pair of towns is likelier
// when more people commute between them and when this route is a sensible way to go.
function towns(city, c, roll) {
  const { zones, flows } = city.commutes, { startsParked, endsParked } = c.trip;
  if (startsParked && endsParked) return {};
  const enter = spot(city.streets[c.legs[0].k], c.legs[0].a), exit = spot(city.streets[c.legs.at(-1).k], c.legs.at(-1).b);
  const hour = Math.floor(wrap(c.start, 1440) / 60), share = toWork(c.day, hour), errands = c.day !== "weekday" || (hour >= 10 && hour < 15) || hour >= 19;
  const driven = c.legs.reduce((n, l) => n + city.streets[l.k].length * (l.b - l.a), 0), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const at = (i, spotOnMap) => (i < 0 ? spotOnMap : { x: zones[i][1], y: zones[i][2] });
  const options = [];
  for (const [home, work, people] of flows) for (const [from, to, n] of [[home, work, people * share], [work, home, people * (1 - share)]]) {
    if (from < 0 !== startsParked || to < 0 !== endsParked) continue;
    const a = at(from, enter), b = at(to, exit), direct = gap(a, b);
    // Trips for errands are shorter than trips to work, so nearby towns count for more then.
    options.push({ from, to, n: n * (errands ? Math.exp(-direct / 30000) : 1), extra: gap(a, enter) + driven + gap(exit, b) - direct, room: Math.min(2500, 300 + 0.35 * driven) + 0.002 * direct });
  }
  const least = Math.min(...options.map((o) => o.extra / o.room));
  const found = pick(options, (o) => o.n * Math.exp(least - o.extra / o.room), roll);
  return { from: zones[found.from]?.[0], to: zones[found.to]?.[0] };
}

function curb(city, k) {
  const s = city.streets[k], cross = [s.from, s.to].map((n) => [...(city.corner.get(n) ?? [])].find((name) => name !== s.street)).filter(Boolean);
  const where = cross.length === 2 && cross[0] !== cross[1] ? `, between ${cross[0]} and ${cross[1]}` : cross.length ? `, near ${cross[0]}` : "";
  return `${s.street || "A side street"}${where}`;
}

// The rough shape of a model, for drawing. Our own sorting, not from the records.
const SHAPES = [
  ["truck", / truck$/],
  ["pickup", /^(F-\d+|Silverado|Sierra|Tacoma|Tundra|Colorado|Ranger|Frontier|Ridgeline|Gladiator|Ram|[123]500)$/],
  ["van", /^(Transit|Transit Connect|E-Series|Express|Savana|ProMaster|Sprinter|NV)$/],
  ["wagon", /^(Prius|Fit|Versa|Golf|GTI|Mazda3|Impreza|Outback|Sienna|Odyssey|Pacifica|Voyager|Town & Country|Grand Caravan|Sedona|Soul|Matrix|Venza|Volt|Bolt|Leaf|i3|Yaris|500|Cooper|Countryman|Focus|Insight|XC70|Element|Niro|Crosstrek)$/],
  ["suv", /^(RAV4|Highlander|Grand Highlander|4Runner|Corolla Cross|CR-V|HR-V|Pilot|Passport|Explorer|Escape|Edge|Expedition|Bronco|Bronco Sport|Rogue|Pathfinder|Murano|Juke|Kicks|Xterra|Forester|Ascent|Wrangler|Grand Cherokee|Cherokee|Compass|Renegade|Patriot|Liberty|Equinox|Tahoe|Suburban|Traverse|Trailblazer|Trax|X\d|Sportage|Sorento|Telluride|EV6|CX-\d+|Tucson|Santa Fe|Ioniq 5|Kona|RX|GX|NX|UX|XC\d+|MDX|RDX|Model [XY]|Terrain|Yukon|Acadia|GL[A-Z]|M-Class|Q\d|Tiguan|ID\.4|Atlas|Journey|Durango|Encore|Envision|Enclave|QX60|Escalade|SRX|Outlander|Nautilus|Macan|Cayenne|Range Rover|LR4|Discovery|500X)$/],
];
const body = (make, model) => (make === "Ram" && model === "ProMaster" ? "van" : SHAPES.find(([, r]) => r.test(model))?.[0] ?? "sedan");

// Fraction of generated departures assigned each base body. Use the
// same model/year weights as appearance() without advancing any rolls.
export function bodyShares(city) {
  const counts = {};
  let total = 0;
  for (const [make, model, years] of city.vehicles.models) {
    const kind = body(make, model), n = Object.values(years).reduce((a,b) => a+b, 0);
    counts[kind] = (counts[kind] ?? 0) + n;
    total += n;
  }
  for (const kind in counts) counts[kind] /= total;
  return counts;
}

// What the panel says about one car. Drawn from totals, so it describes no real vehicle or person.
// Drawing only needs the body and paint. Save the roll for the commuter
// lookup so opening the details card cannot change any of the other fields.
export function appearance(city, c) {
  const next = random("details", c.key), { models, people } = city.vehicles;
  const [make, model, years] = pick(models, (m) => (m.total ??= Object.values(m[2]).reduce((a, b) => a + b, 0)), next());
  const year = +pick(Object.entries(years), ([, n]) => n, next())[0];
  const inside = people[Math.floor(wrap(c.start, 1440) / 240)].map((n, i) => [i, n]), passengers = pick(inside, ([, n]) => n, next())[0];
  const townRoll = next(), color = pick(city.vehicles.colors, ([, n]) => n, next())[0];
  return { make, model, year, color, body: body(make, model), passengers, townRoll };
}

export function details(city, c) {
  const { townRoll, ...car } = appearance(city, c);
  const far = towns(city, c, townRoll);
  return { ...car, origin: far.from ?? curb(city, c.trip.path[0]), destination: far.to ?? curb(city, c.trip.path.at(-1)) };
}

export const heading = (dx, dy) => ["east", "northeast", "north", "northwest", "west", "southwest", "south", "southeast"][wrap(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), 8)];

export function story(city, c) {
  const first = city.streets[c.legs[0].k], last = city.streets[c.legs.at(-1).k], out = spot(last, 1), name = (s) => s.street || "a side street";
  // The block they wanted can be full, or have no legal spaces at all.
  const moved = c.legs.at(-1).k !== c.trip.path.at(-1) ? ", a nearby modeled space" : "";
  return {
    // A street with no legal curb space still has driveways, lots and garages.
    from: c.trip.startsParked ? (first.spaces.length ? `Pulled out of a parking spot on ${name(first)}` : `Came from a lot, garage or driveway near ${name(first)}`) : `Drove onto the map on ${name(first)}`,
    to: c.trip.endsParked ? (last.spaces.length ? `Parks on ${name(last)}${moved}` : `Parks off the street near ${name(last)}`) : `Leaves the map on ${name(last)}, heading ${heading(out.dx, out.dy)}`,
    done: c.trip.endsParked ? (last.spaces.length ? `Parked on ${name(last)}${moved}` : `Parked off the street near ${name(last)}`) : `Left the map on ${name(last)}, heading ${heading(out.dx, out.dy)}`,
    miles: c.legs.reduce((n, l) => n + city.streets[l.k].length * (l.b - l.a), 0) / 5280,
  };
}

export function clockText(minute) {
  const m = wrap(Math.floor(minute), 1440), h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
