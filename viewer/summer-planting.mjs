// Illustrated groundcover in the City TREE-WELL polygons (see
// walk/SURFACE-DETAILS.md). Planting, grates and present condition vary.
// Read final terrain-draped triangles, never the grass below the whole city.
import * as T from "three";
import { stride } from "./walk-visibility.mjs";

const walk = "Sidewalks and footpaths";
const name = "Summer groundcover in mapped tree wells";
const hard = new Set([walk, "Roads, parking and driveways", "Curbs, paint and water",
  "Roads below bridges", "Paths below bridges", "Curbs and paint below bridges",
  "Illustrative cast iron warning panels"]);
const key = (i, j) => i * 65536 + j;
const cell = 10;
const margin = .25; // ft, covers the whole plant including tilted tips

// A separate sequence for each measured trunk. Crossing a block boundary,
// sorting the visible rows and switching devices keep the same first shoots.
function candidates(trees, x, y, range, compact) {
  const seen = new Set(), result = [];
  for (const [east, north, dbh] of trees) {
    if ((east * .1 - x) ** 2 + (north * .1 - y) ** 2 > range * range) continue;
    const id = east + "," + north;
    if (seen.has(id)) continue;
    seen.add(id);
    let seed = Math.imul(east, 178837) ^ Math.imul(north, 385721);
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const radius = (dbh || 11) / 24 + margin + .12;
    const phase = 6.28 * random(), lush = random(), hue = random();
    const count = Math.round((compact ? 18 : 32) * (.34 + lush * .66));
    for (let i = 0; i < count; i++) {
      const a = phase + i * 2.399963 + random() * .31;
      const r = radius + random() * 1.13;
      result.push({
        x: east * .1 + Math.cos(a) * r, z: -north * .1 + Math.sin(a) * r,
        angle: random() * 6.28, width: .57 + random() * .43,
        height: .46 + random() * .56 + lush * .33,
        hue: hue * .45 + random() * .55,
      });
    }
  }
  return result;
}

function index(points) {
  const cells = new Map();
  for (const p of points) {
    const id = key(Math.floor(p.x / cell), Math.floor(p.z / cell));
    if (!cells.has(id)) cells.set(id, []);
    cells.get(id).push(p);
  }
  return cells;
}

// Each edge defines a half-plane. Shrink soil by the tip radius and expand
// hard surfaces by the same amount. Deliberately skip very thin slivers and
// seam triangles. Height comes directly from the rendered triangle.
function* sample(geometry, cells, soil, x, y, range) {
  const { position, pavingType } = geometry.attributes;
  const ix = geometry.index?.array;
  const pos = position.array;
  for (let i = 0, end = ix?.length ?? position.count; i < end; i += 3) {
    if (i && i % 24576 === 0) yield;
    const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2;
    const well = !!pavingType && pavingType.getX(a) === 4 && pavingType.getX(b) === 4 && pavingType.getX(c) === 4;
    if (well !== soil) continue;
    const ax = pos[3*a], bx = pos[3*b], cx = pos[3*c];
    const left = Math.min(ax, bx, cx)-margin, right = Math.max(ax, bx, cx)+margin;
    if (left > x + range || right < x - range) continue;
    const az = pos[3*a+2], bz = pos[3*b+2], cz = pos[3*c+2];
    const low = Math.min(az, bz, cz)-margin, high = Math.max(az, bz, cz)+margin;
    if (low > -y + range || high < -y - range) continue;
    const ux = bx-ax, uz = bz-az, vx = cx-ax, vz = cz-az;
    const area = ux*vz - uz*vx;
    if (Math.abs(area) < .00001) continue;
    const edge = (soil ? margin : -margin) / Math.abs(area);
    const e0 = edge*Math.sqrt((vx-ux)**2+(vz-uz)**2);
    const e1 = edge*Math.sqrt(vx*vx+vz*vz), e2 = edge*Math.sqrt(ux*ux+uz*uz);
    for (let j = Math.floor(Math.max(left,x-range)/cell); j <= Math.floor(Math.min(right,x+range)/cell); j++)
      for (let k = Math.floor(Math.max(low,-y-range)/cell); k <= Math.floor(Math.min(high,-y+range)/cell); k++) {
        const bucket = cells.get(key(j, k));
        if (!bucket) continue;
        for (const p of bucket) {
          if (p.blocked || p.x < left || p.x > right || p.z < low || p.z > high) continue;
          const u = ((p.x-ax)*vz - (p.z-az)*vx)/area;
          const v = ((p.z-az)*ux - (p.x-ax)*uz)/area;
          if (u < e1 || v < e2 || 1-u-v < e0) continue;
          if (soil) p.y = (1-u-v)*pos[a*3+1] + u*pos[b*3+1] + v*pos[c*3+1];
          else p.blocked = true;
        }
      }
  }
}

