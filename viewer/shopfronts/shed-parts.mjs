// Sheet-metal shops. Use the individual end-wall heights. A single
// horizontal strip on a stepped or sloping wall crosses the openings.
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { band } from "./joinery.mjs";

export const oxide = 0x7f3632,
  steel = 0x676865,
  zinc = 0xb8bcb6,
  charcoal = 0x323539;

// A short surface on sloping ground. Retain the grade at each corner.
// Loose objects skip the foundation skirt used at the foot of a wall.
export function surface(f, p, path, color, height = 0.41) {
  const draw = p.object ?? p.form;
  draw(path.map(([x,d]) => [x,(f.rise?.(x,d) ?? 0) + height,d]),0,color,"plan");
}

export function shrub(f, p, x, d, w) {
  const foot = ground(f, x, d);
  const h = w * 0.73;
  p.column(x, foot - 0.36, d, 0.41, h * 0.66, 0x604737);
  const n = f.fine ? 10 : 6;
  const ring = (i, t, r) => {
    const angle = (i * Math.PI * 2) / n + x,
      size = w * r * (1 + 0.079 * Math.sin(angle * 4));
    return [
      x + size * Math.cos(angle),
      foot + h * (t + 0.081 * Math.cos(angle * 3)),
      d + size * 0.87 * Math.sin(angle),
    ];
  };
  const center = [x, foot + h, d];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a = ring(i, 0.56, 0.47),
      b = ring(j, 0.56, 0.47);
    p.form([ring(i, 0.19, 0.33), ring(j, 0.19, 0.33), b, a], 0, 0x48522f, "plan");
    if (!f.fine) p.form([a, b, center], 0, 0x5c6a38, "plan");
    else {
      const u = ring(i, 0.86, 0.34),
        v = ring(j, 0.86, 0.34);
      p.form([a, b, v, u], 0, i % 3 ? 0x596837 : 0x51632d, "plan");
      p.form([u, v, center], 0, i % 2 ? 0x64703b : 0x60723d, "plan");
    }
  }
}

export function flashing(f, p, trim, peak, apex) {
  const { w, h } = f;
  if (peak) {
    rail(p, 0, h - 0.08, peak, apex, 0.06, 0.41, 0.34, trim);
    rail(p, peak, apex, w, h - 0.08, 0.06, 0.41, 0.34, trim);
  } else band(f, p, h - 0.28, 0.35, 0.36, trim);
  if (!f.fine) return;
  for (const x of [0.09, w - 0.09]) p.box(x, 0, 0.041, 0.21, h - 0.19, 0.133, trim);
}

export function lamp(f, p, x, y, z = 0) {
  if (f.dist > 203) return;
  p.box(x, y, z + 0.46, 0.17, 0.16, 1, charcoal);
  p.box(x, y, z + 1.24, 1.06, 0.23, 0.85, 0x404144);
  if (f.fine) {
    p.box(x, y - 0.31, z + 0.08, 0.36, 0.91, 0.21, steel);
    p.box(x, y - 0.05, z + 1.24, 0.85, 0.06, 0.68, 0xefece1);
  }
}

// A closed sectional door. Only add glass when visible in the source.
// The shadow at the reveal remains when the close view is culled.
export function shutter(f, p, x, w, bottom, top, finish, trim, z = 0.21) {
  const h = top - bottom;
  p.box(x, bottom - 0.22, z - 0.093, w + 0.31, h + 0.34, 0.17, charcoal);
  p.box(x, bottom - 0.13, z, w - 0.24, h - 0.08, 0.1, finish);
  for (const end of [x - w / 2, x + w / 2]) p.box(end, bottom - 0.19, z + 0.08, 0.24, h + 0.22, 0.43, trim);
  p.box(x, top - 0.16, z + 0.08, w + 0.36, 0.27, 0.5, trim);
  if (f.fine) {
    const n = Math.round(h / 1.86);
    for (let j = 1; j < n; j++) p.box(x, bottom + h * j / n, z + 0.06, w - 0.31, 0.059, 0.056, steel);
    p.box(x, bottom + 1.95, z + 0.09, 0.69, 0.089, 0.14, charcoal);
  }
}

// Sample the active City triangles in the *front* frame. Depth into the
// building is positive here. A missing or folded plane cannot take a
// flat sheet. The caller chooses the spacing from the overhead views.
export function roofAt(f) {
  const planes = (f.roof || []).map((tri) =>
    tri.map(([x, y, z]) => [
      (x - f.X) * f.u + (y - f.Y) * f.v,
      (y - f.Y) * f.u - (x - f.X) * f.v,
      z - f.base,
    ]),
  );
  return (x, y) => {
    let top = -Infinity;
    for (const [[a, b, z], [c, d, h], [e, g, k]] of planes) {
      const det = (c - a) * (g - b) - (d - b) * (e - a);
      if (Math.abs(det) < 1e-6) continue;
      const u = ((x - a) * (g - b) - (y - b) * (e - a)) / det;
      const v = ((c - a) * (y - b) - (d - b) * (x - a)) / det;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001) top = Math.max(top, z + u * (h - z) + v * (k - z));
    }
    return top;
  };
}

