// Type "kaiju" while walking and the visitor becomes a giant squid, out of the water.
// The monster is an original model. The idea is older than any film: the kraken of Norse sea
// stories and the squid that attacks the Nautilus in Jules Verne's Twenty Thousand Leagues
// Under the Seas (1870), all in the public domain.
// It is an illustration. Nothing here changes a building, a footprint or a saved character.
// Lengths are feet. Local axes are x right, y up and -z forward. Headings run clockwise from grid north.
import * as T from "three";
import { bendArm, clear, drape, foothold, hurdle, layTip, tipWay, widest } from "./kaiju-reach.mjs";

export const SPELL = "kaiju";
export const EYE = 78; // ft from the ground to the eyes
export const STROLL = 34, CHARGE = 68; // ft/s, about 23 and 46 miles an hour
const REACH = 275; // ft from the monster to the camera
const PAUSE = 1500; // ms between letters before the word starts over

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (x) => x * x * (3 - 2 * x);
const mix = (a, b, t) => a + (b - a) * t;
const ease = (from, to, rate, dt) => mix(to, from, Math.exp(-rate * dt));

// Listens to single keys. Returns true on the last letter of the word.
export function spelling(word = SPELL) {
  let typed = "", last = -Infinity;
  return (key, now) => {
    if (key.length !== 1) return false;
    if (now - last > PAUSE) typed = "";
    last = now;
    typed = (typed + key.toLowerCase()).slice(-word.length);
    if (typed !== word) return false;
    typed = "";
    return true;
  };
}

// Held keys ask for a direction (a unit vector, or null). Something this heavy swings
// around slowly, and walks the way it faces. In first person it goes where it is told.
export function lumber(m, { dir, running, pace = 1, size = 1, dt, turning = true }) {
  let { heading, drive, way } = m, want = 0;
  if (dir) {
    const aim = Math.atan2(dir[0], dir[1]), top = (running ? CHARGE : STROLL) * pace * mix(0.15, 1, size);
    want = Math.min(top, 88);
    if (turning) {
      const turn = wrap(aim - heading);
      heading += clamp(turn * (1 - Math.exp(-4 * dt)), -1.3 * dt, 1.3 * dt);
      want *= mix(0.25, 1, smooth(clamp((Math.cos(wrap(aim - heading)) + 0.2) / 0.9)));
      way = heading;
    } else heading = way = aim;
  }
  drive += clamp(want - drive, -75 * dt, 48 * dt);
  if (!dir && drive < 0.3) drive = 0;
  return { ...m, heading, way, drive, keyed: !!dir || drive > 0, steering: !!dir || drive > 0,
    step: [Math.sin(way) * drive * dt, Math.cos(way) * drive * dt] };
}

// Behind and above, looking a little down over the roofs.
export function kaijuCamera({ x, y, base, yaw, tilt, zoom = 1, size = 1 }) {
  const range = Math.max(13, REACH * zoom * size), dip = clamp(tilt - 0.3, -1.3, 0.6);
  const pivot = base + 6 + 80 * size, back = range * Math.cos(dip);
  return {
    x: x - Math.sin(yaw) * back, y: y - Math.cos(yaw) * back, z: pivot - range * Math.sin(dip),
    dip,
  };
}

// [height, radius] from the crown of the arms up through the head and mantle to the tip.
const MANTLE = [[52, 3], [55, 10], [62, 13.5], [71, 14.5], [80, 12.6], [87, 15.5], [99, 20], [114, 21], [131, 18], [149, 11.5], [164, 5], [174, 0.6]];
const RINGS = 96, AROUND = 30;
// Eight arms carry it. LINKS joints run from the body to the foothold, and TIP more lie past it.
const ARMS = Array.from({ length: 8 }, (_, i) => (i + 0.5) * Math.PI / 4);
const LINKS = 13, TIP = 5, JOINTS = LINKS + TIP, ARM_RINGS = 46, ARM_AROUND = 10, SUCKERS = 15;
const SPREAD = 54, ARM_LENGTH = 92, ROOT = 7, SHOULDER = 57;
const BELLY = 44; // ft from the ground up to where a roof would touch the body
const armWidth = (u) => mix(7.4, 0.5, u ** 1.3);
const strideOf = (speed) => 46 + 0.42 * speed;

