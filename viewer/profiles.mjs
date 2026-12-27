import observations from "../traffic/inputs/observations.json" with { type: "json" };
import { days, hours, reportSites } from "./traffic-links.js";
import { studies } from "./traffic-studies.js";
import { exitLeg } from "./playback.mjs";
import east from "./profile-east.mjs";
import central from "./profile-central.mjs";
import west from "./profile-west.mjs";
import reports from "./profile-report.mjs";

const geometry = { ...east, ...central, ...west, ...reports };
const releases = [[32, "NS"], [40, "clear"], [72, "EW"], [80, "clear"]];
const heldBack = {
  "j61298_-47739": (from) => from === "E",
  "j75075_-55412": (from, to) => from === "S" || to === "W",
  "j-19248_-10431": (from) => from === "S",
  "j-46841_21266": (from) => from === "E",
  "j-20943_39979": (from) => from === "W",
  "j46585_-64708": (from, to) => from === "E" && to === "S",
  "j29189_-15071": (from, to) => from + to === "ES" || from + to === "WN",
  "j31094_-15454": (from, to) => ["ES", "WN", "SE"].includes(from + to),
};

export const periodKey = (slot) => ({ day: days[slot >> 2], hour: hours[slot % 4] });

export function profileSettings(params, profiles) {
  const id = params.get("site");
  if (!Object.hasOwn(profiles, id)) return;
  const day = days.indexOf(params.get("day"));
  const hour = hours.indexOf(params.get("hour")?.padStart(2, "0"));
  return { id, study: profiles[id], slot: 4 * Math.max(0, day) + (hour < 0 ? 2 : hour) };
}

export function createProfiles(city) {
  const profiles = {};
  for (const item of city.junctions) {
    const { id, name } = item;
    if (!Object.hasOwn(geometry, id)) continue;
    const site = { ...geometry[id], phases: releases };
    const source = city.sources[item.src[0]];
    const sensor = site.sensor && observations.sites.find((s) => source.note.includes(s.id));
    const report = studies.find((s) => s.id === reportSites[id]);
    if (!sensor && !report) throw new Error(`No profile source for ${name}`);
    const roads = Object.entries(site.roads ?? {}).map(([arm, roadId]) => {
      const links = [roadId, ...site.also?.[arm] ?? []].map((rid) => {
        const road = city.roads.find((r) => r.id === rid);
        if (!road || (road.from === id) === (road.to === id)) throw new Error(`Invalid link: ${rid}`);
        return { name: road.name, flows: road.from === id ? [road.r, road.f] : [road.f, road.r] };
      });
      const volume = (direction) => item.v.map((_, i) => links.reduce((n, r) => n + r.flows[direction][i], 0));
      return { arm, enter: volume(0), leave: volume(1), name: links[0].name, held: roadId === "Putnam_Ave_27" };
    });
    profiles[id] = {
      name, site, item, sensor, source, report, roads, profile: true,
      data: { approaches: site.labels },
      codes: Object.fromEntries(Object.entries(site.sensor ?? {}).map(([code, arm]) => [arm, code])),
    };
  }
  return profiles;
}

function apportion(turns, total) {
  let extra = total;
  for (const t of turns) {
    t.count = Math.floor(t.value);
    extra -= t.count;
  }
  if (extra < 0 || extra > turns.length) throw new Error("Turn totals do not reconcile");
  const ranked = turns.slice().sort((a, b) => (b.value % 1) - (a.value % 1));
  for (let i = 0; i < extra; i++) ranked[i].count++;
  return turns;
}

function estimates(roads, slot) {
  return roads.flatMap((origin) => {
    const entries = origin.enter[slot];
    if (!entries) return [];
    if (origin.held) return [{ from: origin.arm, value: entries, count: entries, held: true }];
    const exits = roads.filter((r) => r !== origin && r.leave[slot] > 0);
    const weight = (r) => r.leave[slot] * (origin.name === r.name ? 3 : 1);
    const total = exits.reduce((s, r) => s + weight(r), 0);
    return apportion(exits.map((r) => ({
      from: origin.arm, to: r.arm, value: entries * weight(r) / total,
    })), entries);
  });
}

export function profileHour(study, slot) {
  const { sensor, item, site, roads } = study;
  const { day, hour } = periodKey(slot);
  const reading = sensor?.profiles[`${day}-${hour}`];
  const total = item.v[slot];
  const turns = reading ? apportion(Object.entries(reading.turns).map(([key, value]) => {
    const [a, b] = key.split(">");
    return {
      key, value, from: site.sensor[a], to: item.id === "j-19248_-10431" && b === "N" ? "E" : site.sensor[b],
      held: !!heldBack[item.id]?.(a, b),
    };
  }), total) : estimates(roads, slot);
  for (const t of turns) {
    if (t.held) continue;
    t.move = [0, 1, 2, 3].find((m) => exitLeg(t.from, m) === t.to);
    if (t.move == null || !site.labels[t.from] || !site.labels[t.to])
      throw new Error(`Unmapped movement at ${item.name}: ${t.key}`);
  }
  if (turns.reduce((s, t) => s + t.count, 0) !== total)
    throw new Error(`Missing demand at ${item.name}`);
  const held = turns.filter((t) => t.held).reduce((s, t) => s + t.count, 0);
  const active = turns.filter((t) => !t.held && t.count > 0);
  const adjustable = active.some((t) => (t.move === 0 || t.move === 2) &&
    active.some((m) => m.from === t.from && m.move === 1));
  return { reading, turns, start: hour + ":00", day, total, held, adjustable };
}
