import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { higherEd } from "./higher-ed/index.mjs";
import { exteriorSource } from "./district-sources.mjs";

test("each campus link opens the heading containing the selected building's Walk URL", () => {
  const notes = readFileSync(new URL("./higher-ed/SOURCES.md", import.meta.url), "utf8");
  const sections = new Map();
  for (const part of notes.split(/^#{2,3} /m).slice(1)) {
    const title = part.split("\n")[0].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    const anchor = title.toLowerCase().replace(/[^a-z0-9 -]/g, "").replaceAll(" ", "-");
    assert.ok(!sections.has(anchor));
    sections.set(anchor, part);
  }
  for (const { studies } of higherEd) {
    for (const [id, study] of Object.entries(studies)) {
      const row = Number(id);
      const { label, url } = exteriorSource(row, study);
      assert.ok(label.includes(id));
      const link = new URL(url);
      assert.equal(link.pathname, "/burhanazeem/open-cambridge/blob/main/viewer/higher-ed/SOURCES.md");
      assert.ok(sections.get(link.hash.slice(1))?.includes("~row-" + id + ")"), id);
      assert.equal(exteriorSource(row, undefined), undefined);
      assert.equal(exteriorSource(row, {}), undefined);
    }
  }
});

test("explicit exterior records take precedence", () => {
  const record = { label: "Branch library", url: "https://www.cambridgema.gov/" };
  assert.equal(exteriorSource(5885, { exteriorSource: record }), record);
});
