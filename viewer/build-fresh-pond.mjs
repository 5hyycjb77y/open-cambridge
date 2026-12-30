// Fit the two City Bike Facilities lines on the same 25-foot lattice used
// for clipping pavement. Read the DEM before levelWater flattens the dry
// corners of shoreline cells. The water and the bed keep their old levels.
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";

const read = file => readFileSync(new URL("../" + file, import.meta.url));
export const paths = JSON.parse(read("bikes/inputs/bike-facilities.json")).lines
  .filter(([name, type]) => name === "Fresh Pond Reservation" && type === "Bike Path/Multi-Use Path")
  .map(([, , , line]) => line);

export function* stations(line, step) {
  let next = 0;
  for (let i = 2; i < line.length; i += 2) {
    const x = line[i - 2], y = line[i - 1], dx = line[i] - x, dy = line[i + 1] - y;
    const len = Math.hypot(dx, dy);
    for (; next < len; next += step) yield [x + dx * next / len, y + dy * next / len];
    next -= len;
  }
}

export function fitPond(grid, measured, ground) {
  const { west, north } = grid, step = 25;
  const cols = (grid.cols - 1) * grid.step / step + 1, rows = (grid.rows - 1) * grid.step / step + 1;
  const cells = new Map(), kernel = 335, radius = 100;
  // Include the north shore fork, Watertown Greenway junction and
  // clubhouse spur where the paving diverges from the bike lines.
  const { footpaths } = JSON.parse(gunzipSync(read("walk/streets.json.gz")));
  const branches = [193, 194, 786, 802].map(i => footpaths[i][0].map(v => v / 10));
  // Average a short run ahead and behind, including both sides of a
  // junction. Even sample spacing gives straight sections the same weight.
  for (const path of [...paths, ...branches]) {
    for (const [x, y] of stations(path, 10)) {
      const h = measured(x, y);
      for (let j = Math.ceil((north - y - kernel) / step); north - j * step >= y - kernel; j++) {
        for (let i = Math.ceil((x - west - kernel) / step); west + i * step <= x + kernel; i++) {
          const d2 = (west + i * step - x) ** 2 + (north - j * step - y) ** 2;
          if (d2 >= kernel ** 2) continue;
          const k = j * cols + i, w = (1 - d2 / kernel ** 2) ** 3;
          const c = cells.get(k) ?? { sum: 0, weight: 0, nearest: Infinity };
          c.sum += w * h;
          c.weight += w;
          c.nearest = Math.min(c.nearest, d2);
          cells.set(k, c);
        }
      }
    }
  }
  // Keep the full fit across the path, both shoulders and one lattice
  // diagonal. Blend back to existing land at the edge of the narrow strip.
  const runs = [];
  let last = -2;
  for (const k of [...cells.keys()].sort((a, b) => a - b)) {
    const { sum, weight, nearest } = cells.get(k), d = Math.sqrt(nearest);
    if (d >= radius) continue;
    const t = Math.min(1, (radius - d) / (radius - 47));
    const y = north - Math.floor(k / cols) * step, x = west + (k % cols) * step;
    const h = ground(x, y);
    // South of the waterworks the parkway path climbs to Huron Ave
    // beside a lower spur. Blend toward the hill directly under that
    // approach so neither trail pulls the other to a different level.
    const handoff = Math.min(1, Math.max(0, (x + 9180) / 225), Math.max(0, (1650 - y) / 490));
    let target = sum / weight;
    if (handoff > 0) {
      let neighborhood = 0, count = 0;
      for (let u = -75; u <= 75; u += 25)
        for (let v = -125; v <= 125; v += 25) {
          neighborhood += measured(x + u, y + v);
          count++;
        }
      target += handoff * (neighborhood / count - target);
    }
    const z = h + (target - h) * t * t * (3 - 2 * t);
    if (Math.abs(z - h) < .005) continue;
    if (k !== last + 1) runs.push([k]);
    runs.at(-1).push(Math.round(z * 100));
    last = k;
  }
  return { west, north, step, cols, rows, runs };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { createTerrain, sampleGrid } = await import("./terrain.js");
  const data = JSON.parse(read("data/terrain.json"));
  const { water } = JSON.parse(gunzipSync(read("walk/sites.dat")));
  const land = createTerrain(data, water);
  const fit = fitPond(data.grid, (x, y) => sampleGrid(data, x, y), (x, y) => land.waterAt(x, y));
  writeFileSync(new URL("./fresh-pond-grades.json", import.meta.url), JSON.stringify(fit) + "\n");
}
