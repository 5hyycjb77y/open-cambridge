import * as m from "./model.mjs";
import { scenarioPicker } from "../viewer/atlas-traffic.js";

const $ = (id) => document.getElementById(id), canvas = $("map"), g = canvas.getContext("2d");
const COLORS = ["#35a56c", "#f2a53a", "#df4e3c", "#8f1d2c"], CARS = ["#2f3f52", "#50606f", "#7b8791", "#8c3a34", "#2e5877"];
const city = await fetch("data.json").then((response) => {
  if (!response.ok) throw Error("Missing traffic data");
  return response.json();
}).then(m.read).catch((err) => {
  $("count").textContent = "Traffic data could not load. Reload the page to try again.";
  document.querySelectorAll("#work button, #work select, #work input").forEach((control) => control.disabled = true);
  throw err;
});
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const local = m.cambridgeClock(new Date());
const scenarios = scenarioPicker({ view: "plan", prefix: "../" });

let day = local.day;
let minute = local.minute, playing = !calm, seed = 1, list = [], carsAt;
let car = null, held = false, focus = null, view = null, dirty = true, ratio = 1, width = 0, height = 0;

const water = city.water.map((ring) => { const p = new Path2D(); for (let i = 0; i < ring.length; i += 2) p[i ? "lineTo" : "moveTo"](ring[i] / 10, ring[i + 1] / 10); p.closePath(); return p; });
const paths = city.streets.map((s) => { const p = new Path2D(); s.points.forEach(([x, y], i) => p[i ? "lineTo" : "moveTo"](x, y)); return p; });
const names = labels();

function text(tag, content, parent) { const e = document.createElement(tag); e.textContent = content; parent?.append(e); return e; }

// ---- where the map is looking
function whole() {
  const [x0, y0, x1, y1] = city.view;
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, scale: Math.max(width / (x1 - x0), (0.65 * height) / (y1 - y0)) * 0.98 };
}
function clamp() {
  const [x0, y0, x1, y1] = city.view;
  view.scale = Math.min(3, Math.max(whole().scale * 0.45, view.scale));
  view.x = Math.min(x1, Math.max(x0, view.x));
  view.y = Math.min(y1, Math.max(y0, view.y));
  dirty = true;
}
const screen = (x, y) => [width / 2 + (x - view.x) * view.scale, height / 2 - (y - view.y) * view.scale];
const ground = (x, y) => [view.x + (x - width / 2) / view.scale, view.y - (y - height / 2) / view.scale];
function zoomBy(by, x = width / 2, y = height / 2) {
  const before = ground(x, y);
  view.scale *= by;
  clamp();
  if (car && !held) return;
  const after = ground(x, y);
  view.x += before[0] - after[0];
  view.y += before[1] - after[1];
  clamp();
}
function look(x, y, scale) { view.x = x; view.y = y; view.scale = Math.max(view.scale, scale); clamp(); }

new ResizeObserver(() => {
  const box = canvas.parentElement.getBoundingClientRect();
  width = box.width; height = box.height; ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
  view ??= whole();
  clamp();
}).observe(canvas.parentElement);

// ---- drawing
function labels() {
  const best = new Map();
  for (const s of city.streets) {
    if (!s.street || (s.oneWay ? false : s.from > s.to)) continue;
    const key = `${s.street}|${Math.round(s.points[0][0] / 2200)}|${Math.round(s.points[0][1] / 2200)}`;
    if (!best.has(key) || best.get(key).length < s.length) best.set(key, s);
  }
  return [...best.values()].sort((a, b) => (b.major !== "0") - (a.major !== "0") || b.length - a.length);
}

const lane = () => Math.max(3.2, Math.min(9, 15 * view.scale));

