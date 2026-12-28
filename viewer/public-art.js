// Sidewalk poems and public art from data/public-art.json: categories, filters, the card shared by
// the parcel map and the street view, and the parcel map's markers. No live requests for records.
//
// The poems and works are City records. A marker shows where the City maps a work. It is never a
// drawing of the work, and the card says so. Every value on a card is written with textContent.
import { spread } from "./storefronts.js";

// One muted ink per category and one line glyph on a 24 by 24 grid, drawn the same way on the map,
// the street markers and the card.
export const CATEGORIES = {
  poem: { name: "Sidewalk poetry", one: "Sidewalk poem", group: "poetry", color: "#46606b",
    glyph: "M6 6.5h9.5 M6 10.5h12 M6 14.5h7.5 M6 18.5h4" },
  sculpture: { name: "Sculpture", one: "Sculpture", group: "sculpture", color: "#87583a",
    glyph: "M7 20.5h10 M9 20.5v-4h6v4 M12 16.5c-3.4-1.6-4.2-4.6-2-7.2c1.5-1.8 1.2-3.6.6-5.3c3.6 1.3 5.4 4 3.9 7.2c-.8 1.8-1.7 3-2.5 5.3" },
  mural: { name: "Murals", one: "Mural", group: "murals", color: "#a4553f",
    glyph: "M3.5 5.5h17v12h-17z M3.5 14.5l4.7-4.3l3.6 3.4l2.7-2.2l6 4.6 M15.6 8.6h.1 M7 17.5v2.5 M17 17.5v2.5" },
  mosaic: { name: "Mosaics", one: "Mosaic", group: "murals", color: "#5f7656",
    glyph: "M4.5 5l6-.5l.5 6l-6.5.5z M13.5 4.5l6 1l-.5 5.5h-5.5z M4.5 13.5l6-.5l.5 6.5l-6-.5z M13.5 13.5l6 .5l-.5 5.5l-5.5-.5z" },
  landscape: { name: "Landscapes", one: "Landscape", group: "other", color: "#74793c",
    glyph: "M12 20v-8 M12 15.5l3-2.5 M12 13.5c-3.6 0-5.3-2-5.3-4.6S8.8 4 12 4s5.3 2.3 5.3 4.9s-1.7 4.6-5.3 4.6z M4.5 20h15" },
  glass: { name: "Stained glass", one: "Stained glass", group: "other", color: "#695a83",
    glyph: "M6 20V11.5c0-3.8 2.5-6.5 6-8c3.5 1.5 6 4.2 6 8V20z M12 3.5V20 M6 13h12" },
  electronic: { name: "Light & sound", one: "Light & sound", group: "other", color: "#8d6c2c",
    glyph: "M9.5 17.5h5 M10.5 20.5h3 M9.5 17.5c0-2.6-3-3.7-3-7.3a5.5 5.5 0 0 1 11 0c0 3.6-3 4.7-3 7.3" },
};
const OF_CITY = { Sculpture: "sculpture", Mural: "mural", Mosaic: "mosaic", Landscape: "landscape",
  "Stained Glass": "glass", Electronic: "electronic" };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September",
  "October", "November", "December"];
export const longDate = (iso) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || "");
  return m ? MONTHS[m[2] - 1] + " " + +m[3] + ", " + m[1] : null;
};

// at is the City's point. stand is where a street marker goes. Poems the City has mapped nowhere
// have neither and are left out.
export function mapItems(data) {
  const poems = data.poems.filter((p) => p.point).map((p) => ({ key: p.poem_id, poem: true, category: "poem",
    name: p.title, by: p.author, year: p.contest_year, at: p.point, stand: p.marker || p.point,
    drawn: !!p.slab, indoors: false, record: p }));
  const works = data.works.map((w) => ({ key: w.id, poem: false, category: OF_CITY[w.category], name: w.title,
    by: w.artist, year: w.year, at: w.point, stand: w.marker || w.point, drawn: false,
    indoors: w.setting === "Interior", record: w }));
  return [...poems, ...works];
}

// A work in several parts is listed as "Spiral", "Spiral (Bench)" and so on. The parts are one family.
export const family = (item) => item.by + "|" + item.name.replace(/ \([^()]*\)$/, "");

