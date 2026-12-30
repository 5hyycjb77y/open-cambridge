// The little enclosure at the south side of the entrance to 6 Jefferson.
// The window facing the drive shows through the last open mesh return.
import { rail } from "../district-stonework.mjs";
import { weave } from "./wire.mjs";
import { glazing } from "./glazing.mjs";
import { sectionShell } from "./survey-section.mjs";
import roof from "./jefferson-roof.json" with { type: "json" };

export const jefferson = {
  name: "Jefferson Street · Parking booth",
  kind: "metal",
  tone: 0xc9cbc6,
  roof: 0x474b48,
  floors: 1,
  bearing: 279.906,
  frontWidth: 8.237,
  surveyBase: 9.3414,
  // The mapped lot runs through to the intersecting street. Face the
  // small enclosure from Marion, looking along the drive.
  streetView: [6275.13, -1837.6, 6292.5, -1854.42, 3.7],
  minW: 2,
  minH: 3.3,
  shapeNote:
    "The side window and slatted screen follow a 2012 photograph. The slope is an estimate from a small group of first returns that the survey classed as vegetation.",
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [8, 12],
      [
        [0, 12.366, -8.705, 7.335],
        [2, 0, -8.706, 7.335],
        [4, 0, 0, 0.013],
        [5, 0, 0, 7.335],
        [7, 12.365, 0, 7.335],
      ],
    ),
  draw,
};

const trim = 0xd6d7d3,
  sill = 0x808886,
  zinc = 0x939b98,
  metal = 0x687879,
  dark = 0x284443,
  green = 0x416c5d,
  shade = 0x2f5148;

function frame(p, x, w, y, h, z, cap) {
  for (const end of [x, x + w]) {
    p.column(end, y - 0.287, z, 0.175, h + 0.426, zinc);
    p.column(end, y + h + 0.121, z, 0.205, 0.08, metal);
    if (cap) {
      p.column(end, y + h + 0.195, z, 0.196, 0.115, trim);
      p.column(end, y + h + 0.307, z, 0.126, 0.098, trim);
    }
  }
  for (const v of [y, y + h]) p.box(x + w / 2, v - 0.051, z, w, 0.102, 0.112, zinc);
}

function screen(f, p) {
  const y = (f.rise?.(f.w / 2, 0.282) ?? 0) + 0.586,
    top = 6.189;
  const w = f.w + 0.263;
  p.box(f.w / 2, y, 0.282, w, top - y, 0.131, f.dist < 175 ? dark : green);
  if (f.dist < 175) weave(p, -0.097, w - 0.069, y, top - y, 0.359, metal, [green, shade]);
  frame(p, -0.124, w, y, top - y, 0.399, true);
}

function side(f, p) {
  const x = f.w - 4.444;
  p.box(x, 3.398, 0.098, 3.584, 2.385, 0.174, metal);
  glazing(f, p, x, 3.536, 3.287, 2.113, { z: 0.237, tint: sill, bar: 0.124, kind: 4 });
  p.box(x, 3.399, 0.272, 3.716, 0.124, 0.291, metal);
  // Unfilled galvanized return on the drive, beside the slatted end.
  const end = f.w + 0.315,
    span = 3.282;
  const y = (f.rise?.(end - span / 2, 0.232) ?? 0) + 0.582;
  frame(p, end - span, span, y, 6.234 - y, 0.331, false);
  if (f.dist < 165) weave(p, end - span, span, y, 6.234 - y, 0.356, metal);
}

function draw(f, p) {
  const top = (x) => f.left + ((f.right - f.left) * x) / f.w;
  rail(p, -0.128, top(0) - 0.055, f.w + 0.133, top(f.w) - 0.055, 0.114, 0.232, 0.327, trim);
  rail(p, -0.109, top(0) - 0.201, f.w + 0.118, top(f.w) - 0.201, 0.109, 0.068, 0.272, sill);
  p.box(f.w / 2, 0.166, 0.042, f.w, 0.47, 0.152, sill);
  if (f.front) screen(f, p);
  else {
    if (f.fine) for (let x = 0.15; x < f.w; x += 1.978) p.box(x, 0.271, 0.066, 0.045, top(x) - 0.447, 0.034, zinc);
    if (f.bearing < 15) side(f, p);
  }
  return true;
}
