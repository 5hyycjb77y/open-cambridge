// The drone drawn in Walk, and a small height map of the buildings around it. The drone is an
// original folding camera quadcopter, with no maker's name or badge. It is drawn about twice life
// size, so it can be seen against a street.
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const paint = (g, color) => {
  const plain = g.index ? g.toNonIndexed() : g, c = new T.Color(color), n = plain.attributes.position.count;
  plain.setAttribute("color", new T.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => c.toArray()[i % 3]), 3));
  plain.deleteAttribute("uv");
  return plain;
};
const HUBS = [[0.86, 0.13, -0.72], [-0.86, 0.13, -0.72], [0.8, 0.2, 0.78], [-0.8, 0.2, 0.78]];

// It faces -z, which is north at yaw 0.
export function droneModel() {
  const body = 0x9a9fa3, dark = 0x35393d, black = 0x15181b, parts = [];
  const add = (g, color, x = 0, y = 0, z = 0, turn) => {
    if (turn) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(turn));
    parts.push(paint(g.translate(x, y, z), color));
  };
  add(new RoundedBoxGeometry(0.52, 0.3, 1.18, 4, 0.12), body);
  add(new RoundedBoxGeometry(0.4, 0.12, 0.72, 3, 0.05), 0xb3b7ba, 0, 0.15, 0.12);
  add(new RoundedBoxGeometry(0.44, 0.2, 0.2, 3, 0.07), dark, 0, 0.01, -0.54);
  for (const x of [-0.14, 0.14]) add(new T.SphereGeometry(0.045, 12, 8), black, x, 0.04, -0.635); // sensors
  // The camera hangs from its gimbal, under the nose.
  add(new RoundedBoxGeometry(0.1, 0.12, 0.1, 2, 0.03), dark, 0, -0.17, -0.5);
  add(new RoundedBoxGeometry(0.24, 0.2, 0.2, 3, 0.06), 0x565b60, 0, -0.27, -0.56);
  add(new T.CylinderGeometry(0.075, 0.075, 0.08, 18), black, 0, -0.27, -0.68, new T.Euler(Math.PI / 2, 0, 0));
  for (const [x, y, z] of HUBS) {
    const from = new T.Vector3(Math.sign(x) * 0.22, 0.02, Math.sign(z) * 0.36), to = new T.Vector3(x, y - 0.1, z), along = to.clone().sub(from);
    const arm = new RoundedBoxGeometry(0.115, 0.085, along.length() + 0.08, 2, 0.035);
    arm.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), along.normalize()));
    add(arm, body, ...from.add(to).multiplyScalar(0.5).toArray());
    add(new T.CylinderGeometry(0.095, 0.105, 0.2, 18), dark, x, y - 0.06, z);
    add(new T.CylinderGeometry(0.03, 0.045, 0.07, 12), black, x, y + 0.075, z);
    // Short feet under the front arms. The rear motors reach down to the same level.
    add(new T.CylinderGeometry(0.05, 0.03, 0.3, 8), dark, x, y - 0.26, z);
  }
  const group = new T.Group(), craft = new T.Group();
  group.name = "Drone";
  craft.rotation.order = "YXZ";
  const shell = new T.Mesh(mergeGeometries(parts), new T.MeshPhongMaterial({ vertexColors: true, shininess: 38, specular: 0x4a4d50 }));
  craft.add(shell);

  const blade = [];
  for (const side of [0, Math.PI]) {
    const g = new RoundedBoxGeometry(0.62, 0.012, 0.085, 1, 0.005);
    g.applyMatrix4(new T.Matrix4().makeRotationX(0.2)).translate(0.32, 0, 0).applyMatrix4(new T.Matrix4().makeRotationY(side));
    blade.push(paint(g, 0x202428));
  }
  const blades = mergeGeometries(blade), bladeMat = new T.MeshPhongMaterial({ vertexColors: true });
  const blur = new T.CircleGeometry(0.63, 40).rotateX(-Math.PI / 2);
  const blurMat = new T.MeshBasicMaterial({ color: 0x272c31, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
  const lamp = new T.SphereGeometry(0.036, 10, 8), props = [];
  const lights = [0xff4a38, 0x4dff8b].map((color) => new T.MeshBasicMaterial({ color, toneMapped: false }));
  HUBS.forEach(([x, y, z], i) => {
    const prop = new T.Mesh(blades, bladeMat), disc = new T.Mesh(blur, blurMat), light = new T.Mesh(lamp, lights[z < 0 ? 0 : 1]);
    prop.position.set(x, y + 0.115, z);
    disc.position.copy(prop.position);
    light.position.set(x * 1.04, y - 0.15, z * 1.12);
    prop.userData.way = i === 0 || i === 3 ? 1 : -1; // Neighbors turn opposite ways
    props.push(prop);
    craft.add(prop, disc, light);
  });

  // The street's shadows are drawn once per block. A soft spot below shows the height instead.
  const pixels = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < 64 * 64; i++) {
    const r = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32;
    pixels[i * 4 + 3] = 255 * Math.max(0, 1 - r) ** 1.4;
  }
  const soft = new T.DataTexture(pixels, 64, 64);
  soft.magFilter = T.LinearFilter;
  soft.needsUpdate = true;
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  shade.renderOrder = 3;
  group.add(craft, shade);

  return {
    group,
    at: craft.position,
    // The first-person lens hides the hull in the main pass. The water
    // mirror still sees the moving craft, never its flat contact shadow.
    reflect(draw) {
      const show = craft.visible, shadow = shade.visible;
      try {
        craft.visible = true;
        shade.visible = false;
        draw();
      } finally {
        craft.visible = show;
        shade.visible = shadow;
      }
    },
    pose(d, { floor, normal, seat, night, overWater = false }) {
      craft.visible = !seat;
      craft.position.set(d.x, d.z, -d.y);
      craft.rotation.set(-d.pitch, -d.yaw, -d.roll);
      for (const prop of props) prop.rotation.y = d.spin * prop.userData.way;
      blurMat.opacity = d.landed ? 0.05 : 0.16;
      const height = d.z - floor, wide = 2.6 + height * 0.05;
      shade.visible = !overWater && height < 130;
      shade.position.set(d.x, floor + 0.12, -d.y);
      shade.scale.set(wide, 1, wide);
      shade.quaternion.setFromUnitVectors(shade.up, normal);
      shade.material.opacity = 0.62 * (1 - height / 130) * (1 - 0.6 * night);
    },
    dispose() {
      group.removeFromParent();
      group.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      soft.dispose();
    },
  };
}

