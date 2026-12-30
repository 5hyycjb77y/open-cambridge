// Distant Boston, only from the air. See boston/DISTANCE.md for sources.
import * as T from "three";
import { dataFile } from "./context.js";
import { runSlices } from "./slices.mjs";

const RADIUS = 65536, N = 257, STEP = 2 * RADIUS / (N - 1);
const EARTH = 6371000 * 3937 / 1200;

// Interpolate the triangle under a roof's center, including the diagonal
// used by the relief mesh. x is east, z is south, in local survey feet.
export function groundAt(ft, x, z) {
  const i = (x + RADIUS) / STEP, j = (z + RADIUS) / STEP;
  const a = Math.floor(j) * N + Math.floor(i);
  const u = i % 1, v = j % 1;
  return u + v <= 1
    ? ft[a] * (1-u-v) + ft[a+1] * u + ft[a+N] * v
    : ft[a+N+1] * (u+v-1) + ft[a+1] * (1-v) + ft[a+N] * (1-u);
}

// Draw after the sky and relief, at far depth. This leaves street depth
// precision, picking, shadows and near-camera clipping distances alone.
function backdrop(geometry, material, name, order) {
  const mesh = new T.Mesh(geometry, material);
  mesh.name = name;
  mesh.renderOrder = order;
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  return mesh;
}

function surface(uniforms, declarations, vertex, pigment) {
  return new T.ShaderMaterial({
    uniforms, depthWrite: false,
    // Fade in on ascent, still in the opaque pass ahead of transparent water.
    blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `
      uniform float radius;
      varying vec3 point, colorTint;
      ${declarations}
      void main() {
        ${vertex}
        vec2 delta = point.xz - cameraPosition.xz;
        point.y -= dot(delta,delta)/(2.*radius) + 18.;
        vec4 projected = projectionMatrix * modelViewMatrix * vec4(point,1.);
        gl_Position = projected.xyww;
      }`,
    fragmentShader: `
      uniform vec3 air;
      uniform float visibility, brightness, fade;
      uniform sampler2D cover;
      varying vec3 point, colorTint;
      void main() {
        float range = distance(cameraPosition, point);
        float clarity = exp(-range/visibility);
        vec3 albedo = ${pigment};
        gl_FragColor = vec4(mix(air,albedo*brightness,clarity), fade);
        #include <colorspace_fragment>
      }`,
  });
}

// In a standalone checkout without regional land and water, use the same
// relief samples as the buildings so there's always land beneath them.
function base(ft, uniforms) {
  const geometry = new T.PlaneGeometry(2*RADIUS, 2*RADIUS, N-1, N-1);
  geometry.rotateX(-Math.PI/2);
  const position = geometry.getAttribute("position");
  for (let i=0; i<ft.length; ++i) position.setY(i, ft[i]);
  const material = surface(uniforms, "", "point = position; colorTint = vec3(1.);",
    "mix(texture2D(cover,.5 + point.xz * vec2(1.,-1.)/131072.).rgb,air/brightness,smoothstep(.80,1.,max(abs(point.x),abs(point.z))/65536.))");
  return backdrop(geometry, material, "Boston ground from above", 11);
}

const attributes = `
    attribute vec3 origin, sizeFeet;
    attribute vec2 bearing;
    vec2 turn(vec2 p) { return vec2(dot(bearing,p), bearing.x*p.y - bearing.y*p.x); }`;
const roofs = `
    point = (position + vec3(0.,.5,0.)) * sizeFeet;
    point.xz = turn(point.xz);
    point += origin;
    // Muted masonry, cooler tall buildings and varied flat roof colors.
    float tint = fract(dot(origin.xz, vec2(.0413,.0739)));
    vec3 wall = mix(vec3(.37,.25,.19), vec3(.61,.54,.43), tint);
    wall = mix(wall, vec3(.24,.34,.41), smoothstep(85.,180.,sizeFeet.y));
    float light = dot(turn(normal.xz), vec2(-.58,-.81));
    vec3 roof = mix(vec3(.11,.10,.10), vec3(.46,.43,.37), tint);
    colorTint = normal.y > .5 ? roof : wall * (.63 + .27*light + .14*position.y);`;

