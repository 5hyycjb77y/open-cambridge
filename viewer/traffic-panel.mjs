// Both simulations use Cambridge time. The car model only distinguishes
// weekdays from Saturday and Sunday. Keep a compatible bicycle weekday.
import { clockText } from "../traffic/model.mjs";
import { cambridgeTime, carDay, DAYS, MONTHS } from "./walk-riders.js";

// Resolve saved links before either network request. An explicit car time
// takes priority, but turning cars on by default must not reset a bike link.
export function linkedTrafficTime(car, bike) {
  if (!car.on || car.day || !(bike.month >= 0)) return car;
  return { ...car, day: carDay(bike.day), minute: bike.minute };
}

export function together({ day, minute }, mine) {
  return {
    day: carDay(mine) === day ? mine : day === "saturday" ? 5 : day === "sunday" ? 6 : 1,
    minute: minute % 1440,
  };
}

// Disclosure and simulation state are independent. Only Display toggles
// a layer. Selecting a vehicle opens the controls for that type of ride.
export function trafficPanel({ $, read, setTime, cancelOffers }) {
  const panel = $("trafficPanel"), toggle = $("trafficToggle"), body = $("trafficBody");
  const exact = $("trafficTime"), rail = $("carRail"), carDate = $("carDay"), month = $("riderMonth"), day = $("riderDay");
  for (const [select, names] of [[month, MONTHS], [day, DAYS]]) {
    select.append(...names.map((textContent, value) => Object.assign(document.createElement("option"), { value, textContent })));
  }
  let preferred = "car", last = "", byHand = false;

  function update() {
    const { cars, bikes, ride, machine, paused } = read();
    const available = !!(cars || bikes);
    if (panel.hidden === available) panel.hidden = !available;
    if (!available) {
      if (!body.hidden) close();
      return;
    }
    // Which layer loads first should not decide which options open.
    const active = ride || (cars && bikes ? preferred : cars ? "car" : "bike");
    const minute = Math.floor((cars ?? bikes).minute % 1440);
    const key = [active, ride, machine, paused, cars?.day, bikes?.month, bikes?.day, minute].join("/");
    if (key === last) return;
    last = key;
    panel.dataset.kind = active;
    $("trafficTabs").hidden = !!ride || !cars || !bikes;
    $("trafficCars").setAttribute("aria-pressed", String(active === "car"));
    $("trafficBikes").setAttribute("aria-pressed", String(active === "bike"));
    $("trafficSchedule").hidden = exact.hidden = !!ride || machine;
    $("carClock").hidden = !exact.hidden;
    // Let someone finish typing even when the simulation crosses a minute.
    if (document.activeElement !== exact) exact.valueAsNumber = minute * 60000;
    $("carClock").textContent = paused ? "Paused" : clockText(minute);
    rail.setAttribute("aria-valuetext", clockText(minute));
    rail.value = minute;
    carDate.hidden = !!bikes;
    month.hidden = day.hidden = !bikes;
    if (bikes) {
      month.value = bikes.month;
      day.value = bikes.day;
    } else carDate.value = cars.day;
  }

  function open(kind = panel.dataset.kind || preferred) {
    if (kind !== "car") cancelOffers();
    preferred = kind;
    body.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.title = "Collapse traffic controls";
    body.scrollTop = 0;
    last = "";
    update();
  }
  function close() {
    body.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.title = "Show traffic controls";
    cancelOffers();
  }
  toggle.onclick = () => body.hidden ? open() : close();
  $("trafficClose").onclick = () => {
    close();
    toggle.focus({ preventScroll: true });
  };
  $("trafficCars").onclick = () => open("car");
  $("trafficBikes").onclick = () => open("bike");

  function change(now, minute) {
    const { cars, bikes, ride, machine } = read();
    if (ride || machine || !(cars || bikes)) return;
    const time = now ? cambridgeTime(new Date()) : {
      month: +month.value, day: +day.value, minute: minute ?? (cars ?? bikes).minute % 1440,
    };
    const trafficDay = bikes || now ? carDay(time.day) : carDate.value;
    setTime(cars && { day: trafficDay, minute: time.minute }, bikes && time, now);
    update();
  }
  $("carNow").onclick = () => change(true);
  rail.oninput = () => change(false, +rail.value);
  exact.onchange = () => {
    const minute = exact.valueAsNumber / 60000;
    if (Number.isInteger(minute) && minute >= 0 && minute < 1440) change(false, minute);
  };
  exact.onblur = () => { last = ""; update(); }; // Restore the clock after an incomplete edit.
  month.onchange = day.onchange = carDate.onchange = () => change(false);
  // A pointer selection gives movement keys back to the street. Keyboard
  // users keep focus on their date or time control.
  body.addEventListener("pointerdown", () => { byHand = true; });
  body.addEventListener("keydown", () => { byHand = false; });
  for (const input of [carDate, month, day, rail]) input.addEventListener("change", () => {
    if (byHand) $("scene").focus({ preventScroll: true });
  });
  return { open, close, update, get expanded() { return !body.hidden; } };
}
