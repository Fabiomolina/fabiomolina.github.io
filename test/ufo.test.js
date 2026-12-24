'use strict';
/* Build 22: UFO (Unified Font Object) packages (js/ufo.js) from FontForge. */
const test = require('node:test');
const assert = require('node:assert/strict');
const U = require('../js/ufo.js');
const Zip = require('../js/zip.js');
const Model = require('../js/model.js');

function demoFont() {
  const font = Model.createFont({ family: 'Demo Sans', style: 'Regular' });
  font.designer = 'A. Designer';
  font.licence = 'OFL 1.1 & more <text>';
  font.meta.note = 'A note';
  // A: square, clockwise from the bottom left, drawn with lines
  font.glyphs.A.contours = [[
    { x: 60, y: 0, on: true }, { x: 60, y: 700, on: true }, { x: 540, y: 700, on: true }, { x: 540, y: 0, on: true }
  ]];
  // O: a quadratic circle: four on-curve points with off-curve controls between
  font.glyphs.O.contours = [[
    { x: 300, y: 0, on: true }, { x: 135, y: 0, on: false }, { x: 0, y: 135, on: false }, { x: 0, y: 300, on: true },
    { x: 0, y: 465, on: false }, { x: 135, y: 600, on: false }, { x: 300, y: 600, on: true },
    { x: 465, y: 600, on: false }, { x: 600, y: 465, on: false }, { x: 600, y: 300, on: true },
    { x: 600, y: 135, on: false }, { x: 465, y: 0, on: false }
  ]];
  // C: a contour that starts with an off-curve point
  font.glyphs.C.contours = [[
    { x: 200, y: 600, on: false }, { x: 500, y: 600, on: true }, { x: 500, y: 500, on: true }, { x: 250, y: 520, on: false }
  ]];
  font.kerning = [{ left: 'A', right: 'O', value: -40 }, { left: 'O', right: 'A', value: -25 }];
  return Model.cleanFont(font);
}

