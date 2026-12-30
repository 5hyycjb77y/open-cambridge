// Optional browser regression against the production bundle. Start a local
// server, make playwright-core available and run this file with the site URL.
// Append --phone to repeat the same route with taps on a 390 × 844 viewport.
// The probe uses only Walk's public controls, never injected rendering code.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = new URL(process.argv.slice(2).find(arg => !arg.startsWith("--")) || "http://127.0.0.1:8000/");
const phone = process.argv.includes("--phone");
const viewport = phone ? { width: 390, height: 844 } : { width: 1280, height: 800 };
const device = phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : {};
const samples = [
  ["Norfolk", "4338,-1581"], ["Union", "4422,-3245"], ["Windsor", "4221,-4947"],
  ["Winslow", "-4603,2534"], ["Rindge", "-3901,5288"], ["Magazine", "1951,-4814"],
  ["Hancock", "1117,-3212"],
];

async function open(browser, link, reducedMotion, delayTrees = false, delayedHouse) {
  const page = await browser.newPage({ viewport, reducedMotion, ...device });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  if (delayTrees) await page.route("**/walk/tree-worker.js*", async route => {
    await new Promise(resolve => setTimeout(resolve, 420));
    await route.continue();
  });
  let delayed = false;
  if (delayedHouse) await page.route("**/walk/house-models/" + delayedHouse + ".bin*", async route => {
    delayed = true;
    await new Promise(resolve => setTimeout(resolve, 3000));
    await route.continue();
  });
  await page.goto(new URL("walk.html?light=day" + link, base).href);
  await page.locator("#cover").waitFor({ state: "hidden" });
  if (delayedHouse) assert.ok(delayed, "Expected a request for " + delayedHouse);
  return { page, errors };
}

async function delayedCourt(browser, link, tile, id) {
  const { page, errors } = await open(browser, link, "reduce", false, tile);
  try {
    // The link opens the right card even when the camera faces the wrong house.
    // Close it and select the building again through the middle of the view.
    const card = page.locator("#detail");
    await card.waitFor({ state: "visible" });
    await page.locator("#close").click();
    await card.waitFor({ state: "hidden" });
    await page.waitForFunction(() => !document.querySelector("#scene").hasAttribute("aria-busy"));
    const x = viewport.width / 2, y = viewport.height / 2;
    if (phone) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await card.waitFor({ state: "visible", timeout: 5000 });
    const ids = await page.locator("#parcel dt").filter({ hasText: "Building ID" })
      .evaluateAll(labels => labels.map(label => label.nextElementSibling.textContent));
    assert.ok(ids.includes(id), link + " selected " + ids.join(", "));
    assert.deepEqual(errors, []);
    console.log(link, "selected", id, tile ? "with delayed house tile" : "from the direct link");
  } finally { await page.close(); }
}

async function buildingCard(browser) {
  const lot = "F_750059_2962228", link = "#" + lot + "~row-18019";
  const { page, errors } = await open(browser, "&cars=0&buses=0" + link, "reduce");
  try {
    const card = page.locator("#detail"), tools = card.locator(".lotTools a");
    await card.locator("#permits").getByText("Permit details").first().waitFor();
    // The rear house fills the screen behind the parcel link on a phone.
    // Select it exactly where the link will appear under the fingertip.
    const box = await tools.boundingBox();
    assert.ok(box);
    const x = box.x + box.width * 0.6, y = box.y + box.height / 2;
    const destination = new URL("lots/#" + lot, base).href;
    await page.locator("#close")[phone ? "tap" : "click"]();
    await card.waitFor({ state: "hidden" });
    await page.waitForFunction(() => !document.querySelector("#scene").hasAttribute("aria-busy"));
    if (phone) await page.touchscreen.tap(x, y);
    else await page.mouse.click(viewport.width / 2, viewport.height / 2);
    // Allow a browser-generated click after the pointer release.
    await page.waitForTimeout(450);
    assert.equal(new URL(page.url()).hash, link, "Selecting the house must stay in Walk");
    assert.ok(await tools.isVisible());
    assert.deepEqual(errors, []);
    // A fresh gesture on the card itself should follow the link.
    if (phone) await page.touchscreen.tap(x, y);
    else await tools.click();
    await page.waitForURL(destination, { waitUntil: "commit", timeout: 5000 });
    console.log(link, "opened its card and followed the lot link on a second gesture");
  } finally { await page.close(); }
}

