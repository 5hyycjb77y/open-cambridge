export const DAY_NAMES = { weekday: "Weekday", saturday: "Saturday", sunday: "Sunday" };

// ?cars=1 means now. ?cars=weekday-1050 is a weekday at 5:30 PM.
export function readCars(value) {
  // The optional third field keeps "Try another day" from rerolling the trip.
  const [, day, minute, seed = "1"] = /^(weekday|saturday|sunday)-(\d{1,4})(?:-([1-9]\d{0,8}))?$/.exec(value ?? "") ?? [];
  if (day && minute < 1440) return { on: true, day, minute: +minute, seed: +seed };
  return { on: value === "1" };
}
