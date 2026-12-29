// Walk's illustrated air traffic. No network calls, live positions or IDs.
import * as T from "three";
import { fleet, passes, pose, timetable } from "./flight-paths.mjs";
import { airframe } from "./aircraft.mjs";

const clamp = t => Math.max(0, Math.min(t, 1));
const vector = new T.Vector3(), frustum = new T.Frustum(), projection = new T.Matrix4();
const observer = new T.Sphere();
const types = Object.keys(fleet);

// A fixed lighting preset represents an hour. Start just before a typical
// movement in that hour. Live and clock views use actual local seconds.
export function presetStart(hour) {
  const t = hour * 3600;
  const movement = timetable.find(f => f.at >= t + 15 && f.at < t + 1800);
  return movement ? movement.at - 15 : t;
}

// This is a separate cinematic camera. The player's craft stays where it
// was, so returning to the controls never changes blocks or lands on a roof.
export function flyby(index) {
  const type = types[index % types.length];
  return { event: timetable.find(f => f.type === type), age: -7 };
}

export function frameFlight(cam, { event, age }) {
  const { at: [x, north, h], yaw } = pose(event, age);
  const length = fleet[event.type].length;
  const angle = yaw + 1.68 + .92 * Math.sin(age * .16);
  const radius = length * Math.max(1.26, 1.18 / cam.aspect);
  cam.position.set(x + Math.sin(angle)*radius, h + radius*(.29 + .14*Math.sin(age*.23)), -north - Math.cos(angle)*radius);
  cam.lookAt(x, h, -north);
}

// The city's sun and two-color hemisphere light model the direct light
// and broad ground bounce. Add a view-dependent sky reflection to glazing
// and paint, then apply the optical distance above the street haze.
function finish() {
  const m = new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 74, specular: 0x58595e });
  const air = { value: 0 }, sky = { value: new T.Color() };
  m.userData.air = air;
  m.userData.sky = sky;
  m.onBeforeCompile = shader => {
    shader.uniforms.airHaze = air;
    shader.uniforms.airSky = sky;
    shader.fragmentShader = "uniform float airHaze;\nuniform vec3 airSky;\n" + shader.fragmentShader
      .replace("#include <opaque_fragment>", `
        vec3 view = normalize(vViewPosition);
        vec3 reflectedWorld = inverseTransformDirection(reflect(-view,normal),viewMatrix);
        float fresnel = pow(1.-clamp(dot(normal,view),0.,1.),4.);
        float gloss = .12 + .32 * (1.-smoothstep(.025,.10,diffuseColor.r));
        float horizon = smoothstep(-.11,.18,reflectedWorld.y);
        vec3 image = airSky * mix(vec3(.13,.16,.13),vec3(.68,.89,1.),horizon);
        outgoingLight = mix(outgoingLight,image,gloss*(.25+.75*fresnel));
        outgoingLight = mix(outgoingLight,airSky,airHaze);
        #include <opaque_fragment>
      `).replace("#include <fog_fragment>", "");
  };
  return m;
}

function lamps(lights) {
  const g = new T.BufferGeometry();
  const colors = lights.flatMap(p => new T.Color(p[3]).toArray());
  g.setAttribute("position", new T.Float32BufferAttribute(lights.flatMap(p => p.slice(0,3)),3));
  g.setAttribute("lightColor", new T.Float32BufferAttribute(colors,3));
  g.setAttribute("pulse", new T.Float32BufferAttribute(lights.map(p => p[4]),1));
  return g;
}

function beacon() {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { seconds: { value: 0 }, gain: { value: 1 } },
    vertexShader: `
      attribute float pulse;
      attribute vec3 lightColor;
      uniform float seconds, gain;
      varying vec3 lamp;
      void main() {
        float flash = pulse < .5 ? .66 : 1. - step(.12,fract(seconds + pulse * .36));
        lamp = gain * flash * lightColor;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        gl_PointSize = 6.;
      }`,
    fragmentShader: `
      varying vec3 lamp;
      void main(){
        float fall = 1. - smoothstep(.0, .5, length(gl_PointCoord-.5));
        gl_FragColor = vec4(lamp,fall*fall);
        #include <colorspace_fragment>
      }`,
  });
}

