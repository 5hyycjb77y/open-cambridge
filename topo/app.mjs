import {STATUS, box, cityPicture, describe, link, parse, pick, read, scanBox} from "./history.mjs";
import {openCog} from "./cog.mjs";

const $ = id => document.getElementById(id);
const canvas = $("map"), ctx = canvas.getContext("2d");
const desktop = matchMedia("(min-width:761px)");
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const element = (tag, text, props = {}) => Object.assign(document.createElement(tag), {textContent: text}, props);
const MAX = .4;

let data, city, extent, buildings, dates, date, selected = null, spot = null;
let hiddenStatus = new Set(), images = new Map(), paths = {}, camera, min, w, h, mx, my, ratio, frame, settle;
let live = {}, asked = 0, asking;

const toX = x => mx + (x - camera.x) * camera.scale;
const toY = y => my - (y - camera.y) * camera.scale;
const world = (x, y) => [camera.x + (x - mx) / camera.scale, camera.y - (y - my) / camera.scale];

function shape(rings) {
  const p = new Path2D();
  for (const r of rings) {
    p.moveTo(r[0], r[1]);
    for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]);
    p.closePath();
  }
  return p;
}
function lines(rows) {
  const p = new Path2D();
  for (const r of rows) {
    p.moveTo(r[0], r[1]);
    for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]);
  }
  return p;
}

function scan(key) {
  if (!images.has(key)) {
    const entry = {ready: false, ...date.place};
    if (date.grid) entry.map = openCog(date.file, draw);
    else entry.image = Object.assign(new Image(), {src: date.file});
    (entry.map?.opened || entry.image.decode()).then(() => { entry.ready = true; draw(); }, () => {
      if (images.get(key) !== entry) return;
      $("status").textContent = "This map did not load. Check your connection and pick the date again.";
      $("status").hidden = false;
      images.delete(key);
    });
    images.set(key, entry);
  }
  return images.get(key);
}
// The City draws its atlas on request, one view at a time.
async function atlas() {
  const url = date.service, n = ++asked;
  if (!url || !w || !$("scan").checked) return;
  // Ask for a little more than the screen, so short moves stay covered.
  const [left, top] = world(-w * .15, -h * .15), [right, bottom] = world(w * 1.15, h * 1.15), place = {left, top, right, bottom};
  const image = await picture(cityPicture(url, place, w * 1.3 * ratio, h * 1.3 * ratio));
  if (n !== asked) return;
  if (image) live = {key: date.key, image, ready: true, ...place};
  else live = {key: date.key, failed: true};
  draw();
}
async function picture(src) {
  const image = Object.assign(new Image(), {referrerPolicy: "no-referrer", src});
  try { await image.decode(); return image; } catch { return null; }
}
// Decoded maps are large. Keep the current one and the one before it.
function release() {
  const current = images.get(date.key);
  if (current) { images.delete(date.key); images.set(date.key, current); }   // newest last
  for (const key of [...images.keys()].filter(k => k !== date.key).slice(0, -1)) {
    images.get(key).map?.close();
    images.delete(key);
  }
}

const draw = () => { frame ||= requestAnimationFrame(() => { frame = 0; paint(); }); };

