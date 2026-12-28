// Distant ordinary houses use the same siding, brickwork and vertex paint
// as the close model. Only the projecting window parts become a flat mask.
// Keep it independent of wall color so neighboring houses share a batch.
import * as T from "three";
import { shadeArchitecture } from "./architecture.js";
import { detailBay, period } from "./details.js";

const masks = new Map();
const materials = new WeakMap();

// Replace the window geometry with the existing flat painting over a
// band measured from the camera. The two passes exchange coverage on
// the same pixels. At the block edge only the paint is still visible.
const street = { value: false };
const patches = new WeakMap();
export const flatWindowDistance = 270;
const blend = (end = flatWindowDistance) => `
  uniform bool streetWindows;
  bool usePainting() {
    if (!streetWindows) return false;
    float fade = smoothstep(${(end - 80).toFixed(1)}, ${end.toFixed(1)}, length(vViewPosition));
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
    return grain < fade;
  }`;
const projections = new WeakMap();

// All meshes registered here belong to the incoming solids, in the same
// coordinates as the camera. Rooftops and cutaways keep the original trim.
export function visibleTrim(group, camera, active) {
  street.value = active;
  for (const mesh of patches.get(group) ?? []) {
    const bound = mesh.boundingSphere;
    mesh.visible = !active || !bound || bound.center.distanceToSquared(camera.position) <= (flatWindowDistance + 1 + bound.radius) ** 2;
  }
}

export function projectedTrim(group, mesh, rows, projected) {
  const original = mesh.material;
  if (!(original.isMeshLambertMaterial || original.isMeshStandardMaterial || original.isMeshPhongMaterial)) return;
  // Some cells also contain curtain walls that have no replacement.
  // Keep those instances at full strength throughout.
  const flags = new Uint8Array(rows.length);
  let count = 0;
  for (let start = 0, i = 1; i <= rows.length; i++) {
    if (i < rows.length && rows[i] === rows[start]) continue;
    if (projected.has(rows[start])) {
      flags.fill(1, start, i);
      count += i - start;
    }
    start = i;
  }
  if (!count) return;
  if (count === rows.length) {
    if (!patches.has(group)) patches.set(group, []);
    patches.get(group).push(mesh);
  }
  fadeTrim(mesh, flags, flatWindowDistance);
}

// All cells of one material share a distance band. The marked parts
// have a painted or permanently modelled backing throughout the blend.
export function fadeTrim(mesh, flags, end) {
  const original = mesh.material;
  mesh.geometry.setAttribute("projected", new T.InstancedBufferAttribute(flags, 1));
  if (projections.get(original)?.end !== end) {
    const mat = original.clone();
    mat.defaultAttributeValues = original.defaultAttributeValues;
    const key = original.customProgramCacheKey();
    mat.customProgramCacheKey = () => key + "-projection-" + end;
    mat.onBeforeCompile = (shader, renderer) => {
      original.onBeforeCompile.call(mat, shader, renderer);
      shader.uniforms.streetWindows = street;
      shader.vertexShader = "attribute float projected; varying float vProjected;\n" +
        shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvProjected = projected;");
      shader.fragmentShader = "varying float vProjected;\n" + shader.fragmentShader
        .replace("void main() {", blend(end) + "\nvoid main() {")
        .replace("#include <clipping_planes_fragment>", `
          #include <clipping_planes_fragment>
          if (vProjected > .5 && usePainting()) discard;`);
    };
    projections.set(original, { end, mat });
  }
  mesh.material = projections.get(original).mat;
}

// District colors already include the wall finish. A white texel lets the
// same window shader carry their full tint without a second coat of brick.
let painted;
export function paintedWall() {
  if (!painted) {
    const map = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    map.needsUpdate = true;
    painted = shadeArchitecture(new T.MeshLambertMaterial({ map, side: T.DoubleSide, vertexColors: true }));
    painted.userData.shared = true;
  }
  return painted;
}

