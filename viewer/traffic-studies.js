const city = "https://www.cambridgema.gov/-/media/";
const daytime = "07:00–19:00";
const peaks = "07:00–09:00 and 16:00–18:00";
const broadway = {
  pdf: "Files/Traffic/2025projects/Broadway/240156cambridgeatrsandtmcs.pdf",
  date: "Sep 10, 2024", hours: daytime,
};
const cambridge = {
  pdf: "Images/departmentoftransportation/2024projects/cambridgest/249928cambridgetmcs.pdf",
  date: "Apr 9, 2024", hours: daytime,
};
const may = {
  pdf: "Images/departmentoftransportation/2024projects/cambridgest/249987cambridgeatrstmcs.pdf",
  date: "May 14, 2024", hours: daytime,
};
const hampshire = {
  pdf: "Files/Traffic/2023/hampshirest/Counts/hampshirestreetcountsapril2023.pdf",
  date: "Apr 26, 2023", hours: peaks,
};
const tech = {
  pdf: "Files/Traffic/2023/hampshirest/Counts/hampshirestreetcountsnovember2023.pdf",
  date: "Nov 10, 2022", hours: "07:00–09:30 and 16:00–19:30",
};
const kirkland = {
  pdf: "Files/Traffic/2025projects/quincykirkland/Data/240365cambridgetmc.pdf",
  date: "Dec 12, 2024", hours: peaks,
};
const aberdeen = {
  pdf: "Files/Traffic/2025projects/aberdeenave/trafficcounts/mcmahon_aberdeenmemo_20240513.pdf",
  credit: "McMahon", date: "Sep 14, 2022",
  note: "The appendix omits Aberdeen’s 15-minute counts. The scenario uses estimates, not the memo.",
};
const inner = {
  pdf: "Files/Traffic/2019innermtauburnproject/mountauburnstreet_postimplementationanalysis.pdf",
  credit: "Toole Design", date: "2019 & 2022 diagrams",
  note: "The diagrams show peak hours, not 15-minute counts. The scenario uses separate estimates.",
};

function study(id, name, east, north, source, pages) {
  const { date, hours, credit = "Precision Data Industries" } = source;
  return {
    id, name, east, north, date, hours, credit, pages,
    source: city + source.pdf + "#page=" + parseInt(pages, 10),
    group: !hours ? "City report" : hours === daytime ? "Daytime" : "Split peaks",
    note: source.note || "Counts are in 15-minute intervals. Paths, queues and signals are simulated.",
    warning: source.warning,
    playback: hours ? `streets.html#site=${id}&view=plan` : null,
  };
}

export const studies = [
  study("broadway-trowbridge", "Broadway & Trowbridge St", 325.1, -1738, broadway, "53–70"),
  study("broadway-ellery", "Broadway & Ellery St", 625.1, -1898.4, broadway, "71–88"),
  study("broadway-fayette", "Broadway & Fayette St / Lee St", 1962.8, -2602.1, broadway, "89–106"),
  study("broadway-inman", "Broadway & Inman St", 2465.8, -2866.6, broadway, "107–124"),
  study("broadway-prospect", "Broadway & Prospect St", 2983.7, -3139.4, broadway, "125–142"),
  study("broadway-columbia", "Broadway & Columbia St", 3975.7, -3661.8, broadway, "143–160"),
  study("broadway-windsor", "Broadway & Windsor St", 4502.3, -3937.5, broadway, "161–178"),
  study("cambridge", "Cambridge St & Prospect St", 3755.5, -1655.2, cambridge, "2–25"),
  study("cambridge-warren", "Cambridge St & Warren St / Cardinal Medeiros Ave", 6398.6, -2104.4,
    { ...cambridge, date: "Apr 10, 2024" }, "26–49"),
  study("cambridge-lambert", "Cambridge St & Lambert St / Fulkerson St", 6775.6, -2167.6, cambridge, "50–73"),
  study("cambridge-webster", "Cambridge St & Webster Ave / Columbia St", 4736.5, -1821.1, may, "26–43"),
  study("cambridge-windsor", "Cambridge St & Windsor St", 5067.7, -1878.5, may, "44–61"),
  study("hampshire", "Hampshire St & Prospect St", 3531.8, -2085.4, hampshire, "2–17"),
  study("broadway-hampshire", "Broadway & Hampshire St / Technology Sq", 5729.1, -4570.4, tech, "34–49"),
  study("broadway-portland", "Broadway & Portland St", 5408.9, -4412.5, tech, "50–65"),
  study("kirkland-quincy", "Kirkland St & Quincy St", -557.5, -488.5, kirkland, "2–17"),
  study("mount-auburn-aberdeen", "Mt Auburn St & Aberdeen Ave", -9132.5, -1025.9, aberdeen, "3"),
  study("mount-auburn-jfk", "Mt Auburn St & JFK St", -2189.4, -1978.9, inner, "8 & 10"),
  study("mount-auburn-dewolfe", "Mt Auburn St & DeWolfe St", -1098.7, -2516.6, inner, "8 & 10"),
  study("mount-auburn-putnam", "Mt Auburn St & Putnam Ave", -345.4, -2872.5, {
    ...inner, warning: "Play omits a disputed Putnam direction; see Data & limits.",
  }, "8 & 10"),
  study("mass-trowbridge", "Massachusetts Ave & Trowbridge St", -235.4, -2870.5, {
    ...inner, note: "Only some branches appear on the Putnam diagram, with no separate time label or 15-minute counts. The scenario uses separate estimates.",
  }, "8 & 10"),
];