function draw() {
  const world = () => g.setTransform(ratio * view.scale, 0, 0, -ratio * view.scale, ratio * (width / 2 - view.x * view.scale), ratio * (height / 2 + view.y * view.scale));
  const px = 1 / view.scale, [left, bottom] = ground(0, height), [right, top] = ground(width, 0);
  const inside = (s) => s.points.some(([x, y]) => x > left - 700 && x < right + 700 && y > bottom - 700 && y < top + 700);
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.fillStyle = "#f1f0ea";
  g.fillRect(0, 0, width, height);
  world();
  g.fillStyle = "#a9d3e8";
  for (const p of water) g.fill(p);
  g.lineCap = g.lineJoin = "round";
  const seen = city.streets.map((s, k) => k).filter((k) => inside(city.streets[k]));
  const wide = lane();
  const size = (s) => (s.major === "0" ? 0.55 : s.major === "2" ? 0.85 : 1) * wide;
  for (const k of seen) { g.lineWidth = (size(city.streets[k]) * (city.streets[k].oneWay ? 1 : 2) + 2.5) * px; g.strokeStyle = "#fff"; g.stroke(paths[k]); }
  // Quiet streets first, so the busiest stay on top.
  const shade = seen.map((k) => [m.level(m.busyness(city, k, day, minute, list)), k]).sort((a, b) => a[0] - b[0] || city.streets[a[1]].major - city.streets[b[1]].major);
  for (const [l, k] of shade) {
    const s = city.streets[k], w = size(s);
    g.lineWidth = w * px;
    g.strokeStyle = COLORS[l];
    g.globalAlpha = s.major === "0" && !l ? 0.45 : 1;
    if (s.oneWay) { g.stroke(paths[k]); continue; }
    g.beginPath();
    side(s, (w / 2) * px).forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y));
    g.stroke();
  }
  g.globalAlpha = 1;
  if (car) route(px, wide);
  cars(px, wide, left, right, bottom, top);
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  words();
  pins();
}

// A line moved to the right of travel, so each direction gets its own.
function side(s, by) {
  const n = s.points.length;
  return s.points.map(([x, y], i) => {
    const [ax, ay] = s.points[Math.max(0, i - 1)], [bx, by2] = s.points[Math.min(n - 1, i + 1)], d = Math.hypot(bx - ax, by2 - ay) || 1;
    return [x + ((by2 - ay) / d) * by, y - ((bx - ax) / d) * by];
  });
}

function route(px, wide) {
  const now = m.locate(city, car, minute), at = car.legs.findIndex((l) => l.k === now.k);
  const part = (leg, a, b) => {
    const s = city.streets[leg.k], line = side(s, s.oneWay ? 0 : (wide / 2) * px);
    if (b <= a) return;
    const total = s.length, pick = [];
    for (let i = 0; i < line.length; i++) {
      const f = s.along[i] / total;
      if (i) { const f0 = s.along[i - 1] / total; for (const e of [a, b]) if (e > f0 && e < f) { const t = (e - f0) / (f - f0); pick.push([e, [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t]]); } }
      if (f >= a && f <= b) pick.push([f, line[i]]);
    }
    pick.sort((x, y) => x[0] - y[0]).forEach(([, p], i) => g[i ? "lineTo" : "moveTo"](...p));
  };
  for (const [color, dash, ahead] of [["#9dbfe8", [], false], ["#1b62c4", [9 * px, 8 * px], true]]) {
    g.beginPath();
    car.legs.forEach((l, i) => {
      if (ahead ? i < at : i > at) return;
      part(l, ahead && i === at ? now.share : l.a, !ahead && i === at ? now.share : l.b);
    });
    g.setLineDash([]); g.lineWidth = 8 * px; g.strokeStyle = "#ffffffd0"; if (ahead) g.stroke();
    g.setLineDash(dash); g.lineWidth = 4.5 * px; g.strokeStyle = color; g.stroke();
  }
  g.setLineDash([]);
  const last = car.legs.at(-1), end = m.locate(city, car, car.end + 1);
  g.beginPath(); g.arc(end.x, end.y, 11 * px, 0, 7); g.fillStyle = "#1b62c4"; g.fill(); g.lineWidth = 2.5 * px; g.strokeStyle = "#fff"; g.stroke();
  g.save(); g.translate(end.x, end.y); g.scale(px, -px); g.fillStyle = "#fff"; g.font = "600 14px Instrument, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  if (car.trip.endsParked) g.fillText("P", 0, 1); else { const s = city.streets[last.k].points; const a = s.at(-2), b = s.at(-1); g.rotate(-Math.atan2(b[1] - a[1], b[0] - a[0])); g.fillText("→", 0, 0); }
  g.restore();
}

