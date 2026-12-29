import * as m from "./model.mjs?v=20261229";

const $ = (id) => document.getElementById(id), canvas = $("map"), g = canvas.getContext("2d");
// Quiet to busy, light to dark. Bikes are orange and blue, which stay apart in every common kind of color blindness.
const COLORS = ["#c3d3c9", "#8fc4ad", "#4fa288", "#1d7864", "#0b453c"], WIDTHS = [1.4, 2.2, 3.4, 5, 7];
const BIKE = { own: "#d9480f", bluebikes: "#1b62c4" }, CALLED = { own: "Own bikes", bluebikes: "Bluebikes" };
const city = await fetch("data.json.gz").then(async (response) => {
  if (!response.ok) throw Error("Missing bike data");
  return m.read(await m.unpack(new Uint8Array(await response.arrayBuffer())));
}).catch((err) => {
  $("count").textContent = "Bike data could not load. Reload the page to try again, or use a newer browser.";
  document.querySelectorAll("#work button, #work select, #work input").forEach((control) => (control.disabled = true));
  throw err;
});
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ridingAt = m.fleet(city);

let { month, day, minute, show } = m.fromHash(city, location.hash);
let clock = day * 1440 + minute; // minutes since Monday began. It keeps counting past Sunday
let playing = !calm, slot = -1, flow = null, shades = [];
let ride = null, held = false, picked = null, view = null, dirty = true, stale = true, ratio = 1, width = 0, height = 0;

const wrap = (n, size) => ((n % size) + size) % size;
const paths = city.lines.map((l) => { const p = new Path2D(); l.points.forEach(([x, y], i) => p[i ? "lineTo" : "moveTo"](x, y)); return p; });
const boxes = city.lines.map((l) => { const xs = l.points.map((p) => p[0]), ys = l.points.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; });
const water = (city.water ?? []).map((ring) => { const p = new Path2D(); for (let i = 0; i < ring.length; i += 2) p[i ? "lineTo" : "moveTo"](ring[i] / 10, ring[i + 1] / 10); p.closePath(); return p; });
const under = document.createElement("canvas"), ground2d = under.getContext("2d"); // streets, drawn again only when they change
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
  dirty = stale = true;
}
const screen = (x, y) => [width / 2 + (x - view.x) * view.scale, height / 2 - (y - view.y) * view.scale];
const ground = (x, y) => [view.x + (x - width / 2) / view.scale, view.y - (y - height / 2) / view.scale];
function zoomBy(by, x = width / 2, y = height / 2) {
  const before = ground(x, y);
  view.scale *= by;
  clamp();
  if (ride && !held) return;
  const now = ground(x, y);
  view.x += before[0] - now[0];
  view.y += before[1] - now[1];
  clamp();
}
function look(x, y, scale) { view.x = x; view.y = y; view.scale = Math.max(view.scale, scale); clamp(); }

new ResizeObserver(() => {
  const box = canvas.parentElement.getBoundingClientRect();
  width = box.width; height = box.height; ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = under.width = Math.round(width * ratio); canvas.height = under.height = Math.round(height * ratio);
  view ??= whole();
  clamp();
}).observe(canvas.parentElement);

// ---- drawing
function labels() {
  const best = new Map();
  city.lines.forEach((l) => {
    if (!l.street || l.street === "Path") return;
    const key = `${l.street}|${Math.round(l.points[0][0] / 2200)}|${Math.round(l.points[0][1] / 2200)}`;
    if (!best.has(key) || best.get(key).length < l.length) best.set(key, l);
  });
  const minor = (l) => l.kind === "quiet" || l.kind === "path";
  return [...best.values()].map((l) => ({ ...l, minor: minor(l) })).sort((a, b) => a.minor - b.minor || b.length - a.length);
}

