import assert from "node:assert/strict";
import test from "node:test";
import { compare, LEGS, peopleRows } from "./scenario.mjs";
import { buildStudyWindows, createStudies, movementRows, studyCatalog, studySettings } from "./study-catalog.mjs";

const expected = [
  ["hampshire", "2023-04-26", 16, 5168, [[2, 9], [10, 17]]],
  ["broadway-trowbridge", "2024-09-10", 48, 9187, [[53, 70]]],
  ["broadway-ellery", "2024-09-10", 48, 10523, [[71, 88]]],
  ["broadway-fayette", "2024-09-10", 48, 10037, [[89, 106]]],
  ["broadway-inman", "2024-09-10", 48, 10302, [[107, 124]]],
  ["broadway-prospect", "2024-09-10", 48, 17968, [[125, 142]]],
  ["broadway-columbia", "2024-09-10", 48, 12259, [[143, 160]]],
  ["broadway-windsor", "2024-09-10", 48, 10155, [[161, 178]]],
  ["cambridge", "2024-04-09", 48, 15230, [[2, 24]]],
  ["cambridge-warren", "2024-04-10", 48, 14589, [[26, 48]]],
  ["cambridge-lambert", "2024-04-09", 48, 11175, [[50, 72]]],
  ["cambridge-webster", "2024-05-14", 48, 13629, [[26, 43]]],
  ["cambridge-windsor", "2024-05-14", 48, 11233, [[44, 61]]],
  ["broadway-hampshire", "2022-11-10", 24, 5776, [[34, 41], [42, 49]]],
  ["broadway-portland", "2022-11-10", 24, 7123, [[50, 57], [58, 65]]],
  ["kirkland-quincy", "2024-12-12", 16, 3014, [[2, 9], [10, 17]]],
];

test("the catalog covers exactly the dated, interval-backed sites and reports their PDF tables", () => {
  assert.deepEqual(Object.keys(studyCatalog), expected.map(([id]) => id));
  for (const [id, date, bins, motor, pages] of expected) {
    const { data, source, note } = studyCatalog[id];
    assert.equal(source.date, date, id);
    assert.equal(source.timezone, "America/New_York", id);
    assert.equal(data.intervals.length, bins, id);
    assert.equal(data.intervals.reduce((sum, row) => sum + row.totals.motor, 0), motor, id);
    assert.deepEqual(source.periods.map(period => [period.firstPage, period.lastPage]), pages, id);
    for (const period of source.periods) {
      assert.equal(period.href, `${data.source.url}#page=${period.firstPage}`, id);
      assert.ok(period.pdfEndPages.motor >= period.pdfPages.motor, id);
    }
    assert.match(note, /one weekday only.*simulated/, id);
  }
});

const geometry = Object.fromEntries(Object.values(studyCatalog).map(({ geometryKey }) => [
  geometryKey, { key: geometryKey },
]));
const studies = createStudies(geometry);
const settings = query => studySettings(new URLSearchParams(query), studies);

test("the injected geometry is keyed by plan slug and never borrowed from another site", () => {
  for (const [id, study] of Object.entries(studies)) {
    assert.equal(study.site, geometry[study.geometryKey], id);
    assert.equal(study.data, studyCatalog[id].data, id);
    assert.equal(settings(`site=${id}`).study, study, id);
  }
  assert.throws(() => createStudies({}), /Missing geometry for hampshire-prospect/);
});

test("pilot aliases keep old windows and Hampshire-only controls", () => {
  assert.equal(settings("").id, "hampshire");
  assert.equal(settings("site=constructor").id, "hampshire");
  assert.equal(settings("site=__proto__").window, "08:00");
  assert.equal(settings("site=hampshire").study.walk, "F_764504_2961058");
  assert.equal(settings("site=hampshire").study.rows, peopleRows);
  assert.deepEqual(studies.hampshire.windows.slice(0, 6), [
    ["07:00", "7–8 am"],
    ["08:00", "8–9 am"],
    ["16:00", "4–5 pm"],
    ["17:00", "5–6 pm"],
    ["07:00,120", "Full morning · 7–9 am"],
    ["16:00,120", "Full evening · 4–6 pm"],
  ]);
  for (const id of ["hampshire", "hampshire-prospect", "hampshire-street-and-prospect-street"]) {
    assert.deepEqual(settings(`site=${id}&at=07:00,120&noLeft=1&design=1&park=1`), {
      id: "hampshire", study: studies.hampshire, window: "07:00,120", noLeft: true, design: true, park: true,
    });
  }
  for (const id of ["cambridge", "cambridge-prospect", "cambridge-street-and-prospect-street"]) {
    assert.deepEqual(settings(`site=${id}&at=12:15,135&noLeft=1&design=1&park=1`), {
      id: "cambridge", study: studies.cambridge, window: "08:15", noLeft: false, design: false, park: false,
    });
    assert.equal(settings(`site=${id}&at=09:00,15`).window, "09:00,15");
  }
  assert.equal(studies.cambridge.walk, "F_764782_2961287");
  assert.equal(compare(studies.cambridge.data, "08:15").base.totals.motor, 1282);
  assert.equal(compare(studies.cambridge.data, "16:15").base.totals.motor, 1437);
  assert.equal(settings("site=kirkland-quincy&at=12:00").window, studies["kirkland-quincy"].defaultWindow);
  assert.equal(settings("site=broadway-hampshire&at=19:30,15").window, studies["broadway-hampshire"].defaultWindow);
});

