// F is a single action per press. A held key must not put someone back
// into the vehicle they just left. Leave editing and browser shortcuts alone.
export function vehicleKey(event) {
  return (event.key === "f" || event.key === "F") &&
    !event.repeat && !event.isComposing && !event.defaultPrevented &&
    !event.ctrlKey && !event.metaKey && !event.altKey &&
    !event.target?.closest?.("input,textarea,select,[contenteditable],[role=textbox]");
}

// Each score measures the gap to the vehicle in feet with the same
// allowance for facing it. Show one prompt and use its action for F.
export function closestVehicle(car, bike) {
  if (!bike) return car;
  return car && car.score < bike.score ? car : bike;
}
