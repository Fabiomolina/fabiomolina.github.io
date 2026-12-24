'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Model = require('../js/model.js');
const TTF = require('../js/ttf.js');
const Sfnt = require('../js/sfnt.js');
const C = require('../js/collection.js');

function u16(b, o) { return (b[o] << 8) | b[o + 1]; }
function u32(b, o) { return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0; }
function w32(b, o, v) { b[o] = (v >>> 24) & 255; b[o + 1] = (v >>> 16) & 255; b[o + 2] = (v >>> 8) & 255; b[o + 3] = v & 255; }

function makeFont(family, style) {
  const square = TTF.cleanContours([Model.rectangleContour(0, 0, 300, 300)], false);
  return TTF.buildTTF({
    format: 'fontcraft.font', family: family, style: style, unitsPerEm: 1000, ascender: 800, descender: -200, capHeight: 700, xHeight: 500,
    glyphs: {
      A: { name: 'A', cp: 65, advance: 600, contours: square },
      notdef: Model.createGlyph(null)
    }
  }, { now: new Date(0) });
}

/* A collection file from standalone fonts: each face keeps its tables but the
 * table offsets move by the position of the face in the collection. */
function makeTTC(fonts) {
  const offsets = [];
  let pos = 12 + 4 * fonts.length;
  const bodies = fonts.map(function (font) {
    offsets.push(pos);
    const copy = new Uint8Array(font);
    const num = u16(copy, 4);
    for (let i = 0; i < num; i++) {
      const r = 12 + 16 * i;
      w32(copy, r + 8, u32(copy, r + 8) + pos);
      if (copy[r] === 0x68 && copy[r + 1] === 0x65 && copy[r + 2] === 0x61 && copy[r + 3] === 0x64) {
        // head.checkSumAdjustment sits at table offset + 8
        w32(copy, u32(copy, r + 8) + 8, 0);
      }
    }
    pos += (copy.length + 3) & ~3;
    return copy;
  });
  const out = new Uint8Array(pos);
  out.set([0x74, 0x74, 0x63, 0x66], 0); // 'ttcf'
  w32(out, 4, 0x00010000);
  w32(out, 8, fonts.length);
  offsets.forEach(function (o, i) { w32(out, 12 + 4 * i, o); });
  bodies.forEach(function (b, i) { out.set(b, offsets[i]); });
  return out;
}

function sum32(b) {
  let sum = 0;
  for (let i = 0; i < b.length; i += 4) {
    sum = (sum + (((b[i] || 0) << 24) | ((b[i + 1] || 0) << 16) | ((b[i + 2] || 0) << 8) | (b[i + 3] || 0))) >>> 0;
  }
  return sum;
}

test('isCollection: true only for bytes that start with ttcf', function () {
  const ttc = makeTTC([makeFont('Alpha', 'Regular')]);
  assert.equal(C.isCollection(ttc), true);
  assert.equal(C.isCollection(ttc.buffer), true);
  assert.equal(C.isCollection(makeFont('Alpha', 'Regular')), false);
  assert.equal(C.isCollection(new Uint8Array([0x74, 0x74, 0x63, 0x66])), true);
  assert.equal(C.isCollection(new Uint8Array([1, 2, 3])), false);
  assert.equal(C.isCollection(null), false);
  assert.equal(C.isCollection(undefined), false);
});

test('read: lists every face with family, style, glyph count and outline kind', function () {
  const ttc = makeTTC([makeFont('Alpha', 'Regular'), makeFont('Beta', 'Bold')]);
  const doc = C.read(ttc);
  assert.equal(doc.version, 0x00010000);
  assert.equal(doc.faces.length, 2);
  const a = doc.faces[0];
  const b = doc.faces[1];
  assert.equal(a.index, 0);
  assert.equal(b.index, 1);
  assert.equal(a.family, 'Alpha');
  assert.equal(a.style, 'Regular');
  assert.equal(b.family, 'Beta');
  assert.equal(b.style, 'Bold');
  assert.equal(a.fullName.indexOf('Alpha'), 0);
  assert.equal(a.glyphCount, 2);
  assert.equal(a.outline, 'truetype');
  assert.equal(a.error, undefined);
  assert.deepEqual(a.tables, ['cmap', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'name', 'OS/2', 'post'].sort());
  assert.ok(b.offset > a.offset);
  assert.equal(C.label(a), 'Alpha · Regular');
  assert.equal(C.label(b), 'Beta · Bold');
});

