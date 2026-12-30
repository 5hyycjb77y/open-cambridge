// The park, paths, river, buildings and architectural studies have one
// implementation. Only the time trial needs a graded roadway and race gates.
import * as T from "three";
import route from "../walk/memorial-route.json" with { type: "json" };
import inventory from "../walk/memorial-park.json" with { type: "json" };
import { addParkSteps } from "./memorial-park.mjs";
import { addRiver } from "./memorial-river.mjs";
import { riverWater, isCharles } from "./memorial-water.mjs";
import { addLandmarks } from "./memorial-landmarks.mjs";
import { finishNow } from "./slices.mjs";
import { oneShotWorker } from "./one-shot-worker.mjs";
import { atlasBytes, layerBytes, paintAtlas, facadeAtlas, buildingFinish } from "./memorial-buildings-finish.mjs";
import { sectorPlan, sectorSteps } from "./memorial-buildings.mjs";
import { addPathsSteps, walkExclusions } from "./memorial-paths.mjs";
import { addWaterfrontSteps } from "./memorial-waterfront.mjs";
import { addBeachSteps } from "./magazine-beach.mjs";

export function riverPark(scene, flat = false) {
  const bank = new T.Group();
  finishNow(riverParkSteps(bank, flat));
  scene.add(bank);
  return bank;
}

// Walk builds a private bank over several frames. The time trial and
// circuit still use the same geometry in the synchronous entry point.
export function* riverParkSteps(bank, flat, decks, { boathouses, clearing, sails = true } = {}) {
  bank.name = "Cambridge waterfront";
  const park = yield* addParkSteps(bank, route, decks);
  bank.userData.autumn = park.userData.autumn;
  yield;
  yield* addPathsSteps(bank, route, undefined, flat, decks);
  yield;
  addRiver(bank, sails);
  yield;
  yield* addWaterfrontSteps(bank, route, { flat, boathouses, clearing });
  yield;
  yield* addBeachSteps(bank);
  return park;
}
const contains = (table) => {
  const set = new Set(table.map(([x, y]) => x + "/" + y));
  return ([x, y]) => set.has(x + "/" + y);
};
const planted = contains([...inventory.trees, ...walkExclusions]),
  lit = contains([...inventory.lamps, ...walkExclusions]);
// The park draws chain link around the pool. Keep the City's original
// runs in Geometry and when the waterfront is off, independently of the
// building studies. A revised survey should be reviewed before hiding it.
const poolFences = new Map([
  [3366, [
    -8737,-78395,-8855,-78066,-8891,-77979,-8929,-77905,-8888,-77881,
  ]],
  [12794, [
    -8939,-77789,-8913,-77836,-8875,-77902,-8663,-78266,-8642,-78291,-8609,-78312,
    -8576,-78326,-8530,-78339,-8396,-78268,-8114,-78109,-8077,-78077,-8048,-78027,
    -8040,-77951,-7889,-77861,-7967,-77718,-8126,-77811,-8186,-77731,-8199,-77716,
    -8244,-77678,-8281,-77654,-8342,-77629,-8444,-77596,-8526,-77594,-8624,-77612,
    -8718,-77658,-8941,-77790,-9051,-77599,-9315,-77155,-9550,-76751,-9645,-76582,
    -9880,-76179,-9696,-76068,-9120,-75749,-8982,-75984,
  ]],
]);
function keepFence([id, kind, , line]) {
  const expected = kind === "FENCE" && poolFences.get(id);
  return !expected || expected.length !== line.length || expected.some((value, i) => value !== line[i]);
}
export function localStreets(streets) {
  return {
    ...streets,
    perimeters: streets.perimeters?.fences
      ? { ...streets.perimeters, fences: streets.perimeters.fences.filter(keepFence) }
      : streets.perimeters,
    riverWater,
    isCharles,
    lights: (streets.lights || []).filter((p) => !lit(p)),
    trees: streets.trees.filter((p) => !planted(p)),
  };
}
// Bridges, islands and the eastern end of the Charles can be well
// beyond the Memorial Drive centerline. Index the outer water boundary
// once, in feet. Skip whole runs of shoreline for each camera sample.
export function riverDistance(water) {
  return shoreDistance(water.find(isCharles)?.[0]);
}

// Keep this separate from the Charles index. A view over a lake needs
// clear air without requesting river landmarks or Boston on the ground.
export function lakeDistance(water) {
  const shores = [];
  for (const poly of water) {
    if (isCharles(poly)) continue;
    const ring = poly[0];
    let area = 0;
    for (let i=0, j=ring.length-2; i<ring.length; j=i, i+=2)
      area += ring[j]*ring[i+1]-ring[j+1]*ring[i];
    // Twice area in square tenths of a foot. Exclude small garden ponds.
    if (Math.abs(area) >= 200 * 10 * 43560) shores.push(shoreDistance(ring));
  }
  return (x,y,limit) => {
    for (const distance of shores) limit = Math.min(limit, distance(x,y,limit));
    return limit;
  };
}

