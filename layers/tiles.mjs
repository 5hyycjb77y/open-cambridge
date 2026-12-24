// No dependency on a viewer, game engine or coordinate library.
// All positions are [east, up, south] in metres in the shared city frame.
export function cityPoint(index, eastingFt, northingFt, heightM = 0) {
  const [e, n] = index.origin_ft, scale = index.metres_per_foot;
  return [(eastingFt - e) * scale, heightM, (n - northingFt) * scale];
}

export function gridPoint(index, [x, , z]) {
  const [e, n] = index.origin_ft, scale = index.metres_per_foot;
  return [e + x / scale, n - z / scale];
}

// Intersect the swept horizontal window with actual mesh bounds. Tall or long
// buildings may extend beyond the nominal cell that owns them.
export function nearby(index, [x, , z], radius, [toX, , toZ] = [x, 0, z]) {
  if (index.schema_version !== 1 || radius < 0 ||
      ![x, z, toX, toZ, radius].every(Number.isFinite)) {
    throw new Error("Expected a version 1 tile index, finite positions and a radius in metres");
  }
  const west = Math.min(x, toX) - radius, north = Math.min(z, toZ) - radius;
  const east = Math.max(x, toX) + radius, south = Math.max(z, toZ) + radius;
  return index.tiles.filter(({ bounds_m: [[w, , n], [e, , s]] }) =>
    w <= east && e >= west && n <= south && s >= north);
}

// Load each tile once while in range. Keep the last complete set on a failed
// load. A newer request supersedes an older request, including during travel.
// load returns a detached resource. mount and dispose are synchronous.
export function tileStream(index, { load, mount, dispose }) {
  const live = new Map(), pending = new Map();
  let generation = 0, wanted = new Set();
  function acquire(t) {
    if (live.has(t)) return Promise.resolve(live.get(t));
    if (!pending.has(t)) {
      const work = Promise.resolve().then(() => load(t)).then(resource => {
        if (!wanted.has(t)) dispose(resource, t);
        else live.set(t, { resource, mounted: false });
        return live.get(t);
      }).finally(() => pending.delete(t));
      pending.set(t, work);
    }
    return pending.get(t);
  }
  function releaseOutside(keepMounted) {
    for (const [t, item] of live) {
      if (wanted.has(t) || (keepMounted && item.mounted)) continue;
      live.delete(t);
      dispose(item.resource, t);
    }
  }
  return {
    async update(position, radius, ahead = position) {
      const tiles = nearby(index, position, radius, ahead);
      const request = ++generation;
      wanted = new Set(tiles);
      releaseOutside(true);
      await Promise.all(tiles.map(acquire));
      if (request !== generation) return false;
      for (const t of tiles) {
        const item = live.get(t);
        if (!item.mounted) {
          mount(item.resource, t);
          item.mounted = true;
        }
      }
      releaseOutside(false);
      return true;
    },
    clear() {
      ++generation;
      wanted.clear();
      releaseOutside(false);
    },
  };
}
