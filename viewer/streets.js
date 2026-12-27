import * as T from "three";
import { proposedMarkings } from "./rollplan.js";
import { readCity } from "./context.js";
import { drawGround } from "./ground.js";
import { clamp } from "./finishes.js";
import { dispose } from "./dispose.js";
import { intersectionStage } from "./intersection-scene.js";
import { historicalHref } from "./intersection-links.mjs";
import { houses, ensureTiles } from "./houses.js";
import { greenery } from "./green.js";
import { streetscape, atH } from "./intersection.js";
import { drawTrafficSignals } from "./traffic-signals.js";
import { signalLayout } from "./signal-layout.mjs";
import furniture from "../walk/furniture.json";
import { drawPerimeters } from "./perimeters.js";
import { createActor, poseActor, disposeActor } from "./vehicles.js";
import { createPlayback, signalAt, southboundLeftPath } from "./playback.mjs";
import { compare, compareHour } from "./scenario.mjs";
import { eastWest, point, sign } from "./junctions.mjs";
import { studies, studySettings, movementRows } from "./studies.mjs";
import { createProfiles, periodKey, profileSettings, profileHour } from "./profiles.mjs";
import { studyMapHref } from "./traffic-links.js";
import { configureProfile, renderHour } from "./profile-panel.mjs";
import { streetRenderer } from "./street-renderer.mjs";
import { frameAerial } from "./aerial.mjs";

const $ = (id) => document.getElementById(id);
const canvas = $("view"),
  city = new T.Scene(),
  camera = new T.PerspectiveCamera(50, 1, 0.48, 1300),
  ray = new T.Raycaster();
const rad = Math.PI / 180;
const lowMotion = matchMedia("(prefers-reduced-motion: reduce)");
let study, site, counts, directions, heading, block, comparison, showScenario, lastSecond, parentWindow;
let profiles, slot = 2, period;
let nearby, fixtures, fitAerial = false, manual = false;
let running = !lowMotion.matches,
  mode = "aerial",
  yaw,
  pitch = 43 * rad,
  range = 174,
  flip = 1,
  parklet = false,
  focus = 0;
let design,
  turnOverlay,
  simulation,
  renderer,
  mats,
  clearAgents,
  displayAgents,
  render,
  frameTime = 0,
  lights,
  trees,
  skybox,
  blocks,
  lot,
  proposal,
  sun,
  ambient,
  P,
  byRow,
  pausedForDialog = false;
const fmt = (v) => Math.round(v).toLocaleString("en-US"),
  narrow = matchMedia("(max-width:780px)"),
  portable = () => narrow.matches;
const street = (d) => counts.approaches[d].replace(/ Street$/, "").replace(/ Avenue$/, " Ave");
const axisName = (d) => eastWest(d) ? "EW" : "NS";
const signals = new Map();
const phaseNames = { walk: "Walk" };
const outbound = {
  "broadway-ellery": "S",
  "broadway-fayette": "N",
  "broadway-inman": "S",
  "cambridge-warren": "N",
  "cambridge-lambert": "S",
  "cambridge-windsor": "S",
};
const audit = "https://www.cambridgema.gov/-/media/files/traffic/2026projects/intersectionsafetyprogram/roadwayaudit_reporttocouncil_dec2025.pdf";
const unsignalized = {
  "cambridge-warren": ["Cardinal Medeiros Ave northbound", audit + "#page=6", "City safety audit · Dec 2025, p. 6"],
  "cambridge-windsor": ["Windsor St southbound", audit + "#page=7", "City safety audit · Dec 2025, p. 7"],
  "cambridge-lambert": ["Lambert St southbound", "https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/specialpermitsadvisory/sp367/sp367_appappendix1_2020812.pdf#page=108", "325 Binney study · Fig. 1.b.7, Nov 2018 inventory"],
};
let priority, exception;
let assist = false;

