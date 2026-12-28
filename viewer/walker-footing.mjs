// Level surfaces near a walker, so shoes meet the drawn paving and stairs.
// A raycast through every mesh of a block is far too slow to repeat at each step.
import * as T from "three";

const HALF = 45; // ft gathered each way
const KEEP = 18; // ft from the middle before gathering again
const BELOW = 4, ABOVE = 14; // ft about the ground, room for a full flight of steps

// Neighboring triangles usually share a street or building. Bound short
// runs of vertices once, in the interruptible path. Subsequent steps
// skip the runs outside the search patch without reading their corners.
const footprints = new WeakMap();
const RUN = 3 * 64;
const identity = new T.Matrix4();
function* faceBounds(geometry, position, index) {
  const prior = footprints.get(geometry), p = position.array, ix = index?.array;
  const version = position.version, indices = index?.version;
  if (prior && prior.p === p && prior.ix === ix && prior.version === version && prior.indices === indices)
    return prior.boxes;
  const n = index?.count ?? position.count;
  const boxes = new Float64Array(4 * Math.ceil(n / RUN));
  for (let start = 0, j = 0; start < n; start += RUN) {
    if (start && start % (RUN * 64) === 0) yield;
    const end = Math.min(n, start + RUN);
    let l = Infinity, r = -Infinity, s = Infinity, t = -Infinity;
    for (let k = start; k < end; k++) {
      const i = 3 * (ix ? ix[k] : k);
      l = Math.min(l, p[i]);
      r = Math.max(r, p[i]);
      s = Math.min(s, p[i + 2]);
      t = Math.max(t, p[i + 2]);
    }
    boxes[j++] = l;
    boxes[j++] = r;
    boxes[j++] = s;
    boxes[j++] = t;
  }
  // A drape or an index update may have intervened while we yielded.
  if (version !== position.version || indices !== index?.version) return null;
  footprints.set(geometry, { p, ix, version, indices, boxes });
  return boxes;
}

export function levelSurfaces(roots, east, north, base) {
  const steps = levelSurfaceSteps(roots, east, north, base, false);
  let next;
  do next = steps.next();
  while (!next.done);
  return next.value;
}

