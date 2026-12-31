// Simulated bikes in Walk: the same rides as the map in bikes/, drawn on the street.
// Nothing here is live. The rides come from bikes/model.mjs, and bikes/ride.mjs keeps them in the
// bike lanes and apart from each other. A bike never affects walking or loading.
import * as T from "three";
import { clockText, ends, fleet, locate, read, unpack } from "../bikes/model.mjs";
import { LENGTH, riders } from "../bikes/ride.mjs";
import { sequence, streetFigure } from "./streetside-figure.mjs";
import { riderContact } from "./rider-contact.mjs";
import { figureBatch } from "./streetside-life.mjs";

const RANGE = { street: 900, phone: 560, above: 1500 }, HOLD = 20, CLOSE = { street: 100, phone: 55 };
// The bike map's colors. The frames in streetside-figure.mjs that are swapped for them are listed too.
const BLUE = 0x1b62c4, MARK = { own: 0xd9480f, bluebikes: BLUE }, FRAMES = [0x32537b, 0x8f3227, 0x3c716c, 0xab8b54], GREY = 0x646c70;
const LOOKS = 12, SELECT = 500, LEAST = 1;
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const KEPT = { path: "Path", separated: "Separated bike lane", lane: "Painted bike lane" };

// ?riders=1 means now. ?riders=9-tuesday-495 is a September Tuesday at 8:15 AM.
export function readRiders(value) {
  const [, month, name, minute] = /^(\d{1,2})-([a-z]+)-(\d{1,4})$/.exec(value ?? "") ?? [], day = DAYS.findIndex((d) => d.toLowerCase() === name);
  if (month >= 1 && month <= 12 && day >= 0 && minute < 1440) return { on: true, month: month - 1, day, minute: +minute };
  return { on: value === "1" };
}
export const riderTime = ({ month, day, minute }) => `${month + 1}-${DAYS[day].toLowerCase()}-${Math.floor(minute)}`;

let fields;
export function cambridgeTime(instant) {
  fields ??= new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "numeric", weekday: "long", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" });
  const p = Object.fromEntries(fields.formatToParts(instant).map(({ type, value }) => [type, value]));
  return { month: p.month - 1, day: DAYS.indexOf(p.weekday), minute: +p.hour * 60 + +p.minute + +p.second / 60 };
}
// The car simulation has one kind of weekday.
export const carDay = (day) => (day === 5 ? "saturday" : day === 6 ? "sunday" : "weekday");

// A cyclist from Walk's street life. Bluebikes get a blue frame, and no one else does.
function rider(look, kind, detail) {
  const model = streetFigure("bike", 97 + look, detail), color = model.geometry.attributes.color, c = new T.Color();
  const from = FRAMES.map((hex) => new T.Color(hex)), to = kind === "bluebikes" ? BLUE : GREY;
  for (let i = 0; i < color.count; i++) {
    c.fromBufferAttribute(color, i);
    const at = from.findIndex((f) => Math.abs(f.r - c.r) + Math.abs(f.g - c.g) + Math.abs(f.b - c.b) < 1e-4);
    if (at === 0 || (at > 0 && kind === "bluebikes")) color.setXYZ(i, ...c.set(to).toArray());
  }
  if (model.bikeColor === FRAMES[0] || kind === "bluebikes") model.bikeColor = to;
  return model;
}

// The bike model's city and where bikes ride on each street. My commute uses them too.
let loading = null;
export function bikeCity() {
  if (loading) return loading;
  const load = async (name) => {
    const response = await fetch(name, { cache: "no-cache" });
    if (!response.ok) throw Error("Missing " + name);
    return unpack(new Uint8Array(await response.arrayBuffer()));
  };
  // Check the pair before caching it. A partial release must be recoverable
  // on the next try from either My commute or simulated traffic.
  loading = Promise.all([load("bikes/data.json.gz"), load("bikes/lanes.json.gz")])
    .then(([data, lanes]) => {
      const city = read(data);
      if (lanes.links.length !== city.links.length) throw Error("The bike lanes do not match these streets.");
      return { city, lanes };
    })
    .catch((error) => {
      loading = null;
      throw error;
    });
  return loading;
}

