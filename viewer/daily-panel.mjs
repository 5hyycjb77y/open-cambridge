import { clockText } from "../traffic/model.mjs";
import { population } from "./daily-life.mjs";

export function createDailyPanel(root, actions) {
  const get = id => root.querySelector("#" + id);
  const person = get("dailyPerson"), trip = get("dailyTrip"), choices = get("dailyChoices"), info = get("dailyInfo");
  const play = get("dailyPlay"), rate = get("dailyRate");
  let selection, index, serial = 0;
  function close() {
    serial++;
    root.hidden = true;
    if (root.contains(document.activeElement)) document.getElementById("scene").focus();
  }
  function button(label, fn) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = label;
    node.onclick = fn;
    return node;
  }
  function show(resident, k, elapsed = 0) {
    selection = resident;
    index = k;
    person.textContent = resident.name + " · " + resident.job;
    info.textContent = "Fictional weekday · Choose a leg to join";
    trip.hidden = true;
    choices.replaceChildren(...resident.legs.map((leg, i) => {
      const node = button(clockText(leg.start / 60) + "   " + leg.title, () => join(i));
      if (i === index) node.setAttribute("aria-current", "step");
      return node;
    }));
    if (elapsed > 0) choices.prepend(button("Join here", () => join(index, elapsed)));
  }
  async function join(k, elapsed = 0) {
    const resident = selection;
    choices.hidden = true;
    try {
      if (await actions.start(resident, k, elapsed) === false) return; // closed while it loaded
      selection = resident;
      index = k;
      root.hidden = trip.hidden = false;
      person.textContent = resident.name + " · " + resident.job;
      get("dailyLeg").textContent = resident.legs[index].title;
      get("dailyNext").disabled = index + 1 === resident.legs.length;
    } catch (err) {
      info.textContent = "Could not start this leg. Try again in street view.";
      choices.hidden = false;
      console.warn(err);
    }
  }
  function update(status) {
    const { arrived, clock, paused, rate: speed, slowed } = status;
    info.textContent = clock + " · " + (arrived ? "Arrived" : paused ? "Paused" : slowed ? "Loading the street…" : "Fictional weekday");
    play.textContent = arrived ? "Replay" : paused ? "Resume" : "Pause";
    rate.textContent = speed + "×";
    if (arrived && !paused && index + 1 < selection.legs.length) {
      // Skip indoor time and waiting at stops. A single queued transition
      // lets the current frame finish before releasing its ride.
      actions.change(t => t.pause());
      const version = serial;
      setTimeout(() => {
        if (!root.hidden && version === serial && !trip.hidden) join(index + 1);
      }, 1800);
    }
  }
  async function open(hit) {
    const version = ++serial;
    root.hidden = choices.hidden = false;
    trip.hidden = true;
    choices.replaceChildren();
    person.textContent = "Walk with a neighbor";
    info.textContent = "Finding people nearby…";
    try {
      const daily = await actions.load();
      if (version !== serial) return;
      if (hit) return show(hit.resident, hit.index, hit.elapsed);
      const now = actions.now(), count = daily.outside(now);
      info.textContent = clockText(now / 60) + " · Model estimates " + (100 * count / population).toFixed(2) + "% of residents on foot.";
      const ari = daily.story;
      choices.append(button("Ari’s day · Huron → Kendall → Central", () => show(ari, 0)));
      for (const { resident, index, elapsed } of actions.nearby().slice(0, 4)) {
        choices.append(button(resident.name + " · " + resident.legs[index].title, () => show(resident, index, elapsed)));
      }
    } catch {
      if (version === serial) info.textContent = "Could not load the day. Reopen this panel to retry.";
    }
  }
  get("dailyOff").onclick = () => { actions.end(); close(); };
  get("dailyNext").onclick = () => join(index + 1);
  get("dailyPlan").onclick = () => { actions.end(); open({ resident: selection, index }); };
  play.onclick = () => {
    serial++;
    actions.change(t => t.arrived ? t.restart() : t.paused ? t.resume() : t.pause());
  };
  rate.onclick = () => actions.change(t => t.setRate(t.rates[(t.rates.indexOf(t.rate) + 1) % t.rates.length]));
  root.addEventListener("keydown", e => {
    if (!trip.hidden && e.key.toLowerCase() === "v") return;
    e.stopPropagation();
    if (e.key === "Escape") get("dailyOff").click();
  });
  return { close, open, update };
}
