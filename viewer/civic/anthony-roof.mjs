// Saint Anthony. Plan coordinates in feet from the north end of the
// Cardinal Medeiros wall. All seam heights follow individual triangles.
import { seamedPlane } from "./standing-seams.mjs";

const seam = 0x6a6663,
  lip = 0xc6c1b8,
  glass = 0x68808a,
  metal = 0x77848a,
  opal = 0xbec4bd;

function finish({ center, back, low, dx, dz }) {
  const tower = low > 75,
    nave = center < 97,
    lantern = low > 39 && low < 44 && back > -68;
  const ridge = nave && low < 22 && Math.abs(dx) > 0.14 && Math.abs(dz) > 0.14;
  return {
    tone: tower ? metal : lantern ? glass : ridge ? 0x999995 : nave ? 0x96908b : 0x817b70,
    spacing: tower ? 1.19 : lantern ? 2.74 : ridge ? 2.05 : nave ? 1.94 : 2.26,
    seam,
    lip,
    lights: ridge ? { bottom: 24.11, top: 32.2, tint: opal } : null,
  };
}
export function standingSeams(f, p) {
  const { X, Y, u, v } = f;
  const roof = f.roof ?? [];
  const local = roof.map((t) => t.map(([x, y, h]) => [(x - X) * u + (y - Y) * v, (x - X) * v - (y - Y) * u, h]));
  const highest = local.flat().filter((q) => q[2] > 84 && q[2] < 84.1);
  if (local.length !== 122 || !highest.length) return;
  for (const tri of local) seamedPlane(f, p, tri, finish);
  // Narrow white cross above the octagonal centre.
  p.column(38.82, 45.5, -51.05, 0.39, 7.68, 0xe6e5d8);
  p.box(38.82, 51.03, -51.05, 4.64, 0.36, 0.36, 0xe6e5d8);
}