function shoreDistance(outer) {
  if (!outer) return () => Infinity;
  const ring = Float64Array.from(outer, v => v / 10), runs = [];
  for (let start = 0; start < ring.length; start += 128) {
    const end = Math.min(start + 128, ring.length), prev = start || ring.length;
    let l = ring[prev - 2], r = l, s = ring[prev - 1], n = s;
    for (let i = start; i < end; i += 2) {
      l = Math.min(l, ring[i]);
      r = Math.max(r, ring[i]);
      s = Math.min(s, ring[i + 1]);
      n = Math.max(n, ring[i + 1]);
    }
    runs.push({ l, r, s, n, start, end, prev });
  }
  return (x, y, limit) => {
    let inside = false, best = limit * limit;
    for (const run of runs) {
      const dx = Math.max(0, run.l - x, x - run.r), dy = Math.max(0, run.s - y, y - run.n);
      // Keep runs that can cross a ray to the east for the inside test.
      if (dx * dx + dy * dy >= best && (dy || x > run.r)) continue;
      let a = ring[run.prev - 2], b = ring[run.prev - 1];
      for (let i = run.start; i < run.end; i += 2) {
        const c = ring[i], d = ring[i + 1], u = c - a, v = d - b;
        if ((b > y) !== (d > y) && x < a + (y - b) * u / v) inside = !inside;
        const t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)));
        best = Math.min(best, (x - a - u * t) ** 2 + (y - b - v * t) ** 2);
        a = c;
        b = d;
      }
    }
    return inside ? 0 : Math.sqrt(best);
  };
}

export function nearMemorial(x, y, radius = 525) {
  return memorialDistance(x, y) < radius;
}
export function memorialDistance(x, y) {
  let best = Infinity;
  for (let i = 1; i < route.length; i++) {
    const [a, b] = route[i - 1],
      dx = route[i][0] - a,
      dy = route[i][1] - b;
    const k = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, (x - a - dx * k) ** 2 + (y - b - dy * k) ** 2);
  }
  return Math.sqrt(best);
}

// Load the detailed mesh cache only when entering the corridor. Walk can
// always show the original tiles, including if the optional layer is offline.
let loading, finish;
export function memorialRecords() {
  return (loading ??= fetch("walk/memorial-buildings.json?v=@@MEMORIAL@@", { signal: AbortSignal.timeout?.(8000) })
    .then((r) => {
      if (!r.ok) throw Error("Could not load the Memorial Drive buildings");
      return r.json();
    })
    .then((data) => new Map(data.map((b) => [b[0], b])))
    .catch((e) => {
      console.warn(e);
      loading = null;
      return null;
    }));
}
// The full circuit can prepare this shared texture while the clock is stopped.
// Walk continues to allocate it only after a successful waterfront lookup.
let atlas, paintJob;
const uploaded = new Set();
export function bankFinish(renderer) {
  if (!finish) {
    atlas = facadeAtlas();
    finish = buildingFinish(atlas);
    finish.userData.shared = true;
    renderer?.initTexture(atlas);
  }
  return finish;
}

// A first glimpse of the river can use just a few of the 42 one-megabyte
// finishes. Paint and upload only the new layers. Keep their original
// indices so the old and the incoming block can share one texture.
function* streetFinish(sectors, renderer, launch) {
  const missing = new Set();
  for (const sector of sectors.values())
    for (const id of sector.layer) if (!uploaded.has(id)) missing.add(id);
  if (!missing.size) return finish;
  const ids = [...missing].sort((a, b) => a - b);
  let pixels;
  if (launch && typeof OffscreenCanvas !== "undefined") {
    const key = ids.join(",");
    if (key !== paintJob?.key) paintJob = {
      key, run: oneShotWorker(data => data instanceof Uint8Array && data.byteLength === ids.length * layerBytes),
    };
    const pending = paintJob.run(() => launch(ids));
    if (pending) pixels = yield pending;
  }
  pixels ??= paintAtlas(undefined, ids);
  if (!finish) {
    atlas = facadeAtlas(new Uint8Array(atlasBytes));
    finish = buildingFinish(atlas);
    finish.userData.shared = true;
  }
  ids.forEach((id, i) => {
    atlas.image.data.set(pixels.subarray(i * layerBytes, (i + 1) * layerBytes), id * layerBytes);
    atlas.addLayerUpdate(id);
  });
  atlas.needsUpdate = true;
  renderer.initTexture(atlas);
  for (const id of ids) uploaded.add(id);
  yield;
  return finish;
}

export const courtBuildings = new Map([
  [17066, "668-1"],
  [17068, "668-2"],
  [17067, "668-3"],
  [17172, "668-4"],
  [17173, "668-10"],
]);

