// My commute: the form that sets up a trip, and the controls while it runs.
// Walk supplies the map, the router and the trip through `actions`. Addresses stay in
// memory here. They never go into the page link or browser storage.

import { clockText } from "../traffic/model.mjs";

const FEET_PER_MILE = 5280;
const DAY = 1440;

// Distances and times as a person would say them.
export function distanceText(feet) {
  if (feet < FEET_PER_MILE / 10) return Math.max(10, Math.round(feet / 10) * 10) + " ft";
  return (feet / FEET_PER_MILE).toFixed(1) + " mi";
}
export function durationText(seconds) {
  const minutes = Math.round(seconds / 60);
  if (seconds < 60) return "Under 1 min";
  if (minutes < 60) return minutes + " min";
  const rest = minutes % 60;
  return Math.floor(minutes / 60) + " hr" + (rest ? " " + rest + " min" : "");
}
export function arrivalText(minute, seconds) {
  const end = minute + seconds / 60;
  return "Arrive about " + clockText(end) + (end >= DAY ? " the next day" : "");
}
// "08:30" from a time field, or null while it is empty.
export function minuteOf(value) {
  const m = /^(\d\d):(\d\d)/.exec(value ?? "");
  return m && m[1] < 24 && m[2] < 60 ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function problemText(reason, mode) {
  const by = { walk: "walking", bike: "bike", drive: "driving" }[mode];
  return {
    start: "The start is too far from a mapped street. Trips stay inside Cambridge.",
    end: "The end is too far from a mapped street. Trips stay inside Cambridge.",
    same: "The start and end are the same place. Choose two different places.",
    none: "No " + by + " route between these places. Try another way to travel or another address.",
    failed: "The street network didn’t load. Check your connection and try again.",
    begin: "The trip couldn’t start. Try again.",
  }[reason] ?? "That route didn’t work. Try another address.";
}

// Which suggestion an arrow key moves to. -1 is the text field itself.
export function nextOption(key, active, count) {
  if (!count) return -1;
  if (key === "ArrowDown") return active + 1 < count ? active + 1 : 0;
  if (key === "ArrowUp") return active > 0 ? active - 1 : count - 1;
  return active;
}

const plainText = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
// Enter picks the first suggestion, but a nearby number or another street must be chosen.
export const likely = (hits) => (hits[0] && !hits[0].nearby && !hits[0].elsewhere ? hits[0] : null);
// Someone who types a whole address and moves on has already chosen it.
export const exact = (hits, text) => hits.find((h) => plainText(h.label) === plainText(text)) ?? null;

// The words in the trip controls for one status from Walk.
export function tripText(status) {
  const share = Math.max(0, Math.min(1, status.fraction || 0));
  return {
    street: status.street || "On the way",
    clock: status.clock || "",
    left: durationText(status.secondsLeft) + " left",
    speed: Math.round(status.mph || 0) + " mph",
    share,
    percent: Math.floor(share * 100),
    pause: status.paused ? "Resume" : "Pause",
    camera: status.seat ? "Outside view" : "First person",
    traffic: status.traffic || "",
  };
}

// The choices in the form and the route they give. Each change asks for a new route, and
// an answer to an earlier question is dropped.
export function createSetup({ plan, preview }, changed = () => {}) {
  // stops are places the visitor dragged the route to, in order.
  const trip = { from: null, to: null, mode: "walk", day: "weekday", minute: 8 * 60, stops: [] };
  let asked = 0, drawn = false, phase = "empty", route = null, problem = "";
  function draw(next) {
    if (!next && !drawn) return;
    drawn = !!next;
    preview(next);
  }
  function show(next, answer = null, reason = "") {
    phase = next;
    route = answer;
    problem = reason;
    draw(answer);
    changed();
  }
  async function find() {
    const request = ++asked;
    if (!trip.from || !trip.to) return show("empty");
    show("finding");
    let answer;
    try {
      answer = await plan({ from: trip.from, to: trip.to, mode: trip.mode, stops: trip.stops });
    } catch (e) {
      if (request !== asked) return;
      console.warn("Commute route unavailable", e);
      return show("problem", null, "failed");
    }
    if (request !== asked) return;
    if (answer?.ok) return show("ready", answer);
    // Another way to travel may have no way through the stops. The trip matters more.
    if (trip.stops.length) {
      trip.stops = [];
      return find();
    }
    show("problem", null, answer?.reason ?? "none");
  }
  return {
    get trip() { return { ...trip }; },
    get phase() { return phase; },
    get route() { return route; },
    get problem() { return problem; },
    get canStart() { return phase === "ready" && trip.minute !== null; },
    // Day and time change the light and traffic, but not the route.
    set(values) {
      const changes = (k) => k in values && values[k] !== trip[k];
      const ends = changes("from") || changes("to"), moved = ends || changes("mode");
      // A new start or end is a new trip. Another way to travel keeps the stops.
      Object.assign(trip, ends && { stops: [] }, values);
      return moved ? find() : changed();
    },
    swap() { return this.set({ from: trip.to, to: trip.from, stops: trip.stops.toReversed() }); },
    find,
    // Go through other stops. The route stays on the map meanwhile, and stays put if there is no way.
    async reroute(stops) {
      if (phase !== "ready") return;
      const request = ++asked;
      const answer = await plan({ from: trip.from, to: trip.to, mode: trip.mode, stops }).catch(() => null);
      if (request !== asked || !answer?.ok) return;
      trip.stops = stops;
      show("ready", answer);
    },
    // Closing the panel clears the map and drops any route still on its way.
    clear() {
      asked++;
      show("empty");
    },
  };
}

const text = (el, value) => { if (el.textContent !== value) el.textContent = value; };
const attr = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, String(value)); };

