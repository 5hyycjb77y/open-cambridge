import { Sphere, BufferGeometry } from "three";

// The renderer culls an InstancedMesh as a whole. A single batch for a
// dense block would submit over a million triangles of trim in every
// direction. Group nearby walls, retaining the original row on each piece.
export function trimCells(size, create = () => []) {
  const cells = new Map();
  return {
    at(x, y) {
      const key = size ? Math.floor(x / size) * 65536 + Math.floor(y / size) : 0;
      if (!cells.has(key)) cells.set(key, create());
      return cells.get(key);
    },
    lists() {
      return cells.values();
    },
  };
}

// Every cell in a batch retires with the same block. Reuse its static
// vertex buffers but keep separate geometries for the per-cell wallBase,
// bounds and vertex array bindings. Never share across block lifetimes.
export function trimShapes() {
  const templates = new Map();
  return (key, make) => {
    if (!templates.has(key)) {
      const shape = make();
      templates.set(key, { index: shape.index, attributes: { ...shape.attributes } });
      return shape;
    }
    const { index, attributes } = templates.get(key);
    const shape = new BufferGeometry();
    shape.setIndex(index);
    for (const name in attributes) shape.setAttribute(name, attributes[name]);
    return shape;
  };
}

// A transformed unit sphere around a thin 100 ft cornice also extends 86 ft
// vertically. A whole block of those spheres can be visible from behind the
// camera. Fit one conservative bound to the actual boxes after seating.
// Use the full matrix, including pitch, shear and collapsed basement trim.
export function boundTrim(mesh) {
  const g = mesh.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  const x = (min.x + max.x) * .5, y = (min.y + max.y) * .5, z = (min.z + max.z) * .5;
  const w = max.x - x, h = max.y - y, d = max.z - z;
  const a = mesh.instanceMatrix.array, n = mesh.count * 16;
  const sphere = mesh.boundingSphere ??= new Sphere();
  if (!n) return sphere.makeEmpty();
  let l = Infinity, b = Infinity, s = Infinity, r = -Infinity, t = -Infinity, f = -Infinity;
  let radius2 = 0;
  const c = sphere.center;
  // The first pass finds the cell center. The second uses the farthest
  // corner of each piece so empty corners of the cell cost no extra draws.
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i += 16) {
      const X = a[i+12] + x*a[i] + y*a[i+4] + z*a[i+8];
      const Y = a[i+13] + x*a[i+1] + y*a[i+5] + z*a[i+9];
      const Z = a[i+14] + x*a[i+2] + y*a[i+6] + z*a[i+10];
      const W = w*Math.abs(a[i]) + h*Math.abs(a[i+4]) + d*Math.abs(a[i+8]);
      const H = w*Math.abs(a[i+1]) + h*Math.abs(a[i+5]) + d*Math.abs(a[i+9]);
      const D = w*Math.abs(a[i+2]) + h*Math.abs(a[i+6]) + d*Math.abs(a[i+10]);
      if (!pass) {
        l = Math.min(l, X-W); r = Math.max(r, X+W);
        b = Math.min(b, Y-H); t = Math.max(t, Y+H);
        s = Math.min(s, Z-D); f = Math.max(f, Z+D);
      } else {
        const dx = Math.abs(c.x-X)+W, dy = Math.abs(c.y-Y)+H, dz = Math.abs(c.z-Z)+D;
        radius2 = Math.max(radius2, dx*dx + dy*dy + dz*dz);
      }
    }
    if (!pass) c.set((l+r)*.5, (b+t)*.5, (s+f)*.5);
  }
  // Account for rounding when WebGL evaluates the matrices in float32.
  sphere.radius = Math.sqrt(radius2) + .01;
  return sphere;
}
