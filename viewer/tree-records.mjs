import { shapeSize } from "./tree-mesh.mjs";
import { afterSurvey, siteNote } from "../trees/history.mjs";

// Illustrative habits. Width and height scale above the trunk, taper is
// positive for vase shapes and negative for conical crowns. Colors are relative.
const forms = {
  vase: [1.04, 1.19, 0.58, 0.98, 1.01, 0.94],
  spreading: [1.23, 0.91, 0.08, 0.79, 0.9, 0.79],
  airy: [1.12, 1.02, 0.24, 1.24, 1.14, 0.78],
  fan: [0.8, 1.18, 0.44, 1.22, 1.16, 0.69],
  cone: [0.73, 1.3, -0.95, 0.54, 0.77, 0.8],
  compact: [0.86, 0.74, -0.09, 1.14, 1.04, 0.95],
  spire: [0.69, 1.14, -0.29, 0.92, 0.91, 0.96],
  rounded: [1, 1.04, -0.15, 1, 0.99, 0.87],
  plane: [1.19, 1.1, 0.07, 0.92, 1.08, 0.96],
};
export function treeForm(label) {
  if (/^(Elm|Japanese Zelkova|Zelkova)$/i.test(label)) return "vase";
  if (/^(Oak|Beech|Horsechestnut)$/i.test(label)) return "spreading";
  if (/^(Honeylocust|Black Locust|Locust|Ash)$/i.test(label)) return "airy";
  if (/ginkgo/i.test(label)) return "fan";
  if (/^(Pine|Spruce|Fir|Cedar|Arborvitae|Hemlock|Juniper)$/i.test(label)) return "cone";
  if (/cherry|serviceberry|lilac|dogwood|crabapple|redbud|magnolia/i.test(label)) return "compact";
  if (/^(Pear|Poplar|Hornbeam)$/i.test(label)) return "spire";
  if (/planetree|sycamore/i.test(label)) return "plane";
  if (/maple|linden/i.test(label)) return "rounded";
  return "";
}
export function shapeCrown(batch, start, x, z, bottom, size, form, foliage) {
  const spec = forms[form];
  if (!spec) return;
  const [width, height, taper, r, g, b] = spec;
  for (let i = start; i < batch.pos.length; i += 3) {
    const y = batch.pos[i + 1];
    // Leave trunk diameters and root collars untouched.
    const rise = Math.max(0, y - bottom + 5),
      blend = Math.min(1, rise / 7);
    const spread =
      1 + blend * (width * (1 + taper * Math.max(-0.53, Math.min(0.65, ((y - bottom) / size) * 0.5 - 0.47))) - 1);
    batch.pos[i] = x + (batch.pos[i] - x) * spread;
    batch.pos[i + 2] = z + (batch.pos[i + 2] - z) * spread;
    batch.pos[i + 1] += rise * (height - 1);
    if (foliage) {
      batch.col[i] *= r;
      batch.col[i + 1] *= g;
      batch.col[i + 2] *= b;
    } else if (form === "plane") {
      for (let j = 0; j < 3; j++) batch.col[i + j] *= 1.43;
    }
  }
}

// Many named records have no short label. Keep the original taxonomy on
// the card even when we use the genus to select an approximate crown.
const byGenus = new Map();
for (const [form, genera] of Object.entries({
  spreading: "Quercus Fagus Aesculus Celtis Catalpa Carya Juglans Salix",
  airy: "Gleditsia Robinia Fraxinus Gymnocladus Styphnolobium Cladrastis Betula",
  spire: "Pyrus Populus Carpinus Liquidambar Ostrya Nyssa Liriodendron",
  cone: "Pinus Picea Abies Thuja Juniperus Tsuga Cedrus Taxus Taxodium Metasequoia",
  vase: "Ulmus Zelkova",
  compact: "Prunus Amelanchier Syringa Cornus Malus Cercis Magnolia Crataegus Hamamelis",
  plane: "Platanus",
  rounded: "Acer Tilia",
  fan: "Ginkgo",
}))
  for (const genus of genera.split(" ")) byGenus.set(genus, form);

