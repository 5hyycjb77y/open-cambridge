// Houses whose windows, doors and porches were measured from photographs.
// Up close, Illustrated draws the finished model from building-models/
// instead of placing its own openings. See building-models/walk_details.py.
import index from "../walk/house-details/index.json" with { type: "json" };
import { wallTone } from "./building-geometry.mjs";
import { residentialRoofUV } from "./residential-roofs.mjs";

const loaded = new Map(), waiting = new Map();
// The building ID must still match, as for the plain shapes.
const entryFor = (b) => {
  const entry = index.rows[b[4]];
  return entry?.id === b[0] ? entry : undefined;
};
export const isMeasured = (b) => !!entryFor(b);
export const detailFor = (b) => entryFor(b) && loaded.get(b[4]);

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
  const point = (i) => [X + shape[i * 3] / scale, Y + shape[i * 3 + 1] / scale, shape[i * 3 + 2] / scale];
  let n = 0;
  const groups = entry.groups.map(([kind, paint, count]) => {
    const faces = [];
    for (let i = 0; i < count; i++, n += 3) faces.push([corners[n], corners[n + 1], corners[n + 2]].map(point));
    return { kind, paint, faces };
  });
  const panes = [];
  for (let i = 0; i < glass.length; i += 7) {
    const [x, y, low, u, v, width, height] = glass.subarray(i, i + 7);
    panes.push({ X: X + x, Y: Y + y, u, v, low, width, height });
  }
  return { groups, panes, footing: entry.footing };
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

// Flat arrays for a batch, in the viewer's axes. Blocks are rebuilt while
// walking, so keep them for as long as the finish of the house is the same.
const prepared = new WeakMap();
function prepare(detail, surfaces, linear) {
  const key = Object.values(surfaces).map(({ batch, tint }) => batch.mat.uuid + (tint ?? "")).join();
  const kept = prepared.get(detail);
  if (kept?.key === key) return kept.lists;
  const lists = new Map();
  function put(name, tri, colors, uv) {
    if (!lists.has(name)) lists.set(name, { xyz: [], cols: [], uv: [] });
    const list = lists.get(name);
    for (let i = 0; i < 3; i++) {
      list.xyz.push(tri[i][0], tri[i][2], -tri[i][1]);
      list.cols.push(...colors[i]);
      list.uv.push(...uv[i]);
    }
  }
  for (const { kind, paint, faces } of detail.groups) {
    const tint = surfaces[kind].tint, color = linear(paint);
    for (const tri of faces) {
      const n = normal(tri), level = Math.abs(n[2]);
      if (kind === "roof" && level > .23) {
        const shade = tint.map((v) => v * (level > .988 ? .53 : .33));
        put("roof", tri, [shade, shade, shade], residentialRoofUV(tri));
      } else if (kind === "wall" && level < .5) {
        put("wall", tri, tri.map((p) => tint.map((v) => v * wallTone(p[2]))), wallUV(tri, n));
      } else if (kind === "brick") {
        put("brick", tri, [tint, tint, tint], level < .5 ? wallUV(tri, n) : flatUV(tri));
      } else {
        put("paint", tri, tri.map((p) => color.map((v) => v * wallTone(p[2]))), flatUV(tri));
      }
    }
  }
  prepared.set(detail, { key, lists });
  return lists;
}

// `surfaces` holds the batch and material tint of each kind. `pane` receives
// one upright rectangle of glass.
export function drawDetail(detail, row, { surfaces, pane, linear }) {
  for (const [kind, list] of prepare(detail, surfaces, linear)) surfaces[kind].batch.extend(list, row);
  for (const glass of detail.panes) pane(glass);
  return detail.panes.length;
}
