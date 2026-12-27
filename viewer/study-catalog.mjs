import { LEGS, peopleRows } from "./scenario.mjs";
import hampshire from "../walk/counts.json" with { type: "json" };
import broadwayTrowbridge from "../walk/studies/broadway-trowbridge.json" with { type: "json" };
import broadwayEllery from "../walk/studies/broadway-ellery.json" with { type: "json" };
import broadwayFayette from "../walk/studies/broadway-fayette.json" with { type: "json" };
import broadwayInman from "../walk/studies/broadway-inman.json" with { type: "json" };
import broadwayProspect from "../walk/studies/broadway-prospect.json" with { type: "json" };
import broadwayColumbia from "../walk/studies/broadway-columbia.json" with { type: "json" };
import broadwayWindsor from "../walk/studies/broadway-windsor.json" with { type: "json" };
import cambridgeProspect from "../walk/studies/cambridge-prospect.json" with { type: "json" };
import cambridgeWarren from "../walk/studies/cambridge-warren.json" with { type: "json" };
import cambridgeLambert from "../walk/studies/cambridge-lambert.json" with { type: "json" };
import cambridgeWebster from "../walk/studies/cambridge-webster.json" with { type: "json" };
import cambridgeWindsor from "../walk/studies/cambridge-windsor.json" with { type: "json" };
import broadwayHampshire from "../walk/studies/broadway-hampshire.json" with { type: "json" };
import broadwayPortland from "../walk/studies/broadway-portland.json" with { type: "json" };
import kirklandQuincy from "../walk/studies/kirkland-quincy.json" with { type: "json" };

