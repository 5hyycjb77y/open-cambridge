import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { dataFile } from "../context.js";
import { shading } from "./shade.mjs";
import { sky } from "../finishes.js";
import { createLighting } from "../lighting.js";
import { makeGrounds } from "./grounds.mjs";
import { makeSection } from "./section.mjs";
import { createWidener, widenerSite } from "./widener.mjs";
import { createStata, stataSite } from "./stata.mjs";
import { environment } from "./skyline.mjs";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const harvard = params.get("site") === "harvard";
const key = harvard ? "harvard" : "mit",
  site = harvard ? widenerSite : stataSite;
const lot = harvard ? "F_759748_2961630" : "F_766725_2956445";
const title = harvard ? "Widener Library" : "Stata Center";
const Y = new T.Vector3(0, 1, 0);
const v = (x, y, z) => new T.Vector3(x, y, z);
const local = (p) => v(...p).applyAxisAngle(Y, site.yaw);
const views = harvard
  ? {
      yard: ["The Yard", [1, 1.75, 51], [0, 10.1, -1], 43],
      steps: ["Steps", [-10, 2.3, 27], [0, 10.4, -1], 54],
      roof: ["Rooftop", [-76, 70, 63], [0, 10, -33], 45],
    }
  : {
      court: ["Court", [-9, 51, -126], [-11, 16, -8], 41],
      vassar: ["Vassar St", [-39, 3, 76], [1, 16, 13], 50],
      roof: ["Rooftop", [85, 100, 103], [-9, 12, -6], 50],
      tunnels: ["Tunnels"],
    };
let view = Object.hasOwn(views, params.get("view")) ? params.get("view") : Object.keys(views)[0];
const tunnel = () => view === "tunnels";
let toast;
function notice(s) {
  clearTimeout(toast);
  $("notice").textContent = s;
  $("notice").hidden = false;
  toast = setTimeout(() => ($("notice").hidden = true), 2300);
}

function info() {
  $(key).setAttribute("aria-current", "page");
  $("heading").textContent = title;
  $("evidence").innerHTML = harvard
    ? '<p>Look south across Tercentenary Theatre toward the steps of Harvard’s Widener Library. The colonnade, brickwork and reading room windows are modeled from <a href="https://hollisarchives.lib.harvard.edu/catalog/hua22016" target="_blank" rel="noopener">Harvard references</a> and exterior photographs.</p><p>The city model for building 318-24 dates to April 2010. The viewer uses its position and height as a reference. Architectural details and landscaping are estimates.</p>'
    : '<p>The <a href="https://capitalprojects.mit.edu/node/34" target="_blank" rel="noopener">Ray and Maria Stata Center</a> opened in 2004. The model follows the city’s April 2018 survey of MIT Building 32. Its cladding, windows and terraces are illustrated.</p><p>The cutaway follows <a href="https://web.mit.edu/facilities/maps/mit_Tunnel_map.pdf" target="_blank" rel="noopener">MIT’s 2023 pedestrian tunnel map</a>. The west branch connects to Buildings 26 and 36. The east branch reaches 76. Select a label to zoom in or fade the shell to see the passages.</p><p>We show the floor 5 m below grade for clarity. Widths, depth and finishes are estimates. Check with MIT for current access.</p>';
  $("city").href = "../walk.html#" + lot + "~roof~row-" + site.row;
  $("baseline").href = "../baseline.html#lot=" + lot + "&row=" + site.row + "&dates=1";
  $("about").onclick = () => $("guide").showModal();
  $("guide").onclick = (e) => {
    if (e.target === $("guide")) {
      const rect = $("guide").getBoundingClientRect();
      if (e.clientX < rect.x || e.clientX > rect.right || e.clientY < rect.y || e.clientY > rect.bottom)
        $("guide").close();
    }
  };
  if (["day", "golden", "springAfterRain"].includes(params.get("light")))
    $("light").value = params.get("light");
  if (params.has("opacity")) $("opacity").value = params.get("opacity");
}

