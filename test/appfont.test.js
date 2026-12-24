'use strict';
/* Build 20: app font, weights and text styles (js/appfont.js) from mtpFontManager. */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../js/appfont.js');

test('weights: the nine weights of UIFont.Weight, in order, with the titles of mtpFontManager', function () {
  assert.deepEqual(A.WEIGHTS.map(function (w) { return w.id; }),
    ['ultraLight', 'thin', 'light', 'regular', 'medium', 'semibold', 'bold', 'heavy', 'black']);
  assert.deepEqual(A.WEIGHTS.map(function (w) { return w.name; }),
    ['Ultra Light', 'Thin', 'Light', 'Regular', 'Medium', 'Semibold', 'Bold', 'Heavy', 'Black']);
  assert.equal(A.weightName('semibold'), 'Semibold');
  assert.equal(A.weightName('black'), 'Black');
  assert.equal(A.weightName('not-a-weight'), '');
  assert.equal(A.weightName(null), '');
  assert.equal(A.weightById('bold').name, 'Bold');
  assert.equal(A.weightById('nope'), null);
});

test('styles: the eleven text styles, their Large sizes and default weights', function () {
  assert.deepEqual(A.STYLES.map(function (s) { return s.id; }),
    ['largeTitle', 'title1', 'title2', 'title3', 'headline', 'body', 'callout', 'subheadline', 'footnote', 'caption1', 'caption2']);
  assert.deepEqual(A.STYLES.map(function (s) { return s.size; }), [34, 28, 22, 20, 17, 17, 16, 15, 13, 12, 11]);
  // Headline takes Semibold; all other styles take Regular (mtpFontManager applyFontToDynamicTypes).
  A.STYLES.forEach(function (s) {
    assert.equal(s.weight, s.id === 'headline' ? 'semibold' : 'regular');
    assert.ok(s.name.length > 0 && s.sample.length > 0);
  });
  assert.equal(A.defaultRole('headline'), 'semibold');
  assert.equal(A.defaultRole('body'), 'regular');
  assert.equal(A.defaultRole('nope'), 'regular');
  assert.equal(A.styleById('caption2').name, 'Caption 2');
});

test('content sizes: the twelve categories, Large is 1 and the factors go up', function () {
  assert.deepEqual(A.CATEGORIES.map(function (c) { return c.id; }),
    ['xs', 's', 'm', 'l', 'xl', 'xxl', 'xxxl', 'ax-m', 'ax-l', 'ax-xl', 'ax-xxl', 'ax-xxxl']);
  assert.equal(A.CATEGORIES.length, 12);
  assert.equal(A.categoryById('l').scale, 1);
  assert.equal(A.categoryById('xs').name, 'Extra Small');
  assert.equal(A.categoryById('ax-xxxl').name, 'Accessibility Extra Extra Extra Large');
  for (let i = 1; i < A.CATEGORIES.length; i++) assert.ok(A.CATEGORIES[i].scale > A.CATEGORIES[i - 1].scale);
  assert.equal(A.cleanCategory('xxl'), 'xxl');
  assert.equal(A.cleanCategory('huge'), 'l');
  assert.equal(A.cleanCategory(null), 'l');
});

test('cleanWeight: a weight id when it is one of the nine, else the fallback', function () {
  assert.equal(A.cleanWeight('heavy'), 'heavy');
  assert.equal(A.cleanWeight('nope', 'semibold'), 'semibold');
  assert.equal(A.cleanWeight('', 'semibold'), 'semibold');
  assert.equal(A.cleanWeight(null, 'nope'), 'regular');
  assert.equal(A.cleanWeight(5), 'regular');
});

test('cleanWeights: a map of all nine weights to a font id or empty', function () {
  const w = A.cleanWeights({ bold: '  source ', regular: '', thin: 5, black: 'backup:1' });
  assert.deepEqual(Object.keys(w), ['ultraLight', 'thin', 'light', 'regular', 'medium', 'semibold', 'bold', 'heavy', 'black']);
  assert.equal(w.bold, 'source');
  assert.equal(w.black, 'backup:1');
  assert.equal(w.regular, '');
  assert.equal(w.thin, '');
  assert.equal(w.ultraLight, '');
  assert.deepEqual(A.cleanWeights(null), A.cleanWeights());
});

