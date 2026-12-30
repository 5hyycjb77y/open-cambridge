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

// Mean joint angles of recreational runners at three treadmill speeds (ft/s), in
// degrees every 4% of a stride from touchdown. Hip flexion is relative to the
// pelvis, knee flexion bends the heel back, and ankle flexion lifts the toe.
// Averaged from Fukuchi, Fukuchi and Duarte, "A public data set of running
// biomechanics" (2017), doi.org/10.6084/m9.figshare.4543435, CC BY 4.0.
export const runners = [
  { speed: 8.2, hip: [33, 32, 32, 31, 28, 24, 17, 10, 4, -1, -3, -3, -1, 2, 5, 10, 17, 26, 34, 40, 43, 43, 41, 38, 35],
    knee: [11, 18, 30, 40, 43, 41, 36, 29, 22, 16, 16, 21, 33, 47, 62, 76, 86, 92, 91, 85, 73, 57, 39, 22, 11],
    ankle: [3, 2, 6, 14, 19, 22, 22, 16, 6, -5, -14, -18, -19, -17, -15, -12, -8, -4, -1, 1, 2, 3, 3, 4, 4] },
  { speed: 11.5, hip: [38, 36, 36, 35, 31, 24, 15, 6, -1, -6, -7, -5, -3, 0, 4, 12, 22, 33, 42, 49, 52, 52, 50, 46, 42],
    knee: [11, 19, 31, 41, 44, 41, 34, 25, 17, 14, 18, 29, 44, 61, 77, 92, 102, 107, 104, 94, 80, 63, 43, 24, 13],
    ankle: [4, 1, 5, 13, 20, 23, 21, 12, -3, -16, -21, -21, -19, -18, -17, -13, -9, -5, -2, 0, 1, 2, 4, 5, 5] },
  { speed: 14.8, hip: [42, 39, 39, 37, 31, 22, 12, 1, -7, -10, -10, -8, -5, -2, 3, 13, 25, 38, 48, 55, 59, 60, 58, 53, 47],
    knee: [13, 20, 32, 42, 44, 40, 33, 23, 14, 13, 22, 37, 54, 71, 88, 103, 113, 116, 111, 101, 86, 68, 48, 29, 16],
    ankle: [2, -1, 3, 12, 20, 23, 18, 4, -13, -23, -24, -23, -22, -22, -20, -15, -11, -7, -5, -3, -2, 0, 3, 4, 3] },
];

// Two steps, in feet. Walkers and runners both lengthen their stride with speed
// far more than they quicken it. A runner takes 160 to 175 steps a minute.
export function strideLength(speed) {
  return speed < 5 ? 1.9 + 0.5 * speed : speed < 8.2 ? 4.4 + 0.547 * (speed - 5) : min(13, 6.15 + 0.62 * (speed - 8.2));
}

// 0 is a walk with a foot always down. 1 is a run with both feet in the air.
export const runBlend = (speed) => smooth((speed - 6) / 3);

export function gaitShape(speed, run = runBlend(speed)) {
  const stride = strideLength(speed);
  const duty = mix(0.6, mix(0.36, 0.305, clamp((speed - 11.5) / 3.3)), run);
  return { stride, duty, run, speed, ground: stride * duty };
}

// A smooth, repeating curve through evenly spaced samples.
function sample(list, u) {
  const n = list.length, x = (((u % 1) + 1) % 1) * n, i = Math.floor(x), t = x - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => list[(i + k + n) % n]);
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

// The measured leg at one moment of a stride: ankle position from the hip, and shoe pitch.
const PELVIS = 11, SHOE = 4; // forward tilt of the pelvis, and of the ankle's zero, in degrees
function measured(u, speed) {
  const k = clamp((speed - runners[0].speed) / 6.6) * 2, i = min(1, Math.floor(k)), rad = PI / 180;
  const angle = (joint) => mix(sample(runners[i][joint], u), sample(runners[i + 1][joint], u), k - i);
  const thigh = (angle("hip") - PELVIS) * rad, shin = thigh - angle("knee") * rad;
  return { a: shin + (angle("ankle") + SHOE) * rad, y: -BONE * (cos(thigh) + cos(shin)), f: BONE * (sin(thigh) + sin(shin)) };
}

// The lowest point of a pitched shoe, relative to its ankle.
const sole = (a) => min(-ANKLE * cos(a) + HEEL * sin(a), -ANKLE * cos(a) + 0.59 * sin(a) * (a < 0 ? 1 : 0));

