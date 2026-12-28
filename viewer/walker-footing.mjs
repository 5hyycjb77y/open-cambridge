// Level surfaces near a walker, so shoes meet the drawn paving and stairs.
// A raycast through every mesh of a block is far too slow to repeat at each step.
import * as T from "three";

const HALF = 45; // ft gathered each way
const KEEP = 18; // ft from the middle before gathering again
const BELOW = 4, ABOVE = 14; // ft about the ground, room for a full flight of steps

export function levelSurfaces(...args) {
  const steps = levelSurfaceSteps(...args);
  let next;
  do next = steps.next();
  while (!next.done);
  return next.value;
}

// The same search in short pieces, so walking on never drops a frame.
export function* levelSurfaceSteps(roots, east, north, base) {
  const found = [], X = east, Z = -north;
  const center = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const low = base - BELOW, high = base + ABOVE, instance = new T.Matrix4();
  // Blocks of stone and stair treads are often one shape drawn many times.
  function* gather(mesh) {
    if (!mesh.isMesh || !mesh.geometry?.attributes.position) return;
    if (!mesh.isInstancedMesh) return yield* collect(mesh.geometry, mesh.matrixWorld);
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, instance);
      yield* collect(mesh.geometry, instance.premultiply(mesh.matrixWorld));
      if (i % 200 === 199) yield;
    }
  }
  function* collect(geometry, matrix) {
    const { position } = geometry.attributes;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const { radius } = geometry.boundingSphere;
    center.copy(geometry.boundingSphere.center).applyMatrix4(matrix);
    const size = radius * matrix.getMaxScaleOnAxis(), reach = size + HALF * Math.SQRT2;
    if (Math.hypot(center.x - X, center.z - Z) > reach || center.y + size < low || center.y - size > high) return;
    const index = geometry.index?.array, e = matrix.elements;
    const flat = !position.isInterleavedBufferAttribute && !position.normalized && position.itemSize === 3 ? position.array : null;
    const still = e[0] === 1 && e[5] === 1 && e[10] === 1 && !e[12] && !e[13] && !e[14];
    const n = index?.length ?? position.count, first = geometry.drawRange.start,
      last = Math.min(n, first + geometry.drawRange.count);
    for (let i = first; i + 2 < last; i += 3) {
      if (i % 24000 === 23997) yield;
      const p = index ? index[i] : i, q = index ? index[i + 1] : i + 1, r = index ? index[i + 2] : i + 2;
      if (flat && still) {
        // Reject most triangles on one height or side before reading the rest.
        const y = flat[3 * p + 1];
        if (y < low || y > high) continue;
        const x0 = flat[3 * p], x1 = flat[3 * q], x2 = flat[3 * r];
        if ((x0 < X - HALF && x1 < X - HALF && x2 < X - HALF) || (x0 > X + HALF && x1 > X + HALF && x2 > X + HALF)) continue;
        a.set(x0, y, flat[3 * p + 2]);
        b.set(x1, flat[3 * q + 1], flat[3 * q + 2]);
        c.set(x2, flat[3 * r + 1], flat[3 * r + 2]);
      } else {
        a.fromBufferAttribute(position, p).applyMatrix4(matrix);
        b.fromBufferAttribute(position, q).applyMatrix4(matrix);
        c.fromBufferAttribute(position, r).applyMatrix4(matrix);
        if (a.y < low || a.y > high) continue;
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
