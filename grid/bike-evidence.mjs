// Updates to named corridors only. The GIS codes and the drawn lines still
// describe the April snapshot. New geometry needs an as-built source.
const archive = "0c38a4481c99e6978fee8e1e9a3face87d68e5f50969c121c80add722640aceb";
const city = "https://www.cambridgema.gov/";
const projects = city + "streetsandtransportation/projectsandprograms/";
const status = ["City project table · checked Dec 27, 2026",
  city + "streetsandtransportation/policiesordinancesandplans/cyclingsafetyordinance/projects"];
const report = page => ["Year 6 report · page " + page,
  city + "-/media/files/traffic/cyclingsafetyordinance/cyclingsafetyordinanceyear6report.pdf#page=" + page];
const broadway = ["City Manager · Nov 13, 2026", city + "news/2026/11/2026citymanagerreviewofgoalsandperformance"];
const photos = ["Sidewalk photos · May 18, 2026", city + "departments/transportation/news/2026/05/spring2026broadwayprojectupdates"];
const range = (from, to) => Array.from({length: to - from + 1}, (_, i) => from + i);

const notes = new Map();
function add(ids, title, text, ...links) {
  for (const id of ids) {
    if (notes.has(id)) throw Error("Duplicate bike evidence for row " + id);
    notes.set(id, {title, text, links: [...links]});
  }
}

add([...range(566,595), 118,132,146,218,325,530],
  "Broadway · corridor completed",
  "Cambridge reported completion of the separated lanes from Columbia to Quincy on Nov 13, 2026. This line shows the earlier GIS layout. Check the final plans for crossings and turns.",
  broadway, ["Plans and installation updates", projects + "broadwaysafetyimprovementproject"]);
for (const id of [576,581,582,583]) {
  const update = notes.get(id);
  update.text += id === 576 || id === 581
    ? " At Ellery the City widened the sidewalk around a tree."
    : " At Antrim the City removed a curb extension.";
  update.links.push(photos);
}

add([97,516], "Broadway · temporary protection",
  "At the Volpe site, the City reported a two-way lane protected by concrete barriers during construction. The raised lanes were a later phase. The planned line cannot confirm the permanent layout.",
  report(10));

add([235,237,596,597], "Main Street · City lists completion",
  "The Year 7 table lists separated lanes in both directions from Technology Square to Ames as complete. The project page still describes planning. The installation day and exact alignment are unverified.",
  status, ["Main Street project", projects + "2026mainstreetsip"]);

add([620,621,623], "Check street name",
  "The GIS street field says Broadway. The geometry follows ",
  status, report(15));
notes.get(620).text += "Kirkland between Oxford and Quincy. The City lists separated lanes in both directions as complete.";
for (const id of [621,623])
  notes.get(id).text += "Quincy between Cambridge and Kirkland. The City lists a completed northbound separated lane only.";

const centerlines = ["City street names · Oct 29, 2026", city + "gis/gisdatadictionary/trans/trans_centerlines"];
const connections = ["City data report · 2023 photos", city +
  "-/media/files/cdd/transportation/bike/bikereports/20231023bicyclingincambridgedatareport_final.pdf#page=22"];
for (const [id, street] of [[244, "DeWolfe"], [287, "Quincy"]])
  add([id], "Check street name",
    "The GIS field says Bow St. This line follows " + street +
    " Street. The City describes a single 2020 project on DeWolfe, Bow and Quincy.",
    connections, centerlines);
add([141], "Brookline Street · check spelling",
  "The GIS street field reads Brookilne St. The line follows Brookline Street on the City centerline map.",
  centerlines, report(12));
add([366], "Alewife Brook Parkway · check spelling",
  "The GIS street field reads Alewfie Brook Parkway Path. The path follows Alewife Brook Parkway. Current path conditions need a separate check.",
  centerlines, ["City cycling map", city + "-/media/files/cdd/maps/bike/cddmap_bike_wayfind_outbound.pdf#page=1"]);

add(range(542,565), "Cambridge Street · staged work",
  "The City reported sidewalk and utility work on Sept 16, 2026. The project table schedules installation between Prospect and Second for 2027–28. Check the specific block before assuming a lane is open.",
  ["Project update · Sept 16, 2026", projects + "cambridgestreetsafetyimprovementproject"], status);

add(range(534,541), "Central Square · design",
  "Cambridge requested input on Oct 16, 2026 for Massachusetts Avenue from Inman to Sidney. The City lists 2027 for installation. Existing lanes on some blocks are separate records.",
  ["City notice · Oct 16, 2026", city + "departments/transportation/news/2026/10/centralsquareprojectlaunch"], status);

add([91,352,605], "North Mass Ave · phased construction",
  "On Massachusetts Avenue north of Waterhouse the City lists partial construction and quick-build changes over several years. Individual sections may already have bike lanes.",
  ["Project updates", city + "departments/publicworks/cityprojects/2021/massave4massavepartialconstruction"], status);

add([327,342,514], "River Street · check individual blocks",
  "The Sept 23, 2026 plaza announcement describes a separated connection at Massachusetts Avenue. Work along River Street proceeded in sections. The full route and opening date need confirmation.",
  ["Carl Barron Plaza · Sept 23, 2026", city + "news/2026/09/cambridgetocelebrateopeningofreimaginedcarlbarronplazaincentralsquar"],
  ["River Street construction updates", city + "departments/publicworks/cityprojects/2022/riverstreetreconstructionproject"]);

add([598], "Huron Avenue · work underway",
  "The City lists both directions between Fresh Pond Place and Grove as underway. Check the final limits before treating the full line as open.",
  status, report(15));

add([409], "Galileo Galilei Way · design differs",
  "The GIS line shows a grade-separated proposal. The City’s Year 6 report describes quick-build lanes after utility work between Broadway and Main. Final design and installation remain unconfirmed.",
  report(18));

add([636], "Mount Auburn Street · design differs",
  "The GIS proposal covers both directions. The Year 6 report describes a separated north side and a buffered south side between Brattle and Coolidge. The project table lists 2027.",
  report(17), status);

export function bikeEvidence([kind, layer, id], source) {
  if (layer !== "RECREATION_BikeFacilities" || !["bike","plannedBike"].includes(kind) ||
      source?.date !== "2026-04-01" || source?.sha256 !== archive) return null;
  return notes.get(id) ?? null;
}
