import { directory, filters, select, advice, parts, repo, walk, exactWalk, findWork, drawing, campusNotes, limit, workNote, readPlan, planURL } from "./directory.mjs";
import { conversations, mentions } from "./mentions.mjs";

const $ = id => document.getElementById(id);
const count = n => n.toLocaleString("en-US");
const params = new URLSearchParams(location.search);
const size = 10;
let rows = [], found = [], snapshot, page = 0, picked = new Set(), plan = [], shared = null;
const drafts = new Map();
const labels = {
  "residential-front":"Individual home drawing", shopfront:"Commercial drawing", deck:"Deck study",
  "mit-east":"MIT and Kendall illustration", "mit-west":"MIT West Campus illustration",
  campus:"Campus drawing", square:"Harvard Square study", neighborhood:"Neighborhood drawing",
  district:"District drawing", house:"Reviewed house", exterior:"Exterior observation", pilot:"Pilot drawing",
  profile:"Assessor profile", event:"Site history", roof:"Roof survey", record:"Evidence record",
  avenue:"Avenue study", "waterfront-review":"Waterfront study", "waterfront-detail":"Waterfront drawing",
  circuit:"Circuit drawing", "river-shelter":"River shelter", equipment:"Roof detail", mansard:"Mansard detail",
  "outbuilding-drawing":"Outbuilding drawing", "roof-level":"Measured roof correction",
  aerial:"Roof color from aerials", automatic:"Eligible for estimated details", permit:"Permit on a linked lot",
};

function el(tag, text, style) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (style) node.className = style;
  return node;
}
function link(text, href) {
  const a = el("a", text);
  a.href = href;
  return a;
}
function button(text, fn, style) {
  const b = el("button", text, style);
  b.type = "button";
  b.onclick = fn;
  return b;
}

// Use the same camera on both sides of each comparison. No source imagery.
const examples = [
  [6984, "883 Cambridge St", "Roof and storefront"],
  [14275, "57R Columbia St", "Brick bays and front steps"],
  [13103, "1 Rice Cir", "Mansard roof and dormer"],
];
let example = 0, stage = "after";
function show() {
  const [n, place, part] = examples[example];
  $("photo").src = "views/" + n + "-" + stage + ".webp";
  $("photo").alt = place + " in Illustrated Walk " + stage + " the update";
  $("example").href = "?q=%23" + n + (snapshot ? "&snapshot=" + encodeURIComponent(snapshot) : "") + "#find";
  $("example").textContent = place;
  $("feature").textContent = part;
  for (const id of ["before", "after"]) $(id).setAttribute("aria-pressed", stage === id);
}
for (const id of ["before", "after"]) $(id).onclick = () => { stage = id; show(); };
$("forward").onclick = () => { example = (example + 1) % examples.length; show(); };
$("back").onclick = () => { example = (example + examples.length - 1) % examples.length; show(); };

function outline(polygons) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const poly of polygons) {
    const path = document.createElementNS(ns, "path");
    let d = "";
    for (const ring of poly) {
      for (let i = 0; i < ring.length; i += 2) {
        const x = ring[i], y = -ring[i+1];
        minX = Math.min(minX,x); maxX = Math.max(maxX,x);
        minY = Math.min(minY,y); maxY = Math.max(maxY,y);
        d += (i ? "L" : "M") + x + " " + y;
      }
      d += "Z";
    }
    path.setAttribute("d", d);
    path.setAttribute("fill-rule", "evenodd");
    path.setAttribute("fill", "#b4d3c8");
    path.setAttribute("stroke", "#235860");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("vector-effect", "non-scaling-stroke");
    svg.append(path);
  }
  const margin = Math.max(maxX - minX, maxY - minY, 1) / 6;
  svg.setAttribute("viewBox", [minX-margin,minY-margin,maxX-minX+2*margin,maxY-minY+2*margin].join(" "));
  return svg;
}

