import * as T from "three";

// A small shared texture atlas. All artwork, glazing, and notices are generated.
export function surfaceAtlas() {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 2048;
  const c = sheet.getContext("2d");
  let seed = 173;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function gradient(...colors) {
    const g = c.createLinearGradient(0, 0, 0, 512);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function title(text, x, y, size, color) {
    c.font = "bold " + size + "px Helvetica, Arial";
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  const inks = ["#3c5e6b", "#b44532", "#ceb149", "#458cb5", "#ad3551", "#16776d", "#212e43", "#5f4476"];
  const events = [
    "OPEN",
    "MAKING",
    "STUDIO",
    "FILM",
    "DESIGN",
    "MATH",
    "JAZZ",
    "UROP",
    "DATA",
    "TALKS",
    "EXPO",
    "DANCE",
  ];
  function board(i) {
    rect(0, 0, 512, 512, i % 2 ? "#90785b" : "#305852");
    for (let k = 0; k < 13; k++) {
      c.save();
      c.translate(50 + (k % 6) * 82, 126 + Math.floor(k / 6) * 237);
      c.rotate((rand() - 0.5) * 0.12);
      c.scale(0.79 + rand() * 0.21, 0.8 + rand() * 0.23);
      const ink = inks[Math.floor(rand() * inks.length)],
        dark = rand() > 0.64;
      const fg = dark ? "#fcf8e8" : ink;
      rect(-43, -106, 98, 233, "#1a141270");
      rect(-46, -110, 98, 233, dark ? ink : "#f7f2e3");
      c.scale(1, 2);
      title(events[(i + Math.floor(rand() * 12)) % 12], -40, -32, 17, fg);
      c.fillStyle = fg;
      if (k % 3) {
        c.beginPath();
        c.arc(1, -6, 22, 0, Math.PI * 2);
        c.fill();
        rect(-35, -12, 70, 6, dark ? ink : "#f7f2e3");
        rect(-25, -12, 14, 33, "#e2b144aa");
      } else for (let j = 0; j < 6; j++) rect(-40 + 14 * j, -22 + rand() * 20, 10, 35 - rand() * 15, fg);
      for (let j = 0; j < 6; j++) rect(-37, 26 + j * 5, rand() * 41 + 32, 1.5, fg);
      c.restore();
    }
    rect(0, 0, 512, 512, gradient("#0a101542", "#fffffe08", "#ffc79510", "#0a101549"));
    c.fillStyle = "#f4ffff19";
    c.beginPath();
    c.moveTo(285, 0);
    c.lineTo(467, 0);
    c.lineTo(300, 512);
    c.lineTo(135, 512);
    c.fill();
  }
  for (let i = 0; i < 16; i++) {
    c.save();
    c.translate((i % 4) * 512, Math.floor(i / 4) * 512);
    c.beginPath();
    c.rect(0, 0, 512, 512);
    c.clip();
    if (i < 4) {
      const base = [
        ["#ada08f", "#fff5dd", "#f0e4cd", "#d6c9b4", "#877f72"],
        ["#73726b", "#e2e3d8", "#ecebdd", "#c6c7bb", "#73746c"],
        ["#7b7972", "#dddbcd", "#c1bfb4", "#9d998e", "#737166"],
        ["#8e9798", "#fafffb", "#f3f7f4", "#dbe4e0", "#8c9595"],
      ][i];
      rect(0, 0, 512, 512, gradient(...base));
      if (i === 2) {
        for (let j = 0; j < 12; j++) {
          rect(0, j * 44, 512, 1, "#554f4844");
          for (let x = (j % 2) * 46; x < 512; x += 92) rect(x, j * 44, 1, 44, "#554f4844");
        }
      }
      const g = c.createRadialGradient(256, 155, 30, 256, 155, 275);
      g.addColorStop(0, "#fff9e728");
      g.addColorStop(1, "#16090014");
      rect(0, 0, 512, 512, g);
    } else if (i < 8) board(i);
    else if (i === 8 || i === 9) {
      rect(0, 0, 512, 512, gradient("#65829c", "#d8edf5", "#fffde6", "#acc1bf"));
      for (let j = 0; j < 140; j++) {
        const x = rand() * 512,
          y = rand() * 220 + 280;
        rect(x, y, rand() * 64, rand() * 140, rand() > 0.5 ? "#41665548" : "#70954565");
      }
      if (i === 8) for (let y = 0; y < 512; y += 10) rect(0, y, 512, 7, "#fff9dcbe");
      for (let j = 0; j < 14; j++) rect(rand() * 512, 0, rand() * 15 + 3, 512, "#ffffff20");
    } else if (i === 10) {
      rect(0, 0, 512, 512, gradient("#4b3024", "#71422c", "#583622", "#33211c"));
      for (let j = 0; j < 500; j++) rect(rand() * 512, rand() * 512, rand() * 9, rand() * 400, "#260e0712");
    } else rect(0, 0, 512, 512, "#ffffff");
    c.restore();
  }
  const pixels = c.getImageData(0, 0, 2048, 2048);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const n = (rand() - 0.5) * 11;
    if ((i / 4) % 2048 < 1536 || i / 4 < 2048 * 1536) for (let j = i; j < i + 3; j++) pixels.data[j] += n;
  }
  c.putImageData(pixels, 0, 0);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide });
}

export function signAtlas(numbers) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const ctx = c.getContext("2d");
  const uv = new Map();
  numbers.forEach((id, i) => {
    const x = (i % 4) * 256,
      y = Math.floor(i / 4) * 88;
    ctx.fillStyle = "#283435";
    ctx.fillRect(x, y, 256, 88);
    ctx.fillStyle = "#b13b3f";
    ctx.fillRect(x + 9, y + 9, 9, 70);
    ctx.fillStyle = "#fcfaf2";
    ctx.font = "bold 22px Helvetica, Arial";
    ctx.fillText("BLDG", x + 30, y + 51);
    ctx.font = "bold 60px Helvetica, Arial";
    ctx.fillText(id, x + 109, y + 65, 137);
    uv.set(id, [(x + 1) / 1024, 1 - (y + 87) / 1024, (x + 255) / 1024, 1 - (y + 1) / 1024]);
  });
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return { uv, material: new T.MeshBasicMaterial({ map, side: T.DoubleSide }) };
}
