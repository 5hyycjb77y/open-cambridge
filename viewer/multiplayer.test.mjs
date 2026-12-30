import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { once } from "node:events";
import { connect, createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { createWalls } from "./roam.mjs";
import { createTerrain } from "./terrain.js";
import { walkSurface } from "./walk-surface.mjs";
import { createNavigator } from "./navigation.mjs";
import { readCity } from "./context.js";
import { onAvenue } from "./avenue.mjs";
import { station, river } from "../river/crews.mjs";
import { deckLevel, station as harvard } from "./harvard-deck.mjs";
import { station as bu } from "./bu-bridge.mjs";
import { courses, crossed, gridStart, standings, ordinal } from "./race-courses.mjs";
import { allow, allowedRelay, decode, encode, interpolate, join, LIMIT, loadBest, newId, nickname, Peers, phase,
  playback, record, relayURL, roomName, saveBest, STALE } from "./multiplayer-net.mjs";
import { member, message } from "../multiplayer/worker.mjs";
import { devRelay } from "../multiplayer/dev-relay.mjs";
import { pose as sharedPose } from "./walk-multiplayer.js";
import { bikePose } from "./multiplayer-scene.mjs";
import { streetFigure } from "./streetside-figure.mjs";
import { CRUISE_SPEED, WHEEL_RADIUS } from "./bike.mjs";
import { writeCharacter, readCharacter, defaultLook } from "./walker.mjs";

const read = file => readFileSync(new URL("../" + file.split("?")[0], import.meta.url));
const pose = { name: "Rider 2", x: 23, y: -993, z: 12, speed: 9, yaw: .1, pitch: .02, roll: -.2, mode: "walk",
  airborne: false, look: writeCharacter(defaultLook), waveAt: 0, bellAt: 0, race: null };
const sample = { ...pose, id: newId() };
const tick = Date.now();
const race = { id: newId(), created: tick - 5000, start: tick - 3000, course: courses[0].id, splits: [2000] };

test("the public site keeps invites local, with a loopback relay only for local testing", () => {
  const page = new URL("https://burhanazeem.github.io/open-cambridge/walk.html");
  const local = new URL("http://127.0.0.1:8000/walk.html");
  const relay = "ws://127.0.0.1:8787/";
  for (const endpoint of [relay, "wss://localhost/", "wss://example.org/room", "wss://[::1]/"])
    assert.equal(allowedRelay(endpoint, page), null);
  assert.equal(allowedRelay(relay, local)?.href, relay);
  assert.equal(allowedRelay("wss://example.org/room", local), null);
  assert.equal(allowedRelay(relay, new URL("https://localhost/")), null);
  assert.equal(allowedRelay("wss://example.org/room"), null);
});

test("rooms exchange the original outfit in both directions even with a local dog", () => {
  // Captured from the 13-field writer before companion links were added.
  const legacy = "2.3.6.1.3.4.0.1.0.0.0.19.12";
  const outfit = { ...defaultLook, top: "polo", hair: "crop", scarf: true, belt: true, extraColor: 0x545a46 };
  const received = decode(encode({ ...sample, look: legacy }));
  assert.deepEqual(readCharacter(received.look), outfit);
  for (const [dog, suffix] of [["none", ""], ["lab", ".1"], ["pitbull", ".5"]]) {
    const look = { ...outfit, dog };
    const shared = sharedPose({ x: 1, y: 2, state: { yaw: 0 }, motion: { feet: null, speed: 0 },
      walker: { look } }, () => 10);
    assert.equal(decode(encode({ ...sample, ...shared })).look, legacy);
    assert.equal(writeCharacter(look), legacy + suffix);
  }
});

test("other players see the actual ride or commute mode and speed despite the shared car camera", () => {
  const camera = { car: true, pose: { lift: 10, heading: 1, speed: 12 } };
  const share = ride => sharedPose({ x: 1, y: 2, state: {}, ride, motion: { feet: null },
    walker: { look: defaultLook }, input: { pedal: false }, lift: 0 }, () => 10);
  const bike = share({ ...camera, rider: { mode: "bike" } });
  assert.deepEqual([bike.mode, bike.speed, bike.pedal], ["bike", 12, true]);
  for (const mode of ["walk", "bike", "drive"]) {
    const trip = { mode, pose: { speed: 5 } };
    const moving = share({ ...camera, trip, seconds: 0.1 });
    assert.deepEqual([moving.mode, moving.speed], [mode, 5]);
    assert.equal(share({ ...camera, trip, seconds: 0 }).speed, 0);
  }
  assert.equal(share({ ...camera, boat: true }).mode, "row");
  assert.equal(share(camera).mode, "drive");
});

test("invites contain slugs, short names and only explicit WebSocket endpoints", () => {
  assert.equal(roomName(" *East   CAMBRIDGE/.."), "east-cambridge");
  assert.equal(roomName("a".repeat(90)).length, 32);
  assert.equal(roomName("!"), "");
  assert.equal(nickname("  A <b>\n   11"), "A b 11");
  assert.equal(nickname("😄"), "Rider 2");
  assert.equal(nickname("x".repeat(30)).length, 18);
  for (const bad of ["https://example.org", "ws://a:b@host/", "file:///local", "ws://host/?private=1"]) assert.equal(relayURL(bad), null);
  assert.equal(relayURL("wss://example.org/rooms").pathname, "/rooms");
});

test("pose validation drops extras, malformed data, out of range positions, bad events and forged splits", () => {
  assert.deepEqual(decode(encode({ ...sample, chat: "no" })), sample);
  const full = encode({ ...sample, name: "x".repeat(18), look: "12.".repeat(12) + "12", mode: "bike", pedal: false, lift: .34,
    x: -12345.56, y: -12345.56, z: 121.11, yaw: -3.123, pitch: -1.32, roll: -1.123, speed: 121.12,
    bellAt: tick, waveAt: tick, race: { ...race, splits: Array(8).fill(1234567) } });
  assert.ok(Buffer.byteLength(full) <= 512);
  for (const bad of [null, "", "null", "{", " ".repeat(512) + "{}", "🙌".repeat(130)]) assert.equal(decode(bad), null);
  for (const invalid of [{ name: "<hi>" }, { id: "p" }, { x: null }, { speed: "0" }, { z: 1e5 }, { look: "bad" },
    { yaw: 123 }, { mode: "fast" }, { waveAt: tick + 3000 }, { airborne: 1 }, { race: { ...race, splits: [9, 5] } },
    { race: { ...race, splits: Array(9).fill(1) } }, { race: { ...race, course: "other" } }])
    assert.equal(decode(JSON.stringify({ ...sample, ...invalid }), tick), null);
  const user = member("https://example.org/?room=one&id=" + sample.id);
  assert.equal(message(user, encode({ ...sample, id: newId() })), null);
  assert.equal(member("https://example.org/?room=Bad&id=" + sample.id), null);
});

test("24 includes self, stale samples expire after eight seconds, explicit leaves disappear immediately", () => {
  const peers = new Peers();
  for (let i = 0; i < LIMIT + 2; i++) peers.receive(encode({ ...sample, id: newId() }), tick);
  assert.equal(peers.size, 23);
  const [id] = peers.keys();
  peers.receive(JSON.stringify({ id, leave: true }), tick);
  assert.equal(peers.size, 22);
  peers.prune(tick + STALE - 1);
  assert.equal(peers.size, 22);
  peers.prune(tick + STALE);
  assert.equal(peers.size, 0);
});

test("the start waits for a guest whose page froze, but not for one who left", () => {
  const peers = new Peers(), [slow, quick, late] = [newId(), newId(), newId()], offer = { ...race, id: newId(), start: 0, splits: [] };
  const say = (id, at, r = null) => peers.receive(encode({ ...sample, id, race: r }), at);
  say(slow, tick); say(quick, tick);
  const guests = [...peers.keys()];
  say(quick, tick + STALE, offer);
  peers.prune(tick + STALE);
  assert.equal(peers.size, 1);
  assert.equal(peers.ready(guests, offer.id), false, "the frozen guest is still expected");
  say(slow, tick + STALE + 900, offer);
  assert.equal(peers.ready(guests, offer.id), true);
  say(late, tick + STALE + 1000);
  assert.equal(peers.ready(guests, offer.id), false, "a new arrival is waited for too");
  peers.receive(JSON.stringify({ id: late, leave: true }), tick + STALE + 1100);
  assert.equal(peers.ready(guests, offer.id), true);
});

test("sliding rate window, shortest heading across north and bounded extrapolation", () => {
  const times = [];
  for (let i = 0; i < 30; i++) assert.ok(allow(times, 960 + i));
  assert.equal(allow(times, 1000), false);
  assert.equal(allow(times, 1960), true);
  const middle = interpolate({ ...sample, yaw: 3.13 }, { ...sample, yaw: -3.13, x: 25 }, .5);
  assert.ok(Math.abs(middle.yaw - Math.PI) < 1e-6);
  assert.equal(middle.x, 24);
  const peers = new Peers();
  peers.receive(encode(sample), tick);
  peers.receive(encode({ ...sample, x: 25 }), tick + 50);
  assert.equal(peers.sample(sample.id, tick + 105).x, 24);
  assert.equal(peers.sample(sample.id, tick + 500).x, 27);
  assert.equal(interpolate(sample, { ...sample, x: 2000 }, .1).x, 2000);
});

async function until(check, wait = 3000) {
  const end = Date.now() + wait;
  while (!check()) {
    if (Date.now() > end) assert.fail("Timed out waiting for " + check);
    await delay(15);
  }
}
async function pair(relay) {
  const room = newId();
  let a = pose, b = pose;
  const links = [], states = [];
  const connect = read => {
    const link = join({ room, relay, read, status: state => states.push(state) });
    links.push(link);
    return link;
  };
  try {
    const left = connect(() => a), right = connect(() => b);
    const received = () => right.peers.get(left.id)?.latest;
    await until(() => received()?.mode === "walk" && left.peers.has(right.id));
    assert.equal(states.filter(s => s.startsWith(relay ? "Connected to" : "This browser")).length, 2);
    a = { ...pose, mode: "bike", waveAt: Date.now(), bellAt: Date.now() };
    await until(() => received()?.bellAt === a.bellAt);
    assert.deepEqual(received(), { ...a, id: left.id });
    // One client flies above the old cutoff and back. The other must see
    // each altitude, even over the highest supported ground.
    for (const z of [1999, 2000, 2001, 5200, 5370, 7200, 5200, 2001, 2000, 1999]) {
      a = { ...pose, mode: "drone", z };
      await until(() => received()?.z === z);
      assert.equal(received().mode, "drone");
    }
    a = pose;
    await until(() => received()?.mode === "walk");
    const countdown = { ...race, start: Date.now() + 450, splits: [], course: courses[1].id };
    a = { ...pose, mode: "drone", race: countdown };
    await until(() => received()?.mode === "drone");
    assert.equal(phase(received().race, right.now()), "countdown");
    b = { ...pose, mode: "drone", race: received().race };
    await until(() => left.peers.get(right.id)?.latest.race?.start === countdown.start);
    await until(() => phase(received().race, right.now()) === "running");
    a = { ...a, race: { ...countdown, splits: [1, 2, 3, 4, 5, 6, 7, 9] } };
    b = { ...b, race: { ...countdown, splits: [1, 2, 3, 4, 5, 6, 7, 8] } };
    await until(() => phase(received()?.race, right.now()) === "finished" && phase(left.peers.get(right.id)?.latest.race, left.now()) === "finished");
    const order = standings(courses[1], [received(), left.peers.get(right.id).latest]);
    assert.deepEqual(order.map(p => p.id), [right.id, left.id]);
    assert.equal(ordinal(1), "1st");
    assert.equal(ordinal(12), "12th");
    left.close();
    await until(() => !right.peers.size);
  } finally { links.forEach(l => l.close()); }
}

test("only drones get extra height and the ground floor stays bounded", () => {
  for (const mode of ["drive", "walk", "bike", "row", "drone"]) {
    const max = mode === "drone" ? 7200 : 2000;
    const height = z => decode(encode({ ...sample, mode, z }), tick);
    assert.equal(height(max).z, max);
    assert.equal(height(max + .01), null);
    assert.equal(height(-2000.01), null);
  }
});

test("BroadcastChannel sends modes, events, one countdown and finish order", () => pair(""));
test("two live clients synchronize through the loopback relay", async () => {
  const server = devRelay().listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    await pair("ws://127.0.0.1:" + server.address().port);
  } finally { await server.shutdown(); }
});

