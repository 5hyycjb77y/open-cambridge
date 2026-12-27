import { viewHash } from "./traffic-links.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const dayNames = ["Weekday", "Saturday", "Sunday"];
const starts = ["8 AM", "1 PM", "5 PM", "8 PM"];

export function configureProfile(study) {
  const { profile, sensor } = study;
  for (const id of ["profiles", "endpoints", "profileSource"]) $(id).hidden = !profile;
  for (const id of ["range", "profile", "quarters", "studySource", "studyWhatIf"]) $(id).hidden = !!profile;
  $("basisTitle").textContent = !profile ? "Traffic counts" : sensor ? "Sensor average" : "Model scenario";
  $("units").textContent = !profile ? "motor vehicles" : sensor ? "Light / hour" : "est. vehicles / h";
  $("counted").textContent = $("baseHeading").textContent = !profile ? "Counted" : "Base";
  $("approachLabel").textContent = profile ? "Playable turns by approach" : "Motor vehicles by approach";
  $("turnNote").textContent = profile
    ? "Arms are relative to the crossing. N/A = not used. See Data & limits for the movement list."
    : "Includes buses and trucks. Rounded rows may not add up.";
  $("shiftLabel").textContent = profile ? "Switch trips to bikes" : "Switch cars to bikes";
  $("turnLabel").textContent = profile ? "Change turn share" : "Change car turns";
  $("demandLabel").textContent = profile ? "Vehicle demand" : "Motor vehicle demand";
  $("spread").textContent = profile
    ? "Playback spreads arrivals across the full hour without observed sub-hour timing."
    : "Playback spreads counts within their 15-minute intervals.";
  $("held").hidden = true;
}

function provenance(study, period) {
  const { reading, turns } = period;
  const { source, sensor, report, site } = study;
  $("provenance").textContent = sensor
    ? `${source.note} Retained dates: ${reading.datesUsed.join(", ")}.`
    : `Open Cambridge estimates entries and turns from mapped roads and traffic observations. These hourly figures are simulated. ${report.credit}, ${report.date}, pp. ${report.pages}: ${report.note}`;
  const links = sensor
    ? [[source.name, source.url], ["Sensor inventory", sensor.source.inventory]]
    : [[`Peak report · ${report.credit}`, report.source]];
  if (study.item.id === "j46585_-64708")
    links.push(["Mass Ave left-turn restriction", "https://www.cambridgema.gov/departments/transportation/news/2022/05/installationofbuslanesandseparatedbikelanesonsouthmassave"]);
  if (study.item.id === "j-91991_40369")
    links.push(["City signal installation · May 2024", "https://www.cambridgema.gov/departments/transportation/news/2024/05/newtrafficsignalinstalled"]);
  if (study.item.id === "j-50143_-12136")
    links.push(["City signal activation · November 2024", "https://www.cambridgema.gov/departments/transportation/news/2024/11/newtrafficsignalinstalledatmtauburnstreetandsparksstreet"]);
  const shared = ["j-3454_-28725", "j-2354_-28705"].includes(study.item.id);
  if (shared)
    links.push(["City intersection improvements · Mass Ave at Mt Auburn", "https://www.cambridgema.gov/streetsandtransportation/policiesordinancesandplans/visionzero/intersectionsafetyprogram/targetedintersectionimprovements"]);
  if (study.item.id === "j61298_-47739" || study.item.id === "j75075_-55412")
    links.push(["Broadway detour", "https://www.cambridgema.gov/departments/publicworks/news/2025/05/upcomingtrafficchangesonbroadway"]);
  const inman = ["j29189_-15071", "j31094_-15454"].includes(study.item.id);
  if (inman)
    links.push(["Inman Square signing plans · pp. 77, 80–81", "https://www.cambridgema.gov/-/media/Files/publicworksdepartment/Engineering/cityprojects/inmansquare/inmansq_ifb_compiledplans.pdf#page=77"]);
  if (!sensor) {
    for (const i of study.item.src) {
      const ref = globalThis.OC_TRAFFIC.sources[i];
      links.push([ref.name, ref.url]);
    }
  }
  $("sourceLinks").replaceChildren(...links.map(([text, href]) => {
    const link = document.createElement("a");
    Object.assign(link, { textContent: text + " ↗", href, target: "_blank", rel: "noopener" });
    return link;
  }));
  $("assumptions").textContent = [
    sensor
      ? "Light is a sensor class, not all motors. Entry → exit codes name the arms, not headings. Counts are means across the same retained dates."
      : "Entries use the map’s directional road estimates. Each entry splits by outgoing volume, weighting same-street exits three times as much. No U-turns or entries against mapped one-ways. Local turn bans may be missing.",
    site.note,
    shared && "Mt Auburn at Putnam and Mass Ave at Trowbridge are views of the same larger signal complex. Playback does not model controller coordination.",
    study.item.id === "j-91150_-10223" && "Lights represent the two Mt Auburn approaches and Aberdeen, not a separate light on Brattle. Play does not model separate arrow indications.",
    site.omit && "The flat street scene omits mapped wall or fence runs that cross the illustrated paths.",
    inman && "Turns conflicting with the Inman Square signing plans are set aside. Posted restrictions have not been field checked.",
    !site.signals.length && "No signal heads matched the map layer. Equipment positions and releases are illustrative, not surveyed.",
  ].filter(Boolean).join(" ");
  $("turnBasis").textContent = sensor ? "Light mean" : "Model";
  $("turnData").replaceChildren(...turns.map((t) => {
    const row = document.createElement("tr");
    const pair = sensor ? t.key.replace(">", " → ") : `${t.from} → ${t.to ?? "—"}`;
    row.insertCell().textContent = `${pair} · ${site.labels[t.from] ?? "Unmatched"} → ${site.labels[t.to] ?? "—"}`;
    row.insertCell().textContent = sensor ? String(t.value) : fmt(t.count);
    row.insertCell().textContent = t.held ? "Held out" : fmt(t.count);
    return row;
  }));
  $("turnLegend").textContent = sensor
    ? "The rounded map total is distributed by largest remainder before what-ifs. Held-out movements stay in the source total but are not animated or reassigned."
    : "These are illustrative turns, not taken from the peak report. Letters are local arm labels; use Plan to locate them.";
}

