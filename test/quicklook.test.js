'use strict';
/* Build 21: QuickLook rules (js/quicklook.js) from yunatype. */
const test = require('node:test');
const assert = require('node:assert/strict');
const Q = require('../js/quicklook.js');

const LANES = [
  { id: 'project', family: 'B21 Sans', style: 'Regular', kind: 'project', short: 'B21 Sans Regular' },
  { id: 'source', family: 'b21 sans ', style: 'Bold', kind: 'source', short: 'B21 Sans Bold' },
  { id: 'backup:1', family: 'Other', style: 'Regular', kind: 'backup', short: 'Other Regular' }
];

test('quicklook: the defaults, limits and presets', function () {
  assert.equal(Q.SIZE, 44);
  assert.ok(Q.MIN_SIZE < Q.SIZE && Q.SIZE < Q.MAX_SIZE);
  assert.equal(Q.SAMPLE, 'Handgloves');
  assert.equal(Q.MAX_SAMPLE, 120);
  assert.equal(Q.MAX_CHARS, 240);
  assert.ok(Array.isArray(Q.PRESETS) && Q.PRESETS.length >= 5);
  Q.PRESETS.forEach(function (p) {
    assert.ok(p.id && p.name && p.text, 'preset ' + p.id + ' is complete');
    assert.equal(Q.matchPreset(p.text), p.id);
  });
  assert.equal(Q.matchPreset('my own text'), '');
  assert.equal(Q.matchPreset(''), '');
  assert.equal(Q.matchPreset(null), '');
  assert.deepEqual(Q.KINDS, { project: 'This project', source: 'Source font', backup: 'Backup', builtin: 'Default font (built in)' });
});

test('clampSize: 16 to 96 px, whole pixels, 44 for a bad value', function () {
  assert.equal(Q.clampSize(44), 44);
  assert.equal(Q.clampSize(4), Q.MIN_SIZE);
  assert.equal(Q.clampSize(400), Q.MAX_SIZE);
  assert.equal(Q.clampSize('52.6'), 53);
  assert.equal(Q.clampSize('abc'), Q.SIZE);
  assert.equal(Q.clampSize(null), Q.SIZE);
  assert.equal(Q.clampSize(''), Q.SIZE);
  assert.equal(Q.clampSize(undefined), Q.SIZE);
  assert.equal(Q.clampSize(true), Q.SIZE);
  assert.equal(Q.clampSize(Infinity), Q.SIZE);
});

test('cleanSample: one trimmed line, SAMPLE when empty, at most 120 characters', function () {
  assert.equal(Q.cleanSample('Hello'), 'Hello');
  assert.equal(Q.cleanSample('  Hello\n\tworld  '), 'Hello world');
  assert.equal(Q.cleanSample(''), Q.SAMPLE);
  assert.equal(Q.cleanSample('   '), Q.SAMPLE);
  assert.equal(Q.cleanSample(null), Q.SAMPLE);
  assert.equal(Q.cleanSample(undefined), Q.SAMPLE);
  assert.equal(Q.cleanSample('x'.repeat(300)).length, Q.MAX_SAMPLE);
});

test('ensure: a lane in the list, else the first lane, else empty', function () {
  assert.equal(Q.ensure(LANES, 'source'), 'source');
  assert.equal(Q.ensure(LANES, 'nope'), 'project');
  assert.equal(Q.ensure(LANES, ''), 'project');
  assert.equal(Q.ensure([], 'project'), '');
  assert.equal(Q.ensure(null, 'project'), '');
  assert.equal(Q.ensure([null, LANES[0], { family: 'x' }], 'nope'), 'project');
});

test('step: up and down in the list, with a wrap at both ends', function () {
  assert.equal(Q.step(LANES, 'project', 1), 'source');
  assert.equal(Q.step(LANES, 'source', 1), 'backup:1');
  assert.equal(Q.step(LANES, 'backup:1', 1), 'project');
  assert.equal(Q.step(LANES, 'project', -1), 'backup:1');
  assert.equal(Q.step(LANES, 'source', -1), 'project');
  assert.equal(Q.step(LANES, 'nope', 1), 'project');
  assert.equal(Q.step([LANES[0]], 'project', 1), 'project');
  assert.equal(Q.step([], 'project', 1), '');
  assert.equal(Q.step(null, 'project', -1), '');
});

test('weights: the lanes of the same family, in list order, family in any case', function () {
  assert.deepEqual(Q.weights(LANES, 'project').map(function (l) { return l.id; }), ['project', 'source']);
  assert.deepEqual(Q.weights(LANES, 'source').map(function (l) { return l.id; }), ['project', 'source']);
  assert.deepEqual(Q.weights(LANES, 'backup:1').map(function (l) { return l.id; }), ['backup:1']);
  const noFam = [{ id: 'a' }, { id: 'b', family: '' }, { id: 'c', family: 'B21 Sans' }];
  assert.deepEqual(Q.weights(noFam, 'a').map(function (l) { return l.id; }), ['a']);
  assert.deepEqual(Q.weights(noFam, 'b').map(function (l) { return l.id; }), ['b']);
  assert.deepEqual(Q.weights(noFam, 'c').map(function (l) { return l.id; }), ['c']);
  assert.deepEqual(Q.weights(LANES, 'nope'), []);
  assert.deepEqual(Q.weights(null, 'project'), []);
});