test("real relay enforces frame size, per-room seats, isolation and rate", async () => {
  const server = devRelay().listen(0, "127.0.0.1"), sockets = [];
  try {
    await once(server, "listening");
    async function open(room, id = newId()) {
      const sock = new WebSocket("ws://127.0.0.1:" + server.address().port + "/?room=" + room + "&id=" + id);
      sockets.push(sock);
      sock.closed = once(sock, "close");
      await once(sock, "open");
      return sock;
    }
    const a = await open("a", sample.id), b = await open("b");
    let leak = false;
    b.onmessage = e => { if (!e.data.startsWith("time ")) leak = true; };
    for (let i = 1; i < 24; i++) await open("a");
    const full = await open("a");
    assert.equal((await full.closed)[0].code, 4001);
    const closed = once(a, "close");
    for (let i = 0; i < 130; i++) a.send(encode(sample));
    assert.equal((await closed)[0].code, 1008);
    assert.equal(leak, false);
    b.send("a".repeat(513));
    assert.equal((await b.closed)[0].code, 1009);
  } finally {
    for (const s of sockets) s.close();
    await server.shutdown();
  }
});

test("a stalled connection keeps its seat when the backlog arrives at once", async () => {
  const server = devRelay().listen(0, "127.0.0.1"), sockets = [];
  try {
    await once(server, "listening");
    const got = [];
    for (const id of [sample.id, newId()]) {
      const sock = new WebSocket("ws://127.0.0.1:" + server.address().port + "/?room=stall&id=" + id);
      sockets.push(sock);
      await once(sock, "open");
    }
    const [a, b] = sockets;
    b.onmessage = e => { if (!e.data.startsWith("time ")) got.push(JSON.parse(e.data)); };
    // Three seconds of poses, delivered together. Others still see at most 30 a second.
    for (let i = 0; i < 60; i++) a.send(encode({ ...sample, x: i }));
    await until(() => got.length === 30);
    await delay(1050);
    a.send(encode({ ...sample, x: 77 }));
    await until(() => got.at(-1).x === 77);
    assert.equal(got.length, 31);
    assert.equal(a.readyState, WebSocket.OPEN);
  } finally {
    for (const s of sockets) s.close();
    await server.shutdown();
  }
});

