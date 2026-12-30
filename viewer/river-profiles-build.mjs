// Compile a few long-distance views of existing Memorial Drive geometry.
// No external inputs. The full records stay in the close waterfront pass.
import { riverSites } from "./river-house-trim.mjs";

function silhouette(xyz, triangles) {
  // Work in feet. Separate components share the same vertex table. Keep
  // whole, connected roofs, including the openings around the courtyards.
  const roots = Array.from({ length: xyz.length / 3 }, (_, i) => i);
  function root(i) {
    while (i !== roots[i]) {
      roots[i] = roots[roots[i]];
      i = roots[i];
    }
    return i;
  }
  for (let i = 0; i < triangles.length; i += 3) {
    const a = root(triangles[i]);
    roots[root(triangles[i+1])] = a;
    roots[root(triangles[i+2])] = a;
  }
  const bounds = new Map();
  for (let i = 0; i < roots.length; i++) {
    const r = root(i);
    if (!bounds.has(r)) bounds.set(r, [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
    const box = bounds.get(r);
    for (let j = 0; j < 3; j++) {
      const x = xyz[3*i+j] / 10;
      box[j] = Math.min(x, box[j]);
      box[j+3] = Math.max(x, box[j+3]);
    }
  }
  // Omit loose dormers and small roof fixtures in the skyline pass.
  // Keep even the smallest parts of the lanterns and spire.
  const keep = new Set();
  for (const [key, [x, y, z, u, v, w]] of bounds)
    if (w > 76 || Math.max(u-x, v-y, w-z) >= 13) keep.add(key);

  // Number vertices in face order and delta-code the quarter-foot units.
  const vertices = [], indices = [], used = new Map(), last = [0, 0, 0];
  let previous = 0;
  for (let i = 0; i < triangles.length; i += 3) {
    if (!keep.has(root(triangles[i]))) continue;
    const tri = triangles.slice(i, i+3);
    if (tri.every(j => xyz[j*3+2] < 5)) continue; // underside
    const p = tri.map(j => [0, 1, 2].map(k => Math.round(xyz[j*3+k] * .4)));
    const [a, b, c] = p;
    const u = b.map((x, k) => x-a[k]), v = c.map((x, k) => x-a[k]);
    if (u.every((x, k) => x*v[(k+1)%3] === v[k]*u[(k+1)%3])) continue;
    for (const point of p) {
      const key = point.join(",");
      if (!used.has(key)) {
        used.set(key, used.size);
        point.forEach((x, k) => {
          vertices.push(x-last[k]);
          last[k] = x;
        });
      }
      const j = used.get(key);
      indices.push(j-previous);
      previous = j;
    }
  }
  return [vertices, indices];
}

export function buildRiverProfiles(bank) {
  const result = {};
  for (const [row, , , , , xyz, index, id] of bank) {
    if (riverSites[row] && riverSites[row][0] === id) result[row] = silhouette(xyz, index);
  }
  return result;
}
