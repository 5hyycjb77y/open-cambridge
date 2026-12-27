import * as T from "three";

// A small shared texture atlas. All artwork, glazing, and notices are generated.
// The three underwater landscapes are stand-ins for the changing Borderline art.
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
  function mural(i) {
    rect(0, 0, 512, 512, gradient("#f8ebe2", "#b5d9dc", "#5a9ca3"));
    for (let j = 0; j < 5; j++) {
      c.beginPath();
      c.moveTo(0, 512);
      for (let x = 0; x < 514; x += 2) c.lineTo(x, 350 + j * 32 + 40 * Math.sin((x * Math.PI) / 256 + j));
      c.lineTo(512, 512);
      c.fillStyle = ["#558699", "#355677", "#1e6166", "#294b60", "#0e343f"][j];
      c.fill();
    }
    for (let k = 0; k < 36; k++) {
      const x = rand() * 512,
        y = rand() * 390;
      c.strokeStyle = "#ffffff88";
      c.lineWidth = 1 + rand() * 2;
      c.beginPath();
      c.arc(x, y, rand() * 12 + 1, 0, Math.PI * 2);
      c.stroke();
    }
    if (i === 13) {
      for (let j = 0; j < 5; j++) {
        c.save();
        c.translate(85 + 84 * j, 250 + 85 * Math.sin(j * 2.2));
        c.rotate(Math.sin(j * 1.9) * 0.36);
        c.fillStyle = ["#efb045", "#f26f49", "#a5445b", "#5376b5", "#274d78"][j];
        c.beginPath();
        c.moveTo(-38, 0);
        c.lineTo(-72, -30);
        c.lineTo(-66, 22);
        c.fill();
        c.beginPath();
        c.ellipse(0, 0, 51, 26, 0, 0, Math.PI * 2);
        c.fill();
        for (const r of [9, 5]) {
          c.beginPath();
          c.fillStyle = r === 9 ? "#fffddb" : "#302d54";
          c.arc(26, -6, r, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }
      return;
    }
    if (i === 14) {
      for (const [x, y, r] of [
        [149, 159, 68],
        [338, 216, 104],
      ]) {
        for (let j = -3; j <= 3; j++) {
          c.strokeStyle = j % 2 ? "#9a5974" : "#dc7868";
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(x + j * 15, y);
          c.bezierCurveTo(x + j * 15 + 65, y + 101, x + j * 15 - 82, y + 94, x + j * 15 + 13, y + 190);
          c.stroke();
        }
        c.beginPath();
        c.arc(x, y, r, Math.PI, 2 * Math.PI);
        c.fillStyle = "#ab5177";
        c.fill();
        for (let j = -2; j <= 2; j++) {
          c.beginPath();
          c.ellipse(
            x + j * r * 0.35,
            y,
            j === 0 ? r * 0.15 : r * 0.18,
            r * (1 - j * j * 0.086),
            0,
            Math.PI,
            2 * Math.PI,
          );
          c.fillStyle = j % 2 ? "#dc7873" : "#fcc789";
          c.fill();
        }
      }
      return;
    }
    c.save();
    c.translate(256, 206);
    c.rotate(0.5 * i - 6.9);
    for (let j = 0; j < 13; j++) {
      c.rotate(0.48);
      c.fillStyle = ["#bb4b43", "#f1b845", "#4d466f", "#ede4c5"][(i + j) % 4];
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-70, 170, 0, 140, rand() * 60, 186);
      c.quadraticCurveTo(28, 96, 0, 0);
      c.fill();
    }
    for (let j = 0; j < 6; j++) {
      c.fillStyle = j % 2 ? "#1f4e62" : "#f6e9cc";
      c.beginPath();
      c.arc(0, 0, 54 - j * 9, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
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
    } else if (i === 11) {
      rect(0, 0, 512, 512, gradient("#495253", "#8f9d9b", "#719397", "#adc0b7", "#384549"));
      for (let x = 0; x < 512; x += 64) rect(x, 80, 60, 210, "#d2e6de");
      for (let j = 0; j < 16; j++) {
        const x = rand() * 512,
          y = rand() * 80 + 225;
        rect(x, y, 45, 124, "#74817b");
        rect(x, y, 5, 124, "#485358");
        const glow = c.createRadialGradient(x + 21, y + 29, 0, x + 21, y + 29, 29);
        glow.addColorStop(0, "#ffe58b");
        glow.addColorStop(0.51, "#df7d44");
        glow.addColorStop(1, "#843e2e00");
        rect(x, y + 3, 45, 53, glow);
      }
      rect(0, 364, 512, 148, "#506060");
      for (let j = 0; j < 24; j++) rect(rand() * 512, 0, rand() * 26, 512, "#e9f7f124");
    } else if (i < 15) mural(i);
    else rect(0, 0, 512, 512, "#ffffff");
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
