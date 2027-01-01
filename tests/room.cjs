'use strict';
// Compare the pixels people actually see, including light on the walls and floor.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { readFile } = require('node:fs/promises');
const local = pathToFileURL(resolve(__dirname, '../index.html')).href;
const demo = process.env.ALBUMGLOW_URL || local;

async function changedPixels(page, before, after) {
  return page.evaluate(async ([a,b]) => {
    const pixels = async png => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + png;
      await img.decode();
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.canvas.width = img.width;
      ctx.canvas.height = img.height;
      ctx.drawImage(img,0,0);
      return ctx.getImageData(0,0,img.width,img.height).data;
    };
    const x = await pixels(a), y = await pixels(b);
    if (x.length !== y.length) throw Error('Room size changed');
    let changed = 0;
    for (let i=0; i<x.length; i+=4) {
      if (Math.max(...[0,1,2].map(k=>Math.abs(x[i+k]-y[i+k]))) > 12) changed++;
    }
    return changed;
  }, [before,after].map(buffer=>buffer.toString('base64')));
}

async function check(page) {
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('request', req => {
    if (/^https?:/.test(req.url()) && new URL(req.url()).origin !== new URL(demo).origin)
      errors.push('Unexpected request: '+req.url());
  });
  if (demo === local) await page.context().setOffline(true);
  await page.goto(demo+'#room=loop&cover=afterlight');
  const scene = page.locator('#scene canvas');
  await scene.waitFor();
  assert.equal(await page.textContent('#roomPlay'), 'Play');
  const snap = () => scene.screenshot();
  const start = new Date('2026-12-01T00:00:00Z');
  await page.clock.install({time:start});
  await page.clock.pauseAt(new Date(+start+1000));
  for (const layout of ['loop','bed','high','desk','low']) {
    await page.selectOption('#mount',layout);
    const frozen = await snap();
    await page.clock.runFor(400);
    assert.equal(await changedPixels(page,frozen,await snap()),0,layout+' drifted while paused');
    await page.click('#roomPlay');
    // Advance a few frames with varied frame intervals, like a slow device.
    for (let i=0; i<12; i++) await page.clock.fastForward(160);
    const changed = await changedPixels(page,frozen,await snap());
    console.log(layout, changed, 'pixels changed');
    assert.ok(changed>80,layout+' looks frozen');
    await page.click('#roomPlay');
  }
  await page.clock.resume();
  const still = await snap();
  await page.click('#night');
  assert.ok(await changedPixels(page,still,await snap())>1000);
  const rect = await scene.boundingBox();
  await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);
  await page.mouse.down();
  await page.mouse.move(rect.x+rect.width*.35,rect.y+rect.height/2);
  await page.mouse.up();
  const angle = await page.inputValue('#angle');
  assert.notEqual(angle,'32');
  const beforeExport = await snap();
  const [file] = await Promise.all([page.waitForEvent('download'),page.click('#saveRoom')]);
  assert.equal(file.suggestedFilename(),'albumglow-low.png');
  const png = await readFile(await file.path());
  assert.equal(png.readUInt32BE(16),1600);
  assert.equal(png.readUInt32BE(20),1200);
  assert.equal(await changedPixels(page,beforeExport,await snap()),0);
  await page.fill('#blend','61');
  await page.fill('#speed','145');
  await page.fill('#brightness','67');
  await page.click('[data-look="classic"]');
  await page.click('#forward');
  // Exercise the manual fallback without overwriting the system clipboard.
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await page.click('#copyRoom');
  const link = new URL(await page.inputValue('#roomURL'));
  assert.equal(link.origin+link.pathname,'https://advikgoel2244-collab.github.io/glowing-tribble/');
  await page.click('#closeLink');
  await page.goto(demo);
  await page.reload();
  await page.goto(demo+link.hash);
  await scene.waitFor();
  for (const [id,expected] of Object.entries({angle,blend:'61',speed:'145',brightness:'67',mount:'low'}))
    assert.equal(await page.inputValue('#'+id),expected);
  assert.equal(await page.textContent('#title'),'Tidal');
  assert.equal(await page.getAttribute('#night','aria-pressed'),'false');
  assert.equal(await page.getAttribute('[data-look="classic"]','aria-pressed'),'true');
  await page.setInputFiles('#file',resolve(__dirname,'../screenshot.png'));
  await page.waitForSelector('#samples button:nth-child(5)');
  assert.equal(await page.isVisible('#copyRoom'),false);
  for (const width of [320,390,720,768,990,1040,1366]) {
    await page.setViewportSize({width,height:830});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width);
    if (width===390) {
      await page.click('#roomNext');
      assert.equal(await page.textContent('#roomTitle'),'Afterlight');
      assert.equal(await page.isVisible('#copyRoom'),true);
      await page.click('#roomPrev');
      assert.equal(await page.textContent('#roomTitle'),'Your artwork');
      assert.equal(await page.isVisible('#copyRoom'),false);
    }
  }
  await page.click('#default');
  assert.equal(await page.getAttribute('#night','aria-pressed'),'true');
  assert.equal(await page.inputValue('#angle'),'32');
  await page.click('#roomToggle');
  assert.equal(await page.isVisible('#saveRoom'),false);
  await page.goto(demo+'#room=bogus&cover=tidal');
  assert.equal(await page.isVisible('#scene'),false);
  await page.goto(demo+'#room=desk&cover=afterlight&speed=-1&brightness=999&blend=x');
  await scene.waitFor();
  assert.equal(await page.inputValue('#speed'),'100');
  assert.equal(await page.inputValue('#brightness'),'100');
  assert.equal(await page.inputValue('#blend'),'24');
  // Simulate a browser without a graphics context. The 2D strip must remain usable.
  await page.addInitScript(()=>{
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      return type.includes('webgl') ? null : get.call(this,type,...args);
    };
  });
  await page.reload();
  await page.getByText(/needs WebGL/).waitFor();
  assert.equal(await page.isVisible('#saveRoom'),false);
  await page.click('#forward');
  assert.equal(await page.textContent('#title'),'Tidal');
  assert.equal(await page.locator('#strip i').count(),50);
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
  try {
    await check(await browser.newPage({reducedMotion:'reduce',viewport:{width:1280,height:850}}));
    console.log('Passed room movement, pause, drag, night, export, links, privacy and sizing.');
  } finally { await browser.close(); }
})().catch(err=>{ console.error(err); process.exitCode=1; });
