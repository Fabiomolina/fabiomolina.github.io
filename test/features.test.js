'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Model = require('../js/model.js');
const TTF = require('../js/ttf.js');
const Sfnt = require('../js/sfnt.js');
const FontInfo = require('../js/fontinfo.js');

function u16(b, o) { return (b[o] << 8) | b[o + 1]; }
function u32(b, o) { return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0; }
function w16(b, o, v) { b[o] = (v >>> 8) & 255; b[o + 1] = v & 255; }
function w32(b, o, v) { b[o] = (v >>> 24) & 255; b[o + 1] = (v >>> 16) & 255; b[o + 2] = (v >>> 8) & 255; b[o + 3] = v & 255; }

function makeFont() {
  const square = TTF.cleanContours([Model.rectangleContour(0, 0, 300, 300)], false);
  return TTF.buildTTF({
    format: 'fontcraft.font', family: 'Probe', style: 'Regular', unitsPerEm: 1000, ascender: 800, descender: -200, capHeight: 700, xHeight: 500,
    glyphs: { A: { name: 'A', cp: 65, advance: 600, contours: square }, notdef: Model.createGlyph(null) }
  }, { now: new Date(0) });
}

/* Add one table to a font built by TTF.buildTTF: new directory sorted by tag. */
function addTable(font, tag, data) {
  const num = u16(font, 4);
  const tables = [];
  for (let i = 0; i < num; i++) {
    const r = 12 + 16 * i;
    const t = String.fromCharCode(font[r], font[r + 1], font[r + 2], font[r + 3]);
    tables.push({ tag: t, data: font.subarray(u32(font, r + 8), u32(font, r + 8) + u32(font, r + 12)) });
  }
  tables.push({ tag: tag, data: data });
  tables.sort(function (a, b) { return a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0; });
  let pos = 12 + 16 * tables.length;
  const placed = tables.map(function (t) { const at = pos; pos += (t.data.length + 3) & ~3; return { tag: t.tag, data: t.data, at: at }; });
  const out = new Uint8Array(pos);
  out.set(font.subarray(0, 4), 0);
  w16(out, 4, placed.length);
  const power = Math.pow(2, Math.floor(Math.log2(placed.length)));
  w16(out, 6, 16 * power);
  w16(out, 8, Math.floor(Math.log2(placed.length)));
  w16(out, 10, placed.length * 16 - 16 * power);
  placed.forEach(function (p, i) {
    const r = 12 + 16 * i;
    for (let k = 0; k < 4; k++) out[r + k] = p.tag.charCodeAt(k);
    out.set(p.data, p.at);
    w32(out, r + 8, p.at);
    w32(out, r + 12, p.data.length);
  });
  return out;
}

/* A GSUB table with only the header and a FeatureList of the given tags. */
function gsub(tags) {
  const listLen = 2 + 6 * tags.length;
  const b = new Uint8Array(10 + listLen);
  w16(b, 0, 1); w16(b, 2, 0);
  w16(b, 4, 10); // ScriptList (unused, points at the FeatureList)
  w16(b, 6, 10); // FeatureList
  w16(b, 8, 10); // LookupList (unused)
  w16(b, 10, tags.length);
  tags.forEach(function (t, i) {
    const r = 12 + 6 * i;
    for (let k = 0; k < 4; k++) b[r + k] = t.charCodeAt(k);
    w16(b, r + 4, 0);
  });
  return b;
}

test('FEATURES lists the OpenType features in a fixed order', function () {
  assert.deepEqual(FontInfo.FEATURES.map(function (f) { return f.id; }), ['smcp', 'c2sc', 'onum', 'lnum', 'tnum', 'pnum', 'liga', 'dlig', 'swsh', 'salt', 'frac', 'zero']);
  for (const f of FontInfo.FEATURES) {
    assert.ok(f.name.length > 2, f.id + ' name');
    assert.deepEqual(f.tags, [f.id]);
  }
});

test('featureSummary: known features in order, stylistic sets together, other tags as they are', function () {
  assert.equal(FontInfo.featureSummary(['liga', 'smcp', 'ss02', 'ss01', 'zzzz', 'smcp']), 'Small caps (smcp), Ligatures (liga), Stylistic sets (ss01, ss02), zzzz');
  assert.equal(FontInfo.featureSummary(['ss01']), 'Stylistic set (ss01)');
  assert.equal(FontInfo.featureSummary(['CALT', ' kern ']), 'calt, kern');
  assert.equal(FontInfo.featureSummary(['zero', 'frac', 'onum']), 'Oldstyle figures (onum), Fractions (frac), Slashed zero (zero)');
  assert.equal(FontInfo.featureSummary([]), '');
  assert.equal(FontInfo.featureSummary(null), '');
  assert.equal(FontInfo.featureSummary(undefined), '');
  assert.equal(FontInfo.featureSummary('liga'), '');
  assert.equal(FontInfo.featureSummary([null, 3, '']), '');
});

test('sfnt reads the GSUB feature tags and the extra OS/2 facts', function () {
  const plain = Sfnt.parse(makeFont());
  assert.deepEqual(plain.opentypeFeatures, []);
  assert.equal(Array.isArray(plain.unicode), true);
  assert.equal(plain.unicode.length, 4);
  assert.equal(typeof plain.familyClass, 'number');
  assert.equal(plain.codepages === null || typeof plain.codepages === 'number', true);
  assert.equal(plain.panose.length, 10);

  const withGsub = Sfnt.parse(addTable(makeFont(), 'GSUB', gsub(['smcp', 'liga', 'ss01', 'liga', 'kern'])));
  assert.deepEqual(withGsub.opentypeFeatures, ['smcp', 'liga', 'ss01', 'kern']);
  assert.equal(FontInfo.featureSummary(withGsub.opentypeFeatures), 'Small caps (smcp), Ligatures (liga), Stylistic set (ss01), kern');
});

test('sfnt: a broken GSUB table gives no tags instead of an error', function () {
  const short = Sfnt.parse(addTable(makeFont(), 'GSUB', new Uint8Array([0, 1, 0, 0])));
  assert.deepEqual(short.opentypeFeatures, []);
  const far = new Uint8Array(12);
  w16(far, 0, 1); w16(far, 6, 5000); w16(far, 10, 3);
  const bad = Sfnt.parse(addTable(makeFont(), 'GSUB', far));
  assert.deepEqual(bad.opentypeFeatures, []);
  // A FeatureList with junk tags keeps only tags that look like OpenType tags.
  const junk = new Uint8Array(12 + 6 * 2);
  w16(junk, 0, 1); w16(junk, 6, 10); w16(junk, 10, 2);
  for (let k = 0; k < 4; k++) junk[12 + k] = [0, 65, 10, 33][k];
  junk.set([0x73, 0x6d, 0x63, 0x70], 18);
  const kept = Sfnt.parse(addTable(makeFont(), 'GSUB', junk));
  assert.deepEqual(kept.opentypeFeatures, ['smcp']);
});