function paint() {
  if (!data || !w) return;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const s = camera.scale, on = $("scan").checked, entry = on && (date.service ? (live.key === date.key ? live : {}) : scan(date.key));
  if (entry) {
    $("status").hidden = entry.ready;
    if (!entry.ready) $("status").textContent = entry.failed ? "The City’s map did not load. Move the map to try again." : `Loading the ${date.label} map…`;
  } else $("status").hidden = true;
  if (entry?.ready) {
    const g = entry;
    ctx.fillStyle = "#fffbef"; ctx.fillRect(0, 0, w, h);
    ctx.save();
    if (date.service) {   // the City fills the area around the atlas with gray
      ctx.setTransform(ratio * s, 0, 0, -ratio * s, ratio * (mx - camera.x * s), ratio * (my + camera.y * s));
      ctx.clip(paths.city, "evenodd");
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    ctx.globalCompositeOperation = "multiply";
    const at = [toX(g.left), toY(g.top), (g.right - g.left) * s, (g.top - g.bottom) * s];
    if (entry.map) {
      entry.map.draw(ctx, ...at.map(v => v * ratio));
      if (entry.map.failed) {
        $("status").textContent = "Part of this map did not load. Move the map to try again.";
        $("status").hidden = false;
      }
    } else ctx.drawImage(entry.image, ...at);
    ctx.restore();
  }
  ctx.setTransform(ratio * s, 0, 0, -ratio * s, ratio * (mx - camera.x * s), ratio * (my + camera.y * s));
  const line = (path, color, width) => { ctx.strokeStyle = color; ctx.lineWidth = width / s; ctx.stroke(path); };
  if (!entry?.ready) {
    ctx.fillStyle = "#fffbef"; ctx.fill(paths.city, "evenodd");
    ctx.save(); ctx.clip(paths.city, "evenodd");
    ctx.fillStyle = "#bfe0ea"; ctx.fill(paths.water);
    line(paths.streets, "#c9bfa4", clamp(s * 45, .5, 7));
    ctx.restore();
  }
  if ($("now").checked) {
    ctx.fillStyle = on ? "#10275030" : "#10275024"; ctx.fill(paths.now, "evenodd");
    line(paths.now, "#102750b0", s > .06 ? 1 : .4);
  }
  line(paths.city, "#102750", 1.6);
  if (date.key === "1886") {
    ctx.fillStyle = "#1c6fd04d"; ctx.fill(paths.filled, "evenodd");
    line(paths.filled, "#0b4aa0", 1.6);
  }
  for (const key of Object.keys(STATUS)) {
    const p = paths.buildings?.[key];
    if (!p || hiddenStatus.has(key)) continue;
    // Lighten first so black ink takes on the legend color and hatching stays visible.
    ctx.fillStyle = STATUS[key].color;
    if (on) { ctx.globalCompositeOperation = "lighten"; ctx.fill(p, "evenodd"); ctx.globalCompositeOperation = "source-over"; }
    ctx.fillStyle += on ? "40" : "b0"; ctx.fill(p, "evenodd");
    line(p, STATUS[key].color, s > .05 ? 2 : 1);
  }
  if (selected) { const p = shape(selected.rings); line(p, "#fffbef", 7); line(p, "#102750", 3.5); }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (spot && !selected) {
    ctx.beginPath(); ctx.arc(toX(spot[0]), toY(spot[1]), 26, 0, 7);
    ctx.strokeStyle = "#fffbef"; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = "#102750"; ctx.lineWidth = 3; ctx.stroke();
  }
}

function move(x, y, scale) {
  camera = {x: clamp(x, extent[0], extent[2]), y: clamp(y, extent[1], extent[3]), scale: clamp(scale, min, MAX)};
  draw();
  clearTimeout(settle);
  settle = setTimeout(remember, 250);
}
function zoom(factor, x = mx, y = my) {
  const [a, b] = world(x, y), scale = clamp(camera.scale * factor, min, MAX);
  move(a - (x - mx) / scale, b + (y - my) / scale, scale);
}
const fit = () => move((extent[0] + extent[2]) / 2, (extent[1] + extent[3]) / 2, min);
// The whole city, and the whole sheet for a map with its own grid.
function reach() {
  const whole = !camera || camera.scale <= min * 1.001, p = date.grid && date.place;
  extent = p ? [Math.min(city[0], p.left), Math.min(city[1], p.bottom), Math.max(city[2], p.right), Math.max(city[3], p.top)] : city;
  min = Math.min(((w - mx) * 2 - 24) / (extent[2] - extent[0]), (h - 40) / (extent[3] - extent[1]));
  if (whole) fit(); else move(camera.x, camera.y, camera.scale);
}
function remember() {
  history.replaceState(null, "", link({date: date.key, building: selected?.id,
    at: camera.scale > min * 1.02 ? [camera.x, camera.y, camera.scale] : null}));
  clearTimeout(asking);
  asking = setTimeout(atlas, 150);
}

function resize() {
  w = canvas.clientWidth; h = canvas.clientHeight;
  if (!w || !h || !city) return;
  ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
  const left = desktop.matches ? $("panel").getBoundingClientRect().right - canvas.getBoundingClientRect().left + 12 : 0;
  mx = left + (w - left) / 2; my = h / 2;
  reach();
}

function legend() {
  const count = {same: 0, changed: 0, none: 0};
  for (const b of buildings) count[b.today]++;
  $("legend").replaceChildren(...(buildings.length ? Object.entries(STATUS).map(([key, {label, color}]) => {
    const button = element("button", "");
    const mark = element("i", "");
    mark.style.background = color;
    button.append(mark, element("span", label), element("b", count[key].toLocaleString("en-US")));
    button.setAttribute("aria-pressed", !hiddenStatus.has(key));
    button.onclick = () => {
      if (!hiddenStatus.delete(key)) hiddenStatus.add(key);
      if (selected && hiddenStatus.has(selected.today)) clear();
      legend(); draw();
    };
    return button;
  }) : date.key === "1886" ? [element("p", "Water then, land now", {className: "fill"})] : []));
}

function show(key, keep = false) {
  if (key !== date.key) live = {};
  date = data.dates.find(d => d.key === key);
  buildings = data.buildings[key] || [];
  paths.buildings = {};
  for (const status of Object.keys(STATUS)) paths.buildings[status] = shape(buildings.filter(b => b.today === status).flatMap(b => b.rings));
  for (const button of $("dates").children) button.setAttribute("aria-pressed", button.dataset.key === key);
  $("survey").textContent = date.title;
  $("printed").textContent = date.printed;
  if (date.source) $("printed").append(" ", Object.assign(element("a", date.source.name), {href: date.source.url}));
  $("note").textContent = date.note;
  if (date.note_link) {
    const {text, url} = date.note_link, [before, after] = date.note.split(text);
    $("note").replaceChildren(before, Object.assign(element("a", text), {href: url}), after);
  }
  if (!keep && selected) {
    // Follow a direct outline match to the new date.
    const id = selected.id.startsWith(key) ? selected.id : selected.same.find(s => s.startsWith(key));
    const next = buildings.find(b => b.id === id);
    if (next) select(next, false); else { spot = middle(selected); selected = null; mark(true); }
  } else if (!keep && spot) mark();
  legend(); release(); reach(); draw(); remember();
}

const middle = b => [(b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2];

function open(title, nodes) {
  $("title").textContent = title;
  $("facts").replaceChildren(...nodes);
  $("compare").hidden = false;
  $("detail").hidden = false;
}
// The circle on a spot. "lost" means that a building picked on another date has no match here.
function mark(lost = false) {
  const why = !buildings.length ? "No buildings are traced from this map. " : lost ? "We found no matching outline on this map. " : "";
  open(date.label, [element("p", `${why}The circle marks the spot.`)]);
}
// A building outline comes first. Anywhere else, the spot itself is picked.
function choose(b, at) {
  if (b) return select(b, false);
  clear();
  spot = at; mark();
  $("detail").scrollIntoView({block: "nearest"});
}
function select(b, center = true) {
  selected = b; spot = middle(b);
  const now = data.today[b.row], facts = describe(b, now).map(t => element("p", t));
  if (now?.[2]) {
    const p = element("p", "");
    p.append(element("a", "Open the matching City footprint", {href: "../baseline.html#" + now[2]}));
    facts.push(p);
  }
  facts.push(element("p", `Record ${b.id}`, {className: "small"}));
  open(`Building on the ${date.label} map`, facts);
  if (center) {
    const size = Math.max(b.box[2] - b.box[0], b.box[3] - b.box[1], 900);
    move(...spot, Math.max(camera.scale, Math.min(.1, Math.min(w - (desktop.matches ? 400 : 0), h) / size / 3)));
  }
  $("detail").scrollIntoView({block: "nearest"});
  draw(); remember();
}
function clear() {
  selected = spot = null;
  $("detail").hidden = true;
  draw(); remember();
}

// Full-screen view of one spot on every date. Each scan is cropped once, so zooming needs no further decoding.
const WIDEST = 8;
let every = null;

function compare() {
  const [x, y] = spot, b = selected;
  const half = b ? Math.max(1100, (b.box[2] - b.box[0]) * .75, (b.box[3] - b.box[1]) * .75) : 5000;
  const view = every = {x, y, half, zoom: 1, building: b, outline: b && shape(b.rings), tiles: []};
  $("everyTitle").textContent = b ? `The building from the ${date.label} map, on every date` : "This spot on every map";
  $("everyNote").textContent = b
    ? "The red outline is the same on every picture. It shows where the building was drawn, not whether it was there."
    : "Every picture shows the same place at the same scale.";
  $("grid").replaceChildren(...data.dates.map(d => {
    const button = element("button", ""), canvas = element("canvas", ""), label = element("span", "");
    label.append(element("b", d.label), element("small", d.title));
    button.append(canvas, label);
    if (d.key === date.key) button.setAttribute("aria-current", "true");
    button.setAttribute("aria-label", `${d.label}. ${d.title}. Open this map`);
    button.onclick = () => { $("every").close(); show(d.key); };
    const tile = {date: d, canvas, crop: null, failed: false};
    view.tiles.push(tile);
    return button;
  }));
  $("every").showModal();
  paintEvery();
  loadEvery(view);
}

async function loadEvery(view) {
  const reach = view.half * WIDEST;
  askEvery(view, 0);
  // One at a time: a decoded scan takes 50 to 90 MB.
  for (const tile of view.tiles) {
    if (every !== view) return;
    if (tile.date.service) continue;
    if (tile.date.grid) {
      const map = tile.map = openCog(tile.date.file, paintEvery);
      map.opened.catch(() => { tile.failed = true; paintEvery(); });
      continue;
    }
    const g = tile.date.place, image = images.get(tile.date.key)?.image || Object.assign(new Image(), {src: tile.date.file});
    try { await image.decode(); } catch { tile.failed = true; paintEvery(); continue; }
    if (every !== view) return;
    const per = (g.right - g.left) / image.width;
    const left = Math.max(0, Math.floor((view.x - reach - g.left) / per)), top = Math.max(0, Math.floor((g.top - view.y - reach) / per));
    const right = Math.min(image.width, Math.ceil((view.x + reach - g.left) / per)), bottom = Math.min(image.height, Math.ceil((g.top - view.y + reach) / per));
    const crop = element("canvas", "", {width: Math.max(1, right - left), height: Math.max(1, bottom - top)});
    crop.getContext("2d").drawImage(image, -left, -top);
    Object.assign(tile, {crop, west: g.left + left * per, north: g.top - top * per, per});
    paintEvery();
  }
}

// The City's atlas has to be asked for again at each zoom.
function askEvery(view, wait) {
  clearTimeout(view.timer);
  view.timer = setTimeout(() => {
    for (const tile of view.tiles.filter(t => t.date.service)) loadLive(view, tile);
  }, wait);
}
async function loadLive(view, tile) {
  const cw = tile.canvas.clientWidth, ch = tile.canvas.clientHeight, zoom = view.zoom, half = view.half * zoom, dpr = Math.min(2, devicePixelRatio || 1);
  if (every !== view || !cw || !ch) return;
  const short = Math.min(cw, ch), x = half * cw / short, y = half * ch / short;
  const image = await picture(cityPicture(tile.date.service, {left: view.x - x, right: view.x + x, bottom: view.y - y, top: view.y + y}, cw * dpr, ch * dpr));
  if (every !== view || view.zoom !== zoom) return;
  if (image) Object.assign(tile, {crop: image, west: view.x - x, north: view.y + y, per: 2 * x / image.width, failed: false});
  else if (!tile.crop) tile.failed = true;
  paintEvery();
}

function paintEvery() {
  if (!every) return;
  const half = every.half * every.zoom, dpr = Math.min(2, devicePixelRatio || 1);
  $("closer").disabled = every.zoom <= .5;
  $("wider").disabled = every.zoom >= WIDEST / 2;
  for (const t of every.tiles) {
    const cw = t.canvas.clientWidth, ch = t.canvas.clientHeight;
    if (!cw || !ch) continue;
    t.canvas.width = Math.round(cw * dpr); t.canvas.height = Math.round(ch * dpr);
    const p = t.canvas.getContext("2d"), s = Math.min(cw, ch) * dpr / (2 * half);
    p.fillStyle = "#fffbef"; p.fillRect(0, 0, t.canvas.width, t.canvas.height);
    if (!t.crop && !t.map?.ready) {
      p.fillStyle = "#3f4f69"; p.font = `${15 * dpr}px Instrument, sans-serif`; p.textAlign = "center";
      p.fillText(t.failed ? "This map did not load" : "Loading…", t.canvas.width / 2, t.canvas.height / 2);
      continue;
    }
    p.setTransform(s, 0, 0, -s, t.canvas.width / 2 - every.x * s, t.canvas.height / 2 + every.y * s);
    p.save(); p.scale(1, -1);
    p.globalCompositeOperation = "multiply";
    p.imageSmoothingQuality = "high";
    if (t.map) {
      const g = t.date.place;
      t.map.draw(p, t.canvas.width / 2 + (g.left - every.x) * s, t.canvas.height / 2 - (g.top - every.y) * s, (g.right - g.left) * s, (g.top - g.bottom) * s);
    } else p.drawImage(t.crop, t.west, -t.north, t.crop.width * t.per, t.crop.height * t.per);
    p.restore();
    if (every.outline) {
      p.lineWidth = 5 * dpr / s; p.strokeStyle = "#fffbef"; p.stroke(every.outline);
      p.lineWidth = 2.5 * dpr / s; p.strokeStyle = "#c2003d"; p.stroke(every.outline);
    } else {
      p.beginPath(); p.arc(every.x, every.y, 20 * dpr / s, 0, 7);
      p.lineWidth = 5 * dpr / s; p.strokeStyle = "#fffbef"; p.stroke(); p.lineWidth = 2.5 * dpr / s; p.strokeStyle = "#c2003d"; p.stroke();
    }
  }
}

function find(text) {
  const q = text.trim().toLowerCase();
  if (!q) return;
  const place = data.byPlace.get(q);
  if (place) {
    const rows = place.filter(r => r[2] === date.key), hit = rows[0] || place[0];
    if (!rows.length) show(hit[2], true);
    selected = null; spot = [hit[4], hit[5]];
    const years = [...new Set(place.map(r => `${r[3]} (${r[2]})`))];
    open(hit[0], [element("p", `Printed as ${years.join(", ")}.`), element("p", "The circle marks the printed name. The place itself is close by.")]);
    move(...spot, Math.max(camera.scale, .12));
    return remember();
  }
  const street = data.byStreet.get(q);
  if (street) {
    selected = null; spot = null; $("detail").hidden = true;
    const b = box(street);
    return move((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.min((w - (desktop.matches ? 420 : 30)) / Math.max(b[2] - b[0], 2500), (h - 80) / Math.max(b[3] - b[1], 2500)));
  }
  open("No match", [element("p", "Pick a street or name from the suggestions as you type.")]);
  $("compare").hidden = true;
}

function pointers() {
  const down = new Map();
  let moved = 0, gap = 0;
  const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); down.set(e.pointerId, at(e)); if (down.size === 1) moved = 0; gap = 0; });
  canvas.addEventListener("pointermove", e => {
    const p = at(e), last = down.get(e.pointerId);
    if (!last) return;
    // The browser can miss a release outside the map, so a move with no button held also ends the drag.
    if (!e.buttons) return up(e);
    down.set(e.pointerId, p);
    if (down.size === 1) {
      moved += Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (moved > 5) move(camera.x - (p[0] - last[0]) / camera.scale, camera.y + (p[1] - last[1]) / camera.scale, camera.scale);
    } else if (down.size === 2) {
      moved = 99;
      const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (gap) zoom(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      gap = d;
    }
  });
  const up = e => {
    const p = down.get(e.pointerId);
    down.delete(e.pointerId); gap = 0;
    if (e.type !== "pointerup" || !p || moved > 5) return;
    const hit = pick(buildings.filter(b => !hiddenStatus.has(b.today)), ...world(...p), (e.pointerType === "touch" ? 16 : 5) / camera.scale);
    choose(hit, world(...p));
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("wheel", e => { e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? .01 : .0022)), ...at(e)); }, {passive: false});
  canvas.addEventListener("keydown", e => {
    const step = 90 / camera.scale, pan = {ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step]}[e.key];
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (pan) move(camera.x + pan[0], camera.y + pan[1], camera.scale);
    else if (e.key === "+" || e.key === "=") zoom(1.5);
    else if (e.key === "-") zoom(1 / 1.5);
    else if (e.key === "Home") fit();
    else if (e.key === "Escape") clear();
    else if (e.key === "Enter") { const hit = pick(buildings.filter(b => !hiddenStatus.has(b.today)), camera.x, camera.y, 200 / camera.scale); choose(hit, [camera.x, camera.y]); }
    else if (/^\d$/.test(e.key) && data.dates[(+e.key + 9) % 10]) show(data.dates[(+e.key + 9) % 10].key);
    else return;
    e.preventDefault();
  });
}

