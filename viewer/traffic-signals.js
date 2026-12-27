import * as T from "three";
import { eastWest } from "./junctions.mjs";

const up = new T.Vector3(0, 1, 0);
const iron = 0x35403f, black = 0x111618, trim = 0xffbd23, band = 0x75827f;
const aspects = ["red", "yellow", "green"];
const lit = [0xff2416, 0xffbf08, 0x09ff83].map((c) => new T.Color(c));
const unlit = [0x481a19, 0x443618, 0x0d342c].map((c) => new T.Color(c));

function streetBlade(name) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const c = canvas.getContext("2d");
  c.fillStyle = "#08634f";
  c.fillRect(0, 0, 512, 96);
  c.lineWidth = 3;
  c.strokeStyle = c.fillStyle = "#fffdf1";
  c.strokeRect(5, 5, 502, 86);
  c.font = "bold 68px Arial, sans-serif";
  c.textAlign = "center";
  c.fillText(name, 256, 71, 468);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshLambertMaterial({ map });
}

export function drawTrafficSignals(group, layout, mats, streets) {
  if (!layout.length) return () => {};
  const boxes = [], rods = [], visors = [], lenses = [];
  function add(list, position, q, x, y, z, color) {
    list.push([new T.Matrix4().compose(position, q, new T.Vector3(x, y, z)), color]);
  }
  function tube(a, b, width, color = iron) {
    const dir = b.clone().sub(a);
    const length = dir.length();
    const q = new T.Quaternion().setFromUnitVectors(up, dir.normalize());
    add(rods, a.clone().lerp(b, 0.5), q, width, length, width, color);
  }
  const world = ([x, y], h) => new T.Vector3(x, h, -y);
  const length = ({ base, head }) => Math.hypot(head[0] - base[0], head[1] - base[1]);
  const supports = new Map();
  for (const fixture of layout) {
    const key = fixture.base.join();
    if (!supports.has(key) || length(supports.get(key)) < length(fixture)) supports.set(key, fixture);
  }
  const signs = new Map();
  for (const { d, base, head, post } of supports.values()) {
    const pole = (a, b, w, color) => tube(world(base, a), world(base, b), w, color);
    pole(0, 0.78, 1.28, 0x96978c);
    pole(0.74, 1.97, 1);
    pole(1.94, post ? 11.4 : 21.35, post ? 0.48 : 0.65);
    for (const h of post ? [1.9, 8.1] : [1.9, 8.1, 17.5, 20.2, 21.35])
      pole(h, h + 0.19, 0.82, band);
    if (!post) {
      const tip = world(head, 20.15);
      tube(world(base, 19.62), tip, 0.44);
      tube(world(base, 17.5), world(base, 19.62).lerp(tip, 0.42), 0.24);
      const cross = eastWest(d) ? [streets.N, streets.S] : [streets.E, streets.W];
      const names = new Set(cross.filter(Boolean));
      const gap = Math.min(...layout.filter((f) => f.base.join() === base.join() && !f.post).map(length));
      if (names.size !== 1 || gap < 13 || typeof document === "undefined") continue;
      const name = [...names][0].replace(/ Street$/, " St").replace(/ Avenue$/, " Ave");
      if (!signs.has(name)) signs.set(name, streetBlade(name));
      const along = tip.clone().sub(world(base, 20.15)).normalize();
      const mid = world(base, 18.32).addScaledVector(along, Math.min(17, gap - 7));
      const angle = Math.atan2(-along.z, along.x);
      for (const side of [-1, 1]) {
        const hook = mid.clone().addScaledVector(along, 2.9 * side);
        tube(hook, hook.clone().addScaledVector(up, 1.7), 0.12, band);
        const sign = new T.Mesh(new T.PlaneGeometry(9.4, 1.76), signs.get(name));
        sign.rotation.y = angle + (side > 0 ? 0 : Math.PI);
        sign.position.copy(mid).addScaledVector(new T.Vector3(-along.z, 0, along.x), side * 0.11);
        sign.name = "Illustrative street name";
        sign.castShadow = sign.receiveShadow = true;
        group.add(sign);
      }
    }
  }
  for (const { d, head, base, facing: [u, v], post } of layout) {
    const rot = new T.Quaternion().setFromAxisAngle(up, Math.atan2(u, -v));
    const mast = supports.get(base.join());
    if (!post) {
      const a = world(base, 19.62), b = world(mast.head, 20.15);
      const station = new T.Line3(a, b).closestPointToPoint(world(head, 20.15), true, new T.Vector3());
      const hanger = world(head, 20.15);
      if (station.distanceTo(hanger) > 0.01) tube(station, hanger, 0.28);
      tube(world(head, 18.55), world(head, 20.55), 0.32);
    }
    const scale = post ? 0.82 : 1;
    const center = world(head, post ? (mast.post ? 11 : 12.2) : 19.5);
    const local = (x, y, z) => new T.Vector3(x, y, z).multiplyScalar(scale).applyQuaternion(rot).add(center);
    const box = (z, w, height, depth, color) =>
      add(boxes, local(0, 0, z), rot, w * scale, height * scale, depth * scale, color);
    tube(local(0, -1.52, 0.18), local(0, 1.52, 0.18), 0.23, band);
    for (const y of [-1.48, 1.48]) tube(local(0, y, 0.15), local(0, y, 0.56), 0.21);
    box(0.5, 2.48, 5.98, 0.18, black);
    box(0.61, 2.44, 5.94, 0.08, trim);
    box(0.68, 2.12, 5.62, 0.1, black);
    box(0.95, 1.82, 5.17, 0.62, iron);
    for (let i = 0; i < 3; i++) {
      const y = (1 - i) * 1.69;
      tube(local(0, y, 1.24), local(0, y, 1.4), scale * 1.61, black);
      add(visors, local(0, y, 1.54), rot, scale * 1.59, scale * 1.59, scale * 0.52, black);
      add(lenses, local(0, y, 1.42), rot, scale * 1.41, scale * 1.41, scale * 0.6, d);
    }
  }
  function batch(name, geometry, items, material = mats.solid.mat) {
    if (!items.length) return;
    if (material.vertexColors && !geometry.attributes.color)
      geometry.setAttribute("color", new T.BufferAttribute(new Float32Array(geometry.attributes.position.count * 3).fill(1), 3));
    const mesh = new T.InstancedMesh(geometry, material, items.length);
    mesh.name = "Traffic signal " + name;
    mesh.castShadow = mesh.receiveShadow = items !== lenses;
    items.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      if (items !== lenses) mesh.setColorAt(i, new T.Color(color));
    });
    group.add(mesh);
    return mesh;
  }
  batch("housings", new T.BoxGeometry(), boxes);
  batch("poles and arms", new T.CylinderGeometry(0.5, 0.5, 1, 12), rods);
  const hood = new T.CylinderGeometry(0.5, 0.5, 1, 18, 1, true, Math.PI / 2, Math.PI);
  batch("visors", hood.rotateX(Math.PI / 2), visors);
  const glass = new T.SphereGeometry(0.5, 24, 16);
  const normals = glass.attributes.normal;
  const colors = new T.BufferAttribute(new Float32Array(normals.count * 3), 3);
  for (let i = 0; i < normals.count; i++) {
    const shade = 0.48 + 0.62 * Math.max(0, normals.getZ(i)) + 0.08 * normals.getY(i);
    colors.setXYZ(i, shade, shade, shade);
  }
  glass.setAttribute("color", colors);
  const lights = batch("lenses", glass, lenses,
    new T.MeshBasicMaterial({ fog: false, toneMapped: false, vertexColors: true }));
  lights.layers.set(1);
  const glow = batch("bloom", new T.SphereGeometry(1, 20, 14), lenses, new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: { viewportHeight: { value: 1 } },
    vertexShader: `
      uniform float viewportHeight;
      varying vec3 color;
      varying vec3 normalView;
      varying vec3 view;
      void main() {
        mat4 frame = modelViewMatrix * instanceMatrix;
        vec3 center = frame[3].xyz;
        float front = dot(normalize(frame[2].xyz), normalize(-center));
        float feetPerPixel = -2.0 * center.z / (viewportHeight * projectionMatrix[1][1]);
        float radius = clamp(feetPerPixel * 6.5, 1.3, 5.5);
        color = instanceColor * smoothstep(0.01, 0.19, front) * clamp(feetPerPixel * 3.5, 0.35, 1.15);
        normalView = normalize(normalMatrix * normal);
        view = center + normalView * radius;
        gl_Position = projectionMatrix * vec4(view, 1.0);
      }`,
    fragmentShader: `
      varying vec3 color;
      varying vec3 normalView;
      varying vec3 view;
      void main() {
        float a = max(0.0, dot(normalize(normalView), normalize(-view)));
        gl_FragColor = vec4(color, pow(a, 9.0));
      }`,
  }));
  glow.layers.set(1);
  glow.onBeforeRender = (renderer) => {
    glow.material.uniforms.viewportHeight.value = renderer.domElement.clientHeight;
  };
  const off = new T.Color(0);
  let lastMain, lastSide;
  return (main, side, entries) => {
    if (main === lastMain && side === lastSide) return;
    lastMain = main;
    lastSide = side;
    lenses.forEach(([, d], i) => {
      const phase = eastWest(d) ? main : side;
      const active = entries.has(d) && phase === aspects[i % 3];
      lights.setColorAt(i, (active ? lit : unlit)[i % 3]);
      glow.setColorAt(i, active ? lit[i % 3] : off);
    });
    lights.instanceColor.needsUpdate = true;
    glow.instanceColor.needsUpdate = true;
  };
}