const noise = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const t0 = new T.Vector3(), right = new T.Vector3(), up = new T.Vector3(), under = new T.Vector3();
// Write a tube through the centers, with its first strip on the side toward t x reference. The
// frame is carried along the tube, so a limb can bend any way without twisting. `rights` keeps it. A limb that
// `grips` rolls gradually until that strip faces the ground and the body.
function sweep(array, start, centers, radius, around, reference, rights, grips) {
  let o = start * 3;
  for (let i = 0; i < centers.length; i++) {
    t0.subVectors(centers[Math.min(i + 1, centers.length - 1)], centers[Math.max(i - 1, 0)]).normalize();
    if (i) {
      if (grips) right.addScaledVector(under.set(-centers[i].x, 0, -centers[i].z).normalize().setY(-1.2), 0.16);
      right.addScaledVector(t0, -right.dot(t0));
    }
    else right.crossVectors(t0, reference);
    right.normalize();
    rights?.[i].copy(right);
    up.crossVectors(right, t0);
    const r = radius(i), q = centers[i];
    for (let j = 0; j < around; j++) {
      const a = (j / around) * 2 * Math.PI, c = Math.cos(a) * r, s = Math.sin(a) * r;
      array[o++] = q.x + right.x * c + up.x * s;
      array[o++] = q.y + right.y * c + up.y * s;
      array[o++] = q.z + right.z * c + up.z * s;
    }
  }
}
function tubeFaces(index, start, rings, around) {
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < around; j++) {
    const k = (j + 1) % around, a = start + i * around + j, b = start + i * around + k, c = a + around, d = b + around;
    index.push(a, c, b, b, c, d);
  }
}

const SKIN = new T.Color(0x9c3b34), DARK = new T.Color(0x5b1d27), PALE = new T.Color(0xe3b59d);
const UP = new T.Vector3(0, 1, 0), AHEAD = new T.Vector3(0, 0, -1);
const LIMBS = ARMS.length + 2; // the arms, then the two long tentacles

function skinMesh() {
  const body = RINGS * AROUND, limb = ARM_RINGS * ARM_AROUND, count = body + limb * LIMBS;
  const geometry = new T.BufferGeometry(), index = [], color = new Float32Array(count * 3), tint = new T.Color();
  tubeFaces(index, 0, RINGS, AROUND);
  for (let l = 0; l < LIMBS; l++) tubeFaces(index, body + l * limb, ARM_RINGS, ARM_AROUND);
  // Speckled like living squid skin, darker toward the tip of the mantle.
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < AROUND; j++) {
    const spot = noise(i, j);
    tint.copy(SKIN).lerp(DARK, 0.15 + 0.35 * (i / RINGS) + (spot > 0.72 ? 0.4 : 0)).lerp(PALE, spot < 0.13 ? 0.4 : 0.05);
    tint.toArray(color, (i * AROUND + j) * 3);
  }
  for (let l = 0; l < LIMBS; l++) for (let i = 0; i < ARM_RINGS; i++) for (let j = 0; j < ARM_AROUND; j++) {
    const under = Math.cos((j / ARM_AROUND) * 2 * Math.PI), spot = noise(i + 60 * l, j);
    tint.copy(SKIN).lerp(DARK, 0.1 + (spot > 0.7 ? 0.45 : 0)).lerp(PALE, smooth(clamp(under * 1.6 - 0.4)) * 0.9);
    tint.toArray(color, (body + l * limb + i * ARM_AROUND + j) * 3);
  }
  geometry.setIndex(index);
  geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("color", new T.BufferAttribute(color, 3));
  const mesh = new T.Mesh(geometry, new T.MeshPhongMaterial({ vertexColors: true, shininess: 42, specular: 0x4a3a38 }));
  mesh.name = "Kaiju skin";
  mesh.frustumCulled = false;
  return mesh;
}

