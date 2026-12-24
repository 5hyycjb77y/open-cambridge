// Art direction for Illustrated mode. Offsets use local feet (east, up, south).
// These are visual comparisons, with no implied date or solar calculation.
import * as T from "three";

const looks = {
  rain: {
    offset: [-248, 70, 130],
    sun: 0x879dcc,
    strength: 0.63,
    sky: 0x91a7e4,
    ground: 0x9385a6,
    fill: 0.91,
    haze: 0x70769b,
    foliage: 0x626e96,
    high: 0x10254c,
    low: 0x8f87a0,
    halo: 0x542821,
  },
  morning: {
    offset: [251, 120, 78],
    sun: 0xffdea9,
    strength: 3.22,
    sky: 0xd5eaff,
    ground: 0xe1d4c5,
    fill: 1.46,
    haze: 0xe7dfd4,
    foliage: 0xede8ee,
    high: 0x518bc0,
    low: 0xffecce,
    halo: 0xffdb97,
  },
  day: {
    offset: [119, 218, 145],
    sun: 0xfff1dc,
    strength: 2.52,
    sky: 0xf6fbff,
    ground: 0xeadac8,
    fill: 1.63,
    haze: 0xe7e8dc,
    foliage: 0xffffff,
  },
  golden: {
    offset: [-250, 87, 125],
    sun: 0xffbc77,
    strength: 3.9,
    sky: 0xc1d6ff,
    ground: 0xedc6b3,
    fill: 1.18,
    haze: 0xefd1be,
    foliage: 0xe5b998,
    high: 0x506ba7,
    low: 0xffc3a4,
    halo: 0xffad53,
  },
};

export function lightName(value) {
  return Object.hasOwn(looks, value) ? value : "day";
}

// Reuse the daytime cloud pattern. Only the skydome needs an extra shader.
// The warm horizon, bright disk and directional shadows share one sun vector.
function skyMaterial(texture) {
  return new T.ShaderMaterial({
    uniforms: {
      clouds: { value: texture },
      towardSun: { value: new T.Vector3() },
      dusk: { value: 0 },
      high: { value: new T.Color() },
      low: { value: new T.Color() },
      halo: { value: new T.Color() },
    },
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 ray;
      varying vec2 cloudUV;
      void main(){
        ray = position;
        cloudUV = vec2(uv.x, uv.y * 2.0 - .85);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 ray;
      varying vec2 cloudUV;
      uniform sampler2D clouds;
      uniform float dusk;
      uniform vec3 towardSun, high, low, halo;
      void main(){
        vec3 dir = normalize(ray);
        float h = max(dir.y, 0.);
        float proximity = max(dot(dir, towardSun), 0.);
        vec3 sky = mix(high, low, exp(-(4.3 + dusk*3.8) * h));
        vec3 cloud = texture2D(clouds, cloudUV).rgb;
        float wisps = smoothstep(.22, .95, cloud.r) * smoothstep(.10, .48, h);
        sky = mix(sky, mix(low, vec3(1.), .38), wisps * mix(.85,.085,dusk));
        sky += halo * (.64 * pow(proximity, 4.) + 1.2 * pow(proximity, 90.));
        sky += (1.-dusk)*vec3(1., .9, .63) * smoothstep(.99990, .99997, proximity);
        gl_FragColor = vec4(sky, 1.);
        #include <colorspace_fragment>
      }`,
  });
}

export function createLighting(sun, fill, dome, fog) {
  const daylight = dome.material;
  const tinted = skyMaterial(daylight.map);
  let look = looks.day;
  return {
    set(name, plain) {
      look = looks[plain ? "day" : lightName(name)];
      sun.castShadow = !plain;
      sun.color.setHex(look.sun);
      sun.intensity = plain ? 1.65 : look.strength;
      fill.color.setHex(look.sky);
      fill.groundColor.setHex(look.ground);
      fill.intensity = look.fill;
      fog.color.setHex(look.haze);
      dome.visible = !plain;
      dome.material = look === looks.day ? daylight : tinted;
      if (look !== looks.day) {
        const u = tinted.uniforms;
        u.dusk.value = name === "rain" ? 1 : 0;
        u.towardSun.value.fromArray(look.offset).normalize();
        for (const key of ["high", "low", "halo"]) u[key].value.setHex(look[key]);
      }
    },
    tintTrees(group) {
      // The canopy cards carry their own shading in the vertex colors.
      for (const mesh of group.children) mesh.material.color.setHex(look.foliage);
    },
    aim(x, y) {
      sun.target.position.set(x, 10, -y);
      sun.position.fromArray(look.offset).add(sun.target.position);
    },
  };
}