test('stepWeight: left and right through the weights, with a wrap', function () {
  assert.equal(Q.stepWeight(LANES, 'project', 1), 'source');
  assert.equal(Q.stepWeight(LANES, 'source', 1), 'project');
  assert.equal(Q.stepWeight(LANES, 'project', -1), 'source');
  assert.equal(Q.stepWeight(LANES, 'source', -1), 'project');
  assert.equal(Q.stepWeight(LANES, 'backup:1', 1), 'backup:1');
  assert.equal(Q.stepWeight(LANES, 'nope', 1), '');
  assert.equal(Q.stepWeight([], 'project', 1), '');
});

test('chars: printable codepoints in order, without repeats, at most max', function () {
  const set = new Set([65, 32, 0, 10, 66, 65, 0x7f, 0x85, 0xd800, 0x4e00, 0x1f600, 0x110000, -1, 97]);
  const got = Q.chars(set);
  assert.deepEqual(got.list, [32, 65, 66, 97, 0x4e00, 0x1f600]);
  assert.equal(got.total, 6);
  assert.equal(got.shown, 6);
  const few = Q.chars([3, 1, 65, 66, 67], 2);
  assert.deepEqual(few.list, [65, 66]);
  assert.equal(few.total, 3);
  assert.equal(few.shown, 2);
  assert.deepEqual(Q.chars([65, 66], 0).list, [65, 66]);
  assert.deepEqual(Q.chars(null), { list: [], total: 0, shown: 0 });
  assert.deepEqual(Q.chars([65], 'x').list, [65]);
});

test('charsNote: shown of total, or the total alone', function () {
  assert.equal(Q.charsNote({ list: [1, 2], total: 2, shown: 2 }), '2 characters.');
  assert.equal(Q.charsNote({ list: [1], total: 1, shown: 1 }), '1 character.');
  assert.equal(Q.charsNote({ list: [1, 2], total: 13320, shown: 240 }), 'Showing 240 of 13,320 characters.');
  assert.equal(Q.charsNote({ total: 0, shown: 0 }), 'No characters.');
  assert.equal(Q.charsNote(null), 'No characters.');
});

test('details: ten rows with the family, style, kind, glyphs and font units', function () {
  const rows = Q.details(LANES[1], {
    upm: 1000, glyphs: 13320,
    metrics: { ascender: 0.8, descender: 0.2, capHeight: 0.7, xHeight: 0.5, width: 0.56 }
  });
  assert.equal(rows.length, 10);
  const get = function (label) { return rows.filter(function (r) { return r.label === label; })[0].value; };
  assert.equal(get('Family'), 'b21 sans ');
  assert.equal(get('Style'), 'Bold');
  assert.equal(get('From'), 'Source font');
  assert.equal(get('Glyphs'), '13,320');
  assert.equal(get('Units per em'), '1,000');
  assert.equal(get('Ascender'), '800');
  assert.equal(get('Cap height'), '700');
  assert.equal(get('x-height'), '500');
  assert.equal(get('Descender'), '\u2212200');
  assert.equal(get('Average width'), '560');
  // Bad or missing data gives safe rows.
  const none = Q.details(null, null);
  assert.equal(none.length, 10);
  const val = function (rows, label) { return rows.filter(function (r) { return r.label === label; })[0].value; };
  assert.equal(val(none, 'Family'), 'Untitled font');
  assert.equal(val(none, 'Style'), 'Regular');
  assert.equal(val(none, 'From'), 'Font');
  assert.equal(val(none, 'Glyphs'), '0');
  assert.equal(val(none, 'Units per em'), '1,000');
  assert.equal(val(none, 'Descender'), '0');
  assert.equal(val(Q.details({ kind: 'backup' }, { upm: 2048, glyphs: 1, metrics: { ascender: 0.75, descender: 0 } }), 'From'), 'Backup');
  assert.equal(val(Q.details({ kind: 'backup' }, { upm: 2048, glyphs: 1, metrics: { ascender: 0.75, descender: 0 } }), 'Ascender'), '1,536');
  assert.equal(val(Q.details({ kind: 'backup' }, { upm: 2048, glyphs: 1, metrics: { ascender: 0.75, descender: 0 } }), 'Glyphs'), '1');
});

test('status: name, size, glyphs and the place in the list', function () {
  assert.equal(Q.status(LANES[0], 44, 53, { index: 1, count: 3 }), 'QuickLook: B21 Sans Regular \u00b7 44 px \u00b7 53 glyphs \u00b7 font 1 of 3.');
  assert.equal(Q.status(LANES[1], 500, 1, { index: 2, count: 3 }), 'QuickLook: B21 Sans Bold \u00b7 96 px \u00b7 1 glyph \u00b7 font 2 of 3.');
  assert.equal(Q.status({ family: 'X', style: 'Italic' }, 'bad', 13320, null), 'QuickLook: X Italic \u00b7 44 px \u00b7 13,320 glyphs \u00b7 font 1 of 1.');
  assert.equal(Q.status(null, 20, -5, { index: 0, count: 0 }), 'QuickLook: Untitled font Regular \u00b7 20 px \u00b7 0 glyphs \u00b7 font 1 of 1.');
  assert.equal(Q.fmt(1234567), '1,234,567');
  assert.equal(Q.fmt(999), '999');
});