// Eyes and the siphon, which stay with the head.
function face() {
  const group = new T.Group(), ball = new T.SphereGeometry(1, 20, 14);
  const add = (material, at, size) => {
    const m = new T.Mesh(ball, material);
    m.position.set(...at);
    m.scale.set(...size);
    m.frustumCulled = false;
    group.add(m);
  };
  const lid = new T.MeshLambertMaterial({ color: 0x6e2630 }), gold = new T.MeshBasicMaterial({ color: 0xf0cf6a });
  const black = new T.MeshBasicMaterial({ color: 0x090909 }), glint = new T.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    add(lid, [s * 11.2, 71, -7.5], [5.6, 6.6, 6.6]);
    add(gold, [s * 13.4, 71, -9], [4.5, 5.2, 5.2]);
    add(black, [s * 16, 71, -10.8], [2.5, 1.7, 3.3]);
    add(glint, [s * 17.4, 73, -12.2], [0.8, 0.9, 0.9]);
  }
  add(lid, [0, 61, -14], [3.4, 3, 6]);
  add(black, [0, 60.6, -18.6], [2, 1.8, 2]);
  return group;
}

// The pair of fins near the tip of the mantle, as one sheet each. They ripple.
const FIN = [12, 5];
function finMesh(material, side) {
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1, ...FIN), material);
  mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.userData.side = side;
  return mesh;
}

// A soft shadow laid over the ground. The cached sun map cannot follow a moving figure.
const PATCH = [16, 16];
function shade() {
  const n = 32, data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
    data[(i * n + j) * 4 + 3] = 120 * smooth(clamp(1 - Math.hypot(i - 15.5, j - 15.5) / 15.5));
  const map = new T.DataTexture(data, n, n);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const geometry = new T.PlaneGeometry(190, 190, ...PATCH).rotateX(-Math.PI / 2);
  geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ map, color: 0x000000, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  mesh.name = "Kaiju shadow";
  mesh.frustumCulled = false;
  return mesh;
}

// Sideways from an arm, so that its underside is the first strip sweep() draws.
const sidewise = new T.Vector3(), LEFT = new T.Vector3(0, 0, -1), RIGHT = new T.Vector3(0, 0, 1);
const across0 = (c, n) => sidewise.set(n, 0, c);

const clubWidth = (u) => mix(3.6, 2.1, clamp(u * 2)) + 3.9 * Math.sin(Math.PI * clamp((u - 0.74) / 0.27)) ** 0.8 - (u > 0.97 ? 1.6 : 0);
const hunter = new T.CatmullRomCurve3(Array.from({ length: 6 }, () => new T.Vector3()), false, "centripetal");
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// The arch an arm takes with nothing in its way: up and out from the body, then down.
function seed(joints, base, foot, angle, k) {
  const a = [base[0] + Math.sin(angle) * 17 * k, base[1] + 27 * k, base[2] + Math.cos(angle) * 17 * k];
  const b = [mix(foot[0], base[0], 0.05), foot[1] + 50 * k, mix(foot[2], base[2], 0.05)];
  joints.forEach((q, i) => {
    const t = i / (joints.length - 1), u = 1 - t;
    for (let j = 0; j < 3; j++) q[j] = u ** 3 * base[j] + 3 * u * u * t * a[j] + 3 * u * t * t * b[j] + t ** 3 * foot[j];
  });
  return joints;
}

const PUFFS = 90, INK = new T.Color(0x14121c), DUST = new T.Color(0xb9ad97);

