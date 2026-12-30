export const SPELL = "kaiju";
const PAUSE = 1500; // ms between letters before the word starts over

// Listens to single keys. Returns true on the last letter of the word.
export function spelling(word = SPELL) {
  let typed = "", last = -Infinity;
  return (key, now) => {
    if (key.length !== 1) return false;
    if (now - last > PAUSE) typed = "";
    last = now;
    typed = (typed + key.toLowerCase()).slice(-word.length);
    if (typed !== word) return false;
    typed = "";
    return true;
  };
}