// Who leads a shared marker: a poem still in the pavement, then outdoor works, then a whole work
// before its parts.
export const lead = (a, b) => b.drawn - a.drawn || a.indoors - b.indoors || a.name.length - b.name.length ||
  a.name.localeCompare(b.name) || a.key.localeCompare(b.key);

export function filterItems(items, { group = "all", outdoors = false } = {}) {
  return items.filter((i) => (group === "all" || CATEGORIES[i.category].group === group) && !(outdoors && i.indoors));
}

// Whether a work was there yet on a date, for the Time Machine. The records give a day for a poem
// and only a year for a work.
export function existed(item, date) {
  if (!date) return true;
  if (!item.poem) return item.year <= date.getUTCFullYear();
  return !!item.record.poem_installed_date && item.record.poem_installed_date <= date.toISOString().slice(0, 10);
}

export function poemStatus(p) {
  const seen = longDate(p.date_of_last_visit), when = seen ? ", " + seen : "";
  if (p.condition === "Gone/Filled in by DPW") return "No longer here. The City recorded it filled in" + when + ".";
  if (p.status === "Not Displayed") return "Made for the contest but not stamped yet.";
  const found = (p.condition || "Condition not recorded").toLowerCase().replace(/^./, (c) => c.toUpperCase());
  const visited = found + " at the City's last visit" + when + ".";
  return p.status === "Retired" ? "Retired by the City. " + visited : visited;
}

const PHOTO_WAIT = 12000;
const CITY = /^https:\/\/www\.cambridgema\.gov\/[^\s"'<>\\]+$/;
const cityLink = (url) => (CITY.test(url || "") ? url : null);
const feet = (n) => (n < 1 ? "less than a foot" : n < 1.5 ? "1 foot" : Math.round(n) + " feet");

// Source strings stay intact in the download. Use short dashes on screen.
export const printed = (s) => String(s).replace(/[\u2013\u2014]/g, "-");

function poemCard(p, data) {
  const other = p.photo_shows && data.poems.find((q) => q.poem_id === p.photo_shows), photo = cityLink(p.photo);
  const rows = [["Poem", p.poem_id], ["Contest", p.contest_year], ["Stamped", longDate(p.poem_installed_date)],
    ["Status", p.status], ["Condition", p.condition], ["Last visit", longDate(p.date_of_last_visit)]];
  const notes = [];
  if (p.slab) {
    rows.push(["Paving", p.slab.street], ["Reading direction", p.slab.up.toFixed(1) + "° from north"]);
    notes.push("The street view draws this panel " + feet(p.slab.moved_ft) + " from the City's point, where it fits the mapped sidewalk. " +
      (p.slab.reads === "photo" ? "The City photo indicates the reading direction." : "The curb gives the pavement angle only. The reading direction is assumed."));
    notes.push(p.slab.evidence);
    notes.push("The words are the City's. Panel size, lettering and wear are drawn to resemble City photos, and line breaks can differ from the stamp.");
  }
  if (other) notes.push(other.poem_text === p.poem_text
    ? "The City's photo link for this record opens the same poem at another spot: " + other.location_description + "."
    : "The City's photo link for this record opens a different poem, by " + other.author + ".");
  return {
    category: "poem", kicker: CATEGORIES.poem.one, title: p.title, byline: p.author + ", " + p.contest_year,
    verse: p.poem_text.split("\n"), status: poemStatus(p), place: p.location_description || null, address: null, facts: [],
    photo: photo && { page: photo, picture: other ? null : photo + "?mw=640", alt: "City photo of the poem " + p.title + " by " + p.author,
      label: other ? "City photo of another stamp" : "View City photo" },
    note: null,
    more: { title: "Arts Council record", rows: rows.filter(([, v]) => v), notes,
      links: [["City dataset", data.sources.poems.url]],
      footer: "City of Cambridge Open Data, PDDL. Read " + longDate(data.checked) + "." },
  };
}

function workCard(w, data) {
  const photo = cityLink(w.photo), indoors = w.setting === "Interior";
  const facts = [["Materials", w.materials], ["Size", w.dimensions]];
  const rows = [["Accession", w.accession_number || "Not recorded"], ["Kind", w.object_type],
    ["Setting", w.setting === "Exterior" ? "Outdoors" : "Indoors"], ["Term", w.term], ["Neighborhood", w.neighborhood], ["Tour card", w.tour]];
  const notes = [];
  if (w.wall) notes.push(w.view === "sidewalk" ? "The marker stands on the sidewalk beside a mapped wall. The exact mounting point is unknown."
    : "The marker stands beside the nearest wall with room for a plaque. The exact placement is unknown.");
  if (w.plate) notes.push("The City gives an 8-inch diameter. The drawn center is " + feet(w.plate.moved_ft) +
    " from the mapped point. See the City photo for this plate's design.");
  if (w.plate_limit) notes.push(w.plate_limit);
  if (w.point_gap_ft) notes.push("The City's record gives two positions " + w.point_gap_ft + " feet apart. The marker uses the mapped one.");
  const links = [["More from the City", cityLink(w.more_info)], ["Tour card (PDF)", cityLink(w.tour_url)], ["City layer", data.sources.works.url]];
  return {
    category: OF_CITY[w.category], kicker: CATEGORIES[OF_CITY[w.category]].one, title: w.title, byline: w.artist + ", " + w.year,
    verse: null, status: (indoors ? "Indoors" : "Outdoors") + (w.term === "Temporary" ? ", temporary" : ", permanent collection"),
    place: [w.location, w.address].filter(Boolean).join(", "), address: w.location_note || null,
    facts: facts.filter(([, v]) => v),
    photo: photo && { page: photo, picture: photo + "?mw=640", alt: "City photo of " + w.title + " by " + w.artist, label: "View City photo" },
    note: indoors ? "This work is inside. Check with the building before visiting."
      : w.plate ? "The bronze circle shows the recorded diameter. Its finish and placement are illustrative."
      : "The marker shows the City's mapped spot, not the work itself." + (photo ? " The photo shows the work." : ""),
    more: { title: "Arts Council record", rows: rows.filter(([, v]) => v), notes, links: links.filter(([, v]) => v),
      footer: "Cambridge GIS, PDDL. Layer updated " + longDate(data.sources.works.updated) + ", read " + longDate(data.checked) + "." },
  };
}

// Plain data for the card. The top holds what a passerby wants. more waits in a closed drawer.
export const cardFor = (item, data) => (item.poem ? poemCard : workCard)(item.record, data);

// The other view of the same thing. Indoor works have no place on the street.
export function artLinks(item, toWalk) {
  const id = encodeURIComponent(item.key);
  if (!toWalk) return [["Open on Atlas", "baseline.html#x=" + item.at[0] + "&y=" + item.at[1] + "&w=520&art=1&work=" + id]];
  return item.indoors ? [] : [["Walk here", "walk.html?art=1#art=" + id]];
}

function put(parent, tag, text, className) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = printed(text);
  if (className) el.className = className;
  parent.append(el);
  return el;
}

