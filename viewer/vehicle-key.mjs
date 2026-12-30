// F is a single action per press. A held key must not put someone back
// into the vehicle they just left. Leave editing and browser shortcuts alone.
export function vehicleKey(event) {
  return (event.key === "f" || event.key === "F") &&
    !event.repeat && !event.isComposing && !event.defaultPrevented &&
    !event.ctrlKey && !event.metaKey && !event.altKey &&
    !event.target?.closest?.("input,textarea,select,[contenteditable],[role=textbox]");
}