// A whole running stride: the body rides on the planted leg and falls freely
// between steps. A planted shoe is then held to the ground at the body's speed.
const strides = new Map();
export function runStride(speed) {
  const key = Math.round(clamp(speed, 6, 16) * 5) / 5;
  if (strides.has(key)) return strides.get(key);
  const { duty, stride } = gaitShape(key, 1), n = 80, half = n / 2, leg = [], ride = [];
  for (let i = 0; i < n; i++) leg.push(measured(i / n, key));
  // Hip height over the planted foot, then an arc of free fall to the next step.
  const planted = Math.round(duty * n), stand = (i) => -(leg[i].y + sole(leg[i].a));
  const flight = half - planted, seconds = (flight / n) * (stride / key), rise = (32 * seconds * seconds) / 8;
  for (let i = 0; i < half; i++) {
    const t = (i - planted) / flight;
    ride.push(i <= planted ? stand(i) : mix(stand(planted), stand(0), t) + 4 * rise * t * (1 - t));
  }
  // Two harmonics keep the body's natural rise and fall without any jolts.
  const height = (u) => wave.reduce((h, [a, b], k) => h + a * cos(2 * tau * k * u) + b * sin(2 * tau * k * u), 0);
  const wave = [0, 1, 2].map((k) => [cos, sin].map((fn) =>
    (ride.reduce((sum, h, i) => sum + h * fn((tau * k * i) / half), 0) * (k ? 2 : 1)) / half));
  // Shift the stance so that it slides back past the hip at exactly the running speed.
  const middle = duty * 0.5, centre = measured(middle, key).f;
  const flat = (u) => {
    const x = u / duty, free = measured(u, key).a;
    const a = mix(free, 0, smooth(x / 0.22) * (1 - smooth((x - 0.42) / 0.3)));
    const pivot = a > 0 ? HEEL : BALL;
    return { a, y: -sole(a), f: centre - stride * (u - middle) + pivot - ANKLE * sin(a) - pivot * cos(a) };
  };
  const off = flat(duty), on = flat(0), end = measured(duty, key), start = measured(0, key);
  const foot = (u) => {
    if (u <= duty) return flat(u);
    const free = measured(u, key), v = (u - duty) / (1 - duty);
    // Let small corrections fade in and out, and the measured swing shows through.
    const leave = 1 - smooth(v / 0.45), meet = smooth((v - 0.5) / 0.5), y = free.y + height(u);
    return {
      a: free.a + leave * (off.a - end.a) + meet * (on.a - start.a),
      y: y + leave * (off.y - end.y - height(duty)) + meet * (on.y - start.y - height(0)),
      f: free.f + leave * (off.f - end.f) + meet * (on.f - start.f),
    };
  };
  const feet = [];
  for (let i = 0; i < n; i++) feet.push(foot(i / n));
  const at = (name) => feet.map((q) => q[name]);
  const lists = { a: at("a"), y: at("y"), f: at("f") };
  const result = { height, ground: stride * duty, foot: (u) => (u <= duty ? flat(u) : { a: sample(lists.a, u), y: sample(lists.y, u), f: sample(lists.f, u) }) };
  strides.set(key, result);
  return result;
}

// One ankle through a full cycle, relative to the hips. It begins at touchdown.
export function footPath(u, shape) {
  const { duty, run, speed } = shape;
  const w = walkStep(u, shape);
  if (!run) return w;
  // Between a walk and a run, a foot is planted for the time both agree on.
  const full = gaitShape(speed, 1), x = u / duty, v = (u - duty) / (1 - duty);
  const runner = runStride(speed), r = runner.foot(x < 1 ? x * full.duty : full.duty + v * (1 - full.duty));
  // Stretch the runner's shorter contact, so the shoe still moves back at body speed.
  const stretch = run * (runner.ground - shape.ground) * (x < 1 ? x - 0.5 : 0.5 - smooth(v));
  return { a: mix(w.a, r.a, run), y: mix(w.y, r.y, run), f: mix(w.f, r.f, run) + stretch, down: w.down };
}

