// Pilot page: earlier Walk trees beside trees grown from the inventory and lidar.
// Both halves use green.js materials. See tree-models/README.md to rebuild.
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { greenery } from "./green.js";
import { treeIndex } from "./tree-records.mjs";
import { treeSize, habitFor } from "./tree-growth.mjs";
import { treeBuffers } from "./tree-mesh.mjs";

const $ = (id) => document.getElementById(id);

async function main() {
  const [data, bytes] = await Promise.all([
    fetch("pilot.json").then((r) => r.json()),
    fetch("pilot-points.bin").then((r) => r.arrayBuffer()),
  ]);
  const [e0, n0, e1, n1] = data.box, E = (e0 + e1) / 2, N = (n0 + n1) / 2;
  // Resolve the earlier crown form through the same lookup that Walk uses.
  const spots = data.trees.map((t) => [Math.round(t.e * 10), Math.round(t.n * 10), t.dbh]);
  const forms = treeIndex(spots, { names: data.trees.map((t) => t.name), records: spots.map((p, i) => [...p, i, "", i]) });
  const items = data.trees.map((t, i) => ({
    t, x: t.e - E, z: N - t.n, seed: t.row, scientific: t.name[2],
    size: treeSize(t, data.curves), habit: habitFor(t.name[2]), form: forms.get(spots[i])?.[0] || "",
  }));

  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.setScissorTest(true);
  $("view").append(renderer.domElement);
  const stage = () => {
    const scene = new T.Scene(), sun = new T.DirectionalLight(0xfff1d8, 2.4);
    scene.background = new T.Color(0xdfe7ea);
    sun.position.set(410, 300, 180).multiplyScalar(1.6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, { left: -600, right: 600, top: 600, bottom: -600, far: 2000 });
    const ground = new T.Mesh(new T.PlaneGeometry(6000, 6000), new T.MeshLambertMaterial({ color: 0xc3c4b6 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    const group = new T.Group();
    scene.add(new T.HemisphereLight(0xeaf2ff, 0x8a8470, 1.7), sun, ground, group);
    return { scene, group };
  };
  const before = stage(), after = stage();

  const p = new Int16Array(bytes), rows = new Uint16Array(bytes);
  const dots = new T.PointsMaterial({ size: 0.7, color: 0xb3261e });
  function returns(row) {
    const xyz = [];
    for (let i = 0; i < p.length; i += 4)
      if (row ? rows[i + 3] === row : rows[i + 3]) xyz.push(p[i] / 10, p[i + 2] / 10, -p[i + 1] / 10);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    const cloud = new T.Points(g, dots);
    cloud.name = "lidar";
    return cloud;
  }
  function fill(shown, row) {
    for (const { group } of [before, after]) {
      for (const m of [...group.children]) {
        m.geometry.dispose();
        if (m.material !== dots) m.material.dispose(); // Leaf and bark textures stay shared.
        group.remove(m);
      }
      group.add(returns(row));
    }
    const old = greenery(T, before.group, 0, { castShadows: true });
    for (const i of shown) old.tree(i.x, i.z, i.t.dbh || 11, false, i.form, i.t.row);
    old.finish();
    greenery(T, after.group, 0, { castShadows: true }).finish(treeBuffers(shown));
  }

  const camera = new T.PerspectiveCamera(38, 1, 1, 5000);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.maxPolarAngle = 1.56;
  function draw() {
    const w = $("view").clientWidth, h = $("view").clientHeight, stack = w < 640;
    const pw = stack ? w : w / 2, ph = stack ? h / 2 : h;
    camera.aspect = pw / ph;
    camera.updateProjectionMatrix();
    for (const [scene, x, y] of [[before.scene, 0, stack ? ph : 0], [after.scene, stack ? 0 : pw, 0]]) {
      renderer.setViewport(x, y, pw, ph);
      renderer.setScissor(x, y, pw, ph);
      renderer.render(scene, camera);
    }
  }
  orbit.addEventListener("change", draw);
  function show() {
    for (const { group } of [before, after])
      for (const m of group.children) m.visible = m.name === "lidar" ? $("points").checked : m.name.includes("foliage") ? $("leaves").checked : true;
    draw();
  }
  $("leaves").addEventListener("change", show);
  $("points").addEventListener("change", show);
  for (const { t } of items.slice().sort((a, b) => b.size.height - a.size.height)) {
    const o = document.createElement("option");
    o.value = t.row;
    o.textContent = `${t.name[1] || t.name[0] || "Not recorded"}, ${t.dbh || "?"} in${t.source === "lidar" ? "" : " (estimated)"}`;
    $("tree").append(o);
  }
  function pick() {
    const item = items.find((i) => i.t.row === +$("tree").value);
    if (item) {
      const { t, size } = item, h = size.height, far = Math.max(h, Math.max(...size.spread) * 2.2);
      fill([item], t.row);
      orbit.target.set(item.x, h * 0.5, item.z);
      camera.position.set(item.x + far * 0.6, h * 0.42, item.z + far * 1.75);
      const trunk = t.dbh > 0 ? `${t.dbh} in` : "unrecorded";
      const source = t.source === "lidar" ? "from 2021 lidar"
        : t.dbh > 0 ? "estimated from trunk diameter" : "estimated using an assumed 2 in trunk";
      $("fact").textContent = `${t.name[1] || t.name[0] || "Species not recorded"} · inventory row ${t.row} · trunk ${trunk} · ${h.toFixed(0)} ft tall, ${source}`;
    } else {
      fill(items, 0);
      orbit.target.set(20, 15, 20);
      camera.position.set(-90, 170, 420);
      $("fact").textContent = `${items.length} trees · ${items.filter((i) => i.t.source === "lidar").length} from lidar, the rest estimated`;
    }
    orbit.update();
    show();
  }
  $("tree").addEventListener("change", pick);
  const fit = () => { renderer.setSize($("view").clientWidth, $("view").clientHeight); draw(); };
  addEventListener("resize", fit);
  const asked = new URLSearchParams(location.search);
  if (asked.has("row")) $("tree").value = asked.get("row");
  for (const id of ["leaves", "points"]) if (asked.has(id)) $(id).checked = asked.get(id) === "1";
  fit();
  pick();
}
main().catch((e) => { $("fact").textContent = `Could not load the pilot: ${e.message}`; });