function anchor(parent, [text, href]) {
  const a = put(parent, "a", text);
  a.href = href;
  if (/^https:/.test(href)) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

const CREAM = "#fcf4e5";
// The category disc as SVG, for the card and the map key. Indoor works are hollow.
export function icon(category, size = 26, hollow = false) {
  const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), { color, glyph } = CATEGORIES[category];
  const disc = document.createElementNS(ns, "circle"), path = document.createElementNS(ns, "path");
  const set = (el, values) => { for (const [k, v] of Object.entries(values)) el.setAttribute(k, v); };
  set(svg, { viewBox: "0 0 40 40", width: size, height: size, "aria-hidden": "true", class: "artIcon" });
  set(disc, hollow ? { cx: 20, cy: 20, r: 18.6, fill: CREAM, stroke: color, "stroke-width": 2.8 } : { cx: 20, cy: 20, r: 20, fill: color });
  set(path, { d: glyph, transform: "translate(8 8)", fill: "none", stroke: hollow ? color : CREAM,
    "stroke-width": 1.9, "stroke-linecap": "round", "stroke-linejoin": "round" });
  svg.append(disc, path);
  return svg;
}

export function renderCard(box, card, links = []) {
  const root = put(box, "article", null, "artRecord" + (card.verse ? " poemCard" : ""));
  const head = put(root, "p", null, "artKind");
  head.append(icon(card.category));
  put(head, "span", card.kicker);
  put(root, "h2", card.title);
  put(root, "p", card.byline, "artBy");
  if (card.verse) {
    const verse = put(root, "div", null, "artVerse");
    let stanza = null;
    // Each printed line keeps its own row, so a line that wraps on a phone still reads as one line.
    for (const line of card.verse) {
      if (!line.trim()) { stanza = null; continue; }
      stanza ??= put(verse, "p");
      put(stanza, "span", line);
    }
  }
  if (card.photo?.picture) {
    const figure = put(root, "figure"), a = anchor(figure, [null, card.photo.page]), img = put(a, "img");
    img.alt = printed(card.photo.alt);
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    // The photo stays on the City's site. If it fails or takes too long, the card simply has no
    // picture. Dropping the address first ends the request.
    const drop = () => {
      img.onload = img.onerror = null;
      img.removeAttribute("src");
      figure.remove();
    };
    const wait = setTimeout(drop, PHOTO_WAIT);
    img.onload = () => {
      clearTimeout(wait);
      figure.className = "ready";
    };
    img.onerror = () => {
      clearTimeout(wait);
      drop();
    };
    img.src = card.photo.picture;
    put(figure, "figcaption", "Photo: Cambridge Arts");
  }
  put(root, "p", card.status, "artStatus");
  if (card.place) put(root, "p", card.place, "artPlace");
  if (card.address) put(root, "p", card.address, "artQuiet");
  if (card.facts.length) {
    const facts = put(root, "dl", null, "artFacts");
    for (const [k, v] of card.facts) {
      put(facts, "dt", k);
      put(facts, "dd", v);
    }
  }
  if (card.note) put(root, "p", card.note, "artQuiet");
  const pills = put(root, "div", null, "artPills");
  for (const link of links) anchor(pills, link);
  if (card.photo) anchor(pills, [card.photo.label, card.photo.page]);
  const others = put(root, "div", null, "artOthers"), more = put(root, "details", null, "artMore"), m = card.more;
  put(more, "summary", m.title);
  const list = put(more, "dl");
  for (const [k, v] of m.rows) {
    put(list, "dt", k);
    put(list, "dd", v);
  }
  for (const note of m.notes) put(more, "p", note, "artQuiet");
  const sources = put(more, "p", null, "artLinks");
  for (const link of m.links) anchor(sources, link);
  put(more, "small", m.footer);
  return others;
}