export function roofLight(f, p, height, x, y, w, d, color = 0x93a4a3) {
  const a = w / 2,
    b = d / 2;
  const corners = [[-a, -b], [a, -b], [a, b], [-a, b]];
  const beds = corners.map(([u, v]) => height(x + u, y + v));
  const mid = height(x, y);
  if (!Number.isFinite(mid) || !beds.every(Number.isFinite)) return;
  if (Math.abs(beds[0] + beds[2] - mid * 2) > 0.06 || Math.abs(beds[1] + beds[3] - mid * 2) > 0.06) return;
  function surface(inset, lift) {
    return corners.map(([u, v], i) => {
      const dx = Math.sign(u) * inset,
        dy = Math.sign(v) * inset;
      const h = beds[i] - (dx * (beds[1] - beds[0])) / w - (dy * (beds[3] - beds[0])) / d;
      return [x + u - dx, h + lift, -y - v + dy];
    });
  }
  const rim = surface(0, 0.17);
  p.form(rim, 0, steel, "plan");
  p.form(surface(0.17, 0.23), 0, color, "plan");
  if (!f.fine) return;
  const lower = surface(0, -0.04);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    p.form([lower[i], lower[j], rim[j], rim[i]], 0, steel, i % 2 ? "side" : "wall");
  }
}

// A clipped bed with a skirt down to the soil and overlapping crowns.
// The height of each crown is relative to the top of the planting bed.
export function planting(f, p, left, right, heights, base, depth, radius) {
  const count = heights.length,
    span = (right - left) / count;
  const dark = 0x364228,
    leaf = 0x4c6131,
    shoot = 0x627838;
  for (let j = 0; j < count; j++) {
    const x = left + span * (j + 0.5),
      h = heights[j];
    const n = f.fine ? 11 : 7,
      r = span * (j === 0 || j === count - 1 ? 0.56 : 0.648);
    const point = (i, band, scale) => {
      const a = ((i + 0.17 * j) * 2 * Math.PI) / n;
      const t = Math.sin(7 * (i % n) + j * 5 + x * 0.71);
      const y = base + h * band + 0.24 * t;
      return [
        x + r * scale * (1 + 0.08 * t) * Math.cos(a),
        y,
        depth + scale * radius * (1 + 0.116 * t) * Math.sin(a),
      ];
    };
    const center = [x + 0.17 * Math.sin(x), base + h + 0.19, depth + 0.1];
    for (let i = 0; i < n; i++) {
      const a = point(i, 0.72, 0.94),
        b = point(i + 1, 0.72, 0.94);
      p.form(
        [point(i, -0.03, 0.89), point(i + 1, -0.03, 0.89), b, a],
        0,
        (i + j) % 3 ? dark : 0x3e5029,
        "plan",
      );
      if (!f.fine) {
        p.form([a, b, center], 0, leaf, "plan");
        continue;
      }
      const l = point(i, 0.95, 0.62),
        r = point(i + 1, 0.95, 0.62);
      p.form([a, b, r], 0, (i + j) % 2 ? 0x475d2d : leaf, "plan");
      p.form([a, r, l], 0, (i + j) % 4 ? 0x536a33 : leaf, "plan");
      p.form([l, r, center], 0, i % 3 ? shoot : 0x597132, "plan");
    }
    if (!f.fine) continue;
    // Break the silhouette with paired leaves along the upper and
    // lower branches. Keep the same crown shape in the distance.
    const k = f.mobile ? 23 : 42,
      draw = p.object ?? p.form;
    for (let i = 0; i < k; i++) {
      const theta = 2.4 * i + x,
        t = (i + 0.5) / k,
        u = Math.cos(theta),
        v = Math.sin(theta);
      const spread = (0.85 + 0.12 * Math.sin(i * 4.7)) * Math.min(1, 2.24 * Math.sqrt(1 - t));
      const ox = x + r * spread * u,
        od = depth + radius * spread * v;
      const y = base + h * t,
        reach = Math.min(0.68, r * 0.46) * (1 + 0.31 * Math.cos(i * 2.1));
      const end = [ox + reach * u, y + 0.39 + 0.18 * v, od + reach * v];
      for (const sign of [-1, 1]) {
        const side = sign * reach * 0.46;
        draw(
          [
            [ox, y, od],
            [ox + 0.6 * reach * u - side * v, y + 0.32 - sign * 0.11, od + 0.6 * reach * v + side * u],
            end,
          ],
          0,
          i % 4 === 0 ? shoot : sign > 0 ? 0x526b2e : 0x678038,
          "plan",
        );
      }
    }
  }
}
