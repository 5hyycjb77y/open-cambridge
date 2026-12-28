// One rowing stroke, worked out from the oar inward. Feet, in the boat's frame:
// [starboard, up from the water, toward the stern]. The oarlock pins are at 0
// along the boat and rowers face the stern.
//
// Oar angles at the catch and finish are the race means measured by Holt and
// others (2020). Knee and trunk angles at 18 strokes a minute are from a 2025
// study of national-level rowers. Layback is reduced from that ergometer study.
// Legs, then trunk, then arms is not scripted: the hips move only as far as
// straight arms need, so the order follows from the handle and the trunk.
// See river/README.md for the sources.
const { sin, cos, hypot, sqrt, min, max, PI } = Math;
const rad = PI / 180;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const ease = (v, a = 0, b = 1) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));
const mix = (a, b, t) => a + (b - a) * t;

export const BODY = { thigh: 1.48, shank: 1.45, trunk: 1.72, upper: 1.0, fore: 1.06, shoulder: 0.6, hip: 0.3 };
export const RIG = {
  scull: { pin: [2.62, 1.12], grip: 2.62, inboard: 2.89, outboard: 6.56, spoon: [1.45, 0.7], catch: -62, finish: 43.5 },
  sweep: { pin: [2.76, 1.16], grip: 3.46, inner: 2.2, inboard: 3.74, outboard: 8.6, spoon: [1.8, 0.82], catch: -48.8, finish: 33.2 },
};
export const KNEE = [56.3, 169];
export const TRUNK = [32.8, -24]; // Toward the stern at the catch, toward the bow at the finish.
const HIP_Y = 0.98,
  ANKLE_Y = 0.6;
const slide = (knee) => {
  const { thigh: a, shank: b } = BODY;
  return sqrt(a * a + b * b - 2 * a * b * cos(knee * rad) - (HIP_Y - ANKLE_Y) ** 2);
};
export const TRAVEL = slide(KNEE[1]) - slide(KNEE[0]);

// Share of the stroke spent on the drive. Crews shorten the recovery to raise the rate.
export const driveShare = (rate) => clamp(0.3 + (rate - 18) * 0.0085, 0.28, 0.5);

// Where the handle is through the stroke: 0 is the catch, `drive` the finish.
export function handle(phase, drive) {
  const p = ((phase % 1) + 1) % 1;
  if (p < drive) {
    const u = p / drive;
    // The handle picks up speed through the drive and is quickest past the middle.
    const g = u - sin(2 * PI * u) / (2 * PI) * 0.82 - 0.05 * sin(PI * u) ** 2;
    return { driving: true, u, sweep: clamp(g) };
  }
  const v = (p - drive) / (1 - drive);
  // Hands leave briskly, then the slide rolls up slowly toward the catch.
  const g = ease(v ** 0.86) * 0.72 + v * 0.28;
  return { driving: false, u: v, sweep: 1 - clamp(g) };
}

function bend(a, b, first, second, pole) {
  // Middle joint of a two-part limb, bent toward the pole direction.
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], far = hypot(...d) || 1e-6, reach = min(far, (first + second) * 0.9995);
  const along = (first * first - second * second + reach * reach) / (2 * reach), out = sqrt(max(0, first * first - along * along));
  const n = d.map((v) => v / far), k = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2];
  let p = pole.map((v, i) => v - n[i] * k);
  const l = hypot(...p) || 1;
  p = p.map((v) => v / l);
  return a.map((v, i) => v + n[i] * along + p[i] * out);
}

