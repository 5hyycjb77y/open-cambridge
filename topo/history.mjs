// Pure helpers for the map history page. No DOM here, so Node can test them.
export const STATUS = {
  same: {label: "Similar outline today", color: "#0048c8"},
  changed: {label: "Possible overlap today", color: "#b35a00"},
  none: {label: "Little or no overlap today", color: "#c2003d"},
};

export const flat = rings => rings.map(r => {
  const points = [];
  for (let i = 0; i < r.length; i += 2) points.push([r[i], r[i + 1]]);
  return points;
});

export function box(rings) {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of rings) for (let i = 0; i < r.length; i += 2) {
    b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]);
    b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]);
  }
  return b;
}

export function inside(x, y, rings) {
  let hit = false;
  for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if ((r[i + 1] > y) !== (r[j + 1] > y)
        && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) hit = !hit;
  }
  return hit;
}

export function read(rows) {
  return rows.map(([id, symbol, area, today, row, same, assessed, rings]) =>
    ({id, symbol, area, today, row, same, assessed, rings, box: box(rings)}));
}

export function pick(buildings, x, y, reach = 0) {
  let best = null, close = reach;
  for (const b of buildings) {
    if (x < b.box[0] - reach || x > b.box[2] + reach || y < b.box[1] - reach || y > b.box[3] + reach) continue;
    if (inside(x, y, b.rings)) return b;
    const d = Math.hypot(Math.max(b.box[0] - x, 0, x - b.box[2]), Math.max(b.box[1] - y, 0, y - b.box[3]));
    if (d <= close) { close = d; best = b; }
  }
  return best;
}

// Map metres in EPSG:26986 to the project grid. Both projections share one origin, so only the unit changes.
export function scanBox({west_m, north_m, metres_per_pixel, width, height}) {
  const x = m => (m * 3937 / 1200 - 761000) * 10, y = m => (m * 3937 / 1200 - 2963000) * 10;
  return {left: x(west_m), top: y(north_m),
    right: x(west_m + width * metres_per_pixel), bottom: y(north_m - height * metres_per_pixel)};
}

// A picture from a City of Cambridge map service, for a box in the project grid.
export function cityPicture(service, {left, bottom, right, top}, width, height) {
  const most = 4096, k = Math.min(1, most / width, most / height);
  const bbox = [left / 10 + 761000, bottom / 10 + 2963000, right / 10 + 761000, top / 10 + 2963000].map(v => +v.toFixed(2));
  return `${service}/export?bbox=${bbox}&bboxSR=2249&imageSR=2249&size=${Math.round(width * k)},${Math.round(height * k)}&format=jpg&f=image`;
}

export function parse(hash, dates) {
  const q = new URLSearchParams(hash.replace(/^#/, ""));
  const at = (q.get("at") || "").split(",").map(Number);
  const date = q.get("date");
  return {
    date: dates.includes(date) ? date : null,
    building: /^\d{4}-\d{3}$/.test(q.get("building") || "") ? q.get("building") : null,
    at: at.length === 3 && at.every(Number.isFinite) && at[2] > 0 ? at : null,
  };
}

export function link({date, building, at}) {
  const q = [`date=${date}`];
  if (building) q.push(`building=${building}`);
  if (at) q.push(`at=${Math.round(at[0])},${Math.round(at[1])},${+at[2].toPrecision(3)}`);
  return "#" + q.join("&");
}

export const feet = area => (Math.round(area * 10.7639 / 100) * 100).toLocaleString("en-US");

export function describe(b, today) {
  const lines = [];
  const size = `About ${feet(b.area)} square feet as drawn.`;
  lines.push(b.area < 250 ? `${size} Buildings this small were often drawn as a standard square.` : size);
  if (b.symbol === "hatched") lines.push("Cross-hatched on the map. One outline can cover several joined buildings.");
  if (b.symbol === "outline") lines.push("Drawn as an empty outline, which these maps use for sheds, tanks and lesser buildings.");
  lines.push(b.today === "same"
    ? "A nearby City footprint has a similar outline. It could be the same building or a replacement."
    : b.today === "changed"
      ? "Allowing for map shifts of up to 10 m, current footprints can cover at least 30% of this outline. No single footprint closely matches it."
      : "Current City footprints cover less than 30% of this outline, even with the map shifts we tested up to 10 m.");
  if (b.same.length) lines.push(`Similar outlines appear on the ${b.same.map(s => s.slice(0, 4)).join(", ")} ${b.same.length > 1 ? "maps" : "map"}.`);
  if (b.assessed) lines.push(`The City lists ${b.assessed} as the year built, but this map already shows a similar outline. Worth checking.`);
  else if (b.today === "same" && today?.[1]) lines.push(`City records list ${today[1]} as the year built.`);
  return lines;
}