export function airTraffic(scene, mobile) {
  const root = new T.Group(), shapes = new Map(), pool = [];
  root.name = "Simulated flights";
  scene.add(root);
  function create() {
    const surface = finish(), group = new T.Group(), lamp = beacon();
    const body = new T.Mesh(undefined, surface), points = new T.Points(undefined, lamp);
    group.add(body, points);
    root.add(group);
    const rotors = [];
    return { group, show(event, age, detail, scale, distance, color, night, veil) {
      const key = event.type + detail;
      if (!shapes.has(key)) {
        const shape = airframe(event.type, detail);
        shape.points = lamps(shape.lights);
        shapes.set(key, shape);
      }
      const shape = shapes.get(key);
      body.geometry = shape.body;
      points.geometry = shape.points;
      const { yaw, pitch, roll } = pose(event, age);
      group.rotation.set(roll, Math.PI/2 - yaw, pitch, "YZX");
      group.scale.setScalar(scale);
      group.visible = true;
      const haze = clamp((distance / 20500) ** 1.55 * (1 + veil));
      surface.userData.air.value = haze;
      surface.userData.sky.value.copy(color);
      lamp.uniforms.seconds.value = age;
      lamp.uniforms.gain.value = (1 - haze) * (.57 + night * 2.4);
      for (let i = 0; i < Math.max(rotors.length, shape.rotors.length); i++) {
        const rotor = shape.rotors[i];
        if (!rotor) { rotors[i].visible = false; continue; }
        if (!rotors[i]) group.add(rotors[i] = new T.Mesh(rotor.geometry, surface));
        const mesh = rotors[i];
        mesh.geometry = rotor.geometry;
        mesh.visible = true;
        mesh.position.set(...rotor.at);
        mesh.rotation.set(0,0,0);
        mesh.rotation[rotor.axis] = age * (rotor.axis === "y" ? 32 : 105);
      }
    } };
  }

  // Compress just the distant aircraft into the existing depth range, at
  // exactly the same angular size. Don't widen the street frustum for them.
  function visible(cam, event, age) {
    const [x,y,h] = pose(event, age).at;
    vector.set(x,h,-y).sub(cam.position);
    const distance = vector.length();
    if (distance > 20500) return null;
    const scale = Math.min(1, cam.far * .94 / Math.max(1, distance));
    observer.center.copy(cam.position).addScaledVector(vector, scale);
    observer.radius = fleet[event.type].length * scale;
    return frustum.intersectsSphere(observer) ? { distance, scale } : null;
  }
  function view(cam) {
    cam.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  }
  return {
    group: root,
    active: false,
    inFrame(cam, seconds) {
      view(cam);
      let found = false;
      passes(seconds, (e, age) => { if (!found) found = !!visible(cam, e, age); });
      return found;
    },
    update(cam, seconds, color, night, veil, preview) {
      view(cam);
      let used = 0;
      function show(event, age) {
        if (used >= (mobile ? 3 : 6)) return;
        const measure = visible(cam, event, age);
        if (!measure) return;
        const { distance, scale } = measure;
        const detail = distance < (mobile ? 1350 : 2600);
        const model = pool[used] ??= create();
        used++;
        model.group.position.copy(observer.center);
        model.show(event, age, detail, scale, distance, color, night, veil);
      }
      if (preview) show(preview.event, preview.age);
      else passes(seconds, show);
      for (let n = used; n < pool.length; n++) pool[n].group.visible = false;
      this.active = used > 0;
    },
    dispose() {
      root.removeFromParent();
      for (const shape of shapes.values()) {
        shape.body.dispose();
        shape.points.dispose();
        for (const r of shape.rotors) r.geometry.dispose();
      }
      for (const item of pool) {
        item.group.children[0].material.dispose();
        item.group.children[1].material.dispose();
      }
    },
  };
}