function study(r) {
  const box = el("div", null, "study");
  const tags = [...r.groups].filter(k => labels[k]);
  const headline = r.front ? (r.groups.has("shopfront") ? "shopfront" : "residential-front") :
    !r.model && (["outbuilding-drawing","roof-level"].find(k => r.groups.has(k)) || tags.find(k => k !== "permit"));
  box.append(el("strong", headline ? labels[headline] : r.model ?
    (r.model.drawn ? "Model in Illustrated" : "Saved model") :
    r.groups.has("protected") ? "Special drawing in Walk" : r.date ? "City mesh" : "Footprint only"));
  if (r.model) {
    const m = r.model;
    const note = r.groups.has("measured") ? "Photo-measured street details" : m.passed ? "Photo reading" : m.camera ? "Partial photo fit" : "Estimated openings";
    box.append(el("small", (r.front ? (m.drawn ? "Paired model" : "Separate model") + " · " : "") + note));
    box.append(el("small", "Median roof difference " + (m.median == null ? "unknown" : m.median + " ft"),
      r.roofCheck ? "alert" : ""));
    if (m.areaGap) box.append(el("small", "Floor area differs by over 20%", "alert"));
  }
  const other = tags.filter(k => k !== headline).map(k => labels[k]);
  if (other.length) box.append(el("small", other.join(" · ")));
  const more = el("div", null, "links");
  if (r.model) more.append(link("Model", repo + "/blob/main/building-models/specs/" + r.n + ".json"));
  if (drawing(r)) more.append(link(r.groups.has("shopfront") ? "Drawing notes" : "Drawing source", drawing(r)));
  const campus = campusNotes(r);
  if (campus) more.append(link("Campus notes", campus));
  if (r.groups.has("outbuilding-drawing")) more.append(link("Drawing notes", repo + "/blob/main/viewer/outbuildings/README.md"));
  if (r.groups.has("roof-level")) more.append(link("Roof notes", repo + "/blob/main/viewer/homes/README.md#roof-heights"));
  if (r.studied) more.append(link("Ledger", repo + "/blob/main/docs/audit/landmarks.csv?plain=1#L" + r.ledger));
  if (r.type === "BLDG") more.append(link("Records", "../verify/?q=%23" + r.n));
  box.append(more);
  return box;
}

function updateGroup() {
  $("draft").textContent = picked.size ? "Plan group (" + picked.size + ")" : "Plan a group";
  $("draft").disabled = !picked.size;
  for (const box of $("rows").querySelectorAll("input")) {
    box.checked = picked.has(box.item);
    box.disabled = picked.size >= limit && !box.checked;
  }
  const list = [...picked].map((r, i) => {
    const name = r.address + " (#" + r.n + ")";
    const remove = button(name + " ×", () => {
      picked.delete(r);
      updateGroup();
      const buttons = $("selection").children;
      (buttons[i] || buttons[i-1] || $("q")).focus();
    });
    remove.setAttribute("aria-label", "Remove " + name);
    return remove;
  });
  $("selection").replaceChildren(...list);
}
function card(r) {
  const article = el("article"), place = el("div", null, "place");
  const label = el("label"), box = el("input");
  box.type = "checkbox";
  box.setAttribute("aria-label", "Include " + r.address + " row " + r.n);
  box.item = r;
  box.onchange = () => {
    if (box.checked) picked.add(r);
    else picked.delete(r);
    updateGroup();
  };
  label.append(box);
  const name = el("div");
  name.append(el("h3", r.address), el("small", r.kind + " · row " + r.n),
    el("small", "ID " + r.id + (r.loc ? " · " + (r.lot === "---" ? r.loc : "lot " + r.lot) : " · no parcel")));
  if (r.multiple || r.repeated)
    name.append(el("small", (r.multiple ? "Shared lot" : "Repeated ID") + " · verify the row", "alert"));
  if (r.doors.length) {
    const details = el("details", null, "doors");
    details.append(el("summary", r.doors.length === 1 ? r.doors[0] : r.doors.length + " other addresses"));
    details.append(el("small", "City addresses with this lot and ID · " + r.doors.join(", ")));
    name.append(details);
  }
  if (r.others.length) name.append(el("small", "Also overlaps " + r.others.map(a => a[0] === "---" ? a[2] : a[0]).join(", ")));
  if (r.loc && r.primary < 85) name.append(el("small", r.primary + "% on this lot", "alert"));
  if (walk(r)) {
    const links = el("div", null, "links");
    links.append(link(exactWalk(r) ? "Illustrated" : "View lot", "../" + walk(r)),
      link("Geometry", "../" + walk(r,true)));
    name.append(links);
  }
  place.append(label, outline(r.polygons), name);
  const task = el("div", advice(r), "task"), search = el("div", null, "links");
  if (r.mentions?.length) {
    const notes = el("div", null, "mentions");
    for (const {href, label, part, date} of r.mentions) {
      notes.append(link([label, part, date].filter(Boolean).join(" · ") + " ↗",href));
    }
    task.append(notes);
  }
  search.append(link("Issues ↗", findWork(r)), link("PRs ↗", findWork(r,true)));
  if (r.number && r.street)
    search.append(button("This street", () => {
      $("q").value = r.street;
      $("filter").value = "all";
      $("side").value = "";
      update(true, r.street);
    }, "inline"));
  task.append(search);
  const pick = button("Plan a check", () => draft([r]), "pick");
  pick.setAttribute("aria-label", "Plan a check for " + r.address + ", row " + r.n);
  article.append(place, study(r), task, pick);
  return article;
}

