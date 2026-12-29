// Loaded by Walk only when the visitor opens Meet up or follows an invite.
import { writeCharacter } from "./walker.mjs";
import { courses, courseById, crossed, distance, gridStart, ordinal, standings } from "./race-courses.mjs";
import { join, newId, nickname, roomName, relayURL, RELAY_URL, phase, loadBest, saveBest, record, playback } from "./multiplayer-net.mjs";
import { sceneLayer } from "./multiplayer-scene.mjs";

const $ = id => document.getElementById(id);
const modes = { walk: "On foot", bike: "Bike", drone: "Drone", drive: "Car", row: "Rowing" };
function time(ms) {
  const ticks = Math.round(ms / 10);
  return Math.floor(ticks / 6000) + ":" + ((ticks % 6000) / 100).toFixed(2).padStart(5, "0");
}
const delta = ms => (ms > 0 ? "+" : "") + (ms / 1000).toFixed(2) + " s";
const put = (id, value) => { if ($(id).textContent !== value) $(id).textContent = value; };
const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
function action(title, click) {
  return Object.assign(make("button", title), { type: "button", onclick: click });
}

function pose({ x, y, state, ride, bike, walker, motion, costumed, input, lift }, ground) {
  const d = ride?.craft, r = ride?.pose;
  const mode = d ? "drone" : ride?.boat ? "row" : ride?.car ? "drive" : state.bike ? "bike" : "walk";
  const airborne = mode === "walk" && motion.feet !== null;
  const speed = d ? Math.hypot(d.vx, d.vy, d.vz) : r ? (r.mph || 0) * 22 / 15 : state.bike ? bike.speed : motion.speed;
  return { mode, x, y, z: d?.z ?? r?.lift ?? (airborne ? motion.feet : ground(x, y)),
    ...(mode === "bike" ? { pedal: input.pedal && !input.brake, lift } : {}),
    yaw: d?.yaw ?? r?.heading ?? (mode === "walk" && speed > .1 ? motion.heading : state.yaw),
    pitch: d?.pitch ?? r?.climb ?? 0, roll: d?.roll ?? (state.bike ? bike.lean * 3.4 : 0), speed, airborne,
    look: costumed && mode === "walk" ? "tim" : writeCharacter(walker.look) };
}

function buildPanel(meet) {
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL("./multiplayer.css?v=20261229", import.meta.url);
  document.head.append(css);
  meet.insertAdjacentHTML("beforeend", `
    <div id="meetPanel" class="card">
      <div class="meetTabs" role="group" aria-label="Meet up">
        <button id="roomTab" aria-pressed="true" aria-controls="roomPane">Room</button>
        <button id="racesTab" aria-pressed="false" aria-controls="racesPane">Races</button>
      </div>
      <section id="roomPane">
        <form id="meetForm" autocomplete="off">
          <div class="meetLine">
            <label>Room<input id="meetRoom" maxlength="32" spellcheck="false" required></label>
            <label>Nickname<input id="meetName" value="Rider 2" maxlength="18" spellcheck="false"></label>
          </div>
          <p id="meetPrivacy"></p>
          <p id="meetHost"></p>
          <div class="meetLine">
            <button class="primary" id="joinRoom">Join room</button>
            <button id="inviteRoom" type="button">Copy invite link</button>
          </div>
          <input id="manualInvite" aria-label="Invite link" readonly hidden>
        </form>
        <div class="meetLine" id="meetActions" hidden>
          <button id="meetWave" class="primary">Wave</button>
          <button id="leaveRoom">Leave room</button>
        </div>
        <p id="meetStatus" role="status"></p>
        <div id="meetPeers"></div>
      </section>
      <section id="racesPane" hidden></section>
    </div>`);
  document.body.insertAdjacentHTML("beforeend", `
    <div id="meetHud" hidden>
      <span id="meetArrow" aria-hidden="true">↑</span><strong id="meetGate"></strong>
      <span id="meetHeight"></span><span id="meetClock"></span><span id="meetPlace"></span><span id="meetSplit"></span>
      <button id="meetStop" aria-label="End race" title="End race">×</button>
    </div>
    <div id="meetCount" hidden></div>
    <section id="meetFinish" class="card" hidden aria-label="Race results">
      <h2 id="meetTitle"></h2><ol id="meetBoard"></ol><p id="meetBest"></p>
      <div class="meetLine"><button class="primary" id="meetReplay">Race again</button><button id="meetDone">Done</button></div>
    </section>`);
}

