// Optional end-to-end regression checks using playwright-core and local Chrome.
// Run from the repository root against the page or a generated portable HTML.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { readFile } = require('node:fs/promises');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const url =
      process.env.URL || pathToFileURL(resolve(process.argv[2] || 'shadow/index.html')).href;
    const issues = [];
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
    });
    page.setDefaultTimeout(20000);
    page.on('pageerror', (e) => issues.push(String(e)));
    if (url.startsWith('file:'))
      await page.route(/^https?:/, (r) => {
        issues.push(r.request().url());
        r.abort();
      });
    const at = (selector) => page.locator(selector);
    const ready = () => at('#print:enabled').waitFor({ state: 'attached' });
    const waitForMoment = () =>
      page.waitForFunction(() => snapshot?.stamp === [job, season, minute].join('/'));
    const getFile = async (button) => {
      const d = page.waitForEvent('download');
      await at(button).click();
      return readFile(await (await d).path(), 'utf8');
    };
    await page.goto(url);
    await ready();
    await waitForMoment();
    assert.match(await at('#instant').innerText(), /66% newly shaded/);
    assert.match(await at('#report').innerText(), /−97 min net/);
    await at('#peak').click();
    await waitForMoment();
    assert.match(await at('#instant').innerText(), /69% newly shaded/);
    assert.equal(await at('#minute').inputValue(), '703');
    await at('#points').check();
    for (let i = 0; i < 4; i++) {
      await at('#seasons button').nth(i).click();
      for (let j = 0; j < 4; j++) {
        await at('#ticks button')
          .nth(j + 1)
          .click();
        await waitForMoment();
        const ok = await page.evaluate(
          ([date, time]) => {
            const values = days[date].snaps[time];
            if (JSON.stringify(values) !== JSON.stringify(snapshot.counts)) return false;
            if (!values) return $('instant').textContent.includes('daylight');
            const points = [...snapshot.samples];
            return (
              points.length === study.pts.length &&
              points.filter((x) => (x & 3) === 2).length === values[3] &&
              points.filter((x) => (x & 3) === 1).length === values[4]
            );
          },
          [i, j],
        );
        assert.ok(ok, 'Wrong sampled change for date ' + i + ' and time ' + j);
      }
    }
    await at('[data-view="hours"]').click();
    await at('#minute:disabled').waitFor();
    await at('#compareLink').click();
    await page.waitForFunction(() =>
      [...document.querySelectorAll('#panels canvas')].every((c) => c.width !== 300),
    );
    assert.equal(await at('#panels canvas').count(), 12);
    await at('[data-kind="designs"]').click();
    await at('#panels button').nth(11).click();
    await waitForMoment();
    assert.equal(await at('[data-view=alt]').getAttribute('aria-pressed'), 'true');
    assert.equal(await at('#minute').inputValue(), '703');
    await at('[data-page=summary]').click();
    await at('#readDate').selectOption('3');
    assert.match(await at('.impactDetail').textContent(), /43,336 lost.*445 = -97.38 min/);
    assert.match(await at('.lossBar').innerText(), /4h 56m/);
    await at('.impactLinks button').filter({ hasText: 'Peak' }).first().click();
    await waitForMoment();
    assert.equal(await at('#minute').inputValue(), '703');
    await page.waitForFunction(() => document.querySelector("[data-view=diff]").getAttribute("aria-pressed") === "true");
    assert.match(await at('#projectionText').textContent(), /140 ft.*projects about/);
    await at('[data-page=summary]').click();
    await at('#readDate').selectOption('1');
    assert.equal(await at('[data-moment]').count(), 0);
    await at('[data-page=studio]').click();
    await waitForMoment();
    assert.match(await at('#instant').innerText(), /Jun 21/);
    assert.match(await at('#report').innerText(), /Jun 21.*\s*0 min net/);
    await at('#plus').click();
    const v = await page.evaluate(() => view);
    await at('#buildingTools summary').click();
    await page.waitForFunction(() => $('buildingTools').open);
    assert.deepEqual(await page.evaluate(() => view), v);
    await at('#z').fill('30');
    await at('#z').blur();
    await ready();
    await waitForMoment();
    assert.match(await at('#mapInfo').innerText(), /30 ft plane/);
    assert.match(await at('#projectionText').textContent(), /110 ft height/);
    await at('#compareLink').click();
    assert.match(await at('#compareCaption').innerText(), /horizontal plane at 30 ft/);
    await at('[data-page=studio]').click();
    await at('#example').click();
    await ready();
    const before = await page.evaluate(() => scenario());
    await at('#export').click();
    const title = 'Broadway & Market <test>';
    await at('#titleEdit').fill(title);
    await at('#author').fill('Test reviewer');
    await at('#notes').fill('Try moving upper floors to the south.');
    const json = await getFile('#save');
    assert.equal(JSON.parse(json).author, 'Test reviewer');
    const csv = await getFile('#csv');
    assert.equal(csv.split('\r\n').length, 445 * 4 + 1);
    assert.ok((await getFile('#timeline')).includes('shaded_after'));
    assert.ok((await getFile('#exportLots')).includes('new_shade_sqft'));
    await at('#close').click();
    await at('#restore').click();
    await ready();
    assert.deepEqual(await page.evaluate(() => scenario()), before);
    await at('#search').fill('161 First St');
    await at('#search').press('Enter');
    await ready();
    assert.match(await at('#project').innerText(), /161 First/);
    await at('#upload').setInputFiles({
      name: 'study.json',
      mimeType: 'application/json',
      buffer: Buffer.from(json),
    });
    await page.waitForFunction((s) => $('project').textContent === s, title);
    await ready();
    assert.deepEqual(
      await page.evaluate(() => JSON.parse(JSON.stringify(scenario()))),
      JSON.parse(json),
    );
    for (const width of [1280, 1024, 821, 768, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 818 });
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      const overflows = await page.evaluate(() =>
        [
          document.documentElement,
          $('studio'),
          $('mapPane'),
          $('modes'),
          $('seasons'),
          $('legend'),
          document.querySelector('aside'),
        ]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.id || e.tagName),
      );
      assert.deepEqual(overflows, [], 'Overflow at ' + width + 'px in ' + overflows.join(', '));
    }
    await at('#export').click();
    await page.evaluate(() => {
      window.print = () => {};
    });
    await at('#print').click();
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await at('.sheet').count(), 12);
    assert.equal(await at('.matrix img').count(), 12);
    assert.match(await at('#sheets').innerText(), /Try moving upper floors/);
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll('.sheet')]
        .filter(
          (a) =>
            a.scrollHeight > a.clientHeight + 1 ||
            a.scrollWidth > a.clientWidth + 1 ||
            a.getBoundingClientRect().bottom -
              a.querySelector('footer').getBoundingClientRect().bottom <
              25,
        )
        .map((a) => a.querySelector('footer').innerText),
    );
    assert.deepEqual(overflow, []);
    assert.deepEqual(issues, []);
    console.log(
      'Passed: 16 snapshots, design panels, dates, zoom, downloads, search, restore, widths and 12 print sheets.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