// Cars keep to the right side of the street. Parked ones sit at the curb.
function place(c, at, px, wide) {
  const s = city.streets[at.k], parked = at.state === "parked", off = parked ? (s.oneWay ? 0.75 : 1.25) * wide * px : s.oneWay ? 0 : (wide / 2) * px;
  return [at.x + at.dy * off, at.y - at.dx * off];
}
function cars(px, wide, left, right, bottom, top) {
  // Smaller when the whole city is on a phone, so cars do not hide the streets.
  const small = Math.max(0.6, Math.min(1, view.scale / 0.045));
  const long = Math.max(4.6 * small, Math.min(16, 15 * view.scale)), broad = Math.max(2.8 * small, Math.min(7, 6.5 * view.scale));
  for (const c of carsAt(minute)) {
    if (c.id === car?.id) continue;
    const at = m.locate(city, c, minute);
    if (at.state === "gone" || at.x < left - 40 || at.x > right + 40 || at.y < bottom - 40 || at.y > top + 40) continue;
    if (at.state === "parked" && view.scale < 0.22) continue;
    box(...place(c, at, px, wide), at, long, broad, px, at.state === "parked" ? "#a9b1b8" : CARS[Math.floor(c.shade * CARS.length)]);
  }
  if (!car) return;
  const at = m.locate(city, car, minute);
  if (at.state === "gone") return;
  const [x, y] = place(car, at, px, wide);
  g.beginPath(); g.arc(x, y, 17 * px, 0, 7); g.fillStyle = "#1b62c433"; g.fill(); g.lineWidth = 2 * px; g.strokeStyle = "#1b62c4"; g.stroke();
  box(x, y, at, Math.max(13, long), Math.max(7, broad), px, "#1b62c4");
}
function box(x, y, { dx, dy }, long, broad, px, color) {
  g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.scale(px, px);
  g.fillStyle = color; g.beginPath(); g.roundRect(-long / 2, -broad / 2, long, broad, broad / 3); g.fill();
  if (long > 9) { g.fillStyle = "#ffffff90"; g.fillRect(long * 0.12, -broad * 0.36, long * 0.16, broad * 0.72); }
  g.restore();
}

function words() {
  const boxes = [];
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  for (const s of names) {
    if (s.major === "0" && view.scale < 0.2) continue;
    if (s.major === "2" && view.scale < 0.085) continue;
    const a = s.points[0], b = s.points.at(-1), [x, y] = screen((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    if (x < 30 || y < 12 || x > width - 30 || y > height - 12) continue;
    g.font = `${s.major === "0" ? 500 : 600} ${s.major === "0" ? 12 : 13}px Instrument, Arial`;
    const w = g.measureText(s.street).width;
    let turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (Math.abs(turn) > Math.PI / 2) turn += Math.PI;
    const hw = (Math.abs(Math.cos(turn)) * w) / 2 + 9, hh = (Math.abs(Math.sin(turn)) * w) / 2 + 9;
    if (boxes.some((o) => Math.abs(o[0] - x) < o[2] + hw && Math.abs(o[1] - y) < o[3] + hh)) continue;
    boxes.push([x, y, hw, hh]);
    g.save(); g.translate(x, y); g.rotate(turn);
    const lift = s.major === "0" ? 0 : -lane() - 8;
    g.lineWidth = 3.5; g.strokeStyle = "#fffffff0"; g.strokeText(s.street, 0, lift); g.fillStyle = "#33465a"; g.fillText(s.street, 0, lift);
    g.restore();
  }
}

const live = (c) => { const t = ((minute % 1440) + 1440) % 1440; return t >= c.minute && t < c.clear; };
function pins() {
  for (const c of new Set([...list.filter(live), focus].filter(Boolean))) {
    const [x, y] = screen(c.x, c.y), on = c.kind && live(c);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 11, y - 20); g.arc(x, y - 27, 14, Math.PI * 0.8, Math.PI * 0.2); g.closePath();
    g.fillStyle = on ? "#ad421b" : "#6d7985"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#fff"; g.stroke();
    g.fillStyle = "#fff"; g.font = "600 18px Instrument, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", x, y - 26);
  }
}