const grow = () => Math.max(0.8, Math.min(2.6, (view.scale / 0.04) ** 0.4));
const seen = ([x0, y0, x1, y1], [left, bottom, right, top]) => x1 > left && x0 < right && y1 > bottom && y0 < top;
const world = (c) => c.setTransform(ratio * view.scale, 0, 0, -ratio * view.scale, ratio * (width / 2 - view.x * view.scale), ratio * (height / 2 + view.y * view.scale));

function streets() {
  const c = ground2d, px = 1 / view.scale, big = grow(), edge = [...ground(-20, height + 20), ...ground(width + 20, -20)];
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.fillStyle = "#f1f0ea";
  c.fillRect(0, 0, width, height);
  world(c);
  c.fillStyle = "#a9d3e8";
  for (const p of water) c.fill(p);
  c.lineCap = c.lineJoin = "round";
  const inside = shades.map((_, k) => k).filter((k) => seen(boxes[k], edge)), by = COLORS.map(() => []);
  for (const k of inside) by[shades[k]].push(k);
  c.strokeStyle = "#fff";
  for (const [l, group] of by.entries()) { c.lineWidth = (WIDTHS[l] * big + 2) * px; for (const k of group) c.stroke(paths[k]); }
  // Quiet streets first, so the busiest stay on top.
  for (const [l, group] of by.entries()) { c.lineWidth = WIDTHS[l] * big * px; c.strokeStyle = COLORS[l]; for (const k of group) c.stroke(paths[k]); }
  if (picked?.line !== undefined) {
    const w = WIDTHS[shades[picked.line]] * big;
    for (const [wide, color] of [[w + 9, "#203752"], [w + 5, "#ffe27a"], [w, COLORS[shades[picked.line]]]]) { c.lineWidth = wide * px; c.strokeStyle = color; c.stroke(paths[picked.line]); }
  }
}

function draw() {
  if (stale) { streets(); stale = false; }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(under, 0, 0);
  if (ride) route();
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  bikes();
  words();
  marks();
  if (ride) { pins(); followed(); }
}

// Bikes keep a little to the right. The heading comes from points just behind and ahead, so turns are smooth.
function place(r, wide) {
  const at = m.locate(city, r, clock), back = m.along(city, r.trip, Math.max(0, at.feet - 14)), next = m.along(city, r.trip, Math.min(r.trip.feet, at.feet + 14));
  const dx = next.x - back.x, dy = next.y - back.y, d = Math.max(14, Math.hypot(dx, dy)), [x, y] = screen(at.x, at.y);
  return [x + (dy / d) * wide, y + (dx / d) * wide, at];
}
const aside = () => Math.max(0.8, Math.min(6, 9 * view.scale));
const size = () => Math.max(1.7, Math.min(6, 2 * (view.scale / 0.04) ** 0.5));
const now = () => ridingAt(month, clock).filter((r) => show === "all" || r.kind === show);

function shape(kind, x, y, r) {
  if (kind === "own") { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); return; }
  r *= 1.35; // a diamond this wide covers about as much as the dot
  g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath();
}
function bikes() {
  const r = size(), wide = aside(), list = now();
  for (const kind of m.KINDS) {
    g.beginPath();
    for (const b of list) {
      if (b.kind !== kind || b.id === ride?.id) continue;
      const [x, y] = place(b, wide);
      if (x > -9 && y > -9 && x < width + 9 && y < height + 9) shape(kind, x, y, r);
    }
    g.lineWidth = r > 2.6 ? 2.4 : 1.2; g.strokeStyle = "#fff"; g.stroke();
    g.fillStyle = BIKE[kind]; g.fill();
  }
}
function followed() {
  const r = size(), [x, y] = place(ride, aside());
  g.beginPath(); g.arc(x, y, 17, 0, 7); g.fillStyle = `${BIKE[ride.kind]}33`; g.fill(); g.lineWidth = 2; g.strokeStyle = BIKE[ride.kind]; g.stroke();
  g.beginPath(); shape(ride.kind, x, y, Math.max(6, r)); g.fillStyle = BIKE[ride.kind]; g.lineWidth = 3; g.strokeStyle = "#fff"; g.stroke(); g.fill();
}

