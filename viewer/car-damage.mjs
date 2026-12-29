// The mesh faces -Z, with the driver's right at +X. Compute the two possible
// folds once per body in local feet. The shader combines them per car, so
// rolling wheels and untouched cars can stay in the same instanced draw.
import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, MathUtils } from "three";

const { smoothstep, clamp } = MathUtils;
const { abs, sign, sin } = Math;
const finished = new WeakSet();

function folds(geometry) {
  const { position, hub, part } = geometry.attributes;
  const ends = new BufferAttribute(new Float32Array(position.count * 3), 3);
  const doors = new BufferAttribute(new Float32Array(position.count * 3), 3);
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  for (let i = 0; i < position.count; i++) {
    if (hub.getX(i)) continue;
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const along = abs(z) / (z < 0 ? -min.z : max.z), across = abs(x) / max.x;
    const glass = part.getX(i) === 2;
    // Compress the bumper, raise a diagonal ridge behind it and curl the lip
    // down. Keep the footwell and roof cage relatively rigid.
    const panel = smoothstep(y, .45, 2.5) * (1 - smoothstep(y, 3.8, 5.8));
    const end = smoothstep(along, .4, 1) * (1 - smoothstep(y, 3.5, 7.5));
    const ridge = Math.max(0, 1 - abs(along - .755 + .022 * x) * 5.6);
    const ripple = sin(3.7 * x + 5 * y + 2.4 * z);
    const crush = end * (1.65 - .32 * across + .09 * ripple);
    const lift = panel * (ridge * .87 + end * (.12 * ripple - .31));
    ends.setXYZ(i, -sign(z) * crush, lift, glass ? smoothstep(along, .07, .36) : end);

    // A door caves in most at belt height, tapering out at the wheel arches.
    const side = smoothstep(across, .26, .85) * (1 - .8 * smoothstep(along, .41, .77));
    const dent = side * (.29 + panel * (.77 + .14 * ripple)) * (1 - smoothstep(y, 4, 7));
    doors.setXYZ(i, -sign(x) * dent, side * panel * (.12 * ripple - .21),
      side * (glass ? 1 : 1 - smoothstep(y, 3.8, 6)));
  }
  geometry.setAttribute("endFold", ends);
  geometry.setAttribute("doorFold", doors);
}

function finish(material) {
  // All the traffic batches share paintwork(). Preserve its tint, wheel
  // rotation, brake lights and reflections. Apply the damage finish last.
  const paint = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + "/damage";
  material.onBeforeCompile = function (shader, renderer) {
    paint.call(this, shader, renderer);
    shader.vertexShader = `
      attribute vec4 damage;
      attribute vec3 endFold, doorFold;
      varying vec3 vDent;
    ` + shader.vertexShader.replace("#include <project_vertex>", `
      vDent = vec3(0.);
      if (any(greaterThan(damage, vec4(0.)))) {
        float endHit = position.z < 0. ? damage.x : damage.y;
        float sideHit = position.x < 0. ? damage.z : damage.w;
        // An oblique hit concentrates the two folds at the struck corner.
        endHit *= clamp(1. + .29 * position.x * (damage.w - damage.z), .15, 1.);
        sideHit *= clamp(1. + .12 * position.z * (damage.y - damage.x), .15, 1.);
        transformed.zy += endFold.xy * endHit;
        transformed.xy += doorFold.xy * sideHit;
        float nose = endFold.z * endHit, door = doorFold.z * sideHit;
        vDent = vec3(door > nose ? position.z : position.x, position.y, max(nose, door));
      }
      #include <project_vertex>`);
    shader.fragmentShader = "varying vec3 vDent;\n" + shader.fragmentShader
      .replace("#include <normal_fragment_begin>", `
        #include <normal_fragment_begin>
        vec3 folded = cross(dFdx(vViewPosition), dFdy(vViewPosition));
        if (vDent.z > .01)
          normal = normalize(mix(normal, normalize(folded), .85 * smoothstep(.01, .62, vDent.z)));
      `)
      .replace("#include <opaque_fragment>", `
        if (vDent.z > .01 && vPart < 4.5) {
          float severity = smoothstep(.01, .72, vDent.z);
          if (vPart > 2.5) {
            // A smashed lens loses its glow, even at night or under braking.
            outgoingLight *= 1. - .985 * smoothstep(.12, .46, vDent.z);
          } else if (vPart > 1.5) {
            // Radial fractures with short, irregular connecting arcs.
            vec2 q = vDent.xy - vec2(.62, 4.05);
            float r = length(q), a = atan(q.y, q.x) + .045 * sin(16. * r);
            float ray = abs(sin(7. * a + sin(4. * a))) * r;
            float arc = abs(sin(12. * r + .7 * sin(8. * a))) + .2 * r;
            float crack = 1. - smoothstep(.03, .115, min(ray, arc));
            outgoingLight = mix(outgoingLight, vec3(.58,.68,.73) * (1. - .8 * night),
              crack * smoothstep(.24, .7, vDent.z) * (1. - smoothstep(.5, 2.4, r)));
          } else {
            // Horizontal paint transfer and exposed metal, fixed to the body.
            float u = vDent.x, h = vDent.y - 2.18 + .09 * u + .04 * sin(u * 5.);
            float stripe = sin(34. * h + 1.3 * sin(11. * u + 5. * h)) + .46 * sin(81. * h);
            float scrape = smoothstep(.22, .93, stripe) * (1. - smoothstep(.16, 1.15, abs(h)));
            outgoingLight *= 1. - .66 * severity;
            outgoingLight = mix(outgoingLight, vec3(.48,.47,.43) * (1. - .82 * night),
              scrape * smoothstep(.01, .36, vDent.z));
          }
        }
        #include <opaque_fragment>`);
  };
}

export function initDamage(mesh) {
  const { material, geometry } = mesh;
  if (!finished.has(material)) {
    finish(material);
    finished.add(material);
  }
  folds(geometry);
  geometry.setAttribute("damage", new InstancedBufferAttribute(
    new Uint8Array(mesh.instanceMatrix.count * 4), 4, true).setUsage(DynamicDrawUsage));
}

const byte = value => Math.round(clamp(value ?? 0, 0, 1) * 255);

// Batch slots change owners as cars move in and out of view. Clear reused
// slots and skip the upload when the same car stays in place.
export function writeDamage(mesh, i, damage) {
  const attr = mesh.geometry.attributes.damage, data = attr.array, j = 4 * i;
  const front = byte(damage?.front), rear = byte(damage?.rear);
  const left = byte(damage?.left), right = byte(damage?.right);
  if (data[j] === front && data[j + 1] === rear && data[j + 2] === left && data[j + 3] === right) return;
  data[j] = front;
  data[j + 1] = rear;
  data[j + 2] = left;
  data[j + 3] = right;
  attr.needsUpdate = true;
}