test("a dropped visitor rejoins while the relay still holds the dead connection", async () => {
  const server = devRelay().listen(0, "127.0.0.1"), wires = [], links = [];
  // A network that can fail on the visitor's side without telling the relay.
  const network = createServer(near => {
    const far = connect(server.address().port, "127.0.0.1");
    near.on("error", () => {});
    far.on("error", () => {});
    near.on("data", d => far.write(d));
    far.on("data", d => near.writable && near.write(d));
    near.on("end", () => far.end());
    far.on("end", () => near.end());
    wires.push([near, far]);
  }).listen(0, "127.0.0.1");
  try {
    await Promise.all([once(server, "listening"), network.listening || once(network, "listening")]);
    const states = [], enter = (port, status) => {
      const link = join({ room: "drop", relay: "ws://127.0.0.1:" + port, read: () => pose, status });
      links.push(link);
      return link;
    };
    const roamer = enter(network.address().port, (text, failed) => states.push([text, !!failed]));
    const friend = enter(server.address().port, () => {});
    await until(() => friend.peers.has(roamer.id));
    const before = roamer.id;
    wires[0][0].destroy();
    await until(() => friend.peers.has(roamer.id) && roamer.id !== before, 6000);
    assert.deepEqual(states.filter(([, failed]) => failed), []);
    assert.match(states.at(-1)[0], /^Connected to/);
  } finally {
    links.forEach(l => l.close());
    network.close();
    for (const pair of wires) for (const wire of pair) wire.destroy();
    await server.shutdown();
  }
});

