// Cambridge atlas local coordinates are EPSG 2249 US survey feet relative to (761000, 2963000).
// Source CRS https://epsg.io/2249  •  Lambert Conic Conformal (2SP), EPSG method 9802.
// Inverse projection on GRS80, then NAD83 to WGS 84 (1), EPSG operation 1188.
// Treat geographic positions as approximate. Both the datum and panorama location have uncertainty.
// Maps URL specification https://developers.google.com/maps/documentation/urls/get-started
// No external requests here. Pass the generated URL to an ordinary user-activated link.
const rad = Math.PI / 180;
const surveyFoot = 1200 / 3937;
const a = 6378137,
  f = 1 / 298.257222101,
  e = Math.sqrt(f * (2 - f));
const first = (42 + 41 / 60) * rad,
  second = (41 + 43 / 60) * rad;
const m = (phi) => Math.cos(phi) / Math.sqrt(1 - (e * Math.sin(phi)) ** 2);
function corr(phi) {
  const k = e * Math.sin(phi);
  return ((1 + k) / (1 - k)) ** (e / 2);
}
const t = (phi) => Math.tan(Math.PI / 4 - phi / 2) * corr(phi);
const n = Math.log(m(first) / m(second)) / Math.log(t(first) / t(second));
const factor = (a * m(first)) / (n * t(first) ** n);
const rho0 = factor * t(41 * rad) ** n;

function local(x, y) {
  if (![x, y].every(Number.isFinite))
    throw new TypeError("Expected local easting and northing in feet");
  const east = (x + 761000 - 656166.667) * surveyFoot;
  const south = rho0 - (y + 2963000 - 2460625) * surveyFoot;
  return { east, south, theta: Math.atan2(east, south) };
}

export function latLng(x, y) {
  const { east, south, theta } = local(x, y);
  const tp = (Math.hypot(east, south) / factor) ** (1 / n);
  let phi = Math.PI / 2 - 2 * Math.atan(tp);
  for (let i = 0; i < 8; i++) {
    const next = Math.PI / 2 - 2 * Math.atan(tp / corr(phi));
    if (Math.abs(next - phi) < 1e-15) break;
    phi = next;
  }
  return { lat: phi / rad, lng: -71.5 + theta / (n * rad) };
}

const wrap = (degrees) => ((degrees % 360) + 360) % 360;

// A vector along the map's +y axis points to grid north. Correct for local grid convergence.
export function gridHeading(x, y, dx, dy) {
  if (![dx, dy].every(Number.isFinite) || (dx === 0 && dy === 0)) {
    throw new TypeError("Expected a nonzero local direction vector");
  }
  return wrap((Math.atan2(dx, dy) + local(x, y).theta) / rad);
}

// Omit heading when only a location is known. Google Maps chooses a nearby panorama and heading.
export function streetViewURL(x, y, heading, pitch = 0, fov = 90) {
  const { lat, lng } = latLng(x, y);
  if (![pitch, fov].every(Number.isFinite) || Math.abs(pitch) > 90 || fov < 10 || fov > 100)
    throw new RangeError("Pitch must be −90 to 90 degrees and field of view 10 to 100 degrees");
  const url = new URL("https://www.google.com/maps/@");
  const q = url.searchParams;
  q.set("api", "1");
  q.set("map_action", "pano");
  q.set("viewpoint", lat.toFixed(7) + "," + lng.toFixed(7));
  if (heading !== undefined) {
    if (!Number.isFinite(heading)) throw new TypeError("Expected compass heading in degrees");
    q.set("heading", String(Number(wrap(heading).toFixed(3)) % 360));
  }
  q.set("pitch", String(pitch));
  q.set("fov", String(fov));
  return url.href;
}