// The card for the chosen item, with buttons for the others at the same marker.
export function showArt(box, items, data, { links = () => [], choose = () => {} } = {}, index = 0) {
  box.replaceChildren();
  let others = renderCard(box, cardFor(items[index], data), links(items[index]));
  choose(items[index]);
  if (items.length < 2) return;
  if (items.length > 5) {
    const all = document.createElement("details");
    all.className = "artMore";
    put(all, "summary", (items.length - 1) + " more works here");
    others.replaceWith(all);
    others = put(all, "div", null, "artOthers");
  } else put(others, "span", "Also here", "artQuiet");
  items.forEach((other, i) => {
    if (i === index) return;
    const button = put(others, "button");
    button.type = "button";
    button.append(icon(other.category, 20, other.indoors));
    put(button, "span", other.name);
    button.onclick = () => {
      showArt(box, items, data, { links, choose }, i);
      box.querySelector("h2")?.scrollIntoView({ block: "nearest" });
    };
  });
}

export async function loadPublicArt(path = "data/public-art.json?v=20261228-art") {
  const response = await fetch(path);
  if (!response.ok) throw Error("Missing public art data");
  const data = await response.json();
  if (data.layer !== "public-art" || !Array.isArray(data.poems) || !Array.isArray(data.works))
    throw Error("Unexpected public art data");
  return data;
}

// The card's styles, added the first time either page needs them.
export function artStyles(href = "viewer/public-art.css?v=20261228-art") {
  const old = document.getElementById("artStyles");
  if (old) return Promise.resolve();
  return new Promise((done) => {
    const link = document.createElement("link");
    Object.assign(link, { id: "artStyles", rel: "stylesheet", href });
    // A card without its styles is still readable, so never hold the layer back for them.
    link.onload = link.onerror = done;
    document.head.append(link);
  });
}

const paths = new Map();
// A category disc centered on (0, 0). Indoor works are hollow.
export function drawIcon(g, category, r, hollow = false) {
  const { color, glyph } = CATEGORIES[category];
  if (!paths.has(category)) paths.set(category, new Path2D(glyph));
  g.save();
  g.beginPath();
  g.arc(0, 0, r * 1.14, 0, Math.PI * 2);
  g.fillStyle = CREAM;
  g.fill();
  g.beginPath();
  g.arc(0, 0, hollow ? r * 0.94 : r, 0, Math.PI * 2);
  if (hollow) {
    g.lineWidth = r * 0.13;
    g.strokeStyle = color;
    g.stroke();
  } else {
    g.fillStyle = color;
    g.fill();
  }
  g.scale(r / 20, r / 20);
  g.translate(-12, -12);
  g.lineWidth = 1.9;
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = hollow ? color : CREAM;
  g.stroke(paths.get(category));
  g.restore();
}

