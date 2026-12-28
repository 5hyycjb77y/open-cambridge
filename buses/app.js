import {beside, blend, clock, DAYS, ENOUGH, figure, FIRST, FREQUENT, INK, KINDS, LAST, measure, nearestBlock, NONE, readHash, search, series, shade, shape, SHOWS, SOME, span, waits, writeHash} from "./map.mjs";

const $ = id => document.getElementById(id);
const PLACES = [["Alewife", -8265, 6316], ["Porter", -1100, 3793], ["Harvard", -3050, -1500], ["Central", 1500, -5200], ["Kendall", 7500, -5000], ["Inman", 3700, -1000],
  ["Lechmere", 9300, -1500], ["Cambridgeport", 335, -7750], ["North Cambridge", -4100, 7280], ["West Cambridge", -9450, -405], ["Fresh Pond", -10000, 2210]];
const HOURS = Array.from({length: LAST - FIRST + 1}, (_, i) => FIRST + i);
const DAY_NAMES = ["Weekdays", "Saturday", "Sunday"], WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LONG = ["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"];
const canvas = $("map"), pen = canvas.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)");
const state = {show: "speed", days: 0, hour: null, route: null, stop: null, street: null};
let blocks, routes, stops, summary, base, dayCounts, things;
let view = {x: 0, y: 0, k: 1}, whole = 1, hover = null, queued = 0, playing = 0, sort = ["mph", 1];
let tones = [], fromTones = [], toTones = [], toneStart = 0;

// Small helpers for building the page.
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k === "style") for (const [name, value] of Object.entries(v)) e.style.setProperty(name, value);
    else if (k.startsWith("on")) e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(x => x != null && x !== false));
  return e;
}
const count = n => n.toLocaleString("en-US");
const badge = id => el("span", {class: "badge"}, id);
const badges = ids => el("div", {class: "badges"}, ids.map(id => el("button", {class: "badge", "aria-label": "Route " + id, onclick: () => go({route: id, stop: null, street: null}, true)}, id)));
const unit = (value, small) => el("b", {}, value, small && el("small", {}, small));
const oneIn = percent => `1 in ${Math.round(100 / percent)}`;
const whenText = () => state.hour == null ? "all day" : span(state.hour);
const days = () => DAYS[state.days];
const route = id => routes.find(r => r.id === id);
const spot = key => summary.slow_stretches.find(s => s.blocks[0] === Number(key));

// ---------- What is selected ----------
function chosenBlocks() {
  if (state.street == null) return null;
  const [kind, id] = [state.street[0], state.street.slice(1)];
  if (kind === "s") return spot(id)?.blocks.map(i => blocks[i]);
  return blocks[id] ? [blocks[id]] : null;
}
const stopRows = (stop, id = state.route) => stop.rows.filter(r => !id || r.route === id);
// The hour chart follows the selection when it has the figure being shown.
function subject() {
  const street = chosenBlocks();
  if (state.show === "speed" && street) return {name: street[0].street, list: street, kind: true, needed: dayCounts[state.days]};
  const stop = state.stop && stops.find(s => s.id === state.stop);
  if (state.show !== "speed" && stop) return {name: stop.name, list: stopRows(stop), kind: true};
  if (state.route) return {name: "Route " + state.route, list: [route(state.route)]};
  return {name: "All routes", list: routes};
}
const subjectDays = s => s.kind ? [state.days] : days();

function go(change, move = false) {
  Object.assign(state, change);
  const hash = writeHash(state);
  if (location.hash !== hash) history.replaceState(null, "", hash || location.pathname + location.search);
  render(move);
}

function render(move) {
  for (const b of $("shows").children) b.setAttribute("aria-pressed", b.value === state.show);
  for (const b of $("days").children) b.setAttribute("aria-pressed", Number(b.value) === state.days);
  $("route").value = state.route || "";
  legend();
  strip();
  paint();
  panel();
  if (move) {
    const street = chosenBlocks(), stop = state.stop && stops.find(s => s.id === state.stop);
    if (stop) fit([stop.at[0] - 900, stop.at[1] - 900, stop.at[0] + 900, stop.at[1] + 900]);
    else if (street) fit(union(street), 1.7);
    else fit(union(state.route ? route(state.route).blocks.map(i => blocks[i]) : blocks), 1.12);
  }
}

// ---------- Map ----------
function value(thing) {
  return state.show === "speed" ? measure("speed", [thing], [state.days], state.hour, dayCounts[state.days]).value
    : measure(state.show, stopRows(thing), [state.days], state.hour).value;
}
const showing = () => state.show === "speed" ? blocks : stops;
const included = thing => !state.route || (thing.rows ? thing.rows.some(r => r.route === state.route) : thing.routes.includes(state.route));

