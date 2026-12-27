// Buildings whose main floor, not their lowest wall, meets the street.
// The survey measures BU's DeWolfe Boathouse from the river side, with the
// street floor 22.3 ft above the foot of its walls. Seating that foot on
// Memorial Drive would lift the whole building. See walk/dewolfe-boathouse.md.
const seats = new Map([[5, { id: "751-1", drop: 20.1 }]]);

export function seatDrop(b) {
  const seat = seats.get(b[4]);
  return seat && seat.id === b[0] ? seat.drop : 0;
}