test('cleanRoles: a weight for every style, with the default weight for a bad value', function () {
  const r = A.cleanRoles({ headline: 'bold', body: 'nope', largeTitle: '', caption2: 'heavy' });
  assert.equal(r.headline, 'bold');
  assert.equal(r.body, 'regular');
  assert.equal(r.largeTitle, 'regular');
  assert.equal(r.caption2, 'heavy');
  assert.equal(A.cleanRoles().headline, 'semibold');
  assert.equal(A.roleOf('headline', null), 'semibold');
  assert.equal(A.roleOf('headline', { headline: 'thin' }), 'thin');
  assert.equal(A.roleOf('body', { body: 'nope' }), 'regular');
});

test('defaults and clean: a saved mapping or the starting one', function () {
  const d = A.defaults();
  assert.deepEqual(d, { app: 'project', category: 'l', weights: A.cleanWeights(), roles: A.cleanRoles() });
  assert.equal(A.KEY, 'fontcraft.appfont.v1');
  assert.deepEqual(A.clean(null), d);
  assert.deepEqual(A.clean('not json'), d);
  const saved = A.clean(JSON.stringify({ app: ' source ', category: 'xxl', weights: { bold: 'source' }, roles: { body: 'bold' } }));
  assert.equal(saved.app, 'source');
  assert.equal(saved.category, 'xxl');
  assert.equal(saved.weights.bold, 'source');
  assert.equal(saved.weights.regular, '');
  assert.equal(saved.roles.body, 'bold');
  assert.equal(saved.roles.headline, 'semibold');
  assert.deepEqual(A.clean({ app: '  ' }).app, 'project');
  assert.deepEqual(A.clean({ app: 7 }).app, 'project');
});

test('resolve: the font of the style weight, else the app font', function () {
  const m = { app: 'project', weights: A.cleanWeights({ regular: 'source' }), roles: A.cleanRoles() };
  // Body takes Regular, which has the source font; Headline takes Semibold, which has none.
  assert.equal(A.resolve('body', m), 'source');
  assert.equal(A.resolve('headline', m), 'project');
  const m2 = { app: 'project', weights: A.cleanWeights({ semibold: 'backup:1' }), roles: A.cleanRoles({ body: 'heavy' }) };
  assert.equal(A.resolve('headline', m2), 'backup:1');
  assert.equal(A.resolve('body', m2), 'project');
  assert.equal(A.resolve('body', { app: '', weights: {}, roles: {} }), '');
  assert.equal(A.resolve('body', null), '');
});

test('used: the font ids the styles draw with, each once, in style order', function () {
  assert.deepEqual(A.used({ app: 'project', weights: {}, roles: {} }), ['project']);
  const m = { app: 'project', weights: A.cleanWeights({ regular: 'source', semibold: 'project' }), roles: A.cleanRoles() };
  assert.deepEqual(A.used(m), ['source', 'project']);
  const m2 = { app: 'backup:1', weights: A.cleanWeights({ semibold: 'source' }), roles: A.cleanRoles() };
  assert.deepEqual(A.used(m2), ['backup:1', 'source']);
  // A weight no style uses does not count.
  const m3 = { app: 'project', weights: A.cleanWeights({ black: 'source' }), roles: A.cleanRoles() };
  assert.deepEqual(A.used(m3), ['project']);
  assert.deepEqual(A.used({ app: '', weights: {}, roles: {} }), []);
  assert.deepEqual(A.used(null), []);
});

test('scaledSize: the style size times the content size factor, whole px', function () {
  assert.equal(A.scaledSize('body', 'l'), 17);
  assert.equal(A.scaledSize('body', 'xs'), 14);      // 17 * 0.82 = 13.94
  assert.equal(A.scaledSize('body', 'xxl'), 19);     // 17 * 1.12 = 19.04
  assert.equal(A.scaledSize('body', 'ax-xxxl'), 34); // 17 * 2
  assert.equal(A.scaledSize('largeTitle', 'l'), 34);
  assert.equal(A.scaledSize('largeTitle', 'ax-xxxl'), 68);
  assert.equal(A.scaledSize('caption2', 'xs'), 9);   // 11 * 0.82 = 9.02
  assert.equal(A.scaledSize('headline', 'xl'), 18);  // 17 * 1.06 = 18.02
  // An unknown category counts as Large; an unknown style has no size.
  assert.equal(A.scaledSize('title1', 'huge'), 28);
  assert.equal(A.scaledSize('title1', null), 28);
  assert.equal(A.scaledSize('nope', 'l'), 0);
});
