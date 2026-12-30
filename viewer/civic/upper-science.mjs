// The brick wing on Gerry's Landing. In this frame the door is only
// about a third of the way along the wall. Align it with the low canopy
// and landing visible in the 2021 returns, not the centre of the roof.
import { glazing } from "./glazing.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { blend, guard } from "./ramp-rails.mjs";

const masonry = 0x8b4838,
  bond = 0x874733,
  stone = 0xd4c8b4,
  dark = 0x373e40,
  steel = 0x566264;
const entry = 43.57,
  landing = 5.27,
  bottom = 8.92;

function stair(f, p, deck) {
  const width = 15.68,
    half = width / 2;
  const edge = (x, z) => (f.rise?.(x, z) ?? 0) + 0.37;
  f.walkLevel = (x, z) => {
    if (z < 0 || z > bottom || Math.abs(x - entry) > half) return;
    return blend(deck, edge(x, z), (z - landing) / (bottom - landing));
  };
  p.box(entry, 0.07, landing / 2, width, deck - 0.07, landing, 0xb5a893);
  const step = (bottom - landing) / 3,
    low = edge(entry, bottom);
  for (let i = 0; i < 3; i++) {
    const y = blend(deck, low, (i + 1) / 4);
    p.box(entry, 0.08, landing + step * (i + 0.5), width - 1.06, y - 0.08, step, 0x9e9182);
    p.box(entry, y - 0.136, landing + step * (i + 0.5) + 0.035, width - 1.05, 0.14, step + 0.07, stone);
  }
  for (const s of [-1, 1]) {
    const x = entry + s * (half - 0.23);
    p.box(x, 0.05, (landing + bottom) / 2, 0.46, deck - 0.05, bottom - landing, 0xb1a794);
    guard(p, x, 0.6, x, landing, deck, deck);
    guard(p, x, landing, x, bottom, deck, low);
  }
}

function strip(p, a, b) {
  const x = (a + b) / 2;
  for (const y of [10.35, 32.67]) p.box(x, y, 0.106, b - a, 0.779, 0.32, stone);
}
function windows(f, p, x, w, baseW = w) {
  for (const y of [14.03, 25.23]) {
    glazing(f, p, x, y, w, 7.28, {
      z: 0.206,
      cols: Math.round(w / 3.88),
      rows: 3,
      kind: 4,
      bar: 0.129,
      tint: dark,
    });
    p.box(x, y - 0.23, 0.18, w + 0.42, 0.22, 0.55, bond);
    if (f.dist > 300) continue;
    const c = Math.max(1, Math.round(w / 10.9));
    for (let k = 0; k < c; k++) {
      const a = x + w * ((k + 0.5) / c - 0.5),
        b = Math.min(4.89, (w / c) * 0.5);
      p.box(a, y - 2.22, 0.175, b, 1.32, 0.26, dark);
      if (f.fine) for (let i = 0; i < 4; i++) p.box(a, y - 2.08 + i * 0.283, 0.349, b - 0.04, 0.093, 0.14, steel);
    }
  }
  if (baseW)
    glazing(f, p, x, 4.04, baseW, 6.11, { z: 0.231, kind: 4, cols: Math.round(baseW / 4), rows: 2, tint: dark });
}

export function academy(f, p) {
  // Without terrain the datum is zero everywhere. Preserve the rise
  // from the walk to the doors in that view.
  const x = entry,
    deck = f.rise ? 6.43 : 2.39;
  f.recess = arcade(f, 32.72, [
    [-Infinity, x - 4.311, 0],
    [x - 4.311, x + 4.311, 0.31],
    [x + 4.311, Infinity, 0],
  ]);
  strip(p, 0, 35.19);
  strip(p, 51.95, f.w);
  p.box(f.w / 2, f.h - 0.68, 0.04, f.w + 0.37, 0.7, 0.74, dark);
  // Left pair and a narrow bay, then two broad labs and an end bay.
  for (const [a, w] of [
    [5.61, 7.8],
    [17.93, 12.74],
    [30.18, 6.1],
    [62.07, 19.04],
    [86.76, 20.95],
    [108.39, 13.23],
  ])
    windows(f, p, a, w);
  for (const s of [-1, 1]) {
    const a = x + s * 6.348;
    p.box(a, 0.05, 0.524, 4.087, f.h - 0.1, 1.23, masonry);
    p.box(a, 32.67, 1.114, 4.1, 0.79, 0.24, stone);
    p.box(a, 10.35, 1.114, 4.1, 0.78, 0.24, stone);
    p.box(a, 13.12, 1.344, 0.437, 1.471, 0.66, steel);
    p.box(a, 13.21, 1.684, 0.351, 1.288, 0.077, 0xe4dcca);
  }
  p.box(x, 32.67, 0.54, 16.78, 3.9, 1.28, masonry);
  p.box(x, 32.67, 1.201, 16.78, 0.79, 0.24, stone);
  p.box(x, f.h - 0.57, 0.54, 17.26, 0.666, 1.65, dark);
  glazing(f, p, x, deck + 0.026, 8.55, 8.24, { z: -0.155, kind: 3, cols: 2, transom: 1.25, tint: dark });
  glazing(f, p, x, deck + 8.32, 8.55, 24.32 - deck, { z: -0.168, kind: 4, cols: 3, rows: 6, tint: dark });
  for (const s of [-1, 1]) p.box(x + s * 0.31, deck + 2.8, 0.09, 0.13, 1.91, 0.32, steel);
  p.box(x, 16.57, 2.94, 10.74, 0.521, 6.29, stone);
  p.box(x, 17.063, 2.948, 10.84, 0.611, 6.32, steel);
  p.box(x, 17.33, 6.07, 10.91, 0.41, 0.224, 0xbbbbb2);
  stair(f, p, deck);
}

export function labReturn(f, p) {
  const { w, h, bearing } = f;
  strip(p, 0, w);
  p.box(w / 2, h - 0.66, 0.07, w + 0.29, 0.7, 0.73, dark);
  if (bearing < 6) {
    // Carry the upper lab lights onto the north return. The end
    // spacing is approximate where the trees screen the wall.
    for (const x of [10.43, 26.58, 42.58]) windows(f, p, x, 11.47, 0);
  } else {
    const n = w > 48 ? 3 : 2;
    for (let i = 0; i < n; i++) windows(f, p, (w * (i + 0.5)) / n, Math.min(13.25, w / n - 3));
  }
}