// Heights fill two bytes, from 100 ft below the scene's zero to 900 ft above it.
const LOW = -100, TALL = 1000;
export const heightAt = (pixels, i) => (pixels[i + 3] ? LOW + (TALL * (pixels[i] * 256 + pixels[i + 1])) / 65535 : -Infinity);

// Draw the buildings straight down into a small picture whose color is their height. This follows
// the roofs on screen, including gables and towers that a footprint and a single height would miss.
export function roofMap(renderer, { size = 256, span = 640 } = {}) {
  const target = new T.WebGLRenderTarget(size, size, { magFilter: T.NearestFilter, minFilter: T.NearestFilter });
  const eye = new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 1, TALL + 20), scene = new T.Scene();
  eye.up.set(0, 0, -1);
  scene.overrideMaterial = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying float high;
      void main() {
        vec4 p = vec4(position, 1.);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        p = modelMatrix * p;
        high = p.y;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `varying float high;
      void main() {
        float v = floor(clamp((high - (${LOW}.)) / ${TALL}., 0., 1.) * 65535. + .5);
        gl_FragColor = vec4(floor(v / 256.) / 255., mod(v, 256.) / 255., 0., 1.);
      }`,
  });
  let map = null, busy = false, gone = false;
  return {
    update(buildings, x, y) {
      if (busy || gone || !buildings || (map?.buildings === buildings && Math.hypot(x - map.x, y - map.y) < 110)) return;
      busy = true;
      const next = { buildings, x, y, pixels: new Uint8Array(size * size * 4) };
      eye.position.set(x, LOW + TALL + 10, -y);
      eye.lookAt(x, 0, -y);
      // Borrow the block without moving it out of the city.
      scene.children = [buildings];
      const before = renderer.getRenderTarget(), color = renderer.getClearColor(new T.Color()), alpha = renderer.getClearAlpha();
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(scene, eye);
      renderer.setRenderTarget(before);
      renderer.setClearColor(color, alpha);
      scene.children = [];
      renderer.readRenderTargetPixelsAsync(target, 0, 0, size, size, next.pixels)
        .then(() => { if (!gone) map = next; }, console.error)
        .finally(() => (busy = false));
    },
    top(x, y) {
      if (!map) return -Infinity;
      const i = Math.floor(((x - map.x) / span + 0.5) * size), j = Math.floor(((y - map.y) / span + 0.5) * size);
      return i < 0 || j < 0 || i >= size || j >= size ? -Infinity : heightAt(map.pixels, 4 * (j * size + i));
    },
    get ready() { return !!map; },
    dispose() {
      gone = true;
      target.dispose();
      scene.overrideMaterial.dispose();
    },
  };
}
