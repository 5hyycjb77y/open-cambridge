// Towns beyond the edge of the map, as scenery: mapped outlines at measured heights over one picture
// of the streets. neighbors/build.py makes the data. Like Boston, they have no streets to walk,
// records to open or search results, and the drone stops at the usual edge.
import * as T from "three";
import { BRICK, STONE, batch, chance, fill, hazy, material, pick, raise } from "./boston.mjs";
import { kit } from "./boston-landmarks.mjs";
import { graphics } from "./summer-preview.mjs";
import { bunkerHill } from "./summer-river-landmarks.mjs";

const CELL = 50; // feet between ground points, as in neighbors/build.py
const REST = 0.5; // feet the ground sits above Walk's own lawns, which carry on past the city line
const PAINT = [0xcfc8b8, 0xb9bfc0, 0xc9b48f, 0xa9b19d, 0xd8d3c8, 0x9fb0ba, 0xb7a58c, 0x8f9da3, 0xc4b9a6, 0x97a08a];

// What a wall is likely made of. `wood` is the share of small buildings with painted siding. A guess.
export function paintFor(wood) {
  return (i, x, y, height, area) => {
    if (height > 75 || area > 9000) return material(i, x, y, height, area);
    if (chance(i + 0.6) < (area < 3600 ? wood : wood * 0.35)) return [pick(PAINT, i), 0];
    return [pick(chance(i + 0.2) < 0.85 ? BRICK : STONE, i), 0];
  };
}

// Feet from a point to a town's outline, or 0 inside it. The outline is a flat ring of x, y.
export function away(ring, x, y) {
  let hit = false, best = Infinity;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[i], b = ring[i + 1], c = ring[j] - a, d = ring[j + 1] - b;
    if (b > y !== b + d > y && x < a + ((y - b) * c) / d) hit = !hit;
    const t = Math.min(1, Math.max(0, ((x - a) * c + (y - b) * d) / (c * c + d * d || 1)));
    best = Math.min(best, Math.hypot(x - a - t * c, y - b - t * d));
  }
  return hit ? 0 : best;
}

