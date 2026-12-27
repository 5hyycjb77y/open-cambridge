import * as T from "three";
import plan from "indoor-plan";
import buildings from "./buildings.json" with { type: "json" };
import { graph, sheets, distance, direction, clamp, mural } from "./navigation.mjs";
import { interior } from "./halls.mjs";
import { makeChapel } from "./chapel.mjs";
import { barrierField } from "./navigation.mjs";
import { plans, study } from "./plans.mjs";

const $ = (id) => document.getElementById(id);
const { nodes, stops } = plan,
  network = graph(plan);
const canvas = $("scene"),
  params = new URLSearchParams(location.search);
const names = new Map(buildings.map((b) => [b.id, b.name]));
const keys = new Set();
const start = [-26.5, 0.85, "main"];
const state = { pos: start, yaw: 0, pitch: 0.34, walkable: false, path: null };
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(68, 1, 0.045, 410);
scene.background = new T.Color(0x98c7e5);
let renderer,
  draw,
  active,
  level,
  pointer,
  target,
  dirty = true,
  lastMap = 0,
  suggestion,
  transfer;
const highlights = [
  ["entry", "7", "Mass Ave steps"],
  ["m7", "7", "Lobby 7 · Skylight"],
  ["m3", "3", "Infinite Corridor"],
  ["m10", "10", "Memorial Lobby"],
  ["m32", "32", "Stata Center"],
  ["t32", "32", "Beneath Stata"],
  ["t68x", "66", "Borderline mural passage"],
  ["t10e", "4", "Glass Lab passage"],
  ["chapel", "W15", "MIT Chapel · Separate study"],
];
const tourStops = ["m7", "m10", "t10", "t32", "m32"];
let tourIndex = -1,
  dwell = 0;
