'use strict';
// Optional browser checks. The app and engine tests run without Playwright.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { readFile } = require('node:fs/promises');

const demo = pathToFileURL(resolve(__dirname, '../index.html')).href;

async function check(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {
    if (/^https?:/.test(r.url())) errors.push('External request: ' + r.url());
  });
  await page.context().setOffline(true);
  await page.goto(demo);
  const colours = () => page.locator('#strip i').evaluateAll(
    zones => zones.map(z => z.style.backgroundColor)
  );
  assert.equal((await colours()).length, 50);
  assert.equal(await page.textContent('#state'), 'Paused');
  for (const name of ['Speed', 'Blend', 'Brightness']) {
    assert.equal(await page.getByRole('slider', { name, exact: true }).count(), 1);
  }

  // A slow image must not replace the cover the user picked in the meantime.
  await page.evaluate(() => {
    const decode = window.createImageBitmap.bind(window);
    window.createImageBitmap = async file => {
      const image = await decode(file);
      await new Promise(resolve => { window.finishDecode = resolve; });
      return image;
    };
  });
  await page.setInputFiles('#file', resolve(__dirname, '../screenshot.png'));
  await page.waitForFunction(() => !!window.finishDecode);
  await page.click('#forward');
  await page.evaluate(() => window.finishDecode());
  assert.equal(await page.textContent('#title'), 'Tidal');
  assert.equal(await page.locator('#samples button').count(), 4);

  // Freeze a partial transition. Moving Speed or restoring Brightness
  // must not jump to the final cover or regenerate the paused frame.
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.click('#pause');
  // The two modes can produce equivalent palettes for Tidal.
  await page.click('[data-look="classic"]');
  await page.clock.runFor(650);
  const beforePause = await colours();
  await page.click('#pause');
  assert.deepEqual(await colours(), beforePause);
  await page.click('#pause');
  await page.click('#forward');
  await page.clock.runFor(350);
  await page.click('#pause');
  const frozen = await colours();
  await page.fill('#speed', '150');
  assert.deepEqual(await colours(), frozen);
  await page.fill('#brightness', '35');
  assert.notDeepEqual(await colours(), frozen);
  await page.fill('#brightness', '100');
  assert.deepEqual(await colours(), frozen);
  await page.clock.resume();

  const download = page.waitForEvent('download');
  await page.click('#export');
  const file = await download;
  assert.equal(file.suggestedFilename(), 'albumglow-strip.png');
  const png = await readFile(await file.path());
  const exported = await page.evaluate(async bytes => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + bytes;
    await image.decode();
    const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d');
    ctx.drawImage(image, 0, 0);
    const row = Array.from({ length: 50 }, (_, i) => {
      const pixel = ctx.getImageData(i * 36 + 18, 180, 1, 1).data;
      return 'rgb(' + pixel.slice(0, 3).join(', ') + ')';
    });
    return [image.width, image.height, row];
  }, png.toString('base64'));
  assert.deepEqual(exported, [1800, 360, frozen]);

  await page.click('#roomToggle');
  await page.waitForSelector('#scene canvas');
  for (const layout of ['loop', 'desk', 'low', 'high', 'bed']) {
    await page.selectOption('#mount', layout);
    const note = await page.textContent('#layoutNote');
    assert.ok(note.startsWith(layout === 'loop' ? '18 m' : '5 m'));
    assert.deepEqual(await colours(), frozen);
  }
  await page.reload();
  assert.equal(await page.inputValue('#mount'), 'bed');
  await page.click('#default');
  await page.reload();
  assert.equal(await page.inputValue('#mount'), 'high');
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await check(page);
    console.log('Passed offline controls, cover selection, paused export, five layouts and reset.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