// One address field and its suggestions. Focus stays in the field, and
// aria-activedescendant follows the arrow keys.
function addressField(input, list, { search, here, choose, missing }) {
  const doc = input.ownerDocument;
  let hits = [], active = -1, asked = 0, chosen = null;
  function close() {
    asked++;
    list.hidden = true;
    active = -1;
    attr(input, "aria-expanded", false);
    input.removeAttribute("aria-activedescendant");
  }
  function mark(next) {
    active = next;
    list.querySelectorAll("li").forEach((item, i) => attr(item, "aria-selected", i === active));
    const item = list.querySelectorAll("li")[active];
    if (!item) return input.removeAttribute("aria-activedescendant");
    attr(input, "aria-activedescendant", item.id);
    item.scrollIntoView({ block: "nearest" });
  }
  // Keep the list above an on-screen keyboard, as Walk's own search does.
  function fit() {
    const v = doc.defaultView.visualViewport;
    list.style.maxHeight = "";
    if (v) list.style.maxHeight = Math.max(92, Math.min(196, v.offsetTop + v.height - list.getBoundingClientRect().top - 12)) + "px";
  }
  function take(place) {
    chosen = place;
    input.value = place.label;
    close();
    missing(false);
    choose(place);
  }
  function pick(hit) {
    if (!hit) return;
    if (!hit.here) return take(hit);
    const place = here();
    if (place) take({ ...place });
    else {
      close();
      missing("Your spot isn’t on a mapped street. Search for an address instead.");
    }
  }
  async function look() {
    const request = ++asked, typed = input.value.trim();
    // An empty field offers the visitor's own place on the map.
    let found = [{ label: "Use my spot on the map", here: true }];
    if (typed) {
      try { found = (await search(typed)) ?? []; }
      catch { found = []; }
      if (request !== asked) return;
    }
    hits = found;
    missing(hits.length ? false : "No address matches that. Try another number or street.");
    list.replaceChildren(...hits.map((hit, i) => {
      const item = doc.createElement("li");
      item.id = list.id + i;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", "false");
      item.toggleAttribute("data-here", !!hit.here);
      item.textContent = hit.label;
      item.onclick = () => pick(hit);
      return item;
    }));
    active = -1;
    input.removeAttribute("aria-activedescendant");
    list.scrollTop = 0;
    list.hidden = !hits.length;
    attr(input, "aria-expanded", !!hits.length);
    if (hits.length) fit();
  }
  input.addEventListener("input", () => {
    if (chosen) {
      chosen = null;
      choose(null);
    }
    look();
  });
  input.addEventListener("focus", () => {
    input.select();
    if (!chosen) look();
  });
  input.addEventListener("click", () => { if (list.hidden && !chosen) look(); });
  input.addEventListener("blur", () => {
    const typed = input.value.trim();
    close();
    if (chosen || !typed) return;
    const match = exact(hits, typed);
    if (match) take(match);
    else missing(hits.length ? "Choose an address from the list." : "No address matches that. Try another number or street.");
  });
  input.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (list.hidden) look();
      else mark(nextOption(e.key, active, hits.length));
    } else if (e.key === "Enter" && !list.hidden) {
      e.preventDefault();
      const hit = hits[active] ?? likely(hits);
      if (hit) pick(hit);
      else mark(0);
    } else if (e.key === "Escape" && !list.hidden) {
      // The first Escape closes the list. The next one closes the panel.
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  });
  // Pressing on the list must not take focus from the field.
  list.addEventListener("mousedown", (e) => e.preventDefault());
  return {
    close,
    get chosen() { return chosen; },
    put(place) {
      chosen = place;
      input.value = place?.label ?? "";
      missing(false);
      close();
    },
  };
}

