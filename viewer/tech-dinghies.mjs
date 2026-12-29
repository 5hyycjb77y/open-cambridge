// MIT's Tech Dinghies under sail: hull, sail and two people, each drawn in one
// batch. The motion comes from river/sailing.mjs. Hull and sail follow the
// published size: 12 ft long, 4 ft 8 in wide, one sail of about 72 square feet.
import { portrait } from "./portrait.mjs";
import * as T from "three";
import { createSailing, describeSailor } from "../river/sailing.mjs";
import { marks } from "./walk-crews.mjs";

const { sin, cos, PI, hypot, sign } = Math;
const LEVEL = -4.5, REACH = { desk: 2000, mobile: 1100 };

function mesher() {
  const p = [], c = [], ix = [], tint = new T.Color();
  const point = (v) => (p.push(...v), c.push(tint.r, tint.g, tint.b), p.length / 3 - 1);
  const api = {
    head(x, y, z, skin) {
      const start = p.length / 3;
      portrait(z, (a, h, d, light) => {
        tint.setHex(skin).multiplyScalar(light);
        point([x - d * .9, y + h, z + a * .9]);
      }, (a, b, d) => ix.push(start + a, start + b, start + d), false, false);
    },
    quad(hex, ...points) {
      tint.setHex(hex);
      const k = points.map(point);
      for (let i = 2; i < k.length; i++) ix.push(k[0], k[i - 1], k[i]);
      return api;
    },
    tube(hex, line, sides = 6) {
      tint.setHex(hex);
      const start = p.length / 3;
      line.forEach(([x, y, z, r, flat = 1], i) => {
        const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
        const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        const u = new T.Vector3(...(Math.abs(d.y) > 0.8 ? [1, 0, 0] : [0, 1, 0])).cross(d).normalize(), v = d.clone().cross(u);
        for (let k = 0; k < sides; k++) {
          const t = (k / sides) * 2 * PI, e = r * Math.cos(t), f = r * flat * sin(t);
          point([x + u.x * e + v.x * f, y + u.y * e + v.y * f, z + u.z * e + v.z * f]);
        }
        if (i) for (let k = 0; k < sides; k++) {
          const q = start + (i - 1) * sides + k, w = start + (i - 1) * sides + ((k + 1) % sides);
          ix.push(q, w, q + sides, w, w + sides, q + sides);
        }
      });
      return api;
    },
    build() {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      return g;
    },
  };
  return api;
}

