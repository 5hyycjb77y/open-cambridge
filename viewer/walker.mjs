// The visitor's own character: how it moves, how the camera follows it, and
// what it wears. Coordinates are local east/north feet. Yaw and heading run
// clockwise from grid north, matching the Walk camera.
import { strideLength } from "./walker-gait.mjs";

export const RANGE = 13.5; // ft from the character to the camera on open ground
export const SHOULDER = 1.3;
const NEAREST = 2.6; // ft. Closer than this the character would fill the view.
const FAR = 30; // ft in one frame is a new place, not a step
const KEY = "open-cambridge-walker-v1";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (x) => x * x * (3 - 2 * x);

// [name, color]. Every choice is open to every character. Add new ones at the
// end of a list, because a character link stores positions.
const skins = [["Porcelain", 0xf0cdb0], ["Light", 0xe7bb98], ["Peach", 0xd9a47c], ["Tan", 0xc78961],
  ["Brown", 0x996849], ["Deep brown", 0x75452f], ["Dark", 0x523122]];
const hairColors = [["Black", 0x211f22], ["Dark brown", 0x382621], ["Brown", 0x5e3a22], ["Auburn", 0x8a4527],
  ["Blond", 0xc79a5b], ["Gray", 0x8f8d8a], ["White", 0xdcd8d0], ["Pink", 0xc4668a], ["Blue", 0x3b6a96]];
const cloth = [["Charcoal", 0x33383d], ["Navy", 0x263752], ["Denim", 0x3f5c7e], ["River blue", 0x397c8e],
  ["Pine", 0x2f6b57], ["Olive", 0x66704a], ["Crimson", 0xa02c38], ["Coral", 0xe2694c], ["Marigold", 0xe0a63a],
  ["Plum", 0x6f4766], ["Sand", 0xbfae8c], ["Cream", 0xe6e3d9], ["Forest", 0x545a46]];
const shoes = [["Cream", 0xe6e3d9], ["Black", 0x1e2228], ["Leather", 0x7e5946], ["Navy", 0x343e5c],
  ["Red", 0xb5433a], ["Green", 0x3f7f62], ["Tan leather", 0x9c6136]];

export const dogOptions = [["none","No dog"],["lab","Black Lab"],["golden","Golden retriever"],
  ["doodle","Goldendoodle"],["corgi","Corgi"],["pitbull","Pit bull · Badger"]];

const outfit = [
  { key: "body", label: "Gender", options: [["woman", "Woman"], ["man", "Man"], ["nonbinary", "Nonbinary"]] },
  { key: "skin", label: "Skin", colors: skins },
  { key: "hair", label: "Hair", options: [["short", "Short"], ["long", "Long"], ["ponytail", "Ponytail"],
    ["bun", "Bun"], ["curly", "Curly"], ["shaved", "Shaved"], ["crop", "Cropped"]] },
  { key: "hairColor", label: "Hair color", colors: hairColors },
  { key: "top", label: "Top", options: [["jacket", "Jacket"], ["hoodie", "Hoodie"], ["tee", "T-shirt"], ["polo", "Long-sleeve polo"]] },
  { key: "topColor", label: "Top color", colors: cloth },
  { key: "bottom", label: "Bottoms", options: [["trousers", "Trousers"], ["shorts", "Shorts"], ["skirt", "Skirt"]] },
  { key: "bottomColor", label: "Bottoms color", colors: cloth },
  { key: "shoes", label: "Shoes", colors: shoes },
  { key: "hat", label: "Hat", options: [["none", "None"], ["cap", "Cap"], ["beanie", "Beanie"]] },
  { key: "glasses", label: "Glasses", options: [["none", "None"], ["glasses", "Glasses"], ["sunglasses", "Sunglasses"]] },
  { key: "extras", label: "Extras", toggles: [["backpack", "Backpack"], ["scarf", "Scarf"],
    ["headphones", "Headphones"], ["beard", "Beard"], ["belt", "Belt"], ["smile", "Smile"]] },
  { key: "extraColor", label: "Accessory color", colors: cloth },
];

export const choices = [
  ...outfit,
  { key: "dog", label: "Walk with a dog", options: dogOptions },
];

// The first link field combines these with the original three body
// choices. Keep each list in this order for saved looks and room messages.
const builds = { key: "build", label: "Build", options: [
  ["regular", "Regular"], ["slim", "Slim"], ["broad", "Broad"], ["full", "Full"],
] };
const faces = { key: "face", label: "Face shape", options: [
  ["classic", "Classic"], ["oval", "Oval"], ["round", "Round"], ["square", "Square"],
] };
export const wardrobeChoices = [choices[0], builds, faces, ...choices.slice(1)];

