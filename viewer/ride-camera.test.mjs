import test from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { frameResponse, frameRide, rideHeading, riding, setRiderView, tripSeat } from "./ride-camera.js";

test("an actual vehicle, trip and route are all required", () => {
  const target = { vehicleId: "bus", tripId: "trip", route: "70" };
  const vehicle = { id: "bus", tripId: "trip", route: "70" };
  assert.equal(riding(target, vehicle), true);
  for (const field of ["id", "tripId", "route"]) {
    assert.equal(riding(target, { ...vehicle, [field]: "other" }), false);
  }
  assert.equal(riding({}, {}), false);
  assert.equal(riding(undefined, vehicle), false);
});

test("a ride eases across north by the shorter turn", () => {
  assert.equal(rideHeading(null, 1.2, 0), 1.2);
  const yaw = rideHeading(-Math.PI + 0.1, Math.PI - 0.1, 0.1);
  assert.ok(yaw < -Math.PI + 0.1 && yaw > -Math.PI - 0.1);
});

test("automatic bike trips ignore the walking view without changing other commutes", () => {
  for (const view of ["first", "third"]) {
    assert.equal(tripSeat("bike", view), false);
    for (const mode of ["walk", "drive"]) {
      assert.equal(tripSeat(mode, view), view === "first");
      assert.equal(tripSeat(mode, view, { id: 1 }), false);
    }
  }
});

test("each bike ride starts behind the rider and can switch views without losing zoom", () => {
  const camera = new PerspectiveCamera(), ride = { zoom: 1.2 };
  camera.setViewOffset(800, 600, 45, 20, 800, 600);
  setRiderView(camera, ride);
  assert.deepEqual(ride, { seat: false, orbit: 0, elevation: 0, zoom: 1.2 });
  assert.equal(camera.view.enabled, false);
  ride.orbit = 1;
  ride.elevation = 0.4;
  setRiderView(camera, ride, !ride.seat);
  assert.deepEqual(ride, { seat: true, orbit: 0, elevation: 0, zoom: 1.2 });
  setRiderView(camera, ride, !ride.seat);
  assert.equal(ride.seat, false);
  setRiderView(camera, ride, true);
  setRiderView(camera, ride); // A new ride after an explicit switch.
  assert.equal(ride.seat, false);
});

test("camera frames the drawn center in the visible canvas for bus, elevated and underground rides", () => {
  for (const [width, height, panel] of [[1240, 880, { right: 376, width: 360 }], [390, 844, { top: 510, width: 366 }]]) {
    for (const [lift, depth] of [[-120, 120], [37, 45], [0, 0], [32, 0]]) {
      const camera = new PerspectiveCamera(66, width / height, 0.35, 1450);
      const ride = { pose: { at: [900, 325], lift, depth }, yaw: 0, orbit: 0, elevation: 0, zoom: 1, rail: !!lift };
      frameRide(camera, ride, panel, width, height);
      assert.ok(camera.position.y > lift + depth, "camera above ground and rail");
      assert.ok(camera.position.z > -325, "behind the northbound vehicle");
      if (ride.rail) assert.equal(camera.position.z + 325 < 60, depth > 0, "only tunnels use the steeper view");
      camera.updateMatrixWorld();
      const center = new Vector3(900, lift + 6, -325).project(camera);
      const x = (1 + center.x) * width / 2, y = (1 - center.y) * height / 2;
      assert.ok(Math.abs(x - (width + (panel.right || 0)) / 2) < 1e-6);
      assert.ok(Math.abs(y - (panel.top ? panel.top + 100 : height) / 2) < 1e-6);
      assert.ok(center.z > -1 && center.z < 1);
    }
  }
});

test("Responder camera stays lower than transit framing and avoids a trunk on the chase line", () => {
  const camera = new PerspectiveCamera();
  const ride = { pose: { at: [0,0], lift: 0, service: "fire" }, yaw: 0, orbit: 0, elevation: 0, zoom: .55 };
  frameResponse(camera, ride, () => 1, 1200, 800);
  const full = camera.position.z;
  assert.ok(full > 25 && camera.position.y < 14);
  // The engine preview looks back under the Chestnut Street canopy.
  const preview = new PerspectiveCamera();
  frameResponse(preview, { ...ride, orbit: 2.91, elevation: -.18 }, () => 1, 1200, 800);
  assert.ok(preview.position.z < -25 && preview.position.y > 6 && preview.position.y < 8);
  frameResponse(camera, ride, () => .7, 1200, 800);
  const close = camera.position.z;
  assert.ok(close < full * .71 && close > 15);
  frameResponse(camera, ride, () => 1, 1200, 800);
  assert.ok(camera.position.z > close && camera.position.z < full);
});
