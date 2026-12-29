import { Box3, Frustum, Matrix4, Vector3, Vector4 } from "three";
import { summerPark } from "./summer-canopy.mjs";
import { stride } from "./walk-visibility.mjs";

// Load the bank early enough for the walker to cross one more block
// while it builds. The camera alone controls what is actually visible.
const shore = 960;
export const parkRange = shore + stride + 55;
export function parkWeight(distance) {
  const t = Math.min(1, Math.max(0, (shore - distance) / stride));
  return t * t * (3 - 2 * t);
}

// Use the inventory trees' screen-door pattern on supplemental trees,
// preserving their opaque depth, seasonal color and lighting shaders.
const grain = "fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))))";
function screen(material, suffix, prepare) {
  const compile = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + suffix;
  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    const gate = prepare(shader);
    shader.fragmentShader = shader.fragmentShader.replace("#include <clipping_planes_fragment>", `
      #include <clipping_planes_fragment>
      ${gate}`);
  };
}

export function campusFade(mesh, compact) {
  const far = compact ? 730 : 980;
  screen(mesh.material, "-grove-" + far, () => `
    float coverageLoss = smoothstep(${far - stride}.,${far}.,length(vViewPosition));
    if (coverageLoss > ${grain}) discard;`);
}

// The opposite bank is one indexed strip of boughs in geographic order.
// Keep one draw, skipping complete runs of triangles outside the camera.
// The river shader compresses depth, so only clip against the side planes.
function bankRange(mesh) {
  const g = mesh.geometry, index = g.index?.array;
  const batch = 3 * 384;
  if (!index || index.length <= batch || mesh.castShadow) return;
  const bounds = [], p = new Vector3();
  const clip = new Matrix4(), frustum = new Frustum();
  for (let i = 0; i < index.length; i += batch) {
    const box = new Box3(), end = Math.min(i + batch, index.length);
    for (let j = i; j < end; j++)
      box.expandByPoint(p.fromBufferAttribute(g.attributes.position, index[j]));
    bounds.push(box.expandByScalar(.1));
  }
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(mesh.matrixWorld);
    frustum.setFromProjectionMatrix(clip);
    frustum.planes[4].constant = frustum.planes[5].constant = Infinity;
    let a = 0, b = bounds.length;
    while (a < b && !frustum.intersectsBox(bounds[a])) a++;
    while (a < b && !frustum.intersectsBox(bounds[b - 1])) b--;
    const start = Math.min(a * batch, index.length);
    g.setDrawRange(start, Math.min(b * batch, index.length) - start);
  };
}

// The park shares its instance transforms between both levels. Exchange
// their coverage over the same screen pixels instead of replacing every
// branch in a cell on the same frame. Keep only one level active outside
// this band and retain material sharing across all the cells.
export function parkFade(park, farTrees, summer = false) {
  if (summer) summerPark(park);
  const eye = { value: new Vector4() }, opacity = { value: 1 };
  const cells = [], shared = new Map(), ground = new Set();
  const edge = park.userData.cellSize.toFixed(1);
  function fade(material, side, start, end) {
    screen(material, ["-bank", side, edge, start, end].join("-"), shader => {
      if (side) {
        shader.uniforms.parkEye = eye;
        const varying = "varying float vCrown;\n";
        shader.vertexShader = varying + "uniform vec4 parkEye;\n" +
          shader.vertexShader.replace("#include <project_vertex>", `
            #include <project_vertex>
            vec2 cell = (floor(instanceMatrix[3].xz / ${edge}) + .5) * ${edge};
            float range = length(vec3(cell.x,0.,cell.y) - parkEye.xyz) / parkEye.w;
            vCrown = smoothstep(${start.toFixed(3)}, ${end.toFixed(3)}, range);`);
        shader.fragmentShader = varying + shader.fragmentShader;
      }
      shader.uniforms.parkOpacity = opacity;
      shader.fragmentShader = "uniform float parkOpacity;\n" + shader.fragmentShader;
      return `
        float grain = ${grain};
        if (grain >= parkOpacity) discard;
        ${side ? `if (grain ${side > 0 ? ">=" : "<"} parkOpacity * vCrown) discard;` : ""}`;
    });
  }
  for (const lod of park.children) {
    if (!lod.isLOD) {
      if (lod.material) ground.add(lod.material);
      continue;
    }
    // Reuse the exact band that the two existing LOD thresholds span.
    const [{ object: near }, { object: far, distance: end, hysteresis }] = lod.levels;
    const start = end * (1 - hysteresis);
    lod.autoUpdate = false;
    cells.push({ center: lod.position, near, far, start, end });
    for (const mesh of far.children) {
      const m = mesh.material;
      if (!shared.has(m)) {
        const copy = m.clone();
        copy.onBeforeCompile = m.onBeforeCompile;
        copy.customProgramCacheKey = m.customProgramCacheKey;
        fade(copy, 1, start, end);
        shared.set(m, copy);
      }
      mesh.material = shared.get(m);
    }
  }
  // The other bank is a single mesh outside the park's LOD cells.
  // Gate both by camera distance before the whole river can unload.
  if (farTrees) {
    ground.add(farTrees.material);
    bankRange(farTrees);
  }
  for (const m of ground) fade(m, 0);
  const close = new Set();
  for (const { near, start, end } of cells) for (const mesh of near.children) {
    const m = mesh.material;
    if (!close.has(m)) fade(m, -1, start, end);
    close.add(m);
  }
  return (camera, coverage) => {
    opacity.value = coverage;
    park.visible = coverage > 0;
    if (farTrees) farTrees.visible = park.visible;
    if (!park.visible) return;
    eye.value.set(camera.position.x, camera.position.y, camera.position.z, camera.zoom);
    for (const { center, near, far, start, end } of cells) {
      const d = center.distanceTo(camera.position) / camera.zoom;
      near.visible = d < end;
      far.visible = d > start;
    }
  };
}
