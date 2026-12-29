// The high entrance sits on a separate landing beside the clock. In the
// local frame of the 24.58 ft wall the treads descend in positive z,
// reaching the north edge of mapped path 230 at about z = 21.3.
import { arcade } from "../shopfronts/arcade.mjs";
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";

const high = 11.13,
  front = 13.45,
  left = 18.54,
  right = 25.63,
  edge = 21.31,
  landing = 4.37,
  concrete = 0xbfb19a,
  cap = 0xd5cdbd,
  dark = 0x4a5052,
  steel = 0x949a97,
  glassFrame = 0xd5d6cc,
  reveal = 0xb2a392;

function stair(f, p) {
  const mid = (left + right) / 2;
  // Use Walk's interpolated ground at the toe and the survey elevation
  // at the deck. A smooth camera surface meets the same endpoints.
  const toe = (f.rise?.(mid, edge) ?? 0) + 0.381;
  const level = (z) => high + Math.max(0, (z - landing) / (edge - landing)) * (toe - high);
  f.walkLevel = (x, z) => {
    if (x < 0 || x > right || z < 0 || z > edge) return;
    if (x < left) return z <= front ? high : undefined;
    return level(z);
  };
  p.box(mid, 0.04, landing / 2, right - left, high - 0.04, landing, concrete);
  const steps = 14,
    depth = (edge - landing) / steps;
  for (let i = 0; i < steps; i++) {
    const z = landing + (i + 0.5) * depth;
    const y = level(z);
    p.box(mid, 0.01, z, right - left, y - 0.13, depth + 0.018, concrete);
    p.box(mid, y - 0.129, z + 0.05, right - left + 0.04, 0.13, depth + 0.12, cap);
  }
  // Handrails wrap the top and bottom landings with short level grips.
  for (const x of [left + 0.28, right - 0.28]) {
    const side = pivot(p, x, 0, -Math.PI / 2);
    const hand = 3.01;
    for (const z of [1.61, landing, 6.29, 10.15, 13.65, 17.45, edge])
      p.column(x, level(z) - 0.38, z, 0.14, hand + 0.38, dark);
    rail(side, 1.51, high + hand, landing, high + hand, 0, 0.161, 0.161, dark);
    rail(side, landing, high + hand, edge, toe + hand, 0, 0.161, 0.161, dark);
    rail(side, edge, toe + hand, edge + 0.77, toe + hand, 0, 0.161, 0.161, dark);
  }
}

function fence(f, p, w, z) {
  for (const y of [high + 0.37, high + 3.32]) p.box(w / 2, y, z, w, 0.142, 0.168, dark);
  const n = Math.ceil(w / 4.15);
  for (let i = 0; i <= n; i++) p.box((w * i) / n, high, z, 0.167, 3.42, 0.16, steel);
  if (f.dist > 208) return;
  for (let i = 0; i < n * 8; i++) if (i % 8) p.box((w * i) / (n * 8), high + 0.38, z, 0.074, 2.94, 0.074, dark);
}

export function upperEntry(f, p) {
  const { w } = f,
    bay = 8.36,
    setback = 10.17,
    soffit = 22.04;
  f.recess = arcade(f, soffit, [
    [-Infinity, bay, 0],
    [bay, Infinity, setback],
  ]);
  p.box(left / 2, 0.05, front / 2, left, high - 0.39, front, concrete);
  for (const y of [4.18, 7.99]) p.box(left / 2, y, front + 0.08, left, 0.14, 0.22, reveal);
  p.box(left / 2, high - 0.38, front / 2, left + 0.36, 0.38, front + 0.34, cap);
  fence(f, p, left - 0.16, front - 0.1);
  fence(f, pivot(p, left - 0.16, front - 0.1, Math.PI / 2), front - landing - 0.1, 0);
  stair(f, p);
  glazing(f, p, bay / 2, high + 0.18, bay - 0.42, 10.46, { kind: 5, cols: 3, rows: 3, tint: glassFrame, z: 0.29 });
  const side = pivot(p, bay, 0, Math.PI / 2);
  side.box(setback / 2, 0.03, -0.11, setback, soffit, 0.33, concrete);
  glazing(f, side, setback / 2, high + 0.02, setback - 0.28, 10.69, {
    kind: 3,
    cols: 3,
    transom: 2.25,
    tint: glassFrame,
    z: 0.32,
  });
  p.box((bay + w) / 2, high - 0.42, -setback / 2, w - bay + 0.05, 0.43, setback + 0.2, cap);
  p.box(w / 2, soffit - 0.26, -3.83, w + 0.51, 0.28, 12.85, reveal);
  p.box(w / 2, soffit - 0.16, 1.08, w + 0.58, 1.71, 2.52, steel);
  p.box(w / 2, 23.47, 1.45, w + 0.91, 0.49, 2.11, glassFrame);
  for (let i = 0; i < 4; i++) p.box(8.55 + i * 5.23, soffit - 0.53, -4.05, 0.36, 0.4, 12.64, dark);
  for (const z of [-6.35, 1.44]) rail(p, -0.16, 41.68, w - 0.82, 23.91, z, 0.113, 0.124, steel);
}

export function upperReturn(f, p) {
  f.recess = arcade(f, 22.04, [
    [-Infinity, 10.17, null],
    [10.17, Infinity, 0],
  ]);
  p.box(f.w / 2, 22.03, 0.165, f.w + 0.39, 1.6, 0.61, steel);
  p.box(f.w / 2, 23.47, 0.25, f.w + 0.64, 0.52, 0.71, glassFrame);
}