async function start() {
  info();
  $("loading").textContent = "Loading " + title + "…";
  const canvas = $("scene"),
    camera = new T.PerspectiveCamera(45, 1, 0.14, 1250);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const shaded = shading(renderer, camera);
  const controls = new OrbitControls(camera, canvas);
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.78;
  controls.minDistance = 7;
  controls.screenSpacePanning = false;
  const data = await dataFile(harvard ? "harvard.dat?v=@@harvard@@" : "mit.dat?v=@@mit@@");
  if (data.row !== site.row) throw Error("Site mismatch");
  const scene = new T.Scene(),
    surface = new T.Group();
  scene.background = new T.Color(0xcadfe8);
  const fog = new T.FogExp2(0xdce5e6, 0.0039);
  const sun = new T.DirectionalLight(),
    fill = new T.HemisphereLight();
  const dome = sky(scene);
  const lighting = createLighting(sun, fill, dome, fog, scene.background);
  sun.shadow.mapSize.setScalar(innerWidth < 650 ? 1536 : 3072);
  const span = harvard ? 71 : 90;
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near: 1,
    far: 600,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.038;
  sun.shadow.bias = -0.00014;
  scene.add(sun, sun.target, fill, surface);
  const reflection = harvard ? null : environment();
  let grounds, section;
  const pins = [];
  function above() {
    if (grounds) return;
    const building = harvard ? createWidener() : createStata();
    building.rotation.y = site.yaw;
    building.position.y = 0.108;
    grounds = makeGrounds(site, data, harvard);
    surface.add(grounds.group, building);
  }
  function below() {
    if (section) return;
    section = makeSection(site, data);
    scene.add(section.group);
    for (const { text, point } of section.labels) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "pin" + (text.startsWith("32") ? " primary" : "");
      el.setAttribute("aria-label", "Zoom to " + text);
      el.title = "Zoom to " + text;
      el.onclick = () => {
        const axis = camera.position.clone().sub(controls.target).normalize();
        controls.target.copy(point);
        // A low oblique look into the central branching passage.
        if (text.startsWith("32")) axis.set(-0.28, 0.62, 0.74).normalize();
        camera.position.copy(point).addScaledVector(axis, text.startsWith("32") ? 23 : 38);
        controls.update();
        invalidate();
      };
      $("labels").append(el);
      pins.push({ el, point, text });
    }
  }
  function illuminate() {
    const dark = tunnel(),
      look = $("light").value;
    if (dark) below();
    else above();
    lighting.set(look, false);
    surface.visible = !dark;
    dome.visible = !dark;
    scene.environment = dark ? null : reflection;
    scene.environmentIntensity = look === "golden" ? 0.52 : 0.75;
    renderer.shadowMap.enabled = sun.castShadow = !dark;
    renderer.shadowMap.needsUpdate = !dark;
    scene.fog = dark ? null : fog;
    if (section) {
      section.group.visible = dark;
      section.setGhost(+$("opacity").value);
    }
    if (dark) {
      scene.background.set(0x0f2430);
      sun.color.set(0xffe7c0);
      sun.intensity = 2.1;
      fill.color.set(0xe6f6ff);
      fill.groundColor.set(0xabbfc8);
      fill.intensity = 1.68;
      sun.target.position.set(0, 0, 0);
      sun.position.set(65, 155, 60);
    } else {
      fog.density = look === "springAfterRain" ? 0.0055 : 0.0027;
      lighting.tintTrees(grounds.trees);
      const face = harvard || view === "vassar" || view === "roof" ? 1 : -1;
      if (look === "day") {
        sun.intensity = harvard ? 2.86 : 2.62;
        fill.intensity = harvard ? 1.25 : 1.12;
        fill.groundColor.set(0xb1ac9e);
        fog.color.set(0xc6d5e0);
      }
      const direction = local(look === "golden" ? [-195, 87, face * 175] : [124, 182, face * 160]);
      sun.target.position.copy(local(harvard ? [0, 9, -26] : [-10, 15, 0]));
      sun.position.copy(direction).add(sun.target.position);
      const toSun = direction.normalize();
      lighting.windowSky.towardSun.value.copy(toSun);
      for (const child of grounds.trees.children) child.material.userData.crownSun?.copy(toSun);
    }
    invalidate();
  }
  function positionLabels() {
    const occupied = [];
    for (const { el, point, text } of pins) {
      const q = point.clone().project(camera);
      const x = ((q.x + 1) * innerWidth) / 2,
        y = ((1 - q.y) * innerHeight) / 2;
      const compact = innerWidth < 950;
      const msg = compact ? text.split(" · ")[0] : text;
      if (el.textContent !== msg) el.textContent = msg;
      const r = compact ? 20 : 55;
      const hide =
        q.z > 1 ||
        q.z < -1 ||
        x < r ||
        x > innerWidth - r ||
        y < 60 ||
        y > innerHeight - 45 ||
        occupied.some((p) => Math.abs(x - p[0]) < r * 2 && Math.abs(y - p[1]) < 38);
      el.hidden = hide;
      if (!hide) {
        el.style.left = x + "px";
        el.style.top = y + "px";
        occupied.push([x, y]);
      }
    }
  }
  let pending = false,
    custom = false;
  function invalidate() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(paint);
    }
  }
  function paint() {
    pending = false;
    // Keep the close-spaced plan and grid legible from a distant camera.
    camera.near = tunnel() ? Math.max(0.14, camera.position.distanceTo(controls.target) * 0.008) : 0.14;
    camera.updateProjectionMatrix();
    dome.position.copy(camera.position);
    if (!tunnel()) grounds.occlusion(camera, controls.target);
    if (tunnel()) renderer.render(scene, camera);
    else shaded(scene);
    if (tunnel()) positionLabels();
    document.documentElement.dataset.ready = "yes";
    $("cover").hidden = true;
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 650 ? 1.75 : 1.6));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  function frame() {
    const a = camera.aspect;
    if (tunnel()) {
      const portrait = a < 0.84;
      const angle = 0.43 + (portrait ? Math.PI / 2 : 0);
      const horizontal = portrait ? 0.5 : 0.64;
      const d = v(Math.sin(angle) * horizontal, 1, Math.cos(angle) * horizontal).normalize();
      const height = portrait ? Math.max(380, 150 / a) : Math.max(177, (innerWidth < 950 ? 334 : 310) / a);
      camera.fov = 36;
      controls.target.set(portrait ? 20 : 6, -4, portrait ? -1 : 6);
      camera.position.copy(controls.target).addScaledVector(d, height / (2 * Math.tan(Math.PI / 10)));
    } else {
      const [, eye, target, fov] = views[view];
      controls.target.copy(local(target));
      camera.position.copy(local(eye));
      const portrait = a < 1;
      camera.fov = portrait ? Math.min(82, fov * 1.64) : fov;
      if (portrait && view === "yard") {
        camera.position.copy(local([0, 1.75, 54]));
        camera.fov = 82;
      } else if (portrait && view === "court") {
        camera.fov = 74;
        camera.position.copy(local([-11, 52, -151]));
      } else if (portrait && view === "steps") {
        camera.position.copy(local([-4, 1.9, 27]));
        camera.fov = 78;
      } else if (portrait && view === "vassar") {
        camera.position.copy(local([-23, 2.4, 78]));
        controls.target.copy(local([-4, 14, 30]));
        camera.fov = 76;
      } else if (portrait && view === "roof") {
        camera.fov = 68;
        camera.position
          .sub(controls.target)
          .multiplyScalar(harvard ? 1.13 : 1.19)
          .add(controls.target);
      } else if (a < 1.52) {
        const factor = Math.max(
          1,
          ((1.52 / a) * Math.tan((fov * Math.PI) / 360)) / Math.tan((camera.fov * Math.PI) / 360),
        );
        camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
        if (eye[1] < 6) camera.position.y = eye[1];
      }
    }
    camera.updateProjectionMatrix();
    controls.update();
    custom = false;
    invalidate();
  }
  function url(copy = false) {
    const u = new URL(location.href);
    u.search = "";
    u.searchParams.set("site", key);
    u.searchParams.set("view", view);
    if ($("light").value !== "day") u.searchParams.set("light", $("light").value);
    if (tunnel() && $("opacity").value !== "32") u.searchParams.set("opacity", $("opacity").value);
    if (copy)
      u.searchParams.set(
        "camera",
        [...camera.position, ...controls.target, camera.fov].map((n) => n.toFixed(3)).join(","),
      );
    return u;
  }
  function select(name) {
    view = name;
    const dark = tunnel();
    document.body.classList.toggle("section", dark);
    $("labels").hidden = $("ghost").hidden = !dark;
    $("sun").hidden = dark;
    $("title").textContent = dark ? "Beneath Stata" : title;
    $("where").textContent = harvard
      ? "Harvard Yard"
      : dark
        ? "MIT · Pedestrian tunnels"
        : "MIT · Building 32";
    $("hint").textContent = dark
      ? "MIT map, 2023 · Depth illustrated"
      : "Drag to orbit · Scroll or pinch to zoom";
    document.title = $("title").textContent + " · Open Cambridge";
    for (const button of $("views").children)
      button.setAttribute("aria-pressed", String(button.dataset.name === view));
    controls.maxDistance = dark ? 690 : 335;
    controls.maxPolarAngle = dark ? 1.48 : 1.98;
    controls.minPolarAngle = 0.01;
    controls.maxTargetRadius = dark ? 156 : 108;
    controls.cursor.copy(dark ? v(0, -4, 0) : local(harvard ? [0, 9, -28] : [-12, 14, 0]));
    illuminate();
    frame();
    history.replaceState(null, "", url());
  }
  function zoom(scale) {
    camera.position.sub(controls.target).multiplyScalar(scale).add(controls.target);
    controls.update();
  }
  for (const [name, [label]] of Object.entries(views)) {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.dataset.name = name;
    btn.onclick = () => select(name);
    $("views").append(btn);
  }
  $("plus").onclick = () => zoom(0.81);
  $("minus").onclick = () => zoom(1 / 0.81);
  $("reset").onclick = () => select(view);
  $("hide").onclick = () => document.body.classList.toggle("clean");
  $("light").onchange = () => {
    illuminate();
    history.replaceState(null, "", url());
  };
  $("opacity").oninput = () => {
    section.setGhost(+$("opacity").value);
    history.replaceState(null, "", url());
    invalidate();
  };
  $("share").onclick = async () => {
    const link = url(true);
    history.replaceState(null, "", link);
    try {
      await navigator.clipboard.writeText(link.href);
      notice("View link copied");
    } catch {
      notice("Copy this view from the address bar");
    }
  };
  controls.addEventListener("change", () => {
    const floor = tunnel() ? -3.45 : 1.1;
    if (camera.position.y < floor) {
      camera.position.y = floor;
      camera.lookAt(controls.target);
    }
    custom = true;
    invalidate();
  });
  addEventListener("keydown", (e) => {
    if (
      $("guide").open ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      ["INPUT", "SELECT"].includes(e.target.tagName)
    )
      return;
    const k = e.key.toLowerCase();
    if (k === "r") select(view);
    else if (k === "h" || (k === "escape" && document.body.classList.contains("clean"))) $("hide").click();
    else if (k === "+" || k === "=") zoom(0.82);
    else if (k === "-") zoom(1 / 0.82);
    else if (k.startsWith("arrow")) {
      const delta = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      delta.theta += k === "arrowleft" ? 0.094 : k === "arrowright" ? -0.094 : 0;
      delta.phi += k === "arrowup" ? -0.07 : k === "arrowdown" ? 0.07 : 0;
      camera.position.setFromSpherical(delta.makeSafe()).add(controls.target);
      controls.update();
    } else return;
    e.preventDefault();
  });
  addEventListener("resize", () => {
    resize();
    if (!custom) frame();
    else invalidate();
  });
  resize();
  select(view);
  const saved = (params.get("camera") || "").split(",").map(Number);
  if (
    saved.length === 7 &&
    saved.every((x) => Number.isFinite(x) && Math.abs(x) < 900) &&
    saved[6] >= 25 &&
    saved[6] <= 85
  ) {
    camera.position.fromArray(saved);
    controls.target.fromArray(saved, 3);
    camera.fov = saved[6];
    camera.updateProjectionMatrix();
    controls.update();
    history.replaceState(null, "", url(true));
  }
}
start().catch((e) => {
  console.error(e);
  $("loading").textContent = "Campus view unavailable. Check WebGL and reload.";
});