// kind is "scull", or a sweep rower whose oar is to "port" or "starboard".
// `push` is 0 to 1 as the crew leans to starboard to shove off a dock, `edge` the
// distance from the middle of the boat to where the hand holds on. `rest` is 1
// while the oars on that side lie on the dock, which stands a foot above the water.
export function pose(kind, phase, drive = driveShare(20), push = 0, edge = 2.9, rest = 0) {
  const scull = kind === "scull", rig = scull ? RIG.scull : RIG.sweep, h = handle(phase, drive);
  const theta = mix(rig.catch, rig.finish, h.sweep) * rad;
  // Trunk: carried forward from early in the slide, opened after the legs start.
  const swing = h.driving ? ease(h.u, 0.2, 0.9) : 1 - ease(h.u, 0.2, 0.62);
  const lean = mix(mix(TRUNK[0], TRUNK[1], swing), 6, push) * rad;

  // Blade height over the water: buried on the drive, clear and level on the recovery.
  const enter = h.driving ? ease(h.u, 0, 0.1) : ease(h.u, 0.93, 1) * 0.35;
  const leave = h.driving ? ease(h.u, 0.93, 1) * 0.45 : 1 - ease(h.u, 0, 0.1) * 0.55 - 0.45;
  const down = h.driving ? clamp(0.35 + enter * 0.65 - leave) : max(1 - 0.45 - ease(h.u, 0, 0.09) * 0.55, enter);
  const mid = rig.outboard - rig.spoon[0] / 2;
  const blade = mix(0.62, -0.24, down);
  const dip = (height) => Math.asin(clamp((rig.pin[1] - height) / mid, -1, 1));
  const tip = dip(blade), high = dip(mix(blade, 1.38, rest)), tipOf = (side) => (side > 0 ? high : tip);
  // Squared through the drive, feathered just after the release, squared again before the catch.
  const feather = h.driving ? 0 : ease(h.u, 0.03, 0.12) * (1 - ease(h.u, 0.66, 0.9));

  // A point on an oar, measured from its pin toward the handle. side is +1 for starboard.
  const onOar = (side, r) => [
    side * (rig.pin[0] - r * cos(theta) * cos(tipOf(side))),
    rig.pin[1] + r * sin(tipOf(side)),
    -r * sin(theta) * cos(tipOf(side)),
  ];
  const sides = scull ? [-1, 1] : [kind === "starboard" ? 1 : -1];
  // Left hand is at starboard, since rowers face the stern.
  const hands = {};
  if (scull) {
    // The left hand passes over and just ahead of the right.
    const cross = 1 - ease(Math.abs(theta), 0.1, 0.6);
    hands.left = onOar(1, rig.grip);
    hands.right = onOar(-1, rig.grip);
    hands.left[1] += 0.09 * cross;
    hands.right[1] -= 0.05 * cross;
    hands.left[2] += 0.1 * cross;
  } else {
    const side = sides[0], outer = onOar(side, rig.grip), inner = onOar(side, rig.inner);
    hands.left = side > 0 ? inner : outer;
    hands.right = side > 0 ? outer : inner;
  }
  // A sweep rower turns and leans out with the handle.
  const reach = 1 - h.sweep, side = scull ? 0 : sides[0];
  const yaw = side * (0.46 * reach + 0.06) * (1 - push);
  let roll = side * 0.13 * reach;
  const shoulders = (hip) => {
    const up = [sin(roll) * BODY.trunk, cos(lean) * cos(roll) * BODY.trunk, sin(lean) * BODY.trunk];
    const c = [hip[0] + up[0], hip[1] + up[1], hip[2] + up[2]];
    // Shoulder blades come forward at full reach.
    const give = 0.16 * (1 - swing);
    const at = (s) => [c[0] + s * BODY.shoulder * cos(yaw) * cos(roll), c[1] - 0.05 - s * BODY.shoulder * sin(roll), c[2] - s * BODY.shoulder * sin(yaw) + give];
    return { neck: c, left: at(1), right: at(-1) };
  };
  const arm = BODY.upper + BODY.fore;
  // How far toward the bow straight arms would hold the hips.
  const upright = shoulders([0, HIP_Y, 0]);
  const need = (["left", "right"]).map((n) => {
    const s = upright[n], g = hands[n], flat = arm * arm * 0.998 - (g[0] - s[0]) ** 2 - (g[1] - s[1]) ** 2;
    return g[2] - s[2] - sqrt(max(0.05, flat));
  });
  const ankleZ = 1.14, back = ankleZ - slide(KNEE[1]), front = ankleZ - slide(KNEE[0]);
  const hipZ = clamp(max(...need), back, front);
  // The hand on the dock leaves the slide where the other arm holds it.
  roll = mix(roll, 0.52, push);
  const hip = [0, HIP_Y, hipZ], s = shoulders(hip);
  if (push) {
    // The rower's left hand is on the dock side. It holds on until the arm is straight.
    const from = s.left, to = [edge, 1.16, from[2] + 0.12], d = to.map((v, i) => v - from[i]), k = min(1, (arm * 0.985) / hypot(...d));
    hands.left = hands.left.map((v, i) => mix(v, from[i] + d[i] * k, push));
    // Leaning away, the other hand slides along its handle as far as it must.
    const other = s.right, e = hands.right.map((v, i) => v - other[i]), hold = min(1, (arm * 0.985) / hypot(...e));
    hands.right = other.map((v, i) => v + e[i] * hold);
  }
  const legs = {}, arms = {};
  for (const [n, k] of [["left", 1], ["right", -1]]) {
    const top = [k * BODY.hip, HIP_Y, hipZ], foot = [k * 0.27, ANKLE_Y, ankleZ];
    legs[n] = { hip: top, knee: bend(top, foot, BODY.thigh, BODY.shank, [k * 0.12, 1, 0.1]), ankle: foot };
    arms[n] = { shoulder: s[n], elbow: bend(s[n], hands[n], BODY.upper, BODY.fore, [k * (scull ? 0.75 : 0.4), -0.75, -0.55]), hand: hands[n] };
  }
  return { driving: h.driving, sweep: h.sweep, theta, tip, tips: sides.map(tipOf), feather, blade, lean, yaw, roll, hip, neck: s.neck, legs, arms, need: Math.max(...need), sides };
}

// Shoving off, from sitting easy to the first catch. `out` is how far the boat has slid.
export function shove(kind, u, drive, out = 0) {
  const push = ease(u, 0.04, 0.24) * (1 - ease(u, 0.52, 0.72));
  return pose(kind, mix(SITTING, 1 - 1e-6, ease(u, 0.6, 1)), drive, push, 2.9 + out, 1 - ease(u, 0.55, 0.85));
}
export const SITTING = 0.62; // Sitting up after the finish, blades flat.

// How the hull gains and loses speed within a stroke, as a share of its mean.
// It is slowest just after the catch and quickest as the crew slides back.
export function surge(phase, drive) {
  const p = ((phase % 1) + 1) % 1;
  return -0.16 * cos(2 * PI * (p - 0.06)) - 0.05 * cos(4 * PI * (p - drive * 0.5));
}
// Its integral: how far the hull runs ahead of a steady boat, in strokes.
export function lead(phase, drive) {
  const at = (p) => -0.16 * sin(2 * PI * (p - 0.06)) / (2 * PI) - 0.05 * sin(4 * PI * (p - drive * 0.5)) / (4 * PI);
  return at(((phase % 1) + 1) % 1);
}
