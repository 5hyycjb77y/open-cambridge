// The switch, clock and panel for simulated bikes in Walk. Drawing is in walk-riders.js.
import { setLayer } from "./links.mjs";
import { toHash } from "../bikes/model.mjs";
import { cambridgeTime, carDay, DAYS, MONTHS, readRiders, riderTime } from "./walk-riders.js";

const EVERY = 400, RELIST = 4000; // milliseconds between updates of the words, and of the list of bikes

// getOn(bike) starts a ride along with one, and leave() ends it.
// scene() tells what Walk is showing: {x, y, above, still, available, sky, cars, carsShown, trip}.
export function ridersPanel({ $, load, camera, solids, scene, setCars, notice, changed, opened, getOn, leave }) {
  let bikes = null, loading = null, request = 0, saved = null, moved = false, told = 0, listed = -Infinity, shared = false, wanted = false;
  const shown = () => !!bikes?.group.visible;
  for (const [id, names] of [["riderMonth", MONTHS], ["riderDay", DAYS]]) $(id).append(...names.map((name, i) => Object.assign(document.createElement("option"), { value: i, textContent: name })));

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
    const { cars, sky, trip } = scene();
    if (cars && !sky && !trip && (cars.day !== carDay(day) || Math.abs(cars.minute - minute) > 0.5)) setCars(carDay(day), minute);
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
    if (asked?.month >= 0) setTime(asked);
    else {
      const now = cambridgeTime(new Date()), { cars } = scene();
      // Cars already on the street keep their time, and the bikes join them.
      setTime(cars ? { ...now, ...together(cars, now.day) } : now, false);
      save("1");
    }
    if (!quiet && !scene().available) notice("Simulated bikes are available on today’s illustrated streets.");
  }
  // The car simulation's time, on the nearest day that suits it.
  function together({ day, minute }, mine) {
    return { day: carDay(mine) === day ? mine : day === "saturday" ? 5 : day === "sunday" ? 6 : 1, minute: minute % 1440 };
  }

  function tick(dt) {
    if (!bikes) return;
    const at = scene(), { cars, sky, trip } = at, on = $("riders").checked, panel = $("riderPanel");
    const available = on && at.available, paused = !trip && !!sky?.fastForwarding;
    // The street stays clear until someone asks for the clock, a bike or a ride.
    const open = available && (wanted || !!bikes.chosen || !!at.riding);
    if (panel.hidden === open) { panel.hidden = !open; told = 0; }
    $("ridersClock").setAttribute("aria-pressed", String(wanted));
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
    if (show) {
      const time = bikes.time;
      let seconds = at.still ? 0 : dt;
      if (sky && !trip) {
        const clock = cambridgeTime(sky.instant);
        if (clock.month !== time.month || clock.day !== time.day || Math.abs(clock.minute - time.minute) > 0.0005) { bikes.setTime(clock.month, clock.day, clock.minute); moved = true; }
      } else if (trip || cars) {
        // A commute, or cars already on the street, keep the time for both.
        const clock = together(trip ?? cars, time.day);
        if (clock.day !== time.day || Math.abs(clock.minute - time.minute) > 0.0005) { bikes.setTime(time.month, clock.day, clock.minute); moved = true; }
        if (trip) seconds = trip.seconds ?? 0;
      } else if (!at.still && !document.hidden) { bikes.advance(dt); moved = true; }
      // Walking into view of new bikes has to place them even when the clock is still.
      if (moved || seconds) {
        const before = bikes.near;
        bikes.update(at.x, at.y, seconds, at.above, camera, { cars: at.carsShown ? cars.bodies : [], guest: trip?.guest });
        bikes.settle();
        if (at.carsShown) cars.makeRoom(bikes.bodies);
        if (moved || before || bikes.near) changed();
      }
      moved = false;
    }
    if (open && performance.now() - told > EVERY) {
      told = performance.now();
      tell(at, paused);
    }
  }

  function tell({ x, y, sky, cars, carsShown, trip, riding }, paused) {
    const behindCar = (at, gap) => {
      const car = carsShown && cars.pick(at, camera, solids());
      return !!car && Math.hypot(car.pose.x - camera.position.x, car.pose.y + camera.position.z) < gap;
    };
    const seen = !paused && !bikes.chosen && bikes.near ? bikes.inView(camera, solids(), behindCar) : [];
    const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; }, { month, day, minute } = bikes.time, panel = $("riderPanel");
    // Sit under the car panel when both are open.
    const above = $("carPanel").getBoundingClientRect();
    shared = !!cars && !trip && above.height > 0;
    panel.classList.toggle("shared", shared);
    if (shared) panel.style.setProperty("--under", Math.round(above.bottom + 8) + "px");
    else panel.style.removeProperty("--under");
    put("riderClock", paused ? "Paused" : bikes.clock());
    for (const [id, value] of [["riderMonth", month], ["riderDay", day], ["riderRail", Math.floor(minute)]]) if (document.activeElement !== $(id) || sky) $(id).value = value;
    for (const id of ["riderMonth", "riderDay", "riderRail", "riderNow"]) $(id).disabled = !!sky || !!trip || riding;
    $("riderRail").setAttribute("aria-valuetext", bikes.clock());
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

  const chosen = () => ({ month: +$("riderMonth").value, day: +$("riderDay").value, minute: bikes.time.minute });
  $("riderMonth").onchange = $("riderDay").onchange = () => setTime(chosen());
  // After a mouse or finger sets the time, the arrow keys go back to walking and biking.
  // Someone using the keyboard stays on the control.
  let byHand = false;
  $("riderPanel").addEventListener("pointerdown", () => { byHand = true; });
  $("riderPanel").addEventListener("keydown", () => { byHand = false; });
  for (const id of ["riderMonth", "riderDay", "riderRail"]) $(id).addEventListener("change", () => { if (byHand) $("scene").focus({ preventScroll: true }); });
  $("riderRail").oninput = () => setTime({ ...chosen(), minute: +$("riderRail").value });
  $("riderNow").onclick = () => { setTime(cambridgeTime(new Date()), false); save("1"); };
  $("ridersOff").onclick = () => { $("riders").checked = false; show(false); };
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
    clock() { changed(); return (wanted = !wanted); },
    get shown() { return shown(); },
    get streetBikes() { return shown() ? bikes.streetBikes : []; },
    // What cars should start at when they join bikes already on the street.
    get carTime() { return shown() ? { day: carDay(bikes.time.day), minute: bikes.time.minute } : undefined; },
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
