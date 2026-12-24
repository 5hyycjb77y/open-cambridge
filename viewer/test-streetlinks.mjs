import assert from "node:assert/strict";
import { latLng, gridHeading, streetViewURL } from "./streetlinks.mjs";
// Reference results from pyproj 3.7.2, Transformer.from_crs(2249,4326,always_xy=True)
// and Proj(2249).get_factors(lon,lat).meridian_convergence
const points = [
  [0, 0, 42.37796914138984, -71.11200979277334, 0.26062414739442474],
  [5939, -2490, 42.37106031929465, -71.09007405632734, 0.27535901054903505],
  [-13017.75, -9103.5, 42.35314127759735, -71.16032236652907, 0.2281712062924125],
  [12930.94, 9460.57, 42.40375757393553, -71.06397393380777, 0.292891211239124],
  [-9241, 4520, 42.39048235019775, -71.14614110257516, 0.23769716792243903],
];
for (const [x, y, lat, lng, convergence] of points) {
  const result = latLng(x, y);
  assert(Math.abs(lat - result.lat) < 1e-10 && Math.abs(lng - result.lng) < 1e-10);
  for (const [dx, dy, direction] of [
    [0, 1, 0],
    [1, 1, 45],
    [1, 0, 90],
    [0, -1, 180],
    [-1, 0, 270],
  ]) {
    assert(Math.abs(gridHeading(x, y, dx, dy) - direction - convergence) < 1e-8);
  }
}
const u = new URL(streetViewURL(5939, -2490, -265, 12, 80));
assert.equal(u.origin + u.pathname, "https://www.google.com/maps/@");
assert.deepEqual(Object.fromEntries(u.searchParams), {
  api: "1",
  map_action: "pano",
  viewpoint: "42.3710603,-71.0900741",
  heading: "95",
  pitch: "12",
  fov: "80",
});
assert(u.href.includes("%2C"));
assert(!streetViewURL(0, 0).includes("heading="));
assert.equal(new URL(streetViewURL(0, 0, 720)).searchParams.get("heading"), "0");
for (const args of [
  [NaN, 1],
  [1, 0, Infinity],
  [1, 2, 3, 91],
  [1, 2, 3, 30, 8],
  [1, 2, 3, 30, 101],
])
  assert.throws(() => streetViewURL(...args));
assert.throws(() => gridHeading(0, 0, 0, 0));
console.log("Passed projection, true heading, URL construction and invalid input checks.");