function follow() {
  const want = parse(location.hash, data.dates.map(d => d.key));
  if (want.building) want.date = data.dates.find(d => want.building.startsWith(d.key))?.key || want.date;
  selected = spot = null; $("detail").hidden = true;
  show(want.date || "1956", true);
  if (want.at) move(...want.at); else fit();
  const b = buildings.find(b => b.id === want.building);
  if (b) select(b, !want.at);
}

async function start() {
  const response = await fetch("map.json.gz");
  if (!response.ok) throw new Error("map data " + response.status);
  data = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).json();
  for (const d of data.dates) if (!d.service) {
    d.file ||= `scans/${d.key}.webp`;
    d.place = scanBox(d.grid || data.scan_grid);
  }
  for (const key of Object.keys(data.buildings)) data.buildings[key] = read(data.buildings[key]);
  city = box(data.outline);
  Object.assign(paths, {city: shape(data.outline), water: new Path2D(), streets: lines(data.streets.flatMap(s => s[1])),
    now: shape(data.footprints.flatMap(f => f[1].flat())), filled: shape(data.filled.flatMap(f => f[1]))});
  for (const rings of data.water) paths.water.addPath(shape(rings));
  data.byPlace = Map.groupBy ? Map.groupBy(data.places, r => r[0].toLowerCase()) : group(data.places, r => r[0].toLowerCase());
  data.byStreet = new Map();
  for (const [name, rows] of data.streets) if (name) data.byStreet.set(name.toLowerCase(), [...(data.byStreet.get(name.toLowerCase()) || []), ...rows]);
  const names = [...new Set(data.places.map(r => r[0]))].concat([...new Set(data.streets.map(s => s[0]))].filter(Boolean)).sort();
  $("names").append(...names.map(value => element("option", "", {value})));
  $("dates").append(...data.dates.map(d => {
    const button = element("button", d.label);
    button.dataset.key = d.key;
    button.onclick = () => show(d.key);
    return button;
  }));
  $("now").onchange = draw;
  $("scan").onchange = () => { draw(); remember(); };
  $("plus").onclick = () => zoom(1.6);
  $("minus").onclick = () => zoom(1 / 1.6);
  $("fit").onclick = fit;
  $("close").onclick = clear;
  $("compare").onclick = compare;
  $("everyDone").onclick = () => $("every").close();
  $("every").onclose = () => { every.tiles.forEach(t => t.map?.close()); every = null; $("grid").replaceChildren(); };
  $("closer").onclick = () => { every.zoom /= Math.SQRT2; paintEvery(); askEvery(every, 250); };
  $("wider").onclick = () => { every.zoom *= Math.SQRT2; paintEvery(); askEvery(every, 250); };
  $("every").onkeydown = e => {
    const button = {"+": $("closer"), "=": $("closer"), "-": $("wider")}[e.key];
    if (button && !e.metaKey && !e.ctrlKey) { e.preventDefault(); button.click(); }
  };
  new ResizeObserver(() => { paintEvery(); if (every) askEvery(every, 250); }).observe($("grid"));
  $("search").onsubmit = e => { e.preventDefault(); find($("query").value); };
  $("query").oninput = e => { const q = e.target.value.trim().toLowerCase(); if (e.inputType !== "insertText" && (data.byPlace.has(q) || data.byStreet.has(q))) find(q); };
  pointers();
  date = data.dates[0]; buildings = [];
  resize(); follow();
  addEventListener("hashchange", follow);
  new ResizeObserver(resize).observe($("stage"));
}
function group(rows, key) {
  const out = new Map();
  for (const r of rows) out.set(key(r), [...(out.get(key(r)) || []), r]);
  return out;
}

$("about").onclick = () => $("sources").showModal();
$("done").onclick = () => $("sources").close();
$("sources").onclick = e => { if (e.target === $("sources")) $("sources").close(); };
start().catch(error => {
  console.error(error);
  $("status").hidden = false;
  $("status").textContent = "The maps could not load. Try refreshing the page.";
});
