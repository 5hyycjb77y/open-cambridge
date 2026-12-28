// Washburn Hall. PCA's roof plan gives a 15 ft grid and eight existing
// skylights. The Phillips Place gallery is higher than the campus entrance.
import { centres, pair, rail, iron } from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { panel, offset, corner } from "./panels.mjs";

const pier = 0xc5b69f, field = 0xa79a8d, bright = 0xdeddd9, concrete = 0xaaa08e;
const aluminum = 0xb7b6b0, shadow = 0x474542, brick = 0x984f38, edge = 0x817569;
const landing = 6.63, lobby = 3.67;

export const studies = {
  8510: site(8510, "Washburn Hall · Washburn Commons", "concrete", field, 0x756e67, 2,
    49, 101.16, { minW: 2.4, minH: 3.2 }),
};

function coping(p, x, h, w, d) {
  p.box(x, h - 1.39, 0.33, w, 0.23, d, edge);
  p.box(x, h - 1.19, 0.34, w + 0.23, 1.11, d + 0.24, bright);
  p.box(x, h - 0.33, 0.43, w + 0.28, 0.089, d + 0.23, aluminum);
  p.box(x, h - 0.12, 0.47, w + 0.36, 0.19, d + 0.39, bright);
}

function storefront(f, p, x, y, w, h, door = false) {
  p.box(x, y, 0.13, w + 0.4, h, 0.39, shadow);
  p.glass(x, y + 0.18, 0.37, w, h - 0.29, door ? 3 : 1);
  const top = y + (door ? 7.85 : 8.61);
  for (const s of pair) {
    p.box(x + s * w / 2, y, 0.42, 0.27, h, 0.32, aluminum);
    if (door) {
      p.box(x + s * 3.22, y, 0.51, 0.23, top - y, 0.29, bright);
      p.box(x + s * 0.38, y + 2.8, 0.67, 0.11, 1.73, 0.17, bright);
    }
  }
  p.box(x, y, 0.43, 0.25, top - y, 0.33, bright);
  p.box(x, top, 0.45, w, 0.32, 0.29, bright);
  if (f.fine) p.box(x, y, 0.47, w, 0.29, 0.32, aluminum);
}

function railing(f, p, l, r, z, y, end = y, double = false) {
  const n = Math.ceil((r - l) / 7.53);
  rail(p, l, y + 3, r, end + 3, z, 0.141, 0.16, iron);
  if (double || f.fine) rail(p, l, y + 1.32, r, end + 1.32, z, 0.089, 0.093, iron);
  for (let j = 0; j <= n; j++)
    p.box(l + (r - l) * j / n, y + (end - y) * j / n, z, 0.14, 3.04, 0.15, iron);
}

// In the illustrated copy only, fold the two long upper walls back
// under the roof edge. Keep their common corner joined, with no thin fin
// extending across the end of the gallery.
function retreat(f, end) {
  const d = end ? 5.56 : 4.97;
  f.recess = face => [face.with(0, face[0].map(([x, y, v]) => {
    const u = ((x - f.X) * f.u + (y - f.Y) * f.v) / f.w;
    const dx = end ? 4.97 * (1 - u) : -5.56 * u;
    return [x + dx * f.u - d * f.v, y + dx * f.v + d * f.u, v];
  }))];
}

function gallery(f, p, end) {
  retreat(f, end);
  const count = end ? 3 : 6, inset = end ? 5.56 : 4.97, start = end ? 4.97 : 5.56;
  const q = offset(p, 0, 0, -inset);
  const length = end ? 40.36 : 90.04, pitch = length / count, x = start + length / 2;
  const h = f.h;
  coping(p, f.w / 2, h, f.w + 0.76, 1.41);
  p.box(f.w / 2, h - 1.38, -inset / 2, f.w, 0.26, inset + 0.63, concrete);
  p.box(f.w / 2, landing - 0.68, -inset / 2 - 0.27, f.w + 0.18, 0.68, inset - 0.35, concrete);
  railing(f, p, end ? 0.74 : 0.05, end ? f.w - 0.08 : f.w - 0.84, -0.93, landing);
  if (end) {
    for (const t of centres(3, x, pitch))
      q.glass(t, -0.09, 0.13, pitch - 1.27, 5.96, 1);
    p.box(f.w, 0, -inset / 2, 0.29, 19.39, inset, brick);
  } else {
    // Low red base under the elevated gallery. Existing walls and the
    // public sidewalk outside the footprint remain separate.
    f.kind = "brick";
    f.tone = brick;
    p.box(0.18, 0.36, -2.74, 0.54, 19.11, 4.53, brick);
    p.box(2.62, 6.61, -4.45, 5.21, 14.54, 1.36, brick);
  }
  for (let i = 0; i <= count; i++) {
    const u = start + i * pitch;
    q.box(u, -0.95, 0.41, 1.26, h - 0.24, 1.47, pier);
    if (!end) {
      q.box(u, 0.28, 1.14, 0.81, 5.7, 1.71, brick);
      if (f.fine) q.box(u + 0.51, 0.53, 0.61, 0.19, 5.38, 0.21, 0x683c33);
    }
    if (i === count) continue;
    const a = u + pitch / 2;
    const size = pitch - 1.27;
    q.glass(a, 21.27, 0.28, size, h - 22.76, 1);
    q.box(a, 20.72, 0.47, size, 0.57, 0.92, pier);
    for (const s of pair) {
      const mid = a + s * (size + 5.6) / 4;
      q.box(mid, landing, 0.22, (size - 5.61) / 2, 14.07, 0.65, field);
      q.box(a + s * 2.95, landing, 0.49, 0.19, 14.08, 0.26, 0x746557);
      if (f.fine) panel(q, mid + s * 1.4, landing, 0.6, 0.066, 13.93, 0xac9582);
    }
    storefront(f, q, a, landing, 5.49, 14.08);
    if (f.dist < 345) q.box(a, landing + 10.72, 0.41, 5.57, 0.18, 0.26, aluminum);
  }
}