function route() {
  const px = 1 / view.scale, trip = ride.trip, at = m.locate(city, ride, clock);
  // Corners between two distances along the trip.
  const part = (from, to) => {
    const points = [m.along(city, trip, from)];
    trip.links.forEach((k, i) => {
      const { line, way } = city.links[k], l = city.lines[line], start = i ? trip.ends[i - 1] : 0;
      if (trip.ends[i] < from || start > to) return;
      const n = l.points.length;
      for (let j = 0; j < n; j++) { const q = way > 0 ? j : n - 1 - j, d = start + (way > 0 ? l.along[q] : l.length - l.along[q]); if (d > from && d < to) points.push({ x: l.points[q][0], y: l.points[q][1] }); }
    });
    points.push(m.along(city, trip, to));
    g.beginPath();
    points.forEach(({ x, y }, i) => g[i ? "lineTo" : "moveTo"](x, y));
  };
  world(g);
  g.lineCap = g.lineJoin = "round";
  for (const [from, to, dash, alpha] of [[0, at.feet, [], 0.45], [at.feet, trip.feet, [9 * px, 8 * px], 1]]) {
    if (to <= from) continue;
    part(from, to);
    g.setLineDash([]); g.lineWidth = 9 * px; g.strokeStyle = "#ffffffe0"; g.stroke();
    g.globalAlpha = alpha; g.setLineDash(dash); g.lineWidth = 4.5 * px; g.strokeStyle = BIKE[ride.kind]; g.stroke(); g.globalAlpha = 1;
  }
  g.setLineDash([]);
}
function pins() {
  for (const [feet, letter] of [[0, "A"], [ride.trip.feet, "B"]]) {
    const p = m.along(city, ride.trip, feet), [x, y] = screen(p.x, p.y);
    g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = BIKE[ride.kind]; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#fff"; g.stroke();
    g.fillStyle = "#fff"; g.font = "600 14px Instrument, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letter, x, y + 1);
  }
}

