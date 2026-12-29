import { AIR_CEILING } from "./drone.mjs";
import { courseById, distance } from "./race-courses.mjs";

export const RELAY_URL = "";
export const LIMIT = 24, MAX_BYTES = 512, STEP = 50, STALE = 8000;
const encoder = new TextEncoder();
const modes = ["walk", "bike", "drone", "drive", "row"];
const slug = s => typeof s === "string" ? s : "";
export const roomName = s => slug(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32).replace(/^-|-$/g, "");
export const nickname = s => slug(s).replace(/[^a-zA-Z0-9 ]/g, "").trim().replace(/ +/g, " ").slice(0, 18).trim() || "Rider 2";
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), n => n.toString(16).padStart(2, "0")).join("");
export const validId = id => typeof id === "string" && /^[a-f0-9]{16}$/.test(id);

export function relayURL(value) {
  try {
    const url = new URL(value);
    if (!["ws:", "wss:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    return url;
  } catch { return null; }
}

// Invite links cannot choose a third party to receive player positions. A
// self-hosted build can name a single secure endpoint, including its path.
const localHost = host => ["localhost", "127.0.0.1", "[::1]"].includes(host);
export function allowedRelay(value, page = globalThis.location) {
  const url = relayURL(value);
  if (!url) return null;
  if (url.protocol === "wss:" && url.href === relayURL(RELAY_URL)?.href) return url;
  // Node has no page URL and uses only the loopback test relay.
  if (!localHost(url.hostname)) return null;
  if (!page) return typeof window === "undefined" ? url : null;
  if (!localHost(page.hostname)) return null;
  return page.protocol === "http:" || (page.protocol === "https:" && url.protocol === "wss:") ? url : null;
}

export function allow(times, now) {
  while (times.length && times[0] <= now - 1000) times.shift();
  if (times.length >= 30) return false;
  times.push(now);
  return true;
}

const time = n => Number.isSafeInteger(n) && n >= 0;
const bounded = (n, max) => Number.isFinite(n) && Math.abs(n) <= max;

export function phase(race, now) {
  if (!race) return "idle";
  if (!race.start || now < race.start) return "countdown";
  return race.splits.length === courseById(race.course).gates.length ? "finished" : "running";
}

function validRace(r, now) {
  if (r === null) return true;
  const c = courseById(r?.course);
  return c && validId(r.id) && time(r.created) && r.created <= now + 5000 && r.created >= now - 3600000 &&
    time(r.start) && (!r.start || (r.start >= r.created && r.start <= now + 5000)) &&
    Array.isArray(r.splits) && r.splits.length <= c.gates.length && (!r.splits.length || r.start) &&
    r.splits.every((v, i) => time(v) && v <= now - r.start + 1500 && (!i || v >= r.splits[i - 1]));
}

// Reconstruct the allowlisted fields before forwarding. Room membership is
// the channel or socket itself, never a destination from an incoming frame.
export function decode(raw, now = Date.now()) {
  if (typeof raw !== "string" || raw.length > MAX_BYTES || encoder.encode(raw).length > MAX_BYTES) return null;
  let p;
  try { p = JSON.parse(raw); } catch { return null; }
  if (!validId(p?.id)) return null;
  if (p.leave === true) return { id: p.id, leave: true };
  const { id, name, mode, look, x, y, z, yaw, pitch, roll, speed, airborne, waveAt, bellAt, race } = p;
  // Room z is absolute. The simulated drone ceiling is relative to local
  // terrain, which retains the normal room elevation allowance.
  const extra = mode === "drone" ? AIR_CEILING : 0;
  if (name !== nickname(name) || !modes.includes(mode) || typeof look !== "string" ||
      !/^(?:tim|\d{1,2}(?:\.\d{1,2}){1,17})$/.test(look) || !bounded(x, 30000) || !bounded(y, 30000) ||
      !bounded(z, 2000 + extra) || z < -2000 || !bounded(yaw, 3.142) || !bounded(pitch, 4) || !bounded(roll, 4) ||
      !bounded(speed, 300) || typeof airborne !== "boolean" || !time(waveAt) || !time(bellAt) ||
      Math.max(waveAt, bellAt) > now + 2000 || !validRace(race, now)) return null;
  const bike = mode === "bike" && p.pedal !== undefined;
  if (bike && (typeof p.pedal !== "boolean" || !bounded(p.lift, 30))) return null;
  return { id, name, mode, look, x, y, z, yaw, pitch, roll, speed, airborne, waveAt, bellAt,
    ...(bike ? { pedal: p.pedal, lift: p.lift } : {}),
    race: race && { id: race.id, course: race.course, created: race.created, start: race.start, splits: race.splits } };
}

export function encode(p) {
  const round = (n, k = 100) => Math.round(n * k) / k;
  const angle = n => round(Math.atan2(Math.sin(n), Math.cos(n)), 1000);
  return JSON.stringify({ ...p, x: round(p.x), y: round(p.y), z: round(p.z), yaw: angle(p.yaw),
    pitch: angle(p.pitch), roll: angle(p.roll), speed: round(p.speed), lift: p.lift == null ? undefined : round(p.lift) });
}

export function interpolate(a, b, t) {
  if (!a || a.mode !== b.mode || distance(a, b) > 80) return b;
  const out = { ...b };
  for (const k of ["x", "y", "z", "pitch", "roll", "speed"]) out[k] = a[k] + (b[k] - a[k]) * t;
  if (b.lift != null && a.lift != null) out.lift = a.lift + (b.lift - a.lift) * Math.min(t, 1);
  const turn = b.yaw - a.yaw;
  out.yaw = a.yaw + Math.atan2(Math.sin(turn), Math.cos(turn)) * t;
  return out;
}

export class Peers extends Map {
  gone = new Set();
  prune(now) {
    for (const [id, peer] of this) if (now - peer.at >= STALE) this.delete(id);
  }
  receive(raw, now) {
    const p = decode(raw, now);
    if (!p) return;
    if (p.leave) {
      if (this.delete(p.id)) this.gone.add(p.id);
      return;
    }
    let peer = this.get(p.id);
    if (!peer && this.size >= LIMIT - 1) return;
    peer ??= { times: [], samples: [] };
    if (!allow(peer.times, now)) return;
    peer.latest = p;
    peer.at = now;
    peer.samples.push({ at: now, p });
    if (peer.samples.length > 6) peer.samples.shift();
    this.set(p.id, peer);
  }
  // A page can freeze past its expiry while it loads the course. Hold the
  // start for every guest who was here, unless they left the room.
  ready(guests, race) {
    return [...guests, ...this.keys()].every(id => this.gone.has(id) || this.get(id)?.latest.race?.id === race);
  }
  sample(id, now) {
    const history = this.get(id).samples, target = now - 80;
    const i = history.findIndex(s => s.at >= target);
    if (!i || history.length === 1) return history[0].p;
    const end = i < 0 ? history.length - 1 : i;
    const a = history[end - 1], b = history[end];
    // Coast for at most one update, then hold until packets resume.
    const dt = b.at - a.at;
    if (dt < 8 || dt > 300) return b.p;
    return interpolate(a.p, b.p, Math.min(1 + Math.min(1, STEP / dt), (target - a.at) / dt));
  }
}

// A lock per seat also handles simultaneous joins before any poses arrive.
function localRoom(room, receive, status) {
  const key = "open-cambridge-mp:" + room;
  let channel, release, closed = false;
  function open() {
    if (closed) return;
    channel = new BroadcastChannel(key);
    channel.onmessage = e => receive(e.data);
    status("This browser only");
  }
  async function seat(i) {
    if (closed) return;
    if (i === LIMIT) return status("Room full", true);
    await navigator.locks.request(key + ":" + i, { ifAvailable: true }, lock => {
      if (!lock) return seat(i + 1);
      if (closed) return;
      open();
      return new Promise(resolve => { release = resolve; });
    });
  }
  if (globalThis.navigator?.locks) seat(0).catch(() => status("Local rooms unavailable", true));
  else open();
  return {
    send: raw => channel?.postMessage(raw),
    close() { closed = true; channel?.close(); release?.(); },
  };
}

function socketRoom(url, room, identity, receive, status, clock) {
  let socket, closed = false, retry, delay = 1000, local, joined = false;
  function reconnect() {
    if (closed) return;
    local ??= localRoom(room, receive, (s, failed) => status(failed ? s : "Local only. Retrying relay", failed));
    retry = setTimeout(connect, delay);
    delay = Math.min(15000, delay * 2);
  }
  function connect() {
    const sent = Date.now();
    url.search = new URLSearchParams({ room, id: identity() });
    try { socket = new WebSocket(url); } catch { return reconnect(); }
    const timer = setTimeout(() => socket.close(), 7000);
    socket.onopen = () => clearTimeout(timer);
    socket.onmessage = e => {
      if (typeof e.data !== "string" || closed) return;
      if (e.data.startsWith("time ")) {
        const stamp = Number(e.data.slice(5));
        if (!time(stamp)) return;
        clock(stamp - Math.round((sent + Date.now()) / 2));
        local?.close();
        local = null;
        delay = 1000;
        joined = true;
        status("Connected to " + url.host);
      } else receive(e.data);
    };
    socket.onclose = e => {
      clearTimeout(timer);
      if (closed) return;
      // After a network change the relay can still hold the old connection.
      // Take a new seat and let the old one expire.
      if (e.code === 4001 && joined) identity(true);
      else if (e.code === 4001 || e.code === 1008) return status("Room full or connection refused", true);
      reconnect();
    };
  }
  connect();
  return {
    send(raw) {
      if (local) local.send(raw);
      else if (socket?.readyState === 1 && socket.bufferedAmount < 2048) socket.send(raw);
    },
    close() { closed = true; clearTimeout(retry); local?.close(); socket?.close(); },
  };
}

export function join({ room, relay, read, status, id = newId() }) {
  if (!room || roomName(room) !== room || !validId(id)) throw Error("Check room name");
  const peers = new Peers();
  let offset = 0, closed = false;
  const now = () => Date.now() + offset;
  const receive = raw => { if (!closed) peers.receive(raw, now()); };
  function identity(renew) {
    if (renew) {
      link.send(JSON.stringify({ id, leave: true }));
      id = newId();
    }
    return id;
  }
  const url = relay && allowedRelay(relay);
  if (relay && !url) throw Error("Check relay address");
  const link = url ? socketRoom(url, room, identity, receive, status, n => { offset = n; })
    : localRoom(room, receive, status);
  const timer = setInterval(() => {
    peers.prune(now());
    const p = read();
    if (p) link.send(encode({ ...p, id }));
  }, STEP);
  return {
    peers, now,
    get id() { return id; },
    close() {
      if (closed) return;
      closed = true;
      clearInterval(timer);
      link.send(JSON.stringify({ id, leave: true }));
      link.close();
      peers.clear();
    },
  };
}

const key = c => "open-cambridge-pb:" + c.id;
export function loadBest(c, storage) {
  try {
    const run = JSON.parse((storage ?? localStorage).getItem(key(c)));
    if (run?.splits?.length === c.gates.length && run.splits.every((s, i) => time(s) && (!i || s >= run.splits[i-1])) &&
        run.frames.length && run.frames.length <= 18002 && run.frames.every(f => (f.length === 7 || f.length === 9) && f.every(Number.isFinite))) return run;
  } catch { /* Storage can be disabled. */ }
  return null;
}

export function saveBest(c, run, storage) {
  try {
    if ((loadBest(c, storage)?.splits.at(-1) ?? Infinity) <= run.splits.at(-1)) return false;
    (storage ?? localStorage).setItem(key(c), JSON.stringify(run));
    return true;
  } catch { return null; }
}

export function record(frames, t, p, finish) {
  if (frames.length && t - frames.at(-1)[0] < 200 && !finish) return;
  frames.push([t, p.x, p.y, p.z, p.yaw, p.pitch, p.roll, +!!p.pedal, p.lift || 0].map(v => Math.round(v * 1000) / 1000));
}

export function playback(course, frames, t) {
  let lo = 0, hi = frames.length - 1;
  while (hi > lo + 1) {
    const mid = (hi + lo) >> 1;
    if (frames[mid][0] > t) hi = mid;
    else lo = mid;
  }
  const pose = ([, x, y, z, yaw, pitch, roll, pedal, lift]) => ({ x, y, z, yaw, pitch, roll, pedal: !!pedal, lift, mode: course.mode, look: "", name: "Ghost" });
  const a = pose(frames[lo]), b = pose(frames[hi]), dt = Math.max(1, frames[hi][0] - frames[lo][0]);
  return { ...interpolate(a, b, Math.min(1, Math.max(0, (t - frames[lo][0]) / dt))), speed: distance(a, b) * 1000 / dt };
}