function approaches() {
  const data = showScenario ? comparison.scenario : comparison.base;
  $("counted").setAttribute("aria-pressed", !showScenario);
  $("whatIf").setAttribute("aria-pressed", showScenario);
  $("uTurn").hidden = !comparison.base.totals.u;
  const order = $("uTurn").hidden ? [2, 1, 0] : [2, 1, 0, 3];
  $("markers").replaceChildren();
  $("signals").replaceChildren();
  signals.clear();
  exception = null;
  $("legs").innerHTML = directions.map((d) => {
    const label = street(d) + " " + (study.codes?.[d] ?? d);
    const motor = data.legs[d].motor;
    const active = !study.profile || period.turns.some((t) => t.from === d && !t.held);
    const total = active ? fmt(motor.reduce((sum, v) => sum + v, 0)) : "—";
    const tag = document.createElement("span");
    tag.textContent = label;
    const number = document.createElement("b");
    number.textContent = active
      ? (showScenario ? "What if " : study.profile ? "Base " : "Counted ") + total
      : period.turns.some((t) => t.from === d) ? "Held out" : "Exit only";
    tag.append(number);
    $("markers").append(tag);
    const exit = d === outbound[study.geometryKey];
    if (active && (!exit || comparison.scenario.legs[d].motor.some(Boolean))) {
      const lamp = document.createElement("div");
      $("signals").append(lamp);
      const s = sign(d) * site.stops[d];
      const [x, y] = point(site, d, s, site.offset(d, s, true, false, false));
      if (exit) {
        lamp.dataset.exception = d;
        lamp.hidden = true;
        exception = { d, lamp, tag, label, x, y };
      } else {
        lamp.dataset.leg = d;
        lamp.innerHTML = priority ? "<b></b><span></span>" : "<i></i><i></i><i></i><span></span>";
        signals.set(d, { lamp, tag, name: street(d).split(" / ")[0], x, y });
      }
    }
    const covered = (i) => study.profile
      ? period.turns.some((t) => t.from === d && t.move === i && !t.held)
      : study.coverage[d].includes(counts.movements[i]);
    const cells = order.map((i) => covered(i)
      ? `<td>${fmt(motor[i])}</td>`
      : '<td aria-label="Not reported">N/A</td>');
    return `<tr><td>${label}</td>${cells.join("")}<td>${total}</td></tr>`;
  }).join("");
  labelSignals();
  for (const axis of ["NS", "EW"]) {
    const names = [...signals.keys()].filter((d) => axisName(d) === axis).map((d) => signals.get(d).name);
    phaseNames[axis] = [...new Set(names)].join(" / ");
  }
}
function profileKey(group) {
  const start = group[0].start;
  return group.length === 4 ? start : `${start},${group.length * 15}`;
}
function profile() {
  const max = Math.max(...counts.intervals.map((r) => r.totals.motor));
  $("profile").replaceChildren(...counts.periods.map(({ start, end }) => {
    const rows = counts.intervals.filter((r) => r.start >= start && r.start < end);
    const period = document.createElement("div");
    period.className = "period";
    period.style.flex = rows.length;
    for (let i = 0; i < rows.length; i += 4) {
      const group = rows.slice(i, i + 4);
      const hour = group[0].start;
      const button = document.createElement("button");
      button.dataset.hour = hour.slice(0, 2);
      const key = profileKey(group);
      const total = group.reduce((sum, row) => sum + row.totals.motor, 0);
      button.title = `${hour} · ${fmt(total)} motor vehicles in ${group.length * 15} min`;
      button.setAttribute("aria-label", `Select ${group.length === 4 ? "one hour" : `${group.length * 15} minutes`} from ${hour}`);
      for (const row of group) {
        const bar = document.createElement("i");
        bar.dataset.start = row.start;
        bar.style.height = `${100 * row.totals.motor / max}%`;
        button.append(bar);
      }
      button.onclick = () => {
        $("range").value = key;
        update();
      };
      period.append(button);
    }
    return period;
  }));
}
function source(start) {
  const period = study.source.periods.find((p) => p.start <= start && start < p.end);
  $("report").href = period.href;
  $("locator").textContent = `${study.source.attribution} ${$("date").textContent}, ${period.start}–${period.end} local time. PDF pages:`;
  const classes = {
    motor: "Motor vehicles", cars: "Cars", heavy: "Heavy vehicles", buses: "Buses",
    single: "Single-unit trucks", articulated: "Articulated trucks", bikes: "Bicycles", peds: "Pedestrians",
  };
  $("sources").replaceChildren(...Object.entries(classes).map(([key, label]) => {
    const page = period.pdfPages[key];
    const end = period.pdfEndPages[key];
    const link = document.createElement("a");
    link.href = `${study.source.url}#page=${page}`;
    link.target = "_blank";
    link.rel = "noopener";
    link.innerHTML = `${label}<b>${end !== page ? `${page}–${end}` : page} ↗</b>`;
    return link;
  }));
  const discrepancy = counts.discrepancies?.find((d) => d.start === period.start);
  const note = discrepancy
    ? `Only printed 15-minute rows are included. They sum to ${fmt(discrepancy.reported.motor - discrepancy.excess.motor)} motor vehicles here, ${fmt(discrepancy.excess.motor)} fewer than the report total.`
    : priority ? "Counts cover one weekday. Paths and queues are simulated on later geometry." : study.note;
  $("sourceNote").textContent = [
    note,
    priority && `Unsignalized in the cited inventory. Cambridge St is the through street; ${priority[0]} stops. Wait and Go are simulated turns, not lights or observed delays.`,
    !priority && site.signals?.length === 0 && "Signal positions here are illustrative, not surveyed.",
    outbound[study.geometryKey] && `The network shows ${street(outbound[study.geometryKey])} ${outbound[study.geometryKey]} as outbound. Counts and playback retain conflicting entries and bikes. When a motor vehicle appears from this arm, “Sim: Wait” or “Sim: Go” shows its simulated turn only, not an actual signal or permitted movement.`,
    study.geometryKey === "cambridge-webster" && "The report calls the north approach Webster Avenue. The City names its short segment at the intersection Columbia Street, up to the fork.",
    ["cambridge-lambert", "broadway-fayette"].includes(study.geometryKey) && "The study counts crossings on the west side, but the mapped markings do not locate a matching crosswalk. Its path is approximate.",
  ].filter(Boolean).join(" ");
}
function quarters(base) {
  source(base.start);
  for (const bar of $("profile").querySelectorAll("i"))
    bar.classList.toggle("active", base.intervals.some((r) => r.start === bar.dataset.start));
  if (base.minutes > 15) parentWindow = { key: $("range").value, rows: base.intervals };
  else if (!parentWindow?.rows.some((r) => r.start === base.start)) {
    const period = counts.periods.find((p) => p.start <= base.start && base.start < p.end);
    const rows = counts.intervals.filter((r) => r.start >= period.start && r.start < period.end);
    const index = rows.findIndex((r) => r.start === base.start);
    const first = Math.floor(index / 4) * 4;
    const group = rows.slice(first, first + 4);
    parentWindow = { key: profileKey(group), rows: group };
  }
  $("quarters").replaceChildren(...parentWindow.rows.map(({ start, totals }, index) => {
    const button = document.createElement("button");
    const selected = base.minutes === 15 && base.start === start;
    button.setAttribute("aria-pressed", selected);
    button.setAttribute("aria-label", `${start}, ${fmt(totals.motor)} motor vehicles counted`);
    button.title = selected ? `Show ${parentWindow.key.split(",")[0]} period` : `Inspect 15 minutes starting ${start}`;
    button.innerHTML = `${start}<span>${fmt(totals.motor)}</span>`;
    button.onclick = () => {
      $("range").value = selected ? parentWindow.key : `${start},15`;
      update();
      $("quarters").children[index].focus({ preventScroll: true });
    };
    return button;
  }));
}
function measurements(base, scenario) {
  if (study.profile) {
    renderHour(study, period, slot, comparison, (index) => {
      slot = index;
      update();
    });
    approaches();
    return;
  }
  $("map").href = studyMapHref($("site").value, base.start);
  $("foldedCount").textContent = `${fmt(base.totals.motor)} motor vehicles counted`;
  const windowLabel = $("range").selectedOptions[0].text.split(" · ").find((part) => /^\d/.test(part));
  $("foldedPeriod").textContent = " · " + (windowLabel ?? base.start);
  $("totals").innerHTML = (study.rows ?? movementRows)(base, scenario)
    .map(({ name, color, counted, whatIf, people }) =>
      `<tr><td><i style="background:${color}"></i>${name}</td><td>${fmt(counted)}</td>` +
      `<td>${fmt(whatIf)}</td>${people === undefined ? "" : `<td>${fmt(people)}</td>`}</tr>`)
    .join("");
  approaches();
  $("motorTotal").textContent = fmt(base.totals.motor);
  $("motorComparison").textContent = `What if: ${fmt(scenario.totals.motor)}`;
  quarters(base);
}
function update() {
  const [start, len] = $("range").value.split(",");
  if (study.profile) {
    period = profileHour(study, slot);
    lighting(slot % 4);
    $("turnControls").hidden = !period.adjustable;
    if (!period.adjustable) $("turn").value = 0;
  }
  const changes = {
    motorPct: +$("traffic").value,
    shiftPct: +$("shift").value,
    turnPct: $("turnControls").hidden ? 0 : +$("turn").value,
  };
  const ban = !!study.hampshireDesigns && $("noLeft").checked;
  comparison = study.profile ? compareHour(period.start, period.turns, changes) : compare(counts, start, Number(len) || 60, {
    ...changes,
    noLeft: ban,
  });
  const { base, scenario, unassigned } = comparison;
  if (design) {
    if (turnOverlay.visible !== ban || design.visible !== $("design").checked)
      renderer.shadowMap.needsUpdate = true;
    turnOverlay.visible = ban;
    design.visible = $("design").checked;
  }
  $("designNote").hidden = !design?.visible;
  $("affected").hidden = !ban;
  $("affected").textContent =
    fmt(unassigned) +
    " motor vehicle trips need another route. The red dashes show the removed turn. Detours are unknown.";
  for (const id of ["shift", "traffic", "turn"]) {
    let n = +$(id).value;
    $("n" + id[0].toUpperCase() + id.slice(1)).textContent =
      (n > 0 && id !== "shift" ? "+" : "") + n + "%";
  }
  measurements(base, scenario);
  fitAerial = true;
  simulation = createPlayback(scenario, { speed: +$("speed").value, site });
  // Keep a meaningful, populated view at the start of each comparison.
  const speed = Number($("speed").value);
  let frame = simulation.advance(6 / speed);
  if (study.profile) {
    const [x, y] = site.origin;
    while (frame.seconds < 55 && !frame.agents.some((a) => !a.stopped && Math.hypot(a.x - x, a.y - y) < 78))
      frame = simulation.advance(1 / speed);
  }
  clearAgents();
  frameTime = performance.now();
  lastSecond = null;
  const u = new URLSearchParams({
    site: $("site").value,
    ...(study.profile ? periodKey(slot) : { at: $("range").value }),
    ...changes,
    ...(ban ? { noLeft: 1 } : {}),
    ...(design?.visible ? { design: 1 } : {}),
    ...(study.hampshireDesigns ? { park: parklet ? 1 : 0 } : {}),
    view: mode,
  });
  history.replaceState(null, "", "#" + u);
}
function lighting(index) {
  if (sun.userData.hour === index) return;
  sun.userData.hour = index;
  const [sky, fog, sunTint, power, fill, glow, dx, dy] = [
    [0xfff2e5, 0xf0e4d7, 0xffd6a2, 2.7, 0xf8f5ff, 1.6, 248, 200],
    [0xffffff, 0xe7e8dc, 0xfff0db, 2.6, 0xf6fbff, 1.66, 125, 293],
    [0xffede4, 0xf3e3d4, 0xffd8ae, 2.8, 0xf7f8ff, 1.64, -220, 210],
    [0x8391be, 0x858ba9, 0xffcaa0, 0.78, 0xc9d8ff, 1.32, -245, 175],
  ][index];
  skybox.material.color.setHex(sky);
  city.fog.color.setHex(fog);
  sun.color.setHex(sunTint);
  sun.intensity = power;
  sun.position.set(site.origin[0] + dx, dy, -site.origin[1] + 113);
  ambient.color.setHex(fill);
  ambient.intensity = glow;
  renderer.shadowMap.needsUpdate = true;
}
function removedTurn() {
  const group = new T.Group(),
    points = southboundLeftPath().map(([u, v]) => new T.Vector3(u, 0.35, -v));
  const ink = new T.MeshBasicMaterial({ color: 0xc74122 }),
    dash = new T.BoxGeometry(1.55, 0.067, 1);
  function marker(a, b) {
    const m = new T.Mesh(dash, ink);
    m.position.lerpVectors(a, b, 0.5);
    m.lookAt(b);
    m.scale.z = a.distanceTo(b);
    group.add(m);
  }
  for (let i = 0; i < 60; i += 4) marker(points[i], points[i + 3]);
  const tip = points[64],
    tail = points[59],
    dir = tip.clone().sub(tail).normalize();
  for (const j of [1, -1])
    marker(tip, tail.clone().add(new T.Vector3(dir.z * 3.5 * j, 0, -dir.x * 3.5 * j)));
  block.add(group);
  return group;
}
function placeParklet() {
  const g = new T.Group();
  const start = -191;
  const [px, py] = atH(start, -10.2);
  g.position.set(px, 0, -py);
  g.rotation.y = Math.atan2(-0.739, 0.674);
  // Group the deck and café furniture by shape to keep draw calls low on phones.
  const boxes = [], rounds = [];
  const make = (...part) => boxes.push(part);
  const round = (s, t, z, diameter, h, color) => rounds.push([s, t, z, diameter, h, diameter, color]);
  function batch(geometry, parts) {
    const mesh = new T.InstancedMesh(geometry, new T.MeshLambertMaterial(), parts.length);
    parts.forEach(([s, t, z, w, h, d, color], i) => {
      mesh.setMatrixAt(i, new T.Matrix4().makeScale(w, h, d).setPosition(s, z, -t));
      mesh.setColorAt(i, new T.Color(color));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  }
  make(0, 0, 0.31, 39, 0.52, 6.8, 0x72594c);
  for (let i = -19; i <= 19; i++) make(i, 0, 0.59, 0.97, 0.09, 6.6, 0xc59d72);
  for (let i = -18; i <= 18; i += 3) make(i, 3, 1.96, 0.16, 2.9, 0.17, 0x233934);
  for (let i = 1; i <= 3; i++) make(0, 3, 0.65 + i * 0.92, 36.6, 0.13, 0.15, 0x344943);
  for (const pos of [-17, -5, 5, 17]) {
    make(pos, 1.65, 1.55, 3.8, 1.85, 2.15, 0x97442c);
    for (let a = 0; a < 5; a++) {
      const leaf = new T.Mesh(
        new T.DodecahedronGeometry(1.05),
        new T.MeshLambertMaterial({ color: [0x627938, 0x586535, 0x31553a][a % 3] }),
      );
      leaf.position.set(
        pos + (a - 2) * 0.67,
        2.55 + Math.sin(a * 3) * 0.52,
        -1.65 + 0.4 * Math.cos(a * 5),
      );
      leaf.scale.y = 1.45;
      leaf.castShadow = true;
      g.add(leaf);
    }
  }
  // A pair of chairs faces each café table. Leave the middle table open to the sky.
  const frame = 0x21454a, teal = 0x137676, cream = 0xffefc9;
  for (const pos of [-11, 0, 11]) {
    round(pos, 0, 0.72, 1.52, 0.17, frame);
    round(pos, 0, 1.92, 0.2, 2.28, frame);
    round(pos, 0, 3.1, 2.85, 0.16, 0xab673e);
    round(pos, 0, 3.2, 2.76, 0.05, cream);
    for (const side of [-1, 1]) {
      const seat = pos + side * 2.18;
      make(seat, 0, 2.14, 1.42, 0.15, 1.56, teal);
      for (const t of [-0.65, 0.65]) {
        make(seat - side * 0.59, t, 1.37, 0.1, 1.48, 0.1, frame);
        make(seat + side * 0.61, t, 2.01, 0.1, 2.76, 0.1, frame);
      }
      for (const z of [2.88, 3.29]) make(seat + side * 0.61, 0, z, 0.14, 0.31, 1.56, teal);
      round(pos + side * 0.87, 0, 3.26, 0.75, 0.07, 0xffffff);
    }
    if (!pos) {
      round(pos, 0, 3.47, 0.46, 0.5, 0xb75230);
      round(pos, 0, 3.82, 0.63, 0.33, 0x597e3f);
      continue;
    }
    round(pos, 0, 6.18, 0.14, 6.0, frame);
    // Each open cone has one triangle per panel, with the hem inside the deck edge.
    const canopy = new T.ConeGeometry(2.92, 1.38, 12, 1, true).toNonIndexed();
    const colors = [];
    for (let panel = 0; panel < 12; panel++) {
      const tint = new T.Color(panel % 2 ? cream : 0xdd5534);
      for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
    }
    canopy.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const shade = new T.Mesh(canopy, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    shade.position.set(pos, 8.34, 0);
    shade.castShadow = shade.receiveShadow = true;
    g.add(shade);
  }
  batch(new T.BoxGeometry(), boxes);
  batch(new T.CylinderGeometry(0.5, 0.5, 1, 20), rounds);
  block.add(g);
  g.visible = false;
  return g;
}
function setParking(value, move = true) {
  if (!study.hampshireDesigns) return update();
  parklet = value;
  lot.visible = !value;
  proposal.visible = value;
  $("park").setAttribute("aria-pressed", value);
  $("park").textContent = value ? "Restore curb parking" : "Try outdoor dining";
  if (move) {
    focus = -191;
    manual = true;
    mode = "aerial";
    pitch = 39 * rad;
    range = 59;
    yaw = heading + 0.58;
    views();
  }
  renderer.shadowMap.needsUpdate = true;
  update();
}
function layout() {
  if (canvas.width !== Math.floor(innerWidth * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(innerHeight * renderer.getPixelRatio()))
    renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = portable() ? 64 : 49;
  crop();
  fitAerial = true;
}
function crop(shift = 0) {
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    !portable() && !$("body").hidden ? 171 : 0,
    (portable() ? 0.038 * innerHeight : 0) - shift,
    innerWidth,
    innerHeight,
  );
}
function views() {
  crop();
  for (const v of ["aerial", "curb", "plan"]) $(v).setAttribute("aria-pressed", mode === v);
  trees.visible = mode !== "plan";
  $("markers").hidden = mode !== "plan";
  $("signals").hidden = mode === "plan" || !!focus;
  labelSignals();
  $("info").hidden = true;
  const params = new URLSearchParams(location.hash.slice(1));
  params.set("view", mode);
  history.replaceState(null, "", "#" + params);
}
function labelSignals() {
  $("assist").hidden = mode === "plan" || !!focus || !!priority;
  $("assist").setAttribute("aria-pressed", assist);
  for (const [d, { lamp, name }] of signals) {
    lamp.hidden = !priority && !assist;
    const paired = mode === "curb" && [...signals.values()].filter((s) => s.name === name).length > 1;
    lamp.lastChild.textContent = paired ? `${name} · ${study.codes?.[d] ?? d}` : name;
  }
}
function curbPoint() {
  const [s, t] = site.curb;
  return flip > 0 ? point(site, "W", s, t) : point(site, "E", ...(site.reverseCurb ?? [-s, -t]));
}
function fitCurb() {
  const [x, y] = curbPoint();
  const dx = site.origin[0] - x, dy = site.origin[1] - y;
  if (study.profile) yaw = Math.atan2(dx, dy);
  const arm = dx * site.east[0] + dy * site.east[1] > 0 ? "W" : "E";
  const approach = fixtures.filter((f) => f.d === arm && !f.post);
  if (!approach.length) return;
  const delta = ([u, v]) => {
    const angle = Math.atan2(u - x, v - y) - yaw;
    return Math.atan2(Math.sin(angle), Math.cos(angle));
  };
  const width = innerWidth - (portable() || $("body").hidden ? 0 : 410);
  const half = Math.atan(Math.max(120, width - 80) * Math.tan(camera.fov * rad / 2) / innerHeight);
  const heads = approach.map((f) => delta(f.head));
  const all = [...heads, ...approach.map((f) => delta(f.base))];
  const targets = Math.max(...all) - Math.min(...all) < 1.8 * half ? all : heads;
  const left = Math.min(...targets), right = Math.max(...targets);
  const adjustment = right - left > 2 * half ? (left + right) / 2 : clamp(0, right - half, left + half);
  yaw += clamp(adjustment, -0.32, 0.32);
}
function setCam(v) {
  mode = v;
  focus = 0;
  manual = false;
  fitAerial = true;
  const aerial = site.aerial ?? { yaw: 0.56, pitch: 40, range: 151 };
  yaw = v === "plan" ? heading - Math.PI * 0.5 : heading + (v === "aerial" ? aerial.yaw : -0.285);
  flip = 1;
  pitch = (v === "curb" ? 4 : v === "plan" ? 89.95 : aerial.pitch) * rad;
  range = v === "curb" ? 1 : v === "plan" ? 187 : aerial.range;
  views();
}
function position() {
  if (mode === "curb" && !manual && fitAerial) {
    fitCurb();
    fitAerial = false;
  }
  if (mode === "aerial" && !manual && fitAerial) {
    const width = portable() || $("body").hidden ? innerWidth : innerWidth - 410;
    const focal = innerHeight / (2 * Math.tan(camera.fov * rad / 2));
    const entries = [...signals.keys()];
    if (exception) entries.push(exception.d);
    crop();
    const fit = frameAerial(site, entries, nearby, yaw, {
      width, height: innerHeight, focal, heads: fixtures,
      centerX: innerWidth / 2 - camera.view.offsetX, centerY: innerHeight / 2 - camera.view.offsetY,
      corner: $("corner").getBoundingClientRect(),
      player: $("player").getBoundingClientRect(),
      tray: $("tray").getBoundingClientRect(),
    });
    ({ range, pitch } = fit);
    crop(fit.shift);
    fitAerial = false;
  }
  const dx = Math.sin(yaw),
    dy = Math.cos(yaw);
  const room = Math.max(100, innerWidth - (portable() ? 110 : $("body").hidden ? 135 : 530));
  if (mode === "curb") {
    const [u, v] = curbPoint();
    camera.position.set(u, 6.2, -v);
    camera.lookAt(u + dx, 6.2 + Math.tan(pitch), -v - dy);
    city.fog.density = 0.0038;
  } else {
    const [u, v] = focus ? point(site, "W", focus, -10) : site.origin;
    const distance = mode === "plan"
      ? range * Math.max(1, 64 * innerHeight / (187 * room * Math.tan(camera.fov * rad / 2)))
      : range;
    const d = Math.cos(pitch) * distance;
    camera.position.set(u - dx * d, Math.sin(pitch) * distance, -v + dy * d);
    camera.lookAt(u, 0, -v);
    city.fog.density = mode === "plan" ? 0.00075 : 0.00195;
  }
  skybox.position.copy(camera.position);
  if (!$("signals").hidden && (assist || priority || (exception && !exception.lamp.hidden))) positionSignals();
  if (mode === "plan") {
    camera.updateMatrixWorld();
    const { place } = markerArea();
    const placements = directions.map((d, i) => {
      const [s, t] = site.markers?.[d] ?? [64 * sign(d), 0];
      const zoom = Math.min(1, range / 187);
      const [u, v] = point(site, d, s * zoom, t * zoom);
      const p = new T.Vector3(u, 1, -v).project(camera);
      const marker = $("markers").children[i];
      const w = marker.offsetWidth, h = marker.offsetHeight;
      const x = (1 + p.x) * innerWidth / 2 - w / 2;
      const y = (1 - p.y) * innerHeight / 2 - h / 2;
      const box = place(x, y, w, h);
      return { marker, x: box.x + w / 2, y: box.y + h / 2 };
    });
    for (const { marker, x, y } of placements) {
      marker.style.left = x + "px";
      marker.style.top = y + "px";
    }
  }
}
function markerArea() {
  const top = $("corner").getBoundingClientRect().bottom + 6;
  const bottom = $("player").getBoundingClientRect().top - 7;
  const tray = $("tray").getBoundingClientRect();
  const right = portable() || $("body").hidden ? innerWidth - 10 : tray.left - 10;
  const boxes = [{ x: tray.left, y: tray.top - 4, w: tray.width, h: tray.height + 4 }];
  const free = (x, y, w, h) => x >= 10 && x + w <= right && y >= top && y + h <= bottom &&
    !boxes.some((b) => x < b.x + b.w + 4 && x + w + 4 > b.x && y < b.y + b.h + 4 && y + h + 4 > b.y);
  function place(left, above, w, h, edge = false) {
    const x = clamp(left, 10, right - w), y = clamp(above, top, bottom - h);
    let best = { x, y, w, h };
    if (!free(x, y, w, h)) {
      const xs = [x, ...boxes.flatMap((b) => [b.x - w - 8, b.x + b.w + 8])];
      const ys = [y, ...boxes.flatMap((b) => [b.y - h - 8, b.y + b.h + 8])];
      let distance = Infinity;
      for (const a of xs) for (const b of ys) {
        const cost = (a - x) ** 2 * (edge ? 100 : 1) + (b - y) ** 2;
        if (cost < distance && free(a, b, w, h)) {
          best = { x: a, y: b, w, h };
          distance = cost;
        }
      }
    }
    boxes.push(best);
    return best;
  }
  return { top, bottom, right, boxes, free, place };
}
function positionSignals() {
  camera.updateMatrixWorld();
  const { top, bottom, right, boxes, free, place } = markerArea();
  const markers = [];
  const visible = [...signals.values()].filter(({ lamp }) => !lamp.hidden);
  if (exception && !exception.lamp.hidden) visible.push(exception);
  for (const { lamp, x, y } of visible) {
    const p = new T.Vector3(x, mode === "curb" ? 8 : 3, -y).project(camera);
    const w = lamp.offsetWidth, h = lamp.offsetHeight;
    const left = (1 + p.x) * innerWidth / 2 - w / 2;
    const above = (1 - p.y) * innerHeight / 2 - h - 7;
    const behind = p.z < -1 || p.z > 1;
    const a = behind ? (p.x > 0 ? 10 : right - w) : clamp(left, 10, right - w);
    const side = behind || a !== left;
    const b = clamp(side && mode === "curb" ? top + 12 : above, top, bottom - h);
    const edge = side ? (a === 10 ? "left" : "right") : b !== above ? "edge" : "";
    const label = lamp.querySelector("span");
    markers.push({ lamp, label, edge, x: a, y: b, w, h, width: label?.offsetWidth, height: label?.offsetHeight });
  }
  markers.sort((a, b) => !!a.edge - !!b.edge);
  for (const m of markers) {
    const { lamp, x, y, w, h } = m;
    Object.assign(m, place(x, y, w, h, m.edge === "left" || m.edge === "right"));
    lamp.style.transform = `translate(${m.x}px,${m.y}px)`;
    lamp.className = m.edge || (m.y === y && m.x === x ? "" : "edge");
  }
  for (const { label, x, y, w, h, width, height } of markers) {
    if (!label) continue;
    const center = y + (h - height) / 2;
    const above = clamp(x + (w - width) / 2, 10, right - width);
    const choices = [center, y, y + h - height].flatMap((b) => [[x + w + 6, b], [x - width - 6, b]]);
    choices.push([above, y - height - 5], [above, y + h + 10]);
    const spot = choices.find(([a, b]) => free(a, b, width, height));
    label.style.opacity = spot ? "1" : "0";
    if (spot) {
      const [a, b] = spot;
      label.style.left = a - x + "px";
      label.style.top = b === center ? "50%" : b - y - 2 + height / 2 + "px";
      boxes.push({ x: a, y: b, w: width, h: height });
    }
  }
}
function display(frame) {
  const { agents, phase, remaining } = frame;
  const aspect = remaining < 3.5 ? "yellow" : "green";
  const color = (axis) => phase === axis ? aspect : "red";
  lights(color("EW"), color("NS"), signals);
  for (const [d, { lamp, tag }] of signals) {
    const state = color(axisName(d));
    if (lamp.dataset.aspect !== state) {
      lamp.dataset.aspect = tag.dataset.aspect = state;
      if (priority) lamp.firstChild.textContent = state === "red" ? "Wait" : "Go";
    }
  }
  if (exception) {
    const { d, lamp, tag, label } = exception;
    const present = agents.some((a) => a.leg === d && a.kind !== "bike" && a.kind !== "ped");
    lamp.hidden = !present;
    const state = phase === axisName(d) ? "Sim: Go" : "Sim: Wait";
    if (present && tag.dataset.sim !== state) {
      lamp.textContent = `${label}\n${state}`;
      tag.dataset.sim = state;
    } else if (!present) delete tag.dataset.sim;
  }
  const time = Math.ceil(remaining) + " s";
  const next = phase === "clear" && signalAt(frame.seconds + remaining, site).phase;
  const hold = priority ? "All wait" : "All red";
  const status = phase === "clear" ? `${hold} · ${phaseNames[next]} in ${time}`
    : phase === "walk" ? `Walk · ${hold} · ${time}`
    : `${phaseNames[phase]} ${aspect === "yellow" ? "ending" : "open"} · ${time}`;
  const label = priority ? "Sim: " + status : status;
  if ($("phase").textContent !== label) $("phase").textContent = label;
  const second = Math.floor(frame.seconds);
  if (second !== lastSecond) {
    const { start, minutes } = comparison.base;
    const [h, m] = start.split(":").map(Number);
    const t = h * 3600 + m * 60 + second % (minutes * 60);
    $("clock").textContent = (priority ? "Unsignalized" : "Simulated lights") + " · " + new Date(t * 1000).toISOString().slice(11, 19);
    lastSecond = second;
  }
  displayAgents(agents);
}
function draw(t) {
  const dt = Math.min(0.2, Math.max(0, (t - frameTime) / 1000));
  frameTime = t;
  display(simulation.advance(running ? dt : 0));
  position();
  render(dt);
  requestAnimationFrame(draw);
}
function pick(e) {
  ray.setFromCamera(
    new T.Vector2((2 * e.clientX) / innerWidth - 1, 1 - (2 * e.clientY) / innerHeight),
    camera,
  );
  for (const hit of ray.intersectObject(blocks, true)) {
    const data = hit.object.userData,
      b = byRow.get(data.instances?.[hit.instanceId] ?? data.rows?.[hit.faceIndex]);
    const p = P[b?.[5]?.[0]?.[0]];
    if (!p) continue;
    const panel = $("building");
    panel.replaceChildren();
    function item(tag, text, href) {
      const z = document.createElement(tag);
      z.textContent = text;
      if (href) z.href = href;
      panel.append(z);
      return z;
    }
    item("h2", p[0] || "Address unavailable");
    item("a", "Parcel atlas →", "Cambridge.html#" + p[2]);
    item("a", "Street view →", "walk.html#" + p[2]);
    $("info").hidden = false;
    return;
  }
  $("info").hidden = true;
}
function controls() {
  const group = (label, sites) => {
    const section = document.createElement("optgroup");
    section.label = label;
    for (const [id, { name }] of sites) section.append(new Option(name, id));
    $("site").append(section);
  };
  group("Dated studies", Object.entries(studies));
  const choices = Object.entries(profiles).sort(([, a], [, b]) => a.name.localeCompare(b.name));
  group("Sensor averages · Light", choices.filter(([, s]) => s.sensor));
  group("Modeled scenarios · estimates", choices.filter(([, s]) => s.report));
  $("site").onchange = () => {
    const id = $("site").value;
    const params = new URLSearchParams({ site: id, view: mode });
    if (Object.hasOwn(profiles, id)) {
      const { day, hour } = periodKey(slot);
      params.set("day", day);
      params.set("hour", hour);
    }
    loadStudy(params).catch(failed);
  };
  $("counted").onclick = () => {
    showScenario = false;
    approaches();
  };
  $("whatIf").onclick = () => {
    showScenario = true;
    approaches();
  };
  $("turns").ontoggle = () => {
    if ($("turns").open) $("turns").scrollIntoView({ block: "nearest" });
  };
  for (const el of ["shift", "traffic", "turn"]) $(el).oninput = update;
  const fold = (v) => {
    $("body").hidden = v;
    $("fold").textContent = portable() ? (v ? "Adjust" : "Close") : v ? "+" : "−";
    $("fold").setAttribute("aria-expanded", !v);
    layout();
  };
  fold(portable());
  narrow.addEventListener("change", () => fold(portable()));
  $("fold").onclick = () => fold(!$("body").hidden);
  const play = () => {
    $("play").textContent = running ? "Ⅱ Pause" : "▶ Play";
  };
  play();
  lowMotion.addEventListener("change", (e) => {
    if (!e.matches) return;
    running = pausedForDialog = false;
    play();
  });
  $("play").onclick = () => {
    running = !running;
    play();
  };
  $("speed").onchange = () => simulation.setSpeed(+$("speed").value);
  $("resetTime").onclick = update;
  $("range").onchange = update;
  $("design").onchange = () => {
    if (focus) setCam("plan");
    update();
  };
  $("noLeft").onchange = () => {
    if (focus) setCam("aerial");
    update();
  };
  $("reset").onclick = () => {
    $("design").checked = $("noLeft").checked = false;
    for (const id of ["traffic", "shift", "turn"]) $(id).value = 0;
    setCam("aerial");
    setParking(false, false);
  };
  for (const v of ["aerial", "curb", "plan"]) $(v).onclick = () => setCam(v);
  $("assist").onclick = () => {
    assist = !assist;
    labelSignals();
  };
  $("reverse").onclick = () => {
    flip *= -1;
    if (mode === "curb") manual = false;
    yaw += Math.PI;
    fitAerial = true;
  };
  $("park").onclick = () => {
    setParking(!parklet);
    if (portable()) fold(true);
  };
  $("how").onclick = () => {
    pausedForDialog = running;
    running = false;
    play();
    $("about").showModal();
  };
  $("about").onclose = () => {
    running = pausedForDialog;
    play();
  };
  document.querySelector(".close").onclick = () => ($("info").hidden = true);
  let drag = null;
  canvas.onpointerdown = (e) => {
    if (portable()) fold(true);
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, pitch];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    manual = true;
    yaw = drag[2] - (e.clientX - drag[0]) * 0.005;
    if (mode !== "plan")
      pitch = clamp(drag[3] + (e.clientY - drag[1]) * 0.005, mode === "curb" ? -0.95 : 0.26, 1.49);
  };
  canvas.onpointerup = (e) => {
    if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5) pick(e);
    drag = null;
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onwheel = (e) => {
    e.preventDefault();
    manual = true;
    if (mode === "curb") {
      camera.fov = clamp(camera.fov + e.deltaY * 0.05, 32, 90);
      camera.updateProjectionMatrix();
    } else range = clamp(range * Math.exp(0.00165 * e.deltaY), 53, 395);
  };
  addEventListener("resize", layout);
  addEventListener("keydown", (e) => {
    if (/^(INPUT|BUTTON|SELECT|SUMMARY|OC-MUSIC)$/.test(e.target.tagName) || $("about").open) return;
    if (e.key === " ") {
      e.preventDefault();
      $("play").click();
    }
    if (e.key.startsWith("Arrow")) manual = true;
    if (e.key === "ArrowLeft") yaw -= 0.15;
    if (e.key === "ArrowRight") yaw += 0.15;
    if (e.key === "ArrowUp") range = Math.max(53, range - 15);
    if (e.key === "ArrowDown") range = Math.min(395, range + 15);
  });
}
function configure(settings, params, missing) {
  $("site").value = settings.id;
  $("siteName").textContent = study.name;
  const historical = historicalHref(settings.id);
  $("historical").hidden = !historical;
  if (historical) $("historical").href = historical;
  else $("historical").removeAttribute("href");
  configureProfile(study);
  priority = unsignalized[study.geometryKey];
  $("signals").classList.toggle("priority", !!priority);
  $("markers").classList.toggle("priority", !!priority);
  const ellery = study.geometryKey === "broadway-ellery";
  $("controlSource").hidden = !priority && !ellery;
  if (priority) {
    $("controlSource").href = priority[1];
    $("controlSource").textContent = priority[2] + " ↗";
  } else if (ellery) {
    $("controlSource").href = "https://cambridgema.iqm2.com/Citizens/FileOpen.aspx?Type=4&ID=6911";
    $("controlSource").textContent = "City memo · signal activation, July 2019 ↗";
  }
  directions = ["N", "S", "E", "W"].filter((d) => study.profile ? site.labels[d] : study.coverage[d].length);
  $("unreported").hidden = study.profile || directions.length === 4;
  document.title = `${study.name} · Open Cambridge`;
  if (study.profile) slot = settings.slot;
  else configureStudyWindow(settings);
  for (const el of document.querySelectorAll("[data-hampshire]")) el.hidden = !study.hampshireDesigns;
  $("people").hidden = $("basis").hidden = !study.rows;
  const note = priority
    ? `Unsignalized in the study. ${priority[0]} stops. Wait and Go show simulated turns, not actual traffic control.`
    : study.note;
  $("smallprint").textContent = (note ?? "") + (missing ? " Some unavailable models use footprint shapes." : "");
  $("cycle").textContent = site.phases.at(-1)[0];
  $("walk").href = "walk.html#" + (study.walk ?? `point=${site.origin.map(Math.round)}`);
  $("turns").open = false;
  showScenario = !!settings.noLeft;
  $("design").checked = !!settings.design;
  $("noLeft").checked = !!settings.noLeft;
  for (const [id, param] of [["shift", "shiftPct"], ["traffic", "motorPct"], ["turn", "turnPct"]]) {
    const value = Number(params.get(param));
    $(id).value = Number.isFinite(value) ? value : 0;
  }
  $("turnControls").hidden = !study.allowTurnAdjustment;
  if (!study.profile && !study.allowTurnAdjustment) $("turn").value = 0;
  setCam(["curb", "plan"].includes(params.get("view")) ? params.get("view") : "aerial");
  setParking(!!settings.park, settings.park && mode === "aerial");
}
function configureStudyWindow(settings) {
  $("date").textContent = new Date(counts.date).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
  const byLength = new Map();
  for (const [key, label] of study.windows) {
    const length = key.split(",")[1] ?? "60";
    if (!byLength.has(length)) {
      const group = document.createElement("optgroup");
      group.label = `${length} minutes`;
      byLength.set(length, group);
    }
    byLength.get(length).append(new Option(label, key));
  }
  $("range").replaceChildren(...byLength.values());
  $("range").value = settings.window;
  parentWindow = null;
  profile();
}
function clearBlock() {
  if (!block) return;
  if (lot) for (const actor of [...lot.children]) disposeActor(actor);
  dispose(block);
  lot = proposal = turnOverlay = design = null;
  parklet = false;
}
let cityData, loadNumber = 0;
async function loadStudy(params) {
  const request = ++loadNumber;
  const settings = profileSettings(params, profiles) ?? studySettings(params);
  const [x, y] = settings.study.site.origin;
  $("loadingTitle").textContent = settings.study.name;
  $("loading").hidden = false;
  $("site").disabled = true;
  const [{ B, P: parcels, streets, water }, missing] = await Promise.all([cityData, ensureTiles(x, y)]);
  if (request !== loadNumber) return;
  clearBlock();
  study = settings.study;
  site = study.site;
  counts = study.data;
  heading = Math.atan2(...site.east);
  sun.userData.hour = undefined;
  if (!study.profile) lighting(1);
  sun.target.position.set(x, 8, -y);
  P = parcels;
  byRow ??= new Map(B.map((b) => [b[4], b]));
  block = new T.Group();
  const scene = new T.Group();
  renderer.shadowMap.needsUpdate = true;
  blocks = new T.Group();
  trees = new T.Group();
  city.add(block);
  block.add(scene, blocks, trees);
  drawGround(scene, streets, water, x, y, mats);
  if (study.hampshireDesigns) {
    streetscape(scene, streets, x, y, mats, undefined, undefined, 0, true);
    lot = new T.Group();
    block.add(lot);
    for (const s of [-201, -181]) {
      const o = createActor("car", Math.abs(s) + 72);
      lot.add(o);
      poseActor(o, ...atH(s, -10.2), heading, 0);
    }
    design = proposedMarkings();
    block.add(design);
    turnOverlay = removedTurn();
    proposal = placeParklet();
  } else {
    let perimeters = streets.perimeters;
    if (site.omit && perimeters) {
      perimeters = { ...perimeters };
      for (const [type, ids] of Object.entries(site.omit))
        perimeters[type] = perimeters[type].filter(([id]) => !ids.includes(id));
    }
    drawPerimeters(scene, perimeters, x, y, mats);
  }
  fixtures = signalLayout(settings.id, site, study.hampshireDesigns ? furniture : site.signals);
  lights = drawTrafficSignals(scene, fixtures, mats, study.profile ? site.labels : counts.approaches);
  nearby = B.filter(
    (b) => x > b.box[0] - 690 && x < b.box[2] + 690 && y > b.box[1] - 690 && y < b.box[3] + 690,
  );
  houses(blocks, nearby, new Set(), mats, false, streets, x, y);
  const flora = greenery(T, trees, 0);
  for (const p of streets.trees)
    if (Math.hypot(p[0] / 10 - x, p[1] / 10 - y) < 295) flora.tree(p[0] / 10, -p[1] / 10, p[2] || 11);
  flora.finish();
  configure(settings, params, missing);
  layout();
  $("tray").scrollTop = $("body").scrollTop = 0;
  $("site").disabled = false;
  $("loading").hidden = true;
}
async function start() {
  ({ renderer, skybox, sun, ambient, mats, clearAgents, displayAgents } =
    intersectionStage(canvas, city, { stencil: true, actorLayer: 1 }));
  for (const o of [sun, ambient, camera]) o.layers.enable(1);
  render = streetRenderer(renderer, city, camera);
  cityData = readCity();
  profiles = createProfiles(globalThis.OC_TRAFFIC);
  controls();
  await loadStudy(new URLSearchParams(location.hash.slice(1)));
  draw(performance.now());
  addEventListener("hashchange", () => loadStudy(new URLSearchParams(location.hash.slice(1))).catch(failed));
}
function failed(e) {
  console.error(e);
  $("message").textContent = "The street could not load. " + e.message;
}
start().catch(failed);