function words() {
  const taken = [];
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  for (const s of names) {
    if (view.scale < (s.minor ? 0.2 : 0.06)) continue;
    const a = s.points[0], b = s.points.at(-1), [x, y] = screen((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    if (x < 30 || y < 12 || x > width - 30 || y > height - 12) continue;
    g.font = `${s.minor ? 500 : 600} ${s.minor ? 12 : 13}px Instrument, Arial`;
    const w = g.measureText(s.street).width;
    let turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (Math.abs(turn) > Math.PI / 2) turn += Math.PI;
    const hw = (Math.abs(Math.cos(turn)) * w) / 2 + 9, hh = (Math.abs(Math.sin(turn)) * w) / 2 + 9;
    if (taken.some((o) => Math.abs(o[0] - x) < o[2] + hw && Math.abs(o[1] - y) < o[3] + hh)) continue;
    taken.push([x, y, hw, hh]);
    g.save(); g.translate(x, y); g.rotate(turn);
    const lift = -5 * grow() - 7;
    g.lineWidth = 3.5; g.strokeStyle = "#fffffff0"; g.strokeText(s.street, 0, lift); g.fillStyle = "#33465a"; g.fillText(s.street, 0, lift);
    g.restore();
  }
}
function marks() {
  const r = Math.max(4.5, Math.min(8, 5 * grow()));
  for (const p of city.places) {
    const [x, y] = screen(p.x, p.y), on = p === picked?.place;
    g.beginPath(); g.arc(x, y, on ? r + 3 : r, 0, 7); g.fillStyle = on ? "#ffe27a" : "#fff"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#203752"; g.stroke();
  }
  // With the keyboard, Enter selects what is under this cross.
  if (!canvas.matches(":focus-visible")) return;
  g.beginPath(); g.moveTo(width / 2 - 12, height / 2); g.lineTo(width / 2 + 12, height / 2); g.moveTo(width / 2, height / 2 - 12); g.lineTo(width / 2, height / 2 + 12);
  g.lineWidth = 5; g.strokeStyle = "#fff"; g.stroke(); g.lineWidth = 2; g.strokeStyle = "#203752"; g.stroke();
}

// ---- following one bike
function follow(r) {
  pick(null);
  ride = r; held = false; told = "";
  $("bike").hidden = $("stop").hidden = false;
  $("hint").hidden = true;
  $("pick").textContent = "Follow another bike";
  const at = m.locate(city, r, clock);
  look(at.x, at.y, 0.3);
  reveal();
  tell();
}
function unfollow() {
  if (!ride) return;
  ride = null;
  $("bike").hidden = $("stop").hidden = $("recenter").hidden = $("status").hidden = true;
  $("hint").hidden = false;
  $("pick").textContent = "Follow a bike";
  dirty = true;
}
const an = (n, what = "bikes") => { const s = m.about(n); return `${s} ${/^(under )?1$/.test(s) ? what.replace(/s$/, "") : what} an hour`; };
const where = (street) => (street === "Path" ? "a path" : street);
let told = "";
function tell() {
  if (!ride) return;
  const at = m.locate(city, ride, clock), over = at.state === "done", left = Math.ceil(ride.end - clock), street = where(city.lines[at.line].street), key = [at.state, street, left].join();
  $("recenter").hidden = !held;
  if (key === told) return;
  told = key;
  const [from, to] = m.ends(city, ride.trip), a = ride.kind === "own" ? "Own bike" : "Bluebike";
  const state = over ? `Arrived at ${m.clockText(ride.end)}` : at.state === "before" ? `Sets off at ${m.clockText(ride.start)}` : `Riding on ${street}`;
  say(state);
  const box = $("bike"), list = document.createElement("dl"), row = (name, value, note) => { text("dt", name, list); const d = text("dd", value, list); if (note) text("small", note, d); };
  box.replaceChildren(Object.assign(text("p", state), { className: "state" }), list);
  row("Bike", a, ride.kind === "own" ? "Simulated" : "A real average trip, on a likely route");
  row("From (A)", from, `Left at ${m.clockText(ride.start)}`);
  row("To (B)", to, over ? "Arrived" : left > 1 ? `In ${left} minutes` : "In under a minute");
  row("In the city", `${(ride.trip.feet / 5280).toFixed(1)} miles, ${Math.max(1, Math.round(ride.end - ride.start))} min`);
}
function say(words) { $("status").hidden = !words; if ($("status").textContent !== words) $("status").textContent = words; }
function choose() {
  const all = now().filter((r) => r.id !== ride?.id && clock < r.end - 2 && r.end - r.start > 4);
  if (!all.length) { $("hint").textContent = "No bike has far to go right now. Try a busier time."; return; }
  const early = all.filter((r) => clock - r.start < 2), from = early.length ? early : all;
  follow(from[Math.floor(Math.random() * from.length)]);
  play(true);
}

// ---- one street or counted place
function pick(next) {
  picked = next;
  dirty = stale = true;
  for (const b of $("places").querySelectorAll("button")) b.setAttribute("aria-current", !!next?.place && +b.dataset.at === city.places.indexOf(next.place));
  if (next) unfollow();
  detail();
}
function detail() {
  $("facts").hidden = !picked;
  $("ask").hidden = !!picked;
  $("name").textContent = !picked ? "Streets and places" : picked.place ? picked.place.name : picked.line === undefined ? "" : where(city.lines[picked.line].street).replace(/^a path$/, "Path");
  if (!picked) { if (!ride) say(""); return; }
  const p = picked.place, weights = (kind) => (p ? p[kind] : m.lineWeights(city, kind, picked.line));
  const at = (w) => m.perHour(city, w, slot), own = at(weights("own")), blue = at(weights("bluebikes")), box = $("facts"), list = document.createElement("dl");
  const row = (name, value, note) => { text("dt", name, list); const d = text("dd", value, list); if (note) text("small", note, d); };
  box.replaceChildren(list);
  if (p) {
    const estimate = at(p.estimate);
    row("Estimate now", an(estimate), "What the simulation tries to match");
    row("Simulated now", an(own + blue), `${m.about(own)} own bikes and ${m.about(blue)} Bluebikes going through`);
    row("Based on", m.GRADES[p.grade] ?? "No count of its own");
    say(`${p.name}: ${an(own + blue)}`);
  } else {
    const l = city.lines[picked.line], [x, y] = l.points[l.points.length >> 1], near = m.nearestPlace(city, x, y);
    row("Own bikes", `${m.about(own)} an hour`, "Simulated");
    row("Bluebikes", `${m.about(blue)} an hour`, "Real average trips, on likely routes");
    row("Nearest count", near.place.name, near.miles < 0.05 ? "Right here" : `${near.miles.toFixed(1)} miles away. The farther, the less sure`);
    say(`${where(l.street).replace(/^a/, "A")}: ${an(own + blue)}`);
  }
  chart(box, m.throughDay(city, weights("own"), month, day), m.throughDay(city, weights("bluebikes"), month, day), p && m.throughDay(city, p.estimate, month, day));
}

const W = 340, H = 150, LEFT = 34, BASE = 128, TOP = 10;
const across = (q) => LEFT + (q / 96) * (W - LEFT - 6);
function chart(box, own, blue, estimate) {
  const make = (tag, attrs, parent) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); parent?.append(e); return e; };
  const sum = own.map((n, q) => n + blue[q]), most = Math.max(...sum, ...(estimate ?? []), 4), step = [1, 2, 5].flatMap((n) => [1, 10, 100, 1000].map((t) => n * t)).sort((a, b) => a - b).find((s) => most / s <= 4) ?? 1000;
  const up = (n) => BASE - (n / most) * (BASE - TOP), line = (list) => list.map((n, q) => `${across(q + 0.5).toFixed(1)},${up(n).toFixed(1)}`), peak = sum.indexOf(Math.max(...sum));
  const kind = `${city.days[day]} in ${city.months[month]}`;
  const svg = make("svg", { class: "chart", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Simulated bikes an hour through a ${kind}. Busiest around ${m.clockText(peak * 15)}, with ${m.about(sum[peak])}${estimate ? `. The estimate then is ${m.about(estimate[peak])}` : ""}.` });
  for (let n = 0; n <= most; n += step) { make("line", { class: "grid", x1: LEFT, x2: W - 6, y1: up(n), y2: up(n) }, svg); make("text", { x: LEFT - 6, y: up(n) + 4, "text-anchor": "end" }, svg).textContent = n; }
  make("polygon", { class: "own", points: [`${across(0.5)},${BASE}`, ...line(own), `${across(95.5)},${BASE}`].join(" ") }, svg);
  make("polygon", { class: "bluebikes", points: [...line(own), ...line(sum).reverse()].join(" ") }, svg);
  make("polyline", { class: "gap", points: line(own).join(" ") }, svg);
  if (estimate) make("polyline", { class: "estimate", points: line(estimate).join(" ") }, svg);
  for (const [q, label] of [[24, "6 AM"], [48, "Noon"], [72, "6 PM"]]) make("text", { x: across(q), y: H - 6, "text-anchor": "middle" }, svg).textContent = label;
  make("line", { class: "now", id: "marker", y1: TOP - 6, y2: BASE }, svg);
  const key = document.createElement("div");
  key.className = "key";
  for (const [name, color, thin] of [["Own bikes", BIKE.own], ["Bluebikes", BIKE.bluebikes], ...(estimate ? [["Estimate", "#203752", true]] : [])]) { const s = document.createElement("span"), i = document.createElement("i"); i.style.setProperty("--c", color); i.className = thin ? "line" : ""; s.append(i, name); key.append(s); }
  const read = Object.assign(document.createElement("p"), { id: "read", className: "muted small" }), usual = `Bikes an hour, ${kind}`;
  read.textContent = usual;
  svg.onpointermove = (e) => {
    const r = svg.getBoundingClientRect(), q = Math.floor((((e.clientX - r.left) / r.width) * W - LEFT) / ((W - LEFT - 6) / 96));
    read.textContent = q < 0 || q > 95 ? usual : `${m.clockText(q * 15)}: ${m.about(own[q])} own, ${m.about(blue[q])} Bluebikes${estimate ? `, estimate ${m.about(estimate[q])}` : ""}`;
  };
  svg.onpointerleave = () => (read.textContent = usual);
  box.append(key, svg, read);
  marker();
}
function marker() { const x = across(wrap(clock, 1440) / 15); $("marker")?.setAttribute("x1", x); $("marker")?.setAttribute("x2", x); }

// ---- time
function time() {
  const t = wrap(clock, 1440), next = m.slotOf(month, clock), today = wrap(Math.floor(clock / 1440), 7);
  if (today !== day) { day = today; pressed(); }
  minute = t;
  $("clock").textContent = m.clockText(t);
  $("slider").value = Math.floor(t);
  $("slider").setAttribute("aria-valuetext", m.clockText(t));
  if (next !== slot) { slot = next; flow = m.flows(city, slot); shade(); detail(); save(); }
  marker();
  const n = now().length, kind = show === "own" ? "own bikes" : show === "bluebikes" ? "Bluebikes" : "bikes";
  $("count").textContent = `About ${(n < 200 ? n : Math.round(n / 10) * 10).toLocaleString("en-US")} ${kind} riding now.${show === "bluebikes" ? "" : " Own bikes are simulated."}`;
  dirty = true;
}
function shade() { shades = Array.from(flow[show], (n) => m.level(n, show)); dirty = stale = true; }
function pressed() {
  $("month").value = month;
  for (const b of $("days").children) b.setAttribute("aria-pressed", +b.dataset.day === day);
  for (const b of $("show").children) b.setAttribute("aria-pressed", b.dataset.show === show);
  for (const kind of m.KINDS) document.querySelector(`#legend .${kind}`).setAttribute("aria-disabled", show !== "all" && show !== kind);
  $("scale").replaceChildren(...[0, ...m.LEVELS[show]].map((n, i) => { const li = document.createElement("li"), bar = document.createElement("i"); li.append(i === m.LEVELS[show].length ? `${n}+` : n, bar); bar.style.setProperty("--c", COLORS[i]); return li; }));
}
let saving;
function save() { clearTimeout(saving); saving = setTimeout(() => history.replaceState(null, "", m.toHash(city, { month, day, minute, show })), 400); }
// Another month or day means other bikes, so stop following.
function change(next) {
  const other = next.show ?? show;
  if ("month" in next || "day" in next || (ride && other !== "all" && ride.kind !== other)) unfollow();
  month = next.month ?? month;
  if ("day" in next) clock = next.day * 1440 + wrap(clock, 1440);
  if ("minute" in next) clock = Math.floor(clock / 1440) * 1440 + next.minute;
  show = other;
  slot = -1;
  if (ride && (clock < ride.start - 5 || clock > ride.end + 30)) unfollow();
  time();
  pressed();
  save();
}
function play(on) { playing = on; $("play").textContent = on ? "Pause" : "Play"; $("play").setAttribute("aria-pressed", on); save(); }
// On a phone the map can be off screen when a button below it is pressed.
function reveal() { if (canvas.getBoundingClientRect().bottom < 200) $("frame").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }

// ---- controls
city.months.forEach((name, i) => { text("option", name, $("month")).value = i; });
city.days.forEach((name, i) => { const b = text("button", name.slice(0, 3), $("days")); b.dataset.day = i; b.setAttribute("aria-label", name); });
document.querySelector("#list summary").textContent = `${city.places.length} counted places`;
city.places.forEach((p, i) => { const b = text("button", p.name, text("li", "", $("places"))); b.dataset.at = i; b.onclick = () => { pick({ place: p }); look(p.x, p.y, 0.16); $("name").scrollIntoView({ block: "nearest" }); }; });
$("play").onclick = () => play(!playing);
$("slider").oninput = (e) => change({ minute: +e.target.value });
$("month").onchange = (e) => change({ month: +e.target.value });
$("days").onclick = (e) => e.target.dataset.day && change({ day: +e.target.dataset.day });
$("show").onclick = (e) => e.target.dataset.show && change({ show: e.target.dataset.show });
$("pick").onclick = choose;
$("stop").onclick = unfollow;
$("recenter").onclick = () => { held = false; dirty = true; tell(); };
$("plus").onclick = () => zoomBy(1.5);
$("minus").onclick = () => zoomBy(1 / 1.5);
$("home").onclick = () => { unfollow(); view = whole(); clamp(); };
addEventListener("hashchange", () => { if (!/[#&]month=/.test(location.hash)) return; const { month, day, minute, show } = m.fromHash(city, location.hash); change({ month, day, minute, show }); });
canvas.addEventListener("focus", () => (dirty = true));
canvas.addEventListener("blur", () => (dirty = true));
canvas.addEventListener("wheel", (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0016), e.offsetX, e.offsetY); }, { passive: false });
canvas.addEventListener("keydown", (e) => {
  const step = { ArrowLeft: [-70, 0], ArrowRight: [70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key];
  if (step) { held = true; view.x += step[0] / view.scale; view.y += step[1] / view.scale; clamp(); }
  else if (e.key === "+" || e.key === "=") zoomBy(1.4);
  else if (e.key === "-") zoomBy(1 / 1.4);
  else if (e.key === "Enter") { const found = spot(width / 2, height / 2, 60); if (found) pick(found); }
  else return;
  e.preventDefault();
});
const fingers = new Map();
let moved = 0;
canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.offsetX, e.offsetY]); if (fingers.size === 1) moved = 0; $("tip").hidden = true; });
canvas.addEventListener("pointermove", (e) => {
  const was = fingers.get(e.pointerId), at = [e.offsetX, e.offsetY];
  if (!was) return hover(...at);
  if (fingers.size === 1) {
    moved += Math.hypot(at[0] - was[0], at[1] - was[1]);
    if (moved > 5) { held = true; view.x -= (at[0] - was[0]) / view.scale; view.y += (at[1] - was[1]) / view.scale; clamp(); }
  } else {
    const other = [...fingers].find(([id]) => id !== e.pointerId)[1], before = Math.hypot(was[0] - other[0], was[1] - other[1]) || 1;
    moved = 99;
    zoomBy(Math.hypot(at[0] - other[0], at[1] - other[1]) / before, (at[0] + other[0]) / 2, (at[1] + other[1]) / 2);
  }
  fingers.set(e.pointerId, at);
});
canvas.addEventListener("pointerup", (e) => {
  fingers.delete(e.pointerId);
  if (moved > 5) return;
  const r = bikeNear(e.offsetX, e.offsetY);
  if (r) { follow(r); play(true); return; }
  const found = spot(e.offsetX, e.offsetY, e.pointerType === "touch" ? 20 : 12);
  if (found) pick(found);
});
canvas.addEventListener("pointercancel", (e) => fingers.delete(e.pointerId));
canvas.addEventListener("pointerleave", () => ($("tip").hidden = true));

// Zoomed out, bikes cover the busy streets, so a click there means the street.
function bikeNear(x, y) {
  if (view.scale < 0.12) return null;
  let best = null, close = 11;
  const wide = aside();
  for (const r of now()) { const [bx, by] = place(r, wide), d = Math.hypot(bx - x, by - y); if (d < close) [best, close] = [r, d]; }
  return best;
}
function spot(x, y, reach) {
  for (const p of city.places) { const [px, py] = screen(p.x, p.y); if (Math.hypot(px - x, py - y) < 13) return { place: p }; }
  const [gx, gy] = ground(x, y);
  let best = null, close = reach / view.scale;
  city.lines.forEach((l, k) => {
    const [x0, y0, x1, y1] = boxes[k];
    if (gx < x0 - close || gx > x1 + close || gy < y0 - close || gy > y1 + close) return;
    for (let i = 1; i < l.points.length; i++) {
      const [ax, ay] = l.points[i - 1], [bx, by] = l.points[i], t = Math.max(0, Math.min(1, ((gx - ax) * (bx - ax) + (gy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
      const d = Math.hypot(ax + (bx - ax) * t - gx, ay + (by - ay) * t - gy);
      if (d < close) [best, close] = [k, d];
    }
  });
  return best === null ? null : { line: best };
}
function hover(x, y) {
  const found = spot(x, y, 12);
  $("tip").hidden = !found;
  canvas.style.cursor = found ? "pointer" : "";
  if (!found) return;
  const l = city.lines[found.line];
  $("tip").textContent = found.place ? `${found.place.name}, counted place` : `${where(l.street).replace(/^a/, "A")} · ${an(flow[show][found.line], show === "all" ? "bikes" : CALLED[show].replace(/^O/, "o"))}`;
  $("tip").style.left = `${Math.max(4, Math.min(x + 14, width - 250))}px`;
  $("tip").style.top = `${Math.min(y + 14, height - 70)}px`;
}

// ---- words from the data
const { result, accuracy } = city, whole10 = (n) => Math.round(n).toLocaleString("en-US"), miss = (test, guess) => accuracy[test][guess].typical_miss_percent;
const hundreds = (n) => (Math.round(n / 100) * 100).toLocaleString("en-US"), others = city.places.filter((p) => !p.sensor).length;
const words2 = {
  sensors: city.places.length - others, others, others2: others, trips: whole10(result.trips), inCity: whole10(result.in_city), fit: result.fit.typical_hourly_miss_percent,
  ownRides: hundreds(result.rides_an_average_day.own), blueRides: hundreds(result.rides_an_average_day.bluebikes), ownMiles: result.average_miles_in_city.own, blueMiles: result.average_miles_in_city.bluebikes,
  hiddenFitted: miss("hidden_places", "fitted trips"), hiddenFirst: miss("hidden_places", "first guess only"), neverFitted: miss("places_never_used", "fitted trips"), neverFirst: miss("places_never_used", "first guess only"),
  never: Object.keys(accuracy.places_never_used.by_place_estimate_and_count).length, never2: Object.keys(accuracy.places_never_used.by_place_estimate_and_count).length,
  neverSame: miss("places_never_used", "every place the same"),
};
for (const e of document.querySelectorAll("[data-fill]")) e.textContent = words2[e.dataset.fill];

pressed();
time();
play(playing);
let last = performance.now(), shown = 0;
function frame(at) {
  const gone = Math.min(100, at - last);
  last = at;
  if (playing) {
    clock += (gone / 60000) * +$("speed").value;
    dirty = true;
    if (at - shown > 400) { shown = at; time(); }
  }
  if (dirty && view) {
    if (ride) {
      if (!held) {
        const to = m.locate(city, ride, clock), dx = to.x - view.x, dy = to.y - view.y;
        if (Math.hypot(dx, dy) * view.scale > 0.2) { view.x += dx * 0.25; view.y += dy * 0.25; stale = true; }
      }
      tell();
    }
    dirty = false;
    draw();
    if (ride && !held && stale) dirty = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
