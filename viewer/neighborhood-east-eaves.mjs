// The Perry and Pearl rear houses both have shallow inward roof falls.
// Follow each change of slope so the drip edge stays on the roof, even
// where a single wall has two differently pitched triangles over it.
import { rail } from "./district-stonework.mjs";

export function roofEdge(f, p, a, b, paint, white, metal, valley) {
  const end = f.w;
  const levels = [[0, a - f.base]];
  if (valley && valley[0] > 0 && valley[0] < end)
    levels.push([valley[0], valley[1] - f.base]);
  levels.push([end, b - f.base]);
  for (let i = 1; i < levels.length; i++) {
    const [x, h] = levels[i - 1], [X, H] = levels[i];
    rail(p, x - .065, h - .37, X + .065, H - .37, .101, .597, .228, paint);
    rail(p, x - .157, h - .12, X + .157, H - .12, .177, .244, .393, white);
    rail(p, x - .196, h + .013, X + .196, H + .013, .239, .105, .543, metal);
    if (f.fine) rail(p, x - .12, h - .648, X + .12, H - .648, .158, .098, .306, white);
  }
}

export function boards(f, p, level, start, end, tone, paint) {
  // Stone up to the trim board, never up to a raised porch roof.
  if (level) {
    p.box(f.w / 2, -.108, .047, f.w + .046, level + .132, .14, tone);
    p.box(f.w / 2, level - .025, .107, f.w + .153, .162, .248, paint);
  }
  for (const [x, top] of [[.148, start], [f.w - .148, end]]) {
    const y = level ? level + .128 : 0;
    if (top != null) p.box(x, y, .089, .325, top - f.base - y - .39, .187, paint);
  }
}
