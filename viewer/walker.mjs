// The visitor's own character: how it moves, how the camera follows it, and
// what it wears. Coordinates are local east/north feet. Yaw and heading run
// clockwise from grid north, matching the Walk camera.
export const RANGE = 13.5; // ft from the character to the camera on open ground
const NEAREST = 2.6; // ft. Closer than this the character would fill the view.
const JUMP = 30; // ft in one frame is a new place, not a step
const KEY = "open-cambridge-walker-v1";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (x) => x * x * (3 - 2 * x);

// [name, color]. Every choice is open to every character.
const skins = [["Porcelain", 0xf0cdb0], ["Light", 0xe7bb98], ["Peach", 0xd9a47c], ["Tan", 0xc78961],
  ["Brown", 0x996849], ["Deep brown", 0x75452f], ["Dark", 0x523122]];
const hairColors = [["Black", 0x211f22], ["Dark brown", 0x382621], ["Brown", 0x5e3a22], ["Auburn", 0x8a4527],
  ["Blond", 0xc79a5b], ["Gray", 0x8f8d8a], ["White", 0xdcd8d0], ["Pink", 0xc4668a], ["Blue", 0x3b6a96]];
const cloth = [["Charcoal", 0x33383d], ["Navy", 0x263752], ["Denim", 0x3f5c7e], ["River blue", 0x397c8e],
  ["Pine", 0x2f6b57], ["Olive", 0x66704a], ["Crimson", 0xa02c38], ["Coral", 0xe2694c], ["Marigold", 0xe0a63a],
  ["Plum", 0x6f4766], ["Sand", 0xbfae8c], ["Cream", 0xe6e3d9]];
const shoes = [["Cream", 0xe6e3d9], ["Black", 0x1e2228], ["Leather", 0x7e5946], ["Navy", 0x343e5c],
  ["Red", 0xb5433a], ["Green", 0x3f7f62]];

export const choices = [
  { key: "body", label: "Gender", options: [["woman", "Woman"], ["man", "Man"], ["nonbinary", "Nonbinary"]] },
  { key: "skin", label: "Skin", colors: skins },
  { key: "hair", label: "Hair", options: [["short", "Short"], ["long", "Long"], ["ponytail", "Ponytail"],
    ["bun", "Bun"], ["curly", "Curly"], ["shaved", "Shaved"]] },
  { key: "hairColor", label: "Hair color", colors: hairColors },
  { key: "top", label: "Top", options: [["jacket", "Jacket"], ["hoodie", "Hoodie"], ["tee", "T-shirt"]] },
  { key: "topColor", label: "Top color", colors: cloth },
  { key: "bottom", label: "Bottoms", options: [["trousers", "Trousers"], ["shorts", "Shorts"], ["skirt", "Skirt"]] },
  { key: "bottomColor", label: "Bottoms color", colors: cloth },
  { key: "shoes", label: "Shoes", colors: shoes },
  { key: "hat", label: "Hat", options: [["none", "None"], ["cap", "Cap"], ["beanie", "Beanie"]] },
  { key: "glasses", label: "Glasses", options: [["none", "None"], ["glasses", "Glasses"], ["sunglasses", "Sunglasses"]] },
  { key: "extras", label: "Extras", toggles: [["backpack", "Backpack"], ["scarf", "Scarf"],
    ["headphones", "Headphones"], ["beard", "Beard"]] },
  { key: "extraColor", label: "Accessory color", colors: cloth },
];

export const defaultLook = Object.freeze({
  body: "nonbinary", skin: 0xc78961, hair: "short", hairColor: 0x382621,
  top: "hoodie", topColor: 0x2f6b57, bottom: "trousers", bottomColor: 0x263752, shoes: 0xe6e3d9,
  hat: "none", glasses: "none", extraColor: 0xe0a63a,
  backpack: true, scarf: false, headphones: false, beard: false,
});

// Saved settings can be old or edited by hand. Keep only choices that exist.
export function readLook(saved) {
  const look = { ...defaultLook };
  if (!saved || typeof saved !== "object") return look;
  for (const { key, options, colors, toggles } of choices) {
    if (toggles) {
      for (const [name] of toggles) if (typeof saved[name] === "boolean") look[name] = saved[name];
    } else if (options ? options.some(([v]) => v === saved[key]) : colors.some(([, c]) => c === saved[key]))
      look[key] = saved[key];
  }
  return look;
}