const openDialog = () => document.querySelector("dialog[open]");
let timer;
function toast(message) {
  clearTimeout(timer);
  $("toast").textContent = message;
  $("toast").hidden = false;
  timer = setTimeout(() => ($("toast").hidden = true), 3400);
}
function stop() {
  tourIndex = -1;
  dwell = 0;
  state.path = null;
  target = null;
  dirty = true;
}
function startAt(id) {
  stop();
  if (id === "chapel") {
    if (!chapel) {
      const group = makeChapel(T);
      chapel = { group, move: barrierField(group.userData.walls), dispose() {} };
    }
    const [x, z, yaw, pitch] = chapel.group.userData.start;
    Object.assign(state, { pos: [x, z, "chapel"], yaw, pitch });
    return;
  }
  if (!Object.hasOwn(nodes, id)) id = "entry";
  const pos = id === "entry" ? start : nodes[id];
  state.pos = pos;
  const forward = network.near
    .get(id)
    ?.filter((e) => !e.link)
    .sort((a, b) => b.cost - a.cost)[0];
  state.yaw = forward ? direction(pos, nodes[forward.id]) : 0;
  state.pitch = 0;
  if (id === "entry") state.pitch = 0.435;
  if (id === "m7") {
    state.pos = [-6.5, 0, "main"];
    state.yaw = 0;
    state.pitch = 0.84;
  }
  if (id === "m3" || id === "m7door") state.yaw = 0;
  if (id === "m10") {
    state.pos = [pos[0] - 9.4, 0, "main"];
    state.yaw = 0.3;
    state.pitch = 0.22;
  }
  if (id === "m32") {
    state.yaw = Math.PI;
    state.pitch = 0.12;
  }
  if (id === "t10e") {
    state.yaw = direction(pos, nodes.t4);
    state.pitch = 0.26;
  }
  if (id === "t68x") state.yaw = direction(pos, nodes.t17s) - 0.28;
}
function travel(id, jump = false, guided = false) {
  if (!guided) stop();
  if (jump) return startAt(id);
  target = id;
  state.path = network.route(state.pos, target);
  if (!state.path) {
    toast("Separate drawing. Choose Start here on the plan.");
    stop();
  }
  dirty = true;
}
function startTour() {
  startAt("entry");
  tourIndex = 0;
  travel(tourStops[0], false, true);
}
function arrive() {
  if (tourIndex === tourStops.length - 1 && target === "m32") {
    state.yaw = Math.PI;
    state.pitch = 0.1;
  }
  if (tourIndex === -1 || tourIndex === tourStops.length - 1) {
    stop();
    return;
  }
  if (target === "m7") state.pitch = 0.64;
  dwell = 2.4;
  state.path = [];
}
function nextStop() {
  if (tourIndex < 0) return;
  dwell = 0;
  if (++tourIndex >= tourStops.length) stop();
  else travel(tourStops[tourIndex], false, true);
}
const ui = plans(plan, buildings, network, state, travel);
function updateCaption() {
  const { pos, path } = state,
    [x, z, floor] = pos;
  $("mini").hidden = floor === "chapel";
  if (floor === "chapel") {
    $("title").textContent = "MIT Chapel";
    $("place").textContent = "MIT · W15  /  Separate study";
    $("hint").textContent = "Walk the aisle · Drag to look around";
    $("skip").hidden = true;
    $("guide").textContent = "Chapel plan →";
    $("change").hidden = false;
    $("change").textContent = "Back to Mass Ave";
    return;
  }
  const { id, a, b, building } = network.nearest(pos);
  const outside = floor === "main" && x < -10 && Math.abs(z) < 10;
  const inLobby = floor === "main" && Math.abs(x) <= 10 && Math.abs(z) <= 10;
  const memorial = floor === "main" && Math.abs(x - nodes.m10[0]) < 12 && z > -2.4 && z < 6.6;
  const infinite = floor === "main" && x >= 10 && x <= nodes.m8[0] + 2 && Math.abs(z) < 2;
  const art = mural.has(a) && mural.has(b);
  const glass =
    floor === "lower" &&
    (distance(nodes.t10e, pos) < 0.2 || (a === "t10e" && b === "t4" && distance(nodes.t10e, pos) < 16));
  const place = glass ? "4" : art ? "66 – E17" : outside || inLobby ? "7" : memorial ? "10" : building;
  const name = outside
    ? "77 Massachusetts Ave"
    : inLobby
      ? "Lobby 7"
      : memorial
        ? "Memorial Lobby"
        : glass
          ? "Glass Lab passage"
          : art
            ? "Borderline passage"
            : place === "32" && floor === "main"
              ? "Student Street"
              : place === "32" && floor === "lower"
                ? "Beneath Stata"
                : infinite
                  ? "Infinite Corridor"
                  : names.get(place) || "Connecting passage";
  const sheet = outside ? "Entrance" : sheets[floor];
  const legend = "MIT" + (place ? " · " + place : "") + "  /  " + sheet;
  if ($("place").textContent !== legend) $("place").textContent = legend;
  if ($("title").textContent !== name) $("title").textContent = name;
  $("floor").textContent = sheet;
  const mobile = matchMedia("(pointer: coarse), (max-width:740px)").matches;
  const hint =
    building === "39"
      ? "2023 drawing · Entrances closed for construction"
      : dwell
        ? "Guided walk · " + (tourIndex + 1) + " of " + tourStops.length
        : path
          ? "Walking to " +
            (target === "t68x" ? "Borderline" : sheets[nodes[target][2]] + " · " + nodes[target][3])
          : outside
            ? mobile
              ? "Hold ↑ to walk · Drag to look"
              : "W A S D to walk · Drag to look · Shift for speed"
            : glass
              ? "Illustrated glass ceiling · Position estimated"
              : art
                ? "Original art study · Layout estimated"
                : inLobby
                  ? "Look up at the skylight"
                  : floor === "lower"
                    ? "Illustrated tunnels · Map alignment approximate"
                    : memorial
                      ? "Below the Great Dome"
                      : "Illustrated passages · " + (mobile ? "Drag to look" : "M for plans");
  $("hint").textContent = hint;
  // A switch is available only near an explicit link in the drawing.
  const link = network.near
    .get(id)
    .filter((e) => e.link)
    .sort(
      (a, b) => Object.keys(sheets).indexOf(nodes[a.id][2]) - Object.keys(sheets).indexOf(nodes[b.id][2]),
    )[0];
  transfer = !path && link && distance(pos, nodes[id]) < 7.5 ? link.id : null;
  $("change").hidden = !transfer;
  if (transfer) $("change").textContent = (floor === "lower" ? "↑ " : "↕ ") + sheets[nodes[transfer][2]];
  $("skip").hidden = !path;
  $("skip").textContent = tourIndex >= 0 ? "Next stop" : "Skip ahead";
  suggestion = outside
    ? "m7"
    : inLobby || (infinite && x < nodes.m10[0] - 12)
      ? "m10"
      : floor === "lower"
        ? art
          ? "t32"
          : "t68x"
        : memorial
          ? "t10"
          : floor === "main"
            ? "t32"
            : null;
  if (building === "24") suggestion = null;
  $("guide").textContent = path
    ? "Stop walk"
    : outside
      ? "Walk inside →"
      : suggestion === "m10"
        ? "Walk to Lobby 10 →"
        : suggestion === "t68x"
          ? "Walk to the murals →"
          : suggestion === "t32"
            ? "Walk under Stata →"
            : suggestion === "t10"
              ? "Take the tunnels ↓"
              : "Choose a walk →";
  if (suggestion === transfer) $("change").hidden = true;
}
function resize() {
  if (!renderer) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect < 0.8 ? 84 : 68;
  camera.updateProjectionMatrix();
  dirty = true;
}
function render(t, force = false) {
  const [x, z, k] = state.pos;
  const changed = k !== level;
  if (changed) {
    if (active) {
      scene.remove(active.group);
      active.dispose();
    }
    active = k === "chapel" ? chapel : draw(k);
    scene.add(active.group);
    level = k;
  }
  const steps = k === "main" && x < -10 && Math.abs(z) < 10;
  camera.position.set(x, 1.63 + (steps ? clamp((x + 15.6) * 0.45, -2.88, 0) : 0), z);
  const { yaw, pitch } = state;
  camera.lookAt(x + Math.cos(yaw), camera.position.y + Math.tan(pitch), z + Math.sin(yaw));
  renderer.render(scene, camera);
  if (force || changed || t - lastMap >= 85) {
    updateCaption();
    if (k !== "chapel") ui.mini();
    lastMap = t;
  }
  dirty = false;
}
function follow(dt) {
  if (dwell > 0) {
    dwell -= dt;
    if (!pointer && target === "m7") state.pitch += (1.38 - state.pitch) * dt * 1.7;
    if (!pointer && target === "t10") state.yaw += (0 - state.yaw) * dt * 3;
    if (!pointer && target === "m10") state.yaw += (0.7 - state.yaw) * dt * 1.8;
    if (dwell <= 0) nextStop();
    return;
  }
  let step = dt * (state.pos[2] === "main" && state.pos[0] < 0 ? 3.3 : 6.7);
  while (state.path?.length && step > 0) {
    const p = state.path[0],
      from = state.pos;
    if (p[2] !== from[2]) {
      state.pos = p;
      state.path.shift();
      toast("Level change · " + sheets[p[2]]);
      break;
    }
    const d = distance(from, p);
    if (d < 0.03) {
      state.path.shift();
      continue;
    }
    const heading = direction(from, p);
    if (!pointer) {
      const diff = heading - state.yaw;
      state.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 7);
      const pitch =
        from[2] === "main" && from[0] < -12 ? 0.28 : target === "m7" ? 0.45 : target === "m10" ? 0.12 : 0.01;
      state.pitch += (pitch - state.pitch) * Math.min(1, dt * 4);
    }
    const amount = Math.min(step, d);
    const next = active.move(from, Math.cos(heading) * amount, Math.sin(heading) * amount);
    if (distance(next, from) < amount * 0.05) {
      stop();
      toast("Step around the obstacle to resume.");
      return;
    }
    state.pos = next;
    step -= amount;
  }
  if (state.path && !state.path.length) arrive();
}
let lastTick;
function tick(t) {
  const dt = lastTick ? Math.min(0.08, (t - lastTick) / 1000) : 0;
  lastTick = t;
  if (!openDialog()) {
    const held = (...codes) => (codes.some((code) => keys.has(code)) ? 1 : 0);
    const along = held("KeyW", "ArrowUp") - held("KeyS", "ArrowDown"),
      across = held("KeyD") - held("KeyA");
    const turn = held("ArrowRight") - held("ArrowLeft");
    if (along || across || turn) {
      state.yaw += turn * dt * 1.85;
      const c = Math.cos(state.yaw),
        s = Math.sin(state.yaw);
      const speed =
        ((held("ShiftLeft", "ShiftRight") ? 8 : level === "chapel" ? 1.65 : 3.25) * dt) /
        Math.max(1, Math.hypot(along, across));
      state.pos = active.move(state.pos, (along * c - across * s) * speed, (along * s + across * c) * speed);
      dirty = true;
    }
    if (state.path) {
      follow(dt);
      dirty = true;
    }
    if (dirty) render(t, !keys.size && !state.path);
  }
  requestAnimationFrame(tick);
}
function bind() {
  for (const b of document.querySelectorAll(".close")) b.onclick = () => b.closest("dialog").close();
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.onclose = () => {
      dirty = true;
      canvas.focus();
    };
    dialog.onclick = (e) => {
      if (e.target === dialog && !dialog.matches(":hover")) dialog.close();
    };
  }
  for (const dialog of document.querySelectorAll("dialog"))
    dialog.addEventListener("focusin", () => {
      keys.clear();
      pointer = null;
    });
  $("quick").onclick = () => $("highlights").showModal();
  $("about").onclick = () => $("info").showModal();
  $("guide").onclick = () =>
    level === "chapel" ? study("W15") : state.path ? stop() : suggestion ? travel(suggestion) : ui.open();
  $("tour").onclick = () => {
    $("highlights").close();
    startTour();
  };
  $("skip").onclick = () => {
    if (tourIndex < 0) return startAt(target);
    if (dwell > 0) return nextStop();
    state.pos = nodes[target];
    state.pitch = 0.11;
    arrive();
    dirty = true;
  };
  $("change").onclick = () => {
    if (level === "chapel") startAt("entry");
    else if (transfer) travel(transfer);
  };
  $("scope").textContent =
    "The index includes " +
    buildings.length +
    " campus map labels. " +
    Object.keys(stops).length +
    " have drawn passages. Floor numbers differ between building groups. Building 39 is shown before construction closures.";
  for (const [id, num, label] of highlights) {
    const b = document.createElement("button"),
      badge = document.createElement("span");
    badge.textContent = num;
    b.append(badge, document.createTextNode(label));
    b.onclick = () => {
      $("highlights").close();
      startAt(id);
    };
    $("stops").append(b);
  }
  $("share").onclick = async () => {
    const url = new URL(location.href);
    url.search = "";
    url.searchParams.set("stop", level === "chapel" ? "chapel" : network.nearest(state.pos).id);
    url.searchParams.set("look", [state.yaw, state.pitch].map((x) => x.toFixed(3)).join(","));
    if (state.pos[2] === "main" && state.pos[0] < -14) url.searchParams.set("stop", "entry");
    try {
      await navigator.clipboard.writeText(url.href);
      toast("Copied the nearest stop and camera angle");
    } catch {
      prompt("Copy the link to this stop", url.href);
    }
  };
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || openDialog()) return;
    if (!state.walkable) return;
    if (e.code === "KeyM") {
      ui.open();
      return;
    }
    if (e.code === "KeyH" && !e.repeat) {
      $("hud").hidden = !$("hud").hidden;
      dirty = true;
      return;
    }
    if (!/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)) return;
    e.preventDefault();
    if (!e.code.startsWith("Shift")) stop();
    keys.add(e.code);
  });
  addEventListener("keyup", (e) => {
    keys.delete(e.code);
    dirty = true;
  });
  addEventListener("blur", () => {
    keys.clear();
    pointer = null;
  });
  canvas.onpointerdown = (e) => {
    if (pointer) return;
    canvas.setPointerCapture(e.pointerId);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: state.yaw, pitch: state.pitch };
  };
  canvas.onpointermove = (e) => {
    if (pointer?.id !== e.pointerId) return;
    state.yaw = pointer.yaw - (e.clientX - pointer.x) * 0.005;
    state.pitch = clamp(pointer.pitch + (e.clientY - pointer.y) * 0.004, -1.45, 1.55);
    dirty = true;
  };
  canvas.onlostpointercapture = (e) => {
    if (pointer?.id === e.pointerId) pointer = null;
  };
  for (const b of document.querySelectorAll("[data-key]")) {
    b.onpointerdown = (e) => {
      stop();
      b.setPointerCapture(e.pointerId);
      keys.add(b.dataset.key);
    };
    b.onlostpointercapture = () => {
      keys.delete(b.dataset.key);
      dirty = true;
    };
    b.oncontextmenu = (e) => e.preventDefault();
  }
  addEventListener("resize", resize);
}

let chapel;
bind();
const context = canvas.getContext("webgl2", { antialias: true });
startAt(context ? params.get("stop") : "entry");
if (params.has("look")) {
  const [a, b] = params.get("look").split(",").map(Number);
  if (Number.isFinite(a) && Number.isFinite(b)) {
    state.yaw = a % (Math.PI * 2);
    state.pitch = clamp(b, -1.45, 1.55);
  }
}
if (context) {
  renderer = new T.WebGLRenderer({ canvas, context });
  state.walkable = true;
  draw = interior(plan, network, renderer);
  resize();
  render(0, true);
  $("loading").hidden = true;
  requestAnimationFrame(tick);
  if (params.has("plan")) ui.open();
  else if (params.has("tour")) startTour();
} else {
  $("loading").textContent = "3D needs WebGL 2. You can explore all six floor plans here.";
  $("guide").hidden = $("quick").hidden = $("mini").hidden = $("touch").hidden = true;
  ui.open();
}