test('read: refuses files that are not collections, or are cut short', function () {
  const ttf = makeFont('Alpha', 'Regular');
  assert.throws(function () { C.read(ttf); }, /not a font collection/);
  assert.throws(function () { C.read(new Uint8Array(4)); }, /not a font collection/);
  const ttc = makeTTC([makeFont('Alpha', 'Regular'), makeFont('Beta', 'Regular')]);
  const badVer = new Uint8Array(ttc); w32(badVer, 4, 0x00030000);
  assert.throws(function () { C.read(badVer); }, /Unsupported collection version \(3\.0\)/);
  const none = new Uint8Array(ttc); w32(none, 8, 0);
  assert.throws(function () { C.read(none); }, /no fonts/);
  const many = new Uint8Array(ttc); w32(many, 8, 300);
  assert.throws(function () { C.read(many); }, /300 fonts; the limit is 256/);
  assert.throws(function () { C.read(ttc.subarray(0, 16)); }, /runs outside the file/);
});

test('read: a face that cannot be read has an error and does not stop the others', function () {
  const ttc = makeTTC([makeFont('Alpha', 'Regular'), makeFont('Beta', 'Regular')]);
  const broken = new Uint8Array(ttc);
  w32(broken, 12 + 4, ttc.length + 40); // second face starts outside the file
  const doc = C.read(broken);
  assert.equal(doc.faces.length, 2);
  assert.equal(doc.faces[0].family, 'Alpha');
  assert.match(doc.faces[1].error, /outside the file/);
  assert.equal(C.label(doc.faces[1]), 'Face 2');
  assert.throws(function () { C.extract(broken, 1); }, /Face 2:/);
});

test('extract: one face becomes a standalone font that parses again', function () {
  const ttc = makeTTC([makeFont('Alpha', 'Regular'), makeFont('Beta', 'Bold')]);
  const one = C.extract(ttc, 1);
  assert.equal(C.isCollection(one), false);
  const font = Sfnt.parse(one);
  assert.equal(font.family, 'Beta');
  assert.equal(font.style, 'Bold');
  assert.equal(font.glyphCount, 2);
  assert.equal(font.outline, 'truetype');
  assert.equal(font.hasCp(65), true);
  assert.equal(font.contours(font.gidForCp(65)).length, 1);
  // The whole-file checksum of the new font is the OpenType constant again.
  assert.equal(sum32(one), 0xB1B0AFBA);
});

test('extract: works for the first face and for a face in a long file', function () {
  const fonts = [];
  for (let i = 0; i < 5; i++) fonts.push(makeFont('Family' + i, 'Regular'));
  const ttc = makeTTC(fonts);
  const doc = C.read(ttc);
  assert.deepEqual(doc.faces.map(function (f) { return f.family; }), ['Family0', 'Family1', 'Family2', 'Family3', 'Family4']);
  const mid = Sfnt.parse(C.extract(ttc, 3));
  assert.equal(mid.family, 'Family3');
  assert.equal(mid.hasCp(65), true);
  const first = Sfnt.parse(C.extract(ttc, 0));
  assert.equal(first.family, 'Family0');
});

test('extract: a missing face index is named', function () {
  const ttc = makeTTC([makeFont('Alpha', 'Regular')]);
  assert.throws(function () { C.extract(ttc, 2); }, /no face 2/);
  assert.throws(function () { C.extract(ttc, -1); }, /no face -1/);
  assert.throws(function () { C.extract(makeFont('Alpha', 'Regular'), 0); }, /not a font collection/);
});
