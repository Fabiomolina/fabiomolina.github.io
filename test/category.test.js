'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Cat = require('../js/category.js');

function info(family, more) {
  return Object.assign({ family: family, panose: [], familyClass: 0, codepages: 1, unicode: [3, 0, 0, 0] }, more || {});
}
function panose(bytes) {
  const out = bytes.slice();
  while (out.length < 10) out.push(0);
  return out;
}

test('CATEGORIES and SUBS names', function () {
  assert.deepEqual(Object.keys(Cat.CATEGORIES), ['sans', 'serif', 'script', 'display', 'mono', 'other']);
  assert.equal(Cat.CATEGORIES.sans, 'Sans serif');
  assert.equal(Cat.CATEGORIES.serif, 'Serif');
  assert.equal(Cat.CATEGORIES.script, 'Script');
  assert.equal(Cat.CATEGORIES.display, 'Display');
  assert.equal(Cat.CATEGORIES.mono, 'Monospace');
  assert.equal(Cat.CATEGORIES.other, 'Other scripts');
  assert.deepEqual(Object.keys(Cat.SUBS.serif), ['oldstyle', 'transitional', 'modern', 'slab']);
  assert.deepEqual(Object.keys(Cat.SUBS.sans), ['grotesque', 'humanist', 'geometric', 'rounded']);
});

test('by PANOSE: sans, serif, mono, script, display', function () {
  assert.equal(Cat.classify(info('Algo', { panose: panose([2, 11, 6, 4, 2, 2, 2, 2, 2, 4]) })).id, 'sans');
  assert.equal(Cat.classify(info('Algo', { panose: panose([2, 2, 6, 3, 5, 4, 5, 2, 3, 4]) })).id, 'serif');
  assert.equal(Cat.classify(info('Algo', { panose: panose([2, 11, 6, 9, 2, 2, 4, 3, 2, 4]) })).id, 'mono');
  assert.equal(Cat.classify(info('Algo', { panose: panose([3, 1, 1, 1, 1, 1, 1, 1, 1, 1]) })).id, 'script');
  assert.equal(Cat.classify(info('Algo', { panose: panose([4, 2, 2, 2, 2, 2, 2, 2, 2, 2]) })).id, 'display');
  assert.equal(Cat.classify(info('Algo', { panose: panose([5, 0, 0, 0, 0, 0, 0, 0, 0, 0]) })).id, 'display');
});

test('by sFamilyClass when PANOSE does not say', function () {
  assert.equal(Cat.classify(info('Algo', { familyClass: 8 << 8 })).id, 'sans');
  assert.equal(Cat.classify(info('Algo', { familyClass: (1 << 8) | 4 })).id, 'serif');
  assert.equal(Cat.classify(info('Algo', { familyClass: 5 << 8 })).id, 'serif');
  assert.equal(Cat.classify(info('Algo', { familyClass: 10 << 8 })).id, 'script');
  assert.equal(Cat.classify(info('Algo', { familyClass: 12 << 8 })).id, 'display');
  assert.equal(Cat.classify(info('Algo', { familyClass: 9 << 8 })).id, 'display');
});

test('by name when the file does not say', function () {
  assert.equal(Cat.classify(info('Arial')).id, 'sans');
  assert.equal(Cat.classify(info('Georgia')).id, 'serif');
  assert.equal(Cat.classify(info('JetBrainsMono')).id, 'mono');
  assert.equal(Cat.classify(info('Gochi Hand')).id, 'script');
  assert.equal(Cat.classify(info('Wingdings')).id, 'display');
  assert.equal(Cat.classify(info('Unknown Face')).id, 'display');
  // "Monotype Corsiva" is not monospace; "Monotype" alone ends in "type", not "mono".
  assert.notEqual(Cat.classify(info('Monotype Corsiva')).id, 'mono');
  // Whole words only: "jpeg" does not mean Japanese.
  assert.notEqual(Cat.classify(info('JPEG Sans')).id, 'other');
});

test('other scripts: by name, suffix word, or code pages', function () {
  assert.equal(Cat.classify(info('Noto Sans JP')).id, 'other');
  assert.equal(Cat.classify(info('Yu Gothic')).id, 'other');
  assert.equal(Cat.classify(info('Franklin Gothic')).id, 'sans');
  assert.equal(Cat.classify(info('SimSun')).id, 'other');
  assert.equal(Cat.classify(info('Source Han Sans')).id, 'other');
  assert.equal(Cat.classify(info('MS Gothic')).id, 'other');
  assert.equal(Cat.classify(info('Algo', { codepages: 1 << 17, unicode: [0, 0, 0, 0] })).id, 'other');
  // No Latin code page, but the Unicode range says Latin: not "other".
  assert.notEqual(Cat.classify(info('Algo', { codepages: 1 << 17, unicode: [1, 0, 0, 0] })).id, 'other');
});