export function randomLook(random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)], look = {};
  for (const { key, options, colors, toggles } of choices) {
    if (toggles) for (const [name] of toggles) look[name] = random() < 0.3;
    else look[key] = options ? pick(options)[0] : pick(colors)[1];
  }
  if (look.body === "woman") look.beard = false;
  return look;
}

// Kept only in this browser. Private windows may refuse storage.
export function loadWalker(storage, params = new URLSearchParams()) {
  let saved = {};
  try {
    saved = JSON.parse(storage().getItem(KEY)) ?? {};
  } catch {}
  const asked = params.get("view");
  const view = ["first", "third"].includes(asked) ? asked : saved.view === "first" ? "first" : "third";
  return { view, look: readLook(saved.look) };
}

export function saveWalker(storage, { view, look }) {
  try {
    storage().setItem(KEY, JSON.stringify({ view, look }));
  } catch {}
}

// A new arrival faces the way the camera does until it moves or the visitor looks around.
export const createMotion = () => ({ arriving: true, x: null, y: null, heading: 0, cycle: 0, speed: 0, effort: 0, sprint: 0, range: RANGE });

// Advance the character to where the visitor now stands. Returns the next
// state and whether anything still needs to be drawn.
export function stepMotion(m, { x, y, yaw, dt }) {
  const dx = x - m.x, dy = y - m.y, moved = m.x === null ? Infinity : Math.hypot(dx, dy);
  if (moved > JUMP) return { ...createMotion(), x, y, heading: yaw, active: true };
  if (m.arriving) return { ...m, x, y, heading: yaw, active: moved > 0 || m.heading !== yaw };
  if (!(dt > 0)) return { ...m, active: false };
  const near = (from, to, rate) => (Math.abs(to - from) < 0.004 ? to : from + (to - from) * (1 - Math.exp(-rate * dt)));
  const speed = near(m.speed, moved / dt, 14);
  let heading = m.heading;
  if (moved > 0.005) {
    const turn = wrap(Math.atan2(dx, dy) - heading);
    heading = Math.abs(turn) < 0.002 ? Math.atan2(dx, dy) : heading + turn * (1 - Math.exp(-12 * dt));
  }
  const sprint = near(m.sprint, smooth(clamp((speed - 5.5) / 3)), 9);
  const effort = near(m.effort, moved > 0.005 ? 1 : 0, moved > 0.005 ? 10 : 8);
  // Legs turn over at a human rate. The fastest travel settings outpace them.
  const stride = 4.32 + (6.68 - 4.32) * sprint;
  const cycle = (m.cycle + Math.min(moved / stride, 2.3 * dt)) % 1;
  return {
    ...m, x, y, heading, speed: speed < 0.02 ? 0 : speed, sprint, effort, cycle,
    active: moved > 0.0001 || effort !== m.effort || sprint !== m.sprint || heading !== m.heading,
  };
}

// Behind the right shoulder. The visitor's look angle turns the camera about the
// character. Buildings pull it closer at once, and it eases back in the open.
export function followCamera(m, { x, y, yaw, tilt, reach, range = RANGE, dt = 0 }) {
  const s = Math.sin(yaw), c = Math.cos(yaw), side = 1.3;
  const dx = -s * range + c * side, dy = -c * range - s * side;
  const free = range * reach(x, y, dx, dy);
  const next = free <= m.range ? free : free - (free - m.range) * Math.exp(-5 * dt);
  const eased = free - next < 0.03 ? free : next, k = eased / range;
  const near = eased / RANGE;
  return {
    range: eased,
    settling: eased !== m.range,
    x: x + dx * k,
    y: y + dy * k,
    // Rise a little when looking down, sink a little when looking up.
    height: 5.75 + near + eased * (tilt < 0 ? 0.7 : 0.16) * -Math.sin(tilt),
    // Lower the gaze to keep the feet in frame, but keep the sky fully in reach.
    tilt: tilt - 0.26 * near * (1 - smooth(clamp((tilt - 0.3) / 0.5))),
    fade: smooth(clamp((eased - NEAREST) / 1.5)),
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
