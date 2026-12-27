// A building block is much wider than the distance from the walker to a
// street tree. Keep the measured crowns in their own moving window. Only
// the small cells entering it need new geometry (and new GPU buffers).
import * as T from "three";
import { greenery, generateTreeSteps } from "./green.js";
import { canopyLight } from "./avenue-verge.mjs";
import { dispose, disposeMaterials } from "./dispose.js";
import { runSlices } from "./slices.mjs";
import { geometryJobs } from "./geometry-jobs.mjs";
import { uploadSteps } from "./walk-upload.mjs";

const margin = 36;
const refresh = 21;
const follow = margin - 3;
export const canopySizes = [32, 96, 448];
const grids = new WeakMap();
function grid(points) {
  if (grids.has(points)) return grids.get(points);
  const cells = new Map();
  for (const p of points) {
    const key = Math.floor(p[0] / (10 * canopySizes[0])) * 65536 + Math.floor(p[1] / (10 * canopySizes[0]));
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(p);
  }
  grids.set(points, cells);
  return cells;
}

export function canopyWindow(points, x, y, ranges, live) {
  const cells = grid(points), result = new Map(), center = new T.Vector2(x, y);
  for (let level = 0; level < canopySizes.length; level++) {
    const radius = ranges[level][1] + margin, edge = canopySizes[level], step = edge / canopySizes[0];
    for (let i = Math.floor((x - radius) / edge); i <= (x + radius) / edge; i++)
      for (let j = Math.floor((y - radius) / edge); j <= (y + radius) / edge; j++) {
        const dx = Math.max(0, i * edge - x, x - (i + 1) * edge);
        const dy = Math.max(0, j * edge - y, y - (j + 1) * edge);
        if (dx * dx + dy * dy > radius * radius) continue;
        const key = level + ":" + i + ":" + j;
        const existing = live?.get(key);
        if (existing) {
          if (existing.bounds.distanceToPoint(center) <= radius) result.set(key, existing);
          continue;
        }
        const rows = [];
        for (let a = i * step; a < (i + 1) * step; a++)
          for (let b = j * step; b < (j + 1) * step; b++) {
            const list = cells.get(a * 65536 + b);
            if (list) rows.push(...list);
          }
        if (rows.length) {
          const bounds = new T.Box2(), point = new T.Vector2();
          for (const p of rows) bounds.expandByPoint(point.set(p[0] / 10, p[1] / 10));
          if (bounds.distanceToPoint(center) <= radius) result.set(key, { level, rows, bounds });
        }
      }
  }
  return result;
}

const generate = geometryJobs(
  () => new Worker("walk/tree-worker.js?v=@@WORKER@@"),
  (result, input) => result.patches?.length === input.patches.length &&
    result.patches.every(p => p.wood && p.leaves),
);
let serial = 0;

