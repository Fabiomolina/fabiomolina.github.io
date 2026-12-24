'use strict';
/* Build 24: the whole Unicode range (js/unicode.js) and fonts that hold it. */
const test = require('node:test');
const assert = require('node:assert/strict');
const Unicode = require('../js/unicode.js');
const Model = require('../js/model.js');
const TTF = require('../js/ttf.js');
const Sfnt = require('../js/sfnt.js');
const UFO = require('../js/ufo.js');

test('isCode accepts every Unicode scalar value and nothing else', () => {
  for (const cp of [0, 0x41, 0x2701, 0xD7FF, 0xE000, 0xF8FF, 0xFFFD, 0x10000, 0x1F600, 0x10FFFD, 0x10FFFF]) {
    assert.equal(Unicode.isCode(cp), true, cp.toString(16));
  }
  for (const cp of [-1, 0xD800, 0xDBFF, 0xDC00, 0xDFFF, 0x110000, 0x7FFFFFFF, 1.5, NaN, null, '65', undefined]) {
    assert.equal(Unicode.isCode(cp), false, String(cp));
  }
});

test('labels show the code in U+XXXX form, with five or six digits above the BMP', () => {
  assert.equal(Unicode.label(0x41), 'U+0041');
  assert.equal(Unicode.label(0x2701), 'U+2701');
  assert.equal(Unicode.label(0xE000), 'U+E000');
  assert.equal(Unicode.label(0x1F600), 'U+1F600');
  assert.equal(Unicode.label(0x10FFFF), 'U+10FFFF');
  assert.equal(Unicode.rangeLabel(0x2701, 0x27BF), 'U+2701\u2013U+27BF');
  assert.equal(Unicode.rangeLabel(0x2701, 0x2701), 'U+2701');
});

test('next steps to the next valid code point over the surrogate gap', () => {
  assert.equal(Unicode.next(0x41), 0x42);
  assert.equal(Unicode.next(0xD7FF), 0xE000);
  assert.equal(Unicode.next(0xE000), 0xE001);
  assert.equal(Unicode.next(0xFFFD), 0xFFFE);
  assert.equal(Unicode.next(0x10FFFF), null);
  assert.equal(Unicode.next(0xD800), null);
});

test('printable shows visible characters only', () => {
  assert.equal(Unicode.printable(0x41), 'A');
  assert.equal(Unicode.printable(0x2701), '\u2701');
  assert.equal(Unicode.printable(0x1F600), '\u{1F600}');
  assert.equal(Unicode.printable(32), '');
  assert.equal(Unicode.printable(0x00), '');
  assert.equal(Unicode.printable(0x7F), '');
  assert.equal(Unicode.printable(0x9F), '');
  assert.equal(Unicode.printable(0xA0), '');
  assert.equal(Unicode.printable(0xAD), '');
});

test('single reads a character, every code form and the glyph names', () => {
  const cases = [
    ['A', 0x41], ['\u2701', 0x2701], ['\u{1F600}', 0x1F600], ['0', 0x30],
    ['U+2701', 0x2701], ['u+2701', 0x2701], ['U+1F600', 0x1F600], ['u+0041', 0x41],
    ['0x2701', 0x2701], ['0X1F600', 0x1F600], ['&#x2701;', 0x2701], ['#x1F600', 0x1F600],
    ['#9985', 0x2701], ['&#9985;', 0x2701], ['uni2701', 0x2701], ['UNI2701', 0x2701],
    ['u1F600', 0x1F600], ['u2701', 0x2701], ['uE000', 0xE000], ['2701', 0x2701], ['1F600', 0x1F600],
    ['0041', 0x41], ['e000', 0xE000], ['  U+2701  ', 0x2701], ['270', 0x270]
  ];
  for (const [text, cp] of cases) assert.equal(Unicode.single(text), cp, text);
  for (const text of ['', '   ', 'hello', 'AB', 'U+ZZZZ', 'U+110000', 'u110000', 'U+D800', 'uD800', 'D800', 'U+1234567', 'U+', null, undefined]) {
    assert.equal(Unicode.single(text), null, String(text));
  }
});

test('parse reads mixed characters, codes and ranges, sorted and unique', () => {
  const got = Unicode.parse('\u2701 \u2702 U+2764, u1F600; uniE000 0x2701 #9985 2702 0041 1F601 \u2701\u2702\u2764 A-Z U+4E00-U+4E02');
  const want = [0x41, 0x2701, 0x2702, 0x2764, 0x4E00, 0x4E01, 0x4E02, 0xE000, 0x1F600, 0x1F601, ...Array.from({ length: 26 }, (_, i) => 65 + i)];
  const sorted = Array.from(new Set(want)).sort((a, b) => a - b);
  assert.deepEqual(got.cps, sorted);
  assert.deepEqual(got.bad, []);
  assert.deepEqual(Unicode.parse('').cps, []);
  assert.deepEqual(Unicode.parse('   , ;  ').cps, []);
});