test('plist: writes XML plists and reads every value back', () => {
  const value = {
    creator: 'org.xoxide101.fontcraft',
    formatVersion: 3,
    familyName: 'A & B <Font> "quoted" \u00c9',
    unitsPerEm: 1000,
    real: 0.5,
    yes: true,
    no: false,
    list: [1, 'two', [3]],
    empty: {},
    none: []
  };
  const text = U.plist(value);
  assert.ok(text.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist'));
  assert.ok(text.indexOf('<key>familyName</key>') > 0);
  assert.ok(text.indexOf('A &amp; B &lt;Font&gt; &quot;quoted&quot; \u00c9') > 0);
  assert.deepEqual(U.parsePlist(text), value);
  assert.equal(U.parsePlist('<plist version="1.0"><string>x</string></plist>'), 'x');
  assert.equal(U.parsePlist(U.plist(true)), true);
  assert.deepEqual(U.parsePlist('<?xml version="1.0"?>\n<!-- c -->\n<plist version="1.0"><dict/></plist>'), {});
  assert.equal(U.parsePlist('<?xml version="1.0"?><plist version="1.0"><integer>-12</integer></plist>'), -12);
  assert.throws(() => U.parsePlist('not xml'), /expected a tag|no <plist>/);
  assert.throws(() => U.parsePlist('<plist><dict><string>x</string></dict></plist>'), /needs a key/);
  assert.throws(() => U.parsePlist('<plist><dict><key>a</key></dict></plist>'), /unknown element <\/dict>/);
  assert.throws(() => U.parsePlist('<plist><integer>abc</integer></plist>'), /bad integer/);
  assert.throws(() => U.parsePlist('<plist><thing/></plist>'), /unknown element/);
  assert.equal(U.xmlEscape('a&b<c>"d"\'e\''), 'a&amp;b&lt;c&gt;&quot;d&quot;&apos;e&apos;');
});

test('contourPoints: line and qcurve points of a closed contour, no move point', () => {
  // Square: starts at an on-curve point whose previous point is on-curve: line.
  assert.deepEqual(U.contourPoints([{ x: 0, y: 0, on: true }, { x: 0, y: 10, on: true }, { x: 10, y: 10, on: true }]), [
    { x: 0, y: 0, type: 'line' }, { x: 0, y: 10, type: 'line' }, { x: 10, y: 10, type: 'line' }
  ]);
  // Starts with an off-curve point: the contour starts at the next on-curve point.
  const q = U.contourPoints([{ x: 5, y: 0, on: false }, { x: 10, y: 5, on: true }, { x: 5, y: 10, on: true }]);
  assert.deepEqual(q, [{ x: 10, y: 5, type: 'qcurve' }, { x: 5, y: 10, type: 'line' }, { x: 5, y: 0, type: 'offcurve' }]);
  // All off-curve: all offcurve points (a quadratic contour by the spec).
  assert.deepEqual(U.contourPoints([{ x: 1, y: 2, on: false }, { x: 3, y: 4, on: false }]), [
    { x: 1, y: 2, type: 'offcurve' }, { x: 3, y: 4, type: 'offcurve' }
  ]);
  assert.deepEqual(U.contourPoints([]), []);
  assert.deepEqual(U.contourPoints(null), []);
  // Every point has a type; none is move.
  const points = U.contourPoints(demoFont().glyphs.O.contours[0]);
  assert.equal(points.length, 12);
  assert.equal(points.filter((p) => p.type === 'qcurve').length, 4);
  assert.equal(points.filter((p) => p.type === 'offcurve').length, 8);
  assert.equal(points.some((p) => p.type === 'move'), false);
  assert.equal(points[0].type, 'qcurve', 'O starts at an on-curve point whose previous point is off-curve');
});

test('glif and parseGlif: a glyph goes to text and back with the same nodes', () => {
  const font = demoFont();
  for (const key of ['A', 'O', 'C', 'space']) {
    const g = font.glyphs[key];
    const text = U.glif(g);
    assert.ok(text.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<glyph name="' + key + '" format="2">\n'));
    assert.ok(text.indexOf('<advance width="' + g.advance + '"/>') > 0);
    if (g.cp !== null) assert.ok(text.indexOf('<unicode hex="' + g.cp.toString(16).toUpperCase().padStart(4, '0') + '"/>') > 0);
    const back = U.parseGlif(text);
    assert.equal(back.name, key);
    assert.equal(back.advance, g.advance);
    assert.deepEqual(back.unicodes, g.cp === null ? [] : [g.cp]);
    assert.equal(back.contours.length, g.contours.length);
    for (let c = 0; c < g.contours.length; c++) {
      assert.equal(back.contours[c].length, g.contours[c].length, key + ' contour ' + c + ' node count');
      // Same cyclic contour: rotating is allowed, compare the sorted points.
      const sort = (nodes) => nodes.map((n) => [n.x, n.y, n.on]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || Number(a[2]) - Number(b[2]));
      assert.deepEqual(sort(back.contours[c]), sort(g.contours[c]), key + ' contour ' + c);
    }
  }
  const notdef = U.glif(font.glyphs.notdef);
  assert.ok(notdef.indexOf('<unicode') < 0);
  assert.ok(notdef.indexOf('<outline>') < 0);
  assert.throws(() => U.parseGlif('no glyph here'), /no <glyph> element/);
});

test('parseGlif: errors and components', () => {
  assert.throws(() => U.parseGlif('<not-a-glyph/>'), /no <glyph> element/);
  const withComp = U.parseGlif('<glyph name="Aacute" format="2"><advance width="600"/><unicode hex="00C1"/><outline><component base="A"/><component base="acute" xOffset="10"/><contour><point x="0" y="0" type="line"/><point x="10" y="0" type="line"/></contour></outline></glyph>');
  assert.equal(withComp.components, 2);
  assert.equal(withComp.contours.length, 1);
  assert.equal(withComp.unicodes[0], 0x00c1);
  // Bad points are skipped; a missing advance or type uses the defaults.
  const odd = U.parseGlif('<glyph name="x"><outline><contour><point x="bad" y="1"/><point x="3" y="4" type="line"/><point x="7" y="4" type="line"/></contour></outline></glyph>');
  assert.equal(odd.advance, 0);
  assert.deepEqual(odd.contours[0], [{ x: 3, y: 4, on: true }, { x: 7, y: 4, on: true }]);
});

test('cubic curves from FontForge become two quadratic segments', () => {
  // A cubic that is a degree-elevated quadratic: the two halves are exact.
  const p0 = { x: 0, y: 0 }, q = { x: 300, y: 500 }, p3 = { x: 600, y: 0 };
  const c1 = { x: p0.x + (2 / 3) * (q.x - p0.x), y: p0.y + (2 / 3) * (q.y - p0.y) };
  const c2 = { x: p3.x + (2 / 3) * (q.x - p3.x), y: p3.y + (2 / 3) * (q.y - p3.y) };
  const nodes = U.cubicNodes(p0, c1, c2, p3);
  assert.equal(nodes.length, 4);
  assert.deepEqual(nodes.map((n) => n.on), [false, true, false, true]);
  assert.deepEqual([nodes[1].x, nodes[1].y], [300, 250], 'middle point of the quadratic: (p0 + 2q + p3) / 4');
  assert.deepEqual(nodes[3], { x: 600, y: 0, on: true });
  // Every point of the two quadratics is on the cubic (within a unit).
  const cubic = (t) => {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p3.y
    };
  };
  const quad = (a, k, b, t) => ({
    x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * k.x + t * t * b.x,
    y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * k.y + t * t * b.y
  });
  for (const t of [0.1, 0.25, 0.4]) {
    const got = quad(p0, nodes[0], nodes[1], t * 2);
    const want = cubic(t);
    assert.ok(Math.abs(got.x - want.x) < 2 && Math.abs(got.y - want.y) < 2, 'first half at ' + t);
  }
  for (const t of [0.1, 0.25, 0.4]) {
    const got = quad(nodes[1], nodes[2], p3, t * 2);
    const want = cubic(0.5 + t);
    assert.ok(Math.abs(got.x - want.x) < 2 && Math.abs(got.y - want.y) < 2, 'second half at ' + t);
  }
  // A GLIF cubic contour (what FontForge writes) reads as quadratic nodes.
  // Two cubic segments: (300, 0) -> (0, 300) and (0, 300) -> (300, 0).
  const glif = '<glyph name="o" format="2"><advance width="600"/><unicode hex="006F"/><outline><contour>' +
    '<point x="300" y="0" type="curve"/>' +
    '<point x="165" y="0"/><point x="0" y="165"/>' +
    '<point x="0" y="300" type="curve"/>' +
    '<point x="0" y="435"/><point x="300" y="300"/>' +
    '</contour></outline></glyph>';
  const g = U.parseGlif(glif);
  assert.equal(g.contours.length, 1);
  const cnodes = g.contours[0];
  assert.equal(cnodes.length, 8, 'each cubic becomes an off-curve, an on-curve, an off-curve and an on-curve point');
  assert.deepEqual(cnodes.map((n) => n.on), [true, false, true, false, true, false, true, false]);
  assert.deepEqual([cnodes[0].x, cnodes[0].y], [300, 0], 'the contour starts at an on-curve point');
  assert.deepEqual([cnodes[4].x, cnodes[4].y], [0, 300], 'the two cubics meet at (0, 300)');
  // The quadratics stay close to the cubics: the middle on-curve point of
  // the segment is near the cubic at its middle (t = 0.5).
  const cubicAt = (t, a, b, c, d) => {
    const u = 1 - t;
    return { x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x, y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y };
  };
  const want = cubicAt(0.5, { x: 300, y: 0 }, { x: 165, y: 0 }, { x: 0, y: 165 }, { x: 0, y: 300 });
  assert.ok(Math.abs(cnodes[2].x - want.x) < 3 && Math.abs(cnodes[2].y - want.y) < 3, 'on the cubic: ' + JSON.stringify([cnodes[2], want]));
  // The same contour written out and read again is stable.
  const back = U.parseGlif(U.glif({ name: 'o', cp: 0x6f, advance: 600, contours: [cnodes] }));
  assert.equal(back.contours[0].length, 8);
  assert.deepEqual(back.contours[0].map((n) => [n.x, n.y, n.on]), cnodes.map((n) => [n.x, n.y, n.on]));
});

test('fileName: safe GLIF file names, with a suffix for a clash', () => {
  assert.equal(U.fileName('A', {}), 'A.glif');
  assert.equal(U.fileName('zero', {}), 'zero.glif');
  assert.equal(U.fileName('uni00E9', {}), 'uni00E9.glif');
  assert.equal(U.fileName('a b/c', {}), 'a_b_c.glif');
  assert.equal(U.fileName('', {}), 'glyph.glif');
  assert.equal(U.fileName('..', {}), 'glyph.glif');
  const used = {};
  assert.equal(U.fileName('A', used), 'A.glif');
  assert.equal(U.fileName('A', used), 'A_2.glif');
  assert.equal(U.fileName('a', used), 'a_3.glif');
  assert.equal(U.fileName('A.glif', {}), 'A.glif.glif');
});

test('toFiles: the UFO 3 files of a FontCraft font', () => {
  const font = demoFont();
  const files = U.toFiles(font);
  const names = Object.keys(files);
  for (const want of ['metainfo.plist', 'fontinfo.plist', 'lib.plist', 'layercontents.plist', 'glyphs/contents.plist', 'kerning.plist']) {
    assert.ok(names.indexOf(want) >= 0, 'has ' + want);
  }
  const meta = U.parsePlist(files['metainfo.plist']);
  assert.deepEqual(meta, { creator: 'org.xoxide101.fontcraft', formatVersion: 3 });
  const info = U.parsePlist(files['fontinfo.plist']);
  assert.equal(info.familyName, 'Demo Sans');
  assert.equal(info.styleName, 'Regular');
  assert.equal(info.unitsPerEm, 1000);
  assert.equal(info.ascender, 800);
  assert.equal(info.descender, -200);
  assert.equal(info.xHeight, 500);
  assert.equal(info.capHeight, 700);
  assert.equal(info.openTypeNameDesigner, 'A. Designer');
  assert.equal(info.copyright, 'OFL 1.1 & more <text>');
  assert.equal(info.note, 'A note');
  assert.deepEqual(U.parsePlist(files['layercontents.plist']), [['public.default', 'glyphs']]);
  const order = U.parsePlist(files['lib.plist'])['public.glyphOrder'];
  assert.deepEqual(order, Object.keys(font.glyphs));
  const contents = U.parsePlist(files['glyphs/contents.plist']);
  assert.equal(contents.A, 'A.glif');
  assert.equal(contents.space, 'space.glif');
  const glifFiles = names.filter((n) => n.endsWith('.glif'));
  assert.equal(glifFiles.length, Object.keys(font.glyphs).length, 'one .glif per glyph');
  assert.ok(files['glyphs/A.glif'].indexOf('<glyph name="A" format="2">') > 0);
  assert.ok(files['glyphs/A.glif'].indexOf('type="line"') > 0);
  assert.ok(files['glyphs/O.glif'].indexOf('type="qcurve"') > 0);
  assert.ok(files['glyphs/space.glif'].indexOf('<unicode hex="0020"/>') > 0);
  assert.deepEqual(U.parsePlist(files['kerning.plist']), { A: { O: -40 }, O: { A: -25 } });
  // A folder at the start of every path, and no kerning.plist without pairs.
  const wrapped = U.toFiles(font, { folder: 'demo.ufo/' });
  assert.ok(Object.keys(wrapped).every((n) => n.startsWith('demo.ufo/')));
  assert.equal(Object.keys(wrapped).length, names.length);
  assert.ok(!Object.keys(wrapped).some((n) => n.startsWith('demo.ufo/demo.ufo')));
  font.kerning = [];
  assert.equal(U.toFiles(font)['kerning.plist'], undefined);
});

test('fromFiles: a UFO package reads back to the same font', () => {
  const font = demoFont();
  const files = U.toFiles(font);
  const got = U.fromFiles(files);
  assert.equal(got.formatVersion, 3);
  assert.equal(got.creator, 'org.xoxide101.fontcraft');
  const back = got.font;
  assert.equal(back.family, 'Demo Sans');
  assert.equal(back.style, 'Regular');
  assert.equal(back.designer, 'A. Designer');
  assert.equal(back.licence, 'OFL 1.1 & more <text>');
  assert.equal(back.meta.note, 'A note');
  assert.equal(back.unitsPerEm, 1000);
  assert.equal(back.ascender, 800);
  assert.equal(back.descender, -200);
  assert.equal(back.xHeight, 500);
  assert.equal(back.capHeight, 700);
  assert.deepEqual(Object.keys(back.glyphs), Object.keys(font.glyphs));
  assert.deepEqual(back.kerning, [{ left: 'A', right: 'O', value: -40 }, { left: 'O', right: 'A', value: -25 }]);
  const sort = (nodes) => nodes.map((n) => [n.x, n.y, n.on]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || Number(a[2]) - Number(b[2]));
  for (const key of ['A', 'O', 'C']) {
    assert.equal(back.glyphs[key].cp, font.glyphs[key].cp);
    assert.equal(back.glyphs[key].advance, font.glyphs[key].advance);
    assert.equal(back.glyphs[key].contours.length, font.glyphs[key].contours.length, key + ' contours');
    for (let c = 0; c < font.glyphs[key].contours.length; c++) {
      assert.deepEqual(sort(back.glyphs[key].contours[c]), sort(font.glyphs[key].contours[c]), key + ' contour ' + c);
    }
  }
  assert.equal(got.stats.glyphs, Object.keys(font.glyphs).length - 1);
  assert.equal(got.stats.noUnicode, 1, 'notdef has no Unicode value');
  assert.equal(got.stats.unreadable, 0);
  assert.equal(got.stats.components, 0);
  // Bytes values and a .ufo folder at the start of every path also read.
  const enc = new TextEncoder();
  const wrapped = {};
  Object.keys(files).forEach((k) => { wrapped['Demo.ufo/' + k] = enc.encode(files[k]); });
  const got2 = U.fromFiles(wrapped);
  assert.equal(got2.font.family, 'Demo Sans');
  assert.equal(got2.font.glyphs.O.contours[0].length, font.glyphs.O.contours[0].length);
});

test('fromFiles: glyphs without Unicode, unreadable files, components and duplicate code points are counted', () => {
  const mk = (extra) => Object.assign({
    'metainfo.plist': U.plist({ creator: 'test', formatVersion: 3 }),
    'fontinfo.plist': U.plist({ familyName: 'Tiny', styleName: 'Bold', unitsPerEm: 2048 }),
    'glyphs/contents.plist': U.plist({ notdef: 'notdef.glif', A: 'A.glif', Adup: 'Adup.glif', space: 'space.glif', acute: 'acute.glif', broken: 'broken.glif', 'Aacute': 'Aacute.glif' })
  }, extra || {});
  const glifA = (cp) => '<glyph name="A" format="2"><advance width="1200"/><unicode hex="' + cp + '"/><outline><contour><point x="0" y="0" type="line"/><point x="100" y="0" type="line"/></contour></outline></glyph>';
  const files = mk({
    'glyphs/notdef.glif': '<glyph name="notdef" format="2"><advance width="600"/></glyph>',
    'glyphs/A.glif': glifA('0041'),
    'glyphs/Adup.glif': glifA('0041'),
    'glyphs/space.glif': '<glyph name="space" format="2"><advance width="600"/><unicode hex="0020"/></glyph>',
    'glyphs/acute.glif': '<glyph name="acute" format="2"><advance width="300"/><outline><contour><point x="0" y="0" type="line"/><point x="50" y="0" type="line"/></contour></outline></glyph>',
    'glyphs/broken.glif': '<glyph name="broken"',
    'glyphs/Aacute.glif': '<glyph name="Aacute" format="2"><advance width="1200"/><unicode hex="00C1"/><outline><component base="A"/><contour><point x="0" y="0" type="line"/><point x="60" y="0" type="line"/><point x="60" y="60" type="line"/></contour></outline></glyph>'
  });
  const got = U.fromFiles(files);
  const f = got.font;
  assert.equal(f.family, 'Tiny');
  assert.equal(f.style, 'Bold');
  assert.equal(f.unitsPerEm, 2048);
  assert.equal(f.ascender, 800 > 2048 ? 2048 : 800, 'default metrics when fontinfo has none');
  assert.deepEqual(Object.keys(f.glyphs).sort(), ['A', 'notdef', 'space', 'uni00C1'], 'names use the FontCraft naming of code points');
  assert.equal(f.glyphs.A.advance, 1200);
  assert.equal(got.stats.glyphs, 3);
  assert.equal(got.stats.noUnicode, 2, 'notdef and acute have no Unicode value');
  assert.equal(got.stats.unreadable, 1, 'broken.glif');
  assert.equal(got.stats.components, 1);
  assert.equal(got.stats.skipped, 1, 'the second glyph with U+0041');
});

test('fromFiles: a file set that is not a UFO, a new format version or a bad plist gives a clear error', () => {
  assert.throws(() => U.fromFiles({}), /not a UFO package: there is no metainfo\.plist/);
  assert.throws(() => U.fromFiles(null), /not a UFO package/);
  assert.throws(() => U.fromFiles({ 'a.txt': 'hello' }), /not a UFO package/);
  assert.throws(() => U.fromFiles({ 'metainfo.plist': U.plist({ creator: 'x', formatVersion: 4 }) }), /format version 4; FontCraft reads UFO 1, 2 and 3/);
  assert.throws(() => U.fromFiles({ 'metainfo.plist': U.plist({ creator: 'x' }) }), /no format version/);
  assert.throws(() => U.fromFiles({ 'metainfo.plist': '<plist><dict>' }), /metainfo\.plist could not be read/);
  assert.throws(() => U.fromFiles({ 'metainfo.plist': U.plist({ formatVersion: 2 }), 'fontinfo.plist': '<plist><thing/></plist>' }), /fontinfo\.plist could not be read \(unknown element/);
  assert.throws(() => U.fromFiles({ 'metainfo.plist': U.plist({ formatVersion: 2 }), 'glyphs/contents.plist': '<plist><dict><key>a</key></dict></plist>' }), /glyphs\/contents\.plist could not be read/);
  assert.throws(() => U.fromFiles({ 'metainfo.plist': U.plist({ formatVersion: 2 }), 'fontinfo.plist': U.plist({ familyName: 'No Glyphs' }) }), /no glyph with a Unicode value/);
  // UFO 2 reads too, with a glyph and no lib.plist.
  const old = U.fromFiles({
    'x.ufo/metainfo.plist': U.plist({ creator: 'old', formatVersion: 2 }),
    'x.ufo/glyphs/contents.plist': U.plist({ B: 'B.glif' }),
    'x.ufo/glyphs/B.glif': '<glyph name="B" format="1"><advance width="600"/><unicode hex="0042"/></glyph>'
  });
  assert.equal(old.formatVersion, 2);
  assert.deepEqual(Object.keys(old.font.glyphs).sort(), ['B', 'notdef']);
});

test('zipOf and fromZip: a stored zip of a UFO package reads back; other zips give a message', () => {
  const font = demoFont();
  const bytes = U.zipOf(font, { folder: 'demo.ufo' });
  const zip = Zip.readZip(bytes);
  assert.ok(zip.names.indexOf('demo.ufo/metainfo.plist') >= 0);
  assert.ok(zip.names.indexOf('demo.ufo/glyphs/A.glif') >= 0);
  assert.equal(U.looksLikeUFO(zip.names), true);
  const got = U.fromZip(bytes);
  assert.equal(got.font.family, 'Demo Sans');
  assert.equal(got.font.glyphs.O.contours[0].length, font.glyphs.O.contours[0].length, 'the contour keeps its 12 points and starts at an on-curve point');
  assert.equal(got.font.glyphs.O.contours[0][0].on, true);
  assert.equal(got.font.glyphs.C.contours[0].length, font.glyphs.C.contours[0].length);
  assert.deepEqual(got.font.kerning, font.kerning);
  // A stored zip of other files is not a UFO.
  const other = Zip.buildZip([{ name: 'readme.txt', data: 'hi' }]);
  assert.equal(U.looksLikeUFO(Zip.readZip(other).names), false);
  assert.throws(() => U.fromZip(other), /not a UFO package/);
  assert.throws(() => U.fromZip(new Uint8Array(5)), /not a zip file: too short/);
});
