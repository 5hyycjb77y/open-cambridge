import "../data/traffic/city.js";
import { playKind } from "./traffic-links.js";

const sites = globalThis.OC_TRAFFIC.junctions.filter(playKind).map(({ id, name, xy, study, basis, v }) =>
  ({ id, name, xy, study, basis: [basis[0]], v }));

process.stdout.write(JSON.stringify(sites).replaceAll("<", "\\u003c"));