// A representative bay for each opening shape. The close pass still fits
// each sill, paired sash and entry to the actual width and height available.
export function windowProfile(style) {
  const era = period(style.style, style.kind, style.year);
  if (era === "modern") return "modern";
  return ["threedecker", "apartment", "colonial"].includes(era) ? "paired" : "single";
}

// R = casing, G = glass, B = lintel/sill. Disjoint coverage gives a
// well-defined mix even when the whole opening shrinks to a few pixels.
function windowMask(wood, shape) {
  const key = wood + shape;
  if (masks.has(key)) return masks.get(key);
  const size = 128, width = 8.1, height = 10.5;
  const data = new Uint8Array(size * size * 4);
  const px = (t) => Math.max(0, Math.min(size, Math.round(size * t)));
  function rect(channel, x, y, w, h) {
    const l = px(.5 + (x - w / 2) / width), r = px(.5 + (x + w / 2) / width);
    const low = px((y - h / 2) / height), high = px((y + h / 2) / height);
    for (let v = low; v < high; v++) for (let u = l; u < r; u++) {
      const i = (v * size + u) * 4;
      data[i] = data[i + 1] = data[i + 2] = 0;
      data[i + channel] = 255;
    }
  }
  const panes = [];
  const style = { modern: "modern", single: "greek", paired: "colonial" }[shape];
  detailBay({ width, height, kind: wood ? "wood" : "brick", style,
    quality: 0, trim: "#ffffff", accent: "#ffffff" },
    (x, y, z, w, h, d, color) => rect(color === "#ffffff" ? 0 : 2, x, y, w, h),
    (x, y, z, w, h) => panes.push([x, y, w, h]));
  for (const pane of panes) rect(1, ...pane);
  if (shape === "paired") for (const [, y, , h] of panes) rect(0, 0, y, .4, h);
  const map = new T.DataTexture(data, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  masks.set(key, map);
  return map;
}

export function distantWindows(body, wood, shape) {
  let cache = materials.get(body);
  if (!cache) materials.set(body, cache = new Map());
  const mask = windowMask(wood, shape);
  if (cache.has(mask)) return cache.get(mask);
  const mat = new T.MeshLambertMaterial({ map: body.map, side: T.DoubleSide, vertexColors: true });
  mat.userData.shared = true;
  shadeArchitecture(mat, "facade");
  const compile = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "oc-cladding-windows";
  // The short strips used on hills have no openings and no frame attribute.
  // The missing fourth component defaults to 1 in WebGL. Only walls
  // tagged with an explicit zero have a matching set of 3D windows.
  mat.defaultAttributeValues.framePaint = [1, 1, 1];
  mat.onBeforeCompile = (shader) => {
    compile(shader);
    shader.uniforms.ocWindowMask = { value: mask };
    shader.uniforms.streetWindows = street;
    shader.vertexShader = "attribute vec4 framePaint; varying float vProjected;\nvarying vec3 vFramePaint;\n" +
      shader.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\nvFramePaint = framePaint.rgb; vProjected = 1. - framePaint.a;");
    shader.fragmentShader = "uniform sampler2D ocWindowMask; varying float vProjected;\nvarying vec3 vFramePaint;\n" +
      shader.fragmentShader.replace("void main() {", blend() + "\nvoid main() {").replace("#include <color_fragment>", `
        #include <color_fragment>
        vec3 windowParts = texture2D(ocWindowMask, vMapUv).rgb;
        if (vProjected > .5 && !usePainting()) windowParts = vec3(0.);
        diffuseColor.rgb = diffuseColor.rgb * max(0., 1.-dot(windowParts,vec3(1.)))
          + vFramePaint * (windowParts.r + windowParts.b*.65)
          + vec3(.055,.08,.105)*windowParts.g;
        // architecture.js reads half-alpha as glazing, including in evening light.
        diffuseColor.a = 1.-.5*windowParts.g;
      `);
  };
  cache.set(mask, mat);
  return mat;
}
