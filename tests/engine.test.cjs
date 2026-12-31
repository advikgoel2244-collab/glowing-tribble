'use strict';
// Run with node tests/engine.test.cjs. No network or external modules.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
require('../engine.js');
const {extract, styled, hex, percentages, Animator} = Glow;

// Numeric fixture palettes and reference digests from AlbumGlow V2's Python suite.
const artwork = {
  'After Hours': [[[0.5361102271884575,0.47704482256706754,0.2994279371321309],0.26147887874028436],[[0.6958410474538772,0.5390551624787987,0.27546230017083023],0.54],[[0.6599875686452827,0.7220072517337277,0.6527312730609374],0.19852112125971566]],
  'Monochrome': [[[0.5049513046193616,0.5067651840899364,0.5068011024952943],0.2472890719898171],[[0.34094395776358094,0.3427252039569989,0.34209501029095596],0.54],[[0.8179631166030611,0.8208924283559578,0.8208924283559578],0.21271092801018293]],
  'Babydoll': [[[0.4895219750168885,0.4304548649164804,0.34235397788607724],0.22260848979859954],[[0.6820904966687277,0.6235854690016729,0.5830672072429068],0.54],[[0.9553258909068445,0.7756394680189553,0.3598175145237674],0.23739151020140048]],
  'Starboy': [[[0.9377231930429075,0.22437296378320581,0.281081350896637],0.40391780295755714],[[0.20788148206499896,0.226547347721848,0.7002768996490971],0.47608219704244287],[[0.9528383378233165,0.6933425355075522,0.293386664506437],0.12]]
};
const expected = {
  3: 'cd94bccd54120b476515c558abd959a4472deb3721d27282b41c9d479a637578',
  15: 'e4fccde84c7af9b0fe3714a3f2ecac6431353f41e9379f3a570c913877fcd4a0',
  60: '53f8d05e9507baec2094e64b886b6c69a58815ea5835f4cbe9d850dcd97b7f1a'
};

const valid = c => c.length === 3 && c.every(x => x >= 0 && x <= 1);
const close = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, a + ' and ' + b);
const total = a => a.reduce((x, y) => x + y, 0);
const fromHex = h => h.match(/../g).map(c => parseInt(c, 16) / 255);
const demo = [
  [fromHex('f20b3c'), .30], [fromHex('59112a'), .40],
  [fromHex('2458de'), .18], [fromHex('f0bd07'), .12]
];

function checkPalette(p) {
  assert.ok(p.length >= 2 && p.length <= 4);
  for (const [c, w] of p) { assert.ok(valid(c)); assert.ok(w > 0); }
  close(total(p.map(([, w]) => w)), 1);
  assert.equal(total(percentages(p)), 100);
}

// Byte-for-byte comparison of 780 frames with the Windows preview.
for (const rate of [60, 15, 3]) {
  const animator = new Animator();
  const hash = createHash('sha256');
  for (const name of ['Starboy', 'Babydoll', 'After Hours', 'Monochrome', 'Starboy']) {
    const palette = styled(artwork[name], 'classic');
    for (let i = 0; i < 2 * rate; i++) {
      const frame = animator.tick(palette, 1 / rate);
      assert.equal(frame.length, 50);
      assert.ok(frame.every(valid));
      hash.update(frame.map(hex).join(''));
    }
  }
  assert.equal(hash.digest('hex'), expected[rate]);
}

// Balanced keeps the source swatches and adjusts the dark red share.
const balanced = styled(demo);
assert.deepEqual(percentages(balanced), [27, 18, 43, 12]);
const adjusted = new Map(balanced.map(([c, w]) => [hex(c), w]));
for (const [c, w] of [['#f20b3c', .432], ['#59112a', .18], ['#2458de', .268], ['#f0bd07', .12]]) {
  close(adjusted.get(c), w);
}
assert.deepEqual(percentages(demo), [30,40,18,12]);
assert.deepEqual(styled(artwork.Monochrome), artwork.Monochrome);
assert.equal(hex([0, .5, 1]), '#0080ff');

// Color quotas remain stable over time when the selected cover does not change.
for (const p of [...Object.values(artwork), demo]) {
  const palette = styled(p);
  checkPalette(palette);
  const animator = new Animator();
  const means = [0,1,2].map(k => total(palette.map(([c, w]) => c[k] * w)));
  for (let i = 0; i < 300; i++) {
    const frame = animator.tick(styled(p), 1 / 3);
    assert.ok(frame.every(valid));
    means.forEach((target, k) => close(total(frame.map(c => c[k])) / 50, target, .00001));
  }
  const still = animator.last;
  assert.equal(animator.tick(palette, 0), still);
  close(animator.age, 100);
  animator.tick(palette, 100);
  close(animator.clock, 100.65);
}

const input = new Uint8ClampedArray(160 * 160 * 4);
const pixels = (f) => {
  for (let i = 0; i < input.length; i += 4) input.set(f(i / 4), i);
  return extract(input, 160, 160);
};
const red = pixels(() => [255, 0, 0, 255]);
assert.deepEqual(percentages(red), [62,38]);
assert.deepEqual(pixels(i => i % 2 ? [255,0,0,255] : [0,255,200,0]), red);
checkPalette(pixels(() => [0, 0, 0, 0]));
checkPalette(pixels(() => [0, 0, 0, 255]));
const trio = pixels(i => i % 10 < 5 ? [230,0,30,255] : i % 10 < 8 ? [20,50,245,255] : [255,205,0,255]);
checkPalette(trio);
assert.equal(trio.length, 3);
close(trio[2][1], .12);
const mixed = pixels(i => [i % 256, i % 197, i % 113, 255]);
checkPalette(mixed);
assert.deepEqual(extract(input, 160, 160), mixed);
assert.throws(() => extract(input, 16, 16), RangeError);
console.log('Passed 780 Python reference frames, 1,500 balanced frames and artwork checks.');