// Colors ease from one hour to the next, so the day reads as one movement.
function paint() {
  const next = showing().map(t => shade(state.show, value(t)));
  const now = performance.now();
  fromTones = tones.length === next.length && !calm.matches ? tones : next;
  toTones = next;
  toneStart = now;
  redraw();
}
function draw(now) {
  queued = 0;
  const t = Math.min(1, Math.max(0, (now - toneStart) / 260));
  tones = t === 1 ? toTones : toTones.map((c, i) => c === fromTones[i] ? c : blend(fromTones[i], c, t));
  const ratio = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, w, h);
  const px = x => (x - view.x) * view.k + w / 2, py = y => h / 2 - (y - view.y) * view.k;
  pen.lineJoin = "round";
  pen.save();
  pen.translate(w / 2 - view.x * view.k, h / 2 + view.y * view.k);
  pen.scale(view.k, -view.k);
  pen.fillStyle = "#f8f6ec"; pen.fill(base.outline);
  pen.lineWidth = Math.max(22, .7 / view.k); pen.strokeStyle = view.k > .05 ? "#e6e3d5" : "#ebe8dc"; pen.lineCap = "round"; pen.stroke(base.roads);
  pen.fillStyle = "#cfe0e4"; for (const p of base.water) pen.fill(p, "evenodd");
  pen.lineWidth = 1.4 / view.k; pen.strokeStyle = "#b9b8a8"; pen.stroke(base.outline);
  pen.restore();

  const thick = width(), aside = thick * .62;
  const seen = b => px(b.box[2]) > -20 && px(b.box[0]) < w + 20 && py(b.box[1]) > -20 && py(b.box[3]) < h + 20;
  const trace = (b, extra = 0) => {
    const line = beside(b, aside / view.k);
    pen.beginPath();
    line.forEach(([x, y], i) => i ? pen.lineTo(px(x), py(y)) : pen.moveTo(px(x), py(y)));
    pen.lineWidth = thick + extra;
  };
  const shown = blocks.filter(seen), speed = state.show === "speed", picked = new Set(chosenBlocks() || []);
  pen.lineCap = "round";
  for (const b of shown) { trace(b, 2.4); pen.strokeStyle = "#fffdf7"; pen.stroke(); }
  for (const b of shown) if (!included(b)) { trace(b, -thick * .45); pen.strokeStyle = "#cfcfc4"; pen.stroke(); }
  if (picked.size) for (const b of picked) { trace(b, 6); pen.strokeStyle = "#203752"; pen.stroke(); }
  const order = speed ? shown.filter(included).sort((a, b) => INK.indexOf(toTones[b.index]) - INK.indexOf(toTones[a.index])) : shown.filter(included);
  for (const b of order) { trace(b, speed ? 0 : -thick * .3); pen.strokeStyle = speed ? tones[b.index] : "#b4bcbd"; pen.stroke(); }
  if (hover?.points && !picked.has(hover)) { trace(hover, 2.5); pen.strokeStyle = "#203752"; pen.stroke(); trace(hover); pen.strokeStyle = tones[hover.index]; pen.stroke(); }

  if (!speed || view.k > .11) {
    const list = stops.map((s, i) => [s, i]).filter(([s]) => included(s) && px(s.at[0]) > -20 && px(s.at[0]) < w + 20 && py(s.at[1]) > -20 && py(s.at[1]) < h + 20);
    // Draw the best first, so trouble is never hidden under it.
    if (!speed) list.sort((a, b) => INK.indexOf(toTones[b[1]]) - INK.indexOf(toTones[a[1]]));
    for (const [s, i] of list) {
      if (!speed && toTones[i] === NONE && state.show === "bunching" && view.k < .11) continue;
      const r = radius(s), on = s.id === state.stop || s === hover;
      pen.beginPath(); pen.arc(px(s.at[0]), py(s.at[1]), r + (on ? 2 : 0), 0, 7);
      pen.fillStyle = speed ? "#fffdf7" : tones[i]; pen.fill();
      pen.lineWidth = on ? 3 : speed ? 1.8 : 1.6; pen.strokeStyle = on || speed ? "#203752" : "#fffdf7"; pen.stroke();
    }
  }
  names(px, py, w, h);
  if (t < 1) redraw();
}
const width = () => Math.max(3, Math.min(13, 1.2 + view.k * 62));
// Bigger dots have more buses.
const radius = s => state.show === "speed" ? 4 : Math.max(3.6, Math.min(15, (2.6 + Math.sqrt(s.buses) * .36) * Math.sqrt(view.k / .035)));

