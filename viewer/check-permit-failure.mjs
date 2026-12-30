// Check permit arrival, building selection and failed drawings in a real browser.
// Run `node viewer/check-permit-failure.mjs` after street_build.py. It needs Chrome and no packages.
// Set CHROME to the browser's path if it isn't in a usual place.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createReadStream, existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "..");
const browser = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => p && existsSync(p));
if (!browser) throw Error("Chrome wasn't found. Set CHROME to its path.");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp" };
const releaseList = Promise.withResolvers();
const server = createServer(async (req, res) => {
  const path = resolve(root, "." + decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!path.startsWith(root + sep) || !existsSync(path) || !statSync(path).isFile()) return res.writeHead(404).end();
  if (path === join(root, "walk/permits.json.gz")) await releaseList.promise;
  res.writeHead(200, { "Content-Type": types[extname(path)] || "application/octet-stream" });
  createReadStream(path).pipe(res);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const site = "http://127.0.0.1:" + server.address().port + "/walk.html";
const profile = mkdtempSync(join(tmpdir(), "open-cambridge-"));
const chrome = spawn(browser, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profile, "--no-first-run",
  "--disable-background-networking", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "about:blank"], { stdio: "ignore" });
const closed = new Promise((done) => chrome.on("exit", done));
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

async function open(url, blocked) {
  const port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl), waiting = new Map();
  await new Promise((done) => (socket.onopen = done));
  let id = 0;
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) waiting.get(m.id)(m.result ?? m.error);
  };
  const send = (method, params = {}) => new Promise((done) => {
    waiting.set(++id, done);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  };
  await send("Network.enable");
  await send("Page.enable");
  await send("Network.setBlockedURLs", { urls: blocked });
  await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 700, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  return {
    run,
    unblock: () => send("Network.setBlockedURLs", { urls: [] }),
    close: () => socket.close(),
    // What the card says: the pressed view, and whether it offers a retry.
    async card(want) {
      let seen;
      for (let i = 0; i < 180; i++) {
        seen = await run(`(() => { const on = document.querySelector('.permitSwitch [aria-pressed="true"]');
          return JSON.stringify({ shown: on?.textContent || "", miss: !!document.querySelector(".permitMiss button") }); })()`);
        if (seen === JSON.stringify(want)) return;
        await pause(500);
      }
      assert.deepEqual(JSON.parse(seen), want);
    },
  };
}

const model = "*data/permit-models/1406551.json*", lot = "#F_769180_2959123~roof";
try {
  for (let i = 0; i < 80 && !existsSync(join(profile, "DevToolsActivePort")); i++) await pause(250);
  const thingvalla = "#F_750059_2962228", rear = thingvalla + "~row-18019";
  const page = await open(site + "?view=first" + thingvalla + "~row-18018", []);
  async function until(expression) {
    for (let i = 0; i < 180; i++) {
      if (await page.run(expression)) return;
      await pause(250);
    }
    assert.fail("Timed out waiting for " + expression);
  }
  async function findRearHouse() {
    await page.run(`{
      const q = document.getElementById("search");
      q.focus();
      q.value = "10 Thingvalla Ave";
      q.dispatchEvent(new Event("input"));
    }`);
    await until('document.querySelector("#results [data-hit]")?.textContent.includes("10 Thingvalla")');
    await page.run('document.querySelector("#results [data-hit]").click()');
    await until('!document.getElementById("scene").hasAttribute("aria-busy")');
  }
  async function expectBuilding(id) {
    let seen;
    for (let i = 0; i < 180; i++) {
      seen = await page.run(`(() => {
        if (!document.querySelector("#cover")?.hidden || document.querySelector("#detail")?.hidden ||
            !document.querySelector("#permits")?.textContent.trim()) return null;
        return Array.from(document.querySelectorAll("#parcel dt"))
          .find(dt => dt.textContent === "Building ID")?.nextElementSibling.textContent;
      })()`);
      if (seen === id) return;
      await pause(250);
    }
    assert.equal(seen, id, "The card should show the requested building and its parcel permits");
  }
  // Search while the first card's permits are still in flight. Stepping
  // away keeps the search link but must not bring the card back.
  await until('document.querySelector("#cover")?.hidden && document.querySelector("#lotAddresses")?.textContent.includes("10 Thingvalla")');
  await findRearHouse();
  assert.equal(await page.run("location.hash"), rear);
  await page.run('document.getElementById("next").click()');
  releaseList.resolve();
  // The original card can still receive the list while it is hidden.
  await until('!!document.getElementById("permits")?.textContent.trim()');
  assert.equal(await page.run('document.getElementById("detail").hidden'), true);
  assert.equal(await page.run("location.hash"), rear);
  await findRearHouse();
  await expectBuilding("311-16");
  assert.equal(await page.run("location.hash"), rear);
  console.log("A late permit respects movement and a cached permit keeps the searched house at 10 Thingvalla.");

  // 35 Webster has two buildings and a permit on the parcel. Once the
  // permit list is cached, following a row link must still switch buildings.
  const webster = "#F_766330_2959261";
  await page.run(`location.hash = "${webster}"`);
  await expectBuilding("541-27");
  const link = webster + "~row-18021";
  await page.run(`location.hash = "${link}"`);
  await expectBuilding("541-26");
  assert.equal(await page.run("location.hash"), link);
  page.close();
  console.log("A cached parcel permit preserves the linked building at 35 Webster.");
  for (const [name, query] of [["New construction", "?construction=1"], ["one permit", "?permit=1406551"]]) {
    const page = await open(site + query + lot, [model]);
    await page.card({ shown: "Today", miss: true });
    await page.run(`document.querySelector(".permitMiss button").click()`);
    await pause(1500);
    await page.card({ shown: "Today", miss: true });
    await page.unblock();
    await page.run(`document.querySelector(".permitMiss button").click()`);
    await page.card({ shown: "Planned", miss: false });
    await page.run(`document.querySelector('.permitSwitch [data-permit=""]').click()`);
    await page.card({ shown: "Today", miss: false });
    page.close();
    console.log(`${name}: a blocked drawing keeps Today, and a retry brings the building in.`);
  }
} finally {
  releaseList.resolve();
  chrome.kill();
  await closed;
  server.close();
  server.closeAllConnections();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