// Bow toward -z. Sections from bow to transom: [z, half width, sheer, keel].
const SECTIONS = [[-6, 0.06, 1.75, 0.55], [-5.2, 0.72, 1.62, 0.05], [-3.8, 1.42, 1.46, -0.28], [-1.8, 2.08, 1.32, -0.42], [0.6, 2.33, 1.25, -0.42], [3, 2.2, 1.24, -0.3], [6, 1.62, 1.32, 0.02]];
function hull() {
  const m = mesher(), rib = ([z, w, top, keel], s) => [[0, keel, z], [s * w * 0.62, keel + 0.14, z], [s * w * 0.94, keel + (top - keel) * 0.55, z], [s * w, top, z]];
  for (let i = 1; i < SECTIONS.length; i++) for (const s of [-1, 1]) {
    const a = rib(SECTIONS[i - 1], s), b = rib(SECTIONS[i], s), order = (q) => (s > 0 ? q : [...q].reverse());
    for (let k = 1; k < 4; k++) m.quad(k === 3 ? 0xf1f0ea : 0xe4e4de, ...order([a[k - 1], a[k], b[k], b[k - 1]]));
    // Rubbing strip, side deck and the inside of the boat.
    const [A, B] = [a[3], b[3]], inner = (q, w, y) => [q[0] * w, q[1] + y, q[2]];
    m.quad(0x8a1c33, ...order([inner(A, 1, -0.16), inner(A, 1.02, 0), inner(B, 1.02, 0), inner(B, 1, -0.16)]));
    m.quad(0xdadbd5, ...order([A, inner(A, 0.8, 0.03), inner(B, 0.8, 0.03), B]));
    m.quad(0xb9bbb6, ...order([inner(A, 0.8, 0.03), [A[0] * 0.55, 0.12, A[2]], [B[0] * 0.55, 0.12, B[2]], inner(B, 0.8, 0.03)]));
    m.quad(0xa9aba6, ...order([[A[0] * 0.55, 0.12, A[2]], [0, 0.12, A[2]], [0, 0.12, B[2]], [B[0] * 0.55, 0.12, B[2]]]));
  }
  const [z, w, top, keel] = SECTIONS.at(-1);
  m.quad(0xe4e4de, [w, top, z], [w * 0.62, keel + 0.14, z], [-w * 0.62, keel + 0.14, z], [-w, top, z]);
  // Foredeck, center box, rudder and tiller, then the mast and stays.
  m.quad(0xdadbd5, [0, 1.86, -5.95], [-1.4, 1.5, -3.75], [1.4, 1.5, -3.75]);
  m.quad(0xc9cac4, [0.06, 1.15, -2.2], [0.06, 1.15, 0.4], [0.06, 0.1, 0.4], [0.06, 0.1, -2.2]);
  m.quad(0x7a5a3a, [0, 1.5, 6.1], [0, 1.5, 6.6], [0, -1.4, 6.8], [0, -1.4, 6.15]);
  m.tube(0x7a5a3a, [[0, 1.5, 6.2, 0.05], [0.3, 1.62, 3.1, 0.05]], 5);
  m.tube(0xc9ced1, [[0, 0.2, -3.6, 0.11], [0, 17.6, -3.35, 0.07]], 7);
  for (const s of [-1, 1]) m.tube(0x9aa0a3, [[s * 1.75, 1.35, -2.9, 0.018], [0, 13.2, -3.42, 0.018]], 3);
  m.tube(0x9aa0a3, [[0, 1.8, -5.9, 0.018], [0, 13.2, -3.42, 0.018]], 3);
  return m.build();
}
// The sail from the mast at the origin, running aft along z and filling toward
// +x. The builder flips it for the other side.
function sail() {
  const m = mesher(), foot = 8.3, low = 3, high = 17.3, rows = 12, across = 6;
  const at = (i, j) => {
    const v = j / rows, u = i / across, chord = foot * (1 - v) ** 0.86 + 0.06, belly = 0.13 * chord * sin(PI * u ** 0.8) * (0.5 + 0.8 * v * (1 - v) * 2);
    // The top of the sail opens to leeward.
    const twist = 0.2 * v;
    return [belly + chord * u * twist, low + (high - low) * v, 0.08 + chord * u * (1 - twist * twist / 2)];
  };
  for (let j = 0; j < rows; j++) for (let i = 0; i < across; i++)
    m.quad(j === 5 && i > 1 && i < 4 ? 0x8a1c33 : j % 3 ? 0xf6f5ee : 0xeceade, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
  m.tube(0xc9ced1, [[0, low - 0.05, 0, 0.09], [0, low - 0.15, foot + 0.25, 0.075]], 6);
  // Mainsheet, from the boom to the middle of the boat.
  m.tube(0xe8e6da, [[0, low - 0.15, foot * 0.62, 0.025], [0, 1.0, foot * 0.5, 0.025]], 3);
  return m.build();
}
// The helm and the crew sit up on the windward side, drawn here at +x.
function people() {
  const m = mesher();
  for (const [z, shirt, vest, hair, lean] of [[2.6, 0x2c3e57, 0xc23b2c, 0x2b211c, 0.25], [-0.5, 0x59646c, 0xd8b23a, 0x5a3a26, 0.35]]) {
    const x = 1.75;
    m.tube(vest, [[x, 1.38, z, 0.36, 0.8], [x + lean * 0.4, 2.1, z, 0.44, 0.75], [x + lean * 0.7, 2.78, z, 0.4, 0.7], [x + lean * 0.8, 3, z, 0.17]], 8);
    m.tube(0xd9a27c, [[x + lean * .8, 2.95, z, .14], [x + lean * .8, 3.24, z, .15]], 7);
    m.head(x + lean * .8, 3.38, z, 0xd9a27c);
    m.tube(hair, [[x + lean * 0.8 + 0.05, 3.4, z, 0.29], [x + lean * 0.8 + 0.03, 3.65, z, 0.27], [x + lean * 0.8, 3.82, z, 0.1]], 8);
    for (const s of [-1, 1]) {
      m.tube(0x2a3138, [[x - 0.05, 1.5, z + s * 0.2, 0.2], [x - 1.1, 1.6, z + s * 0.24, 0.17], [x - 1.45, 0.4, z + s * 0.26, 0.11]], 6);
      m.tube(shirt, [[x + lean * 0.65, 2.68, z + s * 0.42, 0.13], [x - 0.35, 2.15, z + s * 0.5, 0.1], [x - 0.95, 2.0, z + s * 0.2, 0.07]], 6);
    }
  }
  return m.build();
}

export function techDinghies(scene, moored, mobile = false) {
  const group = new T.Group(), sailing = createSailing(moored), reach = mobile ? REACH.mobile : REACH.desk, count = 8;
  group.name = "Tech Dinghies";
  const solid = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  // Sun shows through sailcloth, so its shaded side is not dark.
  const cloth = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.16 });
  const [hulls, sails, crews] = [[hull(), solid, "Dinghies"], [sail(), cloth, "Dinghy sails"], [people(), solid, "Sailors"]].map(([g, m, name]) => {
    const mesh = new T.InstancedMesh(g, m, count);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    return mesh;
  });
  // Two wakes to a boat: the long V, and the white water close under the transom.
  const wakes = marks(count * 2);
  wakes.name = "Dinghy wakes";
  group.add(wakes);
  scene.add(group);
  const boat = new T.Matrix4(), part = new T.Matrix4(), out = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion(), at = new T.Vector3(), size = new T.Vector3();
  const life = { group, shown: [], nearest: Infinity, conditions: null };
  life.update = (cam, seconds, conditions, dim = 0) => {
    const x = cam.position.x, y = -cam.position.z;
    life.shown = [];
    life.nearest = hypot(x - 6900, y + 7250) - 1700;
    group.visible = life.nearest < reach;
    if (!group.visible) return;
    life.conditions = conditions;
    cloth.emissiveIntensity = 0.16 * (1 - dim);
    life.nearest = Infinity;
    wakes.count = 0;
    for (const b of sailing.update(seconds, conditions)) {
      const far = hypot(b.x - x, b.y - y), n = life.shown.length;
      if (far > reach) continue;
      life.nearest = Math.min(life.nearest, far);
      const chop = Math.min(1, conditions.wind / 8);
      boat.compose(at.set(b.x, LEVEL + 0.13 * chop * sin(seconds * 2.1 + b.i), -b.y), q.setFromEuler(e.set(0.055 * chop * sin(seconds * 1.9 + b.i * 2), -b.heading, b.heel, "YXZ")), size.set(1, 1, 1));
      hulls.setMatrixAt(n, boat);
      const lee = sign(b.boom) || 1;
      part.compose(at.set(0, 0, -3.45), q.setFromEuler(e.set(0, b.boom, 0)), size.set(lee * (b.slack ? 0.25 : 1), 1, 1));
      sails.setMatrixAt(n, out.multiplyMatrices(boat, part));
      part.makeScale(b.rel >= 0 ? 1 : -1, 1, 1);
      crews.setMatrixAt(n, out.multiplyMatrices(boat, part));
      life.shown.push(b);
      const pace = Math.min(1, b.speed / 7), ux = sin(b.heading), uy = cos(b.heading);
      for (const [w, l, power] of [[16, 46, 1.1], [6.5, 15, 1.3]]) {
        const strength = power * pace * pace * (1 - 0.75 * dim) * Math.min(1, (reach - far) / 300);
        if (strength < 0.03) continue;
        // It starts at the bow and trails astern.
        part.compose(at.set(b.x - ux * (l / 2 - 5), LEVEL + 0.04, -(b.y - uy * (l / 2 - 5))), q.setFromEuler(e.set(0, -b.heading, 0)), size.set(w, 1, l));
        wakes.setMatrixAt(wakes.count, part);
        wakes.geometry.attributes.mark.setXYZ(wakes.count++, 0, strength, b.i);
      }
    }
    wakes.instanceMatrix.needsUpdate = true;
    wakes.geometry.attributes.mark.needsUpdate = true;
    for (const m of [hulls, sails, crews]) {
      m.count = life.shown.length;
      m.instanceMatrix.needsUpdate = true;
    }
  };
  const ray = new T.Ray(), box = new T.Box3(new T.Vector3(-3.4, 0, -6.2), new T.Vector3(3.4, 17, 6.5)), spot = new T.Vector3();
  life.pick = (raycaster, solids) => {
    if (!group.visible) return null;
    let best = null, nearest = Infinity;
    for (const b of life.shown) {
      part.compose(at.set(b.x, LEVEL, -b.y), q.setFromEuler(e.set(0, -b.heading, 0)), size.set(1, 1, 1));
      ray.copy(raycaster.ray).applyMatrix4(out.copy(part).invert());
      if (!ray.intersectBox(box, spot)) continue;
      const far = spot.applyMatrix4(part).distanceTo(raycaster.ray.origin);
      if (far < nearest) { best = b; nearest = far; }
    }
    if (!best || (solids && raycaster.intersectObject(solids, true)[0]?.distance < nearest - 1)) return null;
    return best;
  };
  life.card = (b) => {
    const { title, rows } = describeSailor(b, life.conditions);
    return { title, lines: [...rows.map(([a, c]) => a + ": " + c), "Simulated boat"] };
  };
  return life;
}
