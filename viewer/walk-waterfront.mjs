// The time trial has no city tiles and keeps its standalone study.
// In Walk, reproduce the registered records from the tiles already in
// memory. Match read_tiles in walk/memorial-buildings.py exactly, including
// the nearest-even rounding of the survey coordinates.
import { dataFile } from "./context.js";
import { memorialRecords } from "./memorial-bounds.mjs";

function tenths(feet) {
  const v = feet * 100, k = Math.floor(v);
  return (v - k === .5 && k % 2 === 0 ? k : Math.round(v)) / 10;
}

export function waterfrontIndex(rows, modelFor) {
  const cache = new Map(rows.map(r => [r[0], r]));
  function incomplete(row) {
    const r = cache.get(row);
    return !!r && !r[5] && !modelFor(row);
  }
  return {
    incomplete,
    has: row => cache.has(row) && !incomplete(row),
    get(row) {
      const r = cache.get(row);
      if (!r || r[5]) return r;
      const model = modelFor(row);
      if (!model) return;
      const { vertices, index, floor } = model;
      let base = Infinity;
      for (let i = 2; i < vertices.length; i += 3) base = Math.min(base, vertices[i]);
      if (base <= floor + .5) base = floor;
      const xyz = Array.from(vertices, (v, i) => tenths(i % 3 === 2 ? Math.max(-.15, v - base) : v));
      const record = [...r.slice(0, 5), xyz, Array.from(index), r[7]];
      cache.set(row, record);
      return record;
    },
  };
}

let pending;
export function walkWaterfront(modelFor) {
  return pending ??= dataFile("walk/waterfront.json.gz?v=@@WATERFRONT@@", { signal: AbortSignal.timeout?.(8000) })
    .then(rows => waterfrontIndex(rows, modelFor))
    .catch(async error => {
      // An older offline copy may only have the full study. Never wait
      // through a second timeout for a stalled optional download.
      const full = error.name === "TimeoutError" ? null : await memorialRecords();
      if (!full) pending = null;
      return full;
    });
}

// Some older studies have a tower on a much wider podium. The peak is
// unsuitable for extruding the whole parcel. Reuse the same registered
// triangles as the waterfront when that record is already on hand.
const profiles = new WeakMap();
export function waterfrontProfile(records, b) {
  const record = records?.get(b[4]);
  if (!record || record[7] !== b[0] || !record[5]) return;
  if (!profiles.has(record)) profiles.set(record, {
    vertices: Float32Array.from(record[5], n => n / 10),
    index: record[6],
    floor: 0,
  });
  return profiles.get(record);
}
