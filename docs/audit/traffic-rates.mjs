// Plot effective trip starts rather than the number of cars currently in motion.
import { readFileSync, writeFileSync } from "node:fs";
import { departureRates, read } from "../../traffic/model.mjs";

const city = read(JSON.parse(readFileSync(new URL("../../traffic/data.json", import.meta.url))));
const hours = city.trips.pace.weekday;
const size = (period) => city.sums[period].at(-1);

// The earlier map interpolated the factors first and then changed the whole
// route pool on the hour. Only the dotted comparison line uses this formula.
function earlier(minute) {
  const h = minute / 60 - 0.5, i = Math.floor(h), f = h - i;
  return size(hours[Math.floor(minute / 60)][0]) * (hours[i][1] * (1 - f) + hours[i + 1][1] * f);
}

const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 424" role="img" aria-labelledby="title desc">',
  '<title id="title">Estimated weekday trip starts before and after the change</title>',
  '<desc id="desc">The previous rate jumped at 7 AM and dropped at 7 PM. Blending trip rates now preserves the daily sum across all hours. Neither line measures real trips.</desc>',
  '<rect width="960" height="424" fill="#fcfbf6"/>',
  '<g font-family="Arial, sans-serif" font-size="15" fill="#112e43">',
  '<text x="22" y="36" font-size="24" font-weight="bold">Expected departures on a simulated weekday</text>',
  '<text x="22" y="61">Trip starts per hour across the map · Sampled every two minutes</text>',
  '<path d="M22 89h32" stroke="#ad421b" stroke-width="3" stroke-dasharray="5 4"/>',
  '<text x="64" y="94">Earlier calculation</text>',
  '<path d="M230 89h32" stroke="#15695e" stroke-width="4"/>',
  '<text x="272" y="94">Corrected calculation</text>',
  '<circle cx="470" cy="89" r="5" fill="#112e43"/>',
  '<text x="485" y="94">Fitted hourly rate</text>',
];
const y = (n) => 356 - n * 0.008;
for (const [hour, start, period] of [[7, 84, "AM"], [19, 558, "PM"]]) {
  const x = (m) => start + 2 * (m + 90);
  for (const n of [0, 10000, 20000, 30000]) {
    svg.push(`<path d="M${start} ${y(n)}h360" stroke="#d4d6cf"/>`);
    svg.push(`<text x="${start - 10}" y="${y(n) + 5}" text-anchor="end">${n.toLocaleString("en-US")}</text>`);
  }
  for (const h of [-1, 0, 1]) {
    svg.push(`<path d="M${x(h * 60)} 116v240" stroke="#d4d6cf" stroke-dasharray="3 3"/>`);
    svg.push(`<text x="${x(h * 60)}" y="384" text-anchor="middle">${(hour + h) % 12} ${period}</text>`);
  }
  const path = (rate) => Array.from({ length: 91 }, (_, k) => {
    const t = k * 2 - 90;
    return x(t) + "," + y(rate(hour * 60 + t)).toFixed(2);
  }).join(" ");
  svg.push(`<polyline points="${path(earlier)}" fill="none" stroke="#ad421b" stroke-width="3" stroke-dasharray="5 4"/>`);
  svg.push(`<polyline points="${path((t) => departureRates(city, "weekday", t).total)}" fill="none" stroke="#15695e" stroke-width="4"/>`);
  for (const t of [-90, -30, 30, 90]) {
    const [period, factor] = hours[Math.floor(hour + t / 60)];
    svg.push(`<circle cx="${x(t)}" cy="${y(size(period) * factor).toFixed(2)}" r="5" fill="#112e43"/>`);
  }
}
svg.push('<text x="22" y="410" font-size="13">Open Cambridge · Model estimates from 11,000 fitted routes. Individual trips and departure times are simulated.</text>', "</g>", "</svg>");
const file = new URL("traffic-rates.svg", import.meta.url), result = svg.join("\n") + "\n";
if (process.argv.includes("--write")) writeFileSync(file, result);
else if (readFileSync(file, "utf8") !== result) throw Error("Rebuild with node docs/audit/traffic-rates.mjs --write");
