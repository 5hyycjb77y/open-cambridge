// 170 Fawcett. The low barrel roof and the rear gable are different
// City buildings. The latter crosses the 170 / 170A lot line. Both
// overlaps are part of the snapshot key, even on the unseen rear wall.
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { band, facing, letters } from "./joinery.mjs";
import { charcoal, flashing, lamp, oxide, roofAt, steel, zinc } from "./shed-parts.mjs";

const metal = { kind: "metal", floors: 1, minW: 2.2, minH: 5, bearing: 190, seams: true };
export const mill = {
  12864: { ...metal, tone: 0xc8c7bd, roof: 0xd8dad2, paint: barrel },
  12958: { ...metal, address: "176-R Fawcett St", tone: 0xe2dfcd, roof: 0xc9cdc8, paint: gable },
};

const pipe = 0xabb4b8,
  apron = 0x99968e;

// Round horizontal duct on a bent plan axis. The normals bisect the
// turns so the mitres meet. The far version has a hexagonal section.
function duct(f, p, route, level, diameter) {
  const n = f.fine && !f.mobile ? 12 : 8;
  let prev;
  let previousDirection;
  for (const [i, [x, y]] of route.entries()) {
    const [u, v] = route[i + 1] || [x, y];
    const length = Math.hypot(u - x, v - y);
    const next = length ? [(u - x) / length, (v - y) / length] : previousDirection;
    const [dx, dy] = previousDirection ?? next;
    const width = diameter / (2 * (1 + next[0] * dx + next[1] * dy));
    const ring = Array.from({ length: n }, (_, j) => {
      const angle = Math.PI * 2 * j / n,
        r = width * Math.cos(angle);
      return [x - (next[1] + dy) * r, level + Math.sin(angle) * diameter / 2, -y - (next[0] + dx) * r];
    });
    if (prev) {
      const projection = Math.abs(dx) > Math.abs(dy) ? "wall" : "side";
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n;
        p.form([prev[j], prev[k], ring[k], ring[j]], 0, pipe, projection);
      }
    }
    prev = ring;
    previousDirection = next;
  }
}

function millwork(f, p) {
  // The two large elbows clear the same curved roof. The short stack
  // and the return farther west follow separate laser clusters.
  const at = roofAt(f);
  if (![at(34, 56.7), at(34, 74.6), at(7.4, 32.7), at(26.6, 87.3),
    at(58.9, 64), at(58.9, 86), at(58.9, 110), at(40.2, 66.1), at(18.6, 83.8), at(13.1, 99.3)]
    .every(Number.isFinite)) return;
  const stand = (x, d, w, top, paint = pipe) => {
    const seat = at(x, d);
    if (!(seat > 0 && seat < top)) return;
    p.column(x, seat - 0.63, -d, w, top - seat + 0.63, paint);
    if (f.fine) p.column(x, seat - 0.31, -d, w * 1.15, 0.67, steel);
  };
  stand(7.4, 32.7, 1.74, 28.26, 0x955938);
  p.column(7.4, 28.07, -32.7, 2.16, 0.42, 0x7d5142);
  stand(34, 56.7, 3.15, 26.43);
  stand(34, 74.6, 3.15, 26.43);
  duct(f, p, [[34,56.7],[58.8,56.7],[62.1,57.9],[64.2,61.6],[64.2,124],[61.6,129.2],[56,130.9]], 26.43, 3.21);
  duct(f, p, [[34,74.6],[52.6,74.6],[56.2,76.1],[60,85],[64.2,92.5]], 26.43, 3.21);
  // The vertical run in the aerials is east of the eaves. Brackets
  // extend from the mill rather than from an invented roof extension.
  for (const d of [64, 86, 110]) {
    for (const x of [58.9, 64.2]) p.box(x, x > 60 ? 0 : at(x,d) - 0.58, -d, 0.39,
      x > 60 ? 24.82 : 25.4 - at(x,d), 0.41, steel);
    p.box(61.38, 24.54, -d, 6.97, 0.34, 0.42, steel);
  }
  p.column(64.2, 24.4, -93.9, 5.44, 8.07, 0xd1c8b1);
  p.column(64.2, 32.47, -93.9, 5.71, 0.44, zinc);
  for (const d of [91.8, 96]) {
    p.box(64.2, 24.19, -d, 6.21, 0.27, 0.32, steel);
    rail(p, 60.56, 16.81, 66.85, 24.25, -d, 0.34, 0.33, steel);
  }
  for (const x of [61.5, 66.9]) p.box(x, 24.12, -93.9, 0.36, 0.32, 5.46, steel);
  stand(40.2, 66.1, 1.43, 29.21);
  duct(f, p, [[40.2,66.1],[31.3,66.1],[28,67.2],[26.6,70.6],[26.6,116.9],[29.8,122.5],[34,123.7],[53.6,123.7],[55.6,129.7]], 29.21, 1.82);
  for (const [x, d] of [[18.6,83.8],[13.1,99.3]]) {
    stand(x, d, 1.53, 29.21);
    duct(f, p, [[x,d],[23,d],[26.6,d + 1.83]], 29.21, 1.5);
  }
  if (f.fine) for (const d of [74, 92, 111]) stand(26.6, d, 0.31, 28.58, steel);

  // Tall receiver behind the roof. Locations and top levels come from
  // the scan and two overhead views. Lower framing is illustrative.
  const tank = 0xd7cbb1,
    dark = 0x566358;
  for (const x of [50.3, 60.4])
    for (const d of [126.1, 135.7]) p.box(x, 0, -d, 0.74, 30.2, 0.72, dark);
  p.column(55.4, 24.2, -130.9, 13.83, 26.42, tank);
  p.column(55.4, 50.62, -130.9, 14.1, 0.69, 0xe6ddc9);
  for (const y of [25, 36, 46]) p.column(55.4, y, -130.9, 14.04, 0.24, 0x9d9480);
  for (const x of [40.23, 48.9])
    for (const d of [141.16, 150]) p.box(x, 0, -d, 0.62, 46, 0.63, dark);
  p.box(44.6, 39.3, -145.54, 10.26, 13.68, 10.94, 0x6c7568);
  p.column(44.6, 52.7, -145.54, 7.84, 11.91, 0xc6c5b7);
  p.column(44.6, 64.61, -145.54, 8.2, 0.61, zinc);
  if (f.fine) {
    for (const d of [125.9, 135.7]) {
      rail(p, 50.3, 3, 60.4, 21.88, -d, 0.32, 0.39, dark);
      rail(p, 60.4, 3, 50.3, 21.88, -d, 0.32, 0.39, dark);
    }
    for (const y of [11.1, 23.7, 37.1]) p.box(44.6, y, -145.5, 9.5, 0.56, 9.65, dark);
  }
}

