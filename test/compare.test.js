'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/compare.js');

const LANES = [
  { id: 'project', label: 'Project' },
  { id: 'source', label: 'Source' },
  { id: 'backup:1', label: 'Backup 1' },
  { id: 'backup:2', label: 'Backup 2' },
  { id: 'backup:3', label: 'Backup 3' }
];

function ids(lanes) { return lanes.map(function (l) { return l.id; }); }

test('limits and default size', function () {
  assert.equal(C.MIN, 2);
  assert.equal(C.MAX, 4);
  assert.equal(C.MIN_SIZE, 12);
  assert.equal(C.MAX_SIZE, 96);
  assert.equal(C.DEFAULT_SIZE, 40);
});

test('clampSize: whole numbers from 12 to 96, default for other values', function () {
  assert.equal(C.clampSize(40), 40);
  assert.equal(C.clampSize('48'), 48);
  assert.equal(C.clampSize(5), 12);
  assert.equal(C.clampSize(200), 96);
  assert.equal(C.clampSize(40.6), 41);
  assert.equal(C.clampSize(-3), 12);
  assert.equal(C.clampSize('abc'), 40);
  assert.equal(C.clampSize(null), 40);
  assert.equal(C.clampSize(undefined), 40);
});

test('pick: the picked lanes in lane order, unknown ids dropped, at most MAX', function () {
  assert.deepEqual(ids(C.pick(LANES, ['backup:1', 'project'])), ['project', 'backup:1']);
  assert.deepEqual(ids(C.pick(LANES, new Set(['source', 'project', 'nope']))), ['project', 'source']);
  assert.deepEqual(ids(C.pick(LANES, ['project', 'source', 'backup:1', 'backup:2', 'backup:3'])), ['project', 'source', 'backup:1', 'backup:2']);
  assert.deepEqual(C.pick(LANES, []), []);
  assert.deepEqual(C.pick(null, ['project']), []);
  assert.deepEqual(ids(C.pick(LANES, 'project')), []);
});

test('enough: two to four lanes', function () {
  assert.equal(C.enough([]), false);
  assert.equal(C.enough(['project']), false);
  assert.equal(C.enough(['project', 'source']), true);
  assert.equal(C.enough(['a', 'b', 'c', 'd']), true);
  assert.equal(C.enough(['a', 'b', 'c', 'd', 'e']), false);
  assert.equal(C.enough(new Set(['a', 'b'])), true);
  assert.equal(C.enough(new Set(['a'])), false);
  assert.equal(C.enough(null), false);
});

test('defaultPick: project first, then the source font, else backups, up to two', function () {
  assert.deepEqual(C.defaultPick(LANES), ['project', 'source']);
  assert.deepEqual(C.defaultPick([LANES[0], LANES[2], LANES[3]]), ['project', 'backup:1']);
  assert.deepEqual(C.defaultPick([LANES[0]]), ['project']);
  assert.deepEqual(C.defaultPick([]), []);
  assert.deepEqual(C.defaultPick(null), []);
  assert.deepEqual(C.defaultPick([null, LANES[0], null, LANES[1]]), ['project', 'source']);
});

test('coverageNote: none, some and all of the sample', function () {
  assert.equal(C.coverageNote(0, 0), '');
  assert.equal(C.coverageNote(3, 0), '');
  assert.equal(C.coverageNote(12, 12), 'All 12 characters of the sample are in this font.');
  assert.equal(C.coverageNote(0, 5), 'None of the 5 characters of the sample are in this font.');
  assert.equal(C.coverageNote(3, 35), 'This font has 3 of 35 characters of the sample (32 missing).');
  assert.equal(C.coverageNote('3', '35'), 'This font has 3 of 35 characters of the sample (32 missing).');
  assert.equal(C.coverageNote(40, 35), 'All 35 characters of the sample are in this font.');
  assert.equal(C.coverageNote(-1, 5), 'None of the 5 characters of the sample are in this font.');
  assert.equal(C.coverageNote(2, 'abc'), '');
});

test('coverageNote: one character of the sample reads in the singular', function () {
  assert.equal(C.coverageNote(1, 1), 'All 1 character of the sample is in this font.');
  assert.equal(C.coverageNote(0, 1), 'None of the 1 character of the sample is in this font.');
});

/* Build 19: the compare views and the metric bars (Typestash). */