// Only identify an exact snapshot match, including diameter, position and
// source order. Coincident stems can have different IDs and species.
export function treeIndex(points, data) {
  const index = new WeakMap();
  if (!Array.isArray(data?.records) || data.records.length !== points.length || !Array.isArray(data.names))
    return index;
  const habits = data.names.map((row) =>
    Array.isArray(row) ? treeForm(row[0]) || byGenus.get(row[2]?.split(" ")[0]) || "" : null,
  );
  for (const [i, p] of points.entries()) {
    const row = data.records[i];
    if (!row || p[0] !== row[0] || p[1] !== row[1] || p[2] !== row[2] || !Array.isArray(data.names[row[3]]))
      continue;
    index.set(p, [habits[row[3]], i]);
  }
  return index;
}
// Walk stamps the sites revision. As in homes/identity, accept the
// unstamped module in offline tests. See the sections in walk/CIVIC.md.
const revision = "@@SITES@@";
const knownYard = (t) => t.yard && (revision.startsWith("@@") || revision === "12099d029356");

// Match the whole canopy estimate before adjusting any illustrated branches.
// The card and the underlying tree keep the original row.
function illustratedCrown(t, x, y) {
  if (!knownYard(t)) return t.row;
  // Clear the field stair at 7047 without changing the crown reaches.
  if (x === -63275 && y === -20042 &&
      t.row.join() === "192,43,15,14,75,32,30,66,70,62,4,20,20,19,19,17,12")
    return t.row.with(11, 6).with(12, 12);
  // Beside the ribbed wall at 6283 grow the first sprays above the eave.
  if (x === -62594 && y === -25996 &&
      t.row.join() === "224,67,15,26,36,40,33,39,34,37,42,15,13,19,20,15,12")
    return t.row.with(2, 34).with(11, 9);
  // Low sprays otherwise pass through the north gable of Shady Hill
  // 501. Preserve the canopy reaches and overall height.
  if (x === -69666 && y === -21983 &&
      t.row.join() === "373,82,10,67,62,68,63,65,63,74,65,17,20,17,17,16,12")
    return t.row.with(2, 17);
  return t.row;
}

