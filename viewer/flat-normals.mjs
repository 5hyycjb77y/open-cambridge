import { BufferAttribute } from "three";

// The building and skyline batches have three separate float32 positions
// per face. Normalize their cross product once per triangle, preserving
// Three's float32 rounding before normalization (and zero-area faces).
export function flatNormals(positions) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i += 9) {
    const x = positions[i + 3], y = positions[i + 4], z = positions[i + 5];
    const ax = positions[i] - x, ay = positions[i + 1] - y, az = positions[i + 2] - z;
    const cx = positions[i + 6] - x, cy = positions[i + 7] - y, cz = positions[i + 8] - z;
    const nx = Math.fround(cy * az - cz * ay);
    const ny = Math.fround(cz * ax - cx * az);
    const nz = Math.fround(cx * ay - cy * ax);
    const scale = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    normals[i] = normals[i + 3] = normals[i + 6] = nx * scale;
    normals[i + 1] = normals[i + 4] = normals[i + 7] = ny * scale;
    normals[i + 2] = normals[i + 5] = normals[i + 8] = nz * scale;
  }
  return new BufferAttribute(normals, 3);
}
