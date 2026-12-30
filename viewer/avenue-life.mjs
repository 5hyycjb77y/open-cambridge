import { vehicleFinish } from "./coachwork.mjs";
import traffic from "../walk/parkway-traffic.json" with { type: "json" };
// Only for the illustrative street layer. This snapshot does not modify the
// navigation graph, camera, parking inventory or live transportation feeds.
import * as T from "three";
import { trimCells } from "./trim-cells.mjs";
import { streetBodies } from "./street-bodies.mjs";
import { createActor, poseActor, disposeActor, parkedFinish } from "./vehicles.js";
import { streetFigure } from "./streetside-figure.mjs";
import { drawFurniture } from "./furniture.js";
import avenue from "../walk/avenue-life.json" with { type: "json" };
import { finishNow } from "./slices.mjs";
import { station } from "./avenue-subway.mjs";

const available = avenue.cars.filter((car) => !traffic.omit.includes(car[3]));
const actors = new Map();
function portrait(kind, id, detail, distant) {
  // Reuse one CPU template per pose and level. Each block owns the mesh
  // it sends to the renderer.
  const variant = id % (kind === "car" ? 11 : 41);
  const key = kind + variant + detail + distant;
  if (kind === "ped" && !actors.has(key)) {
    const { geometry, scale } = streetFigure("stand", variant, detail, distant);
    actors.set(key, geometry.scale(scale, scale, scale));
  }
  if (!actors.has(key)) {
    const actor = createActor(kind, variant + 113, detail);
    poseActor(actor, 0, 0, 0, (variant * 0.382 + 0.09) % 1);
    actor.updateMatrix();
    const geometry = actor.children[0].geometry.clone().applyMatrix4(actor.matrix);
    actors.set(key, geometry);
    disposeActor(actor);
  }
  return actors.get(key);
}

export function selectFigures(x, y, mobile = false, overlap = 0) {
  function near(points, maxDistance) {
    const found = [];
    for (let i = 0; i < points.length; i++) {
      const [a, b, bearing, key] = points[i];
      if (Math.abs(x - a) >= maxDistance || Math.abs(y - b) >= maxDistance) continue;
      const range = Math.hypot(x - a, y - b);
      if (range < maxDistance) found.push({ a, b, bearing, id: key ?? i, range });
    }
    return found.sort((a, b) => a.range - b.range);
  }
  // The current block can start 155 ft behind the camera. Selecting
  // only the nearest 18 people can leave a gap beside the walker. Keep
  // simpler figures throughout the rest of the visible street instead.
  const people = [], distant = [];
  for (const point of near(avenue.people, (mobile ? 260 : 385) + overlap)) {
    if (point.range < (mobile ? 64 : 155)) people.push(point);
    else distant.push({ ...point, distant: true });
  }
  return {
    people, distant,
    // Parked cars are also obstacles in Drive. Selecting just the closest
    // few could materialize one in the lane next to the camera on a reload.
    cars: near(available, (mobile ? 345 : 455) + overlap),
  };
}

