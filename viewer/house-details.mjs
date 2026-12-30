// Houses whose windows, doors and porches were measured from photographs.
// Up close, Illustrated draws the finished model from building-models/
// instead of placing its own openings. See building-models/walk_details.py.
import index from "../walk/house-details/index.json" with { type: "json" };
import { finishNow } from "./slices.mjs";
import { wallTone } from "./building-geometry.mjs";
import { residentialRoofUV } from "./residential-roofs.mjs";
import { current } from "./homes/identity.mjs";

const loaded = new Map(), waiting = new Map();
// The building ID must still match, as for the plain shapes.
const entryFor = (b) => {
  const entry = index.rows[b[4]];
  return entry?.id === b[0] ? entry : undefined;
};
export const isMeasured = (b) => !!entryFor(b);
export const detailFor = (b) => entryFor(b) && loaded.get(b[4]);

// Centre of the foot of each measured flight in Walk feet, and the grade
// there in the model's local Z. The laser and Walk's smoother terrain can
// disagree by several feet. Tie both levels of detail to the same stair,
// including when the detailed mesh has not streamed in yet.
// The four approaches on Corporal Burns Road share one brick walk on
// the mapped lawn (+.31 ft in ground.js).
const court = [18199, "66a67e887d38", [[-7014.684, 2928.611, 2.090], [-7022.906, 2933.547, 2.090],
  [-7016.673, 2942.180, 2.090], [-7011.676, 2950.505, 2.090]], .31];
const courtCurrent = () => current && index.rows[court[0]]?.file === court[0] + ".bin?v=" + court[1];
const stairGrades = [
  [18042, "4151b946fb90", [[-4159.751, 6682.592, .490]]],
  [18107, "8f671bff9d4f", [[-3531.289, 3582.245, .427]]],
  [18112, "0fff20fd57b4", [[-4107.530, 3566.909, -.758]]],
  [18185, "b0aeec4bd8a0", [[-3498.787, 3502.433, .010], [-3494.254, 3490.955, .316]]],
  court,
  [18226, "5383611de116", [[-5147.908, 353.336, 4.560]]],
];

export function houseSeats(byRow, active, terrain, site, seats) {
  for (const [row, version, grades, surface = 0] of stairGrades) {
    const b = byRow.get(row);
    if (!b || b[2] !== "BLDG" || seats?.has(b) || entryFor(b)?.file !== row + ".bin?v=" + version || !active(b)) continue;
    // A shared landing stays level. Split the small residual across the flights.
    const base = surface + grades.reduce((sum, [x, y, z]) => sum + terrain.elevationAt(x, y) - z, 0) / grades.length;
    const ordinary = site(b);
    (seats ??= new Map()).set(b, { ...ordinary, base, bottom: Math.min(ordinary.bottom, base) });
  }
  return seats;
}

// The supplemental crown beside 15 fills the entry and the gable.
// Within 16 ft of the trunk, the 64 vegetation returns 8–14 ft above
// the model datum in 2021 have a median offset of 4.2 ft east and .9 ft south.
// Keep the trunk, total height and survey. The lean, clear stem and
// limits on the sprays are an illustration of that open approach.
export function courtTree(inventory, yards, shape) {
  const i = 39981, record = inventory?.records?.[i];
  if (!courtCurrent() || yards?.sha256 !== "2d68e102b99acd794d4cb5a285e85762b402e0dcb2945a878fc9001f4a3b3123" ||
      !record?.[6]?.yard || record[0] !== -69991 || record[1] !== 29679 || record[5] !== -39982) return shape;
  const source = shape(i);
  if (source?.near || source?.lean || source?.row?.join() !== "215,44,7,58,50,63,54,33,56,60,65,20,16,13,12,10,10") return shape;
  const row = source.row.slice();
  row[2] = 13; // illustrated base height, feet
  row[11] = 13; // lowest band, twentieths of the full width
  const fitted = { ...source, row, lean: [4.2, -.9, 12], near: [52,50,52,44,17,24,52,52,0,0,0,0,0,0,0,0] };
  return j => j === i ? fitted : shape(j);
}

export function readDetail(data, entry, scale = index.scale) {
  if (data.byteLength !== entry.bytes) throw Error("Incomplete house detail");
  const shape = new Int16Array(data, 0, entry.vertices * 3);
  let at = Math.ceil(shape.byteLength / 4) * 4;
  const triangles = entry.groups.reduce((n, g) => n + g[2], 0);
  const corners = new Uint32Array(data, at, triangles * 3);
  at += corners.byteLength;
  const glass = new Float32Array(data, at, entry.panes * 7);
  if (at + glass.byteLength !== data.byteLength) throw Error("Bad house detail");
  const [X, Y] = entry.origin;
  // Keep the indexed source. On a block of measured houses hundreds of
  // thousands of triangles used to retain three separate JS points each.
  for (let i = 0; i < corners.length; i++)
    if (corners[i] >= entry.vertices) throw Error("Bad house detail index");
  const point = i => [X + shape[i * 3] / scale, Y + shape[i * 3 + 1] / scale, shape[i * 3 + 2] / scale];
  let n = 0;
  const groups = entry.groups.map(([kind, paint, count]) => {
    const indices = corners.subarray(n, n + count * 3);
    n += count * 3;
    return {
      kind, paint, indices,
      get faces() {
        return Array.from({ length: count }, (_, i) =>
          [point(indices[3 * i]), point(indices[3 * i + 1]), point(indices[3 * i + 2])]);
      },
    };
  });
  const panes = [];
  for (let i = 0; i < glass.length; i += 7) {
    const [x, y, low, u, v, width, height] = glass.subarray(i, i + 7);
    panes.push({ X: X + x, Y: Y + y, u, v, low, width, height });
  }
  return { groups, panes, footing: entry.footing, X, Y, shape, scale, triangles };
}