test("a customized bicycle keeps its pedals still while coasting and seats both wheels on grade", () => {
  const incline = (x, y) => 12 + .07 * x - .03 * y;
  const q = { ...sample, mode: "bike", yaw: 0, speed: CRUISE_SPEED, pedal: true, lift: .27 };
  const rider = decode(encode(q));
  assert.deepEqual(rider, { ...q, speed: 17.6 });
  assert.equal(decode(encode({ ...q, pedal: "yes" })), null);
  const fig = streetFigure("bike", 0, true, false, readCharacter(rider.look));
  const move = previous => {
    const pose = bikePose(rider, previous, .05, incline);
    for (const axle of [1.77, -1.84]) {
      const road = incline(rider.x, rider.y + axle) + rider.lift;
      assert.ok(Math.abs(pose.z + axle * Math.tan(pose.pitch) - road) < .001);
    }
    fig.pose(pose.crank, 1, pose.wheel);
    return pose;
  };
  let bike = move(null);
  for (let i = 1; i <= 20; i++) {
    rider.y += CRUISE_SPEED * .05;
    bike = move(bike);
    assert.ok(Math.abs(bike.crank - ((i * 1.45 / 20) % 1)) < .00001);
  }
  assert.ok(Math.abs(bike.wheel - ((CRUISE_SPEED / WHEEL_RADIUS) % (2 * Math.PI))) < .00001);
  const feet = [...fig.contacts];
  rider.pedal = false;
  rider.y += .4;
  const coast = move(bike);
  assert.equal(coast.crank, bike.crank);
  assert.notEqual(coast.wheel, bike.wheel);
  assert.deepEqual(fig.contacts, feet);
  rider.speed = 0;
  assert.deepEqual(move(coast), coast);
  assert.ok(fig.geometry.attributes.position.array.every(Number.isFinite));
  fig.geometry.dispose();
});

