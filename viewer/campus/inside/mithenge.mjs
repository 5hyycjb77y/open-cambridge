import * as T from "three";

// build.py puts the 245.81° bearing along -X. Use the apparent altitude
// at the Nov 11, 2026 crossing (see README.md#mithenge). No camera rotation.
const slope = Math.tan(0.51 * Math.PI / 180);
const radius = Math.tan(0.267 * Math.PI / 180);

export function inInfiniteCorridor([x, z, floor], eastEnd) {
  return floor === "main" && x > 10 && x <= eastEnd + 2 && Math.abs(z) < 2;
}

export function makeSun() {
  // Draw behind the schematic street backdrop beyond Lobby 7, with normal
  // depth testing so the portico, door frames and corridor still occlude it.
  const material = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    vertexShader: `
      varying vec2 offset;
      void main() {
        offset = (uv - 0.5) * 12.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 offset;
      void main() {
        float r = length(offset);
        float edge = max(0.02, 0.5 * fwidth(r));
        float disk = 1. - smoothstep(1. - edge, 1. + edge, r);
        float glow = exp(-1.05 * max(0., r - 1.));
        vec3 color = mix(vec3(1., .62, .16), vec3(1., 1., .91), disk);
        gl_FragColor = vec4(color, mix(.72 * glow, 1., disk));
        #include <colorspace_fragment>
      }`,
  });
  const sun = new T.Mesh(new T.PlaneGeometry(), material);
  sun.rotation.y = Math.PI / 2;
  sun.visible = false;
  return sun;
}

export function positionSun(sun, eye) {
  // Compensate for the finite backdrop distance as the observer walks.
  const distance = eye.x + 75;
  sun.position.set(-75, eye.y + slope * distance, eye.z);
  sun.scale.setScalar(12 * radius * distance);
}

// Shade the existing surfaces in world metres. Lobby 7 is at X=0 and the
// corridor centreline is Z=0. Leave the regular walk's materials intact.
const sunset = `
uniform bool alignedSun;
uniform float sunSlope;
varying vec3 hallPoint;
vec3 sunsetLight(vec3 base) {
  vec3 p = hallPoint;
  vec3 ray = normalize(p - cameraPosition);
  float west = max(-ray.x, 0.);
  float range = length(p - cameraPosition);
  float side = abs(p.z);
  float passage = 1. - smoothstep(1.6, 3.8, side);
  float sunward = exp(-abs(p.x) * .055);
  float travel = max(0., p.x + 10.);
  float spread = .08 + travel * .00466;
  float beam = 1. - smoothstep(1.35 - spread, 1.35 + spread, side);
  beam *= 1. - smoothstep(2.83 - spread, 2.83 + spread, p.y + travel * sunSlope);
  vec3 amber = vec3(1., .425, .085);
  vec3 lit = base * vec3(.20, .105, .058);
  lit += base * amber * (.14 * passage + .62 * sunward + .26 * beam);
  // Retain the bright ceiling fixtures and their amber bounce.
  float ceiling = smoothstep(3.45, 4.18, p.y) * exp(-abs(p.z) * 1.35);
  lit += base * vec3(.58, .22, .035) * ceiling;
  lit += vec3(.47, .49, .49) * smoothstep(.94, .995, base.b) * ceiling;
  // Jambs and projecting trim catch a narrow wash of grazing light.
  float grazing = exp(-abs(p.y - 1.45) * 1.35);
  lit += amber * beam * grazing * (.035 + .34 * base.r);
  if (p.y < .025 && p.y > -.025 && ray.y < 0.) {
    // The rough terrazzo stretches the reflection along the viewing ray.
    float noise = fract(52.982 * fract(dot(floor(p.xz * vec2(95., 170.)), vec2(.06711, .00584))));
    float ripple = .88 + .085 * sin(p.x * 5.3) + .055 * sin(p.x * 16. + p.z * 8.);
    float along = abs(-ray.y - sunSlope);
    float streak = exp(-abs(ray.z) * 30. - along * 4.2);
    float core = exp(-abs(ray.z) * 87. - along * 8.);
    float sparkle = (.74 + .55 * noise) * ripple;
    lit += beam * (.054 + .15 * base.r) * amber;
    lit += beam * west * sparkle * (amber * streak * 2.35 + vec3(1., .76, .31) * core * 2.6);
  }
  // Scattering around the doorway falls away off axis and behind nearby walls.
  float angle = length(ray - normalize(vec3(-1., sunSlope, 0.)));
  float atDoor = cameraPosition.y + (cameraPosition.x + 10.) * sunSlope;
  float aperture = (1. - smoothstep(1.16, 1.45, abs(cameraPosition.z))) *
                   (1. - smoothstep(2.65, 3.25, atDoor));
  float flare = .53 * exp(-angle * 15.) + 3.3 * exp(-angle * 72.);
  flare += .48 * exp(-abs(ray.y - sunSlope) * 110. - angle * 12.);
  lit += vec3(1., .56, .15) * aperture * smoothstep(5., 25., range) * flare;
  return lit;
}
`;

export function sunsetLighting() {
  const enabled = { value: false };
  const installed = new WeakSet();
  function shade(shader) {
    shader.uniforms.alignedSun = enabled;
    shader.uniforms.sunSlope = { value: slope };
    shader.vertexShader = "varying vec3 hallPoint;\n" + shader.vertexShader.replace(/void main\s*\(\s*\)\s*\{/, "$&\n hallPoint = (modelMatrix * vec4(position, 1.)).xyz;");
    shader.fragmentShader = sunset + shader.fragmentShader.replace(
      "#include <colorspace_fragment>",
      "if (alignedSun) gl_FragColor.rgb = sunsetLight(gl_FragColor.rgb);\n#include <colorspace_fragment>"
    );
  }
  return (group, on) => {
    enabled.value = on;
    if (!on || installed.has(group)) return;
    group.traverse(({ material }) => {
      if (!material || material.onBeforeCompile === shade) return;
      material.onBeforeCompile = shade;
      material.needsUpdate = true;
    });
    installed.add(group);
  };
}
