// OC194 photo angle and date badge for journey/central. Dependency-free ES module.
// Sources (checked 2026-12-24): History Cambridge "Central Square" then-and-now pages.
//  8: postcard, ca. 1910, Cambridge Historical Commission postcard collection, camera looks north
//     across Massachusetts Avenue and down Prospect Street from River Street.
//  6: photograph, ca. 1910, credited to Historic New England, looking south over the junction of
//     Massachusetts Avenue, Magazine Street, River Street and Western Avenue; the car was pasted in.
// Neither page gives a measured bearing, so `heading` is the nominal compass direction (0 = north,
// 180 = south) and every angle shown is approximate.
const BASE = 'https://historycambridge.org/Central-Square/Central%20Square%20';
export const PHOTOS = Object.freeze({
  8: Object.freeze({ ref: '8', href: BASE + '8.html', kind: 'postcard', date: 'ca. 1910', faces: 'north', short: 'N', heading: 0, vantage: 'from River Street' }),
  6: Object.freeze({ ref: '6', href: BASE + '6.html', kind: 'photograph', date: 'ca. 1910', faces: 'south', short: 'S', heading: 180, vantage: 'over the Magazine and River Street junction' })
});

const wrap360 = (d) => ((d % 360) + 360) % 360;

// Same rule as view.mjs before OC194: strictly between 90 and 270 degrees uses the south photo.
export function photoFor(heading) {
  const h = Number.isFinite(heading) ? wrap360(heading) : 0;
  return h > 90 && h < 270 ? PHOTOS[6] : PHOTOS[8];
}

// Smallest absolute difference between two compass headings, 0 to 180, or null if either is not finite.
export function angleOff(view, photo) {
  if (!Number.isFinite(view) || !Number.isFinite(photo)) return null;
  const d = Math.abs(wrap360(view) - wrap360(photo));
  return Math.min(d, 360 - d);
}

// Rounded to 5 degrees so the text does not change on every pixel of a drag.
export function badge(heading) {
  const p = photoFor(heading);
  const raw = angleOff(heading, p.heading);
  const off = raw === null ? null : Math.min(180, Math.round(raw / 5) * 5);
  const aligned = off !== null && off < 10;
  const short = `${p.date} · ${p.short}` + (off === null ? '' : aligned ? ' · similar' : ` · ${off}° off`);
  const turn = off === null ? '' : aligned
    ? ' Your view faces about the same way.'
    : ` Your view is about ${off} degrees from the photo's direction.`;
  const label = `Real photo: ${p.kind}, ${p.date.replace('ca.', 'about')}, looking ${p.faces} ${p.vantage}.${turn} Bearings are approximate. Opens History Cambridge in a new tab.`;
  return { ref: p.ref, href: p.href, short, label, off };
}
