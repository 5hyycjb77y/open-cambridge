// The rest of Cambridge, for the view from a drone. The detailed block reaches about 1,000 ft, and
// past it Walk keeps only tall or broad walls. Here every mapped building is one light shell: painted
// walls with a window pattern and a plain roof. Buildings that the block already draws are switched
// off in a small table, so nothing is drawn twice.
import * as T from "three";
import { distantTrees, crownSize, applyCrownViews } from "./distant-trees.mjs";
import earcut from "earcut";
import { fittedPeak } from "./summer-fallback.mjs";
import { shadeArchitecture } from "./architecture.js";

const TILE = 2600, WIDE = 256;
const FLAT = [0x8d8c88, 0x9b9891, 0x7f8083, 0xa5a29a], PITCHED = [0x5f5e61, 0x6d655f, 0x55585d, 0x74695f];

// Drop points that move the outline less than a foot or so. Survey rings carry about twenty corners.
export function simplify(ring, by = 13) {
  const n = ring.length / 2;
  if (n < 5) return ring;
  let far = 0, best = 0;
  for (let i = 1; i < n; i++) {
    const d = Math.hypot(ring[2 * i] - ring[0], ring[2 * i + 1] - ring[1]);
    if (d > best) [far, best] = [i, d];
  }
  const keep = new Uint8Array(n);
  keep[0] = keep[far] = 1;
  const stack = [[0, far], [far, n]];
  while (stack.length) {
    const [a, b] = stack.pop(), ax = ring[2 * a], ay = ring[2 * a + 1], bx = ring[2 * (b % n)] - ax, by2 = ring[2 * (b % n) + 1] - ay;
    const long = bx * bx + by2 * by2 || 1;
    let worst = by, at = -1;
    for (let i = a + 1; i < b; i++) {
      const px = ring[2 * i] - ax, py = ring[2 * i + 1] - ay, t = Math.min(1, Math.max(0, (px * bx + py * by2) / long));
      const off = Math.hypot(px - t * bx, py - t * by2);
      if (off > worst) [worst, at] = [off, i];
    }
    if (at > 0) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(ring[2 * i], ring[2 * i + 1]);
  return out.length >= 6 ? out : ring;
}

const area = (r) => {
  let sum = 0;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) sum += r[j] * r[i + 1] - r[i] * r[j + 1];
  return sum / 2;
};

// One building's triangles, in feet. emit(x, up, z, normal, "wall" | "roof", u, v)
export function shell(polygons, height, emit) {
  for (const [outer] of polygons) {
    let ring = simplify(outer);
    const size = area(ring);
    if (!size) continue;
    if (size < 0) {
      const back = [];
      for (let i = ring.length - 2; i >= 0; i -= 2) back.push(ring[i], ring[i + 1]);
      ring = back;
    }
    const n = ring.length / 2, p = (i) => [ring[2 * (i % n)] / 10, ring[2 * (i % n) + 1] / 10], sq = Math.abs(size) / 100;
    let cx = 0, cy = 0;
    for (let i = 0; i < n; i++) {
      const [x, y] = p(i);
      cx += x / n;
      cy += y / n;
    }
    // A small house gets a hipped roof when its middle can see every corner.
    let hip = height < 48 && height > 14 && sq < 3200 && n <= 14;
    for (let i = 0; hip && i < n; i++) {
      const [ax, ay] = p(i), [bx, by] = p(i + 1);
      hip = (ax - cx) * (by - cy) - (bx - cx) * (ay - cy) > 0;
    }
    const rise = hip ? Math.min(11, Math.sqrt(sq) * 0.24) : 0, eave = height - rise;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = p(i), [bx, by] = p(i + 1), span = Math.hypot(bx - ax, by - ay);
      if (span < 0.1) continue;
      const out = [(by - ay) / span, 0, (bx - ax) / span], w = Math.max(1, Math.round(span / 8.5)), h = Math.max(1, Math.round(eave / 11.6));
      // Reach below the ground, so a wall never floats on a slope.
      const low = -8, foot = (low / eave) * h;
      emit(ax, low, -ay, out, "wall", 0, foot);
      emit(bx, low, -by, out, "wall", w, foot);
      emit(bx, eave, -by, out, "wall", w, h);
      emit(ax, low, -ay, out, "wall", 0, foot);
      emit(bx, eave, -by, out, "wall", w, h);
      emit(ax, eave, -ay, out, "wall", 0, h);
      if (!hip) continue;
      const e = new T.Vector3(bx - ax, 0, ay - by), f = new T.Vector3(cx - ax, rise, ay - cy), up = e.cross(f).normalize().toArray();
      emit(ax, eave, -ay, up, "hip", 0, 0);
      emit(bx, eave, -by, up, "hip", 0, 0);
      emit(cx, height, -cy, up, "hip", 0, 0);
    }
    if (hip) continue;
    const ix = earcut(ring);
    for (let i = 0; i < ix.length; i += 3) {
      const [a, b, c] = [p(ix[i]), p(ix[i + 1]), p(ix[i + 2])];
      const left = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0;
      for (const [x, y] of left ? [a, b, c] : [a, c, b]) emit(x, height, -y, [0, 1, 0], "roof", 0, 0);
    }
  }
}