export function* neighborSteps({ data, map = null, terrain = null, compact = false, air, detailed = graphics === "full" }) {
  const [west, south, east, north] = data.box, group = new T.Group(), { step, cols, values } = data.grid;
  group.name = data.name;
  const scanned = (x, y) => {
    const u = Math.min(cols - 1.001, Math.max(0, (x - west) / step)), v = Math.min(values.length / cols - 1.001, Math.max(0, (y - south) / step));
    const i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, k = j * cols + i;
    return ((values[k] * (1 - s) + values[k + 1] * s) * (1 - t) + (values[k + cols] * (1 - s) + values[k + cols + 1] * s) * t) / 10;
  };
  // Walk's measured hills reach past the city line. Use them where they do, so the two grounds agree.
  const [w, s, e, n] = data.hills, own = (x, y) => terrain && x > w && x < e && y > s && y < n;
  const groundAt = (x, y) => (own(x, y) ? terrain.elevationAt(x, y) : scanned(x, y));
  const seat = (x, y) => own(x, y)
    ? Math.max(groundAt(x, y), groundAt(x - 20, y), groundAt(x + 20, y), groundAt(x, y - 20), groundAt(x, y + 20)) + REST
    : scanned(x, y) + REST;

  // Ground: whole squares are stored as runs, and squares cut by the town line as triangles.
  const index = new Map(), at = [], uv = [], ix = [], covered = new Set();
  const vertex = (x, y) => {
    const key = x + "," + y;
    if (!index.has(key)) {
      index.set(key, at.length / 3);
      at.push(x, seat(x, y), -y);
      uv.push((x - west) / (east - west), (y - south) / (north - south));
    }
    return index.get(key);
  };
  for (let r = 0; r < data.runs.length; r += 3) {
    if (r % 90 === 0) yield;
    const [j, from, to] = data.runs.slice(r, r + 3), y = south + j * CELL;
    for (let i = from; i <= to; i++) {
      const x = west + i * CELL, [a, b, c, d] = [vertex(x, y), vertex(x + CELL, y), vertex(x + CELL, y + CELL), vertex(x, y + CELL)];
      ix.push(a, b, c, a, c, d);
      covered.add(j * 4096 + i);
    }
  }
  for (let k = 0; k < data.cut.length; k += 6) {
    const c = data.cut.slice(k, k + 6);
    ix.push(vertex(c[0], c[1]), vertex(c[2], c[3]), vertex(c[4], c[5]));
    covered.add(Math.floor(((c[1] + c[3] + c[5]) / 3 - south) / CELL) * 4096 + Math.floor(((c[0] + c[2] + c[4]) / 3 - west) / CELL));
  }
  if (ix.length) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(at, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    const ground = new T.Mesh(g, hazy(new T.MeshLambertMaterial(map ? { map } : { color: 0x8c9078 }), "ground", undefined, air));
    ground.name = data.name + " ground";
    group.add(ground);
  }
  yield;

  const { tile, tiles, roofAt } = yield* raise({ buildings: data.buildings, paintOf: paintFor(data.wood) });
  for (let i = 0; i < data.trees.length; i += 3) tile(data.trees[i], data.trees[i + 1]).trees.push(i);
  const { leaf } = yield* fill(group, { tiles, trees: data.trees, groundAt, compact, air });

  // Tapering monuments, such as an obelisk: x, y, base, top, width at the bottom and at the top.
  for (const [x, y, base, top, wide, slim] of data.monuments ?? []) {
    if (detailed && data.name === "Charlestown") {
      const stone = batch();
      bunkerHill(kit(stone), x, y, base, top, wide, slim);
      const mesh = stone.mesh(hazy(new T.MeshLambertMaterial({ vertexColors: true }), "granite", undefined, air));
      mesh.name = "Bunker Hill Monument";
      group.add(mesh);
      continue;
    }
    const shaft = new T.CylinderGeometry(slim / Math.SQRT2, wide / Math.SQRT2, top - base - slim, 4).rotateY(Math.PI / 4).translate(0, (top + base - slim) / 2, 0);
    const point = new T.ConeGeometry(slim / Math.SQRT2, slim, 4).rotateY(Math.PI / 4).translate(0, top - slim / 2, 0);
    for (const g of [shaft, point]) {
      const mesh = new T.Mesh(g, hazy(new T.MeshLambertMaterial({ color: 0xb3aea4, flatShading: true }), "stone", undefined, air));
      mesh.position.set(x, 0, -y);
      group.add(mesh);
    }
  }
  group.updateMatrixWorld(true);
  group.traverse((mesh) => {
    mesh.matrixAutoUpdate = false;
    mesh.raycast = () => {}; // nothing here has a record to open
  });
  return {
    group, groundAt, roofAt,
    on: (x, y) => covered.has(Math.floor((y - south) / CELL) * 4096 + Math.floor((x - west) / CELL)),
    tint(hex) { leaf.color.setHex(hex); },
  };
}

// Loads each town the first time a visitor comes near it, and shows it only while they are.
export function neighborhood(list, load) {
  const towns = list.map((t) => ({ ...t, air: { value: 0.0009 }, made: null, loading: null }));
  const shown = () => towns.filter((t) => t.made?.group.parent).map((t) => t.made);
  return {
    shown,
    update({ x, y, reach, show, scene, density, river, leaves }) {
      let waiting = false;
      for (const t of towns) {
        // A town across the river shares its clear air. The rest fade like the streets in front of them.
        const charlestownBank = graphics === "full" && t.name === "Charlestown";
        t.air.value = (t.across || charlestownBank) ? river : density;
        const near = show && away(t.near, x, y) < reach;
        if (near && !t.loading) t.loading = load(t, t.air).then((made) => { t.made = made; }, (e) => console.warn(t.name + " is unavailable", e));
        waiting ||= near && !t.made;
        if (!t.made) continue;
        if (near) t.made.tint(leaves);
        if (near !== !!t.made.group.parent) near ? scene.add(t.made.group) : t.made.group.removeFromParent();
      }
      return waiting;
    },
    // Raise a drone's ground and roof heights where a town is drawn.
    survey(x, y, spot) {
      for (const t of shown()) {
        if (t.on(x, y)) {
          const ground = t.groundAt(x, y);
          spot = { land: ground, water: ground, top: Math.max(ground, spot.top) };
        }
        spot = { ...spot, top: Math.max(spot.top, t.roofAt(x, y)) };
      }
      return spot;
    },
  };
}
