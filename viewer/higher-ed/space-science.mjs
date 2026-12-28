// The Space Science Building, between Sears Tower and Perkin Laboratory.
// The north-south run is written in one frame. A dozen collinear edges
// in the footprint should not reset its structural grid.
import { centres, pair, white, iron } from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { local } from "./roof.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { dome } from "./domes.mjs";

const concrete = 0xc4b8a5, wall = 0xccc4b8, edge = 0xbcb3a5, mullion = 0xdddcd6;
const rail = 0x807f78, membrane = 0x414243, pale = 0xd9d9d1, shade = 0x5d5c56;
const base = 16.23, deck = 37.07, link = 27.01;

export const studies = {
  17049: site(17049, "Space Science Building · Observatory B", "concrete", wall, 0xaea99e,
    4, 90, 70.8, { height: base, peak: 54.35, minW: 2.5 }),
};

function bays(f, p, width, count, roof, floors, omit = () => false) {
  const pitch = width / count, size = pitch - 1.52, y = roof - 8.67;
  const near = f.dist < (f.mobile ? 156 : 326);
  p.box(width / 2, roof - 1.77, 0.18, width + 0.58, 1.74, 0.83, concrete);
  p.box(width / 2, roof - 0.21, 0.41, width + 0.64, 0.32, 0.71, white);
  for (let i = 0; i <= count; i++) {
    const x = pitch * i;
    p.box(x, roof - floors * 10.87 - 0.25, 0.42, 1.37, floors * 10.87 - 1.27, 1.03, concrete);
    if (i === count) continue;
    const a = x + pitch / 2;
    for (let j = 0; j < floors; j++) {
      const sill = y - j * 10.87;
      if (omit(a, sill)) continue;
      // The hill rises toward the covered links. Keep the head aligned
      // across each bay while lifting the sill above the higher jamb.
      const v = j === floors - 1 && p.rise ? Math.max(sill,
        p.rise(a - size / 2, 0.8) + 0.95, p.rise(a + size / 2, 0.8) + 0.95) : sill;
      const height = sill + 6.25 - v;
      if (height < 1.2) continue;
      p.glass(a, v, 0.46, size, height, 1);
      p.box(a, v - 0.5, 0.24, size + 0.17, 0.49, 0.76, edge);
      if (f.dist < 495) {
        panel(p, a, v, 0.53, 0.23, height, mullion);
        if (near) {
          for (const s of pair) {
            panel(p, a + s * size / 4, v, 0.52, 0.21, height, mullion);
            if (height > 3) panel(p, a + (s * 2 + 1) * size / 8, v + 1.33, 0.55, size / 4, 0.15, mullion);
          }
          panel(p, a, v - 4.4, 0.117, 0.088, 3.89, 0x978f82);
        }
      }
    }
  }
}

function roofRail(f, p, w) {
  for (const h of [1.53, 3.14]) p.box(w / 2, deck + h, 0, w, 0.141, 0.106, rail);
  const n = Math.ceil(w / 7);
  for (let i = 0; i <= n; i++) p.box(i * w / n, deck, 0, 0.127, 3.24, 0.127, rail);
  if (f.fine && !f.mobile) {
    for (const a of centres(n, w / 2, w / n))
      p.box(a, deck + 0.06, 0, 0.35, 0.37, 0.34, edge);
  }
}

function mechanical(f, p) {
  // Two bright service housings separated by a small silver dome.
  for (const [x, z, w, d] of [[-10.41, -26.45, 20.97, 11.26],
    [-15.67, -36.58, 10.47, 9.22], [76.77, -26.71, 33.88, 11.09]]) {
    p.box(x, deck, z, w, 8.49, d, edge);
    p.box(x, deck + 8.4, z, w + 0.69, 0.35, d + 0.76, pale);
    if (f.dist < 328) for (const s of pair) {
      for (const a of centres(Math.floor(w / 1.9), x, 1.9))
        p.box(a, deck + 0.14, z + d * s / 2, 0.091, 8.29, 0.13, shade);
    }
  }
  const [x, y, z] = local(f, -4337.09, 1217.7, 46.55);
  p.box(x - 5.03, deck, z, 17.89, 2.05, 11.21, edge);
  p.column(x, deck, z, 14.32, 9.58, 0xb4b6b1);
  if (f.dist < 317) for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    p.box(x + 7.17 * Math.cos(a), deck, z + 7.17 * Math.sin(a), 0.11, 8.69, 0.11, rail);
  }
  dome(f, p, x, y, z, 7.18, Math.PI / 2);
  roofRail(f, offset(p, -40.1, 0, -3.63), 171.67);
  roofRail(f, corner(p, 131.57, -3.63, 1), 34.36);
  roofRail(f, corner(p, 131.57, -37.99, 2), 56.83);
  roofRail(f, corner(p, 45.65, -37.99, 2), 54.22);
  roofRail(f, corner(p, -40.1, -82.47, -1), 78.84);
  roofRail(f, corner(p, -9.37, -82.47, 2), 30.73);
}

