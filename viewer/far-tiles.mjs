// Keep distant buildings and tree instances near the viewer. Visibility
// still uses the full, exact camera range. Only the work ahead is buffered.
import { runSlices } from "./slices.mjs";

const TILE = 2600;
const BUFFER = TILE / 4;

function distance(tile, x, y) {
  const dx = Math.max(0, Math.abs(x - tile.x) - TILE / 2);
  const dy = Math.max(0, Math.abs(y - tile.y) - TILE / 2);
  return Math.hypot(dx, dy);
}

// Per-tile building buffers and tree instances are disposable. A single
// crown, materials and the hidden-row table serve the whole city.
function release(meshes) {
  for (const mesh of meshes) {
    mesh.removeFromParent();
    if (mesh.isInstancedMesh) mesh.dispose();
    // High detail clones the crown and attaches per-tile attributes.
    if (!mesh.isInstancedMesh || mesh.geometry.hasAttribute("crownRoot")) mesh.geometry.dispose();
  }
  meshes.length = 0;
}

export function* farTiles({ group, buildings, trees, from, range, settings, draw, onChange, eye, tint, hide }) {
  const tiles = new Map();
  function at(x, y) {
    const i = Math.floor(x / TILE), j = Math.floor(y / TILE);
    const key = i + "," + j;
    if (!tiles.has(key)) tiles.set(key, {
      x: (i + .5) * TILE, y: (j + .5) * TILE,
      buildings: [], trees: [], meshes: [],
    });
    return tiles.get(key);
  }
  // The first view can set its range and hidden rows before the spatial
  // index has finished. Cameras share the same nearest-first queue.
  let [east, north] = from, reach = range;
  eye.set(east, -north);
  let centerX, centerY, radius, indexed = false, working = true, paused = false;
  let queue = [], replacement = null;
  // During a redraw "style" belongs to the work in progress. "displayed"
  // always describes the last complete set of meshes in the scene.
  let revision = 0, style = settings(), displayed = style;
  const city = {
    tiles: [],
    hide,
    tint,
    see(x, y, range) {
      if (east !== x || north !== y || reach !== range) {
        eye.set(x, -y);
        east = x;
        north = y;
        reach = range;
        // Keep visibility exact even on a turn or a small step.
        for (const tile of city.tiles) {
          const visible = distance(tile, x, y) < range;
          for (const mesh of tile.meshes) mesh.visible = visible;
        }
      }
      paused = false;
      if (!indexed) return;
      if (!changed() && range === radius && Math.hypot(x - centerX, y - centerY) < BUFFER / 2) return;
      plan();
      if (!working && (queue.length || replacement)) return runSlices(load(), () => true, undefined, 2).catch(console.error);
    },
    pause() {
      if (paused) return;
      paused = true;
      radius = undefined;
      queue.length = 0;
      reset(displayed);
    },
  };
  group.userData.city = city;
  let count = 0;
  for (const b of buildings) {
    if (b[2] === "BLDG") at((b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2).buildings.push(b);
    if (++count % 2048 === 0) yield;
  }
  for (const t of trees) {
    at(t[0] / 10, t[1] / 10).trees.push(t);
    if (++count % 2048 === 0) yield;
  }
  indexed = true;
  changed();

  // A tile enters the queue up to 650 ft before it could first be
  // visible. Replan at half that spacing or immediately on a jump.
  // Retain one tile of history, so backtracking seldom rebuilds.
  function plan() {
    if (paused) return;
    centerX = east;
    centerY = north;
    radius = reach;
    queue = [];
    for (const tile of tiles.values()) {
      const gap = distance(tile, east, north);
      if (gap > reach + TILE) {
        if (tile.meshes.length) {
          release(tile.meshes);
          city.tiles.splice(city.tiles.indexOf(tile), 1);
        }
        if (replacement?.has(tile)) {
          release(replacement.get(tile));
          replacement.delete(tile);
        }
      }
      if (gap < reach + BUFFER && !loaded(tile)) queue.push(tile);
    }
    const center = t => Math.hypot(t.x - east, t.y - north);
    queue.sort((a, b) => center(b) - center(a));
  }

  function loaded(tile) {
    return replacement ? replacement.has(tile) : tile.meshes.length > 0;
  }

  // A change to the wall finish, modeled height or terrain affects every
  // tile. Keep the old view intact until its replacement is complete.
  function reset(next) {
    revision++;
    if (replacement) for (const meshes of replacement.values()) release(meshes);
    style = next;
    if (!city.tiles.length) displayed = style;
    replacement = displayed === style ? null : new Map();
  }

  function changed() {
    const next = settings();
    if (paused || style === next) return false;
    reset(next);
    return true;
  }

  function publish(tile, meshes) {
    const visible = distance(tile, east, north) < reach;
    for (const mesh of meshes) mesh.visible = visible;
    tile.meshes = meshes;
    city.tiles.push(tile);
    group.add(...meshes);
  }

  // A camera can change the queue during a yield. A settings change
  // invalidates even the current tile, including its unfinished trees.
  function* load() {
    working = true;
    try {
      while (queue.length) {
        const tile = queue.pop();
        if (loaded(tile)) continue;
        const meshes = [], started = revision;
        for (const step of draw(tile, meshes)) {
          yield step;
          if (changed()) plan();
          if (revision !== started) break;
        }
        if (!meshes.length || revision !== started || distance(tile, east, north) > reach + TILE) {
          release(meshes);
        } else if (replacement) {
          replacement.set(tile, meshes);
        } else {
          publish(tile, meshes);
          if (meshes[0].visible) onChange();
        }
        yield;
        if (changed()) plan();
      }
      if (replacement) {
        for (const tile of city.tiles) release(tile.meshes);
        city.tiles.length = 0;
        for (const [tile, meshes] of replacement) publish(tile, meshes);
        displayed = style;
        replacement = null;
        onChange();
      }
    } finally {
      working = false;
    }
  }

  plan();
  yield* load();
  return city;
}
