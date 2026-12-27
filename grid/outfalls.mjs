// GIS records describe assets. The annual report describes operations and
// includes regulators outside this map. Never aggregate by facility ID alone.
export const annual = "https://www.cambridgema.gov/-/media/files/publicworksdepartment/combinedseweroverflows/reports/2025_cambridge_cso_annual_report_signed.pdf";
export const operations = "https://www.cambridgema.gov/services/combinedseweroverflows";
const inventory = "e12e9e5d9cb031247607f898f60538199f505cb67d390b73a17ce9b0eca56f54";
const closed = "Temporarily closed in the City’s 2025 operating table. The GIS service code describes the asset.";
const summaries = new Map([
  [39, ["CAM011", closed, 6]],
  [55, ["CAM009", closed, 6]],
  [42, ["CAM002A", "Regulator 2A was open. The City reports no activations for CAM002 in 2025. The annual result groups the site.", 25]],
  [3484, ["CAM002B", "GIS marks this record abandoned. The 2025 report describes regulator 2B as temporarily closed, with 2A open.", 6]],
  [109, ["CAM005", "Charles River · Six activations and 0.53 million gallons reported for 2025.", 29]],
  [46, ["CAM007", "Charles River · No activations reported for 2025. Modeling filled gaps in the observations.", 29]],
  [131, ["CAM401A", "Alewife Brook · 17 activations and 10.15 million gallons reported for 2025. The hydraulic model estimated nine activations.", 27]],
  [158, ["CAM401A-REG", "Separate regulator record. Count the CAM401A annual result once for the site.", 9]],
  [136, ["CAM401B", "Alewife Brook · Two activations and 0.04 million gallons in the 2025 table. The daily logs for Sept 6 and Oct 8 support 2025 despite a 2024 reference on page 28.", 25]],
  [63, ["CAM017", "This storm record shares an ID with a nearby combined overflow. Do not assign the overflow total to this point.", 6]],
  [15897, ["CAM017", "Charles River · No activations reported for 2025. GIS also has a separate storm point with this ID. Modeling filled observation gaps.", 30]]
]);

export function outfallEvidence(row, source) {
  if (row[1] !== "wet_outfalls" || source?.sha256 !== inventory) return null;
  const item = summaries.get(row[2]);
  if (!item || !row[3].split(" · ").includes(item[0])) return null;
  return {text:item[1], page:item[2], url:annual+"#page="+item[2]};
}
