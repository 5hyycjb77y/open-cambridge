// Ride the drawn vehicle, never another trip using the same bus or train.
// All coordinates are in the viewer's local feet. Heading is clockwise from north.
export function riding(target, vehicle) {
  return Boolean(target?.vehicleId && target.tripId && target.route &&
    target.vehicleId === vehicle.id && target.tripId === vehicle.tripId && target.route === vehicle.route);
}

export function rideHeading(yaw, heading, dt) {
  if (yaw == null) return heading;
  const turn = Math.atan2(Math.sin(heading - yaw), Math.cos(heading - yaw));
  return Math.abs(turn) < 0.001 ? yaw : yaw + turn * (1 - Math.exp(-5 * dt));
}

// Both kinds of automatic bike ride start behind the rider. A walking
// preference still applies on foot or in a car, except when following a resident.
export function tripSeat(mode, view, resident) {
  return mode !== "bike" && !resident && view === "first";
}

// Changing views recenters the camera.
export function setRiderView(cam, ride, seat = tripSeat("bike")) {
  ride.seat = seat;
  ride.orbit = ride.elevation = 0;
  cam.clearViewOffset();
}

// Keep the lead car in the open part of the screen, above the phone sheet or
// beside the desktop board. Pitch down for an X-ray and keep the eye above ground.
export function frameRide(cam, { pose, yaw, orbit, elevation, zoom, rail }, panel, width, height) {
  // lift is world Y at the vehicle base. A tunnel can be above sea level.
  const { at: [x, y], lift = 0, depth = 0 } = pose;
  const sheet = panel && panel.width > width * 0.6;
  const dx = panel && !sheet ? panel.right / 2 : 0;
  const dy = sheet ? Math.max(0, height - panel.top - 100) / 2 : 0;
  cam.setViewOffset(width, height, -dx, dy, width, height);
  const range = zoom * (rail ? 125 : 72) * (sheet ? 1.25 : 1);
  const pitch = Math.max(pose.service === "fire" ? 0.04 : 0.18, Math.min(1.48, (depth > 0 ? 1.22 : 0.56) + elevation));
  const back = Math.cos(pitch) * range;
  cam.position.set(
    x - Math.sin(yaw + orbit) * back,
    lift + depth + 6 + Math.sin(pitch) * range,
    -y + Math.cos(yaw + orbit) * back,
  );
  cam.lookAt(x, lift + 6, -y);
}

// Lower chase angle for the responder previews. Keep the vehicle in
// front of walls and trunks, then ease back to the requested zoom.
export function frameResponse(cam, ride, reach, width, height) {
  const [x, y] = ride.pose.at;
  const frame = (amount) => frameRide(cam, {
    ...ride, zoom: ride.zoom * .76 * amount, elevation: ride.elevation - .34,
  }, null, width, height);
  frame(1);
  const dx = cam.position.x - x, dy = -cam.position.z - y;
  const free = reach(x, y, dx, dy), last = ride.near ?? 1;
  ride.near = Math.min(free, last + (1 - last) * .05);
  // Avoid pushing the camera into the rear of the vehicle.
  const safety = ride.pose.service === "fire" ? 16 : 13;
  if (ride.near < .995) frame(Math.min(1, Math.max(safety / Math.hypot(dx, dy), ride.near)));
}

// How far along a line from (x, y, z) the view stays out of leaves, from 0 to 1. trees hold tenths of
// a foot. size(tree) gives a crown's radius, half height (tall) and middle (center) in feet.
export function createCrowns(trees, size) {
  const cell = 60, cells = new Map(), key = (i, j) => i + "/" + j;
  for (const tree of trees) {
    const k = key(Math.floor(tree[0] / 10 / cell), Math.floor(tree[1] / 10 / cell));
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push({ tree });
  }
  return (x, y, z, dx, dy, dz) => {
    const ci = Math.floor((x + dx / 2) / cell), cj = Math.floor((y + dy / 2) / cell);
    let free = 1;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const entry of cells.get(key(ci + i, cj + j)) ?? []) {
      const { radius, tall, center } = entry.size ??= size(entry.tree);
      // Where the line enters the crown. Branches reach past the average radius and hang below the base.
      const r = radius * 1.3 + 2, h = tall * 1.15 + 1;
      const ax = (x - entry.tree[0] / 10) / r, ay = (y - entry.tree[1] / 10) / r, az = (z - center) / h;
      const bx = dx / r, by = dy / r, bz = dz / h;
      const a = bx * bx + by * by + bz * bz, b = ax * bx + ay * by + az * bz, c = ax * ax + ay * ay + az * az - 1;
      const root = b * b - a * c;
      if (a === 0 || root <= 0) continue;
      const enter = (-b - Math.sqrt(root)) / a, leave = (-b + Math.sqrt(root)) / a;
      if (leave > 0 && enter < free) free = Math.max(0, enter);
    }
    return free;
  };
}

