'use strict';
/* Build 19: pairing rules (js/pairing.js) from Typestash. */
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/pairing.js');

const LANES = [
  { id: 'project', cat: '' },
  { id: 'source', cat: 'serif' },
  { id: 'backup:1', cat: '' },
  { id: 'backup:2', cat: 'sans' }
];

test('pairing: the defaults and limits', function () {
  assert.equal(P.MIN, 2);
  assert.equal(P.TITLE_SIZE, 40);
  assert.equal(P.BODY_SIZE, 18);
  assert.ok(P.MIN_TITLE_SIZE < P.TITLE_SIZE && P.TITLE_SIZE < P.MAX_TITLE_SIZE);
  assert.ok(P.MIN_BODY_SIZE < P.BODY_SIZE && P.BODY_SIZE < P.MAX_BODY_SIZE);
  assert.ok(P.TITLE.length > 0 && P.TEXT.length > 0);
  assert.ok(P.TEXT.indexOf('\n') > 0, 'the body text has a second paragraph');
  assert.deepEqual(Object.keys(P.CONTRAST).sort(), ['display', 'mono', 'other', 'sans', 'script', 'serif']);
});

test('cleanCat: a known category in lower case, else empty', function () {
  assert.equal(P.cleanCat('serif'), 'serif');
  assert.equal(P.cleanCat('  Sans '), 'sans');
  assert.equal(P.cleanCat('MONO'), 'mono');
  assert.equal(P.cleanCat('unknown'), '');
  assert.equal(P.cleanCat(''), '');
  assert.equal(P.cleanCat(null), '');
  assert.equal(P.cleanCat(5), '');
  assert.equal(P.cleanCat('toString'), '');
});

test('others: every lane but the heading lane, in lane order', function () {
  assert.deepEqual(P.others(LANES, 'project').map(function (l) { return l.id; }), ['source', 'backup:1', 'backup:2']);
  assert.deepEqual(P.others(LANES, 'source').map(function (l) { return l.id; }), ['project', 'backup:1', 'backup:2']);
  assert.deepEqual(P.others([LANES[0]], 'project'), []);
  assert.deepEqual(P.others(null, 'project'), []);
  assert.deepEqual(P.others([null, LANES[0], { cat: 'serif' }], 'project').length, 0);
});

test('pick: the heading and body lanes; null for a missing or same lane', function () {
  const got = P.pick(LANES, 'source', 'project');
  assert.equal(got.heading.id, 'source');
  assert.equal(got.body.id, 'project');
  assert.equal(P.pick(LANES, 'project', 'project'), null);
  assert.equal(P.pick(LANES, 'project', 'nope'), null);
  assert.equal(P.pick(LANES, 'nope', 'project'), null);
  assert.equal(P.pick(LANES, '', 'project'), null);
  assert.equal(P.pick(null, 'a', 'b'), null);
});

test('suggest: a contrasting category when one is known', function () {
  // A serif heading takes a sans body; backup:2 is the only sans lane.
  assert.equal(P.suggest(LANES, 'source', function () { return 0; }), 'backup:2');
  // A sans heading takes a serif or a sans body: both lanes are in the pool.
  // A sans heading takes a serif or a sans body; project and backup:1 have no
  // known category, so the serif source font is the only lane in the pool.
  assert.equal(P.suggest(LANES, 'backup:2', function () { return 0; }), 'source');
  assert.equal(P.suggest(LANES, 'backup:2', function () { return 0.99; }), 'source');
  // A display heading takes a sans or a serif body.
  const display = [{ id: 'h', cat: 'display' }, { id: 'a', cat: 'mono' }, { id: 'b', cat: 'sans' }];
  assert.equal(P.suggest(display, 'h', function () { return 0; }), 'b');
});

