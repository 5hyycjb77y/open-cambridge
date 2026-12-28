// How the visitor's character walks, runs, stands and jumps. Feet are placed
// first and the hips and knees follow, so a planted shoe stays where it landed.
// Rig coordinates are [right, up, forward] in feet. A positive angle swings a
// limb forward and lifts a toe.
const { sin, cos, atan2, min, max, hypot, sqrt, PI } = Math;
const tau = 2 * PI;
const BONE = 1.407; // hip to knee, and knee to ankle
const ANKLE = 0.237, HEEL = -0.24, BALL = 0.42; // ankle height, and pivots along the shoe
const LEG = 2 * BONE - 0.004; // never lock the knee completely
const STAND = 3.04; // hip height at rest

const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));

// Two steps, in feet. People lengthen their stride with speed far more than
// they quicken it, from a stroll through a sprint.
export function strideLength(speed) {
  return speed < 5 ? 1.9 + 0.5 * speed : min(12, 4.4 + 0.52 * (speed - 5));
}

// 0 is a walk with a foot always down. 1 is a run with both feet in the air.
export const runBlend = (speed) => smooth((speed - 6) / 3);

export function gaitShape(speed, run = runBlend(speed)) {
  const stride = strideLength(speed);
  const duty = mix(0.6, clamp(2.75 / stride, 0.25, 0.4), run);
  return { stride, duty, run, ground: stride * duty };
}

// One ankle through a full cycle, relative to the hips. It begins at touchdown.
export function footPath(u, { stride, duty, run, ground }) {
  const reach = ground * mix(0.465, 0.44, run); // a runner lands closer beneath the body
  const strike = mix(0.3, 0.06, run), push = mix(-0.82, -0.98, run);
  const planted = (x) => {
    // Heel, then flat, then ball of the foot. The ground contact moves back at body speed.
    const land = strike * (1 - smooth(x / 0.17)),
      peel = push * smooth((x - mix(0.56, 0.46, run)) / (1 - mix(0.56, 0.46, run))) ** 1.25;
    const a = land + peel, pivot = a > 0 ? HEEL : BALL, flat = reach - ground * x;
    return { a, y: ANKLE * cos(a) - pivot * sin(a) + 0.17 * max(0, -sin(a)), f: flat + pivot - ANKLE * sin(a) - pivot * cos(a) };
  };
  if (u < duty) return { ...planted(u / duty), down: true };
  const v = (u - duty) / (1 - duty), from = planted(1), to = planted(0);
  // Leave and meet the ground at its own speed, which keeps the shoe from skating.
  const pull = -stride * (1 - duty) * mix(0.42, 0.3, run), v2 = v * v, v3 = v2 * v;
  const f = (2 * v3 - 3 * v2 + 1) * from.f + (v3 - 2 * v2 + v) * pull + (3 * v2 - 2 * v3) * to.f + (v3 - v2) * pull;
  // A walker's toe just clears the ground. A runner's heel folds up behind.
  const lift = mix(0.17, 0.62 + 0.085 * min(stride, 11), run) * sin(PI * v ** mix(0.8, 0.72, run)) ** mix(1, 1.25, run);
  const fold = mix(-0.12, -0.62, run) * sin(PI * clamp(v / 0.62)) ** 2;
  return { a: mix(from.a, to.a, smooth(v * mix(1.5, 1.12, run))) + fold, y: mix(from.y, to.y, smooth(v)) + lift, f, down: false };
}

// The hips ride as high as both legs allow at every moment of the cycle.
// A walk vaults over the straight leg. A run sinks onto it and springs off.
export function hipPath(shape) {
  const { duty, run } = shape, swing = mix(0.085, -0.13, run), middle = duty / 2;
  const wave = (u) => swing * cos(2 * tau * (u - middle));
  let level = mix(2.955, 2.84, run);
  for (let i = 0; i < 48; i++) {
    const u = i / 48, { y, f } = footPath(u, shape);
    if (Math.abs(f) < LEG) level = min(level, y + sqrt(LEG * LEG - f * f) - wave(u));
  }
  return (u) => level + wave(u);
}

let cached = { key: "" };
function hips(shape) {
  const key = shape.stride.toFixed(2) + shape.run.toFixed(2);
  if (cached.key !== key) cached = { key, path: hipPath(shape) };
  return cached.path;
}

