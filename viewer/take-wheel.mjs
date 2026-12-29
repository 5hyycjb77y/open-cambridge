// Drive a car yourself on Cambridge streets with the Charles Circuit's own driving.
// circuit-race.mjs decides speed, braking, boost and how fast the wheel turns. The race follows
// a fixed course, so this file adds what open streets need: heading, reverse, curbs and other cars.
// Positions are local feet, headings clockwise from north in radians.
import { advance, newRace } from "./circuit-race.mjs";

const CRUISE = 40 * 1.467, FAST = 60 * 1.467; // ft/s, 40 mph, or 60 with boost, so the city can load ahead of the car
const BUMP = 0.38; // the speed a curb takes when hit head on. A glancing touch takes less
const REVERSE = 11, CELL = 120, WIDTH = 6.6;
const { sin, cos, abs, min, max, hypot, sign } = Math;

// How far a car's middle may be from each street's center line.
export function roadway(streets) {
  const cells = new Map(), key = (i, j) => i + "," + j;
  for (const s of streets) {
    const half = max(s.parked + 1, s.lane + 4);
    for (let i = 1; i < s.points.length; i++) {
      const [ax, ay] = s.points[i - 1], [bx, by] = s.points[i], part = { ax, ay, dx: bx - ax, dy: by - ay, half }, pad = half + 45;
      for (let u = Math.floor((min(ax, bx) - pad) / CELL); u <= (max(ax, bx) + pad) / CELL; u++)
        for (let v = Math.floor((min(ay, by) - pad) / CELL); v <= (max(ay, by) + pad) / CELL; v++)
          (cells.get(key(u, v)) ?? cells.set(key(u, v), []).get(key(u, v))).push(part);
    }
  }
  // Feet past the nearest curb, below zero on the road, and the way back to the street.
  return (x, y) => {
    let best = null;
    for (const p of cells.get(key(Math.floor(x / CELL), Math.floor(y / CELL))) ?? []) {
      const t = max(0, min(1, ((x - p.ax) * p.dx + (y - p.ay) * p.dy) / (p.dx ** 2 + p.dy ** 2 || 1)));
      const ox = x - p.ax - t * p.dx, oy = y - p.ay - t * p.dy, far = hypot(ox, oy), over = far - p.half;
      if (!best || over < best.over) best = { over, nx: ox / (far || 1), ny: oy / (far || 1) };
    }
    return best;
  };
}

// Whether a point is on the City's mapped road surface. roads and islands are Walk's outlines:
// lists of rings, each a flat list of tenths of a foot.
export function pavement({ roads, islands }) {
  const cells = new Map(), key = (i, j) => i + "," + j;
  for (const [solid, list] of [[true, roads], [false, islands]]) for (const rings of list) {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < rings[0].length; i += 2) {
      x0 = min(x0, rings[0][i] / 10); x1 = max(x1, rings[0][i] / 10);
      y0 = min(y0, rings[0][i + 1] / 10); y1 = max(y1, rings[0][i + 1] / 10);
    }
    const part = { solid, rings, box: [x0, y0, x1, y1] };
    for (let u = Math.floor(x0 / CELL); u <= x1 / CELL; u++) for (let v = Math.floor(y0 / CELL); v <= y1 / CELL; v++)
      (cells.get(key(u, v)) ?? cells.set(key(u, v), []).get(key(u, v))).push(part);
  }
  const covers = ({ rings, box }, x, y) => {
    if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) return false;
    let odd = false;
    for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const ay = r[j + 1] / 10, by = r[i + 1] / 10;
      if (ay > y !== by > y && x < r[j] / 10 + ((r[i] - r[j]) / 10) * (y - ay) / (by - ay)) odd = !odd;
    }
    return odd;
  };
  return (x, y) => {
    let on = false;
    for (const part of cells.get(key(Math.floor(x / CELL), Math.floor(y / CELL))) ?? []) {
      if ((part.solid && on) || !covers(part, x, y)) continue;
      if (!part.solid) return false;
      on = true;
    }
    return on;
  };
}

export function takeWheel({ x, y, heading }, speed, size) {
  const car = { x, y, heading, size, back: 0, hit: 0, bumped: false, rolled: 0, braking: false, steer: 0, speed, charge: 0.75 };
  // A straight, endless course. Curbs are handled here, in the city's own coordinates.
  car.race = newRace({ length: 1e9, sample: () => ({ bend: 0, left: 1e9, right: 1e9, limit: car.race.boost ? FAST : CRUISE, target: FAST }) });
  car.race.racers.length = 1;
  car.race.player.speed = max(0, speed);
  return car;
}

// How fast a curb turns the car to run along it, in radians a second. x, y points across the curb.
const along = (x, y, heading, v) => (x * cos(heading) - y * sin(heading)) * sign(v) * min(1, abs(v) / 15) * 0.9;