test("personal best persists per course, plays between frames and survives blocked storage", () => {
  const saved = new Map(), storage = { getItem: k => saved.get(k), setItem: (k, v) => saved.set(k, v) };
  const frames = [];
  record(frames, 0, pose);
  record(frames, 50, pose);
  record(frames, 200, { ...pose, x: 27 });
  assert.equal(frames.length, 2);
  assert.equal(playback(courses[0], frames, 100).x, 25);
  const best = { frames, splits: [1, 2, 3, 4, 5, 6, 7, 200] };
  assert.ok(saveBest(courses[0], best, storage));
  assert.equal(saveBest(courses[0], best, storage), false);
  assert.deepEqual(loadBest(courses[0], storage), best);
  assert.equal(loadBest(courses[1], storage), null);
  assert.equal(saveBest(courses[1], best, {}), null);
});

test("all starts, gate spans and route segments clear real footprints, terrain, water and decks", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async path => new Response(read(path));
  let city;
  try { city = await readCity(); } finally { globalThis.fetch = original; }
  const { B, streets, water } = city, nav = createNavigator(streets.paths);
  const terrain = walkSurface(createTerrain(JSON.parse(read("data/terrain.json")), water)), walls = createWalls(B);
  assert.deepEqual(courses.map(c => c.gates.length), [8, 8, 6]);
  for (const c of courses) {
    const air = c.mode === "drone";
    const ids = Array.from({ length: LIMIT }, newId);
    const grid = ids.map(id => gridStart(c, ids, id));
    assert.equal(new Set(grid.map(p => p.x + "," + p.y)).size, LIMIT);
    for (const p of grid) {
      assert.ok(!walls.inside(p.x, p.y), c.id + " grid");
      assert.deepEqual(gridStart(c, [...ids].reverse(), ids[grid.indexOf(p)]), p);
    }
    let prev = c.start;
    for (const g of [c.start, ...c.gates]) {
      const desc = c.id + " at " + g.x + "," + g.y;
      if (!air) {
        assert.ok(nav.nearest(g.x, g.y).dist < 2, desc);
        if (c.mode === "bike") assert.ok(onAvenue(streets, g.x, g.y, 3), desc);
      }
      const floor = terrain.elevationAt(g.x, g.y);
      for (let offset = -c.radius; offset <= c.radius; offset += .5) {
        const x = g.x + offset * Math.cos(g.yaw), y = g.y - offset * Math.sin(g.yaw);
        assert.ok(!walls.inside(x, y), desc);
        const z = terrain.elevationAt(x, y);
        assert.ok(Number.isFinite(z) && (air ? g.z - c.radius > z + 10 : Math.abs(floor - z) < 4), desc);
      }
      for (let i = 0; i <= 500; i++) {
        const lerp = k => prev[k] + (g[k] - prev[k]) * i / 500;
        const x = lerp("x"), y = lerp("y");
        assert.ok(!walls.inside(x, y), desc);
        if (air) {
          const [s, offset] = station(x, y), channel = river(s);
          assert.ok(offset + c.radius < channel.left && -offset + c.radius < channel.right, desc);
          assert.ok(lerp("z") > terrain.elevationAt(x, y) + c.radius + 10, desc);
          assert.ok(Math.abs(bu(x, y)[1]) > 120, desc);
          const [u, v] = harvard(x, y);
          if (Math.abs(v) < 60) assert.ok(lerp("z") > deckLevel(u) + 60, desc);
          assert.ok(nav.nearest(x, y).dist < 1500, desc);
        }
      }
      if (g !== prev) {
        assert.ok(crossed({ ...prev, z: prev.z ?? 0 }, { ...g, z: g.z ?? 0 }, g, c.radius));
        if (air) assert.ok(!crossed({ ...prev, z: 400 }, { ...g, z: 400 }, g, c.radius));
      }
      prev = g;
    }
  }
});