function urlState(street) {
  const query = new URLSearchParams();
  for (const k of ["q", "filter", "side"]) {
    const v = $(k).value.trim();
    if (v && !(k === "filter" && v === "all")) query.set(k,v);
  }
  if (street) query.set("street",street);
  if (/^(#|row(?:\b|\d)|\d{4,}$)/i.test(query.get("q") || "")) query.set("snapshot", snapshot);
  if (page) query.set("page",page+1);
  return query;
}
let exactStreet = "";
function results() {
  const query = { q:$("q").value, side:$("side").value, street:exactStreet };
  const base = query.q || query.side || query.street ? select(rows, query) : rows;
  for (const item of $("shortcuts").children) {
    const [name, test] = filters[item.dataset.filter];
    item.textContent = name + " · " + count(base.filter(test).length);
  }
  const filter = $("filter").value;
  return filter === "all" ? (base === rows ? select(rows) : base) : base.filter(filters[filter][1]);
}
function paint(scroll = false) {
  const start = page * size, view = found.slice(start, start+size);
  $("status").textContent = found.length === 1 ? (shared ? "1 in this list" : "1 match") : found.length ?
    count(start+1) + "–" + count(start+view.length) + " of " + count(found.length) +
      (shared ? " in this list" : " matches") : "No matches";
  $("rows").replaceChildren(...view.map(card));
  if (!view.length) $("rows").append(el("div", "Try a street name, a building ID or a row like #16813. Reset to include every structure.", "empty"));
  $("prev").disabled = page === 0;
  $("next").disabled = start + size >= found.length;
  $("page").textContent = found.length ? "Page " + count(page+1) + " of " + count(Math.ceil(found.length/size)) : "";
  for (const item of $("shortcuts").children) item.setAttribute("aria-pressed", $("filter").value === item.dataset.filter);
  updateGroup();
  if (!shared) {
    const query = urlState(exactStreet).toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
  }
  if (scroll) $("find").scrollIntoView();
}
function update(scroll = false, street = exactStreet) {
  shared = null;
  if (!loadingMentions) $("activity").disabled = false;
  page = 0;
  exactStreet = street;
  found = results();
  paint(scroll);
}

let loadingMentions = false;
async function showMentions() {
  loadingMentions = true;
  $("activity").disabled = true;
  $("where").textContent = "Looking for matching rows on GitHub…";
  try {
    const recent = await conversations();
    const matches = mentions(recent, rows, snapshot);
    for (const row of rows) row.mentions = matches.get(row.n);
    if (!$("filter").querySelector('[value="mentioned"]'))
      $("filter").add(new Option(filters.mentioned[0],"mentioned"));
    const total = matches.size;
    $("where").textContent = count(total) + (total === 1 ? " row mentioned. " : " rows mentioned. ") +
      "Checked " + recent.issues.length + " open issues and PRs and " + recent.comments.length +
      " board comments. " + (recent.limited ? "First 100 per list only. " : "") +
      "A mention can be a suggestion or review. Search separately for unlinked work.";
    $("activity").textContent = "Refresh mentions";
    if (!shared && $("filter").value === "mentioned") update();
    else paint();
  } catch {
    $("where").textContent = "Couldn’t refresh mentions. Check the work board and search issues and PRs directly.";
  } finally {
    loadingMentions = false;
    $("activity").disabled = false;
  }
}

function writeLink() {
  const title = "[Working on] " + plan[0].address + " · " + parts[$("part").value] +
    " · " + plan.map(r => "row " + r.n).join(", ");
  $("github").href = repo + "/issues/new?" + new URLSearchParams({
    template: "working-on.md", title, body: $("note").value,
  });
  // Keep partially written notes in this tab only. A list link never
  // includes the free text, even when working on several plans at once.
  drafts.set(plan.map(r => r.n).join(","), {part:$("part").value, text:$("note").value});
}
function draft(list) {
  plan = list;
  $("picked").textContent = plan.map(r => r.address + " (#" + r.n + ")").join(" · ");
  const r = plan[0];
  const saved = drafts.get(plan.map(r => r.n).join(","));
  $("part").value = saved ? saved.part : shared && Object.hasOwn(parts,params.get("part")) ? params.get("part") :
    r.roofCheck ? "roof" : r.type === "OUTBLDG" ? "entrance" : r.front || r.groups.has("measured") || r.model?.passed ? "check" : "front";
  $("note").value = saved ? saved.text : workNote(plan, $("part").value, snapshot);
  $("note").scrollTop = 0;
  $("feedback").textContent = "";
  writeLink();
  $("plan").showModal();
}
$("part").onchange = () => {
  const part = $("part").value;
  $("note").value = $("note").value
    .replace(/^\*\*[^\n]*?\*\* · /, "**" + parts[part] + "** · ")
    .replace(/\[Open this list\]\([^)]+\)/, "[Open this list](" + planURL(plan, part, snapshot) + ")");
  $("feedback").textContent = "";
  writeLink();
};
$("note").oninput = writeLink;
async function copy(text, isURL) {
  try {
    await navigator.clipboard.writeText(text);
    $("feedback").textContent = isURL ? "List link copied. Your notes stay private." : "Note copied.";
  } catch {
    if (isURL) $("feedback").textContent = text;
    else {
      $("note").focus();
      $("note").select();
      $("feedback").textContent = "Note selected. Copy it from the text field.";
    }
  }
}
$("copy").onclick = () => copy($("note").value, false);
$("share").onclick = () => copy(planURL(plan, $("part").value, snapshot), true);

async function compressed(path, hash) {
  const response = await fetch(path, {cache:"no-cache"});
  if (!response.ok) throw Error("Missing Walk data");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (hash && crypto.subtle && bytes[0] === 31) {
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    if (Array.from(digest, n => n.toString(16).padStart(2,"0")).join("") !== hash)
      throw Error("Mismatched footprint snapshot");
  }
  return bytes[0] === 31
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).json()
    : JSON.parse(new TextDecoder().decode(bytes));
}
async function load() {
  const res = await fetch("coverage.json", { cache: "no-cache" });
  if (!res.ok) throw Error("Missing work index");
  const coverage = await res.json();
  const [city, addresses] = await Promise.all([
    compressed("../walk/sites.dat?v=" + coverage.sites.slice(0,12), coverage.sites),
    compressed("../walk/addresses.json.gz"),
  ]);
  snapshot = coverage.snapshot;
  rows = directory(city, coverage, addresses);
  show();
  $("snapshot").textContent = snapshot + " · " + count(rows.length) + " structures";
  for (const [key,[name]] of Object.entries(filters)) {
    if (key !== "all" && key !== "mentioned") $("filter").add(new Option(name,key));
    if (!["first","openings","area","fronts"].includes(key)) continue;
    const shortcut = button(name, () => {
      $("filter").value = $("filter").value === key ? "all" : key;
      update();
    });
    shortcut.dataset.filter = key;
    $("shortcuts").append(shortcut);
  }
  for (const [key,name] of Object.entries(parts)) $("part").add(new Option(name,key));
  $("filters").onsubmit = event => { event.preventDefault(); update(true); };
  $("filters").onreset = () => {
    picked.clear();
    requestAnimationFrame(() => update(false, ""));
  };
  $("q").oninput = () => update(false, "");
  $("side").onchange = $("filter").onchange = () => update();
  $("draft").onclick = () => draft([...picked]);
  $("activity").onclick = showMentions;
  $("prev").onclick = () => { page--; paint(true); };
  $("next").onclick = () => { page++; paint(true); };
  // Never restore a row query from a stale or invalid link. A later
  // activity refresh must not silently attach it to the current snapshot.
  try {
    if (params.has("snapshot") && params.get("snapshot") !== snapshot)
      throw Error("Different footprint snapshot. Reset and confirm the address, ID and lot.");
    if (params.has("rows")) shared = readPlan(params, rows, snapshot);
  } catch (error) {
    results();
    $("status").textContent = error.message;
    $("find").scrollIntoView();
    return;
  }
  $("activity").disabled = false;
  if (shared) {
    results();
    found = shared;
    picked = new Set(shared);
  } else {
    if (params.has("q")) $("q").value = params.get("q");
    const filter = params.get("filter");
    if (Object.hasOwn(filters,filter) && filter !== "mentioned") $("filter").value = filter;
    if (filter === "mentioned") $("where").textContent = "Check GitHub mentions to enable the mentions filter.";
    if (["odd","even"].includes(params.get("side"))) $("side").value = params.get("side");
    if (params.get("street") === $("q").value) exactStreet = $("q").value;
    found = results();
    const initial = Number(params.get("page"));
    if (Number.isInteger(initial) && initial > 0 && initial <= Math.ceil(found.length/size)) page = initial - 1;
  }
  paint();
  if (shared || location.hash === "#find") $("find").scrollIntoView();
}
load().catch(e => {
  $("status").textContent = "The directory couldn’t match the footprint files. Reload or use the GitHub work board.";
  console.error(e);
});
