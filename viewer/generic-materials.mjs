// Relative luminance and tangent slopes for the ordinary city batches.
// Layout and credits in walk/MATERIALS.md. No sampled wall colors or heights.
import { LinearMipmapLinearFilter, NoColorSpace } from "three";
import { photoTexture } from "./summer-photos.mjs";
import { wallDetail } from "./oc-materials.js";

// A 192px repeat inside a 256px quadrant. The 32px wrapped gutter is still
// a full texel at mip five. Differentiate continuous coordinates in feet,
// before applying fract or branching on window coverage.
const sampler = `
  uniform sampler2D ocRelief;
  uniform bool ocWallDetail;
  vec3 ocSample(vec2 tile, vec2 uv, float footprint) {
    float texels = 192. * footprint;
    float lod = clamp(log2(max(1.,texels)),0.,5.);
    vec2 st = tile * .5 + .0625 + .375 * fract(uv);
    vec3 relief = textureLod(ocRelief,st,lod).rgb - vec3(128./255.);
    return relief * (1.-smoothstep(12.,32.,texels));
  }
`;

// A skyline bay is punched directly into the vertex color. Leave its pane
// and sill clean. Fade to average wall coverage before individual bays alias.
const skyline = `
  vec2 edge = abs(fract(vUv)-.5);
  float bayPixel = length(fwidth(vUv));
  float trim = clamp(.35*bayPixel,.01,.12);
  float office = smoothstep(-.32,.04,(vColor.b-vColor.r)/(vColor.b+vColor.r+.01));
  float border = max(edge.x - mix(.30,.45,office),edge.y - .34);
  float exposed = smoothstep(-trim,trim,border);
  float coverage = wall ? mix(exposed,.42,smoothstep(.32,.94,bayPixel)) : 1.;
  bool brick = wall && vColor.r > 1.42 * vColor.b;
`;

export function genericRelief(shader, surface) {
  const map = photoTexture("../material-relief.webp");
  map.colorSpace = NoColorSpace;
  map.minFilter = LinearMipmapLinearFilter;
  shader.uniforms.ocRelief = { value: map };
  shader.uniforms.ocWallDetail = wallDetail;

  const varying = "varying vec2 vSurfaceFt;\n";
  // Horizontal roofs follow map east and north. On walls, hips and gables,
  // run across the facade and up the actual slope, independent of bay UVs.
  shader.vertexShader = varying + shader.vertexShader.replace("#include <fog_vertex>", `
    #include <fog_vertex>
    vec3 across = abs(ocFace.y)>.98 ? vec3(1.,0.,0.) : normalize(vec3(ocFace.z,0.,-ocFace.x));
    vSurfaceFt = vec2(dot(ocAt.xyz,across),dot(ocAt.xyz,cross(ocFace,across)));
  `);

  const distant = surface === "skyline";
  const flat = surface === "flat";
  const wood = surface === "wood";
  shader.fragmentShader = varying + sampler + shader.fragmentShader
    .replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      vec3 uncoatedNormal = normal;
      vec2 sx = dFdx(vSurfaceFt), sy = dFdy(vSurfaceFt);
      float pixelFt = sqrt(max(dot(sx,sx),dot(sy,sy)));
      bool wall = abs(vTurn.z)<.34;
      ${distant ? skyline : `
        // Existing canvas windows have half alpha. Their room reflections
        // must keep the original normal. Masonry already has painted joints.
        float coverage = ${flat ? "step(.988,abs(vTurn.z))" : "float(wall)*smoothstep(.82,.99,diffuseColor.a)"};
        bool brick = false;
      `}
      if (ocOn>.5 && (!wall || ocWallDetail) && coverage>.001 && pixelFt<18.
          && textureSize(ocRelief,0).x>1) {
        // Broad stains and runoff remain visible from the drone. Use a
        // different repeat from the fine print and the roof equipment.
        vec3 wear = ocSample(vec2(1.),vSurfaceFt/113.,pixelFt/113.);
        float tone = wall ? .54*wear.r + .31*wear.b : .39*wear.r;
        bool hip = !wall && abs(vTurn.z)<.98;
        float span = hip ? 19. : brick ? 4.5 : wall ? 5. : 9.;
        if (pixelFt*6.<span) {
          vec2 tile = ${wood ? "vec2(1.)" : "hip ? vec2(0.,1.) : vec2(brick ? 0. : 1.,0.)"};
          vec3 print = ocSample(tile,vSurfaceFt/span,pixelFt/span);
          tone += print.g * (brick || hip ? 1.6 : .92);
          ${wood ? "" : `
            // The local relief applies to the light, never the silhouette.
            vec3 face = uncoatedNormal * mat3(viewMatrix);
            vec3 tangent = abs(face.y)>.98 ? vec3(1.,0.,0.) : normalize(vec3(face.z,0.,-face.x));
            vec3 slope = tangent * print.r + cross(face,tangent) * print.b;
            normal = normalize(normal + mat3(viewMatrix)*slope*coverage*.84);
          `}
        }
        diffuseColor.rgb *= 1. + coverage * clamp(tone,-.52,.57);
      }
    `)
    .replace("#include <lights_fragment_end>", `
      #include <lights_fragment_end>
      // Reflected rooms and existing world-space weathering use the plane.
      normal = uncoatedNormal;
    `);
}