// ---- following one car
function follow(c) {
  focus = null;
  walk();
  car = c; held = false;
  $("car").hidden = $("stop").hidden = false;
  $("hint").hidden = true;
  $("pick").textContent = "Follow another car";
  const at = m.locate(city, c, minute);
  look(at.x, at.y, 0.42);
  show();
  told = "";
  tell();
}
function unfollow() {
  car = null;
  $("car").hidden = $("stop").hidden = $("recenter").hidden = $("status").hidden = true;
  $("hint").hidden = false;
  $("pick").textContent = "Follow a car";
  dirty = true;
}
let told = "";
function tell() {
  if (!car) return;
  const at = m.locate(city, car, minute), s = m.story(city, car), left = Math.ceil(car.end - minute), over = minute >= car.end;
  const status = over ? `${s.done} at ${m.clockText(car.end)}` : minute < car.start ? "Not on the road yet" : at.state === "waiting" ? "Waiting" : "Driving";
  const street = city.streets[at.k].street || "a side street", key = [status, street, left, over].join();
  $("recenter").hidden = !held;
  if (key === told) return;
  told = key;
  $("status").hidden = false;
  $("status").textContent = over ? status : `${status} on ${street}`;
  const box = $("car"), list = document.createElement("dl");
  box.replaceChildren(Object.assign(text("p", over ? status : `${status} on ${street}`), { className: "status" }), list);
  const row = (a, b, note) => { text("dt", a, list); const d = text("dd", b, list); if (note) text("small", note, d); };
  const d = (car.details ??= m.details(city, car));
  row("Make", d.make);
  row("Model", d.model);
  row("Year", d.year);
  row("Passengers", d.passengers ? `${d.passengers}, plus the driver` : "None, just the driver");
  row("Origin", d.origin, `${s.from} at ${m.clockText(car.start)}`);
  row("Destination", d.destination, over ? `${s.done} at ${m.clockText(car.end)}` : `${s.to} ${left > 1 ? `in ${left} minutes` : "in under a minute"}`);
  row("On this map", `${s.miles.toFixed(1)} miles, ${Math.max(1, Math.round(car.end - car.start))} min`);
  Object.assign(text("p", "Simulated from City crash records and Census commuting totals. Not a real car or person.", box), { className: "muted small" });
}
function choose() {
  const roll = carsAt(minute).filter((c) => c.id !== car?.id && minute < c.end - 2 && c.end - c.start > 4);
  if (!roll.length) return;
  // Alternate the endings, so people see cars park as well as drive off the map.
  const wanted = roll.filter((c) => c.trip.endsParked !== (car?.trip.endsParked ?? false));
  const pool = wanted.length ? wanted : roll, late = pool.filter((c) => minute - c.start < 2);
  const from = late.length ? late : pool;
  follow(from[Math.floor(Math.random() * from.length)]);
  play(true);
}