function perkinLink(f, p) {
  // The 1960s photograph predates this eastern addition. Don't draw the
  // photographed approach canopy through today's enclosed passage.
  for (const [l, r, a, b] of [[70.76, 88.02, 0, 8.43], [58.53, 100.2, 7.86, 36.37],
    [54.39, 101.73, 36.33, 46.93], [74.93, 86.94, 46.91, 58.21],
    [136.1, 145.23, -52.18, -16.41]]) {
    const x = (l + r) / 2, z = (a + b) / 2;
    p.box(x, base - 0.18, z, r - l, link - base + 0.18, b - a, edge);
    p.box(x, link - 0.13, z, r - l + 0.45, 0.33, b - a + 0.33, pale);
  }
  p.box(94.22, link, 42.03, 14.28, 6.62, 11.45, concrete);
  p.box(94.22, link + 6.51, 42.03, 14.87, 0.46, 11.94, pale);
  p.column(97.59, link + 6.88, 40.02, 3.81, 1.42, rail);
  bays(f, corner(p, 58.5, 7.86, -1), 28.42, 2, link, 3);
  bays(f, corner(p, 100.21, 36.34, 1), 28.42, 2, link, 3);
  for (const a of [54.46, 87.14])
    bays(f, offset(p, a, 0, 47.47), a < 55 ? 19.9 : 14.49, 1, link, 3);
  // A narrow return faces the northern yard beside the C connection.
  bays(f, corner(p, 136.24, 0, 1), 15.92, 1, deck, 4);
}

function spaceScience(f, p) {
  // The modeled datum is the low shelf alongside the old observatory.
  // The upper storeys sit back from it except at the corridor to A.
  for (const [l, r, a, b, roof] of [
    [-44.36, 136.24, -41.77, 0, membrane], [-44.41, -5.11, -86.33, -41.76, pale],
    [42.14, 77.12, -52.21, -41.76, pale],
  ]) {
    const x = (l + r) / 2, z = (a + b) / 2;
    p.box(x, base - 0.21, z, r - l, deck - base + 0.21, b - a, wall);
    p.box(x, deck - 0.12, z, r - l + 0.31, 0.27, b - a + 0.23, roof);
  }
  const east = offset(p, -44.34, 0, 0.15);
  bays(f, east, 180.62, 11, deck, 4, (x, y) => x > 110 && x < 135 && y < link);
  bays(f, corner(p, -44.39, -86.46, -1), 86.46, 5, deck, 4,
    (x, y) => x > 32 && x < 49 && y < link);
  bays(f, corner(p, -5.11, -41.79, 1), 44.67, 3, deck, 3);
  bays(f, corner(p, -5.11, -86.46, 2), 39.28, 2, deck, 3);
  for (const [a, b] of [[-5.09, 42.16], [77.08, 136.12]]) {
    const w = b - a, x = (a + b) / 2;
    p.box(x, base - 0.13, -47.02, w, 0.33, 10.62, pale);
    bays(f, corner(p, b, -41.77, 2), w, Math.round(w / 15.43), deck, 2);
    const rear = corner(p, b, -52.21, 2);
    bays(f, rear, w, Math.round(w / 15.43), base, 1);
  }
  // Letterbox lights on the short above-roof end of the central spine.
  p.box(59.63, 30.99, -52.3, 34.96, 4.96, 0.35, wall);
  const stub = corner(p, 77.07, -52.52, 2);
  for (const x of centres(3, 17.45, 10.98)) {
    stub.glass(x, 31.37, 0.12, 9.76, 3.35, 1);
    panel(stub, x, 31.38, 0.19, 0.21, 3.35, white);
  }
  const service = corner(p, -44.91, -48.94, -1);
  service.box(0, -2.17, 0.25, 7.15, 9.12, 0.62, iron);
  for (const a of pair) service.glass(a * 1.66, 0.37, 0.64, 2.97, 6.11, 4);
  service.box(0, 7.09, 1.81, 10.42, 0.55, 4.14, concrete);
  mechanical(f, p);
  perkinLink(f, p);
}

export function draw(f, p) {
  if (f.front) spaceScience(f, { ...p, rise: f.rise });
  return true;
}
