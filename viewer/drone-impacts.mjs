// Relative kinetic energy above a safe normal speed, in feet per second.
// These thresholds are game tuning. A sideways scrape and a head-on hit
// at the same cruising speed cause different damage.
export function impact(d, speed, landing = false) {
  const safe = landing ? 14 : 9, fatal = landing ? 27 : 55;
  if (speed <= safe || d.failed) return;
  const loss = 100 * (speed*speed - safe*safe) / (fatal*fatal - safe*safe);
  d.damage = Math.min(100, (d.damage ?? 0) + Math.ceil(loss));
  d.rise = null;
  if (d.damage === 100) {
    d.failed = true;
    d.landed = false;
    d.turn = 0;
  }
}

// The bridge ray sees stone arches and piers that a height field misses.
// Resolve the normal part of the motion, retaining speed along the surface.
// n points out of the face in the drone's east, north, up convention.
export function strikeBridge(before, d, [east, north, up]) {
  const penetration = (d.x-before.x)*east + (d.y-before.y)*north + (d.z-before.z)*up;
  if (penetration >= 0 || d.crashed || d.landed) return;
  d.x -= penetration*east;
  d.y -= penetration*north;
  d.z -= penetration*up;
  const speed = -(d.vx*east + d.vy*north + d.vz*up);
  const landing = up > .6 && d.vz < 0;
  impact(d, speed, landing);
  d.bumped = true;
  // Stone can intercept a descent before the surface underneath.
  if (d.splash) d.splash = false;
  if (landing) {
    d.vx = d.vy = d.vz = 0;
    d.crashed = !!d.failed;
    d.landed = !d.failed;
  } else if (speed > 0) {
    const impulse = speed * (speed > 9 ? 1.22 : 1);
    d.vx += impulse*east;
    d.vy += impulse*north;
    d.vz += impulse*up;
  }
}

export function crashLanding({home, homeYaw}) {
  return {pose: {at: home}, yaw: homeYaw, orbit: 0};
}