function barrel(f, p) {
  if (f.front || facing(f, 10) && f.w > 50) {
    // The City roof consists of eight straight chords and a low wing.
    const x = [0, 7.3, 14.9, 22.6, 30.4, 38.2, 45.9, 53.5, 60.8],
      z = [15.3, 18.02, 19.94, 21.12, 21.53, 21.12, 19.94, 18.02, 15.3];
    for (let i = 1; i < x.length; i++) rail(p, x[i - 1], z[i - 1], x[i], z[i], 0.14, 0.41, 0.45, steel);
    if (f.front) {
      rail(p, 60.74, 15.3, f.w, 13.2, 0.15, 0.44, 0.5, steel);
      if (f.roof?.length) millwork(f, p);
    }
    // Plain end wall. The reference door is in the other building.
    band(f, p, 12.82, 0.31, 0.21, oxide);
    if (f.fine) for (const u of x)
      p.box(Math.max(0.09, Math.min(f.w - 0.09, u)), 1.2, 0.052, 0.16, 11.59, 0.13, 0x989589);
  } else {
    band(f, p, f.h - 0.29, 0.32, 0.49, steel);
    if (f.w > 32) for (const x of [0.51, f.w - 0.51]) p.column(x, 0, 0.25, 0.44, f.h - 0.15, zinc);
  }
  band(f, p, 0, 1.26, 0.17, apron);
  return true;
}

function gable(f, p) {
  if (facing(f, 100) || facing(f, 280)) {
    flashing(f, p, oxide, facing(f, 100) ? 36.71 : 34.27, 28.05);
    band(f, p, 0, 1.87, 0.12, apron);
    band(f, p, 1.81, 0.17, 0.18, oxide);
    if (facing(f, 100)) {
      for (const x of [24.48, 53.7]) lamp(f, p, x, 16.32);
      p.box(33.21, 21.64, 0.28, 0.94, 1.25, 0.62, steel);
    }
  } else flashing(f, p, oxide);
  if (!f.front) return true;
  const x = 76.74,
    y = 1.98;
  // The yard is higher at this door than along the east wall. Extend
  // the level threshold into the yard and slope the apron down to grade.
  const a = 46.5,
    b = f.w - 0.6,
    end = 14.8;
  const za = ground(f, a, end),
    zb = ground(f, b, end);
  p.box((a + b) / 2, -0.3, 1.81, b - a, y + 0.3, 3.64, apron);
  p.form([[a,y,3.62],[b,y,3.62],[b,zb,end],[a,za,end]], 0, apron, "plan");
  for (const [u, foot] of [[a,za],[b,zb]])
    p.form([[u,y,3.62],[u,foot,end],[u,foot - 0.31,end],[u,-0.19,3.62]], 0, steel, "side");
  for (const u of [53.95, f.w - 0.62]) p.column(u, 0, 0.27, 0.42, f.h - 0.18, oxide);
  p.box(x, y, 0.1, 3.42, 7.32, 0.26, oxide);
  p.box(x, y + 0.12, 0.24, 3.08, 6.97, 0.16, 0x979b99);
  p.box(x, 9.36, 0.17, 3.17, 1.85, 0.24, 0xe2e6db);
  letters(f, p, x, 9.68, 0.32, 2.27, 1.24, "P ↑", 0x224b44);
  lamp(f, p, 57.17, 18.41);
  if (f.fine) {
    p.box(x + 1.21, y + 3.12, 0.4, 0.09, 1.02, 0.23, charcoal);
    p.box(x, y, 0.34, 3.19, 0.12, 0.62, steel);
  }
  return true;
}
