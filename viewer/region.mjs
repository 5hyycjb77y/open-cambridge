// Relief behind the detailed city. All three sources are baked together in
// local survey feet by region/build.py. No runtime basemap or tile service.
import * as T from "three";
import { dataFile } from "./context.js";

export const METRO = 65536, REGION = 393216;
const EARTH = 6371000 * 3937 / 1200;
export const horizonFeet = height => Math.sqrt(height * (2 * EARTH + height));

export function relief({ axis, ft }) {
  const n = axis.length, center = (n - 1) / 2;
  if (axis[center] !== 0 || ft.length !== n*n || axis.at(-1) !== REGION)
    throw Error("Incomplete regional relief");
  const points = new Float32Array(n*n*3);
  const indices = new Uint32Array((n-1)*(n-1)*6);
  for (let j = 0; j < n; ++j) {
    for (let i = 0; i < n; ++i) {
      const a = j*n+i;
      points[a*3] = axis[i];
      points[a*3+1] = ft[a];
      points[a*3+2] = axis[j]; // northernmost row first
    }
  }
  // Draw concentric rings from the outside in. The relief shares sky depth,
  // so a closer ridge covers the distant slopes without writing to the
  // street camera's depth buffer or changing its near/far precision.
  let offset = 0;
  function cell(i,j) {
    const a = j*n+i;
    indices.set([a,a+n,a+1, a+1,a+n,a+n+1], offset);
    offset += 6;
  }
  for (let r = center; r > 0; --r) {
    const lo = center-r, hi = center+r-1;
    for (let i = lo; i <= hi; ++i) { cell(i,lo); cell(i,hi); }
    for (let j = lo+1; j < hi; ++j) { cell(lo,j); cell(hi,j); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(points,3));
  g.setIndex(new T.BufferAttribute(indices,1));
  return g;
}

export function regionalGround(data, metro, region, fog) {
  const material = new T.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      metro: { value: metro }, region: { value: region }, air: { value: fog.color },
      radius: { value: EARTH }, metroSize: { value: METRO }, regionSize: { value: REGION },
      visibility: { value: 1 }, brightness: { value: 1 },
    },
    vertexShader: `
      uniform float radius;
      varying vec3 terrainPoint;
      void main() {
        terrainPoint = position;
        vec2 delta = position.xz - cameraPosition.xz;
        // Tangent plane at the eye's ground point, including Earth curvature.
        terrainPoint.y -= dot(delta,delta)/(2.*radius) + 18.;
        vec4 projected = projectionMatrix * modelViewMatrix * vec4(terrainPoint,1.);
        gl_Position = projected.xyww;
      }`,
    fragmentShader: `
      uniform sampler2D metro, region;
      uniform vec3 air;
      uniform float visibility, brightness, metroSize, regionSize;
      varying vec3 terrainPoint;
      void main() {
        vec2 en = terrainPoint.xz * vec2(1.,-1.);
        float edge = max(abs(en.x),abs(en.y));
        vec3 nearColor = texture2D(metro,.5 + en/(2.*metroSize)).rgb;
        vec3 farColor = texture2D(region,.5 + en/(2.*regionSize)).rgb;
        vec3 land = mix(nearColor, farColor, smoothstep(.77, .99, edge/metroSize));
        float range = distance(cameraPosition,terrainPoint);
        float clarity = exp(-range/visibility) * (1.-smoothstep(.82,1.,edge/regionSize));
        gl_FragColor = vec4(mix(air,land*brightness,clarity),1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(relief(data),material);
  mesh.name = "Regional land and water";
  mesh.frustumCulled = false;
  mesh.renderOrder = 11; // right after the dome; nearer opaque surfaces always win
  mesh.raycast = () => {};
  return mesh;
}

export function regionView(scene, refresh) {
  let loading, mesh;
  const load = async file => {
    const texture = await new T.TextureLoader().loadAsync(file);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  };
  return {
    update(enabled, height, night, poorVisibility) {
      if (enabled && !loading) {
        loading = Promise.all([dataFile("walk/region/relief.json.gz?v=@@REGIONAL_HEIGHTS@@"),
          load("walk/region/metro.webp?v=@@METRO@@"), load("walk/region/region.webp?v=@@REGIONAL_MAP@@")])
          .then(([data,metro,outer]) => {
            mesh = regionalGround(data,metro,outer,scene.fog);
            mesh.visible = false;
            scene.add(mesh);
            refresh(metro.image);
          }).catch(e => console.warn("Regional scenery unavailable",e));
      }
      if (!mesh) return;
      mesh.visible = enabled;
      const air = mesh.material.uniforms;
      const up = T.MathUtils.smoothstep(height, 0, 1900);
      air.visibility.value = poorVisibility ? 4300 : 15500 + up*118000;
      air.brightness.value = 1 - .9*night;
    }
  };
}
