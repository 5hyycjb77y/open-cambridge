// Keep links with explicit settings shareable. Restrict the default to Walk
// so shared materials on standalone pages keep their original appearance.
const key = "open-cambridge.walk.graphics";
export function graphicsMode(location, read = () => localStorage.getItem(key)) {
  const q = new URLSearchParams(location?.search);
  if (q.get("summer") === "0") return "standard";
  if (q.get("summer") !== "1" && !location?.pathname?.endsWith("/walk.html")) return "standard";
  let mode = q.get("quality");
  if (!mode && !q.has("summer")) {
    try { mode = read(); } catch { /* Storage may be disabled. */ }
    if (mode === "standard") return mode;
  }
  return ["standard","auto","light"].includes(mode) ? mode : "full";
}
export const graphics = /* @__PURE__ */ graphicsMode(globalThis.location);
export const summerPreview = graphics !== "standard";

export function changeGraphics(mode) {
  if (mode === graphics) return;
  const url = new URL(location.href);
  url.searchParams.set("summer", mode === "standard" ? "0" : "1");
  url.searchParams.set("quality", mode);
  try { localStorage.setItem(key,mode); } catch { /* The URL still retains the choice. */ }
  location.assign(url);
}
