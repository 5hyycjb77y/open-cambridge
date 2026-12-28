// Link only active Walk drawings to their own measurement notes.
// Several observatory wings, halls and towers share a section.
import { higherEd } from "./higher-ed/index.mjs";

const sections = {
  9885: "136-irving-street--9885--223-7",
  17814: "38-mt-auburn-street--17814-and-5969",
  5969: "38-mt-auburn-street--17814-and-5969",
  17496: "17496--201-16--quadrangle-recreational-athletic-center",
  17048: "the-six-observatory-rows-at-60-garden-street",
  17047: "the-six-observatory-rows-at-60-garden-street",
  16933: "the-six-observatory-rows-at-60-garden-street",
  16934: "the-six-observatory-rows-at-60-garden-street",
  17049: "the-six-observatory-rows-at-60-garden-street",
  15628: "the-six-observatory-rows-at-60-garden-street",
  8510: "8510--288-11--washburn-hall",
  8635: "8635--288-2--kidder-house-and-8615--288-3--rousmaniere-house",
  8615: "8635--288-2--kidder-house-and-8615--288-3--rousmaniere-house",
  16774: "16774--280-7--winthrop-hall",
  10624: "10624--188-3--kittredge-hall-79-garden-street",
  8849: "8849--261-1--20-garden-street",
  17781: "17781--265-50--113-brattle-street",
  9988: "9988--195-9--jordan-south-and-10047--195-17--jordan-north",
  10047: "9988--195-9--jordan-south-and-10047--195-17--jordan-north",
  9345: "9345--252-19--25-follen-street",
  6670: "387-harvard-street--6670--349-2",
  6686: "391-harvard-street--6686--349-1",
  6450: "396-harvard-street--6450--408-6",
  8185: "7-sumner-road--8185--299-9",
  9561: "7-bryant-street--9561--223-9",
  8906: "9-kirkland-place--8906--241-38",
  8938: "61-kirkland-street--8938--275-22",
  5669: "20-dewolfe-street--5669--457-13",
  5425: "18-grant-street--leverett-house-lot-132-137",
  5330: "18-grant-street--leverett-house-lot-132-137",
  16927: "lowell-house--16927--424-9",
  6322: "6322--424-6--holyoke-place-outbuilding",
  9568: "9568--249-1--40-concord-avenue",
  9515: "9515--249-6--38-concord-avenue",
  9485: "9485--249-11--36-concord-avenue",
  9511: "9511--249-7--34-concord-avenue",
  9650: "29-and-31-everett-street--9650--243-1",
  9648: "23-everett-street--9648--243-21",
};

export function exteriorSource(row, study) {
  if (!study || study.exteriorSource) return study?.exteriorSource;
  const section = sections[row];
  if (!section || !higherEd.some((group) => group.studies[row] === study)) return;
  return {
    label: "Campus exterior sources · row " + row,
    url: "https://github.com/burhanazeem/open-cambridge/blob/main/viewer/higher-ed/SOURCES.md#" + section,
  };
}
