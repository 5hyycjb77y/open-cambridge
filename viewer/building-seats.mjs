// Buildings whose main floor, not their lowest wall, meets the street.
// The survey measures BU's DeWolfe Boathouse from the river side, with the
// street floor 22.3 ft above the foot of its walls. Seating that foot on
// Memorial Drive would lift the whole building. See walk/dewolfe-boathouse.md.
export const dewolfe = { id: "751-1", sourceDate: "2010-04-14", sourcePeak: 52.168, sourceHeight: 41.3 };
const seats = new Map([[5, { ...dewolfe, drop: 20.1 }]]);

export function seatDrop(b) {
  const seat = seats.get(b[4]);
  return seat && seat.id === b[0] && b[2] === "BLDG" && seat.sourceDate === b[6]?.[0] &&
    seat.sourcePeak === b[6]?.[4] && seat.sourceHeight === b[1] ? seat.drop : 0;
}
