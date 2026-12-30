import * as T from "three";
import table from "../walk/scattering/daylight.json" with { type: "json" };

// Two adjacent volumes from the Three Geospatial atmosphere. Sample in
// view/sun angle, view elevation and solar elevation. The extra interpolation
// is for camera altitude in Walk's local coordinate system (feet).
const sky = `
uniform highp sampler3D atmosphereMap;
uniform float clearFraction;
vec3 clearSky(vec3 previous, vec3 direction, vec3 light, float weight) {
  float h = max(0., direction.y);
  float influence = weight * clearFraction * smoothstep(.003, .10, h);
  if (influence <= 0.) return previous;
  float angle = sqrt(clamp(.5 - .5 * dot(direction, light), 0., 1.));
  float sun = (sign(light.y) * sqrt(abs(light.y)) + .5) / 1.5;
  vec3 grid = vec3(textureSize(atmosphereMap, 0)) * vec3(1., 1., .5);
  vec3 p = (.5 + clamp(vec3(angle, sqrt(h), sun), 0., 1.) * (grid - 1.)) / grid;
  p.z *= .5;
  vec3 street = texture(atmosphereMap, p).rgb;
  vec3 high = texture(atmosphereMap, p + vec3(0., 0., .5)).rgb;
  vec3 air = mix(street * street, high * high, clamp(cameraPosition.y / 2000., 0., 1.));
  return mix(previous, air, influence);
}
`;

function skyMap() {
  const { width, height, levels } = table;
  const data = Uint8Array.from(atob(table.sky), c => c.charCodeAt(0));
  const texture = new T.Data3DTexture(data, width, height, levels * 2);
  texture.format = T.RGBFormat;
  texture.internalFormat = "RGB8"; // WebGL 2 immutable 3D storage needs a sized format.
  texture.magFilter = texture.minFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// Ground transmittance and diffuse skylight from the same sun vector.
// Retain the preset's luminance, shadow intensity, night tint and fog.
function tint(color, columns, i, t, amount) {
  const a = table.light[i], b = table.light[i + 1];
  const mix = k => T.MathUtils.lerp(a[k + columns], b[k + columns], t);
  const out = new T.Color(mix(0), mix(1), mix(2));
  const y = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
  color.lerp(out.multiplyScalar(y(color) / Math.max(.001, y(out))), amount);
}

export function createAtmosphere() {
  const atmosphereMap = { value: skyMap() };
  const clearFraction = { value: 0 };
  return {
    apply(material) {
      if (!material?.isShaderMaterial || material.uniforms.atmosphereMap) return;
      Object.assign(material.uniforms, { atmosphereMap, clearFraction });
      material.defines.USE_CAMBRIDGE_SKY = 1;
      material.fragmentShader = sky + material.fragmentShader;
      material.needsUpdate = true;
    },
    set(sun, fill, u, preset, plain) {
      const enabled = !plain && preset !== "rain" && preset !== "blueHourEmber";
      const clear = 1 - T.MathUtils.smoothstep(u.cloudBias.value, .04, .46);
      const weight = clearFraction.value = enabled ? clear * (1 - u.nightFactor.value) * (preset === "springAfterRain" ? .65 : 1) : 0;
      if (weight <= 0) return;
      const mu = T.MathUtils.clamp(u.towardSun.value.y, 0, 1);
      const pos = Math.asin(mu) * 90 / Math.PI, i = Math.min(44, Math.floor(pos));
      const gain = weight * T.MathUtils.smoothstep(mu, 0, .1);
      tint(sun.color, 0, i, pos - i, .32 * gain);
      tint(fill.color, 3, i, pos - i, .19 * gain);
    },
  };
}