// Follow the car a visitor drives: farther back at speed, looking a little into a turn. Walls and
// trunks bring the camera in at once. Leaves here or just ahead bring it in, and so down, more gently.
export function frameChase(cam, ride, reach, leaves, width, height) {
  const { at: [x, y], lift = 0, heading = 0, mph = 0 } = ride.pose;
  const frame = (amount) => frameRide(cam, {
    ...ride, zoom: ride.zoom * 0.75 * (1 + (ride.pull ?? 0)) * amount, orbit: ride.orbit + (ride.into ?? 0), elevation: ride.elevation - 0.35,
  }, null, width, height);
  frame(1);
  const dx = cam.position.x - x, dy = -cam.position.z - y, dz = cam.position.y - lift - 6, last = ride.near ?? 1;
  const ahead = mph * 0.9, clear = Math.min(leaves(x, y, 6, dx, dy, dz),
    leaves(x + Math.sin(heading) * ahead, y + Math.cos(heading) * ahead, 6, dx, dy, dz));
  ride.near = Math.min(reach(x, y, dx, dy), last + (clear - last) * (clear < last ? 0.2 : 0.04));
  if (ride.near < 0.995) frame(Math.min(1, Math.max(15 / Math.hypot(dx, dy), ride.near)));
  // Still among leaves, as under a low tree: skip those between the camera and the car, but not the road.
  const ex = cam.position.x - x, ey = -cam.position.z - y, ez = cam.position.y - lift - 6;
  if (leaves(x, y, 6, ex, ey, ez) > 0.995) return;
  const flat = Math.hypot(ex, ey), half = cam.fov * Math.PI / 360;
  const road = (ez + 6) * Math.cos(half) / Math.sin(Math.min(1.5, Math.atan2(ez, flat) + half));
  cam.near = Math.max(cam.near, Math.min(road * 0.8, Math.hypot(flat, ez) - (ride.pose.size ?? 16) / 2 - 2));
  cam.updateProjectionMatrix();
}

// Follow the visitor's boat from astern, or look out from the bow seat. `duck`
// rises to 1 near a bridge and brings the camera down to pass under the arch.
export function frameBoat(cam, { pose, yaw, orbit, elevation, zoom, seat, duck }) {
  const { at: [x, y], lift, heading, reach } = pose, look = yaw + orbit;
  cam.clearViewOffset();
  if (seat) {
    const e = x + Math.sin(heading) * reach, n = y + Math.cos(heading) * reach, eye = lift + 3.7;
    cam.position.set(e, eye, -n);
    return cam.lookAt(e + Math.sin(look), eye + Math.tan(Math.max(-1, Math.min(1, elevation - 0.05))), -n - Math.cos(look));
  }
  const range = zoom * 72 * (1 - 0.12 * duck), pitch = Math.max(0.02, Math.min(1.4, (0.27 + elevation) * (1 - duck) + 0.05 * duck));
  const back = Math.cos(pitch) * range;
  cam.position.set(x - Math.sin(look) * back, lift + 3.4 + Math.sin(pitch) * range, -y + Math.cos(look) * back);
  cam.lookAt(x, lift + 3.4 + 1.6 * (1 - duck), -y);
}

// Look out from the driver's seat, left of the middle. Dragging turns the head.
export function seatRide(cam, { pose, yaw, orbit, elevation, eye }) {
  const { at: [x, y], lift = 0, climb = 0 } = pose, look = yaw + orbit;
  cam.clearViewOffset();
  cam.position.set(x - Math.cos(yaw) * 1.2, lift + eye, -(y + Math.sin(yaw) * 1.2));
  const tilt = Math.max(-1, Math.min(1, elevation + climb * Math.cos(orbit) - 0.03));
  cam.lookAt(cam.position.x + Math.sin(look), cam.position.y + Math.tan(tilt), cam.position.z - Math.cos(look));
}
