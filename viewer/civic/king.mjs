// The King and Putnam Avenue schools share one 2018 mesh. The court
// cuts between their contrasting classroom wings. The small Kinnaird
// and field elevations are at a much lower grade.
import { glazing } from "./glazing.mjs";
import {
  limestone,
  cream,
  ash,
  steel,
  charcoal,
  dark,
  rust,
  lime,
  masonry,
  bay,
  wing,
  screen,
  slit,
  horizontal,
} from "./king-details.mjs";
import { grounds } from "./king-yard.mjs";
import { solar } from "./king-solar.mjs";
import { court, canopy, upperHall } from "./king-court.mjs";
import { magee, mageeLip, block } from "./king-magee.mjs";

export const king = {
  name: "Dr. Martin Luther King, Jr. School and Putnam Avenue Upper School",
  kind: "brick",
  tone: limestone,
  roof: 0xccc8bc,
  floors: 4,
  use: "academic",
  bearing: 270.7507,
  frontWidth: 42.48,
  minW: 2.06,
  minH: 6.72,
  seams: true,
  groundSection: true,
  paintedYard: true,
  draw,
};
function glassTower(f, p, x, y, w, h) {
  p.box(x, y - 0.34, 0.11, w + 0.71, h + 0.71, 0.33, charcoal);
  glazing(f, p, x, y, w, h, { tint: dark, z: 0.391, kind: 4, cols: Math.round(w / 3.19), rows: 8, bar: 0.23 });
  for (let j = 1; j < 4; j++) {
    p.box(x, y + (h * j) / 4 - 0.29, 0.57, w + 0.19, 0.74, 0.27, charcoal);
  }
}
function north(f, p) {
  const { w } = f;
  masonry(f, p);
  if (w < 42) {
    for (let i = 0; i < 3; i++) horizontal(f, p, w / 2, i * 12.9 + 7.03, w - 6.14, 7.73, false);
    p.box(1.87, 38.9, 0.13, 3.68, f.h - 39.17, 0.32, lime);
  } else {
    for (let i = 0; i < 4; i++) {
      horizontal(f, p, w / 2, i * 12.97 + 6.29, w - 7.11, 7.43, false);
      for (const a of [0.22, 0.45, 0.71]) p.box(w * a, 5.86 + i * 12.97, 0.59, 1.73, 8.88, 0.51, limestone);
    }
  }
}

function courtEast(f, p) {
  masonry(f, p);
  const { w } = f;
  for (let i = 0; i < 3; i++) {
    horizontal(f, p, w / 2, 10.31 + i * 14.69, w - 4.27, 7.38, false);
    if (w > 20) p.box(11.3, 9.94 + i * 14.69, 0.65, 2.43, 8.26, 0.43, limestone);
  }
}
function street(f, p) {
  const { w } = f;
  masonry(f, p);
  for (let j = 0; j < 3; j++) slit(f, p, w > 45 ? 24.91 : 7.85, 9.51 + j * 14.61, 8.86);
  p.box(w / 2, 0, 0.05, w, 5.99, 0.32, 0x944735);
  if (w > 45) {
    glassTower(f, p, w - 8.79, 15.08, 10.13, 39.62);
    for (const y of [5.89, 18.46, 32.98, 47.92]) p.box(w - 0.55, y, 0.16, 1.17, 9.48, 0.37, lime);
  }
}
function field(f, p) {
  const { w, h } = f;
  const low = f.rise?.(w / 2, 0.6) ?? 0;
  f.kind = "concrete";
  f.tone = cream;
  p.box(w / 2, h - 0.56, 0.23, w + 0.29, 0.63, 0.81, steel);
  p.box(w / 2, low - 0.41, 0.09, w, 5.91, 0.23, rust);
  if (h > 38) {
    const n = Math.max(1, Math.round(w / 28));
    for (let k = 0; k < n; k++) {
      const x = ((k + 0.5) * w) / n;
      for (const y of [12.7, 27.83]) horizontal(f, p, x, y, Math.min(20.03, w / n - 5.41), 7.63, false);
    }
  } else if (h > 23 && w > 36) {
    p.box(w / 2, low, 0.17, w, 14.66, 0.38, lime);
    const n = Math.floor(w / 15.51);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * w) / n;
      glazing(f, p, x, low + 4.19, 8.73, 6.16, { z: 0.71, cols: 2, bar: 0.26, tint: charcoal });
      glazing(f, p, x, h - 10.28, 8.09, 6.04, { cols: 2, bar: 0.21, tint: dark });
      if (f.dist < 261) for (const d of [-4.41, 0, 4.41]) p.box(x + d, h - 11.34, 1.09, 0.31, 8.01, 2.68, ash);
    }
  } else if (w > 22) {
    const y = low + 0.64;
    glazing(f, p, w / 2, y, 6.42, 9.17, { cols: 2, kind: 3, tint: dark, bar: 0.29 });
    p.box(w / 2, y - 0.39, 0.47, 7.18, 0.44, 1.81, ash);
    for (const dir of [-1, 1])
      glazing(f, p, w / 2 + dir * w * 0.31, y + 3.41, w * 0.214, 5.29, { cols: 3, tint: charcoal });
  }
}