// The monster in the scene. `ground` gives the height of the street at a point, `top` the height of
// a roof there or -Infinity, and `onStep` hears about the arms as they land, from 0 to 1 for how hard.
export function createKaiju(scene, { ground, top = () => -Infinity, still = () => false, onStep = () => {} }) {
  const surface = (x, y) => Math.max(ground(x, y), top(x, y));
  const group = new T.Group(), figure = new T.Group();
  group.name = "Kaiju";
  const skin = skinMesh(), shadow = shade(), head = face();
  const finSkin = new T.MeshPhongMaterial({ color: 0x8d3331, side: T.DoubleSide, shininess: 42, specular: 0x4a3a38 });
  const fins = [-1, 1].map((side) => finMesh(finSkin, side));
  const suckers = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshLambertMaterial({ color: 0xf0d3bd }), LIMBS * SUCKERS);
  const cloud = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1),
    new T.MeshLambertMaterial({ transparent: true, opacity: 0.5, depthWrite: false }), PUFFS);
  suckers.name = "Kaiju suckers";
  suckers.frustumCulled = cloud.frustumCulled = false;
  for (let i = 0; i < PUFFS; i++) cloud.setColorAt(i, DUST);
  figure.add(skin, head, ...fins, suckers, shadow);
  group.add(figure, cloud);
  scene.add(group);

  const spine = MANTLE.map(() => new T.Vector3()), curve = new T.CatmullRomCurve3(spine, false, "centripetal");
  const centers = Array.from({ length: RINGS }, () => new T.Vector3());
  const bends = Array.from({ length: JOINTS }, () => new T.Vector3()), limb = new T.CatmullRomCurve3(bends, false, "centripetal");
  const joints = Array.from({ length: ARM_RINGS }, () => new T.Vector3()), rights = joints.map(() => new T.Vector3());
  const matrix = new T.Matrix4(), spin = new T.Quaternion(), at = new T.Vector3(), scale = new T.Vector3();
  const puffs = Array.from({ length: PUFFS }, () => ({ age: Infinity, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 1 }));
  const s = { x: 0, y: 0, base: null, heading: 0, bend: 0, cycle: 0, speed: 0, effort: 0, time: 0, glance: 0,
    ink: Infinity, shake: 0, size: still() ? 1 : 0.04, target: 1, lens: 0 };
  let nextPuff = 0;
  // Each arm in the world: where it is planted, the step it is taking and its joints.
  const points = (n) => Array.from({ length: n }, () => [0, 0, 0]);
  const arms = ARMS.map((angle) => ({ angle, foot: null, from: null, to: null, t: 1, time: 0.5, lift: 0, way: 0, wayFrom: 0, wayTo: 0, links: points(LINKS), tip: points(TIP), path: points(ARM_RINGS) }));
  // The two long tentacles, and how far each joint is tucked in to keep off a building.
  const hunters = [-1, 1].map((side) => ({ side, joints: points(JOINTS), tuck: Array(JOINTS).fill(0), path: points(ARM_RINGS) }));

  function puff(color, values) {
    Object.assign(puffs[nextPuff], { age: 0, vz: 0, ...values });
    cloud.setColorAt(nextPuff, color);
    cloud.instanceColor.needsUpdate = true;
    nextPuff = (nextPuff + 1) % PUFFS;
  }
  function splash(x, y, z, hard) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 2 * Math.PI + s.time, out = (8 + 6 * noise(i, s.time)) * hard;
      puff(DUST, { life: 0.9, x, y, z, vx: Math.sin(a) * out, vy: Math.cos(a) * out, vz: 4, size: (2.5 + 2 * noise(s.time, i)) * hard });
    }
  }
  const world = (side, ahead) => {
    const c = Math.cos(s.heading), n = Math.sin(s.heading), k = s.size;
    return [s.x + (side * c + ahead * n) * k, s.y + (ahead * c - side * n) * k];
  };

  function tick(dt, { x, y, heading, speed, yaw }) {
    const moved = Math.hypot(x - s.x, y - s.y), quiet = still();
    if (s.base === null || moved > 60) {
      Object.assign(s, { x, y, heading, base: null });
      for (const arm of arms) arm.foot = null;
    }
    Object.assign(s, { x, y });
    s.time += dt;
    // Grow or shrink in about a second and a half.
    s.size = quiet ? s.target : s.target ? Math.min(1, s.size + dt / 1.4) : Math.max(0, s.size - dt / 1.4);
    const turn = clamp(wrap(heading - s.heading), -1.5 * dt, 1.5 * dt), k = Math.max(s.size, 0.04);
    s.heading = wrap(s.heading + turn);
    s.bend = ease(s.bend, dt ? clamp(turn / dt, -1, 1) : 0, 2.2, dt);
    s.speed = ease(s.speed, speed, 6, dt);
    s.effort = ease(s.effort, clamp(speed / 9), 5, dt);
    s.glance = ease(s.glance, clamp(wrap(yaw - s.heading), -1.2, 1.2), 2.5, dt);
    s.shake = quiet ? 0 : s.shake * Math.exp(-5 * dt);
    s.cycle = (s.cycle + (s.speed * dt) / (strideOf(s.speed) * k)) % 1;
    const vx = Math.sin(heading) * speed, vy = Math.cos(heading) * speed;
    // Stand on the street, and climb whatever is too tall to step over before getting to it.
    let level = 0;
    for (const angle of ARMS) level += ground(...world(Math.sin(angle) * SPREAD, Math.cos(angle) * SPREAD)) / ARMS.length;
    for (const ahead of [0, 0.35, 0.7, 1.05]) level = Math.max(level, widest(surface, x + vx * ahead, y + vy * ahead, 18 * k) - BELLY * k);
    if (s.base === null) s.base = level;
    s.base = ease(s.base, level, level > s.base ? 4 : 2.2, dt);
    const landed = walk(dt, vx, vy, k, quiet);
    if (landed) {
      if (!quiet) s.shake = Math.max(s.shake, landed * 0.6);
      onStep(landed);
    }
    // Ink leaves the siphon in a jet and hangs in the air.
    if (s.ink < 0.55 && !quiet) for (let i = 0; i < 2; i++) {
      const [px, py] = world(0, 22), a = s.heading + (noise(s.time, i) - 0.5) * 2.5, out = (55 + 95 * noise(i, s.time)) * k;
      puff(INK, { life: 2.6, x: px, y: py, z: s.base + 60 * k, vx: Math.sin(a) * out, vy: Math.cos(a) * out,
        vz: (noise(s.time, i + 5) - 0.3) * 60 * k, size: (13 + 15 * noise(i + 2, s.time)) * k });
    }
    s.ink += dt;
    hunt(dt, k);
    for (const p of puffs) p.age += dt;
    return s.target > 0 || s.size > 0.04;
  }

  // An arm steps when the body has left its foothold behind and the arms on both sides are down.
  function walk(dt, vx, vy, k, quiet) {
    let landed = 0;
    const speed = Math.hypot(vx, vy), swing = clamp(0.62 - speed / 250, 0.32, 0.62), radius = armWidth((LINKS - 1) / (JOINTS - 1)) * k;
    const root = (arm) => {
      const [px, py] = world(Math.sin(arm.angle) * ROOT, Math.cos(arm.angle) * ROOT);
      return [px, s.base + SHOULDER * k, py];
    };
    const choose = (arm, lead) => {
      const [px, py] = world(Math.sin(arm.angle) * SPREAD, Math.cos(arm.angle) * SPREAD);
      const base = root(arm);
      base[0] += vx * lead * 0.6;
      base[2] += vy * lead * 0.6;
      const spot = foothold([px + vx * lead, py + vy * lead], { base, reach: ARM_LENGTH * k, radius, surface, ground, size: k });
      return { spot, way: tipWay(spot, s.heading + arm.angle, 27 * k, radius, surface) };
    };
    for (const arm of arms) if (!arm.foot) {
      const { spot, way } = choose(arm, 0);
      Object.assign(arm, { foot: spot, t: 1, way });
      seed(arm.links, root(arm), spot, s.heading + arm.angle, k);
    }
    const strays = arms.map((arm, i) => {
      const [px, py] = world(Math.sin(arm.angle) * SPREAD, Math.cos(arm.angle) * SPREAD);
      const need = (Math.hypot(arm.foot[0] - px, arm.foot[2] - py) + 0.4 * Math.max(0, apart(arm.foot, root(arm)) - ARM_LENGTH * k)) / k;
      return [need, i];
    }).sort((a, b) => b[0] - a[0]);
    for (const [need, i] of strays) {
      const arm = arms[i], rest = arms[(i + 7) % 8].t >= 1 && arms[(i + 1) % 8].t >= 1;
      // Standing still it settles for a foothold further off, as roofs and yards allow.
      if (arm.t < 1 || !rest || need < (speed > 1 ? 13 : 30) || (s.size < 1 && s.target === 0)) continue;
      const { spot, way } = choose(arm, swing + clamp(17 * k / Math.max(speed, 1), 0, 0.5));
      if (apart(spot, arm.foot) < 5 * k) continue;
      Object.assign(arm, { from: arm.foot, to: spot, t: 0, time: swing, lift: Math.max(13 * k, hurdle(arm.foot, spot, radius, surface)),
        wayFrom: arm.way, wayTo: arm.way + wrap(way - arm.way) });
    }
    for (const arm of arms) {
      if (arm.t < 1) {
        arm.t = Math.min(1, arm.t + dt / arm.time);
        const e = smooth(arm.t);
        arm.foot = [mix(arm.from[0], arm.to[0], e), mix(arm.from[1], arm.to[1], arm.t) + arm.lift * Math.sin(Math.PI * arm.t), mix(arm.from[2], arm.to[2], e)];
        arm.way = mix(arm.wayFrom, arm.wayTo, e);
        if (arm.t === 1) {
          const hard = clamp(speed / CHARGE, 0.35, 1) * k;
          arm.foot = arm.to;
          if (!quiet) splash(arm.foot[0], arm.foot[2], arm.foot[1] - radius, hard);
          landed = Math.max(landed, hard);
        }
      }
      // Lean toward the resting arch, so slack always hangs the same way.
      const base = root(arm), rest = seed(points(LINKS), base, arm.foot, s.heading + arm.angle, k), lean = 1 - Math.exp(-5 * dt);
      arm.links.forEach((q, i) => { for (let a = 0; a < 3; a++) q[a] = mix(q[a], rest[i][a], lean); });
      bendArm(arm.links, base, arm.foot, { length: ARM_LENGTH * k, radius: (i) => armWidth(i / (JOINTS - 1)) * k, surface });
      layTip(arm.tip, arm.foot, arm.way, 5.6 * k, (i) => armWidth((LINKS + i) / (JOINTS - 1)) * k, surface, Math.sin(s.time * 1.3 + arm.angle * 3) * 0.13);
      trace(arm.path, [...arm.links, ...arm.tip], armWidth, k, 3);
    }
    return landed;
  }

  // The curve through a limb's joints, as the points it is drawn from.
  function trace(path, list, width, k, first) {
    list.forEach(([x, h, y], i) => bends[i].set(x, h, y));
    path.forEach((q, i) => limb.getPoint(i / (ARM_RINGS - 1), at).toArray(q));
    drape(path, (i) => width(i / (ARM_RINGS - 1)) * k, surface, first);
  }
  // Points in the world become points in the figure, which turns and grows as a whole.
  function toFigure(path, k) {
    const c = Math.cos(s.heading), n = Math.sin(s.heading);
    path.forEach(([x, h, y], i) => {
      const e = (x - s.x) / k, f = (y - s.y) / k;
      joints[i].set(e * c - f * n, (h - s.base) / k, -(e * n + f * c));
    });
  }
  function placeLimb(l, radius, reference, sucker, grips) {
    sweep(skin.geometry.attributes.position.array, RINGS * AROUND + l * ARM_RINGS * ARM_AROUND, joints, (i) => radius(i / (ARM_RINGS - 1)), ARM_AROUND, reference, rights, grips);
    // Suckers sit along the pale underside, which sweep() draws first.
    for (let i = 0; i < SUCKERS; i++) {
      const n = Math.round(sucker(i / (SUCKERS - 1)) * (ARM_RINGS - 1)), r = radius(n / (ARM_RINGS - 1));
      at.copy(joints[n]).addScaledVector(rights[n], r * 0.92);
      suckers.setMatrixAt(l * SUCKERS + i, matrix.compose(at, spin.identity(), scale.setScalar(r * 0.34)));
    }
  }

  function hunt(dt, k) {
    const blast = blasting(), lash = blast * 24;
    for (const { side, joints: held, tuck, path } of hunters) {
      const w = s.time * 1.1 + side * 1.1, sway = Math.sin(w) * 9 + s.glance * 16, rise = Math.cos(w * 0.8) * 7;
      const shape = [[side * 6, 58, 9], [side * 25, 50, 36], [side * 44 + sway * 0.3, 66 + rise * 0.4, 61 + lash * 0.4],
        [side * 49 + sway * 0.7, 97 + rise * 0.8, 67 + lash * 0.7], [side * 41 + sway, 124 + rise - lash * 0.3, 62 + lash], [side * 29 + sway * 1.3, 139 + rise - lash, 72 + lash * 1.4]];
      hunter.points.forEach((q, i) => q.set(...shape[i]));
      const want = held.map((q, i) => {
        hunter.getPoint(i / (JOINTS - 1), at);
        const h = s.base + at.y * k, r = clubWidth(i / (JOINTS - 1)) * k + 1;
        q[1] = h;
        // Draw back toward the body until there is room.
        let t = 0;
        while (i > 1 && t < 0.8 && widest(surface, ...world(at.x * (1 - t), at.z * (1 - t)), r) + r > h) t += 0.08;
        q[0] = at.x;
        q[2] = at.z;
        return t;
      });
      held.forEach((q, i) => {
        // Neighboring joints move together, quickly in and slowly out.
        let t = 0;
        for (let j = 0; j < JOINTS; j++) t = Math.max(t, want[j] - Math.abs(i - j) * 0.09);
        tuck[i] = t > tuck[i] ? ease(tuck[i], t, 14, dt) : ease(tuck[i], t, 2, dt);
        [q[0], q[2]] = world(q[0] * (1 - tuck[i]), q[2] * (1 - tuck[i]));
        if (i > 1) clear(q, clubWidth(i / (JOINTS - 1)) * k, surface);
      });
      trace(path, held, clubWidth, k, 4);
    }
  }
  const blasting = () => s.ink < 1.5 ? Math.sin(Math.PI * clamp(s.ink / 1.5)) : 0;

  function pose() {
    const k = Math.max(s.size, 0.04), beat = s.cycle * 2 * Math.PI, p = skin.geometry.attributes.position;
    const blast = blasting();
    figure.position.set(s.x, s.base, -s.y);
    figure.rotation.y = -s.heading;
    figure.scale.setScalar(k);
    const bob = Math.cos(beat * 2) * 2 * s.effort + Math.sin(s.time * 1.2) * 1.2 - blast * 6;
    // The soft mantle trails the walk and swells as it breathes.
    MANTLE.forEach(([h], i) => {
      const t = clamp((h - 72) / 102), lag = t * t;
      spine[i].set(Math.sin(beat - t * 1.7) * 6 * lag * s.effort + Math.sin(s.time * 0.7 - t) * 3 * lag - s.bend * 20 * lag, h + bob,
        (12 + s.effort * 24 - blast * 34) * lag);
    });
    const breath = 1 + 0.025 * Math.sin(s.time * 1.6) - 0.13 * blast, wide = [];
    for (let i = 0; i < RINGS; i++) {
      const u = i / (RINGS - 1), v = u * (MANTLE.length - 1), n = Math.min(Math.floor(v), MANTLE.length - 2);
      curve.getPoint(u, centers[i]);
      const r = mix(MANTLE[n][1], MANTLE[n + 1][1], v - n);
      wide.push(u > 0.4 ? r * mix(1, breath, clamp((u - 0.4) * 6)) : r);
    }
    sweep(p.array, 0, centers, (i) => wide[i], AROUND, AHEAD);
    head.position.y = bob;
    head.rotation.y = -s.glance * 0.3;

    arms.forEach((arm, l) => {
      toFigure(arm.path, k);
      placeLimb(l, armWidth, across0(Math.sin(arm.angle), Math.cos(arm.angle)), (v) => mix(0.3, 0.97, v), true);
    });
    // Two longer tentacles wave ahead of it, each with a broad club.
    for (const { side, path } of hunters) {
      toFigure(path, k);
      placeLimb(ARMS.length + (side + 1) / 2, clubWidth, side < 0 ? LEFT : RIGHT, (v) => mix(0.76, 0.98, v));
    }
    suckers.instanceMatrix.needsUpdate = true;
    p.needsUpdate = true;
    skin.geometry.computeVertexNormals();
    // Chromatophores: the whole animal flushes as it fires.
    skin.material.color.setRGB(1 + blast * 0.5, 1 - blast * 0.12, 1 - blast * 0.12);
    for (const fin of fins) {
      const q = fin.geometry.attributes.position, { side } = fin.userData, [nx, ny] = FIN;
      for (let i = 0; i <= ny; i++) for (let j = 0; j <= nx; j++) {
        const u = mix(0.68, 0.985, j / nx), c = at.copy(curve.getPoint(u)), v = i / ny;
        const out = v * 27 * Math.sin(Math.PI * clamp(j / nx) ** 0.7) + 0.6 * wide[Math.round(u * (RINGS - 1))];
        q.setXYZ(i * (nx + 1) + j, c.x + side * out, c.y - v * 3, c.z + v * v * 7 * Math.sin(s.time * 2.6 - j * 0.8));
      }
      q.needsUpdate = true;
      fin.geometry.computeVertexNormals();
    }
    // Drape the shadow over the slope below it.
    const q = shadow.geometry.attributes.position;
    for (let n = 0; n < q.count; n++) q.setY(n, (ground(...world(q.getX(n), -q.getZ(n))) - s.base + 0.6) / k);
    q.needsUpdate = true;
    puffs.forEach((one, i) => {
      const t = one.age / one.life, live = t < 1, out = live ? 1 - (1 - t) ** 3 : 0;
      const r = live ? one.size * Math.min(1, t * 6 + 0.2) * (1 - t ** 4) : 0;
      cloud.setMatrixAt(i, matrix.compose(at.set(one.x + one.vx * out, one.z + 1 + one.vz * out, -(one.y + one.vy * out)), spin.identity(), scale.set(r, r * 0.8, r)));
    });
    cloud.instanceMatrix.needsUpdate = true;
  }

  return {
    group,
    tick,
    // For the tests: the points each arm and tentacle is drawn from.
    limbs: () => [...arms, ...hunters].map(({ path }) => path),
    feet: () => arms.map(({ foot, t }) => ({ foot, down: t >= 1 })),
    get size() { return s.size; },
    get leaving() { return s.target === 0; },
    leave() { s.target = 0; },
    stay() { s.target = 1; },
    blast() {
      if (s.ink < 1.6) return false;
      s.ink = 0;
      if (!still()) s.shake = Math.max(s.shake, 0.5);
      return true;
    },
    draw(cam, { yaw, tilt, zoom, first }) {
      const jolt = s.shake * 2.2 * Math.sin(s.time * 47), base = s.base ?? ground(s.x, s.y);
      cam.up.set(0, 1, 0);
      pose();
      // From its own eyes, only the ink and dust are in the way.
      figure.visible = !first;
      if (first) {
        const eye = base + Math.max(5.5, EYE * s.size) + jolt * 0.5 + Math.cos(s.cycle * 4 * Math.PI) * 1.3 * s.effort;
        cam.position.set(s.x, eye, -s.y);
        cam.lookAt(s.x + Math.sin(yaw), eye + Math.tan(tilt - 0.12), -s.y - Math.cos(yaw));
        return;
      }
      const view = kaijuCamera({ x: s.x, y: s.y, base, yaw, tilt, zoom, size: s.size });
      // Rise over a tall building behind it, and settle slowly.
      const need = Math.max(0, surface(view.x, view.y) + 9 - view.z), late = s.time - (s.seen ?? s.time);
      s.seen = s.time;
      s.lens = ease(s.lens, need, need > s.lens ? 6 : 1.5, late);
      const eye = Math.max(view.z + s.lens, ground(view.x, view.y) + 5) + jolt;
      cam.position.set(view.x, eye, -view.y);
      cam.lookAt(view.x + Math.sin(yaw), eye + Math.tan(view.dip), -view.y - Math.cos(yaw));
    },
    dispose() {
      group.removeFromParent();
      group.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
    },
  };
}