// The parcel map's layer. Works at one point share a marker, and crowds thin to dots until the map
// is close enough to tell them apart.
export async function artLayer() {
  const [data] = await Promise.all([loadPublicArt(), artStyles()]);
  const items = mapItems(data), state = { group: "all", outdoors: false, selected: null };
  let cache = { key: "", groups: [] }, shown = [];
  function groups() {
    const key = state.group + ":" + state.outdoors;
    if (key === cache.key) return cache.groups;
    const found = new Map();
    for (const item of filterItems(items, state)) {
      const at = item.at.join(",");
      if (!found.has(at)) found.set(at, { at: item.at, items: [] });
      found.get(at).items.push(item);
    }
    for (const g of found.values()) {
      g.items.sort(lead);
      g.poem = g.items[0].poem;
    }
    cache = { key, groups: [...found.values()].sort((a, b) => b.poem - a.poem || b.items.length - a.items.length ||
      b.at[1] - a.at[1] || a.at[0] - b.at[0]) };
    return cache.groups;
  }
  return {
    data, items, state,
    find: (key) => items.find((i) => i.key === key),
    // Everything sharing the item's marker, with the item itself first.
    at(item) {
      const group = groups().find((g) => g.items.includes(item));
      return group ? [item, ...group.items.filter((i) => i !== item)] : [item];
    },
    counts() {
      const count = { total: 0, indoors: 0, category: {} };
      for (const item of filterItems(items, state)) {
        count.total++;
        count.indoors += item.indoors;
      }
      for (const item of filterItems(items, { outdoors: state.outdoors }))
        count.category[item.category] = (count.category[item.category] || 0) + 1;
      return count;
    },
    draw(ctx, W, H, x, y, z) {
      shown = [];
      const r = z < 0.6 ? 9 : 11.5, chosen = (g) => g.items.some((i) => i.key === state.selected);
      const all = [...groups()].sort((a, b) => chosen(b) - chosen(a));
      // Citywide, icons keep more room between them so the pattern of the whole city stays legible.
      const full = spread(all, (r * (z < 0.16 ? 3.4 : 1.9)) / z);
      for (const group of all) {
        const u = W / 2 + (group.at[0] - x) * z, v = H / 2 - (group.at[1] - y) * z;
        if (u < -20 || v < -20 || u > W + 20 || v > H + 20) continue;
        shown.push({ u, v, group, full: full.has(group) });
      }
      shown.sort((a, b) => a.full - b.full || chosen(a.group) - chosen(b.group));
      for (const { u, v, group, full: large } of shown) {
        const [lead] = group.items;
        ctx.save();
        ctx.translate(u, v);
        if (chosen(group)) {
          ctx.beginPath();
          ctx.arc(0, 0, (large ? r : 4) + 5, 0, Math.PI * 2);
          ctx.fillStyle = "#ffb533";
          ctx.fill();
        }
        if (large) {
          drawIcon(ctx, lead.category, r, lead.indoors);
          if (group.items.length > 1 && z >= 0.6) {
            ctx.beginPath();
            ctx.arc(r * 0.8, -r * 0.8, 7, 0, Math.PI * 2);
            ctx.fillStyle = "#263752";
            ctx.fill();
            ctx.fillStyle = CREAM;
            ctx.font = "700 9px Instrument, system-ui";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(String(group.items.length), r * 0.8, -r * 0.8 + 0.5);
          }
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, z < 0.08 ? 2.4 : 3.6, 0, Math.PI * 2);
          ctx.fillStyle = lead.indoors ? CREAM : CATEGORIES[lead.category].color;
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = lead.indoors ? CATEGORIES[lead.category].color : CREAM;
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    // The works under a point on the canvas, or null.
    hit(a, b) {
      let best = null, distance = 14;
      for (const { u, v, group } of shown) {
        const d = Math.hypot(u - a, v - b);
        if (d <= distance) {
          best = group;
          distance = d;
        }
      }
      return best && [...best.items];
    },
  };
}