test('parse takes ranges with a hyphen, en dash, em dash or two dots, in either order', () => {
  assert.deepEqual(Unicode.parse('U+2700-U+2702').cps, [0x2700, 0x2701, 0x2702]);
  assert.deepEqual(Unicode.parse('U+2700\u2013U+2702').cps, [0x2700, 0x2701, 0x2702]);
  assert.deepEqual(Unicode.parse('U+2700\u2014U+2702').cps, [0x2700, 0x2701, 0x2702]);
  assert.deepEqual(Unicode.parse('U+2700..U+2702').cps, [0x2700, 0x2701, 0x2702]);
  assert.deepEqual(Unicode.parse('U+2702-U+2700').cps, [0x2700, 0x2701, 0x2702]);
  assert.deepEqual(Unicode.parse('!-~').cps, Array.from({ length: 94 }, (_, i) => 33 + i));
  assert.deepEqual(Unicode.parse('\u2701-\u2703').cps, [0x2701, 0x2702, 0x2703]);
  /* A hyphen as a character in its own right still works. */
  assert.deepEqual(Unicode.parse('-').cps, [0x2D]);
  assert.deepEqual(Unicode.parse('U+002D U+0030').cps, [0x2D, 0x30]);
  /* Dashes inside a range have no spaces around the code point. */
  assert.deepEqual(Unicode.parse('U+2190-U+2192').cps, [0x2190, 0x2191, 0x2192]);
});

test('parse steps over the surrogate gap and rejects what it cannot read', () => {
  assert.deepEqual(Unicode.parse('U+D7FF..U+E001').cps, [0xD7FF, 0xE000, 0xE001]);
  assert.deepEqual(Unicode.parse('U+D7FE-U+D7FF').cps, [0xD7FE, 0xD7FF]);
  /* A range end that is a surrogate is not a code point: the token is bad. */
  const cut = Unicode.parse('U+D7FE-U+D800');
  assert.deepEqual(cut.cps, []);
  assert.deepEqual(cut.bad, ['U+D7FE-U+D800']);
  const bad = Unicode.parse('hello U+ZZZZ U+110000 U+D800 U+0000-U+10FFFF u2701 AB').bad;
  assert.deepEqual(bad, ['hello', 'U+ZZZZ', 'U+110000', 'U+D800', 'U+0000-U+10FFFF', 'AB']);
  /* A valid item next to a bad one is still read. */
  const mixed = Unicode.parse('hello U+2701');
  assert.deepEqual(mixed.cps, [0x2701]);
  assert.deepEqual(mixed.bad, ['hello']);
});

test('a range may name at most RANGE_MAX code points', () => {
  assert.equal(Unicode.RANGE_MAX, 20000);
  const ok = Unicode.parse('U+2000-U+6E1F'); // 0x6E1F - 0x2000 + 1 = 20000
  assert.equal(ok.cps.length, 20000);
  assert.equal(ok.bad.length, 0);
  const over = Unicode.parse('U+2000-U+6E20');
  assert.equal(over.cps.length, 0);
  assert.deepEqual(over.bad, ['U+2000-U+6E20']);
  const emoji = Unicode.parse('U+1F300-U+1F5FF');
  assert.equal(emoji.cps.length, 0x300);
  assert.deepEqual(emoji.bad, []);
});

test('the block list is clean and holds Dingbats, emoji and Private Use', () => {
  const ids = new Set();
  let last = -1;
  for (const b of Unicode.BLOCKS) {
    assert.ok(b.id && !ids.has(b.id), b.id);
    ids.add(b.id);
    assert.ok(Unicode.isCode(b.from) && Unicode.isCode(b.to) && b.from < b.to, b.id);
    assert.ok(b.from > last, 'blocks are in code order without overlap: ' + b.id);
    last = b.to;
    assert.ok(Unicode.count(b.from, b.to) > 0, b.id);
    assert.ok(b.from >= 0x2190, 'no block repeats the starter letters or digits: ' + b.id);
  }
  const ding = Unicode.BLOCKS.find((b) => b.id === 'dingbats');
  assert.equal(ding.from, 0x2700);
  assert.equal(ding.to, 0x27BF);
  assert.equal(Unicode.count(ding.from, ding.to), 192);
  assert.ok(Unicode.BLOCKS.some((b) => b.id === 'pua' && b.from === 0xE000 && b.to === 0xF8FF));
  assert.ok(Unicode.BLOCKS.some((b) => b.id === 'emoticons' && b.from === 0x1F600));
  assert.ok(Unicode.BLOCKS.some((b) => b.id === 'symbols-ext-a' && b.to === 0x1FAFF));
});

