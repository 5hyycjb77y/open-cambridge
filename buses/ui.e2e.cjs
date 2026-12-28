// Optional browser checks. Run with playwright-core and a local server.
const assert = require("node:assert/strict");
const {chromium, webkit} = require("playwright-core");
const url = process.argv[2] || "http://127.0.0.1:8000/buses/";

async function check(browser, width) {
  const page = await browser.newPage({
    viewport: {width, height: 844}, hasTouch: width < 600, isMobile: width < 600, reducedMotion: "reduce"
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(url);
  await page.waitForSelector("#shows button");
  await page.evaluate(() => document.fonts.ready);
  const box = selector => page.locator(selector).boundingBox();
  const inside = async selector => {
    const rect = await box(selector);
    assert.ok(rect.x >= 0 && rect.x + rect.width <= width + 1, selector + " exceeds " + width);
  };
  await inside("#route");
  await inside("header nav");
  for (const metric of ["ontime", "bunching", "speed"]) {
    await page.click(`#shows button[value="${metric}"]`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Page overflow at " + width);
    const key = await box("#legend");
    assert.ok(key.y + key.height <= (await box("#hours")).y + 1, "Legend overlaps timeline");
  }
  await page.focus("#query");
  await page.keyboard.press("Tab");
  // WebKit can skip buttons during Tab navigation depending on system settings.
  if (browser.browserType() === webkit) await page.focus("#plus");
  assert.ok(await page.locator("#plus").evaluate(el => {
    const style = getComputedStyle(el);
    return el.matches(":focus-visible") && parseFloat(style.outlineOffset) <= -parseFloat(style.outlineWidth);
  }), "Zoom focus is clipped");

  async function checkReport() {
    assert.equal(await page.evaluate(() => document.activeElement.id), "panel");
    const report = await box("aside#panel");
    assert.ok(report.y >= -1 && report.y < 844, "Focused report is offscreen");
  }
  await page.fill("#query", "Harvard");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await checkReport();
  const route = page.locator("#routes tbody button").first();
  const scroll = page.locator("#scorecard .scroll");
  await scroll.evaluate(el => { el.scrollLeft = el.scrollWidth; });
  await inside("#routes tbody tr:first-child .badge");
  await page.getByRole("button", {name: "Trips seen"}).click();
  assert.equal(await page.locator("#routes [aria-sort]").innerText(), "Trips seen");
  await route.press("Enter");
  await checkReport();
  await route.click();
  assert.equal(await page.evaluate(() => document.activeElement.id), "map");
  assert.ok((await box("#map")).y < 844);
  await page.goto(url + "#stop=999999999&show=ontime");
  await page.getByText("This study has no report", {exact: false}).waitFor();
  await page.getByRole("button", {name: "All of Cambridge"}).click();
  await page.getByRole("heading", {name: "Least punctual stops"}).waitFor();
  assert.deepEqual(errors, []);
  await page.close();
  console.log("Passed at", width);
}

(async () => {
  const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
  const browser = await engine.launch({executablePath: process.env.BROWSER_PATH});
  try {
    for (const width of [320, 390, 521, 861, 1440]) await check(browser, width);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