export function walkMultiplayer(T, api) {
  const { invite, notice, standingHeight } = api, meet = $("meet");
  buildPanel(meet);
  const relay = invite.get("relay") || RELAY_URL, endpoint = relay && relayURL(relay);
  const room = $("meetRoom"), name = $("meetName");
  room.value = roomName(invite.get("room")) || "oc-" + newId().slice(0, 8);
  put("meetPrivacy", "Joining shares your name, look, location and races. Anyone here can start a race.");
  put("meetHost", relay ? (endpoint ? "Relay " + endpoint.href : "Invalid relay address") : "Only tabs in this browser can meet.");
  $("joinRoom").disabled = !!relay && !endpoint;
  let link, audio, run, waveAt = 0, bellAt = 0, roster = "", nextList = 0, dirty = false;
  const now = () => link?.now() ?? Date.now();
  const here = () => pose(api.read(), standingHeight);
  const ignored = new Set();

  function soundOn() {
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
    } catch { /* Visual cues work without sound. */ }
  }
  function ding(volume, brass = false) {
    if (audio?.state !== "running") return;
    const t = audio.currentTime;
    for (const [frequency, gain] of brass ? [[1370, 1], [2130, .54], [3070, .24]] : [[880, 1], [1320, .36]]) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = frequency;
      g.gain.setValueAtTime(volume * gain, t);
      g.gain.exponentialRampToValueAtTime(.0001, t + (brass ? .88 : .43));
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 1);
    }
  }
  const layer = sceneLayer(T, api, ding);
  function tab(racing) {
    $("roomPane").hidden = racing;
    $("racesPane").hidden = !racing;
    $("roomTab").setAttribute("aria-pressed", !racing);
    $("racesTab").setAttribute("aria-pressed", racing);
    if (!racing) return;
    const pane = $("racesPane");
    pane.replaceChildren();
    for (const c of courses) {
      const best = loadBest(c);
      const row = make("div", "");
      row.className = "meetCourse";
      const line = make("div", "");
      line.className = "meetLine";
      const shared = action("Race room", () => {
        if (!link) { tab(false); put("meetStatus", "Join a room first to race together."); return; }
        begin(c, false);
      });
      shared.className = "primary";
      line.append(shared, action("Solo ghost", () => begin(c, true)));
      const record = best ? "Best " + time(best.splits.at(-1)) : "No time yet";
      row.append(make("h3", c.title), make("p", modes[c.mode] + " · " + c.gates.length + " gates · " + record), line);
      pane.append(row);
    }
    pane.append(make("p", "Solo saves your best run on this device. Race it next time."));
  }
  $("roomTab").onclick = () => tab(false);
  $("racesTab").onclick = () => tab(true);
  meet.addEventListener("toggle", () => {
    if (!meet.open) return;
    nextList = 0;
    if (!$("racesPane").hidden) tab(true);
  });

  function list(now) {
    if (!link || !meet.open || now < nextList) return;
    nextList = now + 250;
    const peers = [...link.peers.values()].map(({ latest: p }) => [p.id, p.name, p.mode, now - p.waveAt < 3000]);
    const key = JSON.stringify(peers);
    if (roster === key) return;
    roster = key;
    const rows = $("meetPeers");
    rows.replaceChildren();
    if (!peers.length) rows.append(make("p", "You are here. Invite a friend to join."));
    for (const [id, label, mode, waving] of peers) {
      const row = make("div", "");
      row.className = "meetPeer";
      row.append(make("strong", label + (waving ? " 👋" : "")), make("span", modes[mode]), action("Go to", () => {
        const p = link?.peers.get(id)?.latest;
        if (!p) return;
        stop();
        meet.open = false;
        // Approach from behind so the friend is visible immediately.
        const go = { ...p, x: p.x - 12 * Math.sin(p.yaw), y: p.y - 12 * Math.cos(p.yaw) };
        if (p.mode === "row") Object.assign(go, { mode: "drone", z: p.z + 24 });
        api.go(go).catch(() => notice("Could not reach this location."));
      }));
      rows.append(row);
    }
  }
  $("inviteRoom").onclick = async () => {
    const url = new URL(location.pathname, location.href);
    url.searchParams.set("room", room.value = roomName(room.value) || "oc-" + newId().slice(0, 8));
    if (endpoint) url.searchParams.set("relay", endpoint.href);
    try {
      await navigator.clipboard.writeText(url.href);
      put("meetStatus", "Invite copied.");
    } catch {
      const field = $("manualInvite");
      field.hidden = false;
      field.value = url.href;
      field.select();
    }
  };
  function connected(on) {
    room.disabled = name.disabled = $("joinRoom").hidden = on;
    $("meetActions").hidden = !on;
    meet.classList.toggle("connected", on);
    $("manualInvite").hidden = true;
    roster = "";
    $("meetPeers").replaceChildren();
  }
  function leave() {
    link?.close();
    link = null;
    stop();
    ignored.clear();
    bellAt = waveAt = 0;
    connected(false);
    put("meetStatus", "Left room.");
    tab(false);
  }
  $("leaveRoom").onclick = leave;
  $("meetWave").onclick = () => {
    waveAt = now();
    put("meetStatus", "You waved to the room.");
  };
  $("meetForm").onsubmit = e => {
    e.preventDefault();
    if (link || $("joinRoom").disabled) return;
    room.value = roomName(room.value);
    if (!room.value) { put("meetStatus", "Choose a room with letters or numbers."); return; }
    name.value = nickname(name.value);
    soundOn();
    put("meetStatus", "Joining room...");
    try {
      link = join({ room: room.value, relay, read() {
        syncRace(now());
        return { ...here(), name: name.value, waveAt, bellAt, race: run && !run.solo && (run.host || run.ready) && now() - run.race.created < 3590000 ? run.race : null };
      }, status(text, failed) {
        if (failed) leave();
        put("meetStatus", text);
      } });
      connected(true);
    } catch { leave(); put("meetStatus", "Room unavailable. Solo races still work."); }
  };
  addEventListener("pagehide", leave);

  function stop() {
    run = null;
    layer.clear();
    dirty = true;
    $("meetHud").hidden = $("meetCount").hidden = $("meetFinish").hidden = true;
    if (!link && audio) { audio.close().catch(() => {}); audio = null; }
  }
  $("meetDone").onclick = $("meetStop").onclick = stop;
  $("meetReplay").onclick = () => begin(run.c, run.solo);
  function begin(c, solo, offered) {
    stop();
    soundOn();
    meet.open = false;
    const race = offered ? { ...offered, splits: [] } : { id: newId(), course: c.id, created: now(), start: 0, splits: [] };
    const current = run = { c, race, solo, host: !offered, best: loadBest(c), ready: false, frames: [], entrants: new Map() };
    ignored.add(race.id);
    $("notice").hidden = true;
    $("meetHud").hidden = false;
    put("meetGate", c.title);
    for (const id of ["meetClock", "meetHeight", "meetPlace", "meetSplit"]) put(id, "");
    $("meetArrow").hidden = true;
    const start = solo ? c.start : gridStart(c, [link.id, ...link.peers.keys()], link.id);
    api.go(start).then(() => {
      if (run !== current) return;
      current.ready = true;
      current.prev = here();
      syncRace(now());
    }).catch(() => {
      if (run === current) { stop(); notice("Could not load the course."); }
    });
  }

  // The host waits for loaded scenes, then publishes one absolute start.
  // Repeat it in every pose, so missed updates never lose the countdown.
  function syncRace(t) {
    const peers = link ? [...link.peers.values()].map(peer => peer.latest) : [];
    for (const { race: r } of peers) {
      if (!r || ignored.has(r.id)) continue;
      if (r.created < t - 45000 || (r.start && r.start <= t) || run?.solo ||
          (run && !run.done && (run.race.start || run.race.id < r.id))) {
        ignored.add(r.id);
        continue;
      }
      begin(courseById(r.course), false, r);
    }
    if (!run || run.done) return;
    const { race, ready, host, solo } = run;
    if (!race.start && ready) {
      if (host) {
        if (solo || t - race.created > 15000 || peers.every(p => p.race?.id === race.id)) race.start = t + 3200;
      } else {
        const start = peers.find(p => p.race?.id === race.id && p.race.start)?.race.start;
        if (start) race.start = start;
      }
    }
    if ((!race.start && t - race.created > 45000) || t - race.created > 3500000) {
      stop();
      notice("Race timed out.");
    }
  }

  function order(p) {
    const { c, solo, race, best, entrants } = run;
    if (link && !solo) {
      for (const { latest } of link.peers.values()) {
        if (latest.race?.id === race.id && latest.race.course === c.id) entrants.set(latest.id, latest);
      }
      for (const [id, other] of entrants) {
        if (other.race.splits.length < c.gates.length && link.peers.get(id)?.latest.race?.id !== race.id) entrants.delete(id);
      }
    }
    if (solo && best) {
      const elapsed = now() - race.start;
      const ghost = playback(c, best.frames, elapsed);
      entrants.set("ghost", { ...ghost, id: "ghost", race: { splits: best.splits.filter(t => t <= elapsed) } });
    }
    const me = { ...p, id: link?.id ?? "me", name: "You", race };
    const ranked = standings(c, [me, ...entrants.values()]);
    const i = race.splits.length - 1;
    const splits = [...entrants.values()].map(e => e.race.splits[i]).filter(Number.isFinite);
    if (solo && best && i >= 0) splits.push(best.splits[i]);
    put("meetPlace", ordinal(ranked.indexOf(me) + 1) + " of " + ranked.length);
    put("meetSplit", splits.length ? delta(race.splits[i] - Math.min(...splits)) : "");
    return ranked;
  }
  function finish(ranked) {
    const { c, race, frames } = run;
    if (!run.done) {
      run.done = true;
      layer.showGate(null);
      $("meetHud").hidden = $("meetCount").hidden = true;
      $("meetFinish").hidden = false;
      put("meetTitle", c.title);
      const saved = saveBest(c, { frames, splits: race.splits });
      put("meetBest", saved === null ? "Could not save this run." : saved ? "New personal best" :
        "Personal best " + time(loadBest(c)?.splits.at(-1) ?? race.splits.at(-1)));
    }
    const lines = ranked.map(p => p.name + " · " + (p.race.splits.length === c.gates.length
      ? time(p.race.splits.at(-1)) : p.race.splits.length + "/" + c.gates.length + " gates"));
    if (run.board !== lines.join("|")) {
      run.board = lines.join("|");
      $("meetBoard").replaceChildren(...lines.map(line => make("li", line)));
    }
  }

  function raceFrame(p, poses, t) {
    const { race, c, frames, best, solo, ready } = run;
    const splits = race.splits, elapsed = t - race.start;
    if (run.done) return finish(order(p));
    if (!ready || !race.start) {
      put("meetGate", ready ? "Waiting for riders" : "Loading course");
      return;
    }
    if (p.mode !== c.mode || distance(p, run.prev) > 85) {
      stop();
      return notice("Race ended. Return to the start to try again.");
    }
    if (elapsed < 850) {
      $("meetCount").hidden = false;
      put("meetCount", elapsed < 0 ? String(Math.min(3, Math.ceil(-elapsed / 1000))) : "Go!");
    } else $("meetCount").hidden = true;
    if (elapsed >= 0) {
      const hit = crossed(run.prev, p, c.gates[splits.length], c.radius);
      if (hit) { splits.push(elapsed); ding(.07); }
      const done = splits.length === c.gates.length;
      record(frames, elapsed, p, done);
      if (done) return finish(order(p));
      if (solo && best && elapsed <= best.splits.at(-1)) {
        const ghost = playback(c, best.frames, elapsed);
        // Keep a coincident replay from covering the rider at the start.
        if (distance(p, ghost) > 2) poses.set("ghost", ghost);
      }
    }
    run.prev = p;
    order(p);
    const i = splits.length, gate = c.gates[i];
    layer.showGate(c, i);
    put("meetGate", "Gate " + (i + 1) + "/" + c.gates.length);
    put("meetClock", time(Math.max(0, elapsed)));
    const height = gate.z - p.z;
    put("meetHeight", Math.abs(height) > 8 ? (height > 0 ? "+" : "") + Math.round(height) + " ft" : "");
    $("meetArrow").hidden = false;
    $("meetArrow").style.transform = "rotate(" + (Math.atan2(gate.x - p.x, gate.y - p.y) - p.yaw) + "rad)";
    $("meetArrow").title = Math.round(distance(p, gate)) + " ft";
  }
  return {
    bell() { if (link) bellAt = now(); },
    get waiting() { return run && (!run.ready || phase(run.race, now()) === "countdown"); },
    frame(dt) {
      const refresh = dirty;
      dirty = false;
      if (!link && !run) return refresh;
      const t = now(), poses = new Map(), p = here();
      list(t);
      if (link) for (const id of link.peers.keys()) poses.set(id, link.peers.sample(id, t));
      if (run) raceFrame(p, poses, t);
      layer.draw(poses, dt, t);
      const redraw = refresh || poses.size > 0 || !!run;
      dirty = poses.size > 0;
      return redraw;
    },
  };
}
