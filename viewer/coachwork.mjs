// Reduced CC0 bodies from tour/traffic. Original meshes face Three's -Z.
// Store signed millimetres and indices as little-endian 16-bit pairs.
import models from "./coachwork.json" with { type: "json" };

const cache = new Map();
function unpack(text) {
  const raw = atob(text);
  const values = new Int16Array(raw.length / 2);
  for (let i = 0; i < values.length; i++)
    values[i] = raw.charCodeAt(2*i) | (raw.charCodeAt(2*i + 1) << 8);
  return values;
}

export function coachwork(g, variant, paint, wheel) {
  const suv = variant === "suv";
  const source = suv ? "suv90" : variant === "fastback" ? "fastback24" : "evsedan24";
  if (!cache.has(source)) cache.set(source, Object.entries(models[source]).map(
    ([name, [xyz, index]]) => [name, unpack(xyz), unpack(index)]
  ));
  const palette = {
    paint, roof: paint, glass: 0x324854, interior: 0x20232a, rubber: 0x16191d,
    dark: 0x262930, chrome: 0xa4adb1, tail: 0xb53428, reverse: 0xeeeae4,
    turn: 0xf7a645, headlamp: 0xffefca, whitewall: 0xd6d6d0,
  };
  const length = suv ? 3.2 : 3.56, height = suv ? 3.28 : 3.25;
  const width = suv ? 3.1 : 3.28;
  for (const [name, p, index] of cache.get(source)) {
    g.shell(p, index, width, height, length, palette[name]);
  }
  const radius = height * (suv ? .37 : .4045);
  for (const side of [-1, 1]) {
    for (const axle of suv ? [1.492, -1.301] : [1.421, -1.357])
      wheel(g, side * (suv ? 2.82 : 2.86), radius, axle * length, radius, .77, side);
  }
}

// A moving skyline in the reflection vector, independent of camera yaw.
// Draw over the existing diffuse pass so paint still receives street shadows.
export function vehicleFinish(material, mixed = false) {
  material.customProgramCacheKey = () => "street-coat-" + mixed;
  material.onBeforeCompile = shader => {
    shader.vertexShader = (mixed ? "attribute float automobile;\n" : "") +
      "varying float varnish;\n" + shader.vertexShader.replace("#include <color_vertex>", `
        #include <color_vertex>
        float pane = 1. - step(.0002, distance(color.rgb, vec3(.031896,.064803,.116971)));
        varnish = ${mixed ? "automobile" : "1."} * (1. + pane);
      `);
    shader.fragmentShader = "varying float varnish;\n" + shader.fragmentShader.replace("#include <opaque_fragment>", `
      if (varnish > .5) {
        vec3 eye = normalize(vViewPosition);
        vec3 r = inverseTransformDirection(reflect(-eye,normal), viewMatrix);
        float fresnel = pow(1.-clamp(dot(eye,normal),0.,1.),4.);
        float edge = .17 + .082*sin(floor(8.*r.x)) + .048*cos(floor(17.*r.z));
        float band = smoothstep(edge-.026,edge+.026,r.y);
        vec3 cloud = mix(vec3(.6,.74,.86),vec3(.19,.33,.54),smoothstep(.07,.87,r.y));
        vec3 street = mix(vec3(.036,.031,.029),cloud,band);
        float light = clamp(length(outgoingLight)/max(.02,length(diffuseColor.rgb)),.05,1.);
        if (varnish > 1.5) outgoingLight = .34*outgoingLight + street*light*(.32+.61*fresnel);
        else outgoingLight += street*light*(.037+.27*fresnel)*smoothstep(.025,.16,length(diffuseColor.rgb));
      }
      #include <opaque_fragment>
    `);
  };
  return material;
}
