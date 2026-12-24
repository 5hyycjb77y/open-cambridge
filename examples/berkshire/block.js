// A standalone map using the public scene format. Local x points east, z south.
"use strict";
const el = id => document.getElementById(id);
const map = el("map");
const menu = el("rows");

function draw(parts, kind) {
  const path = document.createElementNS(map.namespaceURI, "path");
  path.setAttribute("class", kind);
  path.setAttribute("d", parts.flatMap(polygon =>
    polygon.map(ring => "M" + ring.map(([x, z]) => x + "," + z).join("L") + "Z")
  ).join(" "));
  map.append(path);
  return path;
}

function show({ lots, buildings, points }) {
  const parcels = new Map();
  const footprints = new Map();
  for (const [id, lot] of Object.entries(lots)) parcels.set(id, draw(lot.parts, "lot"));
  for (const [x, z] of points.trees) {
    const tree = document.createElementNS(map.namespaceURI, "circle");
    tree.setAttribute("cx", x);
    tree.setAttribute("cy", z);
    tree.setAttribute("r", 1.55);
    tree.setAttribute("fill", "#94b98c");
    map.append(tree);
  }
  for (const b of buildings) {
    const path = draw(b.parts, "building");
    const label = "#" + b.source_row + " · " + b.building_id;
    const title = document.createElementNS(map.namespaceURI, "title");
    title.textContent = label;
    path.append(title);
    path.onclick = () => select(b);
    menu.add(new Option(label, b.source_row));
    footprints.set(b.source_row, path);
  }
  function select(b) {
    menu.value = b.source_row;
    map.querySelectorAll(".active").forEach(p => p.classList.remove("active"));
    footprints.get(b.source_row).classList.add("active");
    const matches = b.overlaps.map(([id]) => {
      parcels.get(id)?.classList.add("active");
      return lots[id]?.map_lot || "Outside tile";
    });
    el("lots").textContent = matches.join(", ") || "None";
    el("height").textContent = b.peak_ft == null ? "Unknown" : b.peak_ft + " ft";
    el("date").textContent = b.layer_revision;
    const reasons = {
      no_model: "No matched 3D model.",
      peak_gap_5ft: "The mapped peak and 3D model differ by at least 5 ft.",
      multiple_parcels: "Check the parcel overlaps before using this footprint.",
      partial_match: "The largest parcel overlap covers less than 85% of the footprint."
    };
    el("note").textContent = b.review_flags.map(flag => reasons[flag] || flag).join(" ");
    // The first overlap is the largest. The other intersections still matter.
    const lot = lots[b.overlaps[0]?.[0]]?.loc_id;
    el("atlas").hidden = el("walk").hidden = !lot;
    el("atlas").href = "../../baseline.html#lot=" + encodeURIComponent(lot) + "&row=" + b.source_row + "&dates=1";
    el("walk").href = "../../walk.html#" + encodeURIComponent(lot) + "~row-" + b.source_row;
    el("sources").hidden = b.kind !== "BLDG";
    el("sources").href = "../../verify/?q=%23" + b.source_row;
    history.replaceState(null, "", "#row=" + b.source_row);
  }
  menu.onchange = () => select(buildings[menu.selectedIndex]);
  const row = Number(new URLSearchParams(location.hash.slice(1)).get("row") || 6156);
  const initial = buildings.find(b => b.source_row === row);
  el("count").textContent = buildings.length + " footprints · " + parcels.size + " parcels";
  el("controls").hidden = false;
  if (initial) select(initial);
  else {
    menu.selectedIndex = -1;
    el("count").textContent = "Unknown row. Choose a footprint on this block.";
    el("atlas").hidden = el("walk").hidden = el("sources").hidden = true;
  }
}

fetch("7_3.json").then(response => {
  if (!response.ok) throw new Error(response.status);
  return response.json();
}).then(show).catch(() => {
  el("count").textContent = location.protocol === "file:"
    ? "Serve the project over HTTP to load the block. See Build your own."
    : "Could not load 7_3.json. Check the file and reload.";
});
