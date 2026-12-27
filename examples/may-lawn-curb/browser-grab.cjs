const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { depthAxis } = require('./scenario.json').extension;

for (const [width, height] of [[375, 667], [667, 375]]) {
  test(`off-center touch preserves depth at ${width}×${height}`, async t => {
    const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width, height }, isMobile: true, hasTouch: true
    });
    await page.goto(pathToFileURL(__dirname + '/index.html').href);
    const handle = page.locator('#after .drag');
    await handle.evaluate(el => el.scrollIntoView({ block: 'center' }));
    const depth = page.locator('#depth');
    const session = await page.context().newCDPSession(page);

    // Project the displacement through the actual SVG transform. Grab three
    // CSS pixels off center, then reverse the offset on a second gesture.
    for (const [offset, from, to] of [[3, 2.5, 0.5], [-3, 0.5, 2.2]]) {
      const [start, end] = await handle.evaluate((el, { offset, delta, axis }) => {
        const matrix = el.getScreenCTM();
        return [0, delta].map(d => {
          const point = new DOMPoint(el.cx.baseVal.value + axis[0] * d,
                                     el.cy.baseVal.value - axis[1] * d).matrixTransform(matrix);
          return { x: point.x + offset, y: point.y };
        });
      }, { offset, delta: to - from, axis: depthAxis });
      const touch = (type, touchPoints) =>
        session.send('Input.dispatchTouchEvent', { type, touchPoints });
      assert.equal(await depth.inputValue(), String(from));
      await touch('touchStart', [start]);
      assert.equal(await depth.inputValue(), String(from), 'press alone changed depth');
      await touch('touchMove', [end]);
      await touch('touchEnd', []);
      assert.equal(await depth.inputValue(), String(to), 'drag lost the grab offset');
    }
    assert.equal(await page.locator('#status').innerText(), 'Not proven');
  });
}
