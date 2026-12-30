// 300 Mount Auburn Street. The City keeps both garages, the hospital,
// office block and mechanical roofs in one model. The small white yard
// shelter and the Clark and Parsons buildings are separate records.
import { arrival } from "./auburn-court.mjs";
import { decks } from "./auburn-decks.mjs";
import { river } from "./auburn-river.mjs";
import { garages } from "./auburn-garages.mjs";
import { offices } from "./auburn-office.mjs";
import { stanton } from "./auburn-stanton.mjs";
import roof from "./auburn-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";

export const auburn = {
  name: "Mount Auburn Hospital · Stanton, Needham and Wyman",
  kind: "brick",
  tone: 0x984f3c,
  roof: 0x575857,
  floors: 8,
  bearing: 4.7091,
  frontWidth: 118.4394,
  minW: 3.6,
  minH: 4.5,
  surveyBase: 12.0452,
  groundSection: true,
  seams: true,
  terrace: true,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [1121, 1745],
      [
        [21, -162.106, -50.932, 122.274],
        [527, -160.343, -191.749, 123.624],
        [545, -241.724, -197.896, 65.274],
        [762, 164.661, -222.178, 15.324],
        [878, -160.755, -169.873, 34.224],
        [904, 27.735, -161.045, 34.374],
        [940, -141.354, -82.886, 28.524],
        [1031, -227.983, -373.095, 65.274],
        [1120, -176.286, -92.22, 117.774],
      ],
    ),
  draw,
};

function draw(f, p) {
  // West and north from the first corner of the West Garage.
  const [x, y, u, v] = roof.wall;
  const a = f.X - x,
    b = f.Y - y;
  const west = u * a + v * b,
    north = v * a - u * b;
  const at = (s, t, bearing) =>
    Math.abs(s - west) < 0.31 &&
    Math.abs(t - north) < 0.31 &&
    Math.cos(((bearing - f.bearing) * Math.PI) / 180) > 0.999;
  if (f.front) decks(f, p);
  if (garages(f, p, at)) return true;
  if (stanton(f, p, at, arrival)) return true;
  if (offices(f, p, at)) return true;
  if (river(f, p, at)) return true;
  return true;
}
