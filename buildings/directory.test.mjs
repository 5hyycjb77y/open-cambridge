import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { linkedBuilding } from "../viewer/links.mjs";
import { eastSchedule } from "../viewer/campus/east-plan.mjs";
import { schedule as westSchedule } from "../viewer/campus/west-plan.mjs";
import { directory, campusNotes, drawing, exactWalk, limit, planURL, readPlan, select, walk } from "./directory.mjs";

const read = path => readFileSync(new URL(path, import.meta.url));
const json = path => JSON.parse(read(path));
const city = JSON.parse(gunzipSync(read("../walk/sites.dat")));
const coverage = json("./coverage.json");
const rows = directory(city, coverage);
const byRow = new Map(rows.map(r => [r.n, r]));
const selected = filter => new Set(select(rows, { filter }).map(r => r.n));
const keys = path => new Set(Object.keys(json(path)).map(Number));

test("Walk resolves finder links to the exact solid only when the lot is unambiguous", () => {
  const buildings = new Map(city.B.map(b => [b[4], b]));
  for (const r of rows) {
    if (!r.loc) {
      assert.equal(walk(r), null);
      assert.equal(exactWalk(r), false);
      continue;
    }
    const [lot, ...modes] = walk(r).split("#")[1].split("~");
    const index = buildings.get(r.n)[5][0][0];
    assert.equal(lot, city.P[index][2]);
    const target = linkedBuilding(["row-" + r.n], buildings, index).building;
    assert.equal(exactWalk(r), !!target);
    assert.equal(linkedBuilding(modes, buildings, index).building, target);
  }
  const shed = byRow.get(121);
  assert.equal(walk(shed), "walk.html?light=day#F_762297_2955844~roof~row-121");
  assert.equal(walk(shed, true), "walk.html?light=day#F_762297_2955844~roof~geometry~row-121");
  assert.equal(exactWalk({ ...shed, primary: 94 }), true);
  assert.equal(walk({ ...shed, primary: 93.99 }), "walk.html?light=day#F_762297_2955844~roof");
  assert.equal(exactWalk({ ...shed, others: [["another lot", 1]] }), false);
});

test("independent roof and detached drawings do not shift study ledger or source links", () => {
  assert.deepEqual(selected("detached"), keys("../viewer/outbuildings/drawings.json"));
  assert.deepEqual(selected("height"), keys("../viewer/homes/roof-levels.json"));
  assert.equal(selected("detached").size, 540);
  assert.equal(walk(byRow.get(1415)), "walk.html?light=day#F_750784_2962988~roof~row-1415");
  assert.equal(walk(byRow.get(2770)), "walk.html?light=day#F_756942_2968196~roof~row-2770");
  assert.equal(walk(byRow.get(15408)), "walk.html?light=day#F_766295_2959551~roof~row-15408");
  assert.equal(walk(byRow.get(15455)), "walk.html?light=day#F_764775_2959708~roof~row-15455");
  assert.equal(walk(byRow.get(1457)), "walk.html?light=day#F_750335_2963038~roof~row-1457");
  assert.equal(walk(byRow.get(1735)), "walk.html?light=day#F_752934_2963726~roof~row-1735");
  assert.equal(walk(byRow.get(1756)), "walk.html?light=day#F_757272_2963873~roof~row-1756");
  assert.equal(walk(byRow.get(2322)), "walk.html?light=day#F_756166_2965708~roof~row-2322");
  assert.equal(walk(byRow.get(2158)), "walk.html?light=day#F_756573_2965173~roof~row-2158");
  assert.equal(walk(byRow.get(2830)), "walk.html?light=day#F_755513_2968385~roof~row-2830");
  assert.equal(walk(byRow.get(2242)), "walk.html?light=day#F_755171_2965424~roof~row-2242");
  assert.equal(walk(byRow.get(3026)), "walk.html?light=day#F_756030_2969092~roof~row-3026");
  assert.equal(walk(byRow.get(501)), "walk.html?light=day#F_762866_2960024~roof~row-501");
  assert.equal(walk(byRow.get(2640)), "walk.html?light=day#F_757927_2967543~roof~row-2640");
  assert.equal(selected("height").size, 19);
  const ledger = read("../docs/audit/landmarks.csv").toString().trimEnd().split("\n");
  assert.equal(selected("studied").size, ledger.length - 1);
  for (const r of rows) if (r.studied) assert.equal(+ledger[r.ledger - 1].split(",")[1], r.n);
  const shops = json("../viewer/shopfronts/snapshot.json");
  const shop = byRow.get(12807);
  assert.equal(shops[shop.n][6], shop.loc);
  assert.ok(Array.isArray(shops[shop.n][7]));
  assert.ok(drawing(shop).endsWith("walk/SHOPFRONTS.md?plain=1#L" + shop.reference));
  assert.match(read("../walk/SHOPFRONTS.md").toString().split("\n")[shop.reference - 1], /· 12807 \|/);
  assert.ok(byRow.get(3987).groups.has("roof-level"));
  assert.ok(drawing(byRow.get(3987)).includes("viewer/homes/evidence/sources.json#L"));
});

