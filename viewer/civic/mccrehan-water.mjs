// Summer illustration. The basin is horizontal even where the draped
// grade rolls down toward the spray deck. Keep these coordinates in
// Walk's integer tenths until they become points in the wall frame.
import * as T from "three";
import { partition } from "./mccrehan-fence.mjs";
import earcut from "earcut";
import outline from "./mccrehan-basin.json" with { type: "json" };
import { streetSkyGLSL } from "../street-sky.js";

export const basinLevel = 0.411;
export function basinRing({ X, Y, u, v }) {
  return outline.map(([east, north]) => {
    const x = east / 10 - X,
      y = north / 10 - Y;
    return [x * u + y * v, x * v - y * u];
  });
}

// Use local feet for the bottom stripe. The waves follow the existing
// Walk clock and therefore stop for reduced motion or paused activity.
const surface = `
  vec2 q=poolPoint;
  float screen=max(.001,length(fwidth(q)));
  vec2 slow=q*vec2(1.61,1.97);
  float t=poolTime;
  vec2 first=sin(vec2(slow.x+.67*slow.y+t*1.23,slow.y-.84*slow.x-t*1.49));
  vec2 next=sin(vec2(q.x+q.y*4.8-t*2.,2.97*q.x-q.y*1.9+t*2.53)+first*1.86);
  vec2 fine=sin(q*vec2(9.31,11.7)+next*2.7+vec2(t*3.73,-t*3.28));
  float close=1.-smoothstep(.076,.34,screen);
  float middle=1.-smoothstep(.23,1.46,screen);
  vec2 slope=first*.021*middle + next*.028*middle + fine*.037*close;
  vec3 ray=normalize(-vViewPosition*mat3(viewMatrix));
  vec3 reflected=reflect(ray,normalize(vec3(slope.x,1.,slope.y)));
  vec3 light=streetSkyLite(reflected,poolSun,poolHigh,poolLow);
  float glint=pow(max(dot(reflected,poolSun),.0),445.)*(1.-poolNight);
  // Shallow lobes, a deeper end, and the transverse stripe on the aerial.
  vec2 floorPoint=q+slope*3.53;
  float deep=1.-smoothstep(-171.,-80.,floorPoint.y);
  float stripe=min(
    max(abs(floorPoint.y+167.4)-.31,abs(floorPoint.x-26.)-41.9),
    max(abs(floorPoint.y+167.4)-1.54,abs(abs(floorPoint.x-26.)-41.9)-.34)
  );
  float caustic=abs(next.x+next.y+fine.y*.48);
  float sparkle=close*pow(max(0.,1.-caustic*.96),4.);
  vec3 blue=mix(vec3(.024,.57,.64),vec3(.009,.273,.444),deep);
  blue *= (.91+sparkle*.27+middle*first.y*.05+close*fine.x*.046)*
    mix(mix(.21,1.,smoothstep(-screen,screen,stripe)),1.,smoothstep(.54,2.72,screen));
  float view=clamp(1.+ray.y,0.,1.);
  float edge=.08+.77*pow(view,4.);
  outgoingLight=mix(outgoingLight*blue,light,edge)+vec3(1.,.95,.78)*glint*.72;
`;

export function poolSurface(f, base, sky, pen) {
  const geo = new T.BufferGeometry();
  const ring = basinRing(f);
  geo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      outline.flatMap(([a, b]) => [a / 10, base + basinLevel, -b / 10]),
      3,
    ),
  );
  geo.setAttribute("uv", new T.Float32BufferAttribute(ring.flat(), 2));
  // Triangulate the integer east/north points before projection. Rotating
  // them first splits collinear edges into thin, inverted triangles.
  geo.setIndex(earcut(outline.flat()));
  geo.computeVertexNormals();
  const mat = new T.MeshLambertMaterial({ name: "McCrehan · summer water" });
  const clock = { value: 0, active: false };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      poolTime: clock,
      poolHigh: sky.high,
      poolLow: sky.low,
      poolSun: sky.towardSun,
      poolNight: sky.nightFactor,
    });
    shader.vertexShader =
      "varying vec2 poolPoint;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\npoolPoint = uv;");
    shader.fragmentShader =
      `
      varying vec2 poolPoint;
      uniform vec3 poolHigh, poolLow, poolSun;
      uniform float poolNight, poolTime;
      ${streetSkyGLSL}
    ` + shader.fragmentShader.replace("#include <opaque_fragment>", surface + "\n#include <opaque_fragment>");
  };
  const mesh = new T.Mesh(geo, mat);
  mesh.name = "McCrehan swimming pool";
  mesh.add(partition(f, base, pen));
  mesh.receiveShadow = true;
  mesh.userData.clock = clock;
  // Only a close, visible surface can ask for another redraw. The
  // street clock still controls pauses, overlays and reduced motion.
  geo.computeBoundingSphere();
  mesh.onAfterRender = (_renderer, _scene, camera) => {
    if (camera.isPerspectiveCamera && camera.position.distanceToSquared(geo.boundingSphere.center) < 136 ** 2)
      clock.active = true;
  };
  return mesh;
}