export function* distantBostonSteps(data, map, fog) {
  const {tile, terrain} = data;
  if (terrain.length !== N*N || !data.roofs.length) throw Error("Incomplete Boston relief");
  const uniforms = {
    radius: {value: EARTH}, cover: {value: map}, air: {value: fog.color},
    brightness: {value: 1}, visibility: {value: 1}, fade: {value: 0},
  };
  const group = new T.Group(), tiles = [];
  group.name = "Boston beyond the riverfront";
  group.visible = false;
  const ground = map && base(terrain, uniforms);
  if (ground) group.add(ground);
  const material = surface(uniforms, attributes, roofs, "colorTint");
  const box = new T.BoxGeometry();
  // Omit the hidden underside. The other five faces share the same
  // geometry across all 99 tiles, with eight floats per roof instance.
  const faces = box.getIndex().array.filter((_,i) => i < 18 || i >= 24);
  const index = new T.BufferAttribute(faces, 1);
  for (const [i,j,values] of data.roofs) {
    const count = values.length / 6;
    const origins = new Float32Array(3 * count), sizes = new Float32Array(3 * count);
    const bearings = new Float32Array(2 * count);
    for (let k = 0; k < count; ++k) {
      const p = k * 6, x = tile*i + values[p], z = -tile*j - values[p+1];
      const angle = values[p+4] * Math.PI/180;
      origins.set([x, groundAt(terrain, x, z), z], 3*k);
      sizes.set([values[p+2], values[p+5], values[p+3]], 3*k);
      bearings.set([Math.cos(angle), Math.sin(angle)], 2*k);
    }
    const geometry = new T.InstancedBufferGeometry();
    geometry.setIndex(index);
    geometry.setAttribute("position", box.attributes.position);
    geometry.setAttribute("normal", box.attributes.normal);
    geometry.setAttribute("origin", new T.InstancedBufferAttribute(origins, 3));
    geometry.setAttribute("sizeFeet", new T.InstancedBufferAttribute(sizes, 3));
    geometry.setAttribute("bearing", new T.InstancedBufferAttribute(bearings, 2));
    const mesh = backdrop(geometry, material, "Boston roof blocks", 12);
    group.add(mesh);
    const center = new T.Vector3(tile*(i+.5), 200, -tile*(j+.5));
    const bound = new T.Sphere(center, tile/Math.SQRT2 + 1000);
    tiles.push({mesh, count, bound});
    yield;
  }

  const frustum = new T.Frustum(), projection = new T.Matrix4(), wide = new T.PerspectiveCamera();
  function update(camera, height, compact, night, mist, regional) {
    group.visible = height > 180 && !!(regional || ground);
    if (!group.visible) return;
    if (ground) ground.visible = !regional;
    uniforms.fade.value = T.MathUtils.smoothstep(height, 180, 500);
    uniforms.brightness.value = 1 - .9 * night;
    uniforms.visibility.value = mist ? 4300 : 15500 + T.MathUtils.smoothstep(height, 0, 1900)*118000;
    camera.updateMatrixWorld();
    wide.copy(camera, false);
    wide.far = 100000;
    wide.updateProjectionMatrix();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(wide.projectionMatrix, camera.matrixWorldInverse));
    for (const {mesh, bound, count} of tiles) {
      const d = camera.position.distanceTo(bound.center);
      mesh.visible = frustum.intersectsSphere(bound) && (!mist || d < 18000);
      if (!mesh.visible) continue;
      mesh.renderOrder = 13 - d / 100000;
      // The packer puts prominent roofs first. As the eye moves away
      // thin the smallest ones gradually instead of dropping whole tiles.
      const share = compact ? .8 - .73*T.MathUtils.smoothstep(d, 5000, 30000)
                            : 1 - .83*T.MathUtils.smoothstep(d, 5000, 43000);
      mesh.geometry.instanceCount = Math.ceil(count * share);
    }
  }
  return {group, update};
}

export function distantBoston(scene, refresh) {
  let loading, city;
  const regional = () => scene.children.some(o => o.name === "Regional land and water" && o.visible);
  async function load() {
    const data = await dataFile("walk/boston-distance.json.gz?v=@@BOSTON_DISTANCE@@");
    let map = null;
    if (!regional()) {
      map = await new T.TextureLoader().loadAsync("walk/boston-distance.webp?v=@@BOSTON_BASE@@");
      map.colorSpace = T.SRGBColorSpace;
    }
    city = await runSlices(distantBostonSteps(data, map, scene.fog), () => true);
    scene.add(city.group);
    refresh();
  }
  return {
    update(camera, height, compact, night, mist) {
      if (height > 100 && !loading)
        loading = load().catch(e => console.warn("Distant Boston unavailable", e));
      city?.update(camera, height, compact, night, mist, regional());
    }
  };
}
