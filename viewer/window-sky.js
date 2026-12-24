import { streetSkyGLSL } from "./street-sky.js";

// Use the skydome's lighting and a Schlick-style angular blend. The original
// pane texture remains visible below the reflected sky. No extra render pass.
export function reflectSky(material, sky) {
  material.customProgramCacheKey = () => "oc-window-sky-v1";
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {
      ocSun: sky.towardSun, ocHigh: sky.high, ocLow: sky.low, ocLite: sky.lite
    });
    shader.fragmentShader = `
      uniform vec3 ocSun, ocHigh, ocLow;
      uniform bool ocLite;
      ${streetSkyGLSL}
    ` + shader.fragmentShader.replace("#include <opaque_fragment>", `
      vec3 ocEye = normalize(vViewPosition);
      vec3 ocRay = (vec4(reflect(-ocEye,normal),0.0)*viewMatrix).xyz;
      float ocF = pow(1.0-clamp(abs(dot(ocEye,normal)),0.0,1.0),5.0);
      float ocRise = smoothstep(-0.09,0.34,ocRay.y);
      vec3 ocSky = ocLite ? streetSkyLite(ocRay,ocSun,ocHigh,ocLow)
                          : streetSky(ocRay,ocSun,ocHigh,ocLow);
      float ocPane = clamp(dot(diffuseColor.rgb,vec3(.21,.72,.07))*3.0,.15,1.0);
      outgoingLight = mix(outgoingLight,ocSky*(.54+.38*ocPane),
                           (.035+.22*ocRise+.32*ocF)*(.6+.4*ocPane));
      #include <opaque_fragment>
    `);
  };
}