export async function walkRiders(scene, terrain, phone, road) {
  const { city, lanes } = await bikeCity(), riding = fleet(city), crowd = riders(city, lanes, road);

  const group = new T.Group(), most = phone ? 18 : 48, draws = figureBatch(group, phone, "Simulated bikes", phone ? 30 : 85), looks = new Map();
  group.name = "Simulated bike traffic";
  group.visible = false;
  const marker = new T.Mesh(new T.ConeGeometry(1.2, 2.4, 4).rotateX(Math.PI), new T.MeshBasicMaterial({ fog: false }));
  marker.visible = false;
  marker.raycast = () => {};
  group.add(marker);
  scene.add(group);
  const view = new T.Matrix4(), frustum = new T.Frustum(), sphere = new T.Sphere(), ray = new T.Raycaster(), spot = new T.Vector3();
  let month = 8, minute = 1440 + 495, shown = [], chosen = null, aboard = null, picked = [];

  function model(o, detail) {
    const look = Math.floor(sequence(o.id.split(".").reduce((n, part) => n * 31 + (Number(part) || part.length), 7) % 1e6)() * LOOKS), key = `${look}.${o.ride.kind}.${detail}`;
    if (!looks.has(key)) looks.set(key, rider(look, o.ride.kind, detail));
    return looks.get(key);
  }

  // Move every nearby bike on by dt seconds and draw those in view. Returns how many are near.
  // cars come from walk-traffic.js. guest is someone on a commute, whom bikes fade out for.
  function update(x, y, dt, above, camera, { cars = [], guest = null } = {}) {
    const range = above ? RANGE.above : phone ? RANGE.phone : RANGE.street;
    const driver = cars[0]?.wheel ? cars[0] : null;
    if (driver) for (const o of shown) {
      const { x, y } = o.pose;
      o.previous = Math.hypot(driver.x - x, driver.y - y) < 85 ? { x, y, z: o.ground } : null;
    }
    shown = crowd.update(riding, month, minute, x, y, range, dt, cars).filter((o) => Math.hypot(o.pose.x - x, o.pose.y - y) < range);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    picked = [];
    marker.visible = false;
    for (const o of shown) {
      if (driver || o.slide) riderContact(o, driver, dt, terrain);
      const { x: bx, y: by, up } = o.pose, ground = terrain.elevationAt(bx, by);
      const away = Math.hypot(bx - x, by - y), gap = Math.hypot(bx - camera.position.x, by + camera.position.z);
      const clear = (d, from) => T.MathUtils.smoothstep(d, from, from + 2.6);
      o.fade = Math.min(1, o.d / 14, (o.path.length - o.d) / 14) * (above ? 1 : clear(gap, 2.2)) * (guest ? clear(Math.hypot(bx - guest.x, by - guest.y) - guest.size / 2, 2.4) : 1) *
        (1 - T.MathUtils.smoothstep(away, range * 0.85, range));
      o.ground = ground + up;
      // You are on this one, so Walk draws you instead.
      if (o.fade <= 0 || o.id === aboard?.id) continue;
      sphere.center.set(bx, o.ground + 2.8, -by);
      sphere.radius = 4.6;
      if (frustum.intersectsSphere(sphere)) picked.push({ o, gap: camera.position.distanceTo(sphere.center) });
    }
    picked.sort((a, b) => a.gap - b.gap);
    if (picked.length > most) picked.length = most;
    draws.begin(scene.children.find((light) => light.isDirectionalLight));
    for (const [i, { o, gap }] of picked.entries()) {
      const { x: bx, y: by, heading } = o.pose, detail = i < (phone ? 2 : 6) && gap < (phone ? CLOSE.phone : CLOSE.street);
      const figure = model(o, detail);
      o.bikeColor = figure.bikeColor;
      draws.add({ x: bx, y: by, h: 0, ground: o.ground, yaw: -heading, role: "bike", travel: o.d, effort: 1, lean: o.bend ?? 0, fade: o.fade }, 0, detail, figure);
      if (o.id === chosen?.id) {
        marker.visible = true;
        marker.material.color.set(MARK[o.ride.kind]);
        marker.position.set(bx, o.ground + 8, -by);
      }
    }
    draws.finish();
    return shown.length;
  }

  // Is there a clear line from the camera to a bike?
  function clear(o, camera, solids) {
    spot.set(o.pose.x, o.ground + 3.6, -o.pose.y);
    const far = spot.distanceTo(camera.position);
    ray.set(camera.position, spot.sub(camera.position).normalize());
    ray.camera = camera;
    return !(ray.intersectObject(solids, true)[0]?.distance < far - 3);
  }
  // The bikes, up to a dozen, that are near enough to select with nothing in the way.
  // behindCar says whether a car hides a point on the screen that is some distance away.
  const inView = (camera, solids, behindCar = () => false) => picked.slice(0, 12).filter(({ o, gap }) => {
    if (gap > SELECT || !clear(o, camera, solids)) return false;
    const at = new T.Vector3(o.pose.x, o.ground + 2.8, -o.pose.y).project(camera);
    return Math.abs(at.x) < 1 && Math.abs(at.y) < 1 && !behindCar(at, gap);
  }).map(({ o }) => o);

  // Nearby bikes for a list, those in view first: which way each one is from the camera, and how far.
  function nearby(x, y, camera, seen, most) {
    camera.getWorldDirection(spot);
    const facing = Math.atan2(spot.x, -spot.z), feet = (o) => Math.hypot(o.pose.x - x, o.pose.y - y);
    // A ride that is almost over is not worth getting on.
    return shown.filter((o) => o.fade > 0 && o.ride.end - minute > LEAST).sort((a, b) => seen.includes(b) - seen.includes(a) || feet(a) - feet(b)).slice(0, most).map((o) => {
      const turn = Math.atan2(o.pose.x - camera.position.x, o.pose.y + camera.position.z) - facing, side = Math.atan2(Math.sin(turn), Math.cos(turn));
      const where = seen.includes(o) ? "in view" : Math.abs(side) < 0.6 ? "ahead, out of sight" : Math.abs(side) > 2.3 ? "behind you" : side < 0 ? "to your left" : "to your right";
      return { o, name: o.ride.kind === "own" ? "Own bike" : "Bluebike", to: ends(city, o.ride.trip)[1], feet: feet(o), minutes: o.ride.end - minute, where };
    });
  }

  // The bike at a point on a screen of width by height pixels. Bikes are small and moving, so a point
  // up to reach pixels away will do. car is the distance to a car under the point, which may hide the bike.
  function pick({ x, y }, camera, solids, { width, height, reach = 22, car = Infinity }) {
    const near = [], pixels = height / 2 / Math.tan(T.MathUtils.degToRad(camera.fov) / 2);
    const screen = (up, o) => {
      spot.set(o.pose.x, o.ground + up, -o.pose.y).project(camera);
      return [(spot.x + 1) / 2 * width, (1 - spot.y) / 2 * height, spot.z];
    };
    for (const { o, gap } of picked) {
      const [ax, ay, depth] = screen(0.4, o), [bx, by] = screen(5.4, o);
      if (depth > 1 || gap > car) continue;
      const dx = bx - ax, dy = by - ay, along = T.MathUtils.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const off = Math.max(0, Math.hypot(x - ax - along * dx, y - ay - along * dy) - 2 * pixels / gap);
      // A point on a car means the car, unless it is on or just beside a bike in front.
      if (off <= (car < Infinity ? reach / 3 : reach)) near.push({ o, off, gap });
    }
    return near.sort((a, b) => a.off - b.off || a.gap - b.gap).find(({ o }) => clear(o, camera, solids))?.o ?? null;
  }

  // Where the bike you are on is now, or null once its trip is over.
  function ridden() {
    const o = aboard && crowd.near.get(aboard.id);
    if (!o) return null;
    aboard = chosen = o;
    const { x, y, heading, up } = o.pose, [east, north] = terrain.enabled ? terrain.slopeAt(x, y) : [0, 0], { street } = city.lines[locate(city, o.ride, minute).line];
    return { at: [x, y], heading, lift: terrain.elevationAt(x, y) + up, climb: Math.atan(east * Math.sin(heading) + north * Math.cos(heading)), speed: o.speed, street: street || "Path", to: ends(city, o.ride.trip)[1] };
  }

  function card() {
    if (!chosen) return null;
    const { ride, speed } = chosen, at = locate(city, ride, minute), line = city.lines[at.line], [from, to] = ends(city, ride.trip), left = Math.ceil(ride.end - minute);
    return {
      status: speed < 1 ? "Waiting for a car" : `${aboard ? "You're riding along" : "Riding"}, about ${Math.max(5, Math.round(speed / 1.467))} mph`,
      rows: [
        ["Bike", ride.kind === "own" ? "Own bike, simulated" : "Bluebike, an average real trip on a likely route"],
        ["On", `${line.street && line.street !== "Path" ? line.street + ". " : ""}${KEPT[line.kind] ?? "No bike lane"}`],
        ["From", from], ["To", to],
        ["Trip", `${(ride.trip.feet / 5280).toFixed(1)} miles in the city, ${left > 1 ? left + " minutes" : "under a minute"} to go`],
      ],
    };
  }

  const [x0, y0, x1, y1] = city.view;
  return {
    group, update, pick, inView, nearby, card, ridden,
    board(o) { aboard = o; if (o) chosen = o; },
    // Hand the bike you are on over to you. It leaves the simulation.
    release() { if (aboard) crowd.release(aboard.id); aboard = chosen = null; },
    get route() { return aboard?.path.points; },
    setTime(nextMonth, nextDay, nextMinute) {
      month = nextMonth;
      minute = nextDay * 1440 + nextMinute;
    },
    advance(seconds) { minute = (minute + seconds / 60) % (7 * 1440); },
    get time() { return { month, day: Math.floor(minute / 1440) % 7, minute: minute % 1440 }; },
    get near() { return shown.length; },
    get streetBikes() { return shown; },
    get bodies() { return shown.map((o) => ({ x: o.pose.x, y: o.pose.y, heading: o.pose.heading, size: LENGTH })); },
    get chosen() { return chosen; },
    choose(o) { chosen = o; },
    // A selected bike that has arrived or left the area is forgotten.
    settle() { if (chosen && !aboard && !shown.includes(chosen)) chosen = null; },
    covers: (x, y) => x > x0 - HOLD && x < x1 + HOLD && y > y0 - HOLD && y < y1 + HOLD,
    clock: () => clockText(minute),
  };
}
