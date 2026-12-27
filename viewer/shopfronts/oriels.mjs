// A projecting window on an otherwise flat City wall. Turn only the
// pen. The door positions, wall finish, terrain and row remain those
// of the original wall. Depth is positive toward the street.
import { light, white } from "./joinery.mjs";

function bevel(p, ax, az, bx, bz) {
  const w = Math.hypot(bx - ax, bz - az);
  const u = (bx - ax) / w,
    v = (bz - az) / w;
  const turn = -Math.atan2(v, u);
  return {
    w,
    box(x, y, z, width, height, depth, color) {
      p.box(ax + x * u - z * v, y, az + x * v + z * u, width, height, depth, color, 0, turn);
    },
    glass(x, y, z, width, height, kind, seed) {
      p.glass(ax + x * u - z * v, y, az + x * v + z * u, width, height, kind, seed, turn);
    },
  };
}

export function oriel(
  f,
  p,
  x,
  { width, face, depth, bottom, top, sills, height, glazing, trim, frame, panel, accent, split = false },
) {
  const outline = [
    [x - width / 2, 0.018],
    [x - face / 2, depth],
    // A point bay has two sashes meeting at the apex.
    ...(face ? [[x + face / 2, depth]] : []),
    [x + width / 2, 0.018],
  ];
  if (x - width / 2 < 0 || x + width / 2 > f.w || top > f.h || bottom <= 0) return;
  for (const y of [top, bottom])
    p.form(
      outline.map(([x, z]) => [x, y, z]),
      0,
      trim,
      "plan",
    );
  for (let i = 0; i + 1 < outline.length; i++) {
    const unit = bevel(p, ...outline[i], ...outline[i + 1]);
    const { w } = unit,
      span = { ...f, w },
      mid = w / 2;
    unit.box(mid, bottom, -0.062, w + 0.049, top - bottom, 0.15, panel);
    unit.box(mid, bottom, 0.022, w + 0.21, 0.19, 0.46, trim);
    unit.box(mid, top - 0.24, 0.039, w + 0.25, 0.24, 0.53, trim);
    if (!accent && f.fine) {
      const count = Math.ceil((top - bottom) / 0.49);
      for (let j = 1; j < count; j++)
        unit.box(mid, bottom + ((top - bottom) * j) / count, 0.032, w, 0.04, 0.06, 0x736f61);
    }
    const pair = split && face > 0 && i === 1;
    for (const y of sills) {
      const a = Math.min(w - 0.52, !face || i === 1 ? glazing : 2.03);
      light(span, unit, mid, y, a, height, {
        frame,
        rows: 2,
        cols: pair ? 2 : 1,
        kind: 0,
        sill: trim,
        bar: 0.111,
        z: 0.262,
      });
      if (!accent) continue;
      unit.box(mid, y - 0.59, 0.029, w + 0.17, 0.23, 0.4, trim);
      if (!f.fine) continue;
      const count = pair ? 2 : 1;
      for (let k = 0; k < count; k++) {
        const pos = ((k + 0.5) * w) / count;
        unit.box(pos, y - 1.89, 0.059, w / count - 0.43, 1.16, 0.113, trim);
        unit.box(pos, y - 1.73, 0.126, w / count - 0.81, 0.849, 0.083, accent);
      }
      unit.box(mid, y + height + 0.24, 0.07, w + 0.14, 0.22, 0.34, trim);
      for (const x of pair ? [0.42, w / 2, w - 0.42] : [mid]) {
        unit.box(x, y + height + 0.62, 0.091, 0.24, 0.81, 0.37, frame);
        unit.box(x, y + height + 1.02, 0.136, 0.44, 0.46, 0.51, frame);
        unit.box(x, y + height + 0.49, 0.162, 0.18, 0.24, 0.58, trim);
      }
    }
    for (const edge of [0, w]) unit.box(edge, bottom, 0.044, 0.19, top - bottom, 0.16, accent ? white : trim);
    if (accent) {
      unit.box(mid, bottom + 0.02, 0.11, w + 0.13, 0.147, 0.34, frame);
      unit.box(mid, top - 0.47, 0.11, w + 0.22, 0.19, 0.37, frame);
    }
  }
}
