// USGS MA_CentralEastern_1_2021, last collection day for the entire survey.
// The exact flight date at any one planting site can differ.
const surveyEnd = "2021-04-24";

export function afterSurvey(site) {
  return site?.planted > surveyEnd || site?.cartegraph > surveyEnd;
}

export function siteNote(site) {
  if (!site) return "";
  const fields = [site.location];
  if (site.planted) fields.push("Planting record " + site.planted);
  if (site.cartegraph && site.cartegraph !== site.planted)
    fields.push("Cartegraph planting " + site.cartegraph);
  if (site.removed) fields.push("Site removal date " + site.removed);
  if (site.scheduled) fields.push("Removal flagged");
  if (site.scheduled || site.removed || site.location === "Former Tree")
    fields.push("Listed as Tree, current status unconfirmed");
  return fields.filter(Boolean).join(" · ");
}
