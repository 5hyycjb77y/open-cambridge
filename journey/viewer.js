"use strict";
const { stops, images } = journey;
const el = id => document.getElementById(id);
let index = -1, version = 0;

function go(n) {
  location.hash = stops[n]?.key || "intro";
}
const buttons = stops.map((stop, i) => {
  const button = document.createElement("button");
  button.textContent = String(i + 1).padStart(2, "0") + "  " + stop.label;
  button.onclick = () => go(i);
  document.querySelector("nav").append(button);
  return button;
});
el("back").onclick = () => go(index - 1);
el("next").onclick = () => go(index + 1);

function drag() {
  const v = el("slider").valueAsNumber;
  el("stage").style.setProperty("--split", v + "%");
  el("leftTag").hidden = v < 20;
  el("rightTag").hidden = v > 80;
  el("slider").setAttribute("aria-valuetext",
    v + " percent " + el("leftTag").textContent + ", " + (100 - v) + " percent " + el("rightTag").textContent);
}

el("slider").oninput = drag;
function pair(active) {
  for (const k of ["left", "leftTag", "rightTag", "slider", "divider"]) el(k).hidden = !active;
  if (active) drag();
}

// Use the same extent and projection for both years. The repository stores no aerials.
async function imagery(stop, year) {
  const [a, b, w] = stop.bbox;
  const x = a + 761000, y = b + 2963000, h = w * 5 / 16;
  const bbox = [x - w / 2, y - h, x + w / 2, y + h].join(",");
  const layer = year === 1916 ? "Bromley_1916" : "Cambridge_" + year;
  const image = new Image();
  image.referrerPolicy = "no-referrer";
  image.src = "https://gisserver.cambridgema.gov/arcgis/rest/services/Images/" + layer +
    "/MapServer/export?bbox=" + bbox + "&bboxSR=2249&imageSR=2249&size=1440,900&format=jpg&f=image";
  await image.decode();
  if (image.naturalWidth !== 1440 || image.naturalHeight !== 900) throw Error("Missing layer");
  return image.src;
}

async function display() {
  const run = ++version;
  index = stops.findIndex(s => s.key === location.hash.slice(1));
  const s = stops[index];
  el("intro").hidden = !!s;
  el("story").hidden = !s;
  window.scrollTo(0, 0);
  if (!s) {
    if (run > 1) document.querySelector("h1").focus({ preventScroll: true });
    return;
  }
  buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  for (const key of ["kicker", "heading", "body", "note"]) el(key).textContent = s[key];
  el("heading").focus({ preventScroll: true });
  for (const [key, url, label] of [
    ["source", s.source, s.evidence], ["action", s.target, s.action],
    ["extra", s.extra, s.extraLabel], ["second", s.second, s.secondLabel]
  ]) {
    el(key).hidden = !url;
    if (!url) continue;
    el(key).href = url;
    el(key).textContent = label + " ↗";
  }
  el("pin").hidden = !s.pinXY;
  if (s.pinXY) {
    el("pin").style.left = s.pinXY[0] + "%";
    el("pin").style.top = s.pinXY[1] + "%";
    el("pin").firstElementChild.textContent = s.pinTitle;
  }
  el("next").textContent = index + 1 === stops.length ? "Return to cover ↺" : "Next · " + stops[index + 1].label + " →";
  const labels = s.labels || [String(s.year), "2026"];
  el("leftTag").textContent = labels[0];
  el("rightTag").textContent = labels[1];
  el("slider").value = 50;
  el("slider").setAttribute("aria-label", "Compare " + labels[0] + " and " + labels[1]);
  el("left").alt = s.kicker + " · " + labels[0];
  const dragHint = "Drag or use the arrow keys. ";
  if (s.bbox) {
    pair(false);
    el("right").alt = s.kicker + " · Modern parcel and footprint map";
    el("right").src = images[s.key];
    el("caption").textContent = "Modern parcel and footprint map · Loading layers from Cambridge GIS…";
    try {
      const [left, right] = await Promise.all([imagery(s, s.year), imagery(s, 2026)]);
      if (run !== version) return;
      el("left").src = left;
      el("right").src = right;
      const sources = s.year === 1916
        ? "1916 Bromley atlas · Harvard Map Collection / 2026 aerial · Cambridge GIS."
        : "2010 and 2026 aerials · Cambridge GIS.";
      el("caption").textContent = dragHint + sources + " Alignment is approximate.";
    } catch {
      if (run === version) {
        el("caption").textContent = "Modern parcel and footprint map · Cambridge GIS. The aerial comparison is unavailable. Continue to the lot and street views to compare the local layers.";
      }
      return;
    }
  } else {
    el("left").src = images[s.left];
    el("right").src = images[s.right];
    el("caption").textContent = dragHint + (s.key === "evening"
      ? "Both illustrations use the same camera. City of Cambridge GIS · CyberCity 3D."
      : "City of Cambridge GIS · FY2027 parcels, 2025 curbs and 2026 sidewalk and tree records.");
  }
  el("right").alt = s.kicker + " · " + labels[1];
  pair(true);
}
window.addEventListener("hashchange", display);
display();
