import { sheets, distance, clamp } from "./navigation.mjs";
const $ = (id) => document.getElementById(id);
const levels = Object.keys(sheets);
import studies from "./studies.json" with { type: "json" };
import { interiors, byCode } from "./places.mjs";
export const codes = Object.keys(studies).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
export function study(id) {
  const i = codes.indexOf(id);
  const step = (delta) => study(codes[(i + codes.length + delta) % codes.length]);
  $("previous").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  $("counter").textContent = i + 1 + " / " + codes.length;
  $("study").onkeydown = (e) => {
    if ($("plate").classList.contains("large")) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  $("enterRoom").hidden = !byCode.has(id) || !$("scene").getContext("webgl2");
  $("enterRoom").dataset.id = byCode.get(id) ?? "";
  const url = document.getElementById("drawing-" + id)?.href ?? id + ".svg";
  $("studyTitle").textContent = id + " · " + studies[id];
  $("plate").alt = "Interior drawing of " + studies[id];
  $("plate").src = url;
  $("download").href = url;
  $("download").download = id + ".svg";
  const size = (large) => {
    $("plate").classList.toggle("large", large);
    $("detail").textContent = large ? "Fit to screen" : "Enlarge";
  };
  size(false);
  $("detail").onclick = () => size(!$("plate").classList.contains("large"));
  if (!$("study").open) $("study").showModal();
  $("paper").scrollTo(0, 0);
}
const active = (el, v) => el.setAttribute("aria-current", String(v));

export function plans(plan, buildings, network, state, travel) {
  const { nodes, stops, edges } = plan,
    map = $("map"),
    directory = $("directory");
  const find = (id) => buildings.find((b) => b.id === id);
  const order = [
    ...buildings.filter((b) => stops[b.id]),
    ...buildings.filter((b) => !stops[b.id] && studies[b.id]),
    ...buildings.filter((b) => !stops[b.id] && !studies[b.id]),
  ];
  $("enterRoom").onclick = () => {
    for (const modal of document.querySelectorAll("dialog[open]")) modal.close();
    travel($("enterRoom").dataset.id, true);
  };
  $("browse").onclick = () => {
    $("gallery").showModal();
    $("filter").value = "";
    filter();
  };
  function filter() {
    const q = $("filter").value.toLowerCase().trim();
    let count = 0;
    for (const b of $("drawings").children) {
      b.hidden = !b.dataset.text.includes(q);
      if (!b.hidden) count++;
    }
    $("found").textContent = count
      ? count + " of " + codes.length + " building drawings"
      : "No match · Try a building number or shorter name";
    $("drawings").scrollTop = 0;
  }
  $("filter").oninput = filter;
  for (const key of codes) {
    const label = studies[key];
    const b = document.createElement("button");
    b.dataset.text = [key, label, find(key).name, "building " + key].join(" ").toLowerCase();
    const badge = document.createElement("span");
    badge.textContent = key;
    b.append(badge, document.createTextNode(label));
    b.onclick = () => study(key);
    $("drawings").append(b);
  }
  const changes = new Set(edges.filter((e) => e[2] === "link").flatMap(([a, b]) => [a, b]));
  let level,
    selected,
    target,
    path,
    center,
    zoom = 1,
    marks = [];
  const options = (id) => levels.filter((k) => stops[id]?.[k]);
  for (const k of levels) $("levels").add(new Option(sheets[k], k));

  function draw(canvas, small) {
    const ctx = canvas.getContext("2d"),
      W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    const dpi = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpi) || canvas.height !== Math.round(H * dpi)) {
      canvas.width = Math.round(W * dpi);
      canvas.height = Math.round(H * dpi);
    }
    const { pos, yaw } = state,
      k = small ? pos[2] : level;
    const pairs = network.pairs[k];
    const [cx, cz] = small ? pos : center;
    const scale = small ? W / 143 : zoom;
    const xy = ([x, z]) => [W / 2 + (x - cx) * scale, H / 2 + (z - cz) * scale];
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    ctx.fillStyle = "#102b33";
    ctx.fillRect(0, 0, W, H);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const poly of plan.footprints) {
      ctx.beginPath();
      for (const ring of poly.rings) {
        ring.forEach((p, i) => (i ? ctx.lineTo(...xy(p)) : ctx.moveTo(...xy(p))));
        ctx.closePath();
      }
      ctx.fillStyle = "#1b3c45";
      ctx.strokeStyle = "#34545d";
      ctx.lineWidth = 0.8;
      ctx.fill("evenodd");
      ctx.stroke();
    }
    const lines = (segments, col, width, dashes = []) => {
      ctx.beginPath();
      for (const [a, b] of segments) {
        ctx.moveTo(...xy(a));
        ctx.lineTo(...xy(b));
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.setLineDash(dashes);
      ctx.stroke();
      ctx.setLineDash([]);
    };
    const runs = pairs.map(([a, b]) => [nodes[a], nodes[b]]);
    const thick = clamp(scale * 3.4, small ? 3.5 : 2.5, 18);
    lines(runs, "#091e26", thick + 2);
    lines(runs, k === "lower" ? "#edb560" : "#91d2ca", thick);
    if (k === "main")
      for (const [id, room] of Object.entries(plan.rooms)) {
        const p = nodes[id],
          [x, y] = xy([p[0], p[1] - room.corridorZ]);
        ctx.fillStyle = "#91d2ca";
        ctx.fillRect(
          x - (room.width * scale) / 2,
          y - (room.length * scale) / 2,
          room.width * scale,
          room.length * scale,
        );
      }
    const trail = small ? state.path : path;
    if (trail) {
      const route = [pos, ...trail],
        pairs = route
          .slice(1)
          .map((p, i) => [route[i], p])
          .filter(([a, b]) => a[2] === k && b[2] === k);
      lines(pairs, "#134647", 4);
      lines(pairs, "#fffcef", 3, [3, 5]);
    }
    if (!small) {
      for (const key of changes)
        if (nodes[key][2] === k) {
          const [x, y] = xy(nodes[key]);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = "#173842";
          ctx.fillRect(-4, -4, 8, 8);
          ctx.strokeStyle = "#ffdc8c";
          ctx.lineWidth = 1.6;
          ctx.strokeRect(-4, -4, 8, 8);
          ctx.restore();
        }
      marks = [];
    }
    const labels = [];
    for (const id of Object.keys(stops).sort((a, b) => Number(b === selected) - Number(a === selected))) {
      const key = stops[id][k];
      if (!key) continue;
      const [x, y] = xy(nodes[key]);
      if (x < -5 || x > W + 5 || y < -5 || y > H + 5) continue;
      const on = !small && id === selected,
        size = small ? 11 : clamp(zoom * 6.4, 11, 15);
      ctx.font = "bold " + size + "px Helvetica, Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const w = ctx.measureText(id).width + 9,
        h = size + 7;
      const offsets = small ? [-17, 17] : [-15, 15, -30, 30, 0];
      const t = offsets.find(
        (d) =>
          y + d > h / 2 &&
          y + d < H - h / 2 &&
          !labels.some(([a, b, r]) => Math.abs(a - x) < (w + r) / 2 + 1 && Math.abs(b - y - d) < h + 1),
      );
      if (t === undefined && !on) continue;
      const v = y + (t || 0);
      labels.push([x, v, w]);
      if (!small) marks.push([x, v, id], [x, y, id]);
      ctx.strokeStyle = "#acc4bd";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, v);
      ctx.stroke();
      ctx.fillStyle = on ? "#ffdb85" : "#faf7e9";
      ctx.beginPath();
      ctx.roundRect(x - w / 2, v - h / 2, w, h, 4);
      ctx.fill();
      ctx.fillStyle = "#142f37";
      ctx.fillText(id, x, v + 0.5);
    }
    if (pos[2] === k) {
      ctx.save();
      ctx.translate(...xy(pos));
      ctx.rotate(yaw);
      ctx.fillStyle = "#ffc04766";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 29, -0.59, 0.59);
      ctx.fill();
      ctx.strokeStyle = "#fffbe8";
      ctx.lineWidth = 2;
      ctx.fillStyle = "#ec6b3e";
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-6, -6);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-6, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (!small) {
      const bar = zoom > 2 ? 25 : zoom > 1 ? 50 : 100;
      const x = W - 18 - bar * zoom;
      if (W > 460) {
        ctx.strokeStyle = "#c4d5cb";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, H - 23);
        ctx.lineTo(x, H - 18);
        ctx.lineTo(W - 18, H - 18);
        ctx.lineTo(W - 18, H - 23);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "12px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("≈ " + bar + " m", x + (bar * zoom) / 2, H - 33);
      }
    }
  }

  function fit() {
    const points = Object.values(nodes).filter((p) => p[2] === level);
    const [a, b] = [0, 1].map((i) => Math.min(...points.map((p) => p[i])));
    const [u, v] = [0, 1].map((i) => Math.max(...points.map((p) => p[i])));
    zoom = Math.min((map.clientWidth - 56) / (u - a), (map.clientHeight - 117) / (v - b));
    zoom = Math.max(0.1, zoom);
    center = [(a + u) / 2, (b + v) / 2 - 14 / zoom];
  }
  function show(id, k) {
    $("target").hidden = false;
    selected = id;
    const floors = options(id);
    if (floors.length) {
      const next = k || (floors.includes(level) ? level : floors.includes("main") ? "main" : floors[0]);
      if (level !== next) {
        level = next;
        fit();
      }
      target = stops[id][level];
      const [x, y] = nodes[target];
      if (
        Math.abs(center[0] - x) * zoom > map.clientWidth * 0.49 ||
        Math.abs(center[1] - y) * zoom > map.clientHeight * 0.47
      )
        center = [x, y];
    } else target = null;
    $("levels").value = level;
    path = target && !Object.hasOwn(interiors, state.pos[2]) && network.route(state.pos, target);
    const separate = !!studies[id] && !target;
    $("sheet").hidden = !studies[id];
    $("sheet").textContent = studies[id] + " ↗";
    $("sheet").onclick = () => study(id);
    $("target").querySelector("strong").textContent = id + " · " + find(id).name;
    $("floors").replaceChildren(
      ...floors.map((f) => {
        const b = document.createElement("button");
        b.textContent = sheets[f];
        b.onclick = () => show(id, f);
        active(b, level === f);
        return b;
      }),
    );
    $("official").href = "https://whereis.mit.edu/?go=" + id;
    $("message").textContent = !target
      ? "No interior drawn yet. A public diagram or dated photo would help."
      : !path
        ? "Separate passage. No drawn connection from here."
        : "About " +
          Math.round(
            path.reduce((sum, p, i) => {
              const q = i ? path[i - 1] : state.pos;
              return sum + (p[2] === q[2] ? distance(p, q) : 0);
            }, 0),
          ) +
          " m of drawn passage";
    if (id === "39")
      $("message").textContent = "2023 plan · Adjoining entrances closed during 2026 construction.";
    if (separate)
      $("message").textContent = byCode.has(id)
        ? "Separate 3D study and plan · No passage drawn"
        : "Visitor drawings only · No passage drawn";
    $("follow").hidden = !target;
    $("jump").hidden = !target && !byCode.has(id);
    $("jump").textContent = byCode.has(id) ? "Enter space" : "Start here";
    $("follow").disabled = !path || !state.walkable;
    $("jump").disabled = (!target && !byCode.has(id)) || !state.walkable;
    for (const b of $("results").children) active(b, b.dataset.id === id);
    draw(map, false);
  }
  function list() {
    const q = $("search").value.trim().toLowerCase();
    const matches = order.filter((b) =>
      [b.name, studies[b.id] || "", "building " + b.id, b.id].some((v) => v.toLowerCase().includes(q)),
    );
    if (q) matches.sort((a, b) => Number(b.id.toLowerCase() === q) - Number(a.id.toLowerCase() === q));
    $("count").textContent = q
      ? matches.length + " matches"
      : Object.keys(stops).length + " with passages · " + buildings.length + " indexed";
    $("results").replaceChildren(
      ...matches.map(({ id, name }) => {
        const b = document.createElement("button"),
          badge = document.createElement("span");
        b.dataset.id = id;
        badge.textContent = id;
        b.append(badge, document.createTextNode(name));
        if (!stops[id] && !studies[id]) b.className = "missing";
        b.onclick = () => show(id);
        active(b, selected === id);
        return b;
      }),
    );
    if (q && matches.length) show(matches[0].id);
    $("target").hidden = !matches.length;
    if (!matches.length) {
      path = null;
      draw(map, false);
    }
  }
  function open() {
    const place = interiors[state.pos[2]];
    level = place ? "main" : state.pos[2];
    $("search").value = "";
    directory.showModal();
    fit();
    list();
    if (place) return show(place.code);
    const id = network.nearest(state.pos).building;
    show(stops[id]?.[level] ? id : order.find((b) => stops[b.id]?.[level]).id);
  }
  $("plans").onclick = $("mini").onclick = open;
  $("all").onclick = () => {
    $("highlights").close();
    open();
  };
  $("search").oninput = () => {
    list();
    $("results").scrollTop = 0;
  };
  $("levels").onchange = () => {
    level = $("levels").value;
    fit();
    $("search").value = "";
    list();
    show(stops[selected]?.[level] ? selected : order.find((b) => stops[b.id]?.[level]).id);
  };
  for (const id of ["follow", "jump"])
    $(id).onclick = () => {
      directory.close();
      travel(byCode.get(selected) ?? target, id === "jump");
    };
  function scale(ratio) {
    zoom = clamp(zoom * ratio, 0.1, 15);
    draw(map, false);
  }
  $("zoom").onclick = (e) => {
    if (e.target.tagName !== "BUTTON") return;
    if (e.target.textContent === "Fit") {
      fit();
      draw(map, false);
    } else scale(e.target.textContent === "+" ? 1.5 : 1 / 1.5);
  };
  map.onwheel = (e) => {
    e.preventDefault();
    scale(e.deltaY < 0 ? 1.2 : 1 / 1.2);
  };
  let drag;
  map.onpointerdown = (e) => {
    map.setPointerCapture(e.pointerId);
    drag = { x: e.offsetX, y: e.offsetY, center };
  };
  map.onpointermove = (e) => {
    if (!drag) return;
    center = [drag.center[0] - (e.offsetX - drag.x) / zoom, drag.center[1] - (e.offsetY - drag.y) / zoom];
    draw(map, false);
  };
  map.onpointercancel = () => (drag = null);
  map.onpointerup = (e) => {
    if (!drag) return;
    const p = [e.offsetX, e.offsetY],
      hit = marks.slice().sort((a, b) => distance(p, a) - distance(p, b))[0];
    if (hit && distance(hit, p) < 22 && distance(p, [drag.x, drag.y]) < 6) show(hit[2]);
    drag = null;
  };
  window.addEventListener("resize", () => {
    if (directory.open) {
      fit();
      draw(map, false);
    }
  });
  return { open, mini: () => draw($("locator"), true) };
}