// The same search in short pieces, so walking on never drops a frame.
export function* levelSurfaceSteps(roots, east, north, base, prepare = true) {
  const found = [], X = east, Z = -north;
  const center = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const low = base - BELOW, high = base + ABOVE, instance = new T.Matrix4();
  function nearby(sphere, matrix) {
    center.copy(sphere.center).applyMatrix4(matrix);
    // Project onto each world axis. A shear can extend past the longest column.
    const e = matrix.elements, r = sphere.radius;
    const dx = Math.abs(center.x - X) - HALF, dz = Math.abs(center.z - Z) - HALF;
    const dy = Math.max(low - center.y, center.y - high);
    return (dx <= 0 || dx * dx <= r * r * (e[0] ** 2 + e[4] ** 2 + e[8] ** 2)) &&
      (dz <= 0 || dz * dz <= r * r * (e[2] ** 2 + e[6] ** 2 + e[10] ** 2)) &&
      (dy <= 0 || dy * dy <= r * r * (e[1] ** 2 + e[5] ** 2 + e[9] ** 2));
  }
  // Blocks of stone and stair treads are often one shape drawn many times.
  function* gather(mesh) {
    if (!mesh.isMesh || !mesh.geometry?.attributes.position) return;
    if (!mesh.isInstancedMesh) return yield* collect(mesh.geometry, mesh.matrixWorld);
    // A trim cell can hold thousands of instances. Its seated bound
    // already encloses them all. A missing bound falls through to each one.
    if (mesh.boundingSphere && !nearby(mesh.boundingSphere, mesh.matrixWorld)) return;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, instance);
      yield* collect(mesh.geometry, instance.premultiply(mesh.matrixWorld));
      if (i % 200 === 199) yield;
    }
  }
  function* collect(geometry, matrix) {
    const { position } = geometry.attributes;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    if (!nearby(geometry.boundingSphere, matrix)) return;
    const index = geometry.index?.array;
    const flat = !position.isInterleavedBufferAttribute && !position.normalized && position.itemSize === 3 ? position.array : null;
    const still = matrix.equals(identity);
    const n = geometry.index?.count ?? position.count, first = geometry.drawRange.start,
      last = Math.min(n, first + geometry.drawRange.count);
    const fixed = position.usage === T.StaticDrawUsage && (!index || geometry.index.usage === T.StaticDrawUsage);
    const bounds = flat && still && fixed && prepare && n >= 8 * RUN && first % 3 === 0
      ? yield* faceBounds(geometry, position, geometry.index) : null;
    for (let i = first; i + 2 < last; i += 3) {
      if (i > first && i % (RUN * 96) === 0) yield;
      if (bounds && i % RUN === 0) {
        const j = 4 * (i / RUN);
        if (bounds[j] > X + HALF || bounds[j + 1] < X - HALF ||
            bounds[j + 2] > Z + HALF || bounds[j + 3] < Z - HALF) {
          i += RUN - 3;
          continue;
        }
      }
      const p = index ? index[i] : i, q = index ? index[i + 1] : i + 1, r = index ? index[i + 2] : i + 2;
      if (flat && still) {
        // A ramp can cross the search band even if its first corner is outside.
        const y = flat[3 * p + 1];
        if ((y < low && flat[3 * q + 1] < low && flat[3 * r + 1] < low) ||
            (y > high && flat[3 * q + 1] > high && flat[3 * r + 1] > high)) continue;
        const x0 = flat[3 * p], x1 = flat[3 * q], x2 = flat[3 * r];
        if ((x0 < X - HALF && x1 < X - HALF && x2 < X - HALF) || (x0 > X + HALF && x1 > X + HALF && x2 > X + HALF)) continue;
        a.set(x0, y, flat[3 * p + 2]);
        b.set(x1, flat[3 * q + 1], flat[3 * q + 2]);
        c.set(x2, flat[3 * r + 1], flat[3 * r + 2]);
      } else {
        a.fromBufferAttribute(position, p).applyMatrix4(matrix);
        b.fromBufferAttribute(position, q).applyMatrix4(matrix);
        c.fromBufferAttribute(position, r).applyMatrix4(matrix);
        if (Math.max(a.y, b.y, c.y) < low || Math.min(a.y, b.y, c.y) > high) continue;
        if (Math.max(a.x, b.x, c.x) < X - HALF || Math.min(a.x, b.x, c.x) > X + HALF) continue;
      }
      if (Math.max(a.z, b.z, c.z) < Z - HALF || Math.min(a.z, b.z, c.z) > Z + HALF) continue;
      // Keep faces within about 45 degrees of level, whichever way they wind.
      const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (ny * ny < 0.5 * (nx * nx + ny * ny + nz * nz) || !ny) continue;
      found.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    }
  }
  const meshes = [];
  for (const root of roots) root?.traverseVisible((o) => meshes.push(o));
  for (const mesh of meshes) yield* gather(mesh);
  const t = Float32Array.from(found);
  return {
    count: t.length / 9,
    covers: (x, y) => Math.hypot(x - east, y - north) < KEEP,
    contains: (x, y) => Math.abs(x - east) < HALF && Math.abs(y - north) < HALF,
    // The highest surface at this point that is no higher than `top`, or null.
    under(x, y, top) {
      const z = -y;
      let best = null;
      for (let i = 0; i < t.length; i += 9) {
        const ux = t[i + 3] - t[i], uz = t[i + 5] - t[i + 2], vx = t[i + 6] - t[i], vz = t[i + 8] - t[i + 2];
        const d = ux * vz - uz * vx, px = x - t[i], pz = z - t[i + 2];
        const g = (px * vz - pz * vx) / d, h = (ux * pz - uz * px) / d;
        if (!(g >= -1e-4 && h >= -1e-4 && g + h <= 1.0002)) continue;
        const height = t[i + 1] + g * (t[i + 4] - t[i + 1]) + h * (t[i + 7] - t[i + 1]);
        if (height <= top && (best === null || height > best)) best = height;
      }
      return best;
    },
  };
}

// A finished patch owns its triangle samples. It can outlive the block it
// came from, while a search in progress still has references to live meshes.
export function createFooting(now = () => performance.now()) {
  let x = Infinity, y = Infinity, top, height = -Infinity;
  let surface = null, search = null, changed = false;
  return {
    lift: 0,
    to: 0,
    get settling() { return !!search || this.lift !== this.to; },

    newBlock(force) {
      search = null;
      changed = true;
      if (force) surface = null;
    },

    step({ ground, solids, east, north, base, feet, dt }) {
      const moved = Math.hypot(east - x, north - y);
      const fresh = moved > 30 || !surface?.contains(east, north);
      let ready = false;
      if (fresh) {
        // First frame or a teleport beyond the previous patch.
        surface = levelSurfaces([ground, solids], east, north, base);
        search = null;
      } else if (changed || !surface.covers(east, north)) {
        search ??= levelSurfaceSteps([ground, solids], east, north, base);
      }
      changed = false;
      if (search) {
        const until = now() + 1.5;
        do {
          const next = search.next();
          if (next.done) {
            surface = next.value;
            search = null;
            ready = true;
          }
        } while (search && now() < until);
      }
      if (fresh || moved > 0.4 || ready) {
        // Replacing a patch under a stationary walker is not another stair.
        if (fresh) top = base + 1.4;
        else if (moved > 0.4) top = Math.max(base, height, feet ?? base) + 0.95;
        x = east;
        y = north;
        height = surface.under(x, y, top) ?? -Infinity;
      }
      this.to = Math.max(0, height - base);
      const gap = this.to - this.lift;
      this.lift = fresh || Math.abs(gap) < 0.01 ? this.to : this.lift + gap * (1 - Math.exp(-14 * dt));
      return this.lift;
    },
  };
}
