// Shapes and paint for ordinary buildings from building-models/. They replace
// the City's shape in every view. Geometry draws them without paint. The files
// in walk/tiles stay as they are, and a building with its own drawing never has
// a model here (see custom-rows.mjs).
import * as T from "three";
import index from "../walk/house-models/index.json" with { type: "json" };

export const tiles = index.tiles;
const kinds = { panel: "metal", concrete: "stone" };
const looks = new Map();
// The building ID must still match. A row number alone changes meaning
// when the City publishes a new set of footprints.
export function houseLook(b) {
  const entry = index.rows[b[4]];
  if (!entry || entry[0] !== b[0]) return null;
  if (!looks.has(b[4])) {
    const [, kind, wall, roof, trim, brick, guessed] = entry;
    looks.set(b[4], { kind: kinds[kind] ?? kind, wall, roof, trim, brick, guessed: !!guessed });
  }
  return looks.get(b[4]);
}
export const chimneyRow = (row) => index.chimney + row;

// The average paint of a finish in linear light. Painted glass is stored
// with half alpha, so leave it out of the wall color.
const averages = new WeakMap();
export function averageColor(material) {
  const map = material.map;
  if (!map) return new T.Color(1, 1, 1);
  if (averages.has(map)) return averages.get(map);
  const image = map.image;
  let data = image?.data;
  if (!data && image?.getContext) data = image.getContext("2d").getImageData(0, 0, image.width, image.height).data;
  const sum = [0, 0, 0], c = new T.Color();
  let n = 0;
  for (let i = 0; i < (data?.length ?? 0); i += 4 * 7) {
    if (data[i + 3] < 200) continue;
    c.setRGB(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, map.colorSpace || T.LinearSRGBColorSpace);
    sum[0] += c.r; sum[1] += c.g; sum[2] += c.b; n++;
  }
  const mean = n ? new T.Color(...sum.map((v) => v / n)) : new T.Color(1, 1, 1);
  averages.set(map, mean);
  return mean;
}
// Tint a finish so that it averages out to the chosen paint.
export function paintOver(hex, material, shade = 1) {
  const want = new T.Color(hex), mean = averageColor(material);
  return new T.Color(...["r", "g", "b"].map((k) => want[k] / Math.max(mean[k], .02) / shade));
}