// ---- time and crashes
const called = () => (day === "weekday" ? day : day[0].toUpperCase() + day.slice(1));
function setDay(next, again) {
  if (next !== day || again) unfollow();
  day = next;
  list = m.crashes(city, day, seed);
  carsAt = m.traffic(city, day, seed, list);
  focus = null;
  walk();
  for (const b of $("days").children) b.setAttribute("aria-pressed", b.dataset.day === day);
  const n = list.length, kind = called(), year = Math.round(city.crashes.per_year);
  $("summary").textContent = `${n ? `This simulated ${kind} has ${n} ${n === 1 ? "crash" : "crashes"}.` : `No crashes on this simulated ${kind}.`} The model estimates about ${year} a year here, or ${(year / 365).toFixed(1)} a day.`;
  $("today").replaceChildren(...list.map((c) => { const b = document.createElement("button"); text("b", m.clockText(c.minute), b); text("span", c.place, b); text("small", `${c.kind}, simulated`, b); b.onclick = () => jump(c); c.button = b; return b; }));
  $("ticks").replaceChildren(...list.map((c) => { const b = text("button", "!"); b.style.left = `calc(8px + (100% - 16px) * ${c.minute / 1439})`; b.tabIndex = -1; b.onclick = () => jump(c); return b; }));
  $("next").disabled = !n;
  time();
}
function jump(c) {
  unfollow();
  focus = c;
  if (c.minute !== undefined) minute = c.minute + 1;
  look(c.x, c.y, 0.32);
  show();
  walk(c);
  play(false);
  time();
}
// On a phone the map can be off screen when a button below it is pressed.
function show() { if (canvas.getBoundingClientRect().bottom < 200) $("frame").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }
function walk(c) {
  $("walk").hidden = !c;
  if (c) $("walk").href = m.walkLink(day, minute, seed, c);
}
function time() {
  const t = ((minute % 1440) + 1440) % 1440;
  scenarios.time(day, t);
  if (focus) walk(focus);
  $("clock").textContent = m.clockText(t);
  $("slider").value = Math.floor(t);
  $("slider").setAttribute("aria-valuetext", m.clockText(t));
  const all = carsAt(minute), moving = all.filter((c) => minute < c.end).length;
  $("count").textContent = `About ${moving.toLocaleString()} cars are driving in this area.`;
  for (const c of list) c.button.setAttribute("aria-current", c === focus || live(c));
  if ($("odds").dataset.hour !== `${day}${Math.floor(t / 60)}`) likely(t);
  dirty = true;
}
function likely(t) {
  const h = Math.floor(t / 60), each = city.crashes.clock[day][h];
  $("odds").dataset.hour = `${day}${h}`;
  const any = city.crashes.per_year * each;
  $("odds").textContent = `Modeled chance of a crash in this area on a ${called()} between ${m.clockText(h * 60)} and ${m.clockText(h * 60 + 60)}: ${any < 0.01 ? "less than 1" : `about ${Math.round(100 * (1 - Math.exp(-any)))}`}%.`;
  if ($("likely").children.length) return;
  $("likely").replaceChildren(...city.crashes.places.slice(0, 8).map(([place, x, y, perYear]) => {
    const li = document.createElement("li"), b = text("button", "", li);
    text("span", place, b); text("span", `about ${Math.round(perYear)} a year`, b);
    b.onclick = () => { unfollow(); focus = { place, x, y }; look(x, y, 0.32); show(); walk(focus); };
    return li;
  }));
}
function play(on) { playing = on; $("play").textContent = on ? "Pause" : "Play"; $("play").setAttribute("aria-pressed", on); }

