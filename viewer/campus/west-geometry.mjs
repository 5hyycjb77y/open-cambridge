// Small batches of real 3D surfaces shared by Campus and Walk. All dimensions
// are in plan units. No perspective images or online texture tiles.
import * as T from "three";
import earcut from "earcut";
import { unit, world, rect, arc, strip, metres } from "./west-plan.mjs";
export { metres };
export const centre = [1180, 1030];
export const cameraPoint = ([x, h, z]) => [(x - centre[0]) * metres, h * metres, (z - centre[1]) * metres];
const colors = new Map();
const tint = (c) => {
  if (!colors.has(c)) colors.set(c, new T.Color(c));
  return colors.get(c);
};
export const brick = 1,
  glass = 2,
  turf = 3,
  metal = 4;
export function finish() {
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true });
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      "attribute vec3 detail; varying vec3 vWest;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvWest=detail;");
    s.fragmentShader =
      "varying vec3 vWest;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      vec2 m=vWest.xy;
      float px=max(length(fwidth(m)),0.001);
      float mode=vWest.z;
      if(mode>.5 && mode<1.5){
        vec2 tile=m*vec2(4.,10.);
        tile.x+=.5*mod(floor(tile.y),2.);
        float seed=fract(sin(dot(floor(tile),vec2(83.7,20.6)))*1247.32);
        vec2 f=abs(fract(tile)-.5);
        float edge=smoothstep(.42,.5,max(f.x,f.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*(.79+.39*seed),vec3(.52,.39,.29),edge*.37),1.-smoothstep(.03,.2,px));
      } else if(mode>1.5 && mode<2.5){
        float horizon=smoothstep(-.06,.45,normalize(-vViewPosition).y+.07*sin(m.x*1.62)+.03*sin(m.x*7.));
        diffuseColor.rgb=mix(diffuseColor.rgb*.6,diffuseColor.rgb+vec3(.115,.17,.20),horizon*.82);
      } else if(mode>2.5 && mode<3.5){
        vec2 p=floor(m*19.);
        float n=fract(sin(dot(p,vec2(23.75,31.045)))*3941.);
        diffuseColor.rgb*=1.+(n-.5)*.21*(1.-smoothstep(.05,.23,px))+.024*sin(m.y*2.+.4*sin(m.x));
      } else if(mode>3.5){
        float seam=smoothstep(.42,.498,abs(fract(m.x*2.)-.5));
        diffuseColor.rgb*=1.-.16*seam*(1.-smoothstep(.1,.6,px));
      }
    `,
      );
  };
  return mat;
}
export const V = (p, y) => [p[0], p[1], y];
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export function edges(r, fn) {
  r.forEach((p, i) => fn(p, r[(i + 1) % r.length], i));
}
export function axis(a, b) {
  const len = dist(a, b),
    u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  return { len, at: (t, d = 0) => [a[0] + u[0] * t - u[1] * d, a[1] + u[1] * t + u[0] * d] };
}
// Draw emits separate vertices for each triangle. Match Three's float
// rounding before and after normalization, but do the work once per face.
// The three vertices use the same packed normal, including on a flat roof.
function faceNormals(positions, count) {
  const normals = new Int8Array(count);
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < count; i += 9) {
    b.fromArray(positions, i + 3);
    a.fromArray(positions, i).sub(b);
    c.fromArray(positions, i + 6).sub(b).cross(a);
    c.set(Math.fround(c.x), Math.fround(c.y), Math.fround(c.z)).normalize();
    normals[i] = normals[i + 3] = normals[i + 6] = Math.round(Math.fround(c.x) * 127);
    normals[i + 1] = normals[i + 4] = normals[i + 7] = Math.round(Math.fround(c.y) * 127);
    normals[i + 2] = normals[i + 5] = normals[i + 8] = Math.round(Math.fround(c.z) * 127);
  }
  return normals;
}

// Quads arrive as ABC and ACD. Reuse their shared corners only when
// every attribute is identical, including the packed normal and finish.
function panels(pos, detail, rgb, normal, count) {
  const indices = count < 65535 ? new Uint16Array(count) : new Uint32Array(count);
  let size = 0;
  for (let i = 0; i < count; i++) {
    const prior = i % 3 === 0 ? i - 3 : i - 2;
    const a = i * 3, b = prior * 3;
    if (i >= 3 && i % 3 !== 2 && same(pos, a, b) && same(detail, a, b) &&
        same(rgb, a, b) && same(normal, a, b)) {
      indices[i] = indices[prior];
    } else indices[i] = size++;
  }
  if ((count - size) * 30 <= indices.byteLength) return;
  return { indices, size };
}

function same(a, i, j) {
  return a[i] === a[j] && a[i + 1] === a[j + 1] && a[i + 2] === a[j + 2];
}

function compact(array, { size, indices }) {
  const dst = new array.constructor(size * 3);
  let j = 0;
  for (let i = 0; i < indices.length; i++) {
    if (indices[i] < j) continue;
    dst[j * 3] = array[i * 3];
    dst[j * 3 + 1] = array[i * 3 + 1];
    dst[j * 3 + 2] = array[i * 3 + 2];
    j++;
  }
  return dst;
}

function expand(array, length) {
  const larger = new array.constructor(length);
  larger.set(array);
  return larger;
}

export class Draw {
  constructor(group, mat, terrain = null, base = 0) {
    this.group = group;
    this.mat = mat;
    this.terrain = terrain;
    this.base = base;
    this.count = 0;
    this.pos = new Float32Array(0);
    this.detail = new Float32Array(0);
    this.rgb = new Uint8Array(0);
  }
  tri(a, b, c, color, mode = 0) {
    let i = this.count;
    if (i === this.pos.length) {
      const length = i ? 2 * i : 9 * 256;
      this.pos = expand(this.pos, length);
      this.detail = expand(this.detail, length);
      this.rgb = expand(this.rgb, length);
    }
    const { pos, detail, rgb, terrain, base } = this;
    const col = tint(color);
    rgb[i] = rgb[i + 3] = rgb[i + 6] = Math.round(col.r * 255);
    rgb[i + 1] = rgb[i + 4] = rgb[i + 7] = Math.round(col.g * 255);
    rgb[i + 2] = rgb[i + 5] = rgb[i + 8] = Math.round(col.b * 255);
    const wall = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 0.00001;
    const alongZ = wall &&
      Math.abs(b[0] - a[0]) + Math.abs(c[0] - a[0]) <= Math.abs(b[1] - a[1]) + Math.abs(c[1] - a[1]);
    for (const [x, z, h] of [a, b, c]) {
      if (terrain) {
        const [e, n] = world(x, z);
        pos[i] = e;
        pos[i + 1] = h * unit + base;
        pos[i + 2] = -n;
      } else {
        pos[i] = (x - centre[0]) * metres;
        pos[i + 1] = h * metres;
        pos[i + 2] = (z - centre[1]) * metres;
      }
      detail[i] = (alongZ ? z : x) * metres;
      detail[i + 1] = (wall ? h : z) * metres;
      detail[i + 2] = mode;
      i += 3;
    }
    this.count = i;
  }
  quad(a, b, c, d, color, mode) {
    this.tri(a, b, c, color, mode);
    this.tri(a, c, d, color, mode);
  }
  flat(r, h, color, mode = 0, holes = []) {
    const rings = [r, ...holes],
      all = rings.flat(),
      ids = [];
    let offset = r.length;
    for (const hole of holes) {
      ids.push(offset);
      offset += hole.length;
    }
    const ix = earcut(all.flat(), ids);
    for (let i = 0; i < ix.length; i += 3)
      this.tri(V(all[ix[i]], h), V(all[ix[i + 1]], h), V(all[ix[i + 2]], h), color, mode);
  }
  wall(a, b, lo, hi, col, mode = 0) {
    this.quad(V(a, lo), V(b, lo), V(b, hi), V(a, hi), col, mode);
  }
  tube(r, lo, hi, col, mode = 0) {
    edges(r, (a, b) => this.wall(a, b, lo, hi, col, mode));
  }
  mass(r, lo, hi, col, roof = col, mode = 0, holes = []) {
    this.tube(r, lo, hi, col, mode);
    for (const hole of holes) this.tube(hole, lo, hi, col, mode);
    this.flat(r, hi, roof, 0, holes);
  }
  box(x, z, w, d, lo, hi, c, roof = c, mode = 0) {
    this.mass(rect(x, z, w, d), lo, hi, c, roof, mode);
  }
  beam(a, b, w, lo, hi, c) {
    if (dist(a, b) > 0.0001) this.mass(strip(a, b, w), lo, hi, c);
  }
  pole(x, z, r, lo, hi, c, s = 8) {
    if (!Number.isInteger(s) || s < 3 || s > 160) throw RangeError("Invalid column segment count");
    this.mass(arc(x, z, r, 0, 2 * Math.PI, s).slice(0, -1), lo, hi, c);
  }
  ring(r, w, lo, hi, c) {
    edges(r, (a, b) => this.beam(a, b, w, lo, hi, c));
  }
  build(name, row, shadow = true) {
    const { pos, rgb, detail, count } = this;
    if (!count) return;
    const geo = new T.BufferGeometry();
    const normals = faceNormals(pos, count);
    const index = this.terrain && row && panels(pos, detail, rgb, normals, count / 3);
    const add = (name, array, normalized = false) => {
      const data = index ? compact(array, index) : array === normals ? array : array.slice(0, count);
      geo.setAttribute(name, new T.BufferAttribute(data, 3, normalized));
    };
    add("position", pos);
    add("detail", detail);
    add("color", rgb, true);
    add("normal", normals, true);
    if (index) geo.setIndex(new T.BufferAttribute(index.indices, 1));
    const mesh = new T.Mesh(geo, this.mat);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    mesh.name = name;
    if (row) mesh.userData.landmarkRow = row;
    this.group?.add(mesh);
    this.count = 0;
    return mesh;
  }
}
export const panes = [0x46626a, 0x536f7b, 0x3c525c, 0x617f87, 0x56727d];
export function glazing(g, a, b, lo, hi, count, rows = 1, frame = 0x9aafa9, thickness = 0.09) {
  const { len, at } = axis(a, b);
  for (let i = 0; i < count; i++) {
    const p = at((len * i) / count),
      q = at((len * (i + 1)) / count);
    g.wall(p, q, lo, hi, panes[(3 * i + rows) % 5], glass);
    g.beam(p, at((len * i) / count + 0.035), thickness, lo, hi, frame);
  }
  for (let j = 0; j <= rows; j++) {
    const h = lo + ((hi - lo) * j) / rows;
    g.beam(a, b, thickness, h - 0.046, h + 0.046, frame);
  }
}
