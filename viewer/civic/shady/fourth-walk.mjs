// 503 has a north porch above the level walk and a south door
// half a story above the lower path. Work in each door's own frame.
import { rail } from "../../district-stonework.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { blend } from "../ramp-rails.mjs";
import { glazing } from "../glazing.mjs";
import { timberRail } from "./timber-rail.mjs";

export const fourthRails = new Map([
  [12373, [-67370, -22180, -67353, -22233]],
  [12374, [-67434, -22178, -67544, -22205]],
]);
const ash = { post: 0xb2b0a9, cap: 0x79726d, hardwood: 0xd0ccc6 },
  cedar = { post: 0x72503e, cap: 0x634438, hardwood: 0x946754 },
  stile = 0x57534e,
  plank = 0x987863,
  rim = 0xdddcd7;

function entrance(f, p, x, y, z) {
  p.box(x, y, z, 3.316, 6.942, 0.209, stile);
  for (const s of [-1, 1]) p.box(x + s * 1.742, y, z + 0.047, 0.191, 7.072, 0.344, rim);
  p.box(x, y + 6.947, z + 0.047, 3.834, 0.226, 0.373, rim);
  p.box(x, y + 0.322, z + 0.078, 2.795, 1.836, 0.132, 0x695440);
  glazing(f, p, x, y + 2.598, 2.578, 3.868, { kind: 3, transom: 0.977, tint: 0x473a30, z: z + 0.165 });
  p.box(x + 1.258, y + 2.825, z + 0.363, 0.119, 0.55, 0.183, 0xb9b8b1);
}

function platform(f, p, a, b, d, z, h, paint) {
  p.box((a + b) / 2, h - 0.267, (d + z) / 2, b - a, 0.266, z - d, plank);
  p.box((a + b) / 2, h - 0.591, z - 0.083, b - a, 0.423, 0.218, paint.cap);
  for (const x of [a + 0.218, b - 0.218])
    for (const u of [d + 0.212, z - 0.217]) p.box(x, -1.752, u, 0.37, h + 1.508, 0.398, paint.post);
  if (!f.fine) return;
  const n = Math.ceil((z - d) / 0.591);
  for (let i = 1; i < n; i++) p.box((a + b) / 2, h - 0.008, blend(d, z, i / n), b - a, 0.018, 0.027, paint.cap);
}

function steps(f, p, left, right, start, end, top, n, paint) {
  const x = (left + right) / 2,
    bottom = (f.rise?.(x, end) ?? 0) + 0.38;
  const at = (d) => blend(top, bottom, (d - start) / (end - start));
  const w = right - left,
    stride = (end - start) / n;
  for (let i = 0; i < n; i++) {
    const d = start + (i + 0.5) * stride,
      h = at(d);
    p.box(x, -1.579, d, w, h + 1.491, stride, paint.post);
    p.box(x, h - 0.093, d + 0.031, w + 0.137, 0.094, stride + 0.054, plank);
  }
  for (const a of [left, right]) timberRail(f, p, [a, start], [a, end], top, bottom, 0, paint);
  return (a, d) => (a >= left && a <= right && d >= start && d < end ? at(d) : undefined);
}

export function rearDeck(f, p) {
  const high = 1.066,
    lip = 3.012,
    left = 3.411,
    right = 17.967;
  platform(f, p, left, right, 0.024, lip, high, cedar);
  entrance(f, p, 5.787, high, 0.134);
  // Path 224 widens just here, under the last tread of the straight run.
  const start = 12.217,
    end = 16.708;
  const stair = steps(f, p, start, end, lip, 6.492, high, 4, cedar);
  const projection = 4.226;
  platform(f, p, left, start, lip, projection, high, cedar);
  timberRail(f, p, [left, 0.196], [left, projection], high, high, 0, cedar);
  timberRail(f, p, [right, 0.196], [right, lip], high, high, 0, cedar);
  timberRail(f, p, [left, projection], [start, projection], high, high, 0, cedar);
  timberRail(f, p, [end, lip], [right, lip], high, high, 0, cedar);
  f.walkLevel = (x, d) => {
    if (x < left || x > right || d < 0) return;
    return d <= lip || (d <= projection && x < start) ? high : stair(x, d);
  };
}

export function fourthPorch(f, p) {
  const x = f.w / 2,
    high = 1.871,
    rear = -4.932,
    lip = -0.284,
    far = -17.931,
    toe = -11.239,
    head = -3.079,
    edge = -1.054;
  f.recess = arcade(f, 9.116, [[-Infinity, Infinity, -rear]]);
  entrance(f, p, x, high, rear + 0.122);
  for (const s of [-1, 1]) {
    const a = x + s * 3.614;
    p.box(a, high - 0.046, lip, 0.41, 7.411, 0.438, ash.post);
    p.box(a, 8.583, lip, 0.625, 0.452, 0.631, rim);
    glazing(f, p, x + s * 2.66, high + 1.499, 1.198, 4.953, { z: rear + 0.196, tint: stile, rows: 2 });
  }
  p.box(x, 8.987, -2.222, f.w + 0.341, 0.356, 5.396, ash.post);
  p.box(x, 9.275, 0.383, f.w + 0.492, 0.416, 0.468, rim);
  // Riser returns fall *under* this porch. The path stays
  // level outside it, and the usable route comes in from the side.
  const nose = -2.667;
  platform(f, p, head, 7.643, rear, nose, high, ash);
  platform(f, p, head, 1.221, nose, lip, high, ash);
  platform(f, p, 6.615, 7.643, nose, lip, high, ash);
  const stair = steps(f, p, 1.221, 6.615, nose, 0.036, high, 3, ash);
  timberRail(f, p, [head, lip], [1.221, lip], high, high, 0, ash);
  timberRail(f, p, [6.615, lip], [7.643, lip], high, high, 0, ash);
  timberRail(f, p, [7.643, lip], [7.643, rear], high, high, 0, ash);

  // The two mapped segments straddle a turn. Enter the lower pad
  // through the gap on the north side and climb parallel to the wall.
  const low = (f.rise?.((far + toe) / 2, edge) ?? 0) + 0.375;
  const ramp = (a) => blend(low, high, (a - toe) / (head - toe));
  const front = -1.131;
  platform(f, p, far, toe, -7.973, edge, low, ash);
  timberRail(f, p, [far, -7.953], [far + 0.491, -2.411], low, low, 0, ash);
  rail(p, toe, low - 0.129, head, high - 0.129, (rear + front) / 2, 0.258, front - rear, plank);
  for (const [d, side] of [
    [front, -1],
    [rear, 1],
  ]) {
    rail(p, toe, low - 0.393, head, high - 0.393, d, 0.294, 0.182, ash.cap);
    timberRail(f, p, [toe, d], [head, d], low, high, side, ash);
  }
  if (f.fine)
    for (let i = 1; i < 14; i++) {
      const a = blend(toe, head, i / 14);
      p.box(a, ramp(a) - 0.017, (rear + front) / 2, 0.031, 0.026, front - rear, ash.cap);
    }
  f.walkLevel = (a, d) => {
    if (a < far || a > 7.643) return;
    if (a < toe) return d >= -7.973 && d < edge ? low : undefined;
    if (d < rear) return;
    if (a < head) return d <= front ? ramp(a) : undefined;
    return d <= nose || (d <= lip && (a < 1.221 || a > 6.615)) ? high : stair(a, d);
  };
}
