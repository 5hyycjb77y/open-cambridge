// The bike course covers Memorial Drive. Continue on the same City bike
// lines to the town line and Lechmere. See walk/memorial-paths.md.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import course from "../walk/memorial-paths.json" with { type: "json" };
import ends from "./greenway-ends.json" with { type: "json" };
import { western } from "./western-bridge.mjs";
import { riverStreet } from "./river-street-bridge.mjs";
import { weeks } from "./weeks-bridge.mjs";
import { anderson } from "./anderson-bridge.mjs";
import { eliot } from "./eliot-bridge.mjs";
import * as bu from "./bu-bridge.mjs";

function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// Use the surveyed profiles at surface crossings. The BU junction is
// inland of the deck, at the top of its fill. Longfellow passes overhead.
// At Eliot the path descends into the north tunnel (station 427, ~3 ft)
// before turning back toward Gerry’s Landing. Tapers are illustrative.
function approach(x, y, h) {
  for (const span of [western, riverStreet, weeks, anderson, bu, eliot]) {
    const [s, d] = span.station(x, y);
    if (Math.abs(d) > 400) continue;
    if (span === eliot) {
      if (s > 320 && s < 575) h += (3 - h) * ease((220 - Math.abs(d)) / 130) * ease((s - 320) / 65) * ease((575 - s) / 130);
      if (s > 445) h += (eliot.deckLevel(eliot.to) - h) * ease((s - 445) / 125) * ease((210 - Math.abs(d)) / 125);
    } else if (s > -390 && s < 200) {
      const level = span === bu ? span.deckLevel(bu.START) - 1.4 : span.deckLevel(s);
      h += (level - h) * ease((400 - Math.abs(d)) / 320) * ease((s + 390) / 190) * ease((200 - s) / 90);
    }
  }
  return h;
}

export const greenway = [...ends[0], ...course.bikePath, ...ends[1]];

// The terrain lattice is also the clipping grid for roads, paths, paint
// and verges. Fit a common grade here offline so Walk only copies short rows.
// Never write the water grid, which includes dry corners of shoreline cells.
export function grades(data, measured, waterAt) {
  const { west, north } = data.grid, step = 25;
  const cols = (data.grid.cols - 1) * data.grid.step / step + 1;
  const rows = (data.grid.rows - 1) * data.grid.step / step + 1;
  const radius = 110, cells = new Map();
  // Sample at regular distances even where the city line has extra nodes.
  let next = 0;
  for (let n = 1; n < greenway.length; n++) {
    const [a, b] = greenway[n - 1], [x, y] = greenway[n];
    const length = Math.hypot(x - a, y - b);
    for (; next < length; next += 15) {
      const u = a + (x - a) * next / length, v = b + (y - b) * next / length;
      const h = measured(u, v);
      for (let j = Math.max(0, Math.ceil((north - v - radius) / step)); j < rows && north - j * step >= v - radius; j++) {
        for (let i = Math.max(0, Math.ceil((u - west - radius) / step)); i < cols && west + i * step <= u + radius; i++) {
          const d2 = (west + i * step - u) ** 2 + (north - j * step - v) ** 2;
          if (d2 >= radius ** 2) continue;
          const k = j * cols + i, w = (1 - d2 / radius ** 2) ** 2;
          const c = cells.get(k) ?? { sum: 0, weight: 0, nearest: Infinity };
          c.sum += w * h;
          c.weight += w;
          c.nearest = Math.min(c.nearest, d2);
          cells.set(k, c);
        }
      }
    }
    next -= length;
  }
  // Contiguous runs of lattice points, in hundredths of a foot. Blend
  // beyond both shoulders and one full cell diagonal (25√2 ft).
  const runs = [];
  let last = -2;
  for (const k of [...cells.keys()].sort((a, b) => a - b)) {
    const c = cells.get(k), weight = ease((radius - Math.sqrt(c.nearest)) / (radius - 44));
    const x = west + (k % cols) * step, y = north - Math.floor(k / cols) * step;
    const base = waterAt(x, y), target = approach(x, y, c.sum / c.weight);
    if (last + 1 !== k) runs.push([k]);
    runs.at(-1).push(Math.round(100 * (base + (target - base) * weight)));
    last = k;
  }
  return { west, north, cols, rows, step, runs };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { gunzipSync } = await import("node:zlib");
  const { createTerrain, sampleGrid } = await import("./terrain.js");
  const data = JSON.parse(readFileSync("data/terrain.json"));
  const { water } = JSON.parse(gunzipSync(readFileSync("walk/sites.dat")));
  const ground = createTerrain(data, water);
  ground.setRoutes(false, false);
  const out = grades(data, (x, y) => sampleGrid(data, x, y), (x, y) => ground.waterAt(x, y));
  writeFileSync("viewer/greenway-grades.json", JSON.stringify(out) + "\n");
}
