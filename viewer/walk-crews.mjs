// Puts the crews from river/crews.mjs on the water, with a wake behind each
// boat and the puddles its blades leave. walk.js calls update() as it draws.
import * as T from "three";
import timetable from "../river/timetable.json" with { type: "json" };
import { along, crewsAt, describeCrew, shoveOff, TYPES } from "../river/crews.mjs";
import { crewFleet, seats } from "./rowing-crews.mjs";
import { lead, pose, RIG, SITTING } from "./rowing-stroke.mjs";

export const LEVEL = -4.5; // The river's drawn surface.
const { sin, cos, PI, hypot } = Math;
const REACH = { desk: 1900, mobile: 900 }, DETAIL = { desk: 420, mobile: 200 };

// Flat marks on the water. shape 0: a wake, pointing up v. shape 1: a puddle.
export function marks(count) {
  const geometry = new T.PlaneGeometry(1, 1).rotateX(-PI / 2);
  geometry.setAttribute("mark", new T.InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage));
  const material = new T.MeshBasicMaterial({ color: 0xe9f1f2, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = "attribute vec3 mark; varying vec3 vMark; varying vec2 vAt;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vMark = mark; vAt = uv*2.-1.;");
    shader.fragmentShader = "varying vec3 vMark; varying vec2 vAt;\n" + shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      float a;
      if (vMark.x < .5) {
        // Two fine arms spreading from the bow, and turned water behind the stern.
        float back = .5-.5*vAt.y, arm = abs(abs(vAt.x)-back*.62-.03), wide = .03+.09*back;
        a = smoothstep(wide, 0., arm)*pow(1.-back,2.)*.4*(.6+.4*sin(back*60.));
        a += smoothstep(.09,0.,abs(vAt.x))*smoothstep(.2,.32,back)*smoothstep(.85,.3,back)*.5;
      } else {
        // A swirl: a bright broken ring around a smooth middle.
        float r = length(vAt), t = atan(vAt.y,vAt.x);
        float ring = smoothstep(.22,0.,abs(r-.62-.1*sin(t*2.+vMark.z)))*(.6+.4*sin(t*3.+r*7.+vMark.z*3.));
        a = ring*.6+smoothstep(.45,0.,r)*.2;
      }
      diffuseColor.a = clamp(a*vMark.y,0.,1.);`);
  };
  const mesh = new T.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.count = 0;
  return mesh;
}

export function riverCrews(scene, mobile = false, detailed = !mobile) {
  const fleet = crewFleet(scene, 20, detailed), water = marks(900), reach = mobile ? REACH.mobile : REACH.desk, detail = mobile ? DETAIL.mobile : DETAIL.desk;
  water.name = "Wakes and puddles";
  fleet.group.add(water);
  // Where a blade leaves the water, out from the boat and along it.
  const exits = Object.fromEntries(["scull", "port", "starboard"].map((kind) => {
    const { theta, sides } = pose(kind, fleet.drive * 0.97, fleet.drive), rig = kind === "scull" ? RIG.scull : RIG.sweep, r = rig.outboard - 0.6;
    return [kind, sides.map((s) => [s * (rig.pin[0] + r * cos(theta)), r * sin(theta)])];
  }));
  const matrix = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), at = new T.Vector3(), size = new T.Vector3();
  const stamp = (x, y, heading, w, l, shape, strength, seed) => {
    if (water.count >= water.instanceMatrix.count || strength < 0.02) return;
    matrix.compose(at.set(x, LEVEL + 0.035 + shape * 0.015, -y), turn.setFromAxisAngle(up, -heading), size.set(w, 1, l));
    water.setMatrixAt(water.count, matrix);
    water.geometry.attributes.mark.setXYZ(water.count++, shape, strength, seed);
  };
  const life = { group: fleet.group, shown: [], nearest: Infinity, seconds: 0, chosen: null, drive: fleet.drive, guest: null };

  life.update = (cam, seconds, dim = 0) => {
    life.seconds = seconds;
    life.nearest = Infinity;
    water.count = 0;
    const x = cam.position.x, y = -cam.position.z, shown = (life.shown = []);
    for (const c of crewsAt(timetable, seconds)) {
      const far = hypot(c.x - x, c.y - y);
      if (far > reach) continue;
      life.nearest = Math.min(life.nearest, far);
      c.seen *= Math.min(1, (reach - far) / 160);
      const T0 = TYPES[c.type], perStroke = c.speed * 60 / (T0.rate * (0.55 + 0.45 * Math.min(1, c.speed / T0.speed))), ux = sin(c.heading), uy = cos(c.heading);
      // Row in place only while moving. At rest the crew sits up with flat blades.
      const off = shoveOff(seconds - c.start), phase = c.still ? SITTING : c.stroke, ahead = c.still ? 0 : lead(phase, fleet.drive) * perStroke;
      // Every float here is to starboard, so a shove moves the boat to port.
      c.x += ux * ahead - uy * off.out;
      c.y += uy * ahead + ux * off.out;
      if (off.shoving || c.still) c.shove = off.shoving ? off.u : 0;
      c.phase = phase;
      c.level = LEVEL + 0.02 * sin(seconds * 0.9 + c.id);
      // The boat tips toward the dock as everyone leans out.
      c.roll = 0.008 * sin(seconds * 1.3 + c.id * 2) - (off.shoving ? 0.018 * Math.sin(Math.PI * Math.min(1, off.u * 1.4)) : 0);
      c.pitch = c.still ? 0 : 0.003 * sin(2 * PI * phase);
      shown.push(c);
      if (c.still) continue;
      const pace = Math.min(1, c.speed / T0.speed), light = 1 - 0.75 * dim;
      const wake = T0.length * 2.3;
      stamp(c.x - ux * (wake / 2 - T0.length * 0.46), c.y - uy * (wake / 2 - T0.length * 0.46), c.heading, wake * 0.42, wake, 0, pace * pace * c.seen * 0.85 * light, 0);
      if (far > detail) continue;
      // Puddles from the last few strokes stay where the blades left them.
      const rate = T0.rate * (0.55 + 0.45 * pace) / 60, since = ((c.stroke % 1) - fleet.drive * 0.97 + 1) % 1, places = seats(c.type);
      for (let k = 0; k < 4; k++) {
        const age = (since + k) / rate;
        if (age > seconds - c.start || age > 11) break;
        const p = along(c.course, seconds - c.start - age), a = sin(p.heading), b = cos(p.heading), fade = Math.min(1, age * 5) * (1 - age / 11) ** 1.5;
        for (const [i, seat] of places.entries()) for (const [side, back] of exits[seat.kind]) {
          const z = -(seat.z + back);
          stamp(p.x + b * side + a * z, p.y - a * side + b * z, p.heading + age * 0.25 * Math.sign(side), 1.8 + age * 0.42, 1.8 + age * 0.42, 1, fade * 1.1 * light, i * 1.7 + k);
        }
      }
    }
    if (life.guest) welcome(life.guest, x, y, 1 - 0.75 * dim);
    fleet.update(shown);
    water.instanceMatrix.needsUpdate = true;
    water.geometry.attributes.mark.needsUpdate = true;
    life.group.visible = shown.length > 0;
  };

  // The visitor's quad, which quad-outing.mjs moves.
  function welcome(g, x, y, light) {
    const people = g.first ? g.people.with(-1, "empty") : g.people;
    const far = hypot(g.x - x, g.y - y), pace = Math.min(1.2, Math.max(0, g.speed) / 14), ux = sin(g.heading), uy = cos(g.heading);
    if (far > reach) return;
    life.nearest = Math.min(life.nearest, far);
    const idle = 1 - Math.min(1, Math.abs(g.speed) / 4);
    Object.assign(g, {
      seen: Math.min(1, (reach - far) / 160), level: LEVEL + 0.02 * sin(life.seconds * 0.9), pitch: g.still ? 0 : 0.003 * sin(2 * PI * g.phase),
      // It leans a little in a turn, and rocks at rest.
      roll: 0.012 * idle * sin(life.seconds * 1.3) - g.turn * 0.16 - (g.shove === undefined ? 0 : 0.018 * sin(PI * Math.min(1, g.shove * 1.4))),
    });
    life.shown.push(g.first ? { ...g, people } : g);
    const { length } = TYPES[g.type], wake = length * 2.3, places = seats(g.type);
    stamp(g.x - ux * (wake / 2 - length * 0.46), g.y - uy * (wake / 2 - length * 0.46), g.heading, wake * 0.42, wake, 0, pace * pace * 0.85 * light, 0);
    if (far > detail) return;
    for (const [k, m] of g.marks.entries()) {
      const a = sin(m.heading), b = cos(m.heading), fade = Math.min(1, m.age * 5) * (1 - m.age / 11) ** 1.5;
      for (const [i, seat] of places.entries()) for (const [side, back] of exits[seat.kind]) {
        const z = -(seat.z + back);
        stamp(m.x + b * side + a * z, m.y - a * side + b * z, m.heading + m.age * 0.25 * Math.sign(side), 1.8 + m.age * 0.42, 1.8 + m.age * 0.42, 1, fade * 1.1 * light, i * 1.7 + k);
      }
    }
  }

  // The crew under a ray, if nothing solid is in front.
  const ray = new T.Ray(), box = new T.Box3(), spot = new T.Vector3(), local = new T.Matrix4();
  life.pick = (raycaster, solids) => {
    if (!life.group.visible) return null;
    let best = null, reachOf = Infinity;
    for (const c of life.shown) {
      const { length, reach: oar } = TYPES[c.type];
      local.compose(at.set(c.x, c.level, -c.y), turn.setFromAxisAngle(up, -c.heading), size.set(1, 1, 1));
      ray.copy(raycaster.ray).applyMatrix4(matrix.copy(local).invert());
      box.min.set(-oar * 0.55, -0.3, -length / 2);
      box.max.set(oar * 0.55, 4, length / 2);
      if (!ray.intersectBox(box, spot)) continue;
      const far = spot.applyMatrix4(local).distanceTo(raycaster.ray.origin);
      if (far < reachOf) { best = c; reachOf = far; }
    }
    if (!best || (solids && raycaster.intersectObject(solids, true)[0]?.distance < reachOf - 1)) return null;
    return best;
  };
  life.card = (c) => {
    if (c.guest) return { title: "Riverside quad", lines: ["The bow seat is free", "Cross the drawbridge, then press F beside the boat", "Simulated crew"] };
    const { title, rows } = describeCrew(c, life.seconds);
    return { title, lines: [...rows.map(([a, b]) => a + ": " + b), "Simulated crew"] };
  };
  return life;
}