function names(px, py, w, h) {
  const used = [];
  pen.textAlign = "center"; pen.textBaseline = "middle"; pen.lineWidth = 4;
  const free = (x, y, wide, tall) => !used.some(u => Math.abs(u[0] - x) < (u[2] + wide) / 2 && Math.abs(u[1] - y) < (u[3] + tall) / 2);
  pen.font = "600 14px Instrument, Arial";
  for (const [name, x, y] of PLACES) {
    if (view.k > .16) break;
    const wide = pen.measureText(name).width + 10, b = py(y);
    let a = px(x);
    if (a > 0 && a < w) a = Math.max(wide / 2, Math.min(w - wide / 2, a));
    if (a < 0 || b < 0 || a > w || b > h || !free(a, b, wide, 20)) continue;
    used.push([a, b, wide, 20]);
    pen.strokeStyle = "#f8f6ece6"; pen.fillStyle = name === "Fresh Pond" ? "#3c7180" : "#203752";
    pen.strokeText(name, a, b); pen.fillText(name, a, b);
  }
  if (view.k < .085) return;
  pen.font = "500 13px Instrument, Arial"; pen.fillStyle = "#4b5a68"; pen.strokeStyle = "#f8f6ec";
  for (const s of base.labels) {
    if (s.size * view.k < 74) break;
    const x = px(s.x), y = py(s.y), wide = pen.measureText(s.name).width;
    if (x < 0 || y < 0 || x > w || y > h || s.size * view.k < wide + 8) continue;
    const reach = Math.abs(Math.cos(s.turn)) * wide + 20, tall = Math.abs(Math.sin(s.turn)) * wide + 20;
    if (!free(x, y, reach, tall) || used.some(u => u[4] === s.name && Math.hypot(u[0] - x, u[1] - y) < 380)) continue;
    used.push([x, y, reach, tall, s.name]);
    pen.save(); pen.translate(x, y); pen.rotate(s.turn); if (s.bus) pen.translate(0, -width() * 1.3 - 9); pen.strokeText(s.name, 0, 0); pen.fillText(s.name, 0, 0); pen.restore();
  }
}
function redraw() { queued ||= requestAnimationFrame(draw); }
const union = list => list.reduce((b, f) => [Math.min(b[0], f.box[0]), Math.min(b[1], f.box[1]), Math.max(b[2], f.box[2]), Math.max(b[3], f.box[3])], [9e9, 9e9, -9e9, -9e9]);
function fit(box, pad = 1.08) {
  const wide = Math.max(box[2] - box[0], 1200), tall = Math.max(box[3] - box[1], 1200), room = canvas.clientHeight > 460 ? 74 : 56;
  const k = Math.min(canvas.clientWidth / wide, (canvas.clientHeight - room) / tall) / pad;
  // Leave room for the search box.
  view = {x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2 + room / 2 / k * .7, k};
  redraw();
}
function zoom(factor, x = canvas.clientWidth / 2, y = canvas.clientHeight / 2) {
  const k = Math.max(whole * .7, Math.min(1.6, view.k * factor)), dx = x - canvas.clientWidth / 2, dy = canvas.clientHeight / 2 - y;
  view.x += dx / view.k - dx / k; view.y += dy / view.k - dy / k; view.k = k;
  redraw();
}
function under(cx, cy, reach) {
  const x = (cx - canvas.clientWidth / 2) / view.k + view.x, y = (canvas.clientHeight / 2 - cy) / view.k + view.y;
  if (state.show !== "speed" || view.k > .11) {
    let best = null, near = Infinity;
    for (const s of stops) {
      if (!included(s)) continue;
      const d = Math.hypot(s.at[0] - x, s.at[1] - y) * view.k - radius(s);
      if (d < Math.min(near, reach * .6)) { near = d; best = s; }
    }
    if (best) return best;
  }
  if (state.show !== "speed") return null;
  return nearestBlock(blocks.filter(included), x, y, (reach + width() / 2) / view.k, width() * .62 / view.k);
}

// ---------- Hour chart, legend ----------
function legend() {
  const s = SHOWS[state.show];
  const title = {speed: "All buses on each block, in mph, stops included", ontime: "Percent of buses on time at each stop", bunching: "Percent of buses bunched at each stop"}[state.show];
  $("legend").replaceChildren(title, el("div", {}, s.legend.map((t, i) => el("span", {}, el("i", {style: {"--c": INK[i]}}), t))));
}
const barHeight = (show, value) => value == null ? "2px" : Math.min(100, 100 * value / SHOWS[show].top) + "%";
function strip() {
  const s = subject(), values = series(state.show, s.list, subjectDays(s), s.needed);
  const now = measure(state.show, s.list, subjectDays(s), state.hour, s.needed);
  $("when").replaceChildren(el("b", {}, `${s.name}, ${DAY_NAMES[state.days].toLowerCase()}${state.hour == null ? "" : ", " + span(state.hour)}: `), sentence(state.show, now.value));
  $("all").setAttribute("aria-pressed", state.hour == null);
  const box = $("strip");
  box.className = state.hour == null ? "" : "one";
  if (!box.children.length) box.append(...HOURS.map(h => el("button", {onclick: () => { stop(); go({hour: state.hour === h ? null : h}); }}, el("span", {}, el("i")), el("small"))));
  HOURS.forEach((h, i) => {
    const b = box.children[i], v = values[i].value;
    b.setAttribute("aria-pressed", h === state.hour);
    b.setAttribute("aria-label", `${span(h)}: ${figure(state.show, v)}`);
    b.dataset.tip = `${span(h)}\n${v == null ? "Too few buses" : sentence(state.show, v)}`;
    b.querySelector("i").style.setProperty("--c", shade(state.show, v));
    b.querySelector("i").style.setProperty("--h", barHeight(state.show, v));
    b.querySelector("small").textContent = h === state.hour || h % 3 === 0 ? clock(h) : "\u00a0";
  });
}
const sentence = (show, v) => v == null ? "not enough buses to say" : figure(show, v) + {speed: "", ontime: " on time", bunching: " bunched"}[show];
function chart(show, list, dayList, needed) {
  if (series(show, list, dayList, needed).every(m => m.value == null)) return el("p", {class: "muted"}, "Too few buses to show each hour.");
  return el("div", {class: "chart"}, el("div", {class: "bars"}, series(show, list, dayList, needed).map(({value: v}, i) =>
    el("span", {"data-tip": `${span(FIRST + i)}\n${v == null ? "Too few buses" : sentence(show, v)}`}, el("i", {style: {"--c": shade(show, v), "--h": barHeight(show, v)}})))),
    el("div", {class: "axis"}, HOURS.map(h => el("span", {}, h % 6 === 0 ? clock(h) : ""))));
}
function big(show, v, text) {
  const s = SHOWS[show];
  return el("div", {class: "big"}, el("i", {style: {"--c": shade(show, v)}}), unit(v == null ? "–" : v.toFixed(s.digits), v == null ? null : s.unit), el("span", {}, text));
}
function stack(m) {
  const on = m.value, parts = [["#d9a514", m.early, "early"], ["#2f8aa3", on, "on time"], ["#9b2a0a", m.late, "late"]];
  const text = parts.map(([, v, name]) => `${Math.round(v)}% ${name}`).join("\n");
  return {bar: el("div", {class: "stack", "data-tip": text, role: "img", "aria-label": text.replaceAll("\n", ", ")}, parts.filter(p => p[1] >= .5).map(([c, v]) => el("i", {style: {"--c": c, "--w": v + "%"}}))),
    key: el("div", {class: "parts"}, parts.map(([c, v, name]) => el("span", {}, el("i", {style: {"--c": c}}), `${Math.round(v)}% ${name}`)))};
}