export const defaultLook = Object.freeze({
  body: "nonbinary", build: "regular", face: "classic", skin: 0xc78961, hair: "short", hairColor: 0x382621,
  top: "hoodie", topColor: 0x2f6b57, bottom: "trousers", bottomColor: 0x263752, shoes: 0xe6e3d9,
  hat: "none", glasses: "none", extraColor: 0xe0a63a,
  dog: "none", backpack: true, scarf: false, headphones: false, beard: false, belt: false, smile: false,
});

// Saved settings can be old or edited by hand. Keep only choices that exist.
export function readLook(saved) {
  const look = { ...defaultLook };
  if (!saved || typeof saved !== "object") return look;
  for (const { key, options, colors, toggles } of wardrobeChoices) {
    if (toggles) {
      for (const [name] of toggles) if (typeof saved[name] === "boolean") look[name] = saved[name];
    } else if (options ? options.some(([v]) => v === saved[key]) : colors.some(([, c]) => c === saved[key]))
      look[key] = saved[key];
  }
  return look;
}

export function randomLook(random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)], look = {};
  for (const { key, options, colors, toggles } of wardrobeChoices) {
    if (toggles) for (const [name] of toggles) look[name] = random() < 0.3;
    else look[key] = options ? pick(options)[0] : pick(colors)[1];
  }
  // Leave room for a bright layer, with mostly neutral shoes and trousers.
  if (random() < .75) look.hairColor = pick(hairColors.slice(0, 5))[1];
  if (random() < 0.75) look.bottomColor = pick([0x263752, 0x33383d, 0x3f5c7e, 0xbfae8c, 0x545a46]);
  if (random() < 0.7) look.shoes = pick([0xe6e3d9, 0x1e2228, 0x7e5946, 0x9c6136]);
  if (random() < 0.65) look.hat = "none";
  if (random() < 0.60) look.glasses = "none";
  if (look.top === "polo") {
    look.scarf = false;
    look.belt = true;
  }
  look.dog = "none"; // Adopting a companion is an explicit choice.
  if (look.body === "woman") look.beard = false;
  return look;
}

// A look as a short link value, such as 0.3.1.0.2.4.0.2.0.0.1.1.8. It carries a
// character to another browser, where it is saved like any other choice.
// Keep the original 13 fields for rooms and for links without a dog.
export function writeCharacter(look, { includeDog = true } = {}) {
  const fields = includeDog && look.dog && look.dog !== "none" ? choices : outfit;
  // Values 0..2 retain their old meaning. Even a custom profile fits
  // in the room protocol's existing two decimal digits.
  const index = field => Math.max(0, field.options.findIndex(([v]) => v === look[field.key]));
  const body = index(outfit[0]) + 3 * index(builds) + 12 * index(faces);
  return fields.map(({ key, options, colors, toggles }) => key === "body" ? body : toggles
    ? toggles.reduce((n, [name], i) => n + (look[name] ? 2 ** i : 0), 0)
    : options ? options.findIndex(([v]) => v === look[key]) : colors.findIndex(([, c]) => c === look[key])).join(".");
}
export function readCharacter(text) {
  if (typeof text !== "string" || !/^\d+(\.\d+)*$/.test(text)) return null;
  const n = text.split(".").map(Number);
  if (!n.every(Number.isSafeInteger)) return null;
  if (n.length === outfit.length) n.push(0); // Links predating the companion field.
  if (n.length !== choices.length) return null;
  const look = {};
  if (n[0] < 48) {
    look.build = builds.options[Math.floor(n[0] / 3) % 4][0];
    look.face = faces.options[Math.floor(n[0] / 12)][0];
    n[0] %= 3;
  }
  choices.forEach(({ key, options, colors, toggles }, i) => {
    if (toggles) toggles.forEach(([name], bit) => (look[name] = Math.floor(n[i] / 2 ** bit) % 2 === 1));
    else look[key] = options ? options[n[i]]?.[0] : colors[n[i]]?.[1];
  });
  return readLook(look);
}

// Kept only in this browser. Private windows may refuse storage. A first visit
// gets a random character, which stays until the visitor changes it.
export function loadWalker(storage, params = new URLSearchParams()) {
  let saved = {};
  try {
    saved = JSON.parse(storage().getItem(KEY)) ?? {};
  } catch {}
  const asked = params.get("view");
  const view = ["first", "third"].includes(asked) ? asked : saved.view === "first" ? "first" : "third";
  const look = readCharacter(params.get("character")) ?? (saved.look ? readLook(saved.look) : randomLook());
  return { view, look };
}

export function saveWalker(storage, { view, look }) {
  try {
    storage().setItem(KEY, JSON.stringify({ view, look }));
  } catch {}
}

