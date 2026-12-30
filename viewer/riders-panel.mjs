// The switch, clock and panel for simulated bikes in Walk. Drawing is in walk-riders.js.
import { setLayer } from "./links.mjs";
import { together } from "./traffic-panel.mjs";
import { toHash } from "../bikes/model.mjs";
import { cambridgeTime, carDay, DAYS, MONTHS, readRiders, riderTime } from "./walk-riders.js";

const EVERY = 400, RELIST = 4000; // milliseconds between updates of the words, and of the list of bikes

// getOn(bike) starts a ride along with one, and leave() ends it.
// scene() tells what Walk is showing: {x, y, above, still, available, sky, cars, carsShown, trip}.
export function ridersPanel({ $, load, camera, solids, scene, notice, changed, opened, getOn, leave }) {
  let bikes = null, loading = null, request = 0, saved = null, moved = false, told = 0, listed = -Infinity, wanted = false;
  const shown = () => !!bikes?.group.visible;
  // The last request belongs in the address, so a shared link opens the same bikes.
  function save(value) {
    saved = value;
    const url = new URL(location.href);
    setLayer(url.searchParams, "riders", value ?? "0");
    history.replaceState(null, "", url);
  }
  function setTime({ month, day, minute }, keep = true) {
    leave();
    bikes.setTime(month, day, minute);
    bikes.choose(null);
    listed = -Infinity;
    if (keep) save(riderTime({ month, day, minute }));
    moved = true;
    told = 0;
  }
  // quiet: Walk turned this on by default, so say nothing and leave the panel closed.
  // failed: the bikes did not load, which is not a choice to keep in the address.
  async function show(on, asked, { quiet = false, failed = false } = {}) {
    const mine = ++request;
    changed();
    if (!on) {
      leave();
      if (bikes) { bikes.choose(null); bikes.group.visible = false; }
      scene().cars?.makeRoom([]);
      $("riderPanel").hidden = $("ridersClock").hidden = true;
      wanted = false;
      if (failed) saved = null;
      else save(null);
      return;
    }
    if (!bikes && !quiet) notice("Loading bikes…");
    try {
      const loaded = await (loading ??= load());
      if (mine !== request) return;
      bikes = loaded;
      wanted = !quiet;
      $("ridersClock").hidden = false;
    } catch (err) {
      loading = null;
      if (mine !== request) return;
      console.error(err);
      $("riders").checked = false;
      show(false, null, { failed: true });
      if (!quiet) notice("Simulated bikes could not load.");
      return;
    }
    // A saved bike link may name a different minute. Even if this fetch
    // finishes last, cars keep their clock and the bikes join it.
    const time = asked?.month >= 0 ? asked : cambridgeTime(new Date());
    const { cars } = scene();
    setTime(cars ? { ...time, ...together(cars, time.day) } : time, false);
    save(asked?.month >= 0 ? riderTime(time) : "1");
    if (!quiet && !scene().available) notice("Simulated bikes are available on today’s illustrated streets.");
  }
  function tick(dt) {
    if (!bikes) return;
    const at = scene(), { cars, sky, trip } = at, on = $("riders").checked, panel = $("riderPanel");
    const available = on && at.available, paused = !trip && !!sky?.fastForwarding;
    // The street stays clear until someone asks for the clock, a bike or a ride.
    const open = available && (wanted || !!bikes.chosen || !!at.riding || !!at.clockRequested);
    if (panel.hidden === open) { panel.hidden = !open; told = 0; }
    $("ridersClock").setAttribute("aria-pressed", String(open && !$("trafficBody").hidden && $("trafficPanel").dataset.kind === "bike"));
    const show = available && !paused && bikes.covers(at.x, at.y);
    if (show !== shown()) {
      bikes.group.visible = show;
      bikes.choose(null);
      if (!show) cars?.makeRoom([]);
      moved = true;
      told = 0;
      changed();
    }
    if (!available) return;
    if (!paused) {
      const time = bikes.time;
      let seconds = at.still ? 0 : dt;
      if (sky && !trip) {
        const clock = cambridgeTime(sky.instant);
        if (clock.month !== time.month || clock.day !== time.day || Math.abs(clock.minute - time.minute) > 0.0005) { bikes.setTime(clock.month, clock.day, clock.minute); moved = true; }
      } else if (trip || cars) {
        // A commute, or cars already on the street, keep the time for both.
        const clock = together(trip ?? cars, time.day);
        if (clock.day !== time.day || Math.abs(clock.minute - time.minute) > 1e-9) { bikes.setTime(time.month, clock.day, clock.minute); moved = true; }
        if (trip) seconds = trip.seconds ?? 0;
      } else if (!at.still && !document.hidden) { bikes.advance(dt); moved = true; }
      // Walking into view of new bikes has to place them even when the clock is still.
      if (show && (moved || seconds)) {
        const before = bikes.near;
        bikes.update(at.x, at.y, seconds, at.above, camera, { cars: at.carsShown ? cars.bodies : [], guest: trip?.guest });
        bikes.settle();
        if (at.carsShown) cars.makeRoom(bikes.bodies);
        if (moved || before || bikes.near) changed();
      }
      moved = false;
    }
    if (!open || $("trafficBody").hidden || $("trafficPanel").dataset.kind !== "bike") {
      told = listed = -Infinity;
      return;
    }
    if (performance.now() - told > EVERY) {
      told = performance.now();
      tell(at, paused);
    }
  }

  function tell({ x, y, sky, cars, carsShown }, paused) {
    const behindCar = (at, gap) => {
      const car = carsShown && cars.pick(at, camera, solids());
      return !!car && Math.hypot(car.pose.x - camera.position.x, car.pose.y + camera.position.z) < gap;
    };
    const seen = !paused && !bikes.chosen && bikes.near ? bikes.inView(camera, solids(), behindCar) : [];
    const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; }, { month, day, minute } = bikes.time;
    $("riderMap").href = "bikes/" + toHash({ days: DAYS }, { month, day, minute, show: "all" });
    put("riderNote", paused ? "Pause the Time Machine to show simulated bikes at the selected time."
      : !bikes.covers(x, y) ? "No simulated bikes here. They cover Cambridge."
      : (sky ? `Following the Time Machine, a ${DAYS[day]} in ${MONTHS[month]}. ` : "") + (bikes.near === 1 ? "1 bike nearby." : bikes.near + " bikes nearby.") +
        (bikes.chosen ? "" : !bikes.near ? " Try a busier street or time." : ` ${seen.length || "None"} in view. Pick one to ride along.`));
    const card = bikes.card();
    $("riderDetail").hidden = !card;
    const list = !card && !paused && bikes.near > 0 && bikes.covers(x, y);
    if ($("riderList").hidden === list) { $("riderList").hidden = !list; listed = -Infinity; }
    // Hold the list still while someone is choosing from it.
    if (list && (listed < 0 || !$("riderList").children.length || (performance.now() - listed > RELIST && !$("riderList").matches(":hover,:focus-within")))) offer(x, y, seen);
    if (!card) return;
    put("riderStatus", card.status);
    const rows = card.rows.flat().join("|");
    if ($("riderRows").dataset.rows === rows) return;
    $("riderRows").dataset.rows = rows;
    $("riderRows").replaceChildren(...card.rows.flatMap(([a, b]) => ["dt", "dd"].map((tag, i) => Object.assign(document.createElement(tag), { textContent: i ? b : a }))));
  }

  function choose(found) {
    if (!found || !shown()) return false;
    opened();
    bikes.choose(found);
    bikes.settle(); // it may have arrived while it was in the list
    listed = -Infinity;
    moved = true;
    told = 0;
    return !!bikes.chosen;
  }
  function offer(x, y, seen) {
    listed = performance.now();
    $("riderList").replaceChildren(...bikes.nearby(x, y, camera, seen, innerWidth <= 790 ? 3 : 4).map(({ o, name, to, feet, minutes, where }) => {
      const make = (tag, textContent = "") => Object.assign(document.createElement(tag), { textContent }), item = make("li"), button = make("button");
      button.type = "button";
      button.append(make("b", `${name} to ${to}`), make("span", `${Math.round(minutes)} min left, ${Math.max(10, Math.round(feet / 10) * 10)} ft away, ${where}`));
      button.onclick = () => getOn(o);
      item.append(button);
      return item;
    }));
  }

  $("riderRide").onclick = () => getOn(bikes.chosen);
  // On a phone, the trip details stay folded during a ride until asked for.
  function unfold(open) {
    $("riderPanel").classList.toggle("open", open);
    $("riderMore").setAttribute("aria-expanded", String(open));
  }
  $("riderMore").onclick = () => unfold(!$("riderPanel").classList.contains("open"));
  $("riderClear").onclick = () => { bikes.choose(null); moved = true; told = 0; };

  return {
    show, tick,
    // Open or close the clock without touching the bikes on the street.
    clock(on = !wanted) { changed(); return (wanted = on); },
    get requested() { return wanted || !!bikes?.chosen; },
    get time() { return $("riders").checked ? bikes?.time : null; },
    setTime(time, now) {
      setTime(time, !now);
      if (now) save("1");
    },
    get shown() { return shown(); },
    get streetBikes() { return shown() ? bikes.streetBikes : []; },
    // What cars should start at when they join bikes already on the street.
    get carTime() { return this.time ? { day: carDay(bikes.time.day), minute: bikes.time.minute } : undefined; },
    sameTime: (day, minute) => shown() && day === carDay(bikes.time.day) && Math.abs(minute - bikes.time.minute) < 0.01,
    // The bike at a point on the screen. car is the distance to a car there, if any.
    find: (x, y, { car, touch } = {}) => (shown() ? bikes.pick({ x, y }, camera, solids(), { width: innerWidth, height: innerHeight, reach: touch ? 32 : 22, car }) : null),
    choose,
    // The bike you ride along with. board() is false if it has gone.
    board(o) {
      if (o && !shown()) return false;
      if (!bikes) return false;
      bikes.board(o);
      unfold(false);
      if (!o) bikes.choose(null);
      listed = -Infinity;
      told = 0;
      moved = true;
      return !!bikes.ridden();
    },
    ridden: () => (shown() ? bikes.ridden() : null),
    release: () => bikes.release(),
    get route() { return bikes.route; },
    restore(value, quiet) {
      const asked = readRiders(value);
      if ($("riders").checked === asked.on && (!asked.on || value === saved)) return;
      $("riders").checked = asked.on;
      show(asked.on, asked, { quiet });
    },
  };
}