// The City lists the Great Dome peak for all five parts of the complex.
// In the illustrated skyline only the centre rises above the court wings.
// Match the main roof in campusSide() before the detailed block arrives.
export function courtWingHeight(b) {
  if (b[4] !== 17173 && courtBuildings.get(b[4]) === b[0]) return 62;
}

// Consecutive blocks share these fixed models, but the ground, picking
// and roof view may all mutate the active mesh. Retain only the original
// geometry and atlas until the last overlapping block is retired.
const drawings = new WeakMap();
function bankLandmarks(group, renderer, court, walker, avenueFront) {
  const cache = drawings.get(renderer) ?? { shapes: new Map(), users: 0 };
  const material = new T.MeshLambertMaterial({ vertexColors: true });
  function mount(key) {
    let template = cache.shapes.get(key);
    if (!template) {
      [template] = addLandmarks(new T.Group(), {
        court: key !== "walker", walker: key === "walker", avenueFront, map: cache.map,
      });
      cache.map = template.material.map;
      cache.shapes.set(key, template);
    }
    const mesh = new T.Mesh(template.geometry.clone(), material);
    mesh.name = template.name;
    mesh.position.copy(template.position);
    mesh.quaternion.copy(template.quaternion);
    mesh.receiveShadow = mesh.castShadow = true;
    mesh.userData = { ...template.userData };
    group.add(mesh);
  }
  if (court) mount(avenueFront ? "wings" : "court");
  if (walker) mount("walker");
  material.map = cache.map;
  material.userData.sharedMap = true;
  drawings.set(renderer, cache);
  cache.users++;
  function release() {
    material.removeEventListener("dispose", release);
    if (!--cache.users) {
      cache.map?.dispose();
      drawings.delete(renderer);
    }
  }
  material.addEventListener("dispose", release);
}

// The survey records are immutable. Consecutive blocks can share the
// unseated sector for the same records, in the same picking order.
// A renderer may raise and cut its own copy during terrain seating.
const bankShapes = new WeakMap();
function* prepareBank(selection, previous) {
  const { sectors, hasPavilion } = sectorPlan(selection);
  const last = bankShapes.get(previous), current = new Map();
  for (const [key, records] of sectors) {
    const cached = last?.get(key);
    if (cached && cached.hasPavilion === hasPavilion && cached.records.length === records.length &&
        records.every((r, i) => r === cached.records[i])) {
      current.set(key, cached);
      continue;
    }
    const steps = sectorSteps(route, records, hasPavilion);
    const batch = previous ? yield* steps : finishNow(steps);
    const geometry = batch.geometry();
    const rows = new Uint32Array(geometry.index.count / 3);
    batch.rows.forEach(([start, id], i) => rows.fill(id, start, batch.rows[i + 1]?.[0] ?? rows.length));
    current.set(key, {
      records, hasPavilion, geometry, rows, buildingRows: batch.rows,
      layer: new Set(geometry.attributes.surfaceIndex.array),
    });
    if (previous) yield;
  }
  return current;
}

export function illustrateBank(group, nearby, byRow, records, skip, reserved) {
  return finishNow(illustrateBankSteps(group, nearby, byRow, records, skip, reserved));
}

export function* illustrateBankSteps(group, nearby, byRow, records, skip, reserved = new Set(), renderer, launch, skylineCourt = false, previous) {
  const rows = new Set(),
    selection = [];
  const eligible = (b) => b && !skip.has(b[0]) && !reserved.has(b[4]);
  for (const b of nearby) {
    const data = records.get(b[4]);
    if (!data || data[7] !== b[0] || !eligible(b)) continue;
    rows.add(b[4]);
    selection.push(data);
  }
  if (selection.length) {
    const sectors = yield* prepareBank(selection, renderer && previous);
    if (renderer) bankShapes.set(group, sectors);
    const material = renderer ? yield* streetFinish(sectors, renderer, launch) : bankFinish();
    for (const sector of sectors.values()) {
      const mesh = new T.Mesh(renderer ? sector.geometry.clone() : sector.geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData.buildingRows = sector.buildingRows;
      mesh.userData.rows = sector.rows;
      group.add(mesh);
      if (previous) yield;
    }
  }
  // Building 1 has a separate Mass Ave facade. In the overlap keep the
  // other four wings, including the dome, with the waterfront model.
  const avenueFront = reserved.has(17066);
  const court =
    (skylineCourt || nearby.some((b) => courtBuildings.has(b[4]))) &&
    [...courtBuildings].every(([id, key]) => {
      const b = byRow.get(id);
      return b?.[0] === key && !skip.has(key) && (id === 17066 || !reserved.has(id));
    });
  if (court) for (const row of courtBuildings.keys()) if (!reserved.has(row)) rows.add(row);
  const walker = rows.has(3970) && byRow.get(3970)?.[0] === "668-50";
  if (court || walker) {
    if (renderer) bankLandmarks(group, renderer, court, walker, avenueFront);
    else addLandmarks(group, { court, walker, avenueFront });
  }
  return rows;
}
