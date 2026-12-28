// Tobin Montessori / Darby Vassall, exterior only. The roof plan is not
// axis-aligned. Each panel field uses the wall axis of its own wing.
// See walk/CIVIC.md for the proposal and the later aerial comparison.
import snapshot from "./snapshot.json" with { type: "json" };

const ring = snapshot[18016][6][0][0];
const points = [];
for (let i = 0; i < ring.length; i += 2) points.push([ring[i] / 10, ring[i + 1] / 10]);

// districtFrames traverses this clockwise footprint in reverse. Use a
// corner, never the position of a face in a camera-dependent draw list.
export function corner(f) {
  return points.findIndex(([x, y]) => Math.abs(x - f.X) < 0.08 && Math.abs(y - f.Y) < 0.08);
}

const trim = 0xc7cccb,
  deck = 0xe0dfd7,
  steel = 0x889293,
  metal = 0x96999b;
const buff = 0xd6a771;
const sequence = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => i + from);

// A 42 ft base uses the Walk footprint, including the stepped returns.
// Trace the higher sections back to the same vertices. The two cut lines
// across the interior of the roof are estimates in the front wall frame.
function parapet(f, p, vertices, height, tone) {
  const rim = vertices.map((v) => {
    if (Array.isArray(v)) return v;
    const [x, y] = points[v];
    return [(x - f.X) * f.u + (y - f.Y) * f.v, (x - f.X) * f.v - (y - f.Y) * f.u];
  });
  p.form(
    rim.map(([x, d]) => [x, height, d]),
    0,
    deck,
    "plan",
  );
  for (let i = 0; i < rim.length; i++) {
    const [x, d] = rim[i],
      [X, D] = rim[(i + 1) % rim.length];
    const plane = Math.abs(X - x) > Math.abs(D - d) ? "wall" : "side";
    p.form(
      [
        [x, f.h, d],
        [X, f.h, D],
        [X, height, D],
        [x, height, d],
      ],
      0,
      tone,
      plane,
    );
  }
}

// Group the solar rows by rack. A continuous fascia and a few visible
// columns preserve the raised silhouette when the inner rails drop out.
export function array(f, p, left, right, back, front, floor, top, rows, raised = true) {
  const w = right - left,
    d = front - back,
    x = (right + left) / 2,
    z = (back + front) / 2;
  const near = f.dist < 410;
  const posts = Math.max(2, Math.ceil(w / 31));
  if (raised) {
    for (const a of [front - 2, back + 2]) {
      p.box(x, top - 1.16, a, w, 0.77, 0.58, steel);
      for (let i = 0; i <= posts; i++)
        p.box(left + 4 + ((w - 8) * i) / posts, floor, a, 0.45, top - floor - 0.74, 0.45, steel);
    }
    for (const a of [left, right]) p.box(a, top - 0.83, z, 0.53, 0.78, d, trim);
  } else {
    for (const a of [back + 2, front - 2]) p.box(x, floor, a, w, top - floor - 0.38, 0.52, steel);
  }
  if (!near) {
    p.box(x, top - 0.44, z, w, 0.44, d, 0x344452);
    return;
  }
  const pitch = w / rows;
  for (let i = 0; i < rows; i++) {
    const u = left + (i + 0.5) * pitch;
    p.box(u, top - 0.4, z, pitch - 0.38, 0.38, d, i % 3 ? 0x263646 : 0x2f4051);
    if (raised) p.box(u - pitch * 0.5, top - 0.72, z, 0.31, 0.59, d, trim);
  }
  if (f.dist < 235) {
    const n = Math.ceil(d / 7);
    for (let j = 1; j < n; j++) p.box(x, top - 0.04, back + (d * j) / n, w, 0.04, 0.09, steel);
  }
}

export function upperSchool(f, p, i) {
  if (i === 0) {
    parapet(f, p, [...sequence(0, 7), [191.34, -111.22], 57], 55.5, buff);
    parapet(
      f,
      p,
      [8, ...sequence(9, 16), [253.2, -159.05], 26, 27, [263, -10], [191.34, -10], [191.34, -111.22]],
      56.875,
      metal,
    );
    // Setbacks over the two sides of the main entrance.
    p.box(199.4, 55.5, -53, 111, 3.6, 67, metal);
    p.box(199.4, 58.9, -53, 111.48, 0.35, 67.5, trim);
    array(f, p, 1, 108, -93, -10, 55.5, 69, 10);
    array(f, p, 108, 244, -93, -29, 55.5, 69, 12);
    array(f, p, 115, 259, -28, -9.5, 55.5, 62, 13);
    array(f, p, 244.6, 264, -93, -29, 56.875, 66.3, 2);
  }
  if (i === 30) {
    // The lower (east) canopy has an offset section near the corner.
    array(f, p, 5.7, 93, -79, -8, 42, 54, 8);
    array(f, p, 93, 187, -72, -9, 42, 54, 8);
    array(f, p, 30, 181, -94, -79.6, 42, 49.8, 14);
  }
  if (i === 16) {
    // Auditorium and the screened roof behind the Concord Ave entry.
    p.box(103, 56.875, -44, 91.8, 4.25, 74, metal);
    array(f, p, 56, 151, -83, -3, 56.875, 70.5, 9);
    array(f, p, 6, 44, -65, -6, 56.875, 58.6, 4, false);
  }
  if (i === 25) {
    // The gym's clerestory and silver cap sit above a nearly solid wall.
    p.box(55.1, 42, -32.4, 106, 10.14, 60.5, 0x3f5351);
    p.box(55.1, 52.1, -32.4, 107.4, 8.72, 61.4, metal);
    p.box(55.1, 60.6, -32.4, 108.2, 0.56, 62.2, trim);
    array(f, p, 6, 104, -33, -6, 61.1, 63.16, 8, false);
    if (f.dist < 365) {
      for (let j = 0; j < 4; j++) p.box(55, 53.6 + j * 1.8, -1.63, 107.5, 0.1, 0.23, steel);
      for (let j = 0; j < 6; j++) p.box(13 + 14.8 * j, 61.1, -52, 6, 2.05, 5.4, trim);
    }
  }
}
