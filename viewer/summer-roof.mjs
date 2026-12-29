// Afterlight's CC0 material scans. Reuse the city batches, original colours
// and Lambert lighting. Only the fine surface response changes. Projected
// roof UVs are in 10 ft by 8 ft units, with +v running up the slope.
import { NoColorSpace, RepeatWrapping } from "three";
import { graphics, summerPreview } from "./summer-preview.mjs";
import { photoTexture } from "./summer-photos.mjs";

function scan(name, data = false) {
  const value = photoTexture("../../tour/light/" + name + ".webp");
  value.wrapS = value.wrapT = RepeatWrapping;
  if (data) value.colorSpace = NoColorSpace;
  return { value };
}

// The mixed paint batch also contains caps, towers, walls and carved trim.
// Mark eligible triangles explicitly. The dedicated shingle batch can use
// its existing normals to leave near-horizontal faces alone.
export function roofFinish(material, mixed = false) {
  if (!summerPreview) return;
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + "-roof-scan-" + Number(mixed);
  if (mixed) material.defaultAttributeValues = { roofCourse: [0] };
  material.onBeforeCompile = function(shader, renderer) {
    compile.call(this, shader, renderer);
    const relief = graphics !== "light";
    shader.uniforms.roofColorScan = scan("grey_roof_01_diff");
    if (relief) {
      shader.uniforms.roofNormalScan = scan("grey_roof_01_nor_gl", true);
      shader.uniforms.roofRoughScan = scan("grey_roof_01_rough", true);
    }
    const varying = "varying vec3 vCourse;\n";
    shader.vertexShader = varying + (mixed ? "attribute float roofCourse;\n" : "") +
      shader.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        vCourse = vec3(uv * vec2(10.,8.) / 19., ${mixed ? "roofCourse" : "1.-step(.988,abs(normal.y))"});
      `);
    shader.fragmentShader = varying + "uniform sampler2D roofColorScan;\n" +
      (relief ? "uniform sampler2D roofNormalScan, roofRoughScan;\n" : "") +
      shader.fragmentShader.replace("#include <map_fragment>", `
        vec3 roofBase = diffuseColor.rgb;
        #include <map_fragment>
        float courseWeight = vCourse.z * (1.-smoothstep(400.,900.,length(vViewPosition)));
        if (courseWeight > .001 && textureSize(roofColorScan,0).x > 1) {
          // Average linear albedo of this scan is near .105. Retain
          // the design colour, including the original shingle wash.
          vec3 tile = texture2D(roofColorScan,vCourse.xy).rgb;
          vec3 albedo = clamp(tile * vec3(9.1,9.4,10.2),vec3(.22),vec3(2.15));
          diffuseColor.rgb = mix(diffuseColor.rgb, roofBase * ${mixed ? "1." : ".51"} *
            mix(vec3(1.),albedo,.76),courseWeight);
        }
      `);
    if (!relief) return;
    shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      float roofSheen = 0.;
      if (courseWeight > .001 && textureSize(roofNormalScan,0).x > 1) {
        vec3 upRoof = mat3(viewMatrix) * vec3(0.,1.,0.);
        vec3 acrossRoof = normalize(cross(upRoof,normal) + vec3(1e-6));
        vec3 alongRoof = cross(normal,acrossRoof);
        vec2 slope = texture2D(roofNormalScan,vCourse.xy).rg * 2.-1.;
        normal = normalize(normal + .72 * courseWeight * (acrossRoof*slope.x + alongRoof*slope.y));
        float rough = texture2D(roofRoughScan,vCourse.xy).g;
        float grazing = 1.-abs(dot(normal,normalize(vViewPosition)));
        roofSheen = courseWeight * (.23-.18*rough) * grazing*grazing;
      }
    `).replace("#include <opaque_fragment>", `
      outgoingLight += roofSheen * sqrt(max(vec3(0.),reflectedLight.directDiffuse));
      #include <opaque_fragment>
    `);
  };
}

// Project the paint sample in feet on both instanced and ordinary trim.
// Use the variation in the grain, keeping the authored pigment intact.
export function trimFinish(shader) {
  if (!summerPreview || graphics === "light") return;
  shader.uniforms.trimPaintScan = scan("wood_peeling_paint_weathered_diff");
  shader.fragmentShader = "uniform sampler2D trimPaintScan;\n" +
    shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec3 coatPoint = cameraPosition - vViewPosition * mat3(viewMatrix);
      vec3 coatNormal = vNormal * mat3(viewMatrix);
      vec2 coatAxis = vec2(coatNormal.z,-coatNormal.x) / max(.001,length(coatNormal.xz));
      vec2 coatUV = abs(coatNormal.y)>.71 ? coatPoint.xz : vec2(dot(coatAxis,coatPoint.xz),coatPoint.y);
      vec4 pigment = texture2D(trimPaintScan,coatUV * vec2(.18,.29));
      float wear = pigment.a * (1.-smoothstep(90.,295.,length(vViewPosition)));
      diffuseColor.rgb *= 1.+wear * clamp(2.9*(pigment.g-.06)-1.8*(pigment.r-pigment.b-.05),-.23,.16);
    `);
}