test("all 656 measured quarters are selectable, and every offered window works with compare", () => {
  for (const [id, { data, windows, defaultWindow }] of Object.entries(studies)) {
    const keys = windows.map(([key]) => key);
    assert.equal(new Set(keys).size, windows.length, id);
    assert.ok(keys.includes(defaultWindow), id);
    assert.deepEqual(keys.filter(key => key.endsWith(",15")), data.intervals.map(({ start }) => `${start},15`), id);
    for (const [key, label] of windows) {
      assert.ok(label, `${id} ${key}`);
      assert.equal(settings(`site=${id}&at=${key}`).window, key, id);
      const [start, minutes = "60"] = key.split(",");
      const { base, scenario } = compare(data, start, Number(minutes));
      assert.equal(base.minutes, Number(minutes), `${id} ${key}`);
      assert.ok(base.minutes <= 120, `${id} ${key}`);
      assert.deepEqual(scenario.totals, base.totals, `${id} ${key}`);
      if (base.minutes === 15) {
        const row = data.intervals.find(row => row.start === start);
        assert.deepEqual(base.legs, row.legs, `${id} ${key}`);
        assert.deepEqual(base.totals, row.totals, `${id} ${key}`);
      }
    }
  }
});

test("partial hours and gaps never yield windows, and equal rolling peaks favor the earlier hour", () => {
  const starts = ["07:00", "07:15", "07:30", "08:00", "08:15", "08:30", "08:45", "09:00"];
  const data = {
    periods: [{ start: "07:00", end: "09:15" }],
    intervals: starts.map(start => ({ start, totals: { motor: 1 } })),
  };
  const windows = buildStudyWindows(data, [
    ["07:00,120", "Crosses gap"],
    ["09:00,30", "Runs out of rows"],
  ]);
  assert.deepEqual(windows[0], ["08:00", "8:00–9:00 am · Motor peak"]);
  assert.deepEqual(windows.slice(1).map(([key]) => key), starts.map(start => `${start},15`));

  const contiguous = {
    ...data,
    intervals: ["07:00", "07:15", "07:30", "07:45", ...starts.slice(3)]
      .map(start => ({ start, totals: { motor: 1 } })),
  };
  const capped = new Map(buildStudyWindows(contiguous, [
    ["07:00,120", "Two measured hours"],
    ["07:00,135", "Too long"],
  ]));
  assert.ok(capped.has("07:00,120"));
  assert.ok(!capped.has("07:00,135"));
});

test("the split peaks use complete, separate rolling hours, not H22's implied counts", () => {
  const peaks = [
    ["broadway-hampshire", ["08:15", "16:45"]],
    ["broadway-portland", ["08:15", "16:15"]],
    ["kirkland-quincy", ["08:00", "16:45"]],
  ];
  for (const [id, starts] of peaks) {
    const { windows } = studies[id];
    assert.deepEqual(windows.filter(([, label]) => label.includes("motor peak")).map(([key]) => key), starts);
    assert.ok(!windows.some(([key]) => key === "09:00" || key === "19:00"), id);
  }
  for (const id of ["broadway-hampshire", "broadway-portland"]) {
    const { windows, note } = studies[id];
    assert.ok(windows.some(([key]) => key === "19:15,15"), id);
    assert.ok(!windows.some(([key]) => key === "19:30,15" || key === "09:30,15"), id);
    assert.match(note, /published totals exceed their sum/);
  }
});

test("coverage distinguishes the two three-leg reports from measured zeros", () => {
  for (const [id, { data, coverage, allowTurnAdjustment, note }] of Object.entries(studies)) {
    if (["kirkland-quincy", "broadway-trowbridge"].includes(id)) {
      assert.deepEqual(coverage, {
        N: [],
        E: ["through", "left", "u", "cross1", "cross2"],
        S: ["right", "left", "u", "cross1", "cross2"],
        W: ["right", "through", "u", "cross1", "cross2"],
      }, id);
      assert.equal(allowTurnAdjustment, false, id);
      assert.match(note, /not measured zeros/);
    } else {
      assert.equal(allowTurnAdjustment, true, id);
      for (const leg of LEGS) assert.deepEqual(coverage[leg], data.movements, `${id} ${leg}`);
    }
    for (const { legs } of data.intervals) {
      for (const leg of LEGS) {
        const unreported = data.movements.map((move, i) => coverage[leg].includes(move) ? -1 : i).filter(i => i >= 0);
        for (const values of Object.values(legs[leg])) {
          assert.ok(unreported.every(i => values[i] === 0), `${id} ${leg}`);
        }
      }
    }
  }
  assert.ok(studies.hampshire.coverage.N.includes("u"));
  assert.equal(compare(studies.hampshire.data, "07:00").base.legs.N.motor[3], 0);
});

test("standard movement rows are additive without mixing overlapping totals", () => {
  const { base, scenario } = compare(studies.cambridge.data, "08:15", 60, { shiftPct: 10 });
  const rows = movementRows(base, scenario);
  assert.equal(rows.length, 7);
  for (const [column, result] of [["counted", base], ["whatIf", scenario]]) {
    assert.ok(Math.abs(rows.slice(0, 4).reduce((sum, row) => sum + row[column], 0) - result.totals.motor) < 1e-9);
    assert.ok(Math.abs(rows.slice(4, 6).reduce((sum, row) => sum + row[column], 0) - result.totals.bikes) < 1e-9);
    assert.equal(rows[6][column], result.totals.peds);
  }
});