// ---------- Reports ----------
const back = () => el("button", {class: "back", onclick: () => go({route: null, stop: null, street: null}, true)}, "All of Cambridge");
function panel() {
  const street = chosenBlocks(), stop = state.stop && stops.find(s => s.id === state.stop), box = $("panel");
  const parts = state.stop && !stop
    ? [back(), el("h2", {}, "Stop " + state.stop), el("p", {}, "This study has no report for this stop. Choose another stop on the map or search by name.")]
    : stop ? stopReport(stop) : street ? streetReport(street) : state.route ? routeReport(route(state.route)) : cityReport();
  const same = box.dataset.for === [state.route, state.stop, state.street, state.show].join();
  box.dataset.for = [state.route, state.stop, state.street, state.show].join();
  box.replaceChildren(...parts.filter(Boolean));
  if (!same && getComputedStyle(box).overflowY === "auto") box.scrollTop = 0;
}
const ends = (a, b) => a && b ? (a === b ? `At ${a}` : `From ${a} to ${b}`) : a || b ? `At ${a || b}` : "";

function cityReport() {
  if (state.show === "speed") {
    return [el("h2", {}, "Where buses lose the most time"),
      el("p", {}, `On a typical weekday, buses in Cambridge spend about ${Math.round(summary.bus_hours_lost_per_weekday)} more hours on the road than they would at each block’s own quicker hours.`),
      el("ol", {class: "list"}, summary.slow_stretches.slice(0, 8).map(s => el("li", {}, el("button", {onclick: () => go({street: "s" + s.blocks[0], stop: null}, true)},
        el("strong", {}, `${s.street}, ${s.heading}`), el("span", {class: "value"}, el("i", {style: {"--c": shade("speed", s.slowest_mph)}}), figure("speed", s.slowest_mph)),
        el("small", {}, `${s.from || "end"} to ${s.to || "end"} · slowest at ${clock(s.slowest_hour)}`)))))];
  }
  const need = state.hour == null ? 1000 : ENOUGH;
  const list = stops.map(s => ({s, m: measure(state.show, s.rows, [state.days], state.hour)})).filter(({m}) => m.value != null && m.n >= (state.days ? need / 5 : need));
  list.sort((a, b) => state.show === "ontime" ? a.m.value - b.m.value : b.m.value - a.m.value);
  const when = `${DAY_NAMES[state.days]}, ${whenText()}`;
  return [el("h2", {}, state.show === "ontime" ? "Least punctual stops" : "Where buses bunch most"), el("p", {class: "muted"}, when),
    state.show === "bunching" && el("p", {}, "Two buses arrive close together after a long wait. Only stops with frequent service have a dot."),
    list.length ? el("ol", {class: "list"}, list.slice(0, 9).map(({s, m}) => el("li", {}, el("button", {onclick: () => go({stop: s.id, street: null}, true)},
      el("strong", {}, s.name), el("span", {class: "value"}, el("i", {style: {"--c": shade(state.show, m.value)}}), figure(state.show, m.value)),
      el("small", {}, "Route" + (s.serves.length > 1 ? "s " : " ") + s.serves.join(", ")))))) : el("p", {}, "Too few buses to rank stops at this time.")];
}

function streetReport(list) {
  const stretch = state.street[0] === "s" && spot(state.street.slice(1)), needed = dayCounts[state.days];
  const m = measure("speed", list, [state.days], state.hour, needed), feet = list.reduce((n, b) => n + b.feet, 0);
  const minutes = mph => feet / 5280 / mph * 60;
  return [back(), el("h2", {}, list[0].street + (stretch ? ", " + stretch.heading : "")), el("p", {class: "muted"}, [ends(list[0].ends[0], list.at(-1).ends[1]), `${count(Math.round(feet / 10) * 10)} feet`].filter(Boolean).join(" · ")),
    badges([...new Set(list.flatMap(b => b.routes))].sort((a, b) => a - b)),
    big("speed", m.value, `average, ${DAY_NAMES[state.days].toLowerCase()}, ${whenText()}`),
    stretch && el("p", {}, `At ${clock(stretch.slowest_hour)} on weekdays this stretch takes about ${minutes(stretch.slowest_mph).toFixed(1)} minutes. At its quicker hours it takes ${minutes(stretch.quick_mph).toFixed(1)}. Over a weekday that adds up to ${stretch.bus_hours_lost} bus hours.`),
    ...DAY_NAMES.flatMap((name, k) => [el("h3", {}, name), chart("speed", list, [k], dayCounts[k])])];
}

