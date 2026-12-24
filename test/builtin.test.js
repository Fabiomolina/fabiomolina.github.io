'use strict';
/* Build 23: built-in default fonts (js/builtin.js and js/builtin/*.js). */
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const Builtin = require('../js/builtin.js');
const Sfnt = require('../js/sfnt.js');

test('the catalogue lists the four Hack styles with bytes and sha256', () => {
  assert.equal(Builtin.FONTS.length, 4);
  assert.deepEqual(Builtin.FONTS.map(f => f.style), ['Regular', 'Bold', 'Italic', 'Bold Italic']);
  assert.equal(Builtin.find('hack-regular').family, 'Hack');
  assert.equal(Builtin.find('nope'), null);
  assert.equal(Builtin.label(Builtin.find('hack-bold')), 'Hack Bold');
  assert.equal(Builtin.label(null), '');
  assert.equal(Builtin.SOURCE.licence, 'MIT');
  for (const f of Builtin.FONTS) {
    const bytes = Builtin.loadSync(f.id);
    assert.equal(bytes.length, f.bytes);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), f.sha256);
  }
});

test('Hack Regular parses as a TrueType font with letters, digits and shapes', () => {
  const sfnt = Sfnt.parse(Builtin.loadSync('hack-regular'));
  assert.equal(sfnt.family, 'Hack');
  assert.equal(sfnt.style, 'Regular');
  assert.equal(sfnt.outline, 'truetype');
  assert.equal(sfnt.unitsPerEm, 2048);
  assert.ok(sfnt.glyphCount > 1500);
  for (const ch of 'AZaz09{}') assert.ok(sfnt.hasCp(ch.codePointAt(0)), ch);
  assert.ok(sfnt.codepoints().includes(0x2500)); // box drawing, a Hack extra
  const gid = sfnt.gidForCp(65);
  const contours = sfnt.contours(gid);
  assert.ok(contours.length >= 2);
  assert.ok(contours[0].length >= 4);
  assert.ok(sfnt.advance(gid) > 0);
});

test('load (a Promise) returns the same bytes as loadSync for every style', async () => {
  for (const f of Builtin.FONTS) {
    const bytes = await Builtin.load(f.id);
    const sync = Builtin.loadSync(f.id);
    assert.equal(bytes.length, f.bytes);
    assert.deepEqual(Array.from(bytes.slice(0, 64)), Array.from(sync.slice(0, 64)));
    const sfnt = Sfnt.parse(bytes);
    assert.equal(sfnt.family, 'Hack');
    assert.equal(sfnt.style, f.style);
  }
});

test('decode reads base64; an unknown id is rejected', async () => {
  assert.deepEqual(Array.from(Builtin.decode('QUJD')), [65, 66, 67]);
  await assert.rejects(Builtin.load('nope'));
  assert.throws(() => Builtin.loadSync('nope'));
});
