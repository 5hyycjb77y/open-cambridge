import sources from "./evidence/sources.json" with { type: "json" };

// Links go to a public record, never to copied imagery. The capture date
// is optional. A file modification date is not evidence of when it was taken.
export function exteriorSource(row) {
  const source=sources[row];
  if (!source) return;
  const [kind,id,date]=source;
  if (!Number.isInteger(id) || id<=0) return;
  if (kind==="hri") return {
    label:"Columbia Terrace photographs",
    url:"https://www.homeownersrehab.org/properties/columbia-terrace",
    note:"This front draws on HRI’s exterior photographs. Hidden walls, colors and some dimensions are estimates.",
  };
  if (kind==="plan" && +row===8007 && id===264) return {
    label:"Planning Board case PB-264",
    url:"https://www.cambridgema.gov/specialpermits/pb264",
    note:"The roof follows the 2021 laser survey. The entry and windows are estimates from the proposed 2011 elevations, sheet A401. Geometry shows the original City solid.",
  };
  if (kind==="survey") return {
    label:"Historical survey",
    url:"https://cdash.cambridgema.gov/s/cdash/item/"+id,
    note:+row===8045 ?
      "The garage shares the Elmwood parcel address. Its roof follows the 2021 laser survey. A February 1964 photograph shows the two bays and cupola. Colors and recess depths are estimates. Later changes may be missing." :
    +row===8086 ?
      "The City locates 33-A on the building shown as a stable in 1964. The roof keeps the earlier laser fit. Two historical views show the balcony and arch. Colors and recess depths are estimates. Later changes may be missing." :
    +row===8177 ?
      "The front house is 52 Holworthy. Two public views show the bays and entry. The roof follows the 2021 laser survey. Hidden openings and some finishes are estimates." :
    +row===8137 ?
      "This drawing of 25 Homer keeps the City heights. The front follows exterior photographs and the side follows the historical survey. Hidden walls and some dimensions are estimates." :
    +row===8015 ?
      "The illustration combines 2014 Historical Commission photographs and the 2021 laser survey. Unseen openings are estimates from PB-264, sheet A401. Geometry shows the original City solid." :
      "The front draws on a Historical Commission photograph. Later changes may be missing. Colors and unseen details are estimates.",
  };
  if (kind!=="assessor") return;
  const year=date ? "a "+date.slice(0,4) : "an undated";
  return {
    label:"Assessor record",
    url:"https://www.cambridgema.gov/propertydatabase/"+id,
    note:"The front draws on "+year+" assessor photo. Colors, hidden walls and some dimensions are estimates.",
  };
}