test('subcategory of serif by name', function () {
  const sub = function (family) { const c = Cat.classify(info(family, { panose: panose([2, 2, 6, 3, 5, 4, 2, 2, 2, 4]) })); assert.equal(c.id, 'serif'); return [c.sub, c.subName]; };
  assert.deepEqual(sub('Bodoni MT'), ['modern', 'Modern (Didone)']);
  assert.deepEqual(sub('Libre Baskerville'), ['transitional', 'Transitional']);
  assert.deepEqual(sub('EB Garamond'), ['oldstyle', 'Old style']);
  assert.deepEqual(sub('Roboto Slab'), ['slab', 'Slab serif']);
});

test('subcategory of sans by name', function () {
  const sub = function (family) { const c = Cat.classify(info(family, { panose: panose([2, 11, 5, 3, 2, 2, 4, 3, 2, 4]) })); assert.equal(c.id, 'sans'); return [c.sub, c.subName]; };
  assert.deepEqual(sub('Century Gothic'), ['geometric', 'Geometric']);
  assert.deepEqual(sub('Segoe UI'), ['humanist', 'Humanist']);
  assert.deepEqual(sub('Helvetica Neue'), ['grotesque', 'Grotesque']);
  assert.deepEqual(sub('Arial Rounded MT Bold'), ['rounded', 'Rounded']);
});

test('subcategory by sFamilyClass and PANOSE; none outside serif and sans', function () {
  const withClass = function (fc, family) { return Cat.classify(info(family || 'Algo', { familyClass: fc, panose: panose([2, 11, 5, 3, 2, 2, 4, 3, 2, 4]) })); };
  assert.equal(withClass((8 << 8) | 2).sub, 'humanist');
  assert.equal(withClass((8 << 8) | 3).sub, 'geometric');
  assert.equal(withClass((8 << 8) | 1).sub, 'grotesque');
  assert.equal(withClass((8 << 8) | 4).sub, 'geometric');
  const serifClass = function (fc, p) { return Cat.classify(info('Algo', { familyClass: fc, panose: p || panose([2, 2, 6, 3, 5, 4, 2, 2, 2, 4]) })); };
  assert.equal(serifClass(3 << 8).sub, 'modern');
  assert.equal(serifClass(1 << 8).sub, 'oldstyle');
  assert.equal(serifClass(2 << 8).sub, 'transitional');
  assert.equal(serifClass(4 << 8).sub, 'slab');
  // The subclass of a serif class does not count on a sans font (Century Gothic says "transitional").
  assert.equal(serifClass((2 << 8) | 4, panose([2, 11, 5, 3, 2, 2, 4, 3, 2, 4])).sub, '');
  // PANOSE serif style: square serifs = slab; high contrast = modern.
  assert.equal(Cat.classify(info('Algo', { panose: panose([2, 6, 6, 3, 2, 2, 2, 2, 2, 4]) })).sub, 'slab');
  assert.equal(Cat.classify(info('Algo', { panose: panose([2, 2, 5, 3, 9, 2, 2, 2, 2, 4]) })).sub, 'modern');
  // PANOSE of sans text: 14 = humanist, 15 = rounded.
  assert.equal(Cat.classify(info('Algo', { panose: panose([2, 14, 5, 2, 2, 2, 4, 3, 2, 4]) })).sub, 'humanist');
  assert.equal(Cat.classify(info('Algo', { panose: panose([2, 15, 5, 2, 2, 2, 4, 3, 2, 4]) })).sub, 'rounded');
  // Other categories have no subcategory.
  const d = Cat.classify(info('Bodoni MT', { panose: panose([4, 2, 2, 2, 2, 2, 2, 2, 2, 2]) }));
  assert.equal(d.id, 'display');
  assert.equal(d.sub, '');
  assert.equal(d.subName, '');
  assert.equal(Cat.classify(info('JetBrainsMono')).subName, '');
});

test('missing or odd facts do not break the rules', function () {
  const empty = Cat.classify(null);
  assert.equal(empty.id, 'display');
  assert.equal(empty.subName, '');
  assert.equal(Cat.classify({}).id, 'display');
  assert.equal(Cat.classify({ family: 'Arial', panose: 'no', codepages: null, unicode: null, familyClass: '' }).id, 'sans');
  assert.equal(Cat.classify({ family: 'Algo', panose: [2, 11, 6, 4, 2, 2, 2, 2, 2, 4] }).name, 'Sans serif');
});
