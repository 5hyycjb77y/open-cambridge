// The physics of the quad a visitor rows. Pure and small, so it can be tested:
// feet, seconds and radians, with headings clockwise from grid north.
//
// Each drive gives the boat a push, and water drag grows with the square of the
// speed. That is why a boat only settles at a pace, surges inside a stroke and
// takes a dozen seconds to run down. The push and drag are set so that 20
// strokes a minute holds the pace the simulated quads row at in crews.mjs.
const { sin, cos, abs, exp, min, max, PI, sign, sqrt } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));

export const STEADY = 20, SPRINT = 32, BACK = 16;
const PACE = 14, DRAG = 0.0071, PUSH = (DRAG * PACE * PACE * 60) / STEADY; // ft/s gained in each stroke
export const REST = 0.62; // Sitting up after the finish, blades flat on the water.
const RAD = PI / 180;

export const createQuad = ({ at, heading }) => ({
  x: at[0], y: at[1], heading, speed: 0, turn: 0, phase: REST, rate: 0, pace: 0, strokes: 0, distance: 0, time: 0, mode: "rest",
});

// keys: { row, sprint, back, left, right }. drive is the share of a stroke spent pulling.
export function rowQuad(q, keys, dt, drive) {
  const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), slow = abs(q.speed) < 2;
  const mode = keys.row ? "row" : keys.back ? (q.speed > 1.5 ? "hold" : "back") : steer && slow ? "spin" : "rest";
  const wanted = { row: keys.sprint ? SPRINT : STEADY, back: BACK, spin: BACK, hold: 26, rest: 24 }[mode];
  // The first strokes are quick to take, and then the rate builds.
  let rate = q.rate < 14 ? 14 : q.rate;
  rate += clamp(wanted - rate, -9 * dt, 5 * dt);
  let { phase, strokes } = q, step = (rate / 60) * dt;
  if (mode === "back") step = -step;
  if (mode === "hold" || mode === "rest") {
    // Finish the stroke in hand, then sit still: blades buried to stop, or flat to glide.
    const goal = mode === "hold" ? drive * 0.55 : REST, left = (goal - phase + 1) % 1;
    if (left <= step || left > 1 - 1e-6) step = left > 1 - 1e-6 ? 0 : left;
  }
  const next = phase + step;
  if (mode === "row" && next >= 1) strokes++;
  phase = ((next % 1) + 1) % 1;
  const settled = step === 0;
  // The pull through the water, strongest in the middle of the drive.
  const pulling = phase < drive ? sin((PI * phase) / drive) * (PI / 2) : 0;
  const push = mode === "row" ? pulling * PUSH * (rate / 60) / drive : mode === "back" ? -pulling * PUSH * 0.24 * (rate / 60) / drive : 0;
  const brake = mode === "hold" && settled ? 2.2 + 0.3 * q.speed : 0;
  let speed = q.speed + push * dt;
  speed -= sign(speed) * min(abs(speed), (DRAG * speed * speed + 0.03 + brake) * dt);
  // A rudder bites harder with speed. At rest the crew pulls on one side instead.
  const most = (4 + 0.42 * min(abs(speed), 16)) * RAD, aim = steer * most * (mode === "back" ? -1 : 1);
  const turn = q.turn + (aim - q.turn) * (1 - exp(-dt / 0.8));
  const heading = q.heading + turn * dt, moved = speed * dt;
  return {
    ...q, mode, phase, strokes, speed, heading, turn: abs(turn) < 1e-5 ? 0 : turn, rate: settled ? 0 : rate,
    x: q.x + sin(heading) * moved, y: q.y + cos(heading) * moved,
    // Shown to the crew: an average over the last couple of strokes.
    pace: q.pace + (speed - q.pace) * (1 - exp(-dt / 2.4)),
    distance: q.distance + abs(moved), time: q.time + (abs(speed) > 0.2 ? dt : 0),
  };
}

// Rowers give pace as the time for 500 meters.
export function split(speed) {
  if (speed < 3) return "–:––";
  const s = Math.round(1640.42 / speed);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

// How far apart two boats are, as lines from bow to stern, and the way to move clear.
export function apart(a, la, b, lb) {
  let best = { gap: Infinity };
  const ends = (o, l) => [-1, -0.5, 0, 0.5, 1].map((k) => [o.x + (sin(o.heading) * l * k) / 2, o.y + (cos(o.heading) * l * k) / 2]);
  const near = (points, o, l, way) => {
    const ux = sin(o.heading), uy = cos(o.heading);
    for (const [x, y] of points) {
      const t = clamp((x - o.x) * ux + (y - o.y) * uy, -l / 2, l / 2), dx = x - o.x - ux * t, dy = y - o.y - uy * t, gap = sqrt(dx * dx + dy * dy);
      if (gap < best.gap) best = { gap, away: gap > 0.01 ? [(dx / gap) * way, (dy / gap) * way] : [uy * way, -ux * way] };
    }
  };
  near(ends(a, la), b, lb, 1);
  near(ends(b, lb), a, la, -1);
  return best;
}