function stopReport(s) {
  const rows = stopRows(s), show = state.show === "speed" ? "ontime" : state.show;
  const m = measure(show, rows, [state.days], state.hour);
  const toward = r => route(r.route)?.toward[r.dir];
  return [back(), el("h2", {}, s.name), el("p", {class: "muted"}, `Stop ${s.id} · ${DAY_NAMES[state.days]}, ${whenText()}`),
    big(show, m.value, show === "ontime" ? `of buses on time` : `of buses bunched`),
    chart(show, rows, [state.days]),
    ...rows.map(r => {
      const on = measure("ontime", [r], [state.days], state.hour), gaps = measure("bunching", [r], [state.days], state.hour);
      const bar = on.value != null && stack(on);
      return el("div", {class: "row"}, el("header", {}, badge(r.route), el("span", {}, "To " + toward(r))),
        r.via && el("small", {}, `Starts here. Measured at the next stop, ${r.via}.`),
        ...(bar ? [bar.bar, bar.key] : [el("small", {}, "Too few buses at this time.")]),
        on.value != null && on.n < ENOUGH && el("small", {}, `Only ${on.n} buses, so treat this as a rough guide.`),
        gaps.value != null && gaps.n >= ENOUGH && el("div", {class: "parts"}, el("span", {}, el("i", {style: {"--c": shade("bunching", gaps.value)}}), `${gaps.value.toFixed(0)}% bunched`), el("span", {}, `${gaps.gapped.toFixed(0)}% long gaps`),
          state.days === 0 && state.hour == null && r.wait && el("span", {}, `Average wait ${r.wait[0].toFixed(1)} min, planned ${r.wait[1].toFixed(1)}`)));
    }),
    el("p", {}, el("a", {href: "https://www.mbta.com/stops/" + encodeURIComponent(s.id)}, "Next buses at mbta.com"))];
}

function routeReport(r) {
  const speed = measure("speed", [r], days(), state.hour), on = measure("ontime", [r], days(), state.hour), gaps = measure("bunching", [r], days(), state.hour);
  const frequent = r.frequent, extra = frequent && waits([r], days(), state.hour), [due, seen] = r.trips[state.days], bar = on.value != null && stack(on);
  const box = (value, label) => el("div", {}, el("b", {}, value), label);
  return [back(), el("div", {class: "big"}, el("span", {class: "badge", style: {"font-size": "40px", padding: "2px 12px"}}, r.id), el("h2", {}, r.name)),
    el("p", {class: "muted"}, `${DAY_NAMES[state.days]}, ${whenText()}, in Cambridge`),
    speed.value == null && on.value == null ? el("p", {}, "This route has too little service at this time.") : el("div", {class: "trio"}, box(figure("speed", speed.value), "average speed"), box(figure("ontime", on.value), "on time"), frequent ? box(figure("bunching", gaps.value), "bunched") : box("–", "bunched (infrequent)")),
    ...(bar ? [el("h3", {}, "On time at Cambridge stops"), bar.bar, bar.key] : []),
    extra && el("p", {}, `Riders who just turn up wait ${extra.wait.toFixed(1)} minutes on average. The timetable plans for ${extra.planned.toFixed(1)}.`),
    el("h3", {}, `${SHOWS[state.show].name} through the day`), state.show === "bunching" && !frequent ? el("p", {}, "Buses are too far apart here to measure bunching.") : chart(state.show, [r], days()),
    due > 0 && el("p", {}, `We saw ${count(seen)} of ${count(due)} scheduled trips over five weeks. A missing trip may still have run.`),
    el("p", {}, el("a", {href: "https://www.mbta.com/schedules/" + encodeURIComponent(r.id)}, `Route ${r.id} timetable at mbta.com`))];
}