async function fixedView(browser, street, point, delayTrees) {
  // Each first-person tap moves 28 ft immediately. In third person the
  // character jogs to the target and queues at most four such steps.
  const { page, errors } = await open(browser, "&view=first#point=" + point, "reduce", delayTrees);
  try {
    const click = id => {
      const button = page.locator("#nav #" + id);
      return phone ? button.tap() : button.click();
    };
    const settle = async () => {
      await page.waitForFunction(() => !document.querySelector("#scene").hasAttribute("aria-busy"));
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    };
    const capture = async () => {
      await settle();
      // The temporary map-point label can expire between the two taps.
      // Hide just that overlay for the screenshot, exposing the entire
      // street underneath without adding time for a tree refill.
      const png = await page.screenshot({
        clip: { x: 0, y: 120, width: viewport.width, height: 490 },
        style: "#notice { visibility: hidden !important }",
      });
      const scale = device.deviceScaleFactor ?? 1;
      assert.equal(png.readUInt32BE(16), viewport.width * scale, "capture width");
      assert.equal(png.readUInt32BE(20), 490 * scale, "capture height");
      return png.toString("base64");
    };
    await click("center");
    for (let n = 0; n < 5; n++) await click("next");
    const first = await capture();
    await page.evaluate(() => {
      const canvas = document.querySelector("#scene");
      window.sawBlock = false;
      new MutationObserver(records => { if (records.length) window.sawBlock = true; })
        .observe(canvas, { attributeFilter: ["aria-busy"] });
    });
    await click("next");
    await settle();
    const rebuilt = await page.evaluate(() => window.sawBlock);
    assert.ok(rebuilt, street + " step must cross a loading boundary");
    await click("prev");
    const second = await capture();
    const changed = await page.evaluate(async images => {
      const [a, b] = await Promise.all(images.map(async data => {
        const blob = new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: "image/png" });
        const frame = await createImageBitmap(blob);
        const ctx = new OffscreenCanvas(frame.width, frame.height).getContext("2d", { willReadFrequently: true });
        ctx.drawImage(frame, 0, 0);
        frame.close();
        return ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;
      }));
      if (a.length !== b.length || !a.length) throw Error("Mismatched capture dimensions");
      let count = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (Math.abs(a[i] - b[i]) > 32 || Math.abs(a[i+1] - b[i+1]) > 32 ||
            Math.abs(a[i+2] - b[i+2]) > 32) count++;
      }
      return 100 * count / (a.length / 4);
    }, [first, second]);
    assert.deepEqual(errors, []);
    console.log(street, changed.toFixed(2) + "% changed");
    // The seven regressions originally changed 11–34% of the scene in Chrome.
    assert.ok(changed < (delayTrees ? 1 : 8), street + " changed too much at the same camera");
  } finally { await page.close(); }
}

async function timeCentral(browser) {
  const { page, errors } = await open(browser, "&pace=4#street=central", "no-preference");
  try {
    // Exercise actual movement in the default third-person view as well.
    assert.equal(await page.locator("#walkerView").textContent(), "First person");
    const { gaps, crossed, walking } = await page.evaluate(() => new Promise(done => {
      const button = document.querySelector("#nav #walk");
      const times = [];
      let crossed = false;
      const observer = new MutationObserver(() => { crossed = true; });
      observer.observe(document.querySelector("#scene"), { attributeFilter: ["aria-busy"] });
      function sample() {
        const t = performance.now();
        times.push(t);
        if (t - times[0] < 18000) return requestAnimationFrame(sample);
        const walking = button.classList.contains("on");
        if (walking) button.click();
        observer.disconnect();
        done({ crossed, walking, gaps: times.slice(1).map((v, i) => v - times[i]) });
      }
      button.click();
      requestAnimationFrame(sample);
    }));
    assert.deepEqual(errors, []);
    assert.ok(walking, "the walker must still be moving at the end of the timing sample");
    assert.ok(crossed, "the third-person Central walk must cross a loading boundary");
    // Frame timing depends on the device and current load.
    gaps.sort((a, b) => a - b);
    const percentile = p => gaps[Math.ceil(p * gaps.length) - 1].toFixed(1);
    console.log("Central 4×", gaps.length, "intervals, p95", percentile(.95), "ms, p99", percentile(.99),
      "ms,", gaps.filter(n => n > 50 && n <= 100).length, "over 50 through 100 ms,",
      gaps.filter(n => n > 100).length, "over 100 ms, max", gaps.at(-1).toFixed(1), "ms");
  } finally { await page.close(); }
}

(async () => {
  console.log(phone ? "Phone • 390 × 844, 3×, touch" : "Desktop • 1280 × 800");
  const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu"] });
  try {
    if (process.argv.includes("--cards")) {
      await buildingCard(browser);
      return;
    }
    if (process.argv.includes("--courts")) {
      // The street approach can face a neighboring house before the rear model loads.
      await delayedCourt(browser, "#F_762767_2956238~row-3918", "0_-3", "707-2");
      await delayedCourt(browser, "#F_766990_2961328~row-936", "2_-1", "367-21");
      // The street house at 22 masks the rear house at 20 Decatur.
      await delayedCourt(browser, "#F_762732_2956802~row-216", "0_-3", "691-12");
      await delayedCourt(browser, "#F_761544_2958048~row-4675", "0_-3", "629-13");
      await delayedCourt(browser, "#F_755335_2969237~row-18049", "-3_2", "49-17");
      // The two houses behind the street row share a tile and an L-shaped drive.
      await delayedCourt(browser, "#F_757412_2967765~row-18067", "-2_1", "77-7");
      await delayedCourt(browser, "#F_757412_2967765~row-18068", "-2_1", "77-86");
      await delayedCourt(browser, "#F_757564_2967688~row-18071", "-2_1", "84-1");
      // The original links opened the right cards behind a wall at
      // 7 Inman Place and facing the house next door at 6 Tremont.
      await delayedCourt(browser, "#F_763181_2960180~row-5654", null, "473-8");
      await delayedCourt(browser, "#F_764414_2959818~row-5303", "1_-2", "441-42");
      // The parcel labels on Columbia and Mason refer to different entrances.
      await delayedCourt(browser, "#F_765292_2960312~row-5904", null, "434-22");
      await delayedCourt(browser, "#F_757760_2962252~row-1169", null, "307-1");
      // At the back of 102 Inman, the doors of 102-R face the court.
      await delayedCourt(browser, "#F_763913_2960806~row-778", null, "374-49");
      // At 14 Antrim the canopy can hide the entrance even if the card opens.
      await delayedCourt(browser, "#F_763374_2960287~row-5903", null, "368-7");
      return;
    }
    for (const sample of samples) await fixedView(browser, ...sample);
    // Repeated taps can outrun the independent tree worker. Capture
    // immediately when the scene reports ready, with no extra settling.
    await fixedView(browser, "Union with delayed trees", "4422,-3245", true);
    await timeCentral(browser);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