test("Meet up stays lazy and out of the Walk bundle, with complete LF static outputs", () => {
  const html = read("walk.html").toString(), main = read("viewer/walk.js").toString();
  assert.doesNotMatch(html, /(?:src|href)="[^"]*(?:multiplayer|race-courses)/);
  assert.match(main, /if \(menu.id === "meet"\) loadMeetup\(\)/);
  assert.equal(main.match(/loadMeetup\(/g).length, 2);
  assert.match(main, /import\(meetModule\)/);
  const bundle = read("walk/app.js").toString();
  assert.ok(bundle.includes("walk-multiplayer.js?v="));
  const packs = readdirSync(new URL("../walk/packs/", import.meta.url)).map((f) => read("walk/packs/" + f)).join("\n");
  for (const inside of ["open-cambridge-mp:", "open-cambridge-pb:", "Mass Ave Bike Sprint", "meetTag"]) assert.ok(!(bundle + packs).includes(inside), inside);
  assert.doesNotMatch(bundle + html, /@@[A-Z0-9_]+@@|\r/);
  for (const path of ["viewer/walk-multiplayer.js", "viewer/multiplayer.css", "viewer/multiplayer-net.mjs",
    "viewer/multiplayer-scene.mjs", "viewer/race-courses.mjs", "multiplayer/worker.mjs", "multiplayer/dev-relay.mjs"])
    assert.doesNotMatch(read(path).toString(), /border[-]left|[\u2013\u2014\r]/);
});