export function renderHour(study, period, slot, comparison, select) {
  const { item, sensor, report, site } = study;
  const { total, held, reading } = period;
  const { base, scenario } = comparison;
  const day = slot >> 2;
  const times = `${dayNames[day]} · ${starts[slot % 4]} ET`;
  $("date").textContent = times + (sensor ? ` · ${reading.nUsed} dates` : " · Estimate");
  const changes = $("shift").value !== "0" || $("traffic").value !== "0" || $("turn").value !== "0";
  const basis = sensor ? "Light · sensor avg" : "vehicles · model";
  $("foldedCount").textContent = changes
    ? `${fmt(scenario.totals.motor)} ${sensor ? "Light" : "vehicles"} · What if`
    : held ? `${fmt(base.totals.motor)} in play of ${fmt(total)}` : `${fmt(total)} ${basis}`;
  if (held || changes) $("date").textContent = `${times} · ${sensor ? "Sensor avg" : "Estimate"}`;
  $("foldedPeriod").textContent = "";
  $("motorTotal").textContent = fmt(total);
  $("motorComparison").textContent = `What if: ${fmt(scenario.totals.motor)}`;
  $("held").hidden = !held;
  $("held").textContent = `${fmt(held)} held out for unresolved movements. ${fmt(base.totals.motor)} in play before changes.`;
  $("smallprint").textContent = [
    sensor ? "Trimmed Light average, not all motors." : "Estimated entries and turns, not report counts.",
    "Paths and signals simulated.", item.confidence[slot] === "low" ? "Low confidence." : "Medium confidence.",
    site.note,
  ].filter(Boolean).join(" ");
  $("profileLink").textContent = sensor ? "City sensor data ↗" : "Peak report ↗";
  $("profileLink").href = sensor ? study.source.url : report.source;
  const hash = viewHash(...item.xy, 1400, slot, item);
  $("map").href = `baseline.html#${hash}`;
  $("atlasLink").href = `Cambridge.html#${hash}`;
  for (const [i, button] of [...$("days").children].entries()) {
    button.setAttribute("aria-pressed", day === i);
    button.onclick = () => select(i * 4 + slot % 4);
  }
  const max = Math.max(...item.v);
  for (let i = 0; i < 4; i++) {
    const index = day * 4 + i;
    const button = $("hours").children[i] ?? $("hours").appendChild(document.createElement("button"));
    button.setAttribute("aria-label", `${starts[i]} · ${fmt(item.v[index])} ${sensor ? "Light" : "estimated vehicles"}`);
    button.innerHTML = `${starts[i]}<b>${fmt(item.v[index])}</b><i style="width:${85 * item.v[index] / max}%"></i>`;
    button.setAttribute("aria-pressed", slot === index);
    button.onclick = () => select(index);
  }
  const rows = [
    [sensor ? "Light in play" : "Vehicles in play", "#43677d", fmt(base.totals.motor), fmt(scenario.totals.motor)],
    ["Bikes added", "#176e7b", "—", "+" + fmt(scenario.totals.bikes)],
  ];
  $("totals").innerHTML = rows.map(([name, color, count, changed]) =>
    `<tr><td><i style="background:${color}"></i>${name}</td><td>${count}</td><td>${changed}</td></tr>`).join("");
  provenance(study, period);
}