function finish(drawn) {
  const material = shadeArchitecture(new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
  material.defines = { USE_UV: "" };
  const shade = material.onBeforeCompile;
  material.customProgramCacheKey = () => "oc-far-city";
  material.onBeforeCompile = (shader) => {
    shade(shader);
    shader.uniforms.drawn = { value: drawn };
    shader.vertexShader = "attribute float row; uniform sampler2D drawn;\n" + shader.vertexShader.replace("#include <fog_vertex>", `
      #include <fog_vertex>
      if (texelFetch(drawn, ivec2(int(row) % ${WIDE}, int(row) / ${WIDE}), 0).r > .5) gl_Position = vec4(2., 2., 2., 1.);`);
    shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec2 coord = abs(fract(vUv) - .5);
      float window = 1. - smoothstep(.21, .37, max(coord.x, coord.y));
      float blur = smoothstep(.34, .94, length(fwidth(vUv)));
      float tone = fract(sin(dot(floor(vUv), vec2(3.071, 1.13))) * 37.);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.056, .082, .107) * (.61 + .77 * tone), mix(window, .3, blur) * step(.001, vUv.x + abs(vUv.y)));`);
  };
  return material;
}

// Build in short slices, nearest tiles first, while the drone is already flying.
export function* farCitySteps({ buildings, trees = [], from, heightOf, colorOf, terrain, compact = false, summer = false, describeTree, group }) {
  const tiles = new Map(), at = (x, y) => {
    const key = Math.floor(x / TILE) + "," + Math.floor(y / TILE);
    if (!tiles.has(key)) tiles.set(key, { x: (Math.floor(x / TILE) + 0.5) * TILE, y: (Math.floor(y / TILE) + 0.5) * TILE, buildings: [], trees: [], meshes: [] });
    return tiles.get(key);
  };
  let last = 0;
  for (const b of buildings) {
    last = Math.max(last, b[4]);
    if (b[2] === "BLDG") at((b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2).buildings.push(b);
  }
  for (const t of trees) at(t[0] / 10, t[1] / 10).trees.push(t);
  const table = new Uint8Array(WIDE * Math.ceil((last + 1) / WIDE)), drawn = new T.DataTexture(table, WIDE, table.length / WIDE, T.RedFormat);
  drawn.needsUpdate = true;
  const material = finish(drawn), grow = { eye: { value: new T.Vector2() }, reach: { value: new T.Vector2(...(compact ? [540, 720] : [720, 1000])) } };
  const { crown, leaf } = summer ? distantTrees(compact) : {
    crown: new T.IcosahedronGeometry(1, compact ? 0 : 1),
    leaf: new T.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
  };
  leaf.customProgramCacheKey = () => summer ? "oc-summer-far-trees" : "oc-far-trees";
  leaf.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, grow);
    if (summer) return applyCrownViews(shader,leaf.map);
    // Grow in where the street's own trees fade out.
    shader.vertexShader = "uniform vec2 eye, reach;\n" + shader.vertexShader.replace("#include <begin_vertex>", `
      #include <begin_vertex>
      transformed *= smoothstep(reach.x, reach.y, distance(instanceMatrix[3].xz, eye));`);
  };
  if (summer) grow.reach.value.set(...(compact ? [555,730] : [720,1050]));
  const city = {
    tiles: [],
    hide(rows) {
      table.fill(0);
      for (const row of rows) if (row >= 0 && row < table.length) table[row] = 255;
      drawn.needsUpdate = true;
    },
    see(x, y, range) {
      grow.eye.value.set(x, -y);
      for (const tile of city.tiles) {
        const close = Math.hypot(Math.max(0, Math.abs(x - tile.x) - TILE / 2), Math.max(0, Math.abs(y - tile.y) - TILE / 2)) < range;
        for (const mesh of tile.meshes) mesh.visible = close;
      }
    },
    tint(hex) { leaf.color.setHex(hex); },
  };
  group.userData.city = city;
  const order = [...tiles.values()].sort((a, b) => Math.hypot(a.x - from[0], a.y - from[1]) - Math.hypot(b.x - from[0], b.y - from[1]));
  const matrix = new T.Matrix4(), color = new T.Color(), spin = new T.Quaternion(), up = new T.Vector3(0, 1, 0), spot = new T.Vector3(), size = new T.Vector3();
  let count = 0;
  for (const tile of order) {
    const points = [], normals = [], tints = [], panes = [], rows = [];
    for (const b of tile.buildings) {
      if (++count % 24 === 0) yield;
      const height = heightOf(b) || (summer && fittedPeak(b)) || 12, wall = color.set(colorOf(b, height)).toArray(), row = b[4];
      const flat = new T.Color(FLAT[row % 4]).toArray(), pitched = new T.Color(PITCHED[row % 4]).toArray();
      const ground = terrain.elevationAt((b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2);
      shell(b[3], height, (x, y, z, normal, part, u, v) => {
        points.push(x, ground + y, z);
        for (const q of normal) normals.push(Math.round(q * 127));
        normals.push(0);
        // A little darker near the ground, like the walls of the distant avenue.
        const c = part === "wall" ? wall : part === "hip" ? pitched : flat, light = part === "wall" && y <= 0 ? 0.72 : 1;
        for (const q of c) tints.push(Math.round(Math.min(1, q * light) * 255));
        tints.push(255);
        panes.push(u, v);
        rows.push(row);
      });
    }
    if (points.length) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(points), 3));
      g.setAttribute("normal", new T.BufferAttribute(new Int8Array(normals), 4, true));
      g.setAttribute("color", new T.BufferAttribute(new Uint8Array(tints), 4, true));
      g.setAttribute("uv", new T.BufferAttribute(new Float32Array(panes), 2));
      g.setAttribute("row", new T.BufferAttribute(new Float32Array(rows), 1));
      tile.meshes.push(new T.Mesh(g, material));
    }
    yield;
    if (tile.trees.length) {
      const mesh = new T.InstancedMesh(summer ? crown.clone() : crown, leaf, tile.trees.length);
      const roots = summer && new T.InstancedBufferAttribute(new Float32Array(tile.trees.length), 1);
      const kinds = summer && new T.InstancedBufferAttribute(new Uint8Array(tile.trees.length), 1);
      if (roots) mesh.geometry.setAttribute("crownRoot", roots).setAttribute("crownType", kinds);
      for (const [i, [a, b, r]] of tile.trees.entries()) {
        if (++count % 400 === 0) yield;
        // A few records give a whole grove as one tree.
        const wide = Math.min(24, Math.max(5, r || 11)), tall = wide * 1.05, x = a / 10, y = b / 10, shade = 0.82 + 0.36 * (((a * 31 + b * 17) % 97 + 97) % 97) / 97;
        if (summer) {
          const tree = crownSize(tile.trees[i],describeTree,wide);
          roots.setX(i,-tree.center/tree.tall);
          kinds.setX(i,tree.kind);
          spot.set(x,terrain.elevationAt(x,y)+tree.center,-y);
          size.set(tree.radius,tree.tall,tree.radius*(.85+.25*tree.hue));
          mesh.setMatrixAt(i,matrix.compose(spot,spin.setFromAxisAngle(up,tree.hue*6.283),size));
          mesh.setColorAt(i,color.setRGB(...tree.tint).multiplyScalar(shade));
          continue;
        }
        spot.set(x, terrain.elevationAt(x, y) + 6 + tall, -y);
        mesh.setMatrixAt(i, matrix.compose(spot, spin.setFromAxisAngle(up, i), size.set(wide, tall, wide)));
        mesh.setColorAt(i, color.setRGB(0.09 * shade, 0.17 * shade, 0.045 * shade));
      }
      mesh.computeBoundingSphere();
      tile.meshes.push(mesh);
    }
    for (const mesh of tile.meshes) {
      mesh.updateMatrixWorld();
      mesh.matrixAutoUpdate = false;
    }
    if (tile.meshes.length) {
      group.add(...tile.meshes);
      city.tiles.push(tile);
    }
    yield;
  }
  return city;
}