test('views: side by side, rows and overlay; anything else is side by side', function () {
  assert.deepEqual(C.VIEWS, ['cols', 'rows', 'overlay']);
  assert.equal(C.cleanView('cols'), 'cols');
  assert.equal(C.cleanView('rows'), 'rows');
  assert.equal(C.cleanView('overlay'), 'overlay');
  assert.equal(C.cleanView('overlay '), 'cols');
  assert.equal(C.cleanView('grid'), 'cols');
  assert.equal(C.cleanView(''), 'cols');
  assert.equal(C.cleanView(null), 'cols');
  assert.equal(C.cleanView(1), 'cols');
});

test('word: the first word of the sample for the overlay, up to 16 characters', function () {
  assert.equal(C.word('Handgloves & quirky jive'), 'Handgloves');
  assert.equal(C.word('  Handgloves  '), 'Handgloves');
  assert.equal(C.word('The quick brown fox'), 'The');
  assert.equal(C.word('abcdefghijklmnopqrstuvwxyz'), 'abcdefghijklmnop');
  assert.equal(C.word(''), 'Handgloves');
  assert.equal(C.word('   '), 'Handgloves');
  assert.equal(C.word(null), 'Handgloves');
  assert.equal(C.word(undefined), 'Handgloves');
  assert.equal(C.word('A\nB'), 'A');
});

test('metricsOf: fractions of the em, 3 decimals, positive descender', function () {
  assert.deepEqual(C.metricsOf({ unitsPerEm: 1000, xHeight: 500, capHeight: 700, ascender: 800, descender: -200, meanWidth: 540 }),
    { xHeight: 0.5, capHeight: 0.7, ascender: 0.8, descender: 0.2, width: 0.54 });
  assert.deepEqual(C.metricsOf({ unitsPerEm: 2048, xHeight: 1082, capHeight: 1493, ascender: 1900, descender: -500, meanWidth: 1100 }),
    { xHeight: 0.528, capHeight: 0.729, ascender: 0.928, descender: 0.244, width: 0.537 });
  // Without a usable em, 1000 counts; bad values count as 0.
  assert.deepEqual(C.metricsOf({ xHeight: 500, capHeight: 'x', descender: 200 }),
    { xHeight: 0.5, capHeight: 0, ascender: 0, descender: 0.2, width: 0 });
  assert.deepEqual(C.metricsOf(null), { xHeight: 0, capHeight: 0, ascender: 0, descender: 0, width: 0 });
});

test('metricMax: the largest value of each metric across the lanes', function () {
  const items = [
    { metrics: { xHeight: 0.5, capHeight: 0.7, ascender: 0.8, descender: 0.2, width: 0.54 } },
    { metrics: { xHeight: 0.48, capHeight: 0.72, ascender: 0.75, descender: 0.24, width: 0.5 } },
    { metrics: null },
    { metrics: { xHeight: 0.52, capHeight: 0.66, ascender: 0.9, descender: 0.18, width: 0.6 } }
  ];
  assert.deepEqual(C.metricMax(items), { xHeight: 0.52, capHeight: 0.72, ascender: 0.9, descender: 0.24, width: 0.6 });
  assert.deepEqual(C.metricMax([]), { xHeight: 0, capHeight: 0, ascender: 0, descender: 0, width: 0 });
  assert.deepEqual(C.metricMax(null), { xHeight: 0, capHeight: 0, ascender: 0, descender: 0, width: 0 });
});

test('metricPct and metricText: the bar width and the value text', function () {
  assert.equal(C.metricPct(0.5, 0.5), 100);
  assert.equal(C.metricPct(0.25, 0.5), 50);
  assert.equal(C.metricPct(0.52, 0.9), 58);
  // A value above 0 shows at least 4 %.
  assert.equal(C.metricPct(0.01, 0.9), 4);
  assert.equal(C.metricPct(0, 0.9), 0);
  assert.equal(C.metricPct(0.5, 0), 0);
  assert.equal(C.metricPct('x', 0.5), 0);
  assert.equal(C.metricPct(0.7, 0.5), 100);
  assert.equal(C.metricText(0.54), '0.540');
  assert.equal(C.metricText(0.7), '0.700');
  assert.equal(C.metricText(0), '—');
  assert.equal(C.metricText(null), '—');
  assert.equal(C.metricText(undefined), '—');
});
