import { studies } from "./traffic-studies.js";

export const days = ["weekday", "sat", "sun"], hours = ["08", "13", "17", "20"];
export const key = item => (item.v ? "j:" : "r:") + item.id;
export const reportSites = {
  "j-91150_-10223": "mount-auburn-aberdeen",
  "j-21894_-19789": "mount-auburn-jfk",
  "j-10987_-25166": "mount-auburn-dewolfe",
  "j-3454_-28725": "mount-auburn-putnam",
  "j-2354_-28705": "mass-trowbridge",
};

export function reportFor(item) {
  if (item.v && Object.hasOwn(reportSites, item.id))
    return studies.find(s => s.id === reportSites[item.id]);
}

export function entryUnit(basis) {
  return (basis === "study" ? "Cars" : basis === "sensor" ? "Light vehicles" : "vehicles") + " entering / hour";
}

export function playKind(item) {
  if (!item.v) return;
  if (item.study && studies.some(s => s.id === item.study && s.playback)) return "study";
  if (item.basis[0] === "sensor") return "sensor";
  if (reportFor(item)) return "scenario";
}

export function junctionGroups(junctions) {
  const groups = { study: [], sensor: [], scenario: [], other: [] };
  for (const item of [...junctions].sort((a, b) => a.name.localeCompare(b.name)))
    groups[playKind(item) || "other"].push(item);
  return [
    [`Play · ${groups.study.length} dated studies (Cars)`, groups.study],
    [`Play · ${groups.sensor.length} sensor averages (Light)`, groups.sensor],
    [`Play · ${groups.scenario.length} estimated scenarios`, groups.scenario],
    [`Other intersections (${groups.other.length})`, groups.other],
  ];
}

export function fillJunctions(select, junctions) {
  const playable = junctions.filter(playKind).length;
  select.replaceChildren(new Option(`Explore an intersection · ${playable} playable`, ""));
  for (const [label, items] of junctionGroups(junctions)) {
    if (!items.length) continue;
    const group = document.createElement("optgroup");
    group.label = label;
    for (const j of items) group.append(new Option(j.name, j.id));
    select.append(group);
  }
}

export function fillExamples(container, junctions, explore) {
  const examples = [
    junctions.find(j => j.study === "broadway-prospect"),
    junctions.find(j => j.id === "j87024_-24913"),
    junctions.find(j => reportSites[j.id] === "mount-auburn-jfk"),
  ];
  for (const site of examples) {
    const kind = site && playKind(site);
    if (!kind) continue;
    const label = { study: "Study", sensor: "Sensor", scenario: "Scenario" }[kind];
    const button = document.createElement("button"), badge = document.createElement("span");
    button.dataset.kind = kind;
    button.setAttribute("aria-label", `Try ${site.name} · ${label}`);
    badge.textContent = label;
    button.append(badge, site.name);
    button.onclick = () => explore(site);
    container.append(button);
  }
}

export function trafficSources(data, item) {
  const sources = [...new Set(item.src)].map(i => data.sources[i]).filter(Boolean);
  const report = reportFor(item);
  if (report) sources.push({
    name: `Related City report · ${report.date} · p${report.pages.includes("&") ? "p" : ""}. ${report.pages}`,
    url: report.source,
    note: `${report.credit}. ${report.note}`,
  });
  return sources;
}

export function trafficHash(hash, enabled, period, item) {
  const parts = hash.split("&").filter(p => p && !/^(flow|day|hour|flowPick)=/.test(p));
  if (enabled) {
    parts.push("flow=1", "day=" + days[period >> 2], "hour=" + hours[period % 4]);
    if (item) parts.push("flowPick=" + encodeURIComponent(key(item)));
  }
  return parts.join("&");
}

export function viewHash(x, y, width, period, item) {
  return trafficHash(`x=${x.toFixed(1)}&y=${y.toFixed(1)}&w=${Math.round(width)}`, true, period, item);
}

export function nearestHour(time) {
  return hours.reduce((best, h) => Math.abs(h - time) < Math.abs(best - time) ? h : best);
}

export function studyMapHref(id, start) {
  // The dated studies cover weekdays. The map offers four representative hours.
  const [h, m] = start.split(":").map(Number);
  const hour = nearestHour(h + m / 60);
  return `baseline.html#traffic=${encodeURIComponent(id)}&day=weekday&hour=${hour}`;
}

export function studyLink(item, slot, view = "plan") {
  const study = studies.find(s => s.id === item.study);
  if (!study?.playback) return;
  const match = slot === 0 || slot === 2 || (slot === 1 && study.group === "Daytime");
  return {
    href: study.playback.replace("view=plan", `view=${view}`) + (match ? `&at=${hours[slot]}:00` : ""),
    textContent: `${match ? "Play study" : "Other hours · weekday study"} · ${study.date} →`,
  };
}

function profileLink(id, slot, view, kind) {
  const day = slot >> 2, hour = slot % 4;
  const time = ["Weekday", "Sat", "Sun"][day] + " " + ["8 AM", "1 PM", "5 PM", "8 PM"][hour];
  return {
    href: `streets.html#site=${encodeURIComponent(id)}&view=${view}&day=${days[day]}&hour=${hours[hour]}`,
    textContent: `Play ${kind === "sensor" ? "sensor average" : "scenario"} · ${time} →`,
  };
}

export function playLink(item, slot, view = "plan") {
  const kind = playKind(item);
  if (kind === "study") return studyLink(item, slot, view);
  if (kind && item.v[slot] != null) return profileLink(item.id, slot, view, kind);
}

export function reportLink(site, slot = 0) {
  const id = Object.keys(reportSites).find(key => reportSites[key] === site.id);
  if (id) return profileLink(id, slot, "plan", "scenario");
}