export function trafficView(sites, width, height, left) {
  const east = sites.map(s => s.east), north = sites.map(s => s.north);
  const l = Math.min(...east), r = Math.max(...east), s = Math.min(...north), n = Math.max(...north);
  const margin = Math.min(width * 0.14, Math.max(64, width * 0.08));
  const span = Math.max(
    Math.min(1600, width * 2.9),
    (r - l) * width / (width - left - 2 * margin),
    (n - s) * width / Math.max(height * 0.55, height - 160),
  );
  return [(l + r) / 2 - (left * span) / (2 * width), (s + n) / 2, span];
}

export function trafficPins(width, height, x, y, z, left) {
  const pins = [];
  for (const site of studies) {
    const u = width / 2 + (site.east - x) * z, v = height / 2 - (site.north - y) * z;
    if (u < left || v < 0 || u > width || v > height) continue;
    const pin = { u, v, sites: [site] };
    for (;;) {
      const i = pins.findIndex(p => Math.hypot(p.u - pin.u, p.v - pin.v) < 32);
      if (i < 0) break;
      const [other] = pins.splice(i, 1);
      const weight = other.sites.length / (pin.sites.length + other.sites.length);
      pin.u += (other.u - pin.u) * weight;
      pin.v += (other.v - pin.v) * weight;
      pin.sites.push(...other.sites);
    }
    pins.push(pin);
  }
  return pins;
}

export function trafficHit(pins, u, v) {
  return pins.find(p => Math.hypot(p.u - u, p.v - v) <= 16);
}

export function trafficCard({ sites }) {
  if (sites.length > 1) return { title: `${sites.length} intersections`, lines: ["Select to zoom in."] };
  const [site] = sites;
  return { title: site.name, lines: [site.group + " · " + site.date] };
}

export function drawTraffic(ctx, pins, selected, width, left) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const { u, v, sites } of pins) {
    const [site] = sites, group = sites.length > 1, active = !group && site === selected;
    const ink = group ? "#263752" : site.playback ? "#066766" : "#a13d26";
    ctx.save();
    ctx.translate(u, v);
    if (active) {
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, 2 * Math.PI);
      ctx.fillStyle = ink + "38";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    ctx.beginPath();
    if (group || site.playback) ctx.arc(0, 0, active || group ? 13 : 11, 0, 2 * Math.PI);
    else ctx.roundRect(-10, -10, 20, 20, 4);
    ctx.fillStyle = ink;
    ctx.strokeStyle = "#fffef8";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "#15293966";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.stroke();
    ctx.fillStyle = "#fffef8";
    if (group) {
      ctx.font = "700 13px Instrument, sans-serif";
      ctx.fillText(sites.length, 0, 1);
    } else if (site.playback) {
      ctx.beginPath();
      ctx.moveTo(-3, -5);
      ctx.lineTo(5, 0);
      ctx.lineTo(-3, 5);
      ctx.fill();
    } else {
      for (const y of [-4, -1, 2]) ctx.fillRect(-4, y, y === 2 ? 5 : 8, 1.6);
    }
    if (active) {
      const lines = site.name.split(/ (?=\/ )/);
      ctx.font = "600 13px Instrument, sans-serif";
      const w = Math.max(...lines.map(t => ctx.measureText(t).width)) + 22;
      const h = 12 + lines.length * 16;
      const overlaps = pins.some(p => Math.abs(p.u - u) < w / 2 + 16 && p.v < v - 14 && p.v > v - h - 46);
      if (!overlaps && u - w / 2 > left && u + w / 2 < width && v > h + 32) {
        ctx.beginPath();
        ctx.roundRect(-w / 2, -30 - h, w, h, 8);
        ctx.fillStyle = "#263752";
        ctx.fill();
        ctx.fillStyle = "#fffef8";
        lines.forEach((t, i) => ctx.fillText(t, 0, -30 - h + 15 + i * 16));
      }
    }
    ctx.restore();
  }
  ctx.restore();
}
