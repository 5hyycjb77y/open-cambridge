// OC212 modern curb faces for journey/central. No imports.
// data: curbs.json, { lines: [[roadSide, x0, z0, x1, z1, ...], ...] } in local metres (x east, z south),
// from the City's BASEMAP_Curbs lines. roadSide +1 puts the road on the left normal (-dz, dx).
// Each segment becomes one box standing on the road side of the curb line, from the street top
// (y -0.11, view.mjs street box) up to the walk surface (y 0), so the step under each walk edge is closed.
export const CURB = Object.freeze({ width: 0.15, top: 0, bottom: -0.11, overlap: 0.03, color: 0xb3ada2 });
export function curbFaces(box, data, opts = {}) {
  const w = opts.width ?? CURB.width, top = CURB.top, bottom = CURB.bottom, ov = opts.overlap ?? CURB.overlap, color = opts.color ?? CURB.color;
  let n = 0;
  for (const line of data.lines) {
    const side = line[0];
    for (let i = 1; i + 3 < line.length; i += 2) {
      const x1 = line[i], z1 = line[i + 1], x2 = line[i + 2], z2 = line[i + 3], dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
      if (L < 1e-6) continue;
      const nx = -dz / L * side, nz = dx / L * side;
      box((x1 + x2) / 2 + nx * w / 2, (top + bottom) / 2, (z1 + z2) / 2 + nz * w / 2, L + 2 * ov, top - bottom, w, color, Math.atan2(-dz, dx));
      n++;
    }
  }
  return n;
}