test("the ledger includes both MIT area schedules even where Walk keeps another drawing", () => {
  const first = selected("first");
  for (const [group, schedule, file] of [
    ["mit-east", eastSchedule, "EAST.md"],
    ["mit-west", westSchedule, "WEST.md"],
  ]) {
    const numbers = Object.keys(schedule).map(Number);
    assert.deepEqual(coverage.groups[group], numbers);
    for (const n of numbers) {
      const r = byRow.get(n);
      assert.ok(r.studied && r.groups.has("protected") && !first.has(n), "Check campus row " + n);
      assert.ok(campusNotes(r).endsWith("/viewer/campus/" + file), "Review campus notes at " + n);
    }
  }
  assert.equal(campusNotes(byRow.get(121)), null);
});

test("home eligibility alone can be a first check, individual drawings and saved models cannot", () => {
  const ordinary = new Set(json("../viewer/homes/rows.json"));
  for (const row of keys("../viewer/homes/links.json")) ordinary.delete(row);
  for (const row of Object.keys(json("../walk/house-models/index.json").rows)) ordinary.delete(+row);
  assert.deepEqual(selected("ordinary"), ordinary);
  const first = selected("first");
  assert.ok([...first].some(n => ordinary.has(n)));
  assert.ok(!first.has(11232)); // Measured height correction outside the ledger.
  for (const n of first) {
    const r = byRow.get(n);
    assert.ok(r.type === "BLDG" && r.number && r.loc && !r.multiple && r.primary >= 85);
    assert.ok(!r.model && !r.studied);
    for (const tag of ["protected", "permit", "roof-level", "equipment", "mansard"])
      assert.ok(!r.groups.has(tag), n + " already has " + tag);
  }
});

test("saved photo readings, estimated openings and displayed shapes remain distinct", () => {
  const openings = selected("openings");
  assert.ok(openings.has(16813));
  assert.ok(byRow.get(6984).model.drawn && !openings.has(6984)); // Paired shopfront.
  assert.ok(!byRow.get(5960).model.drawn && !openings.has(5960)); // Saved but held for City walls.
  assert.ok(byRow.get(14227).model.camera && !byRow.get(14227).model.passed && !openings.has(14227));
  assert.ok(byRow.get(13103).model.passed && !openings.has(13103));
  assert.deepEqual(new Set(rows.filter(r => r.model?.drawn).map(r => r.n)),
    new Set(Object.keys(json("../walk/house-models/index.json").rows).map(Number)));
});

test("address search keeps shared lots separate and filters by the primary street number", () => {
  const shared = select(rows, { q: "513 Putnam Avenue" });
  assert.equal(shared.length, 2);
  assert.ok(shared.every(r => r.multiple && r.loc === shared[0].loc));
  assert.notEqual(shared[0].n, shared[1].n);
  const home = byRow.get(6984);
  for (const q of ["#6984", "row 6984", "883 Cambridge Street", home.loc])
    assert.equal(select(rows, { q })[0].n, home.n);
  const odd = select(rows, { street: home.street, side: "odd" });
  assert.ok(odd.includes(home));
  assert.ok(odd.every(r => r.street === home.street && r.number % 2 === 1));
  assert.ok(!select(rows, { street: home.street, side: "even" }).includes(home));
});

test("a shared plan restores the selected order or rejects the entire link", () => {
  const picked = rows.slice(0, limit).reverse();
  const params = new URL(planURL(picked, "side", coverage.snapshot)).searchParams;
  assert.deepEqual([...params.keys()], ["rows", "part", "snapshot"]);
  assert.deepEqual(readPlan(params, rows, coverage.snapshot), picked);
  assert.throws(() => readPlan(params, rows, "another-snapshot"), /snapshot/);
  for (const bad of ["", "121,121", "121,-2", params.get("rows") + "," + rows[limit].n]) {
    params.set("rows", bad);
    assert.throws(() => readPlan(params, rows, coverage.snapshot));
  }
});

test("measured openings match the packed details and stay separate from estimated openings", () => {
  const measured = selected("measured");
  assert.deepEqual(measured, new Set(Object.keys(json("../walk/house-details/index.json").rows).map(Number)));
  const estimated = selected("openings");
  for (const n of measured) {
    assert.ok(byRow.get(n).model.drawn);
    assert.ok(!estimated.has(n));
  }
  for (const n of [2050, 2078]) assert.ok(byRow.get(n).groups.has("outbuilding-drawing"));
});
