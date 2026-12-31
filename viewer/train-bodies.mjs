// Keep only pairs of consecutive, solid train poses near a driver. Neither
// clock jumps, feed replacements nor a stale drawing can sweep the street.
export function trainBodies() {
  let last = new Map(), next = new Map(), driver;
  const bodies = [];
  function begin(frame) {
    driver = frame;
    [last, next] = [next, last];
    next.clear();
    bodies.length = 0;
  }
  function add(key, x, y, z, heading, pitch, length, width, height) {
    if (!driver || Math.abs(x - driver.x) > 145 || Math.abs(y - driver.y) > 145) return;
    const old = last.get(key);
    const current = { x, y, z, heading, pitch, length, width, height };
    next.set(key, current);
    const dt = driver.dt;
    if (!old || !(dt > 0 && dt <= .1) || old.length !== length ||
        Math.hypot(x - old.x, y - old.y) > 135 * dt + .1 ||
        Math.abs(z - old.z) > 3 || Math.cos(heading - old.heading) < .98) return;
    bodies.push({ old, current });
  }
  return { begin, add, bodies };
}