// A new arrival faces the way the camera does until it moves or the visitor looks around.
export const createMotion = () => ({
  arriving: true, x: null, y: null, heading: 0, cycle: 0, speed: 0, effort: 0, push: 0, range: RANGE, time: 0,
  drive: 0, keyed: false, steering: false, way: 0, // the speed and direction asked for by held keys
  feet: null, rise: 0, vault: null, air: 0, lead: 1, land: 0, // a jump, with the feet's height while off the ground
  px: null, py: null, eye: null, // the point the camera follows
});

// Advance the character to where the visitor now stands. Returns the next
// state and whether anything still needs to be drawn.
export function stepMotion(m, { x, y, yaw, dt }) {
  const dx = x - m.x, dy = y - m.y, moved = m.x === null ? Infinity : Math.hypot(dx, dy);
  if (moved > FAR) return { ...createMotion(), x, y, heading: yaw, active: true };
  if (m.arriving) return { ...m, x, y, heading: yaw, active: moved > 0 || m.heading !== yaw };
  if (!(dt > 0)) return { ...m, active: false };
  const speed = near(m.speed, Math.min(moved / dt, 90), 18, dt);
  let { heading } = m;
  if (moved > 0.005 && !m.steering) {
    // Guided walks and the scroll wheel turn the character along its path.
    const way = Math.atan2(dx, dy), turn = wrap(way - heading);
    heading = Math.abs(turn) < 0.002 ? way : heading + turn * (1 - Math.exp(-9 * dt));
  }
  const effort = near(m.effort, smooth(clamp(speed / 1.8)), 16, dt);
  const push = near(m.push, clamp((speed - m.speed) / dt / 22, -1, 1), 7, dt);
  const grounded = m.feet === null;
  const air = near(m.air, grounded ? 0 : 1, grounded ? 16 : 13, dt), land = near(m.land, 0, 6.5, dt);
  // Steps lengthen with speed. The fastest travel settings outpace any legs.
  const turnover = Math.min(speed / strideLength(speed), 1.9) * (grounded ? 1 : 0.2);
  return {
    ...m, x, y, heading, speed, effort, push, air, land, time: m.time + dt, cycle: (m.cycle + turnover * dt) % 1,
    active: moved > 0.0001 || !grounded || speed + effort + air + land > 0 || heading !== m.heading,
  };
}

// Ease toward a value, then stop exactly on it so a resting view can sleep.
function near(from, to, rate, dt) {
  return Math.abs(to - from) < 0.004 ? to : from + (to - from) * (1 - Math.exp(-rate * dt));
}

// Real walking and running speeds in ft/s, about 3 and 10 miles an hour.
export const WALK = 4.6, RUN = 14.6;
export function footSpeed(pace, running) {
  return pace === "stroll" ? (running ? 9 : 3.4) : (running ? RUN : WALK) * pace;
}

// Held keys ask for a direction (a unit vector, or null) and a speed. In third
// person the character turns, then goes the way it faces, so paths curve and an
// about-face starts with a pivot. First person moves at once in any direction.
export function steer(m, { dir, speed, dt, turning = true }) {
  const flying = m.feet !== null, grip = flying ? 0.2 : 1;
  let { heading, drive, way } = m, want = 0;
  if (!dir && !m.keyed) drive = 0; // a guided walk ends where it is
  if (dir) {
    const aim = Math.atan2(dir[0], dir[1]);
    if (turning) {
      const turn = wrap(aim - heading), quick = 11 - 4.5 * clamp(drive / RUN);
      heading += clamp(turn * (1 - Math.exp(-quick * dt)), -8 * dt, 8 * dt) * grip;
      want = speed * smooth(clamp((Math.cos(wrap(aim - heading)) + 0.15) / 0.75));
      way = heading;
    } else {
      want = speed;
      way = aim;
    }
  }
  // Pick up speed over a step or two and stop within one.
  const most = (want > drive ? 9 + speed * 1.1 : 20 + drive * 1.6) * dt * grip;
  drive += clamp(want - drive, -most, most);
  if (!dir && drive < 0.15) drive = 0;
  const keyed = !!dir || drive > 0;
  return { ...m, heading, drive, way, keyed, steering: turning && keyed, step: [Math.sin(way) * drive * dt, Math.cos(way) * drive * dt] };
}

const GRAVITY = 32, LEAP = 11.6; // ft/s2, and ft/s for a jump of about two feet
// Assisted rail vaults need clearance for the tallest handrails, including
// time to carry the body across. Keep the ordinary street jump unchanged.
export function leap(m, surface, vault = null) {
  if (m.feet !== null) return m;
  // The leg swinging through leads the jump.
  return { ...m, feet: surface, vault, rise: vault ? 20 : LEAP, lead: m.cycle < 0.5 ? 1 : -1, land: 0 };
}

