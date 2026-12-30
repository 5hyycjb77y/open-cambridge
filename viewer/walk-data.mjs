// JSON for the lazy packs. walk-build.mjs replaces a large JSON import inside a
// pack with slot(), and Walk fetches the checked-in file just before the pack's
// code runs. The browser parses it as data, not as program text, and Walk holds
// one copy.
const held = new Map(), waiting = new Map();

// `later` marks a file that another pack brings. The module gets an empty object
// now, and supply() fills that same object.
export function slot(file, later = false) {
  if (!held.has(file)) {
    if (!later) throw Error(file + " was read before it loaded");
    held.set(file, {});
    waiting.set(file, held.get(file));
  }
  return held.get(file);
}

const loading = new Map();
export function supply(file, url) {
  if (held.has(file) && !waiting.has(file)) return Promise.resolve();
  if (!loading.has(file)) loading.set(file, fetch(url).then(async (res) => {
    if (!res.ok) throw Error("Missing " + file);
    const value = await res.json();
    if (waiting.has(file)) Object.assign(waiting.get(file), value);
    else held.set(file, value);
    waiting.delete(file);
  }).finally(() => loading.delete(file)));
  return loading.get(file);
}
