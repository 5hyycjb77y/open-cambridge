import { cambridge, hampshire } from "./junctions.mjs";
import { createStudies, studySettings as settings } from "./study-catalog.mjs";
import broadwayTrowbridge from "./study-sites/broadway-trowbridge.mjs";
import broadwayEllery from "./study-sites/broadway-ellery.mjs";
import broadwayFayette from "./study-sites/broadway-fayette.mjs";
import broadwayInman from "./study-sites/broadway-inman.mjs";
import broadwayProspect from "./study-sites/broadway-prospect.mjs";
import broadwayColumbia from "./study-sites/broadway-columbia.mjs";
import broadwayWindsor from "./study-sites/broadway-windsor.mjs";
import cambridgeWarren from "./study-sites/cambridge-warren.mjs";
import cambridgeLambert from "./study-sites/cambridge-lambert.mjs";
import cambridgeWebster from "./study-sites/cambridge-webster.mjs";
import cambridgeWindsor from "./study-sites/cambridge-windsor.mjs";
import broadwayHampshire from "./study-sites/broadway-hampshire.mjs";
import broadwayPortland from "./study-sites/broadway-portland.mjs";
import kirklandQuincy from "./study-sites/kirkland-quincy.mjs";

export const studies = createStudies({
  "hampshire-prospect": hampshire,
  "broadway-trowbridge": broadwayTrowbridge,
  "broadway-ellery": broadwayEllery,
  "broadway-fayette": broadwayFayette,
  "broadway-inman": broadwayInman,
  "broadway-prospect": broadwayProspect,
  "broadway-columbia": broadwayColumbia,
  "broadway-windsor": broadwayWindsor,
  "cambridge-prospect": cambridge,
  "cambridge-warren": cambridgeWarren,
  "cambridge-lambert": cambridgeLambert,
  "cambridge-webster": cambridgeWebster,
  "cambridge-windsor": cambridgeWindsor,
  "broadway-hampshire": broadwayHampshire,
  "broadway-portland": broadwayPortland,
  "kirkland-quincy": kirklandQuincy,
});

export const studySettings = (params) => settings(params, studies);
export { movementRows } from "./study-catalog.mjs";