function flight(f, p, x, width, depth, height) {
  const n = Math.max(1, Math.round((height - (f.rise?.(x, depth + 6) ?? 0)) / 0.57));
  p.box(x, -0.95, depth / 2, width, height + 0.95, depth, concrete);
  for (let j = 0; j < n; j++)
    p.box(x, -1.63, depth + 0.49 + 1.05 * j, width, height + 1.1 - 0.57 * j, 1.07,
      j % 2 ? concrete : 0xb6b0a4);
  for (const s of pair) {
    const q = corner(p, x + s * (width / 2 - 0.35), depth, -1);
    railing(f, q, -depth, 0, 0, height);
    railing(f, q, 0, n * 1.05, 0, height, height - 0.57 * n);
  }
}

function campus(f, p) {
  const { w, h } = f;
  // Use the unjointed granular finish between uprights, without a second panel grid.
  f.kind = "stucco";
  const width = 120, pitch = 15, first = (w - width) / 2, entry = 5;
  const x = first + (entry + 0.5) * pitch;
  coping(p, w / 2, h, w + 0.78, 2.63);
  p.box(w / 2, h - 1.41, 1.55, w + 1.02, 0.27, 3.32, pier);
  p.box(w / 2, -1.15, 0.21, w, lobby + 1.17, 0.66, concrete);
  for (let i = 0; i <= 8; i++) {
    const u = first + i * pitch, a = u + pitch / 2;
    p.box(u, -0.94, 0.57, 1.04, h - 0.31, 1.34, pier);
    if (i === 8) break;
    p.glass(a, 14.87, 0.4, 13.91, 3.01, 1);
    p.box(a, 14.22, 0.47, 14.04, 0.61, 0.86, pier);
    if (i === entry || i === 0) {
      storefront(f, p, a, lobby, i === 0 ? 7.03 : 12.96, 10.56, true);
      continue;
    }
    // Slender lights run all the way to the upper band on either
    // side of near-square exposed aggregate panels.
    for (const s of pair) {
      p.glass(a + s * 6.52, 4.61, 0.56, 0.82, 9.61, 1);
      p.box(a + s * 5.94, 4.63, 0.47, 0.29, 9.86, 0.45, shadow);
      if (f.fine) for (const y of [7.82, 11.18])
        p.box(a + s * 6.52, y, 0.68, 0.87, 0.134, 0.14, aluminum);
    }
    p.glass(a, 2.16, 0.59, 13.89, 2.32, 1);
    p.box(a, 4.28, 0.52, 12.15, 0.43, 0.62, edge);
    if (i === entry + 1 && f.dist < 248)
      p.sign(a, 9.21, 0.34, 10.01, 1.13, "WASHBURN COMMONS", 0x746856, bright);
  }
  flight(f, p, first + pitch / 2, 7.91, 1.2, lobby);
  // The landing is above the low return of the ramp. The rails follow
  // each sloping edge independently down to the paved end.
  p.box(x - 0.55, -0.83, 3.95, pitch + 2.63, lobby + 0.83, 7.75, concrete);
  railing(f, corner(p, x - 9.42, 0, -1), 0.41, 7.73, 0, lobby, lobby, true);
  railing(f, p, x - 9.42, x + 7.41, 7.73, lobby, lobby, true);
  const start = x + 7.41, finish = w - 4.76, widthRun = finish - start;
  const low = (f.rise?.(finish, 4.29) ?? 0.56) + 0.28;
  const dy = low - lobby;
  p.box((start + finish) / 2, (lobby + low) / 2 - 0.72, 4.39,
    Math.hypot(widthRun, dy), 0.72, 6.87, concrete, Math.atan2(dy, widthRun));
  for (const z of [1.13, 7.64]) {
    railing(f, p, start, finish, z, lobby, low, true);
    for (let j = 1; j < 4; j++) {
      const u = start + widthRun * j / 4;
      p.box(u, -0.92, z, 0.69, lobby + dy * j / 4 + 0.41, 0.77, edge);
    }
  }
}