export function fly(m, surface, dt) {
  if (m.feet === null || !(dt > 0)) return m;
  const feet = m.feet + m.rise * dt - 0.5 * GRAVITY * dt * dt, rise = m.rise - GRAVITY * dt;
  if (feet > surface || rise > 0) return { ...m, feet: Math.max(feet, surface), rise };
  return { ...m, feet: null, rise: 0, vault: null, land: clamp(-rise / 15) * (m.speed > 8 ? 0.45 : 0.85) };
}

// Everything poseWalker needs, with the eyes drawn toward the view.
export function gaitOf(m, yaw) {
  const glance = wrap(yaw - m.heading);
  return {
    cycle: m.cycle, speed: m.speed, effort: m.effort, push: m.push, air: m.air, lead: m.lead, land: m.land, time: m.time,
    rise: clamp(m.rise / LEAP, -1, 1),
    head: -clamp(glance, -0.8, 0.8) * (1 - smooth(clamp((Math.abs(glance) - 1.3) / 0.8))),
  };
}

// The camera trails the body slightly, which hides small jolts from curbs,
// stairs and street corners. It rises only partway with a jump.
export function trail(m, { height, inside, dt }) {
  const target = height + (m.feet === null ? 0 : Math.max(0, m.feet - height) * 0.45);
  if (m.px === null || Math.hypot(m.px - m.x, m.py - m.y) > 8 || Math.abs(m.eye - target) > 8)
    return { ...m, px: m.x, py: m.y, eye: target, trailing: false };
  let px = near(m.px, m.x, 13, dt), py = near(m.py, m.y, 13, dt);
  if (inside(px, py)) [px, py] = [m.x, m.y];
  const eye = near(m.eye, target, 9, dt);
  return { ...m, px, py, eye, trailing: px !== m.x || py !== m.y || eye !== target };
}

// Behind the right shoulder, or straight behind in a race. The visitor's look
// angle turns the camera about the character. Buildings pull it closer at once, and it eases back in the open.
export function followCamera(m, { x, y, yaw, tilt, reach, range = RANGE, side = SHOULDER, dt = 0 }) {
  const s = Math.sin(yaw), c = Math.cos(yaw);
  const dx = -s * range + c * side, dy = -c * range - s * side;
  const free = range * reach(x, y, dx, dy);
  const next = free <= m.range ? free : free - (free - m.range) * Math.exp(-5 * dt);
  const eased = free - next < 0.03 ? free : next, k = eased / range;
  const near = Math.min(1, eased / RANGE);
  return {
    range: eased,
    settling: eased !== m.range,
    x: x + dx * k,
    y: y + dy * k,
    // Rise a little when looking down, sink a little when looking up.
    height: 5.75 + 0.074 * eased + eased * (tilt < 0 ? 0.7 : 0.16) * -Math.sin(tilt),
    // Lower the gaze to keep the feet in frame, but keep the sky fully in reach.
    tilt: tilt - 0.26 * near * (1 - smooth(clamp((tilt - 0.3) / 0.5))),
    fade: smooth(clamp((eased - NEAREST) / 1.5)),
  };
}

// How far a camera line runs before a tree trunk, from 0 to 1. Trees are
// [east x10, north x10, trunk inches].
export function createTrunks(trees) {
  const size = 40, cells = new Map(), key = (x, y) => Math.floor(x / size) + "/" + Math.floor(y / size);
  for (const [x, y, inches] of trees) {
    const k = key(x / 10, y / 10);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push([x / 10, y / 10, clamp((inches || 14) / 24, 0.25, 1.7) + 0.45]);
  }
  return (x, y, dx, dy) => {
    const length = Math.hypot(dx, dy) || 1;
    let free = 1;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      for (const [a, b, r] of cells.get(key(x + i * size, y + j * size)) ?? []) {
        const along = ((a - x) * dx + (b - y) * dy) / length, side = Math.abs((a - x) * dy - (b - y) * dx) / length;
        // Ignore a trunk the character is standing in or beside.
        if (side < r && along > r + 0.6 && along - r < length) free = Math.min(free, (along - r) / length);
      }
    }
    return free;
  };
}

// The clearest view of the character's face, for the wardrobe.
export function facing(m, reach, range) {
  let best = m.heading + Math.PI, most = -1;
  for (const turn of [0.45, -0.45, 0, 0.9, -0.9, 1.4, -1.4, 2, -2]) {
    const yaw = m.heading + Math.PI + turn;
    const free = reach(m.x, m.y, -Math.sin(yaw) * range, -Math.cos(yaw) * range);
    if (free > most + 0.05) [best, most] = [yaw, free];
  }
  return best;
}
