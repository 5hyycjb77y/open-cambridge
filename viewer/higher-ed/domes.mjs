// The three observatories on Garden Street. Rotate the closed shutters
// separately. Each track follows a circle parallel to the central slot.
import { pair } from "../district-harvard-stone.mjs";

const copper = [0x685449, 0x716059, 0x776d64, 0x6e726d, 0x627572, 0x667c7b, 0x6d8687, 0x7e9695];
const sheet = [0xa9aca8, 0xb2b5b3, 0xb8bab8, 0xc5c8c7, 0xd3d6d4];

// Project a facet along the axis with the largest signed area. Thin
// curved pieces at the equator or beside the slot can be edge-on in plan.
function facet(p, path, color) {
  const [x, y, z] = path[0], [u, v, w] = path[1], [a, b, c] = path[2];
  const dx = Math.abs((v - y) * (c - z) - (b - y) * (w - z)),
    dy = Math.abs((w - z) * (a - x) - (c - z) * (u - x)),
    dz = Math.abs((u - x) * (b - y) - (a - x) * (v - y));
  p.form(path, 0, color, dx > Math.max(dy, dz) ? "side" : dy > dz ? "plan" : "wall");
}

export function dome(f, p, x, y, z, radius, yaw, great = false) {
  const near = f.dist < (f.mobile ? 155 : 280);
  const segments = great ? near ? 36 : 28 : 24, courses = great ? 14 : 8;
  const palette = great ? copper : sheet, lip = great ? 0x54443c : 0x727e82;
  const da = 2 * Math.PI / segments, cap = Math.PI / 2;
  const polar = (a, t, lift = 0) => {
    const r = radius + lift, side = r * Math.cos(t);
    return [x + side * Math.cos(a), y + r * Math.sin(t), z + side * Math.sin(a)];
  };
  // At the crown, converge to a single vertex instead of folding a quad.
  for (let j = 0; j < courses; j++) {
    const low = cap * j / courses, high = cap * (j + 1) / courses;
    const tone = palette[Math.floor(j * palette.length / courses)];
    for (let i = 0; i < segments; i++) {
      const a = i * da, b = a + da;
      const path = [polar(a, low), polar(b, low), polar(b, high)];
      if (j !== courses - 1) path.push(polar(a, high));
      facet(p, path, tone);
      if (!near) continue;
      if (great && j) {
        const dy = 0.075 / radius;
        facet(p, [polar(a, low, 0.068), polar(b, low, 0.068),
          polar(b, low + dy, 0.068), polar(a, low + dy, 0.068)], lip);
      }
      if ((!great && i % 2 === 0) || (great && (i + j * 3) % 4 === 0)) {
        const dw = (great ? 0.065 : 0.124) / radius;
        facet(p, [polar(a, low, 0.069), polar(a + dw, low, 0.069),
          polar(a + dw, high, 0.069), polar(a, high, 0.069)], great ? 0x615e50 : 0x8a918f);
      }
    }
  }

  // Parallel edges rather than radial ribs. A wide closed shutter keeps
  // the same width as it crosses the crown. Three curved strips avoid
  // cutting a chord through the shell on the larger instrument.
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  const point = (t, cross, lift) => {
    const r = Math.sqrt(radius ** 2 - cross ** 2) + lift, along = r * Math.cos(t);
    return [x + cross * dz + along * dx, y + r * Math.sin(t), z - cross * dx + along * dz];
  };
  const width = radius * (great ? 0.194 : 0.287);
  const strip = (a, b, l, r, h, tint) => facet(p, [
    point(a, l, h), point(a, r, h), point(b, r, h), point(b, l, h),
  ], tint);
  const pitch = Math.PI / (great ? 26 : 18);
  for (let j = 0; j < (great ? 26 : 18); j++) {
    const a = j * pitch, b = a + pitch;
    for (let k = -1; k <= 1; k++)
      strip(a, b, (k - 0.5) * width / 1.5, (k + 0.5) * width / 1.5,
        0.36, great ? j < 6 ? 0x6b5b53 : j < 17 ? 0x728180 : 0x4f5b5b : 0xd9dcd9);
    for (const s of pair)
      strip(a, b, s * (width - 0.14), s * (width + 0.18), 0.46, lip);
    if (near && (great || j % 2 === 0))
      strip(a, a + 0.106 / radius, -width, width, 0.62, great ? 0x4a4741 : 0x929a9c);
    if (great && near && j < 10) {
      for (const s of pair) {
        // Copper ladder staples stand proud of the two tracks.
        const l = s * (width + 0.82), r = s * (width + 2.16);
        strip(a + 0.07, a + 0.08, l, r, 0.61, 0x9b6349);
        for (const cross of [l, r])
          facet(p, [point(a + 0.07, cross, 0), point(a + 0.08, cross, 0),
            point(a + 0.08, cross, 0.62), point(a + 0.07, cross, 0.62)], 0x763f2e);
      }
    }
  }
  p.column(x, y - 0.77, z, 2 * radius + 0.37, 0.84, lip);
  p.column(x, y - 0.94, z, 2 * radius + 0.94, 0.31, great ? 0x586f69 : 0xa8afa9);
}