// Complementary screen-door masks let the three levels of a tree exchange
// coverage gradually without depth sorting translucent leaves. The middle
// level supplies stable shadows, even while walking through a transition.
function blend(mesh, level, ranges, eye) {
  const from = ranges[level - 1] ?? [-2, -1], to = ranges[level];
  const material = mesh.material, compile = material.onBeforeCompile;
  mesh.castShadow = level === 1;
  const key = material.customProgramCacheKey() + "-walk";
  material.customProgramCacheKey = () => key;
  mesh.userData.canopy = { from, to, eye };
  material.onBeforeCompile = (shader) => {
    compile(shader);
    shader.uniforms.treeEye = { value: eye };
    shader.uniforms.treeBand = { value: new T.Vector4(...from, ...to) };
    const vary = "varying vec2 treeCoverage;\n";
    shader.vertexShader = vary + "attribute vec2 treeRoot; uniform vec2 treeEye; uniform vec4 treeBand;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        float treeDistance = distance(treeRoot, treeEye);
        treeCoverage = smoothstep(treeBand.xz, treeBand.yw, vec2(treeDistance));`)
      .replace("#include <project_vertex>", `
        #include <project_vertex>
        // Reject entire invisible crowns before paying for leaf fragments.
        if (treeCoverage.x <= treeCoverage.y) gl_Position = vec4(2., 2., 2., 1.);`);
    shader.fragmentShader = vary + shader.fragmentShader.replace("#include <clipping_planes_fragment>", `
      #include <clipping_planes_fragment>
      float screen = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      if (screen >= treeCoverage.x || screen < treeCoverage.y) discard;`);
  };
}

export function streetCanopy(points, describe, compact) {
  const ranges = compact ? [[32, 58], [113, 165], [555, 730]] : [[48, 78], [148, 209], [720, 1050]];
  const eye = new T.Vector2(), here = new T.Vector2(), last = new T.Vector2();
  let live = new Map(), center, pending = false, jump = false;
  function* prepare(group, x, y, terrain, renderer) {
    const wanted = canopyWindow(points, x, y, ranges, live);
    const fresh = [...wanted].filter(([key]) => !live.has(key));
    const patches = fresh.map(([, { rows, level }]) => rows.map(p => {
      const tree = describe(p, level);
      if (terrain.enabled) tree[8] = terrain.elevationAt(tree[0], -tree[1]);
      return tree;
    }));
    const request = renderer && fresh.length && generate(++serial, { patches });
    const data = request ? yield request : null;
    const next = new Map();
    for (const [key] of wanted) if (live.has(key)) next.set(key, live.get(key));
    for (const [i, [key, { level, bounds }]] of fresh.entries()) {
      const buffers = data?.patches[i] ?? (yield* generateTreeSteps(T, patches[i], 0, true, true));
      const n = group.children.length;
      greenery(T, group, 0, { castShadows: true }).finish(buffers);
      next.set(key, { level, bounds, meshes: group.children.slice(n) });
      yield;
    }
    canopyLight(group);
    for (const [key] of fresh) {
      const { level, meshes } = next.get(key);
      for (const mesh of meshes) {
        blend(mesh, level, ranges, eye);
        mesh.geometry.computeBoundingSphere();
      }
      yield;
    }
    return next;
  }
  // Patches at one level can share both uniforms and a shader binding.
  // Only share at publication. An unfinished patch must remain safe to
  // dispose independently when a different location wins the race.
  function adopt(next) {
    const retired = new Set(), retained = new Map();
    for (const [key, { meshes }] of live)
      if (!next.has(key)) for (const mesh of meshes) dispose(mesh, retired);
    for (const { level, meshes } of next.values()) for (const mesh of meshes) {
      const key = 2 * level + Number(!!mesh.material.userData.crownSun);
      const shared = retained.get(key);
      if (!shared) retained.set(key, mesh.material);
      else if (shared !== mesh.material) {
        retired.add(mesh.material);
        mesh.material = shared;
      }
    }
    for (const material of retained.values()) retired.delete(material);
    disposeMaterials(retired);
    live = next;
  }
  function attach(group) {
    for (const { meshes } of live.values()) for (const mesh of meshes) group.add(mesh);
  }
  function* initial(group, x, y, terrain, renderer) {
    const temp = new T.Group();
    try {
      adopt(yield* prepare(temp, x, y, terrain, renderer));
      attach(group);
      center = [x, y];
      eye.set(x, -y);
      last.set(x, y);
    } finally {
      dispose(temp);
    }
  }
  async function extend(x, y, terrain, renderer, current, publish) {
    pending = true;
    const temp = new T.Group();
    try {
      function* refill() {
        const patches = yield* prepare(temp, x, y, terrain, renderer);
        if (renderer) yield* uploadSteps(renderer, [temp]);
        return patches;
      }
      const next = await runSlices(refill(), current, undefined, 3);
      if (!next || !current()) return;
      const group = publish(temp);
      adopt(next);
      center = [x, y];
      if (temp.children.length) group.add(...temp.children.slice());
    } finally {
      pending = false;
      dispose(temp);
    }
  }
  // Several 28 ft taps may arrive before the previous refill finishes.
  // Check the last complete window, not the length of the last tap.
  function stepTo(x, y) {
    jump = Math.hypot(x - center[0], y - center[1]) > follow;
  }
  function move(x, y, terrain, renderer, current, publish) {
    const dx = x - center[0], dy = y - center[1], d = Math.hypot(dx, dy);
    // A jump, fast vehicle or a slow worker must not outrun the detail
    // already available. Keep drawing the previous crowns until ready.
    // On a discontinuous location fix, don't flash the wrong neighborhood
    // for one frame. Ordinary steps and rides keep drawing during refill.
    if (Math.hypot(x - last.x, y - last.y) > 112) jump = true;
    last.set(x, y);
    if (d <= follow) jump = false;
    const k = d > follow ? follow / d : 1;
    eye.set(center[0] + k * dx, -center[1] - k * dy);
    // Skip entire cells outside the blend. Retain the middle layer for
    // the cached shadow map, including trees behind the camera.
    here.set(eye.x, -eye.y);
    for (const { level, bounds, meshes } of live.values()) {
      if (level === 1) continue;
      const visible = bounds.distanceToPoint(here) < ranges[level][1] + 1;
      for (const mesh of meshes) mesh.visible = visible;
    }
    if (d >= refresh && !pending) return extend(x, y, terrain, renderer, current, publish);
  }
  return { points, initial, attach, move, stepTo, get center() { return center; }, get jumping() { return jump; } };
}