// ---------- Scorecard and week ----------
const COLUMNS = [["route", "Route"], [null, "Endpoints"], ["mph", "Speed", "slowest first"], [null, "Speed through the day"], ["on_time", "On time", "least punctual first"], ["bunched", "Bunched", "most first"], ["extra", "Extra wait", "longest first"], ["seen", "Trips seen", "fewest first"]];
function focusSelection(event) {
  // Pointer selections show the map. Keyboard users land on the text report.
  if (event.detail) {
    canvas.focus({preventScroll: true});
    $("work").scrollIntoView({block: "start"});
    return;
  }
  const panel = $("panel");
  panel.focus({preventScroll: true});
  panel.scrollIntoView({block: "start"});
}
function scorecard() {
  const weekday = DAYS[0];
  const rows = routes.map(r => {
    const on = measure("ontime", [r], weekday), extra = r.frequent && waits([r], weekday);
    return {r, on, route: Number(r.id), mph: measure("speed", [r], weekday).value, on_time: on.value,
      bunched: r.frequent ? measure("bunching", [r], weekday).value : null, extra: extra ? extra.extra : null, wait: extra, seen: r.trips[0][0] ? 100 * r.trips[0][1] / r.trips[0][0] : null};
  });
  const [key, way] = sort;
  rows.sort((a, b) => (a[key] == null) - (b[key] == null) || way * (a[key] - b[key]) || a.route - b.route);
  $("routes").tHead.replaceChildren(el("tr", {}, COLUMNS.map(([k, name]) => el("th", {scope: "col", "aria-sort": k === key ? (way > 0 ? "ascending" : "descending") : null},
    k ? el("button", {onclick: () => { sort = [k, k === key ? -way : ["bunched", "extra"].includes(k) ? -1 : 1]; scorecard(); $("routes").tHead.querySelector("[aria-sort] button").focus(); }}, name) : name))));
  $("routes").tBodies[0].replaceChildren(...rows.map(({r, on, mph, bunched, extra, wait, seen}) => {
    const open = event => {
      go({route: r.id, stop: null, street: null}, true);
      focusSelection(event);
    };
    return el("tr", {onclick: open},
      el("th", {scope: "row"}, el("button", {class: "badge", "aria-label": `Route ${r.id}, ${r.name}`}, r.id)),
      el("td", {}, r.name),
      el("td", {}, el("div", {class: "pair"}, el("b", {}, mph.toFixed(1), el("small", {}, " mph")))),
      el("td", {}, el("div", {class: "ribbon"}, series("speed", [r], weekday).map((m, i) => el("i", {style: {"--c": shade("speed", m.value)}, "data-tip": `Route ${r.id}, ${span(FIRST + i)}\n${sentence("speed", m.value)}`})))),
      el("td", {}, on.value == null ? "–" : el("div", {class: "pair"}, el("b", {}, on.value.toFixed(0) + "%"), stack(on).bar)),
      el("td", {}, bunched == null ? el("span", {class: "muted", "data-tip": "Buses are too far apart in Cambridge to measure bunching"}, "–") : el("div", {class: "pair"}, el("b", {}, bunched.toFixed(0) + "%"), el("i", {class: "dot", style: {"--c": shade("bunching", bunched)}}))),
      el("td", {}, extra == null ? el("span", {class: "muted"}, "–") : el("span", {"data-tip": `${wait.wait.toFixed(1)} minutes on average\n${wait.planned.toFixed(1)} planned`}, `+${extra.toFixed(1)} min`)),
      el("td", {}, seen == null ? "–" : Math.floor(seen) + "%"));
  }));
}
function weeks() {
  const titles = {speed: v => `Slowest on ${v}`, ontime: v => `Least punctual on ${v}`, bunching: v => `Most bunching on ${v}`};
  $("weeks").replaceChildren(...Object.keys(SHOWS).map(show => {
    const grid = WEEK.map((_, d) => HOURS.map(h => measure(show, routes, [d], h)));
    // Name an hour only when it has at least half the usual service.
    const usual = grid.flat().map(m => m.n).sort((a, b) => a - b)[73] / 2;
    let worst = null;
    grid.forEach((row, d) => row.forEach((m, i) => {
      if (m.value != null && m.n >= usual && (!worst || (SHOWS[show].worse ? m.value > worst.v : m.value < worst.v))) worst = {v: m.value, d, h: FIRST + i};
    }));
    return el("div", {}, el("h3", {}, SHOWS[show].name), el("p", {class: "muted"}, `${titles[show](LONG[worst.d])}, ${span(worst.h)}: ${figure(show, worst.v)}`),
      el("div", {class: "cells"}, grid.flatMap((row, d) => [el("b", {}, WEEK[d]), ...row.map((m, i) => el("i", {style: {"--c": shade(show, m.value)}, "data-tip": `${LONG[d]}, ${span(FIRST + i)}\n${sentence(show, m.value)}`}))]),
        el("b"), HOURS.map(h => el("b", {class: "hour"}, h % 6 === 0 ? clock(h) : ""))));
  }));
}
function figures() {
  const w = summary.weekday, peak = summary.periods["evening peak"];
  // Subtract the unrounded waits before formatting the difference.
  const extra = waits(routes, DAYS[0]).extra, late = waits(routes, DAYS[0], [16, 17, 18]).extra;
  $("figures").replaceChildren(...[["Weekday speed", w.mph.toFixed(1), "mph", `${peak.mph.toFixed(1)} from 4 to 7 pm`], ["On time", Math.round(w.on_time), "%", `${Math.round(peak.on_time)}% from 4 to 7 pm`],
    ["Bunched", Math.round(w.bunched), "%", `${Math.round(peak.bunched)}% from 4 to 7 pm`], ["Extra wait", "+" + extra.toFixed(1), "min", `+${late.toFixed(1)} from 4 to 7 pm`]]
    .map(([name, value, small, note]) => el("div", {class: "figure"}, el("span", {}, name), unit(value, small), el("span", {}, note))));
  const date = d => new Date(d + "T12:00").toLocaleDateString("en-US", {month: "long", day: "numeric"});
  $("lead").textContent = `Every MBTA bus route in the city, followed from ${date(summary.first)} to ${date(summary.last)}, 2026, and added up by street, stop and hour.`;
  $("scorenote").textContent = `Speeds through the day run from 5 am to 2 am. Yellow is early and red is late. Bunching and extra wait appear only for routes with frequent service in Cambridge. Trips seen covers the whole route.`;
  $("weeknote").textContent = "All routes in Cambridge. Rust is worse than the city’s average and blue is better.";
  $("dates").textContent = `${date(summary.first)} to ${date(summary.last)}, 2026: ${summary.days[0]} weekdays, ${summary.days[1]} Saturdays and ${summary.days[2]} Sundays, without Thanksgiving and the day after. ${count(summary.trips_observed)} of ${count(summary.trips_scheduled)} scheduled trips appear in the archive for at least half their route.`;
}

