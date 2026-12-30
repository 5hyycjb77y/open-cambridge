// Classroom joinery and railings shared by the two Grade VII buildings.
import { glazing } from "../glazing.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { blend } from "../ramp-rails.mjs";

const trim = 0xccc4b6,
  rim = 0xaba9a2,
  slate = 0x686766,
  iron = 0x6b6560,
  white = 0xd1c8b4;

export function fascia(f, p) {
  const { w, h } = f;
  p.box(w / 2, h - 0.506, 0.482, w + 2.23, 0.353, 1.423, rim);
  p.box(w / 2, h - 0.294, 1.22, w + 2.25, 0.283, 0.327, slate);
  p.box(w / 2, h - 0.367, 1.367, w + 2.27, 0.12, 0.113, trim);
}

export function panes(f, p, x, count, y = 6.231, h = 5.448, z = 0.33, drop = 0, pitch = 2.881) {
  const w = count * pitch;
  for (let i = 0; i < count; i++) {
    const u = x + (i - (count - 1) / 2) * pitch;
    glazing(f, p, u, y, pitch - 0.322, h, { z, kind: 1, rows: 2, tint: trim, bar: 0.139 });
    if (i < drop) glazing(f, p, u, y - 1.777, pitch - 0.322, 1.553, { z, tint: trim, kind: 4 });
  }
  p.box(x, y + h + 0.181, z - 0.057, w + 0.17, 0.151, 0.226, rim);
  p.box(x, y - 0.247, z - 0.019, w + 0.247, 0.183, 0.337, trim);
}

export function door(f, p, x, y, z) {
  p.box(x, y - 0.107, z - 0.17, 3.583, 7.668, 0.305, 0x85837d);
  glazing(f, p, x, y + 0.635, 2.716, 6.301, { tint: trim, z: z + 0.072, kind: 3, bar: 0.201 });
  p.box(x, y + 3.117, z + 0.288, 3.126, 0.119, 0.177, rim);
  p.box(x + 1.248, y + 2.178, z + 0.304, 0.116, 1.761, 0.153, slate);
}

export function guard(p, x, z, u, v, y, h) {
  const d = Math.hypot(u - x, v - z);
  const q = pivot(p, x, z, Math.atan2(z - v, u - x));
  const n = Math.ceil(d / 0.49);
  for (let j = 0; j <= n; j++) {
    const post = j === 0 || j === n;
    const s = post ? 0.224 : 0.082;
    q.box((d * j) / n, blend(y, h, j / n) - (post ? 0.31 : 0), 0, s, post ? 3.621 : 3.03, s, post ? iron : white);
  }
  for (const h0 of [0.263, 3.027]) rail(q, 0, y + h0, d, h + h0, 0, 0.141, 0.221, white);
  rail(q, 0, y + 3.16, d, h + 3.16, 0, 0.131, 0.295, iron);
}