function walkStep(u, { stride, duty, ground }) {
  const reach = ground * 0.465, strike = 0.3, push = -0.82;
  const planted = (x) => {
    // Heel, then flat, then ball of the foot. The ground contact moves back at body speed.
    const a = strike * (1 - smooth(x / 0.17)) + push * smooth((x - 0.56) / 0.44) ** 1.25;
    const pivot = a > 0 ? HEEL : BALL, flat = reach - ground * x;
    return { a, y: ANKLE * cos(a) - pivot * sin(a) + 0.17 * max(0, -sin(a)), f: flat + pivot - ANKLE * sin(a) - pivot * cos(a) };
  };
  if (u < duty) return { ...planted(u / duty), down: true };
  const v = (u - duty) / (1 - duty), from = planted(1), to = planted(0);
  // Leave and meet the ground at its own speed, which keeps the shoe from skating.
  const pull = -stride * (1 - duty) * 0.42, v2 = v * v, v3 = v2 * v;
  const f = (2 * v3 - 3 * v2 + 1) * from.f + (v3 - 2 * v2 + v) * pull + (3 * v2 - 2 * v3) * to.f + (v3 - v2) * pull;
  // The toe just clears the ground.
  const lift = 0.17 * sin(PI * v ** 0.8), fold = -0.12 * sin(PI * clamp(v / 0.62)) ** 2;
  return { a: mix(from.a, to.a, smooth(v * 1.5)) + fold, y: mix(from.y, to.y, smooth(v)) + lift, f, down: false };
}

// The hips ride as high as both legs allow at every moment of the cycle.
// A walk vaults over the straight leg. A run sinks onto it and springs off.
export function hipPath(shape) {
  const { duty, run, speed } = shape;
  const body = (u) => mix(2.955 + 0.085 * cos(2 * tau * (u - duty / 2)), run ? runStride(speed).height(u) : 0, run);
  let drop = 0;
  for (let i = 0; i < 80; i++) {
    const u = i / 80, { y, f } = footPath(u, shape);
    drop = min(drop, y + sqrt(max(0, LEG * LEG - f * f)) - body(u));
  }
  return (u) => body(u) + drop;
}

let cached = { key: "" };
function hips(shape) {
  const key = shape.speed.toFixed(2) + shape.run.toFixed(2);
  if (cached.key !== key) cached = { key, path: hipPath(shape) };
  return cached.path;
}

// A pedestrian keeps the same proportions, step length and shoulder swing
// when the camera crosses a detail boundary. Cache the 80-sample hip paths
// per template so drawing several people doesn't evict the visitor's path.
const pedestrians = new WeakMap();
export function posePedestrian(figure, seed, jog, distance, effort = 1, glance = 0) {
  let style = pedestrians.get(figure);
  if (!style) {
    const p = sin(3.71 * seed + 1.45), q = sin(5.31 * seed + .74);
    const speed = jog ? 9 + .65 * p : 4.28 + .50 * p;
    const shape = gaitShape(speed, jog ? 1 : 0);
    style = {
      shape, hips: hipPath(shape), phase: .5 + .5 * q, swing: 1 + .18 * q,
      posture: .024 * p, rest: .075 * sin(8.03 * seed + .8),
    };
    pedestrians.set(figure, style);
  }
  // Travel comes from actual distance along the route, including start
  // and stop ramps. Dividing by the person's height scale cancels the
  // scale that the merged street mesh will apply after posing.
  const step = distance / (style.shape.stride * figure.scale) + style.phase;
  const cycle = step - Math.floor(step);
  const time = distance / style.shape.speed + 4 * style.phase;
  const look = (jog ? .057 : .20) * sin(.97 * time + seed) * smooth(.5 + .5 * sin(.53 * time));
  poseWalker(figure.rig, { cycle, speed: style.shape.speed, effort, head: glance + look, time }, style);
}

// Quick closure followed by a slower reopening. Vary the interval and
// phase without random calls, so replaying the same moment is repeatable.
export function blinkAt(time) {
  const t = time % 13;
  const elapsed = t - (t < 5 ? 2.25 : t < 9 ? 6.87 : 10.16);
  if (elapsed < 0 || elapsed >= .198) return 0;
  return smooth(elapsed / .071) * (1 - smooth((elapsed - .081) / .117));
}

