// A free ride uses the Bike controls. The passenger camera is also used
// for walking and driving commutes, so check the actual mode on exit.
export function bikeExit(ride, active) {
  if (ride?.rider || ride?.trip?.mode === "bike") return "passenger";
  if (!ride && active) return "bike";
}

// Resolve the closest frame, rack or dock within five feet of the walker.
// The gap and facing score are in feet so other nearby vehicles can compete.
export function nearbyBike({ x, y }, yaw, riders, parked, stations, clear, path = []) {
  const east = Math.sin(yaw), north = Math.cos(yaw);
  let found;
  function check(source, point, rider) {
    const dx = point.x - x, dy = point.y - y;
    if (Math.abs(dx) > 9 || Math.abs(dy) > 9) return;
    const s = Math.sin(point.heading), c = Math.cos(point.heading);
    const end = Math.max(0, Math.abs(dx * s + dy * c) - 3);
    const side = Math.max(0, Math.abs(dx * c - dy * s) - 1);
    const gap = Math.hypot(end, side);
    if (gap > 5) return;
    const facing = (east * dx + north * dy) / (Math.hypot(dx, dy) || 1);
    const score = gap - 1.8 * facing;
    if (score >= (found?.score ?? Infinity) || !clear(x, y, dx, dy, rider?.ground ?? point.ground)) return;
    found = { source, point, rider, gap, score };
  }
  for (const dock of stations) check("station", dock);
  for (const rack of parked) check("rack", rack);
  for (const bike of path) check("path", bike);
  for (const o of riders) if (o.fade > 0) check("rider", o.pose, o);
  return found;
}