// ---------- Controls ----------
function stop() { clearInterval(playing); playing = 0; $("play").setAttribute("aria-pressed", false); $("play").setAttribute("aria-label", "Play the day"); }
function play() {
  if (playing) return stop();
  $("play").setAttribute("aria-pressed", true); $("play").setAttribute("aria-label", "Pause");
  const next = () => { if (state.hour === LAST) { stop(); go({hour: null}); } else go({hour: state.hour == null ? FIRST : state.hour + 1}); };
  next();
  playing = setInterval(next, 850);
}
function choose(thing) {
  if (!thing) { if (state.stop || state.street) go({stop: null, street: null}); return; }
  go(thing.rows ? {stop: thing.id, street: null} : {street: "b" + thing.index, stop: null});
}
function tipFor(thing) {
  const v = value(thing);
  if (thing.rows) return `${thing.name}\n${state.show === "speed" ? "Route" + (thing.serves.length > 1 ? "s " : " ") + thing.serves.join(", ") : v == null ? "Too few buses to say" : sentence(state.show, v)}`;
  return `${thing.street}\n${ends(...thing.ends)}\n${v == null ? "Too few buses to say" : sentence("speed", v)}`.replace("\n\n", "\n");
}
function tip(text, x, y) {
  const t = $("tip");
  t.hidden = !text;
  if (!text) return;
  t.textContent = text;
  t.style.left = Math.max(6, Math.min(x + 14, innerWidth - t.offsetWidth - 8)) + "px";
  t.style.top = (y + 18 + t.offsetHeight > innerHeight ? y - t.offsetHeight - 12 : y + 18) + "px";
}
function match() {
  const words = $("query").value, found = search(things, words), box = $("matches");
  box.replaceChildren(...found.map(t => el("button", {type: "button", onclick: event => {
    box.hidden = true; $("query").value = "";
    go(t.kind === "route" ? {route: t.id, stop: null, street: null} : t.kind === "stop" ? {stop: t.id, street: null, route: null} : {street: "b" + t.id, stop: null, route: null}, true);
    if (t.kind === "street") fit(union(blocks.filter(b => b.street === t.name)), 1.2);
    focusSelection(event);
  }}, t.kind === "route" && badge(t.id), el("span", {}, t.kind === "route" ? t.note : t.name, t.kind !== "route" && el("small", {}, t.note)))));
  if (words.trim() && !found.length) box.append(el("p", {class: "muted"}, "Nothing by that name"));
  box.hidden = !words.trim();
}
function wire() {
  $("shows").append(...Object.entries(SHOWS).map(([k, s]) => el("button", {value: k, onclick: () => go({show: k, ...(k === "speed" ? {} : {street: null})})}, s.name)));
  $("days").append(...DAY_NAMES.map((n, i) => el("button", {value: i, onclick: () => go({days: i})}, n)));
  $("route").append(...routes.map(r => el("option", {value: r.id}, `${r.id}: ${r.name}`)));
  $("route").onchange = e => go({route: e.target.value || null, stop: null, street: null}, true);
  $("play").onclick = play;
  $("all").onclick = () => { stop(); go({hour: null}); };
  const touches = new Map(); let moved = 0, gap = 0;
  const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, at(e)); if (touches.size === 1) moved = 0; gap = 0; tip(); };
  canvas.onpointermove = e => {
    const now = at(e), before = touches.get(e.pointerId);
    if (!before) {
      const f = under(...now, 10);
      if (f !== hover) { hover = f; redraw(); }
      canvas.style.cursor = f ? "pointer" : "grab";
      return tip(f && tipFor(f), e.clientX, e.clientY);
    }
    touches.set(e.pointerId, now);
    if (touches.size === 1) {
      const dx = now[0] - before[0], dy = now[1] - before[1];
      moved += Math.abs(dx) + Math.abs(dy); view.x -= dx / view.k; view.y += dy / view.k; redraw();
    } else {
      const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (gap) zoom(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      gap = d; moved = 99;
    }
  };
  canvas.onpointerup = e => { touches.delete(e.pointerId); if (moved < 6) choose(under(...at(e), e.pointerType === "touch" ? 22 : 10)); };
  canvas.onpointercancel = e => touches.delete(e.pointerId);
  canvas.onpointerleave = () => { hover = null; tip(); redraw(); };
  canvas.addEventListener("wheel", e => { e.preventDefault(); tip(); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 170), ...at(e)); }, {passive: false});
  canvas.onkeydown = e => {
    const step = {ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60]}[e.key];
    if (step) { view.x += step[0] / view.k; view.y += step[1] / view.k; redraw(); }
    else if (e.key === "+" || e.key === "=") zoom(1.5); else if (e.key === "-") zoom(1 / 1.5); else return;
    e.preventDefault();
  };
  $("plus").onclick = () => zoom(1.7); $("minus").onclick = () => zoom(1 / 1.7); $("home").onclick = () => fit(union(blocks), 1.12);
  document.addEventListener("pointerover", e => { if (e.target === canvas) return; const t = e.target.closest?.("[data-tip]"); tip(t?.dataset.tip, e.clientX, e.clientY); });
  document.addEventListener("scroll", () => tip(), {passive: true});
  const input = $("query"), box = $("matches"), form = $("search");
  input.oninput = input.onfocus = match;
  form.onsubmit = e => { e.preventDefault(); match(); box.querySelector("button")?.click(); };
  form.onkeydown = e => {
    if (e.key === "Escape") { box.hidden = true; return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const options = [...box.querySelectorAll("button")], i = options.indexOf(document.activeElement);
    if (!options.length) return;
    e.preventDefault();
    (e.key === "ArrowDown" ? options[i + 1] || input : i < 0 ? options.at(-1) : options[i - 1] || input).focus();
  };
  for (const name of ["pointerdown", "focusin"]) document.addEventListener(name, e => { if (!form.contains(e.target)) box.hidden = true; });
  new ResizeObserver(() => { const scale = view.k / whole, {x, y} = view; fit(union(blocks), 1.12); whole = view.k; view = {x, y, k: whole * scale}; redraw(); }).observe(canvas);
  addEventListener("hashchange", restore);
}
function restore() {
  const next = readHash(location.hash);
  if (!next) return;
  if (!route(next.route)) next.route = null;
  // The live departures board also links to numeric IDs outside this study.
  if (!/^\d{1,12}$/.test(next.stop || "") && !stops.some(s => s.id === next.stop)) next.stop = null;
  Object.assign(state, next);
  if (!chosenBlocks()) state.street = null;
  render(true);
}