function draw(f, p) {
  const { w, h, bearing: a, base } = f,
    at = (width, angle) => Math.abs(w - width) < 0.061 && Math.abs(a - angle) < 0.08;
  if (at(102.4, 93.9)) grounds(f, p);
  if (f.front) {
    masonry(f, p);
    for (let i = 0; i < 3; i++) slit(f, p, 12.64, 10.19 + i * 14.11);
    court(f, p);
    solar(f, p);
  } else if (base) {
    if (at(97.39, 270.76)) upperHall(f, p);
    else if (base > 55) {
      f.tone = 0x7b8284;
      f.kind = "metal";
    } else if (at(14.63, 270.75)) {
      masonry(f, p);
      for (const x of [3.67, 10.94]) slit(f, p, x, 3.67, 7.24);
    } else if (at(19.3, 270.75)) {
      f.tone = lime;
      f.kind = "metal";
    } else if (w > 20 && h > 14) {
      f.kind = "concrete";
      f.tone = cream;
      horizontal(f, p, w / 2, 3.1, w - 6, 6.51, false);
    }
  } else if (Math.abs(h - 28.5526) < 0.012 && a > 221 && a < 304) canopy(f, p);
  else if (at(70.49, 180.75)) wing(f, p, { rows: 4 });
  else if (at(33.23, 354.86) || at(33.98, 354.86)) courtEast(f, p);
  else if (at(15.39, 354.86) || at(17.86, 270.75) || at(10.22, 0.75)) screen(f, p);
  else if (at(14.63, 270.75) || at(9.91, 180.75)) glassTower(f, p, w / 2, 3.98, w - 0.31, h - 4.37);
  else if (at(18.4, 270.75)) {
    masonry(f, p);
    bay(f, p, w / 2, 9, 3, 5.29, 5.87);
    bay(f, p, w / 2, 25.16, 1, 5.29, 5.87);
  } else if (at(38.67, 0.75) || at(65.69, 0.75) || at(37.96, 0.74)) north(f, p);
  else if (at(51.05, 264.86) || at(38.89, 264.86)) street(f, p);
  else if (at(69.82, 174.86)) wing(f, p, { terrace: true, mirror: true });
  else if (at(77.82, 180.75)) {
    wing(f, p, { terrace: true });
    magee(f, p);
  } else if (at(25.73, 273.85) || at(22.38, 183.69)) mageeLip(f, p);
  else if (at(47.2, 192.68)) block(f, p);
  else if (w > 18 && !(a > 180 && a < 181 && h > 45 && w < 60)) field(f, p);
  else if (w > 6 && h > 36) masonry(f, p);
  return true;
}