// Synthesized in the browser. No recordings.
let ctx, rumble;
function speakers(AudioCtx) {
  if (!AudioCtx) return null;
  if (!ctx || ctx.state === "closed") {
    ctx = new AudioCtx();
    rumble = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = rumble.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}
function voice(source, { at, peak, attack, length, cutoff }) {
  const gain = ctx.createGain(), filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoff[0], at);
  filter.frequency.exponentialRampToValueAtTime(cutoff[1], at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(at);
  source.stop(at + length + 0.05);
}
function tone(type, from, to, at, length) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + length);
  return o;
}
function hiss() {
  const n = ctx.createBufferSource();
  n.buffer = rumble;
  n.loop = true;
  return n;
}
export function playStep(hard = 1, AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext) {
  try {
    if (!speakers(AudioCtx)) return false;
    const at = ctx.currentTime + 0.005;
    voice(tone("sine", 74, 30, at, 0.4), { at, peak: 0.3 * hard, attack: 0.012, length: 0.42, cutoff: [220, 60] });
    voice(hiss(), { at, peak: 0.1 * hard, attack: 0.01, length: 0.3, cutoff: [420, 70] });
    return true;
  } catch { return false; }
}
export function playBlast(AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext) {
  try {
    if (!speakers(AudioCtx)) return false;
    const at = ctx.currentTime + 0.01;
    for (const [from, to, peak] of [[96, 41, 0.12], [101, 43, 0.09], [52, 31, 0.14]])
      voice(tone("sawtooth", from, to, at, 2), { at, peak, attack: 0.22, length: 2.1, cutoff: [1300, 240] });
    voice(hiss(), { at, peak: 0.16, attack: 0.05, length: 0.9, cutoff: [3200, 260] });
    return true;
  } catch { return false; }
}
