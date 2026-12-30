// The City's water outlines are in tenths of a foot. Every connected
// polygon has a single water level, including the edges of its islands.
// Keep the original tessellation. Only dry pavement needs the local 25 ft
// drape and its moving 925 ft window.
import * as T from "three";
import { isCharles } from "./memorial-water.mjs";

const survey = new WeakMap();
export function basins(water) {
  if (!survey.has(water)) survey.set(water, water.map(poly => {
    const box = new T.Box2(), p = new T.Vector2(), ring = poly[0];
    for (let i = 0; i < ring.length; i += 2)
      box.expandByPoint(p.set(ring[i] / 10, ring[i + 1] / 10));
    return { poly, box, river: isCharles(poly) };
  }));
  return survey.get(water);
}

// Visit just the grid cells crossed by each shoreline. Slice edges into
// row bands, including both sides of a corner. The same method works for
// island shores and for segments with no vertex in the current window.
function banks(poly, x0, z0, dx, dz, visit) {
  for (const ring of poly) {
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const a = (ring[j] / 10 - x0) / dx, b = (-ring[j + 1] / 10 - z0) / dz;
      const c = (ring[i] / 10 - x0) / dx, d = (-ring[i + 1] / 10 - z0) / dz;
      const left = b <= d ? a : c, right = b <= d ? c : a;
      const low = Math.min(b, d), high = Math.max(b, d);
      let start = left;
      for (let row = Math.floor(low); row <= high; row++) {
        const end = high <= row + 1 ? right : left + (right - left) * (row + 1 - low) / (high - low);
        for (let col = Math.floor(Math.min(start, end)); col <= Math.max(start, end); col++)
          visit(col, row);
        start = end;
      }
    }
  }
}

// The drone's two coarser landscapes interpolate over 60 and 150 ft.
// A high, dry corner of a triangle can otherwise stick up through a
// narrow inlet. Keep all four corners of each shore cell below that
// basin, without changing Walk terrain or flight collision heights.
export function lowerBanks(heights, plane, x, y, water, terrain, under) {
  const { width, height, widthSegments: cols, heightSegments: rows } = plane.parameters;
  const dx = width / cols, dz = height / rows, x0 = x - width / 2, z0 = -y - height / 2;
  for (const { poly, box } of basins(water)) {
    if (box.min.x > x0 + width || box.max.x < x0 || -box.max.y > z0 + height || -box.min.y < z0) continue;
    const h = (terrain.waterAt ?? terrain.elevationAt).call(terrain, poly[0][0] / 10, poly[0][1] / 10) - under;
    banks(poly, x0, z0, dx, dz, (i, j) => {
      if (i < 0 || i >= cols || j < 0 || j >= rows) return;
      const k = j * (cols + 1) + i;
      heights[k] = Math.min(heights[k], h);
      heights[k + 1] = Math.min(heights[k + 1], h);
      heights[k + cols + 1] = Math.min(heights[k + cols + 1], h);
      heights[k + cols + 2] = Math.min(heights[k + cols + 2], h);
    });
  }
}

// A triangle spanning a bend or an island can have a mile-wide bounding
// box. Build a conservative set of rectangles from the actual shoreline
// for the mirror instead. Merge interior runs and preserve holes.
const rectangles = new WeakMap();
function footprint(poly) {
  if (rectangles.has(poly)) return rectangles.get(poly);
  const size = 96, rows = new Map(), result = [];
  function row(z) {
    if (!rows.has(z)) rows.set(z, { cells: new Set(), crossings: [] });
    return rows.get(z);
  }
  banks(poly, 0, 0, size, size, (i, j) => row(j).cells.add(i));
  for (const ring of poly) {
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const a = ring[j] / (10 * size), b = -ring[j + 1] / (10 * size);
      const c = ring[i] / (10 * size), d = -ring[i + 1] / (10 * size);
      for (let z = Math.ceil(Math.min(b, d) - .5); z + .5 < Math.max(b, d); z++)
        row(z).crossings.push(a + (c - a) * (z + .5 - b) / (d - b));
    }
  }
  for (const [z, { cells, crossings }] of rows) {
    crossings.sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2)
      for (let x = Math.floor(crossings[i]); x <= crossings[i + 1]; x++) cells.add(x);
    let last;
    for (const x of [...cells].sort((a, b) => a - b)) {
      if (last?.x1 === x * size) last.x1 += size;
      else {
        last = { x0: x * size, x1: (x + 1) * size, z0: z * size, z1: (z + 1) * size };
        result.push(last);
      }
    }
  }
  rectangles.set(poly, result);
  return result;
}