export function createCommutePanel(root, actions) {
  const doc = root.ownerDocument;
  const get = (name) => root.querySelector("#commute" + name);
  const views = { setup: get("Setup"), trip: get("Trip"), done: get("Done") };
  const from = get("From"), to = get("To"), time = get("Time"), day = get("Day");
  const modes = [...root.querySelectorAll('input[name="commuteMode"]')];
  const start = get("Start"), retry = get("Retry"), info = get("Info"), rates = get("Rates");
  // Notes about a field: from, to or start. A field note wins over the route's own message.
  const notes = { from: "", to: "", start: "" };
  let opener = null, starting = false, leaving = false, slowUntil = 0, arrivedView = false;

  const focused = () => root.contains(doc.activeElement);
  const focus = (el) => el?.focus({ preventScroll: true });
  function view(name) {
    if (root.dataset.view === name) return false;
    root.dataset.view = name;
    for (const [key, el] of Object.entries(views)) el.hidden = key !== name;
    root.scrollTop = 0;
    return true;
  }

  const setup = createSetup({ plan: actions.plan, preview: actions.preview }, showSetup);
  function showSetup() {
    const { trip, phase, route } = setup;
    const note = notes.from || notes.to || notes.start ||
      (trip.minute === null ? "Enter a time to leave." : "") ||
      (phase === "problem" ? problemText(setup.problem, trip.mode) : "");
    const ready = setup.canStart && !note;
    get("Summary").hidden = !ready;
    get("Message").hidden = ready;
    get("Drag").hidden = !ready;
    get("Undo").hidden = !trip.stops.length;
    if (ready) {
      text(get("Total"), durationText(route.seconds) + " · " + distanceText(route.feet));
      text(get("Arrive"), arrivalText(trip.minute, route.seconds));
    } else {
      text(get("Message"), note || (phase === "finding" ? "Finding a route…" : "Choose a start and an end."));
    }
    info.toggleAttribute("data-problem", !!note);
    attr(from, "aria-invalid", !!notes.from || (phase === "problem" && setup.problem === "start"));
    attr(to, "aria-invalid", !!notes.to || (phase === "problem" && setup.problem === "end"));
    attr(time, "aria-invalid", trip.minute === null);
    retry.hidden = !(phase === "problem" && setup.problem === "failed");
    start.disabled = !setup.canStart || starting;
    text(start, starting ? "Starting…" : "Start");
  }
  const field = (input, list, end) => addressField(input, list, {
    search: actions.search,
    here: actions.here,
    choose(place) {
      notes.start = "";
      setup.set({ [end]: place });
    },
    missing(message) {
      notes[end] = message || "";
      showSetup();
    },
  });
  const fields = { from: field(from, get("FromList"), "from"), to: field(to, get("ToList"), "to") };

  get("Swap").onclick = () => {
    const ends = [fields.from.chosen, fields.to.chosen];
    // Text that was typed but never chosen has no place to swap, so it is cleared.
    fields.from.put(ends[1]);
    fields.to.put(ends[0]);
    setup.swap();
  };
  for (const mode of modes) mode.onchange = () => { if (mode.checked) setup.set({ mode: mode.value }); };
  time.oninput = () => setup.set({ minute: minuteOf(time.value) });
  day.onchange = () => setup.set({ day: day.value });
  get("Undo").onclick = () => {
    focus(start);
    setup.reroute([]);
  };
  retry.onclick = () => {
    focus(from);
    fields.from.close();
    setup.find();
  };
  start.onclick = async () => {
    if (start.disabled) return;
    notes.start = "";
    starting = true;
    leaving = false;
    fields.from.close();
    fields.to.close();
    showSetup();
    try {
      await actions.start({ route: setup.route, ...setup.trip });
    } catch (e) {
      console.warn("Commute could not start", e);
      notes.start = problemText("begin");
    }
    starting = false;
    showSetup();
  };

  const act = (name, fn) => { get(name).onclick = fn; };
  let paused = false;
  act("Pause", () => (paused ? actions.resume() : actions.pause()));
  act("Restart", () => actions.restart());
  act("Again", () => actions.restart());
  act("Camera", () => actions.camera());
  // End the trip, ignoring any status still on its way, and show the form again.
  function leave() {
    leaving = true;
    actions.end();
    toSetup();
  }
  act("End", leave);
  act("New", () => {
    leave();
    focus(from);
    from.select();
  });
  act("Close", () => {
    close();
    leaving = true;
    actions.end();
  });
  // Closing the form while a trip is still loading cancels it.
  function dismiss() {
    close();
    if (!starting) return;
    leaving = true;
    actions.end();
  }
  act("Off", dismiss);
  rates.onclick = (e) => {
    const rate = Number(e.target.closest("button")?.dataset.rate);
    if (rate) actions.setRate(rate);
  };

  function toSetup() {
    const inside = focused();
    if (!view("setup")) return;
    arrivedView = false;
    showSetup();
    // Only move focus if a control that just vanished had it.
    if (inside) focus(start.disabled ? from : start);
  }
  function showRates(status) {
    const list = status.rates ?? [];
    const key = list.join();
    if (rates.dataset.rates !== key) {
      rates.dataset.rates = key;
      rates.replaceChildren(...list.map((rate) => {
        const button = doc.createElement("button");
        button.type = "button";
        button.dataset.rate = rate;
        button.textContent = rate + "×";
        return button;
      }));
    }
    for (const button of rates.children) attr(button, "aria-pressed", Number(button.dataset.rate) === status.rate);
  }
  // Called several times a second, so write only what changed.
  function update(status) {
    if (!status) {
      leaving = false;
      return toSetup();
    }
    if (leaving) return;
    const inside = focused() || doc.activeElement === doc.body;
    root.hidden = false;
    paused = !!status.paused;
    const words = tripText(status);
    if (status.arrived) {
      if (!arrivedView) {
        arrivedView = true;
        view("done");
        text(get("Arrived"), "You’ve arrived");
        text(get("ArrivedAt"), [words.clock, status.street].filter(Boolean).join(" · "));
        if (inside) focus(get("Again"));
      }
      return;
    }
    arrivedView = false;
    if (view("trip")) {
      // Empty the message now, so a second arrival is announced again.
      text(get("Arrived"), "");
      slowUntil = 0;
      if (inside) focus(get("Pause"));
    }
    text(get("Street"), words.street);
    text(get("Clock"), words.clock);
    text(get("Left"), words.left);
    text(get("Speed"), words.speed);
    text(get("Pause"), words.pause);
    text(get("Camera"), words.camera);
    text(get("Traffic"), words.traffic);
    get("Bar").firstElementChild.style.transform = "scaleX(" + words.share.toFixed(4) + ")";
    attr(get("Bar"), "aria-valuenow", words.percent);
    // Hold the note briefly so short waits don't make it flicker.
    const now = performance.now();
    if (status.slowed) slowUntil = now + 1500;
    get("Slow").hidden = now >= slowUntil;
    showRates(status);
  }

  function open() {
    if (!root.hidden) return;
    // The Views menu closes behind the panel, so return to its button.
    const before = doc.activeElement;
    opener = before?.closest?.("details")?.querySelector("summary") ?? before;
    root.hidden = false;
    if (view("setup")) arrivedView = false;
    setup.find();
    // On a phone, focusing a field would raise the keyboard over the map.
    focus(doc.defaultView.matchMedia("(pointer: coarse)").matches ? root : from);
  }
  function close() {
    if (root.hidden) return;
    const inside = focused();
    const trip = root.dataset.view !== "setup";
    fields.from.close();
    fields.to.close();
    root.hidden = true;
    view("setup");
    arrivedView = false;
    setup.clear();
    if (!inside) return;
    const back = !trip && opener?.isConnected && opener !== doc.body ? opener : doc.getElementById("scene");
    focus(back);
  }
  // Typing in the form must not steer the walker or trigger Walk's shortcuts. During a trip
  // the panel has no fields, so Walk's keys, including Escape, still work.
  root.addEventListener("keydown", (e) => {
    if (root.dataset.view !== "setup") return;
    e.stopPropagation();
    if (e.key === "Escape" && !e.defaultPrevented) dismiss();
  });
  showSetup();
  return { open, close, update, reroute: setup.reroute, get stops() { return setup.trip.stops; } };
}
