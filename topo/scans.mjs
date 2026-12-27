// The USGS scans as layers for the parcel map. Its "Compare years" menu uses these keys,
// because the City also has a 1978 layer.
import {scanBox} from "./history.mjs";

export const GRID = {west_m: 227800, north_m: 906300, metres_per_pixel: 2, width: 4100, height: 3150};
const KINDS = {1886: "survey", 1900: "survey", 1977: "aerial"};
const box = scanBox(GRID);

// West, south, east and north in feet from the project origin
export const VIEW = [box.left, box.bottom, box.right, box.top].map(v => v / 10);

export function scan(value) {
  const year = /^usgs-(1886|1900|1943|1949|1956|1970|1977|1978)$/.exec(value)?.[1];
  return year ? {year, kind: `USGS ${KINDS[year] || "map"}`, url: `topo/scans/${year}.webp`, view: VIEW} : null;
}
