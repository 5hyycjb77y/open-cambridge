// BB&N Upper School. The brick wing faces Gerry's Landing. The narrow
// panels of the entrance and the two courtyard arcs are actual facets of
// the City shell. Keep each reflection in that panel's own frame.
import { academy, labReturn } from "./upper-science.mjs";
import { vestibule, lobby, hall, windowsOnDrive } from "./upper-landing.mjs";
import { renaissance } from "./upper-gallery.mjs";
import { inner, pavilion } from "./upper-court.mjs";
import { schoolRoof } from "./upper-roof.mjs";
import { glazing } from "./glazing.mjs";

export const upperSchool = {
  name: "BB&N Upper School",
  kind: "brick",
  tone: 0x9e5642,
  surveyBase: 6.139,
  roof: 0x454545,
  roofShade: 0.64,
  floors: 2,
  bearing: 91.5693,
  frontWidth: 123.7915,
  minW: 3.4,
  minH: 4.5,
  groundSection: true,
  seams: true,
  terrace: true,
  draw,
};

function utility(f, p) {
  const { w } = f;
  p.box(w / 2, f.h - 0.65, 0.051, w + 0.25, 0.67, 0.65, 0x53585a);
  if (w < 30) return;
  const x = w * 0.674;
  const y = (f.rise?.(x, 0) ?? 2.24) + 0.37;
  p.box(x, y, 0.147, 7.41, 7.47, 0.51, 0x485357);
  for (const d of [-1, 1]) glazing(f, p, x + d * 1.75, y + 3.62, 2.53, 2.48, { z: 0.49, kind: 4 });
  p.box(x, y + 7.47, 0.54, 8.3, 0.417, 1.45, 0xacb0aa);
  for (const a of [5.47, 12.64]) glazing(f, p, a, y + 3.03, 5.31, 3.15, { kind: 4, cols: 2 });
}

// The centre of the west laboratory wall rises above a low service
// room. It has no ground frame of its own. Project from the service
// door and leave room for the square stack in the model.
function aboveShop(f, p) {
  const depth = -23.89;
  for (const x of [7.74, 28.58]) {
    for (const y of [14.03, 25.23])
      glazing(f, p, x, y, 12.59, 7.28, { z: depth + 0.27, cols: 3, rows: 3, kind: 4 });
  }
  p.box(f.w / 2, 32.67, depth + 0.18, f.w + 0.16, 0.78, 0.54, 0xd4c8b4);
  p.box(f.w / 2, 35.99, depth + 0.07, f.w + 0.21, 0.69, 0.71, 0x373e40);
}

// On the screened south and west wings repeat only the paired punch
// windows and ledge. Door positions here are unresolved.
function returnWall(f, p) {
  const { w, h } = f;
  p.box(w / 2, h - 0.58, 0.104, w + 0.31, 0.605, 0.866, 0x545c58);
  const n = Math.max(1, Math.round(w / 19.23));
  for (let i = 0; i < n; i++) {
    const x = (w * (i + 0.5)) / n,
      width = Math.min(12.43, w / n - 4.61);
    for (const y of [4.07, h - 9.71]) {
      glazing(f, p, x, y, width, 6.72, { kind: 4, cols: 3, transom: 1.8, tint: 0x47484a });
      p.box(x, y - 0.254, 0.155, width + 0.25, 0.289, 0.611, 0x8d4833);
    }
  }
  if (w > 125 || (f.bearing > 348 && w > 33)) {
    // End of the older classroom block visible beyond the field.
    for (let i = 0; i <= n; i++)
      p.box(Math.min(w - 0.78, 0.78 + (i * w) / n), 0, 0.485, 1.49, h - 0.14, 1.25, 0x884733);
    for (let i = 0; i < n; i++) p.box((w * (i + 0.5)) / n, 11.12, 0.27, w / n - 1.45, 0.69, 0.78, 0x864b39);
  }
}

function draw(f, p) {
  const { w, h, bearing: a } = f;
  if (f.front) {
    academy(f, p);
    vestibule(f, p);
    schoolRoof(f, p);
  } else if (f.base) {
    if (f.base > 24 && f.base < 25 && h < 10 && h > 9) {
      f.tone = 0xcecab8;
      f.kind = "metal";
    } else if (f.base > 30 || (f.base > 24 && h < 9)) {
      f.tone = 0x686763;
      f.kind = "metal";
    } else if (f.base > 13 && f.base < 14 && h > 30) f.tone = 0x57473f;
  } else if (h > 36.54) labReturn(f, p);
  else if (h > 36.2) renaissance(f, p);
  else if (h > 35.5) lobby(f, p);
  else if (h > 33.35) hall(f, p);
  else if (h > 26.73 && h < 26.83) pavilion(f, p);
  else if (h > 24 && h < 25 && a > 112 && a < 116 && w > 20) windowsOnDrive(f, p);
  else if (h < 14) {
    utility(f, p);
    if (w > 36) aboveShop(f, p);
  } else if (
    (h > 24 && h < 25 && w < 11 && (a < 120 || a > 310)) ||
    (a > 257 && a < 260 && (Math.abs(w - 35.5) < 0.11 || Math.abs(w - 23) < 0.1)) ||
    (h > 26.1 && h < 26.3) ||
    (h > 26.89 && w < 20)
  )
    inner(f, p);
  else if (w > 14) returnWall(f, p);
}
