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
export class Draw {
  constructor(group, mat, terrain = null, base = 0) {
    this.group = group;
    this.mat = mat;
    this.terrain = terrain;
    this.base = base;
    this.pos = [];
    this.rgb = [];
    this.detail = [];
  }
  tri(a, b, c, color, mode = 0) {
    const col = tint(color);
    const wall = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 0.00001;
    const horizontal =
      Math.abs(b[0] - a[0]) + Math.abs(c[0] - a[0]) > Math.abs(b[1] - a[1]) + Math.abs(c[1] - a[1]);
    for (const [x, z, h] of [a, b, c]) {
      if (this.terrain) {
        const [e, n] = world(x, z);
        this.pos.push(e, h * unit + this.base, -n);
      } else this.pos.push((x - centre[0]) * metres, h * metres, (z - centre[1]) * metres);
      this.rgb.push(col.r, col.g, col.b);
      this.detail.push((wall && !horizontal ? z : x) * metres, (wall ? h : z) * metres, mode);
    }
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
    if (!this.pos.length) return;
    const geo = new T.BufferGeometry();
    // Keep the survey coordinates and procedural UVs at full precision.
    // Normalized bytes suffice for unit normals and linear surface colours.
    geo.setAttribute("position", new T.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute("detail", new T.Float32BufferAttribute(this.detail, 3));
    const colors = new Uint8Array(this.rgb.length);
    for (let i = 0; i < colors.length; i++) colors[i] = Math.round(this.rgb[i] * 255);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3, true));
    geo.computeVertexNormals();
    const normals = geo.attributes.normal.array,
      packed = new Int8Array(normals.length);
    for (let i = 0; i < normals.length; i++) packed[i] = Math.round(normals[i] * 127);
    geo.setAttribute("normal", new T.BufferAttribute(packed, 3, true));
    const mesh = new T.Mesh(geo, this.mat);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    mesh.name = name;
    if (row) mesh.userData.landmarkRow = row;
    this.group?.add(mesh);
    this.pos = [];
    this.rgb = [];
    this.detail = [];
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