// ---- input
$("play").onclick = () => play(!playing);
$("slider").oninput = (e) => { minute = +e.target.value; focus = null; walk(); if (car && (minute < car.start - 5 || minute > car.end + 30)) unfollow(); time(); };
$("days").onclick = (e) => e.target.dataset.day && setDay(e.target.dataset.day);
$("pick").onclick = choose;
$("stop").onclick = unfollow;
$("recenter").onclick = () => { held = false; dirty = true; tell(); };
$("next").onclick = () => { const t = ((minute % 1440) + 1440) % 1440, from = focus?.minute ?? t; jump(list.find((c) => c.minute > from) ?? list[0]); };
$("again").onclick = () => { seed++; setDay(day, true); if (list.length) jump(list[0]); };
$("plus").onclick = () => zoomBy(1.5);
$("minus").onclick = () => zoomBy(1 / 1.5);
$("home").onclick = () => { unfollow(); view = whole(); clamp(); };
canvas.addEventListener("wheel", (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0016), e.offsetX, e.offsetY); }, { passive: false });
canvas.addEventListener("keydown", (e) => {
  const step = { ArrowLeft: [-70, 0], ArrowRight: [70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key];
  if (step) { held = true; view.x += step[0] / view.scale; view.y += step[1] / view.scale; clamp(); }
  else if (e.key === "+" || e.key === "=") zoomBy(1.4);
  else if (e.key === "-") zoomBy(1 / 1.4);
  else return;
  e.preventDefault();
});
const fingers = new Map();
let moved = 0;
canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.offsetX, e.offsetY]); if (fingers.size === 1) moved = 0; $("tip").hidden = true; });
canvas.addEventListener("pointermove", (e) => {
  const was = fingers.get(e.pointerId), now = [e.offsetX, e.offsetY];
  if (!was) return hover(...now);
  if (fingers.size === 1) {
    moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
    if (moved > 5) { held = true; view.x -= (now[0] - was[0]) / view.scale; view.y += (now[1] - was[1]) / view.scale; clamp(); }
  } else {
    const other = [...fingers].find(([id]) => id !== e.pointerId)[1], before = Math.hypot(was[0] - other[0], was[1] - other[1]) || 1;
    moved = 99;
    zoomBy(Math.hypot(now[0] - other[0], now[1] - other[1]) / before, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
  }
  fingers.set(e.pointerId, now);
});
canvas.addEventListener("pointerup", (e) => { fingers.delete(e.pointerId); if (moved <= 5) { const c = near(e.offsetX, e.offsetY); if (c) { follow(c); if (!playing) play(true); } } });
canvas.addEventListener("pointercancel", (e) => fingers.delete(e.pointerId));
canvas.addEventListener("pointerleave", () => ($("tip").hidden = true));

function near(x, y) {
  let best = null, close = 20;
  for (const c of carsAt(minute)) {
    const at = m.locate(city, c, minute);
    if (at.state === "gone" || (at.state === "parked" && view.scale < 0.22)) continue;
    const [cx, cy] = screen(...place(c, at, 1 / view.scale, lane())), d = Math.hypot(cx - x, cy - y) + (at.state === "parked" ? 6 : 0);
    if (d < close) [best, close] = [c, d];
  }
  return best;
}
function hover(x, y) {
  const [gx, gy] = ground(x, y);
  let best = null, close = 12 / view.scale;
  city.streets.forEach((s, k) => {
    const line = side(s, s.oneWay ? 0 : lane() / 2 / view.scale);
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1], [bx, by] = line[i], t = Math.max(0, Math.min(1, ((gx - ax) * (bx - ax) + (gy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
      const d = Math.hypot(ax + (bx - ax) * t - gx, ay + (by - ay) * t - gy);
      if (d < close) [best, close] = [k, d];
    }
  });
  $("tip").hidden = best === null;
  if (best === null) return;
  const s = city.streets[best], a = s.points[0], b = s.points.at(-1), n = m.vehiclesPerHour(city, best, day, minute);
  $("tip").textContent = `${s.street || "Side street"}, ${m.heading(b[0] - a[0], b[1] - a[1])} · About ${n < 20 ? Math.round(n) : Math.round(n / 10) * 10} vehicles an hour. ${m.basisLabel(s.basis)}`;
  $("tip").style.left = `${Math.min(x + 14, width - 250)}px`;
  $("tip").style.top = `${Math.min(y + 14, height - 70)}px`;
}

// ---- words from the data
const near5 = (n) => Math.round(n / 5) * 5, { median_miss_percent: miss, by_counter } = city.accuracy, fit = city.trips.fit;
const [corner, largestMiss] = Object.entries(by_counter).sort((a, b) => b[1] - a[1])[0];
$("accuracy").textContent = `We hid one sensor at a time. Across the directions tested, the median absolute percentage error was ${miss.day}% for a weekday, ${miss["8 AM"]}% at 8 AM and ${miss["5 PM"]}% at 5 PM. The largest local median error was ${largestMiss}% for a weekday at ${corner}.`;
$("trips").textContent = `On streets above 50 estimated vehicles per hour, the fitted trips differ from the evening estimate by about ${near5(fit.evening.typical_miss_percent)}% at the median. Actual trips are unknown.`;
$("fleet").textContent = `Make, model and year come from ${city.vehicles.used.toLocaleString()} selected vehicle entries in City crash reports since 2023. Reported occupants inform passenger counts. Colors come from the tow log. These samples can differ from everyday traffic. Census home and job locations suggest possible towns for each trip.`;
$("records").textContent = `The model uses ${city.crashes.reported.toLocaleString()} reports citywide from 2021 through 2025. It estimates rates from past reports at each location and similar places. Each simulated crash gets a time and a type from separate citywide distributions, including an unknown type.`;

setDay(day);
play(playing);
let last = performance.now(), shown = 0;
function frame(now) {
  const gone = Math.min(100, now - last);
  last = now;
  if (playing) {
    minute += (gone / 60000) * +$("speed").value;
    if (minute >= 1440 && !car) minute -= 1440;
    dirty = true;
    if (now - shown > 400) { shown = now; time(); }
  }
  if (dirty && view) {
    if (car) {
      if (!held) { const at = m.locate(city, car, minute); view.x += (at.x - view.x) * 0.25; view.y += (at.y - view.y) * 0.25; }
      tell();
    }
    dirty = false;
    draw();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
