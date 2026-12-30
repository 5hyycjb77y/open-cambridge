// Frame the sloped edges in the plane of the wall. On short houses
// a level board across the top storey would run through the sash.
import { rail } from "./district-stonework.mjs";

export function rake(p, span, high, a, b, c, trim, barge, overhang, thickness) {
  for (const [x, y, d] of [
    [0, a, -1],
    [span, c, 1],
  ]) {
    const tail = x + d * overhang,
      low = y - ((b - y) * overhang) / Math.abs(high - x);
    rail(p, tail, low - thickness / 2, high, b - thickness / 2, 0.123, thickness, 0.32, barge);
    rail(p, tail, low + 0.018, high, b + 0.018, 0.227, 0.122, 0.565, trim);
    rail(p, tail, low - thickness, high, b - thickness, 0.228, 0.067, 0.109, trim);
  }
}

// Short timber flights. Sample the actual paving at the outside
// edge of the last nosing. Level is the landing, the last riser.
export function stair(p, x, z, width, run, level, foot, count, board, edge) {
  const rise = (level - foot) / count;
  for (let i = 1; i < count; i++) {
    const depth = z + (i - 0.5) * run,
      top = level - i * rise;
    p.box(x, foot - 0.589, depth, width, top - foot + 0.588, run + 0.005, board);
    p.box(x, top - 0.091, depth + 0.034, width + 0.077, 0.091, run + 0.07, edge);
  }
  return rise;
}