// Add sourced trees that the City inventory leaves out, in memory only. Each goes at
// the end of all three lists, so inventory rows keep their numbers.
export function addExtraTrees(points, inventory, shapes, extra) {
  if (!inventory?.sha256 || inventory.records?.length !== points.length || shapes?.rows?.length !== points.length || shapes.sha256 !== inventory.sha256) return;
  const named = new Map();
  for (const t of extra) {
    const i = points.length;
    let x = Math.round((t.e - 761000) * 10), y = Math.round((t.n - 2963000) * 10);
    let shape = illustratedCrown(t, x, y);
    // Shady Hill 505. The canopy center puts the trunk through the west
    // wall. Estimate its foot from the low vegetation returns in this bed.
    if (knownYard(t) && x === -69693 && y === -22804 &&
        t.row.join() === "234,47,21,49,79,61,41,59,63,70,67,19,20,18,16,14,13") {
      x = -69727;
      y = -22902;
    }
    // At 504 the lower branches are farther out in the bed. Keep
    // the same reaches and top, lifting the sprays off both hips.
    if (knownYard(t) && x === -68066 && y === -22999 &&
        t.row.join() === "196,42,14,43,64,65,55,28,24,62,42,20,20,11,10,10,9") {
      x = -68111;
      y = -22972;
      shape = t.row.with(2, 22);
    }
    points.push([x, y, t.dbh]);
    if (!named.has(t.name)) named.set(t.name, inventory.names.push(t.name) - 1);
    // City source rows are positive. A separate seed keeps the extra
    // tree out of the inventory's skeleton cache even when its size agrees.
    inventory.records.push([x, y, t.dbh, named.get(t.name), "", -1 - i, t]);
    shapes.rows.push(shape);
  }
}
// Trees from the City's canopy map. They have a place, height and outline, but no
// recorded species or trunk. The crown row's estimate stands in for a diameter.
const unnamed = ["", "", ""];
export function yardTrees(data) {
  if (!data?.columns?.length) return [];
  const { columns, usual } = data;
  return columns[0].map((x, i) => {
    const row = columns.slice(2).map((c) => c[i]);
    // Zeros mean the 2021 lidar did not agree, so use the usual outline.
    if (!row.slice(11).some(Boolean)) row.splice(11, 6, ...usual);
    return { e: 761000 + x / 10, n: 2963000 + columns[1][i] / 10, dbh: row[0] / 10, row, name: unnamed, yard: true };
  });
}
export function treeCard(data, i, shape) {
  const [, , diameter, key, id, row, extra] = data.records[i];
  const site = data.sites?.[row];
  // Use the crown after filtering stray returns, just as the mesh does.
  const height = shape?.length === 17 ? shapeSize(shape, row).height : null;
  const note = afterSurvey(site) && (!shape || height !== null)
    ? "2021 lidar predates the planting record · shape and height illustrated"
    : !shape ? "Illustrated shape and height"
    : height === null ? (diameter > 0 ? "Height estimated from trunk diameter" : "Height estimated with an assumed trunk") + " · branches illustrated"
    : `About ${Math.round(height)} ft in spring 2021 · ${height < shape[1] ? "filtered " : ""}USGS lidar estimate · branches illustrated`;
  if (extra?.yard)
    return {
      title: "Tree outside the City inventory",
      lines: [
        "Species unrecorded · drawn as a generic tree",
        `About ${shape[1]} ft · City tree canopy map, 2024`,
        "Trunk position and size estimated · branches illustrated",
      ],
    };
  if (extra)
    return {
      title: extra.title,
      lines: [
        `${extra.name[1]} · ${extra.name[2]}`,
        `Trunk diameter · ${diameter} in, ${extra.dbh_date}`,
        `${extra.note} · ${extra.credit}`,
        note,
      ],
    };
  const [group, name, latin] = data.names[key];
  const title = name || group || latin || "Species unrecorded";
  return {
    title,
    lines: [
      latin === title ? null : latin,
      diameter > 0 ? "Trunk diameter · " + diameter + " in" : null,
      "Cambridge GIS · " + (id ? "Tree " + id : "Row " + row) + " · " + data.date,
      siteNote(site),
      note,
    ].filter(Boolean),
  };
}
const masks = new WeakMap();
function visibleLeaf(hit) {
  const { map, alphaTest } = hit.object.material;
  if (!alphaTest || !map || !hit.uv) return true;
  const { width, height } = map.image;
  if (!masks.has(map)) {
    const pixels = map.image.getContext("2d").getImageData(0, 0, width, height).data;
    // Picking needs only alpha. Keep one byte per texel after the first tap.
    const alpha = new Uint8Array(width * height);
    for (let i = 0; i < alpha.length; i++) alpha[i] = pixels[4 * i + 3];
    masks.set(map, alpha);
  }
  const uv = map.transformUv(hit.uv.clone());
  return masks.get(map)[Math.floor(uv.y * height) * width + Math.floor(uv.x * width)] >= 255 * alphaTest;
}
export function treeHit(ray, group, limit = Infinity) {
  if (!group?.visible) return;
  const meshes = group.children.filter((m) => m.visible && m.userData.treeRanges);
  for (const hit of ray.intersectObjects(meshes, false)) {
    if (hit.distance >= limit) break;
    const band = hit.object.userData.canopy;
    if (band) {
      const roots = hit.object.geometry.attributes.treeRoot;
      const d = Math.hypot(roots.getX(hit.face.a) - band.eye.x, roots.getY(hit.face.a) - band.eye.y);
      if (d <= band.from[0] || d >= band.to[1]) continue;
    }
    const ranges = hit.object.userData.treeRanges;
    for (let k = 0; k < ranges.length; k += 3) {
      if (hit.faceIndex < ranges[k]) break;
      if (hit.faceIndex >= ranges[k + 1]) continue;
      if (visibleLeaf(hit)) return ranges[k + 2];
      break;
    }
  }
}
