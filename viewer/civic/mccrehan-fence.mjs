// Retain the entire City fence run, including the divider beneath
// the shade. The October 2020 photograph shows chain link and a top rail.
import { fences } from "../chain-link.mjs";

export const poolFence = [
  -68485, 59660, -69077, 59881, -69305, 59945, -69386, 59984, -69463, 60044, -69521, 60128, -69551, 60205, -69561,
  60304, -69539, 60396, -69496, 60473, -69480, 60495, -69378, 60593, -69170, 60787, -68582, 60033, -68496, 60041,
];

export function partition(f, base, p) {
  const { X, Y, u, v } = f;
  const local = (x, y) => [(x - X) * u + (y - Y) * v, (x - X) * v - (y - Y) * u];
  const rise = (x, z) => f.rise?.(x, z) ?? 0;
  const line = [];
  for (let i = 0; i < poolFence.length; i += 2) line.push([poolFence[i] / 10, poolFence[i + 1] / 10]);
  const frame = {
    post([a, b, h], height, d, tint) {
      const [x, z] = local(a, b);
      p.column(x, rise(x, z) + h, z, d, height, tint);
    },
    bar([a, b, h], [c, d], width, height, tint) {
      const [x, z] = local(a, b),
        [i, j] = local(c, d);
      const run = Math.hypot(i - x, j - z),
        delta = rise(i, j) - rise(x, z);
      p.box(
        (x + i) * 0.5,
        rise(x, z) + h + delta * 0.5,
        (z + j) * 0.5,
        Math.hypot(run, delta),
        height,
        width,
        tint,
        Math.atan2(delta, run),
        Math.atan2(z - j, i - x),
      );
    },
  };
  const wire = fences(frame, [[line, 5.91]], { name: "McCrehan spray deck fence", color: 0x818987, fine: true });
  const pos = wire.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [x, z] = local(pos.getX(i), -pos.getZ(i));
    pos.setY(i, pos.getY(i) + base + rise(x, z));
  }
  return wire;
}