// ---------- Start ----------
function backdrop(raw) {
  const path = (lines, close) => { const p = new Path2D(); for (const l of lines) { p.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) p.lineTo(l[i], l[i + 1]); if (close) p.closePath(); } return p; };
  const bus = new Set(blocks.map(b => b.street)), labels = [];
  for (const [name, paths] of raw.streets) {
    if (!name) continue;
    for (const p of paths) {
      // Label the straightest long piece of each street segment.
      let best = null;
      for (let i = 2; i < p.length; i += 2) { const size = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (!best || size > best.size) best = {size, i}; }
      const {i, size} = best;
      let turn = Math.atan2(p[i - 1] - p[i + 1], p[i] - p[i - 2]);
      if (turn > Math.PI / 2) turn -= Math.PI; else if (turn < -Math.PI / 2) turn += Math.PI;
      labels.push({name, size: size * (bus.has(name) ? 1.6 : 1), x: (p[i] + p[i - 2]) / 2, y: (p[i + 1] + p[i - 1]) / 2, turn, bus: bus.has(name)});
    }
  }
  labels.sort((a, b) => b.size - a.size);
  return {outline: path(raw.outline, true), water: raw.water.map(w => path(w, true)), roads: path(raw.streets.flatMap(s => s[1])), labels};
}
(async () => {
  try {
    const [n, r, s, total, raw] = await Promise.all(["network.json", "routes.json", "stops.json", "summary.json", "base.json"].map(async name => {
      const got = await fetch(name, {cache: "no-cache"});
      if (!got.ok) throw Error(name);
      return got.json();
    }));
    if (n.blocks.length !== total.blocks || s.stops.length !== total.stops || r.routes.length !== total.routes) throw Error("These files are from different builds");
    blocks = n.blocks.map(shape); routes = r.routes; stops = s.stops; summary = total; dayCounts = n.days;
    for (const x of routes) x.frequent = measure("bunching", [x], DAYS[0]).n >= FREQUENT;
    for (const x of stops) {
      x.serves = [...new Set(x.rows.map(row => row.route))];
      x.buses = measure("ontime", x.rows, [0]).n / dayCounts[0];
    }
    base = backdrop(raw);
    const longest = new Map();
    for (const b of blocks) if (b.street) longest.set(b.street, [...(longest.get(b.street) || []), b]);
    things = [...routes.map(x => ({kind: "route", id: x.id, name: x.id, note: x.name})),
      ...[...longest].sort((a, b) => b[1].length - a[1].length).map(([name, list]) => ({kind: "street", id: String(list[list.length >> 1].index), name, note: "Street"})),
      ...stops.map(x => ({kind: "stop", id: x.id, name: x.name, note: "Stop · Route" + (x.serves.length > 1 ? "s " : " ") + x.serves.join(", ")}))];
    figures(); scorecard(); weeks(); wire();
    fit(union(blocks), 1.12); whole = view.k;
    const start = readHash(location.hash);
    if (start) restore(); else { render(true); document.querySelector(location.hash)?.scrollIntoView(); }
    document.fonts?.ready.then(redraw);
  } catch (error) {
    console.error(error);
    $("panel").replaceChildren(el("p", {}, "The bus data could not load."), el("button", {onclick: () => location.reload()}, "Try again"));
  }
})();
