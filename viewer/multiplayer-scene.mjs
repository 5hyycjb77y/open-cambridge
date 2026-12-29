import { CRUISE_SPEED, WHEEL_RADIUS } from "./bike.mjs";
import { defaultLook, readCharacter } from "./walker.mjs";
import { strideLength, poseWalker } from "./walker-gait.mjs";

const gold = 0xffce70, teal = 0x167b78;
const icons = { walk: "🚶", bike: "🚲", drive: "🚙", row: "🚣", drone: "✣" };

function dispose(group) {
  if (!group) return;
  group.removeFromParent();
  const resources = new Set();
  group.traverse(o => {
    if (o.isInstancedMesh) o.dispose();
    if (o.geometry) resources.add(o.geometry);
    for (const m of [o.material].flat()) {
      if (!m) continue;
      resources.add(m);
      if (m.map) resources.add(m.map);
      for (const u of Object.values(m.userData.uniforms ?? {})) if (u.value?.isTexture) resources.add(u.value);
    }
  });
  for (const r of resources) r.dispose();
}

function mesh(T, parent, geometry, color, x = 0, y = 0, z = 0) {
  const part = new T.Mesh(geometry, new T.MeshBasicMaterial({ color, fog: false }));
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

// Keep the opening and the swept checkpoint test on exactly the same plane.
function marker(T, city, course) {
  const group = new T.Group(), r = course.radius;
  city.add(group);
  const hoop = (radius, tube, color, offset) =>
    mesh(T, group, new T.TorusGeometry(radius, tube, 8, 64), color, 0, 0, offset);
  if (course.mode === "drone") {
    hoop(r + 1.65, 1, teal, 0);
    hoop(r, .68, gold, .15);
    for (const s of [-1, 1]) mesh(T, group, new T.BoxGeometry(2.8, 5, 2), gold, s * (r + 1), 0);
  } else {
    const h = r * .64;
    const beam = (w, height, d, x, y, color) => mesh(T, group, new T.BoxGeometry(w, height, d), color, x, y);
    for (const s of [-1, 1]) {
      beam(.55, h + 4, .58, s * r, h / 2 - 2, teal);
      beam(.64, h * .53, .68, s * r, h * .74, gold);
      beam(.9, 1.3, .92, s * r, .55, teal);
    }
    const arch = (radius, tube, color) =>
      mesh(T, group, new T.TorusGeometry(radius, tube, 6, 48, Math.PI), color, 0, h).scale.set(1, .34, 1);
    arch(r, .42, teal);
    arch(r - .4, .33, gold);
    beam(3.2, 1.2, .92, 0, h + r * .34, gold);
  }
  return group;
}

// The chosen commuter in streetside-figure.mjs has its front axle 1.77 ft
// ahead and its rear axle 1.84 ft behind the origin. Pitch the entire rig
// about that line. Its own pose solver keeps shoes and hands on the bike.
export function bikePose(q, previous, dt, height) {
  const dx = Math.sin(q.yaw), dy = Math.cos(q.yaw);
  const front = height(q.x + 1.77 * dx, q.y + 1.77 * dy);
  const rear = height(q.x - 1.84 * dx, q.y - 1.84 * dy);
  const slope = (front - rear) / 3.61;
  const z = rear + 1.84 * slope + (q.lift ?? 0);
  // Integrate only observed travel. A stalled stream cannot spin in place.
  const travel = previous ? Math.hypot(q.x - previous.x, q.y - previous.y) : 0;
  const feet = travel < 8 ? travel : 0;
  const cadence = .8 + .65 * q.speed / CRUISE_SPEED;
  const turns = q.pedal && q.speed > .35 && feet > .001 ? cadence * dt : 0;
  return { x: q.x, y: q.y, z, pitch: Math.atan(slope),
    crank: ((previous?.crank ?? 0) + turns) % 1,
    wheel: ((previous?.wheel ?? 0) + feet / WHEEL_RADIUS) % (2 * Math.PI) };
}

// Cached city shadows do not include moving figures. Keep the two contact
// patches under the wheels, in the same sloped plane as the frame.
function contactShadow(T, group, bike) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  function shade(y, w, h, opacity) {
    ctx.save();
    ctx.translate(32, y);
    ctx.scale(w, h);
    const ink = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    ink.addColorStop(0, "rgba(25,27,42," + opacity + ")");
    ink.addColorStop(1, "rgba(25,27,42,0)");
    ctx.fillStyle = ink;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  shade(64, 32, 63, .28);
  if (bike) for (const wheel of [1.77, -1.84]) shade(64 - wheel * 20, 9, 21, .5);
  const plane = new T.Mesh(new T.PlaneGeometry(bike ? 3 : 2, bike ? 6.4 : 2).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  group.add(plane);
  return plane;
}

// The drone model already carries small red and green lamps. Give each a soft
// glow that keeps a few pixels across at any range, in place of a larger bulb.
const lamps = [[.894, -.02, -.806], [-.894, -.02, -.806], [.832, .05, .874], [-.832, .05, .874]];
function beacons(T, parent) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d"), glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [at, opacity] of [[0, 1], [.12, .85], [.3, .26], [.62, .07], [1, 0]]) glow.addColorStop(at, "rgba(255,255,255," + opacity + ")");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const map = new T.CanvasTexture(canvas), plane = new T.PlaneGeometry(1, 1), spot = new T.Vector3();
  const halos = lamps.map(([, , z]) => {
    const halo = new T.Mesh(plane, new T.MeshBasicMaterial({ map, color: z < 0 ? 0xff5a46 : 0x5dff9a, fog: false,
      transparent: true, depthWrite: false, toneMapped: false }));
    parent.add(halo);
    return halo;
  });
  return (craft, far, cam) => halos.forEach((halo, i) => {
    halo.position.set(...lamps[i]).applyQuaternion(craft.quaternion).add(craft.position);
    // Face the viewer, just ahead of the arm that carries the lamp.
    halo.position.add(spot.copy(cam.position).sub(halo.position).setLength(.1));
    halo.quaternion.copy(cam.quaternion);
    halo.scale.setScalar(Math.max(.3, far * .011));
  });
}

function avatar(T, city, p, ghost, standingHeight) {
  const group = new T.Group(), tag = document.createElement("span");
  tag.className = "meetTag";
  document.body.append(tag);
  city.add(group);
  let pose = () => {}, travelled = 0, cycle = 0, lastBell = 0, ring;
  if (p.mode === "drone") {
    const drone = T.droneModel(), normal = new T.Vector3(0, 1, 0);
    group.add(drone.group);
    const shine = beacons(T, group), craft = drone.group.children[0];
    pose = (q, time, far, dt, cam) => {
      drone.pose({ ...q, spin: time * 54 }, { floor: q.z - 200, normal, seat: false, night: .5 });
      shine(craft, far, cam);
    };
  } else if (p.mode === "drive") {
    const car = T.commuteCar();
    group.add(car.group);
    pose = q => car.place({ at: [q.x, q.y], heading: q.yaw, lift: q.z, climb: q.pitch }, travelled, q.speed < 1, 0);
  } else if (p.mode !== "row") {
    const look = p.look === "tim" ? T.beaver : readCharacter(p.look) ?? defaultLook;
    const fig = T.streetFigure(p.mode, 0, true, false, look);
    const body = new T.Mesh(fig.geometry, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    group.add(body);
    body.receiveShadow = true;
    const shade = ghost ? null : contactShadow(T, group, p.mode === "bike");
    body.scale.setScalar(fig.scale);
    let bike;
    pose = (q, time, far, dt) => {
      if (q.mode === "bike") {
        bike = bikePose(q, bike, dt, standingHeight);
        fig.pose(bike.crank, 1, bike.wheel);
      } else poseWalker(fig.rig, { speed: q.speed, cycle, time, effort: Math.min(1, q.speed / 3), air: +!!q.airborne });
      body.position.set(q.x, (bike?.z ?? q.z) + .008, -q.y);
      body.rotation.set(bike?.pitch ?? 0, -q.yaw, -q.roll, "YXZ");
      if (shade) {
        shade.visible = !q.airborne;
        shade.position.set(q.x, (bike?.z ?? q.z) + .035, -q.y);
        shade.rotation.set(bike?.pitch ?? 0, -q.yaw, 0, "YXZ");
      }
      for (const key of ["position", "normal"]) fig.geometry.attributes[key].needsUpdate = true;
    };
  }
  if (ghost) group.traverse(o => {
    if (!o.material) return;
    o.material.color.setHex(0x56bcb3);
    o.material.vertexColors = false;
    o.material.transparent = true;
    o.material.depthWrite = false;
    o.material.opacity = .44;
  });
  return {
    key: p.mode + p.look, tag,
    update(q, dt, now, far, ding, cam) {
      const height = p.mode === "drone" ? 0 : p.mode === "row" ? 2 : 4;
      const clearance = Math.hypot(cam.position.x - q.x, cam.position.y - q.z - height, cam.position.z + q.y);
      group.visible = far < 1400 && clearance > 2;
      tag.hidden = true;
      if (!group.visible) return;
      travelled += dt * Math.abs(q.speed);
      cycle = (cycle + dt * q.speed / strideLength(q.speed)) % 1;
      pose(q, now / 1000, far, dt, cam);
      const age = now - q.bellAt;
      if (!ghost && q.mode === "bike" && age >= 0 && age < 1100 && far < 240) {
        if (lastBell !== q.bellAt && q.bellAt - lastBell > 320) {
          lastBell = q.bellAt;
          ding(.11 * (1 - far / 240) ** 2, true);
          ring ??= mesh(T, group, new T.TorusGeometry(1, .022, 5, 48), gold);
          ring.rotation.x = Math.PI / 2;
          ring.material.transparent = true;
          ring.material.depthWrite = false;
          ring.position.set(q.x, q.z + 3, -q.y);
        }
        if (ring) {
          ring.visible = true;
          ring.scale.setScalar(1 + age / 130);
          ring.material.opacity = 1 - age / 1100;
        }
      } else if (ring) ring.visible = false;
    },
    remove() { dispose(group); tag.remove(); },
  };
}

export function sceneLayer(T, { city, cam, standingHeight }, ding) {
  const models = new Map(), label = new T.Vector3();
  let fleet, gate, route;
  function showGate(course, index) {
    if (route !== course) {
      dispose(gate);
      route = course;
      gate = course && marker(T, city, course);
    }
    if (!gate) return;
    const g = course.gates[index];
    gate.position.set(g.x, g.z ?? standingHeight(g.x, g.y), -g.y);
    gate.rotation.y = -g.yaw;
  }
  function draw(poses, dt, now) {
    const labels = [], boats = [];
    for (const [id, model] of models) {
      const p = poses.get(id);
      if (!p || model.key !== p.mode + p.look) {
        model.remove();
        models.delete(id);
      }
    }
    for (const [id, p] of poses) {
      const far = cam.position.distanceTo(label.set(p.x, p.z, -p.y));
      if (far > 1400 && !models.has(id)) continue;
      if (!models.has(id)) models.set(id, avatar(T, city, p, id === "ghost", standingHeight));
      const model = models.get(id);
      model.update(p, dt, now, far, ding, cam);
      if (p.mode === "row" && far < 1400) boats.push({
        id: boats.length, type: "4x", x: p.x, y: p.y, level: p.z, heading: p.yaw, phase: (now / 2700) % 1,
        club: { blade: "riverside", kit: 0x23379b, legs: 0x1a2140, hull: 0xf3f3ef },
      });
      const range = p.mode === "drone" ? 850 : 430;
      if (far > range || far < 2) continue;
      label.y += (p.mode === "drone" ? 1 : p.mode === "bike" ? 6.05 : 6.6) + far * .025;
      label.project(cam);
      if (Math.abs(label.z) > 1 || Math.abs(label.x) > .98 || Math.abs(label.y) > .95) continue;
      labels.push({ tag: model.tag, x: (1 + label.x) * innerWidth / 2, y: (1 - label.y) * innerHeight / 2, p, far, range });
    }
    if (boats.length) (fleet ??= T.crewFleet(city)).update(boats);
    else if (fleet) { dispose(fleet.group); fleet = null; }
    const used = [];
    for (const { tag, x, y, p, far, range } of labels.sort((a, b) => a.far - b.far)) {
      if (used.length >= 6 || used.some(([u, v]) => Math.abs(x - u) < 180 && Math.abs(y - v) < 34)) continue;
      used.push([x, y]);
      const name = icons[p.mode] + " " + p.name + (now - p.waveAt < 3000 ? " 👋" : "");
      if (tag.textContent !== name) tag.textContent = name;
      tag.hidden = false;
      tag.style.opacity = Math.min(1, (range - far) / 110);
      tag.style.transform = "translate(" + Math.max(90, Math.min(innerWidth - 90, x)) + "px," + y + "px) translate(-50%,-100%)";
    }
  }
  return { draw, showGate, clear() { draw(new Map(), 0, 0); showGate(null); } };
}