// gait: cycle 0..1, speed ft/s, effort 0 standing..1 moving, run 0..1, push
// (acceleration, -1..1), air 0..1, rise (1 leaving the ground, -1 landing),
// lead (the leg in front in a leap), land 0..1, head (yaw), time in seconds.
export function poseWalker(rig, gait) {
  const { cycle, speed, effort, push = 0, air = 0, rise = 0, lead = 1, land = 0, head = 0, time = 0 } = gait;
  const shape = gaitShape(max(speed, 1.2), gait.run), { run } = shape;
  const a = tau * cycle, e = effort, still = (1 - e) * (1 - air), breath = sin(time * 1.6) * still;
  const reach = smooth(-rise * 1.6); // legs stretch toward the landing
  const leap = clamp(speed / 9);
  const crouch = 0.42 * smooth(land) + 0.05 * push * push * e;
  let hipY = mix(STAND + breath * 0.008, hips(shape)(cycle), e);
  hipY = mix(hipY, STAND - 0.05, air) - crouch;
  // Weight moves over the planted foot, more in a slow walk.
  const sway = e * (1 - air) * mix(0.075, 0.025, run) * -cos(a - tau * shape.duty / 2);
  const twist = mix(e * mix(0.1, 0.2, run) * cos(a - 0.25), -lead * 0.16 * leap, air);
  const lean = -mix(0.012, mix(0.045, 0.17, run), e) - 0.1 * push * e - 0.22 * smooth(land) - 0.08 * air * (1 - reach) + breath * 0.004;
  rig.trunk(sway, hipY, 0, lean, twist);
  // The neck undoes most of the lean and twist to keep the eyes level.
  rig.head(sway, hipY + 2.054 * cos(lean), 0.06 - 2.054 * sin(lean), lean * 0.35 - 0.02, twist * 0.25 + head);
  const thighs = [0, 0];
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, u = (cycle + 0.5 * i) % 1, t = tau * u;
    const step = footPath(u, shape), rest = { a: 0, y: ANKLE, f: s * 0.075 };
    let foot = { a: step.a * e, y: mix(rest.y, step.y, e), f: mix(rest.f, step.f, e) };
    if (air) {
      const front = s === lead;
      const fly = {
        a: mix(front ? -0.25 : mix(-0.55, -1.05, leap), 0.1, reach),
        y: mix(mix(0.62, front ? 1.0 : 1.12, leap), 0.27, reach),
        f: mix(mix(s * lead * 0.12, front ? 0.92 : -1.05, leap), front ? 0.3 : -0.2, reach),
      };
      foot = { a: mix(foot.a, fly.a, air), y: mix(foot.y, fly.y, air), f: mix(foot.f, fly.f, air) };
    }
    const hipX = sway + s * 0.225, footX = mix(s * 0.235, s * mix(0.16, 0.09, run), e * (1 - air));
    const dy = hipY - foot.y, span = min(hypot(dy, foot.f), 2 * BONE);
    const bend = Math.acos(min(1, span / (2 * BONE))), angle = atan2(foot.f, dy) + bend;
    thighs[i] = angle;
    rig.contacts[i] = foot.f + 0.1;
    rig.limbs[i].outer(hipX, hipY, 0, angle);
    rig.limbs[i].lower(mix(hipX, footX, 0.55), hipY - BONE * cos(angle), BONE * sin(angle), angle - 2 * bend);
    rig.limbs[i].foot(footX, foot.y, foot.f, foot.a);

    // Arms hang from the shoulders and swing against the legs. The elbow opens
    // behind the body and closes in front.
    const back = cos(t - 0.22);
    let shoulder = mix(0.03 + s * 0.02, mix(0.04 - 0.36 * back, -0.16 - 0.72 * back, run), e);
    let elbow = mix(0.2, mix(0.3 - 0.13 * back, 1.62 - 0.26 * back, run), e);
    shoulder = mix(shoulder, mix(0.28, s === lead ? -0.75 : 1.0, leap) * (1 - 0.35 * reach), air) - 0.35 * smooth(land);
    elbow = mix(elbow, mix(0.7, 1.05, leap), air) + 0.3 * smooth(land);
    // A runner's hands cross slightly toward the chest.
    const inward = -s * mix(0.06, 0.3, run * e) * (1 - air) + s * 0.12 * air;
    const x = sway + s * rig.armX * cos(twist), y = hipY + 1.414 * cos(lean) + breath * 0.012,
      z = -1.414 * sin(lean) + s * rig.armX * sin(twist);
    rig.limbs[i].upper(x, y, z, shoulder, inward * 0.3);
    rig.limbs[i].arm(x + 0.898 * sin(shoulder) * sin(inward * 0.3), y - 0.898 * cos(shoulder),
      z + 0.898 * sin(shoulder) * cos(inward * 0.3), shoulder + elbow, inward);
  }
  rig.skirted?.(hipY, 0, max(...thighs) + 0.04, min(...thighs) - 0.04, twist * 0.5);
}