async function load(row, entry) {
  const res = await fetch("walk/house-details/" + entry.file, { signal: AbortSignal.timeout?.(8000) });
  if (!res.ok) throw Error("House detail " + row + " is unavailable");
  loaded.set(row, readDetail(await res.arrayBuffer(), entry));
}
// A failed request leaves the plain shape with Walk's own openings, and is
// tried again with the next block.
export function detailsNear(x, y, reach = 480) {
  return Object.entries(index.rows)
    .filter(([, { bbox: [a, b, c, d] }]) => a <= x + reach && b <= y + reach && c >= x - reach && d >= y - reach)
    .map(([key, entry]) => {
      const row = +key;
      if (!waiting.has(row)) waiting.set(row, load(row, entry).catch((error) => {
        waiting.delete(row);
        throw error;
      }));
      return waiting.get(row);
    });
}

function normal([p, q, r]) {
  const a = q.map((v, i) => v - p[i]), b = r.map((v, i) => v - p[i]);
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = Math.hypot(...n) || 1;
  return n.map((v) => v / len);
}
// Siding courses follow height, so clapboards line up around a corner.
function wallUV(tri, [nx, ny]) {
  const len = Math.hypot(nx, ny) || 1;
  return tri.map(([x, y, z]) => [(x * ny - y * nx) / len / 8.3, (z - .52) / 9]);
}
const flatUV = (tri) => tri.map(([x, y]) => [x / 8, y / 8]);

// Keep the expanded arrays with the block. A walk past more houses
// should leave only their compact source in the download cache.
const prepared = new WeakMap();
// On this version the only brick is the curved path. Reuse its triangles
// to mask the lawn, and only in blocks that actually draw this detail.
export function courtPaving(group) {
  if (!courtCurrent()) return;
  return prepared.get(group)?.get(loaded.get(court[0]))?.lists.get("brick")?.xyz;
}

function* prepare(detail, { surfaces, linear, group = detail, previous }) {
  const key = Object.values(surfaces).map(({ batch, tint }) => batch.mat.uuid + (tint ?? "")).join();
  if (!prepared.has(group)) prepared.set(group, new Map());
  const here = prepared.get(group);
  const kept = here.get(detail) ?? prepared.get(previous)?.get(detail);
  if (kept?.key === key) {
    here.set(detail, kept);
    return kept.lists;
  }
  const lists = new Map();
  // Painted joinery accounts for most triangles. It uses flat UVs, no
  // slope test and no wall texture. Write it directly into GPU arrays.
  // A wall cap or steep roof can also use paint, so allow every face.
  const { shape, scale, X, Y, triangles } = detail;
  const xyz = new Float32Array(9 * triangles), cols = new Float32Array(xyz.length);
  const uv = new Float32Array(6 * triangles);
  let count = 0;
  function painted(x, y, z, color) {
    const p = count * 3, q = count * 2, tint = wallTone(z);
    xyz[p] = x;      cols[p] = color[0] * tint;     uv[q] = x / 8;
    xyz[p+1] = z;    cols[p+1] = color[1] * tint;   uv[q+1] = y / 8;
    xyz[p+2] = -y;   cols[p+2] = color[2] * tint;
    count++;
  }
  function put(name, tri, colors, uv) {
    if (!lists.has(name)) lists.set(name, { xyz: [], cols: [], uv: [] });
    const list = lists.get(name);
    for (let i = 0; i < 3; i++) {
      list.xyz.push(tri[i][0], tri[i][2], -tri[i][1]);
      list.cols.push(...colors[i]);
      list.uv.push(...uv[i]);
    }
  }
  for (const group of detail.groups) {
    const { kind, paint, indices } = group;
    const tint = surfaces[kind].tint, color = linear(paint);
    if (kind === "paint") {
      for (let i = 0; i < indices.length; i++) {
        const p = 3 * indices[i];
        painted(X + shape[p] / scale, Y + shape[p+1] / scale, shape[p+2] / scale, color);
        if (count % (2048 * 3) === 0) yield;
      }
      continue;
    }
    for (const tri of group.faces) {
      const n = normal(tri), level = Math.abs(n[2]);
      if (kind === "roof" && level > .23) {
        const shade = tint.map((v) => v * (level > .988 ? .53 : .33));
        put("roof", tri, [shade, shade, shade], residentialRoofUV(tri));
      } else if (kind === "wall" && level < .5) {
        put("wall", tri, tri.map((p) => tint.map((v) => v * wallTone(p[2]))), wallUV(tri, n));
      } else if (kind === "brick") {
        put("brick", tri, [tint, tint, tint], level < .5 ? wallUV(tri, n) : flatUV(tri));
      } else {
        for (const [x, y, z] of tri) painted(x, y, z, color);
      }
    }
  }
  if (count) lists.set("paint", {
    xyz: xyz.subarray(0, 3 * count), cols: cols.subarray(0, 3 * count), uv: uv.subarray(0, 2 * count),
  });
  here.set(detail, { key, lists });
  return lists;
}

// `surfaces` holds the batch and material tint of each kind. `pane` receives
// one upright rectangle of glass.
export function drawDetail(...args) {
  return finishNow(drawDetailSteps(...args));
}
export function* drawDetailSteps(detail, row, options) {
  const { surfaces, pane, paintMesh } = options;
  const lists = yield* prepare(detail, options);
  for (const [kind, list] of lists) {
    if (kind === "paint" && paintMesh) paintMesh(list, row);
    else surfaces[kind].batch.extend(list, row);
  }
  for (const glass of detail.panes) pane(glass);
  return detail.panes.length;
}