function minutesAt(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function clock(minutes) {
  const hours = Math.floor(minutes / 60);
  return [
    `${hours % 12 || 12}:${String(minutes % 60).padStart(2, "0")}`,
    hours % 24 < 12 ? "am" : "pm",
  ];
}

function rangeLabel(start, minutes) {
  const [from, fromHalf] = clock(start);
  const [to, toHalf] = clock(start + minutes);
  return `${from}${fromHalf === toHalf ? "" : ` ${fromHalf}`}–${to} ${toHalf}`;
}

export function buildStudyWindows(data, preferred = []) {
  const { intervals, periods } = data;
  const times = intervals.map(({ start }) => minutesAt(start));
  const windows = new Map();
  const complete = (i, n) => i >= 0 && Number.isInteger(n) && n >= 1 && n <= 8 &&
    i + n <= times.length && times.slice(i, i + n).every((t, j) => t === times[i] + j * 15);

  function add(i, minutes, label) {
    if (!complete(i, minutes / 15)) return;
    const start = intervals[i].start;
    const key = minutes === 60 ? start : `${start},${minutes}`;
    if (!windows.has(key)) windows.set(key, label ?? rangeLabel(times[i], minutes));
  }

  for (const [key, label] of preferred) {
    const [start, length = "60"] = key.split(",");
    add(intervals.findIndex(row => row.start === start), Number(length), label);
  }
  for (const { start, end } of periods) {
    const from = minutesAt(start);
    const until = minutesAt(end);
    let peakIndex = -1;
    let peakMotor = -1;
    for (let i = 0; i < times.length; i++) {
      if (times[i] < from || times[i] + 60 > until || !complete(i, 4)) continue;
      const motor = intervals.slice(i, i + 4).reduce((sum, row) => sum + row.totals.motor, 0);
      if (motor > peakMotor) {
        peakIndex = i;
        peakMotor = motor;
      }
    }
    if (peakIndex >= 0) {
      const kind = periods.length === 1 ? "Motor peak" : from < 720 ? "AM motor peak" : "PM motor peak";
      add(peakIndex, 60, `${rangeLabel(times[peakIndex], 60)} · ${kind}`);
    }
  }
  times.forEach((time, i) => {
    if (time % 60 !== 0) return;
    const period = periods.find(({ start, end }) => minutesAt(start) <= time && time < minutesAt(end));
    if (!period) return;
    const length = Math.min(60, minutesAt(period.end) - time);
    if (length > 15) add(i, length);
  });
  times.forEach((_, i) => add(i, 15));
  return [...windows];
}

function reportedCoverage(data) {
  return Object.fromEntries(LEGS.map(leg => [
    leg,
    Object.hasOwn(data.approaches, leg)
      ? data.reportedMovements?.[leg] ?? data.movements.filter((_, i) => !data.absentMovements?.[leg]?.includes(i))
      : [],
  ]));
}

function sourceFor(data) {
  return {
    ...data.source,
    date: data.date,
    timezone: data.timezone,
    periods: data.periods.map(({ start, end, pdfPages, pdfEndPages = pdfPages }) => {
      const firstPage = Math.min(...Object.values(pdfPages));
      return {
        start, end, pdfPages, pdfEndPages, firstPage,
        lastPage: Math.max(...Object.values(pdfEndPages)),
        href: `${data.source.url}#page=${firstPage}`,
      };
    }),
  };
}

const definitions = [
  ["hampshire-prospect", "Hampshire & Prospect", hampshire, {
    id: "hampshire",
    aliases: ["hampshire-street-and-prospect-street"],
    walk: "F_764504_2961058",
    defaultWindow: "08:00",
    preferred: [
      ["07:00", "7–8 am"],
      ["08:00", "8–9 am"],
      ["16:00", "4–5 pm"],
      ["17:00", "5–6 pm"],
      ["07:00,120", "Full morning · 7–9 am"],
      ["16:00,120", "Full evening · 4–6 pm"],
    ],
    hampshireDesigns: true,
    rows: peopleRows,
    note: "Counts predate the bike lane redesign and the 2026 turn ban.",
  }],
  ["broadway-trowbridge", "Broadway & Trowbridge", broadwayTrowbridge],
  ["broadway-ellery", "Broadway & Ellery", broadwayEllery],
  ["broadway-fayette", "Broadway & Fayette / Lee", broadwayFayette],
  ["broadway-inman", "Broadway & Inman", broadwayInman],
  ["broadway-prospect", "Broadway & Prospect", broadwayProspect],
  ["broadway-columbia", "Broadway & Columbia", broadwayColumbia],
  ["broadway-windsor", "Broadway & Windsor", broadwayWindsor],
  ["cambridge-prospect", "Cambridge & Prospect", cambridgeProspect, {
    id: "cambridge",
    aliases: ["cambridge-street-and-prospect-street"],
    walk: "F_764782_2961287",
    preferred: [["08:15", "8:15–9:15 am · Morning pilot"]],
  }],
  ["cambridge-warren", "Cambridge & Warren / Cardinal Medeiros", cambridgeWarren],
  ["cambridge-lambert", "Cambridge & Lambert / Fulkerson", cambridgeLambert],
  ["cambridge-webster", "Cambridge & Webster / Columbia", cambridgeWebster],
  ["cambridge-windsor", "Cambridge & Windsor", cambridgeWindsor],
  ["broadway-hampshire", "Broadway & Hampshire / Technology Square", broadwayHampshire],
  ["broadway-portland", "Broadway & Portland", broadwayPortland],
  ["kirkland-quincy", "Kirkland & Quincy", kirklandQuincy],
];

export const studyCatalog = Object.fromEntries(definitions.map(([geometryKey, name, data, options = {}]) => {
  const {
    id = geometryKey, aliases = [], preferred, note: siteNote, ...pilot
  } = options;
  const windows = buildStudyWindows(data, preferred);
  const coverage = reportedCoverage(data);
  const allowTurnAdjustment = Object.keys(data.approaches).every(leg => coverage[leg].includes("through"));
  return [id, {
    geometryKey, aliases: id === geometryKey ? aliases : [geometryKey, ...aliases],
    name, data, windows, defaultWindow: windows[0][0],
    source: sourceFor(data), coverage, allowTurnAdjustment,
    note: [
      "Counts cover one weekday only. Paths, queues and signal timings are simulated on later street geometry.",
      siteNote,
      data.discrepancies?.length && "Only printed quarter-hours are playable; published totals exceed their sum.",
      Object.values(coverage).some(movements => movements.length < data.movements.length) &&
        "The unreported approach and turns are not measured zeros.",
    ].filter(Boolean).join(" "),
    ...pilot,
  }];
}));

export function createStudies(geometryByKey) {
  return Object.fromEntries(Object.entries(studyCatalog).map(([id, study]) => {
    const key = study.geometryKey;
    if (!Object.hasOwn(geometryByKey, key) || !geometryByKey[key]) {
      throw new TypeError(`Missing geometry for ${key}`);
    }
    return [id, { ...study, site: geometryByKey[key] }];
  }));
}

export function studySettings(params, studies) {
  const requested = params.get("site");
  const id = Object.hasOwn(studies, requested) ? requested :
    Object.keys(studies).find(key => studies[key].aliases.includes(requested)) ?? "hampshire";
  const study = studies[id];
  const at = params.get("at");
  return {
    id, study,
    window: study.windows.some(([key]) => key === at) ? at : study.defaultWindow,
    noLeft: !!study.hampshireDesigns && params.get("noLeft") === "1",
    design: !!study.hampshireDesigns && params.get("design") === "1",
    park: !!study.hampshireDesigns && params.get("park") === "1",
  };
}

export function movementRows(base, scenario) {
  return [
    ["Cars", "cars", "#43677d"],
    ["Buses", "buses", "#874f61"],
    ["Single-unit trucks", "single", "#91603a"],
    ["Articulated trucks", "articulated", "#856c99"],
    ["Roadway bikes", "bikeRoad", "#176e7b"],
    ["Crosswalk bikes", "bikeCross", "#59856d"],
    ["Pedestrian crossings", "peds", "#be7145"],
  ].map(([name, key, color]) => ({
    name, color, counted: base.totals[key], whatIf: scenario.totals[key],
  }));
}
