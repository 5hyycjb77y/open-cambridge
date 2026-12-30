// Cambridge Hospital’s brick building on Camelia Avenue.
// Keep the small north projection and the roof houses as distinct faces.
import { approach } from "./macht-approach.mjs";
import { centralBlock, portico } from "./macht-center.mjs";
import { brick, ledge, cornice, courses, stack, parapet } from "./macht-sash.mjs";
import { sectionShell } from "./survey-section.mjs";
import section from "./macht-roof.json" with { type: "json" };

export const macht = {
  name: "Macht Building · Cambridge Health Alliance",
  kind: "brick",
  tone: brick,
  roof: 0xe4e3db,
  surveyBase: 25.0404,
  groundSection: true,
  terrace: true,
  bearing: 100.2075,
  frontWidth: 48.2312,
  floors: 4,
  minH: 3.12,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      section,
      [140, 225],
      [
        [12, 123.567, -26.968, 54.56],
        [22, 57.749, -26.685, 60.52],
        [38, -49.572, -25.679, 60.93],
        [54, -76.37, -17.08, 54.87],
        [107, -77.7, -0.806, 53.736],
        [115, 48.232, -1.419, 53.736],
      ],
    ),
  shapeNote:
    "The flat roof decks of the two wings sit below the parapet. Their level and the enclosures above them are fitted to 2021 laser heights. Geometry retains the original City mesh.",
  draw,
};

function wing(f, p) {
  const { w, bearing: a } = f;
  const east = a < 180;
  const reversed = east ? w < 77.4 : w > 77.4;
  const at = (x) => w * (reversed ? 1 - x / 77.7 : x / 77.7);
  courses(f, p, false);
  const x = at(2.38);
  for (let i = 0; i < (f.dist < 313 ? 30 : 1); i++) {
    const far = f.dist >= 313;
    p.box(x, 8.86 + i * 1.312, 0.127, 4.64, far ? 39.38 : 1.14, 0.322, brick);
  }
  for (const [j, u] of [10.64, 15.46, 26.17, 30.97, 42.35, 53.19, 58.02, 68.75, 73.62].entries()) {
    stack(f, p, at(u), !east || [0, 3, 5, 8].includes(j));
  }
  const panels = [
    [12.99, 6.48],
    [28.64, 6.81],
    [42.35, 3.714],
    [55.59, 6.73],
    [71.2, 6.93],
  ].map(([u, v]) => [at(u), v]);
  parapet(f, p, east ? panels.sort((a, b) => a[0] - b[0]) : []);
}
function plant(f, p) {
  const { w, h } = f;
  f.kind = "metal";
  f.tone = 0xa8a398;
  if (f.base > 50.1) return;
  p.box(w / 2, 0.19, 0.067, w, 0.29, 0.21, 0x74736d);
  p.box(w / 2, h - 0.273, 0.148, w + 0.22, 0.264, 0.482, ledge);
  if (f.dist > 257 || w < 6 || Math.abs(f.left - f.right) > 0.4) return;
  const n = Math.ceil(w / 2.42);
  for (let i = 1; i < n; i++) p.box((w * i) / n, 0.472, 0.118, 0.073, h - 0.752, 0.12, 0xbab9af);
}
function draw(f, p) {
  if (f.base) return plant(f, p);
  const { w, h } = f;
  if (w > 72) return wing(f, p);
  if (f.front) {
    centralBlock(f, p);
    portico(f, p, approach(f, p));
  } else if (w > 47) centralBlock(f, p);
  else if (h > 44) {
    courses(f, p, w > 35);
    if (w > 35) for (const x of [9.63, 14.44, 26.66, 31.42]) stack(f, p, x);
    else stack(f, p, w / 2);
    parapet(f, p);
  } else {
    // The secondary structure occupies only the middle of the north end.
    courses(f, p, false);
    if (w > 12)
      for (const d of [-1, 1]) {
        const x = w / 2 + d * 2.38;
        for (const y of [11.13, 21.86, 32.41]) {
          p.box(x, y - 0.25, 0.143, 3.45, 6.9, 0.23, ledge);
          p.glass(x, y, 0.284, 2.93, 6.43, 4);
          p.box(x, y + 3.14, 0.318, 2.98, 0.168, 0.154, ledge);
        }
      }
    cornice(f, p, w / 2, w, h - 0.31);
  }
}