// Tapering blades and shorter oval leaves. Dark bases simulate occlusion
// between stems. Every instance fits inside a quarter-foot radius.
function tuft(compact) {
  const positions = [], colors = [], indices = [];
  for (let i = 0; i < (compact ? 7 : 12); i++) {
    const a = i * 2.399963, u = Math.sin(a), v = Math.cos(a);
    const low = i%3 === 1;
    const h = low ? .14 : .24 + .11 * Math.sin(i*4.72);
    const reach = low ? .23 : .10 + .085 * Math.cos(i);
    const w = low ? .049 : .016;
    const n = positions.length / 3;
    function vertex(run, side, height, tint) {
      positions.push(run*u-side*v, height, run*v+side*u);
      colors.push(.91*tint, tint, .75*tint);
    }
    vertex(.016, -.008, -.025, .19);
    vertex(.016, .008, -.025, .24);
    vertex(reach*.47, -w, h*.72, .70);
    vertex(reach*.47, w, h*.69, .88);
    vertex(reach, 0, h, 1.22);
    indices.push(n, n+1, n+2, n+2, n+1, n+3, n+2, n+3, n+4);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Run after the worker finishes the pavement and before streetShadows.
// A cancelled block owns the entire mesh and releases it through dispose().
export function* summerPlantingSteps(group, trees, x, y, compact = false) {
  if (group.children.some(m => m.name === name)) return;
  const surface = group.children.find(m => m.name === walk)?.geometry;
  if (!surface?.attributes.pavingType || !trees?.length) return;
  const far = compact ? 73 : 118, range = stride + far + 5;
  const points = candidates(trees, x, y, range, compact);
  if (!points.length) return;
  yield;
  yield* sample(surface, index(points), true, x, y, range);
  const rooted = points.filter(p => Number.isFinite(p.y));
  if (!rooted.length) return;
  const cells = index(rooted);
  for (const mesh of group.children) if (hard.has(mesh.name)) {
    yield;
    yield* sample(mesh.geometry, cells, false, x, y, range);
  }
  const visible = rooted.filter(p => !p.blocked);
  if (!visible.length) return;
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  mat.customProgramCacheKey = () => "summer-grass-" + far;
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace("#include <begin_vertex>", `
      #include <begin_vertex>
      vec3 foot = (modelViewMatrix * instanceMatrix[3]).xyz;
      transformed *= 1. - smoothstep(${far - 30}., ${far}., length(foot));
    `);
  };
  const mesh = new T.InstancedMesh(tuft(compact), mat, visible.length);
  mesh.name = name;
  mesh.receiveShadow = true;
  mesh.raycast = () => {};
  const pose = new T.Object3D(), shade = new T.Color(), tip = new T.Color(0xb2ae46);
  for (const [i,p] of visible.entries()) {
    pose.position.set(p.x, p.y, p.z);
    pose.rotation.y = p.angle;
    pose.scale.set(p.width, p.height, p.width);
    pose.updateMatrix();
    mesh.setMatrixAt(i, pose.matrix);
    mesh.setColorAt(i, shade.setHex(0x365e22).lerp(tip, p.hue*p.hue*.77));
  }
  group.add(mesh);
}