test('the font model names code points across every plane', () => {
  assert.equal(Model.glyphName(0x2701), 'uni2701');
  assert.equal(Model.glyphName(0x2602), 'uni2602');
  assert.equal(Model.glyphName(0xE000), 'uniE000');
  assert.equal(Model.glyphName(0xF8FF), 'uniF8FF');
  assert.equal(Model.glyphName(0xFFFD), 'uniFFFD');
  assert.equal(Model.glyphName(0x10000), 'u10000');
  assert.equal(Model.glyphName(0x1F600), 'u1F600');
  assert.equal(Model.glyphName(0x1FAFF), 'u1FAFF');
  assert.equal(Model.glyphName(0x10FFFF), 'u10FFFF');
  assert.equal(Model.glyphName(0xD800), 'notdef');
  assert.equal(Model.glyphName(0x110000), 'notdef');
  assert.equal(Model.isCodepoint(0x1F600), true);
  assert.equal(Model.isCodepoint(0xD800), false);
  assert.equal(Model.LIMITS.glyphs, 4096);
});

test('a project keeps dingbats, emoji and Private Use code points through save and load', () => {
  const font = Model.createFont({ family: 'Symbols', style: 'Regular' });
  for (const cp of [0x2701, 0x1F600, 0xE000, 0x10FFFD]) {
    const g = Model.addGlyph(font, cp);
    assert.ok(g, cp.toString(16));
    assert.deepEqual(g.contours, []);
  }
  /* The old name for an astral code point (uni1F600) loads as u1F600. */
  const raw = JSON.parse(Model.serializeFont(font));
  raw.glyphs.uni1F600 = raw.glyphs.u1F600;
  delete raw.glyphs.u1F600;
  raw.glyphs.uni1F600.name = 'uni1F600';
  const back = Model.parseFont(JSON.stringify(raw));
  assert.equal(Model.glyphFor(back, 0x1F600).name, 'u1F600');
  assert.equal(Model.glyphFor(back, 0x2701).name, 'uni2701');
  assert.equal(Model.glyphFor(back, 0xE000).name, 'uniE000');
  assert.equal(Model.glyphFor(back, 0x10FFFD).name, 'u10FFFD');
  assert.equal(Model.addGlyph(back, 0x110000), null);
  assert.equal(Model.addGlyph(back, 0xD800), null);
});

test('the whole Dingbats block becomes a TrueType font, every code mapped', () => {
  const font = Model.createFont({ family: 'Dingbats Set', style: 'Regular' });
  const added = [];
  for (const cp of Unicode.parse('U+2700-U+27BF').cps) {
    const g = Model.addGlyph(font, cp);
    assert.ok(g, cp.toString(16));
    g.contours.push(Model.rectangleContour(0, 0, 500, 600));
    added.push(cp);
  }
  assert.equal(added.length, 192);
  const sfnt = Sfnt.parse(TTF.buildTTF(font, { now: new Date(0) }));
  /* Every code is in the BMP and the map is small: a format 4 cmap holds it. */
  assert.equal(sfnt.cmap.format, 4);
  assert.equal(sfnt.family, 'Dingbats Set');
  for (const cp of added) {
    const gid = sfnt.gidForCp(cp);
    assert.ok(gid > 0, 'U+' + cp.toString(16));
    assert.equal(sfnt.contours(gid).length, 1);
  }
  assert.equal(sfnt.gidForCp(0x41) > 0, true, 'the default letters stay mapped');
});

test('dingbats, emoji, Private Use and the last code point survive TTF and UFO round trips', () => {
  const font = Model.createFont({ family: 'Wide', style: 'Regular' });
  const cps = [0x2701, 0x1F600, 0xE000, 0x1FAFF, 0x10FFFD];
  for (const cp of cps) {
    const g = Model.addGlyph(font, cp);
    g.contours.push(Model.rectangleContour(0, 0, 400, 500));
  }
  const sfnt = Sfnt.parse(TTF.buildTTF(font, { now: new Date(0) }));
  assert.equal(sfnt.cmap.format, 12);
  for (const cp of cps) {
    const gid = sfnt.gidForCp(cp);
    assert.ok(gid > 0, 'TTF U+' + cp.toString(16));
    assert.deepEqual(sfnt.contours(gid)[0], Model.rectangleContour(0, 0, 400, 500));
  }
  const files = UFO.toFiles(font);
  assert.ok(files['glyphs/u1F600.glif'], 'astral glyph uses the uXXXXX name');
  assert.ok(files['glyphs/uni2701.glif'], 'BMP symbol keeps uniXXXX');
  assert.ok(files['glyphs/uniE000.glif'], 'Private Use keeps uniXXXX');
  assert.ok(files['glyphs/u10FFFD.glif']);
  assert.ok(files['glyphs/u1F600.glif'].includes('<unicode hex="1F600"/>'));
  const back = UFO.fromFiles(files).font;
  for (const cp of cps) {
    const g = Model.glyphFor(back, cp);
    assert.ok(g, 'UFO U+' + cp.toString(16));
    assert.equal(g.contours.length, 1);
    assert.equal(g.name, Model.glyphName(cp));
  }
});
