import test from "node:test";
import assert from "node:assert/strict";
import { limit, parts, planURL, repo, site, workNote } from "./directory.mjs";
import { conversations, mentions } from "./mentions.mjs";

const snapshot = "cambridge-2026-12-23", older = "cambridge-2025-12-23";
const rows = Array.from({ length: limit + 1 }, (_, i) => ({
  n: 101 + i, loc: "F_75000" + i + "_2963000", type: "BLDG", kind: "Building",
  address: "1 Sample St", id: "shared", lot: "1", others: [],
}));
const issue = { number: 42, state: "open", updated_at: "2026-12-27T13:00:00Z" };
const find = body => mentions({ issues: [{ ...issue, body }], comments: [] }, rows, snapshot);

test("a generated note links each selected row once and keeps the part from its list", () => {
  const selected = rows.slice(0, limit);
  const result = find(workNote(selected, "entrance", snapshot));
  assert.deepEqual([...result.keys()], selected.map(r => r.n));
  for (const r of selected) assert.deepEqual(result.get(r.n), [{
    label: "Issue #42", href: repo + "/issues/42", part: parts.entrance, date: "2026-12-27",
  }]);
});

test("plain row references require one matching snapshot across title and body", () => {
  const issues = [{ ...issue, title: "Row #101", body: snapshot + " · ROW: 102 · row `101`" }];
  assert.deepEqual([...mentions({ issues, comments: [] }, rows, snapshot).keys()], [101, 102]);
  for (const tag of ["", older, snapshot + "0", snapshot + "-draft", snapshot + " " + older])
    assert.equal(find(tag + " row 101").size, 0, tag);
  assert.equal(find(snapshot + " · 1 Sample St · ID shared · row 999").size, 0);
});

test("Walk links require the primary lot and never override a conflicting snapshot", () => {
  const link = site + "walk.html#" + rows[0].loc + "~roof~geometry~row-101";
  assert.deepEqual([...find(link).keys()], [101]);
  assert.equal(find(link.replace("row-101", "row-102")).size, 0);
  assert.equal(find(older + " " + link).size, 0);
  const plan = planURL([rows[1]], "roof", snapshot);
  const matches = find(older + " row 103 " + link + " [current list](" + plan + ")");
  assert.deepEqual([...matches.keys()], [102]);
  assert.equal(matches.get(102)[0].part, parts.roof);
});

test("pasted list links survive sentence punctuation and Markdown code spans", () => {
  const plan = planURL([rows[0]], "side", snapshot);
  for (const text of ["My list is " + plan + ".", "`" + plan + "`"])
    assert.equal(find(text).get(101)?.[0].part, parts.side);
});

test("invalid lists never partially match and arbitrary part names are not displayed", () => {
  const plan = planURL([rows[0]], "front", snapshot);
  for (const bad of [planURL(rows, "front", snapshot), plan.replace(snapshot, older),
    plan.replace(site, "https://example.org/"), plan.replace("101", "101,101"),
    plan.replace("101", "101,999"), plan.replace("101", "0101"),
    site + "buildings/?snapshot=" + snapshot + "&rows=101,"])
    assert.equal(find(bad).size, 0, bad);
  assert.equal(find(plan.replace("front", "constructor")).get(101)[0].part, "");
});

test("only open discussions and board comments yield trusted numeric GitHub links", () => {
  const body = snapshot + " row 101", item = { ...issue, body, html_url: "https://example.org/" };
  const issues = [item, { ...item, number: 43, pull_request: {} }, { ...item, number: 173 },
    { ...item, number: 44, state: "closed" }, { ...item, number: "45" }];
  const comments = [{ id: 17, body }, { id: -1, body }, { id: 2 ** 53, body }];
  assert.deepEqual(mentions({ issues, comments }, rows, snapshot).get(101), [
    { label: "Issue #42", href: repo + "/issues/42", part: "", date: "2026-12-27" },
    { label: "PR #43", href: repo + "/pull/43", part: "", date: "2026-12-27" },
    { label: "Work board", href: repo + "/issues/173#issuecomment-17", part: "", date: "" },
  ]);
});

test("activity requests use only public endpoints and disclose either pagination limit", async () => {
  for (const [issues, comments, limited] of [[99, 99, false], [100, 1, true], [1, 100, true]]) {
    const urls = [];
    const result = await conversations(async (url, options) => {
      urls.push(url);
      assert.equal(options.credentials, "omit");
      assert.equal(options.referrerPolicy, "no-referrer");
      return { ok: true, json: async () => Array(url.includes("/comments") ? comments : issues) };
    });
    const api = "https://api.github.com/repos/burhanazeem/open-cambridge/issues";
    assert.deepEqual(urls, [api + "?state=open&sort=updated&direction=desc&per_page=100",
      api + "/173/comments?per_page=100"]);
    assert.equal(result.limited, limited);
  }
});

test("a failed or malformed GitHub response cannot look like an empty board", async () => {
  await assert.rejects(conversations(async () => ({ ok: false })), /unavailable/);
  await assert.rejects(conversations(async () => ({ ok: true, json: async () => ({}) })), /Unexpected/);
});