// gait: cycle 0..1, speed ft/s, effort 0 standing..1 moving, run 0..1, push
// (acceleration, -1..1), air 0..1, rise (1 leaving the ground, -1 landing),
// lead (the leg in front in a leap), land 0..1, head (yaw), time in seconds.
export function poseWalker(rig, gait, style) {
  const { cycle, speed, effort, push = 0, air = 0, rise = 0, lead = 1, land = 0, head = 0, time = 0 } = gait;
  const shape = style?.shape ?? gaitShape(max(speed, 1.2), gait.run), { run } = shape;
  const a = tau * cycle, e = effort, still = (1 - e) * (1 - air), breath = sin(time * 1.6) * still;
  const reach = smooth(-rise * 1.6); // legs stretch toward the landing
  const leap = clamp(speed / 9);
  const crouch = 0.42 * smooth(land) + 0.05 * push * push * e;
  let hipY = mix(STAND + breath * 0.008, (style?.hips ?? hips(shape))(cycle), e);
  hipY = mix(hipY, STAND - 0.05, air) - crouch;
  // Weight moves over the planted foot, more in a slow walk.
  const shift = cos(a - tau * shape.duty / 2);
  // In the wardrobe let one leg take the weight while a hand rests
  // at the opening of the opposite pocket. Leave the leash hand free.
  const pocket = gait.pocket ? still : 0;
  const sway = still * ((style?.rest ?? .033) + breath * .006) - .124 * pocket - e * (1 - air) * mix(.075, .025, run) * shift;
  // A glance starts in the neck. The rib cage follows a small share
  // of the turn while the legs keep following the route.
  const follow = .2 * head * (1 - air) * (1 - .5 * e);
  const twist = follow + .045 * pocket + mix(e * mix(.1, .23, run) * cos(a - .25), -lead * .16 * leap, air);
  const lean = -mix(0.012, mix(0.045, 0.15, run), e) - 0.1 * push * e - 0.22 * smooth(land) - 0.08 * air * (1 - reach) + breath * .004 + (style?.posture ?? 0) * (1 - air);
  rig.trunk(sway, hipY, 0, lean, twist);
  // The neck undoes most of the lean and twist to keep the eyes level.
  const nod = .013 * e * (1 - air) * sin(2 * a - 1.1) + .055 * smooth(land);
  rig.eyes?.(gait.blink ?? (blinkAt(time) * e), clamp(-head * .023, -.009, .009));
  rig.head(sway, hipY + 2.054 * cos(lean), .06 - 2.054 * sin(lean), lean * .35 - .02 + nod, twist * .25 + head - follow * .25);
  const thighs = [0, 0];
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, u = (cycle + 0.5 * i) % 1, t = tau * u;
    const step = footPath(u, shape), rest = { a: 0, y: ANKLE, f: s * (.075 + .135 * pocket) };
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
    // Interpolating measured ankle samples or easing a stride to rest
    // can dip the toe below the street. Lift the shoe before solving the knee.
    foot.y = max(foot.y, -sole(foot.a));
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
    // Momentum carries the wrist past the shoulder's change of direction.
    const back = (style?.swing ?? 1) * cos(t - .22);
    const forearm = cos(t - .48);
    let shoulder = mix(0.03 + s * 0.02, mix(0.04 - 0.36 * back, -0.34 - 0.52 * back, run), e);
    let elbow = mix(0.2, mix(0.3 - 0.13 * forearm, 1.72 - 0.26 * forearm, run), e);
    shoulder = mix(shoulder, mix(0.28, s === lead ? -0.75 : 1.0, leap) * (1 - 0.35 * reach), air) - 0.35 * smooth(land);
    elbow = mix(elbow, mix(0.7, 1.05, leap), air) + 0.3 * smooth(land);
    // A runner's hands cross slightly toward the chest.
    const drop = (1 - air) * e * mix(.032, .049, run) * s * shift + .04 * pocket * s;
    const x = sway + s * rig.armX * cos(twist), y = hipY + 1.414 * cos(lean) + breath * .012 + drop,
      z = -1.414 * sin(lean) + s * rig.armX * sin(twist);
    let inward = s * mix(.06, .28, run * e) * (1 - air) - s * .12 * air;
    let upperYaw = inward * .3;
    if (pocket && i === 1) {
      // Solve the elbow back from a fixed palm angle and the opening on
      // this pair of trousers. Wider shoulders need less outward bend.
      const at = .444 * rig.hip, f = .076, reach = .912 * sin(.58);
      const dx = at * cos(twist) - f * sin(twist) + reach * sin(.72) - (x - sway);
      const dz = at * sin(twist) + f * cos(twist) - reach * cos(.72) - z;
      const a = -Math.asin(min(.95, hypot(dx, dz) / .898));
      shoulder = mix(shoulder, a, pocket);
      elbow = mix(elbow, .58 - a, pocket);
      upperYaw = mix(upperYaw, atan2(dx, -dz), pocket);
      inward = mix(inward, .72, pocket);
    }
    rig.limbs[i].upper(x, y, z, shoulder, upperYaw);
    rig.limbs[i].arm(x - 0.898 * sin(shoulder) * sin(upperYaw), y - 0.898 * cos(shoulder),
      z + 0.898 * sin(shoulder) * cos(upperYaw), shoulder + elbow, inward);
  }
  rig.skirted?.(hipY, 0, max(...thighs) + 0.04, min(...thighs) - 0.04, twist * 0.5);
}
