// OC194 photo angle and date badge for journey/central. Dependency-free ES module.
// Sources (checked 2026-12-24): History Cambridge "Central Square" then-and-now pages.
//  8: postcard, ca. 1910, Cambridge Historical Commission postcard collection, camera looks north
//     across Massachusetts Avenue and down Prospect Street from River Street.
//  6: photograph, ca. 1910, credited to Historic New England, looking south over the junction of
//     Massachusetts Avenue, Magazine Street, River Street and Western Avenue; the car was pasted in.
// Model directions to Prospect Street and the south photo landmark group.
// Neither archive provides a measured camera bearing.
const BASE = 'https://historycambridge.org/Central-Square/Central%20Square%20';
export const PHOTOS = Object.freeze({
  8: Object.freeze({ ref: '8', href: BASE + '8.html', kind: 'postcard', date: 'ca. 1910', faces: 'north', short: 'NE', heading: 38.5, vantage: 'from River Street' }),
  6: Object.freeze({ ref: '6', href: BASE + '6.html', kind: 'photograph', date: 'ca. 1910', faces: 'south', short: 'SW', heading: 234.9, vantage: 'over the Magazine and River Street junction' })
});

const wrap360 = (d) => ((d % 360) + 360) % 360;

// Select the nearest subject direction.
export function photoFor(heading) {
  const h = Number.isFinite(heading) ? wrap360(heading) : 0;
  return angleOff(h,PHOTOS[6].heading) < angleOff(h,PHOTOS[8].heading) ? PHOTOS[6] : PHOTOS[8];
}

// Smallest absolute difference between two compass headings, 0 to 180, or null if either is not finite.
export function angleOff(view, photo) {
  if (!Number.isFinite(view) || !Number.isFinite(photo)) return null;
  const d = Math.abs(wrap360(view) - wrap360(photo));
  return Math.min(d, 360 - d);
}

export function badge(heading) {
  const p = photoFor(heading);
  const off = angleOff(heading, p.heading);
  const short = 'ca. 1910 · '+p.short+(off===null?'':off<=20?' · near':' · offset');
  const label = 'Real photo: '+p.kind+', about 1910, looking '+p.faces+' '+p.vantage+'. Subject direction is approximate. Opens History Cambridge in a new tab.';
  return {ref:p.ref,href:p.href,short,label,off};
}