// A ground block may include several disconnected water levels. The
// reflection camera uses the level and extent of the closest visible one.
export function mirrorTiles(poly, height) {
  const h = Math.fround(height);
  return footprint(poly).map(box => ({ ...box, h }));
}

// Fade the moving aerial sheet into the wide one over its outer 600 ft.
// Sample both at the same world point. Keep a small depth separation to
// avoid fighting between the two grids as they meet.
export function joinAerial(near, all, terrain, water, under) {
  const material = near.material, finish = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  const large = all.geometry.parameters, small = near.geometry.parameters;
  const transform = new T.Vector4(0, 0, small.width / large.width, small.height / large.height);
  const map = { value: null }, ready = { value: false };
  material.customProgramCacheKey = () => key + "-shore-overlap";
  material.onBeforeCompile = function(shader, renderer) {
    finish.call(this, shader, renderer);
    Object.assign(shader.uniforms, { wideMap: map, wideReady: ready, wideUV: { value: transform } });
    shader.fragmentShader = `
      uniform sampler2D wideMap;
      uniform bool wideReady;
      uniform vec4 wideUV;
    ` + shader.fragmentShader.replace("#include <map_fragment>", `
      #include <map_fragment>
      vec2 border = min(vMapUv,1.-vMapUv);
      vec2 wide = wideUV.xy + vMapUv*wideUV.zw;
      vec2 wideDx = dFdx(wide), wideDy = dFdy(wide);
      float blend = 1.-smoothstep(.0,.125,min(border.x,border.y));
      if (wideReady && blend>0. && all(greaterThanEqual(wide,vec2(0.))) && all(lessThanEqual(wide,vec2(1.))))
        diffuseColor.rgb = mix(diffuseColor.rgb,textureGrad(wideMap,wide,wideDx,wideDy).rgb,blend);
    `);
  };
  return () => {
    if (!near.visible || !all.visible) return;
    map.value = all.material.map;
    ready.value = true;
    const { x, z } = near.position;
    transform.x = .5 + (x - all.position.x - small.width / 2) / large.width;
    transform.y = .5 + (all.position.z - z - small.height / 2) / large.height;
    const uv = near.geometry.attributes.uv, p = near.geometry.attributes.position;
    const heights = new Float32Array(p.count), field = all.geometry.attributes.position;
    const { widthSegments: cols, heightSegments: rows } = large;
    for (let k = 0; k < p.count; k++) {
      heights[k] = p.getY(k);
      const u = uv.getX(k), v = uv.getY(k), edge = Math.min(u, 1 - u, v, 1 - v);
      if (edge >= .125) continue;
      const a = (transform.x + u * transform.z) * cols, b = (1 - transform.y - v * transform.w) * rows;
      if (a < 0 || b < 0 || a >= cols || b >= rows) continue;
      // PlaneGeometry triangulates from top right to bottom left.
      const i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j, n = j * (cols + 1) + i;
      const east = field.getY(n + 1), south = field.getY(n + cols + 1);
      const h = s + t <= 1 ? (1 - s - t) * field.getY(n) + s * east + t * south
        : (s + t - 1) * field.getY(n + cols + 2) + (1 - t) * east + (1 - s) * south;
      heights[k] = T.MathUtils.lerp(h + .5, heights[k], T.MathUtils.smoothstep(edge, 0, .125));
    }
    lowerBanks(heights, near.geometry, x, -z, water, terrain, under);
    for (let k = 0; k < p.count; k++) p.setY(k, heights[k]);
    p.needsUpdate = true;
    near.geometry.computeVertexNormals();
  };
}