const circles = ({ x, y, heading, size }) => [-0.32, 0, 0.32].map((k) => [x + sin(heading) * size * k, y + cos(heading) * size * k]);

// input is {gas, brake, left, right, boost}. steer, from -1 to 1, turns by degrees, and pace in ft/s
// replaces the usual top speed and pulls away gently, for a car that drives on by itself. others are {x, y, heading, size}.
// paved(x, y) finds the real curb. road keeps the car on a street where none is mapped, as on bridges.
export function drive(car, input, seconds, road, others = [], paved = null) {
  car.bumped = false;
  const steps = max(1, Math.ceil(seconds * 60)), dt = seconds / steps, me = car.race.player;
  const near = others.filter((o) => hypot(o.x - car.x, o.y - car.y) < 60 + seconds * FAST);
  for (let n = 0; n < steps && dt > 0; n++) {
    const reversing = input.brake && !input.gas && me.speed < 0.5;
    car.back = reversing ? min(REVERSE, car.back + 9 * dt) : max(0, car.back - 24 * dt);
    const previous = me.speed;
    advance(car.race, { ...input, gas: input.gas && !car.back }, dt);
    // Circuit assists allow a little overspeed. Here the street limits are
    // actual caps. Bleed boost speed off smoothly on release.
    const { pace } = input, top = pace ?? (car.race.boost ? FAST : CRUISE);
    me.speed = min(me.speed, max(top, previous - (pace ? 14 : 35) * dt), pace ? previous + 17 * dt : Infinity);
    me.offset = me.side = 0;
    const v = me.speed - car.back;
    // Tight at walking pace, and limited by grip as the car speeds up.
    car.heading += me.steer * sign(v) * min(abs(v) / 20, 27 / max(abs(v), 1)) * dt;
    car.x += sin(car.heading) * v * dt;
    car.y += cos(car.heading) * v * dt;
    car.rolled += v * dt;
    car.hit = max(0, car.hit - dt);

    const edge = road(car.x, car.y);
    if (edge?.over > 0) {
      car.x -= edge.nx * edge.over;
      car.y -= edge.ny * edge.over;
      // The race's own bump: lose speed once, then slide along.
      const into = abs(sin(car.heading) * edge.nx + cos(car.heading) * edge.ny);
      if (car.hit === 0 && me.speed > 24 && into > 0.2) {
        me.speed *= 1 - BUMP * into;
        car.hit = 0.48;
        car.bumped = true;
      } else me.speed = max(0, me.speed - into * 60 * dt);
      car.heading -= along(edge.nx, edge.ny, car.heading, v) * dt;
    }
    if (paved?.(car.x, car.y)) {
      // Each wheel past the curb pushes the car back the other way.
      let px = 0, py = 0;
      const s = sin(car.heading), c = cos(car.heading);
      for (const along of [-0.36, 0.36]) for (const side of [-2.9, 2.9]) {
        const wx = s * along * car.size + c * side, wy = c * along * car.size - s * side;
        if (!paved(car.x + wx, car.y + wy)) { px -= wx; py -= wy; }
      }
      const push = hypot(px, py);
      if (push) {
        const by = min(0.8, abs(v) * dt * 1.1 + 0.02), head = -(px * s + py * c) / push * sign(v);
        car.x += (px / push) * by;
        car.y += (py / push) * by;
        car.heading += along(px / push, py / push, car.heading, v) * dt;
        if (car.hit === 0 && me.speed > 24 && head > 0.2) {
          me.speed *= 1 - BUMP * head;
          car.hit = 0.48;
          car.bumped = true;
        } else if (head > 0.5) { me.speed *= 1 - 3 * dt; car.back *= 1 - 3 * dt; }
      }
    }
    for (const o of near) for (const [ox, oy] of circles(o)) for (const [cx, cy] of circles(car)) {
      const gap = hypot(cx - ox, cy - oy);
      if (gap >= WIDTH) continue;
      const nx = (cx - ox) / (gap || 1), ny = (cy - oy) / (gap || 1);
      car.x += nx * (WIDTH - gap);
      car.y += ny * (WIDTH - gap);
      const closing = -(sin(car.heading) * nx + cos(car.heading) * ny) * sign(v);
      if (closing <= 0.2) continue;
      if (abs(v) > 6 && car.hit === 0) { car.bumped = true; car.hit = 0.48; }
      me.speed *= 1 - 0.92 * closing;
      car.back *= 1 - 0.92 * closing;
    }
  }
  car.speed = me.speed - car.back;
  car.steer = me.steer;
  car.braking = !!input.brake && !car.back;
  car.charge = car.race.charge;
  return car;
}