test('suggest: every other lane when no category is known, and no lane at all', function () {
  // A heading lane without a known category takes a sans body when it can.
  assert.equal(P.suggest(LANES, 'project', function () { return 0; }), 'backup:2');
  assert.equal(P.suggest(LANES, 'project', function () { return 0.99; }), 'backup:2');
  // Without a contrast in the pool, the whole list of other lanes is used.
  const serifs = [{ id: 'a', cat: 'serif' }, { id: 'b', cat: 'serif' }, { id: 'c', cat: 'mono' }];
  assert.equal(P.suggest(serifs, 'a', function () { return 0; }), 'b');
  // A random source outside 0 to 1 still gives a lane.
  assert.equal(P.suggest(LANES, 'project', function () { return 1; }), 'backup:2');
  assert.equal(P.suggest(LANES, 'project', function () { return NaN; }), 'backup:2');
  // Without a known category and without a sans lane, every other lane counts.
  const none = [{ id: 'a' }, { id: 'b', cat: 'serif' }, { id: 'c', cat: 'mono' }];
  assert.equal(P.suggest(none, 'a', function () { return 0.99; }), 'c');
  assert.equal(P.suggest([LANES[0]], 'project'), '');
  assert.equal(P.suggest([], 'project'), '');
  assert.equal(P.suggest(null, 'project'), '');
});

test('swap: the two roles change places', function () {
  assert.deepEqual(P.swap('project', 'source'), { heading: 'source', body: 'project' });
  assert.deepEqual(P.swap('a', ''), { heading: '', body: 'a' });
});

test('ensure: a usable heading and body id from the saved ones', function () {
  assert.deepEqual(P.ensure(LANES, 'project', 'backup:1'), { heading: 'project', body: 'backup:1' });
  // A bad heading falls back to the first lane.
  assert.deepEqual(P.ensure(LANES, 'nope', 'source'), { heading: 'project', body: 'source' });
  // A body that is the heading, missing or unknown is suggested instead.
  const one = function () { return 0; };
  assert.deepEqual(P.ensure(LANES, 'project', 'project', one), { heading: 'project', body: 'backup:2' });
  assert.deepEqual(P.ensure(LANES, 'project', '', one), { heading: 'project', body: 'backup:2' });
  assert.deepEqual(P.ensure(LANES, 'project', 'nope', one), { heading: 'project', body: 'backup:2' });
  // A bad heading also takes the first lane, and its suggestion as the body.
  assert.deepEqual(P.ensure(LANES, 'nope', 'nope', one), { heading: 'project', body: 'backup:2' });
  // Only one font: there is no body.
  assert.deepEqual(P.ensure([LANES[0]], 'project', 'source', one), { heading: 'project', body: '' });
  assert.deepEqual(P.ensure([], 'project', 'source'), { heading: '', body: '' });
  assert.deepEqual(P.ensure(null, 'project', 'source'), { heading: '', body: '' });
});

test('sizes: heading 20 to 96 px, body 12 to 32 px', function () {
  assert.equal(P.clampTitleSize(40), 40);
  assert.equal(P.clampTitleSize(4), P.MIN_TITLE_SIZE);
  assert.equal(P.clampTitleSize(400), P.MAX_TITLE_SIZE);
  assert.equal(P.clampTitleSize('52.6'), 53);
  assert.equal(P.clampTitleSize('abc'), P.TITLE_SIZE);
  assert.equal(P.clampTitleSize(null), P.TITLE_SIZE);
  assert.equal(P.clampTitleSize(''), P.TITLE_SIZE);
  assert.equal(P.clampTitleSize(true), P.TITLE_SIZE);
  assert.equal(P.clampBodySize(18), 18);
  assert.equal(P.clampBodySize(2), P.MIN_BODY_SIZE);
  assert.equal(P.clampBodySize(90), P.MAX_BODY_SIZE);
  assert.equal(P.clampBodySize('abc'), P.BODY_SIZE);
  assert.equal(P.clampBodySize(undefined), P.BODY_SIZE);
});