function vestibule(f, p) {
  const { w, h } = f, x = w / 2 - 0.65;
  coping(p, w / 2, h, w + 1.07, 4.54);
  p.box(x, 0.19, 0.24, w - 1.08, lobby - 0.19, 0.71, concrete);
  p.glass(x, lobby, 0.26, w - 2.91, 14.21, 1);
  for (const s of pair) {
    p.box(x + s * (w / 2 - 1.63), 0.13, 0.45, 0.95, 17.92, 1.12, pier);
    p.box(x + s * 4.24, 3.43, 0.46, 0.4, 10.94, 0.65, pier);
    p.box(x + s * 1.85, 3.57, 0.53, 3.63, 10.64, 0.47, 0xb8aaa0);
    p.box(x + s * 0.32, 7.13, 0.89, 0.16, 1.54, 0.27, bright);
  }
  p.box(x, 14.26, 0.46, w - 2.73, 0.51, 0.88, pier);
  flight(f, p, x, 8.01, 2.31, lobby);
}

function roofPlant(p) {
  // Grid and curb locations from the PCA plan, aligned to the aerial.
  const y = 19.42;
  for (const [i, x] of [-12.04, -23.02].entries()) for (const [j, z] of centres(4, -28.1, 6.13).entries()) {
    p.box(x, y - 0.15, z, 3.72, 0.85, 3.72, shadow);
    p.box(x, y + 0.63, z, 3.26, 0.22, 3.26, aluminum);
    p.box(x, y + 0.79, z, 2.85, 0.45, 2.85, i === 1 && j === 2 ? 0x88969b : 0xe1ded2);
  }
  for (const [x, z, a, b, h] of [[-6.18, -30.38, 4.19, 8.96, 4.01], [-36.6, -13.31, 5.76, 3.62, 1.92],
    [-38.33, -27.99, 5.14, 5.82, 2.14]]) {
    p.box(x, y - 0.18, z, a + 0.68, 1.21, b + 0.64, 0x555450);
    p.box(x, y + 0.95, z, a, h - 1, b, 0xb3b7b6);
  }
  p.column(-38.33, y + 2.11, -27.99, 3.46, 1.41, edge);
  p.column(-4.14, y, -23.69, 2.25, 3.05, aluminum);
  p.column(10.31, 26.55, -42.39, 3.67, 0.67, 0x4c4947);
}

function highWindows(f, p) {
  const n = Math.max(1, Math.round(f.w / 15));
  const pitch = f.w / n;
  coping(p, f.w / 2, f.h, f.w + 0.86, 1.29);
  for (const a of centres(n, f.w / 2, pitch)) {
    p.glass(a, 0.29, 0.23, pitch - 0.83, f.h - 1.69, 1);
    p.box(a - pitch / 2, 0, 0.28, 0.76, f.h - 1.22, 0.83, pier);
  }
}

function service(f, p) {
  const { h, w } = f;
  f.tone = brick;
  f.kind = "brick";
  coping(p, w / 2, h, w + 0.34, 1.38);
  p.box(w / 2, 13.2, 0.14, w + 0.11, 0.42, 0.63, edge);
  p.glass(w / 2, 13.69, 0.22, w - 1.18, h - 15.22, 1);
  const n = Math.max(1, Math.round(w / 15));
  for (let i = 0; i <= n; i++) p.box(i * w / n, 0.34, 0.35, 0.91, h - 1.62, 0.87, pier);
  if (w > 40) {
    p.box(36.75, 1.22, 0.22, 6.94, 11.38, 0.63, aluminum);
    p.box(36.75, 1.32, 0.56, 6.29, 10.9, 0.27, 0x73685b);
    p.box(36.75, 1.31, 0.77, 0.14, 10.96, 0.16, shadow);
    flight(f, p, 36.75, 8.55, 1.98, 1.71);
  }
}

export function draw(f, p) {
  if (f.front) {
    gallery(f, p, false);
    roofPlant(p);
  } else if (f.base > 18) highWindows(f, p);
  else if (f.w > 120) campus(f, p);
  else if (f.h > 25 && f.w > 43) gallery(f, p, true);
  else if (f.bearing > 305 && f.w > 22) vestibule(f, p);
  else service(f, p);
  return true;
}
