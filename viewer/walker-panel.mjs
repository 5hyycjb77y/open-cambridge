// The wardrobe beside the live character. Plain radio buttons and checkboxes
// keep it usable by keyboard and screen reader.
import { wardrobeChoices, randomLook } from "./walker.mjs";

const css = (c) => "#" + c.toString(16).padStart(6, "0");
const escape = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function walkerForm(look) {
  const field = ({ key, label, options, colors, toggles }) => {
    const items = toggles
      ? toggles.map(([v, name]) =>
          `<label><input type="checkbox" name="${v}"${look[v] ? " checked" : ""}><span>${escape(name)}</span></label>`)
      : options
        ? options.map(([v, name]) =>
            `<label><input type="radio" name="${key}" value="${v}"${look[key] === v ? " checked" : ""}><span>${escape(name)}</span></label>`)
        : colors.map(([name, c]) =>
            `<label class="swatch" title="${escape(name)}"><input type="radio" name="${key}" value="${c}"${look[key] === c ? " checked" : ""} aria-label="${escape(name)}"><span style="background:${css(c)}"></span></label>`);
    return `<fieldset><legend>${escape(label)}</legend><div>${items.join("")}</div></fieldset>`;
  };
  return wardrobeChoices.map(field).join("");
}

export function walkerPanel(panel, { look, change, close }) {
  const form = panel.querySelector("form");
  let current = look, before = look;
  const fill = () => (form.innerHTML = walkerForm(current));
  const set = (next) => {
    current = next;
    fill();
    change(current);
  };
  fill();
  form.onsubmit = (e) => e.preventDefault();
  form.onchange = ({ target }) => {
    const value = target.type === "checkbox" ? target.checked
      : wardrobeChoices.find(({ key }) => key === target.name)?.colors ? +target.value : target.value;
    current = { ...current, [target.name]: value };
    change(current);
  };
  panel.querySelector("[data-random]").onclick = () => set({ ...randomLook(), dog: current.dog });
  panel.querySelector("[data-reset]").onclick = () => set({ ...before });
  panel.querySelector("[data-done]").onclick = close;
  // Undo returns to the character as it was when the wardrobe opened.
  return { opened: () => (before = current) };
}
