// Only a user's click reads public activity. Neither the street query nor
// anything typed into a draft is sent to the API.
import { repo, site, parts, limit } from "./directory.mjs";

const api = "https://api.github.com/repos/burhanazeem/open-cambridge/issues";
const board = 173;
const pageSize = 100;

export async function conversations(request = fetch) {
  async function page(url) {
    const response = await request(url, {
      credentials:"omit", referrerPolicy:"no-referrer", cache:"no-cache",
      signal:AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Error("Public GitHub activity unavailable");
    const entries = await response.json();
    if (!Array.isArray(entries)) throw Error("Unexpected list of conversations");
    return entries;
  }
  const [issues, comments] = await Promise.all([
    page(api + "?state=open&sort=updated&direction=desc&per_page=" + pageSize),
    page(api + "/" + board + "/comments?per_page=" + pageSize),
  ]);
  return { issues, comments, limited:issues.length >= pageSize || comments.length >= pageSize };
}

function references(text, index, snapshot) {
  const result = new Map();
  const snapshots = new Set(text.match(/\bcambridge-\d{4}-\d{2}-\d{2}[\w-]*/g) || []);
  const add = (n, part = "") => {
    if (index.has(n) && (!result.has(n) || part)) result.set(n, part);
  };
  for (const [href] of text.matchAll(/https:\/\/[^\s<>()\]\x60"']+/g)) {
    if (!href.startsWith(site + "buildings/?")) continue;
    // A pasted list can end a sentence or sit inside Markdown backticks.
    const p = new URL(href.replace(/([?&]snapshot=[\w-]+)[.,;:!?]$/, "$1")).searchParams;
    if (p.get("snapshot") !== snapshot) continue;
    const rows = (p.get("rows") || "").split(",");
    if (!rows.length || rows.length > limit || rows.some(n => !/^[1-9]\d*$/.test(n) || !index.has(+n))
      || new Set(rows).size !== rows.length) continue;
    const part = p.get("part");
    for (const row of rows) add(+row, Object.hasOwn(parts,part) ? parts[part] : "");
  }
  // Ignore ambiguous text across editions. Plain prose needs a matching
  // snapshot. Walk links can instead be checked against the primary lot.
  if (snapshots.size && (snapshots.size !== 1 || !snapshots.has(snapshot))) return result;
  for (const [,loc,n] of text.matchAll(/#(F_\d+_\d+)(?:~(?:roof|geometry))*~row-([1-9]\d*)\b/g))
    if (index.get(+n)?.loc === loc) add(+n);
  if (snapshots.has(snapshot)) {
    for (const [,n] of text.matchAll(/\brow\s*[#:\x60]*\s*([1-9]\d*)\b/gi)) add(+n);
  }
  return result;
}

// Never render a contributor's Markdown, name or URL. All outbound links
// are built from GitHub's numeric issue, PR and comment identifiers.
export function mentions({issues, comments}, rows, snapshot) {
  const byRow = new Map(), index = new Map(rows.map(row => [row.n,row]));
  function collect(item, id, path, label) {
    if (!Number.isSafeInteger(id) || id <= 0) return;
    const text = (item.title || "") + "\n" + (item.body || "");
    for (const [n, part] of references(text, index, snapshot)) {
      if (!byRow.has(n)) byRow.set(n, []);
      const date = /^\d{4}-\d{2}-\d{2}T/.test(item.updated_at) ? item.updated_at.slice(0,10) : "";
      byRow.get(n).push({ href:repo + path + id, label, part, date });
    }
  }
  for (const item of issues) {
    if (item.number === board || item.state !== "open") continue;
    const pr = !!item.pull_request;
    collect(item, item.number, pr ? "/pull/" : "/issues/", (pr ? "PR #" : "Issue #") + item.number);
  }
  for (const item of comments)
    collect(item, item.id, "/issues/" + board + "#issuecomment-", "Work board");
  return byRow;
}