function* snapshot(group, figures, mobile, x, y, overlap) {
  // In dense blocks one block-wide bounding sphere draws parked cars
  // behind the viewer. Shorter groups also keep most indices at 16 bits.
  const lots = overlap && figures.cars.length >= 6 ? trimCells(150) : null;
  const parked = new Map();
  const bodies = [],
    contacts = [];
  const up = new T.Vector3(0, 1, 0);
  for (const [kind, items] of [
    // In a mixed batch the stationary vehicles occupy the index prefix.
    // Switching a pedestrian's detail never reuploads the vehicles.
    ["car", figures.cars],
    ["ped", figures.people.concat(figures.distant)],
  ]) {
    const walker = kind === "ped";
    for (const { a, b, bearing, id, range, step = 0.39, distant = false } of items) {
      // The paired sidewalk samples describe companions. Let them look
      // toward one another, while solo figures watch the street or wait.
      const friend = walker && items.find((p) => p.id !== id && (p.a - a) ** 2 + (p.b - b) ** 2 < 4.1 ** 2);
      const angle = friend ? Math.atan2(friend.b - b, friend.a - a) + 0.17 : bearing;
      const heading = angle - Math.PI / 2;
      if (contacts.length && contacts.length % 4 === 0) yield;
      const detailRange = walker ? (mobile ? 36 : 60) : (mobile ? 75 : 165);
      function level(detail, distant, distance = Infinity) {
        return { body: portrait(kind, id, detail, distant), limit: distance * distance };
      }
      let parts;
      if (range == null || !overlap) {
        // Stair groups and static illustrations never change drawing.
        parts = [level((range ?? 0) < detailRange, distant)];
      } else if (!walker) {
        // Changing the body also changes the silhouette and reflected sky.
        // Parked vehicles keep their close model throughout the overlap.
        parts = [level(true, false)];
      } else {
        // Allow the current block and its successor to be a full stride
        // apart while asynchronous scenery is still arriving.
        const nearest = range - 2 * overlap;
        parts = [];
        if (nearest < detailRange) parts.push(level(true, false, detailRange));
        const middle = mobile ? 64 : 155;
        if (nearest < middle) parts.push(level(false, false, middle));
        parts.push(level(false, true));
      }
      const batch = lots && !walker ? lots.at(a, b) : bodies;
      batch.push({ east: a, north: b, heading, height: walker ? step : 0, car: !walker, parts, id, shadow: contacts.length });
      const scale = walker ? new T.Vector3(2.9, 1, 4.2) : new T.Vector3(8.9, 1, 18.8);
      contacts.push(
        new T.Matrix4().compose(
          new T.Vector3(a, walker ? step + 0.032 : 0.049, -b),
          new T.Quaternion().setFromAxisAngle(up, heading),
          scale,
        ),
      );
    }
  }
  if (!contacts.length) return;
  yield;
  const material = vehicleFinish(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), true);
  for (const batch of lots ? [bodies, ...lots.lists()] : [bodies]) {
    if (!batch.length) continue;
    const { geometry, focus } = yield* streetBodies(batch, x, y);
    if (batch === bodies) group.userData.focusFigures = focus;
    // Cars occupy the fixed prefix of each batch. Leave the pedestrian
    // detail ranges and the rest of the parked row intact when driving one.
    let start = 0;
    for (const actor of batch) {
      if (!actor.car) break;
      const length = actor.active.body.index.count;
      parked.set(actor.id, { index: geometry.index, start, length, contact: actor.shadow * 16 });
      start += length;
    }
    const mesh = new T.Mesh(geometry, material);
    mesh.name = batch === bodies ? "Mass Ave · illustrative pedestrians and parked cars" : "Mass Ave · parked cars";
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Soft contact under feet and tires remains when phones drop cast shadows.
  const shadows = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 point;
        void main() {
          point = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0);
        }`,
      fragmentShader: `varying vec2 point;
        void main() {
          vec2 p = abs(point);
          float falloff = 1.0 - smoothstep(.03,1.,dot(p*p,p*p));
          gl_FragColor = vec4(.025, .037, .061, .38*falloff);
        }`,
    }),
    contacts.length,
  );
  contacts.forEach((matrix, i) => shadows.setMatrixAt(i, matrix));
  shadows.name = "Mass Ave · contact shade";
  group.add(shadows);
  let hidden, restore;
  group.userData.borrowCar = id => {
    const next = parked.get(id);
    if (next === hidden) return false;
    restore?.();
    hidden = next;
    restore = null;
    if (next) {
      const { index, start, length, contact } = next, matrix = shadows.instanceMatrix;
      const original = index.array.slice(start, start + length), shade = matrix.array.slice(contact, contact + 12);
      index.array.fill(0, start, start + length);
      matrix.array.fill(0, contact, contact + 12);
      // A queued change to pedestrian detail might cover only later indices.
      index.clearUpdateRanges();
      index.needsUpdate = matrix.needsUpdate = true;
      restore = () => {
        index.array.set(original, start);
        matrix.array.set(shade, contact);
        index.clearUpdateRanges();
        index.needsUpdate = matrix.needsUpdate = true;
      };
    }
    return true;
  };
}

// Short overhead spans in North Cambridge. Infer a run only between
// consecutive timber poles on the same side with matching crossarms.
// No inference about electrification, service, trolley lines or ownership.
export function poleSpans(group, poles, name = "Mass Ave") {
  const coordinates = [];
  for (const [, a, b, , , angle] of poles) {
    const u = Math.cos(angle),
      v = Math.sin(angle);
    let next,
      distance = 146;
    for (const [, c, d, , , other] of poles) {
      const dx = (c - a) / 10,
        dy = (d - b) / 10;
      const len = Math.hypot(dx, dy);
      if (
        len < 35 ||
        len >= distance ||
        dy >= 0 ||
        Math.abs(dx * v - dy * u) > 10 ||
        Math.abs(Math.cos(angle - other)) < 0.97
      )
        continue;
      next = [c, d, other];
      distance = len;
    }
    if (!next) continue;
    const [c, d, other] = next;
    const face = Math.sign(Math.cos(angle - other));
    for (const offset of [-2.8, 2.8, 0]) {
      const x0 = a / 10 - offset * v,
        z0 = -b / 10 - offset * u;
      const x1 = c / 10 - offset * Math.sin(other) * face,
        z1 = -d / 10 - offset * Math.cos(other) * face;
      const height = offset ? 29.68 : 24.08;
      const sag = distance * (offset ? .058 : .097);
      const point = (t) => [x0+(x1-x0)*t, height - sag*t*(1-t), z0+(z1-z0)*t];
      for (let i = 0; i < 6; i++) coordinates.push(...point(i / 6), ...point((i + 1) / 6));
    }
  }
  if (!coordinates.length) return;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(coordinates, 3));
  const cables = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({ color: 0x38342f, transparent: true, opacity: 0.68 }),
  );
  cables.name = name + " · illustrative spans on mapped poles";
  group.add(cables);
}

export function avenueLife(...args) {
  return finishNow(avenueLifeSteps(...args));
}

export function* avenueLifeSteps(group, streets, x, y, mats, mobile = false, square = false, overlap = 0) {
  // The source features already include the avenue bearing and support
  // points. Skip allocations when looking at a different part of Cambridge.
  const nearby = avenue.fixtures.filter(([kind, a, b]) => {
    const d2 = (a / 10 - x) ** 2 + (b / 10 - y) ** 2;
    // Keep the silhouette of an approaching intersection between blocks.
    const limit = kind === "signal" ? 610 : (mobile ? 310 : 420) + overlap;
    return d2 < limit * limit;
  });
  group.userData.avenueFixtures = nearby;
  if (!nearby.length) return;
  drawFurniture(group, nearby, x, y, mats, { avenue: true, mobile, overlap, main: "green", other: "red" });
  yield;
  const figures = selectFigures(x, y, mobile, overlap);
  // Share only the cars this block actually draws with the driving controls.
  group.userData.parkedCars = figures.cars.map(({ a, b, bearing, id }) =>
    ({ id, x: a, y: b, heading: Math.PI / 2 - bearing, size: 15.5, ...parkedFinish(id % 11 + 113) }));
  if (Math.hypot(x - 5062, y + 6849) < (mobile ? 236 : 360) + overlap) {
    // Small illustrative groups on opposite sides of the center stair rail.
    for (const [offset, stair, bearing, id] of [
      [-23, 6, 1.9, 16],
      [-20, 6, 4.9, 21],
      [12, 12, 0.4, 7],
      [17, 2, 3.51, 3],
      [26, 17, 3.52, 8],
      [-9, 0, 0.33, 9],
    ]) {
      const along = 40.375 + offset,
        out = 9.2 + ((stair + 0.5) * 18.5) / 18;
      figures.people.push({
        a: 5059.35 + 0.414 * along - 0.91 * out,
        b: -6807.56 - 0.91 * along - 0.414 * out,
        step: 10.6 * (1 - stair / 18) + 0.02,
        bearing,
        id,
      });
    }
  }
  yield* snapshot(group, figures, mobile, x, y, overlap);
  yield;
  station(group, x, y, mobile, square, overlap);
}
