'use strict';
/* Build 24: pictures to glyphs (js/imgfont.js) with the Image Trace engine. */
const test = require('node:test');
const assert = require('node:assert/strict');
const ImgFont = require('../js/imgfont.js');
const Unicode = require('../js/unicode.js');
const Trace = require('../js/trace.js');
const Model = require('../js/model.js');
const TTF = require('../js/ttf.js');
const Sfnt = require('../js/sfnt.js');
const Curve = require('../js/curve.js');
const Vector = require('../js/vector.js');

/* A white RGBA picture; `ink(x, y)` true means a black pixel. */
function picture(W, H, ink) {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = (y * W + x) * 4;
      const dark = ink(x, y);
      data[p] = data[p + 1] = data[p + 2] = dark ? 0 : 255;
      data[p + 3] = 255;
    }
  }
  return { width: W, height: H, data: data };
}

/* The placement rule of the Image Trace panel, copied for the test: fit the
 * picture across the advance width and from the baseline to the cap height. */
function placeFor(font, cp, w, h) {
  const adv = Model.defaultAdvance(cp);
  const cap = font.capHeight;
  const k = Math.min(adv / w, cap / h);
  return { x: (adv - w * k) / 2, y: (cap - h * k) / 2, width: w * k, height: h * k };
}

test('isImage and stemOf read picture file names', () => {
  for (const n of ['a.png', 'A.PNG', 'b.jpg', 'c.jpeg', 'd.webp', 'e.gif', 'f.svg', 'g.bmp', 'dir/sub/h.png']) {
    assert.equal(ImgFont.isImage(n), true, n);
  }
  for (const n of ['a.txt', 'font.ttf', 'a.png.txt', 'png', '', null, undefined, 'a.heic']) {
    assert.equal(ImgFont.isImage(n), false, String(n));
  }
  assert.equal(ImgFont.stemOf('C:\\pics\\U+2701.PNG'), 'U+2701');
  assert.equal(ImgFont.stemOf('dir/2701.png'), '2701');
  assert.equal(ImgFont.stemOf('home'), 'home');
});

test('cpFromName reads the character a picture file name stands for', () => {
  const cases = [
    ['A.png', 0x41], ['z.PNG', 0x7A], ['0.png', 0x30], ['-.png', 0x2D],
    ['\u2701.png', 0x2701], ['\u2702.svg', 0x2702], ['\u{1F600}.png', 0x1F600], ['\u2764.webp', 0x2764],
    ['2701.png', 0x2701], ['E000.png', 0xE000], ['0041.png', 0x41], ['1F600.png', 0x1F600],
    ['10FFFD.png', 0x10FFFD], ['U+2701.png', 0x2701], ['u+2701.PNG', 0x2701], ['U+1F600.png', 0x1F600],
    ['0x2701.png', 0x2701], ['&#x2702;.png', 0x2702], ['#x2702.png', 0x2702],
    ['uni2701.png', 0x2701], ['uniE000.png', 0xE000], ['u2701.png', 0x2701], ['u1F600.png', 0x1F600],
    ['u10FFFD.png', 0x10FFFD], ['pics/dir/\u2701.png', 0x2701], ['  U+2764  .png', 0x2764]
  ];
  for (const [name, cp] of cases) assert.equal(ImgFont.cpFromName(name), cp, name + ' = ' + Unicode.label(cp));
});

test('cpFromName leaves names without a clear character alone', () => {
  for (const name of ['home.png', 'logo-2.png', 'AB.png', '123.png', '1F.png', 'U+110000.png', 'u+D800.png', 'D800.png',
    'U+ZZZZ.png', '#x.png', 'uni.png', 'uni270.png', 'uni27011.png', 'photo.JPG', '.png', '', null, undefined, 'con.png']) {
    assert.equal(ImgFont.cpFromName(name), null, String(name));
  }
});

test('plan says what happens to each picture', () => {
  const entries = [
    { key: 0, cp: 0x2701 }, // new
    { key: 1, cp: 0x2702 }, // empty glyph in the font
    { key: 2, cp: 0x2703 }, // has outlines, Replace off
    { key: 3, cp: null },    // no character
    { key: 4, cp: 0x2701 },  // same character as key 0
    { key: 5, cp: 0x2704 },  // new, but the font is full
    { key: 6, cp: 0x2705 },  // new, but the font is full
    { key: 7, cp: 0x1F600 }, // new, astral
    { key: 8, cp: 0x110000 }, // not a code point
    { key: 9, cp: 0xD800 }    // a surrogate
  ];
  const opts = {
    hasGlyph: (cp) => cp === 0x2702 || cp === 0x2703,
    hasOutline: (cp) => cp === 0x2703,
    replace: false,
    free: 2
  };
  const rows = ImgFont.plan(entries, opts);
  assert.deepEqual(rows.map((r) => r.key), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(rows.map((r) => r.state), ['add', 'fill', 'skip', 'nopick', 'dup', 'add', 'full', 'full', 'nopick', 'nopick']);
  assert.equal(rows[3].cp, null);
  assert.equal(rows[7].cp, 0x1F600);
  assert.equal(rows[6].state, 'full');
  assert.equal(rows[7].state, 'full');
  assert.deepEqual(ImgFont.summary(rows), { total: 10, add: 2, fill: 1, replace: 0, skip: 1, dup: 1, nopick: 3, full: 2, writes: 3 });
  assert.equal(rows.filter((r) => r.state === 'full').map((r) => r.key).join(','), '6,7');
  assert.equal(ImgFont.writable('add'), true);
  assert.equal(ImgFont.writable('fill'), true);
  assert.equal(ImgFont.writable('replace'), true);
  assert.equal(ImgFont.writable('skip'), false);
  assert.equal(ImgFont.writable('full'), false);
  assert.equal(ImgFont.writable('dup'), false);
  assert.equal(ImgFont.writable('nopick'), false);

  /* With Replace on, a glyph with outlines is written again and a filled
   * glyph keeps its place: both count as writes, and no slot is used. */
  const on = ImgFont.plan(entries.slice(0, 3), { hasGlyph: opts.hasGlyph, hasOutline: opts.hasOutline, replace: true, free: 0 });
  assert.deepEqual(on.map((r) => r.state), ['full', 'fill', 'replace']);
  assert.equal(ImgFont.summary(on).writes, 2);

  /* No glyph functions: everything is new until the slots run out. */
  const bare = ImgFont.plan([{ key: 'a', cp: 0x41 }, { key: 'b', cp: 0x42 }], { free: 1 });
  assert.deepEqual(bare.map((r) => r.state), ['add', 'full']);
  assert.deepEqual(ImgFont.plan(null, {}), []);
  assert.deepEqual(ImgFont.summary(null).total, 0);
});

test('sheet cuts a picture into cells, row by row, from the first character', () => {
  const cut = ImgFont.sheet(2, 3, 0x1F600);
  assert.equal(cut.rows, 2);
  assert.equal(cut.cols, 3);
  assert.deepEqual(cut.cells.map((c) => [c.row, c.col, c.cp]), [
    [0, 0, 0x1F600], [0, 1, 0x1F601], [0, 2, 0x1F602],
    [1, 0, 0x1F603], [1, 1, 0x1F604], [1, 2, 0x1F605]
  ]);
  /* Dingbats: the block is 192 cells, 12 × 16. */
  const ding = ImgFont.sheet(12, 16, 0x2700);
  assert.equal(ding.cells.length, 192);
  assert.equal(ding.cells[0].cp, 0x2700);
  assert.equal(ding.cells[191].cp, 0x27BF);
  /* Over the surrogate gap: no cell gets a surrogate. */
  assert.deepEqual(ImgFont.sheet(1, 3, 0xD7FF).cells.map((c) => c.cp), [0xD7FF, 0xE000, 0xE001]);
  /* Past the last code point the cells have no character. */
  assert.deepEqual(ImgFont.sheet(1, 3, 0x10FFFE).cells.map((c) => c.cp), [0x10FFFE, 0x10FFFF, null]);
  /* A missing or bad first character leaves every cell empty. */
  assert.deepEqual(ImgFont.sheet(1, 2, null).cells.map((c) => c.cp), [null, null]);
  assert.deepEqual(ImgFont.sheet(1, 2, 0x110000).cells.map((c) => c.cp), [null, null]);
  /* Rows and columns are kept in 1..64. */
  assert.equal(ImgFont.sheet(0, 0, 0x41).rows, 1);
  assert.equal(ImgFont.sheet(0, 0, 0x41).cols, 1);
  assert.equal(ImgFont.sheet(999, 999, 0x41).rows, 64);
  assert.equal(ImgFont.sheet(999, 999, 0x41).cols, 64);
  assert.equal(ImgFont.sheet(999, 999, 0x41).cells.length, 4096);
});

test('a picture becomes a glyph outline, then a TrueType font, then a UFO package', () => {
  const font = Model.createFont({ family: 'Traced Symbols', style: 'Regular' });
  const preset = Trace.presetSettings('technical-drawing');
  /* Three pictures: a square, a ring and a cross, named as picture files. */
  const pics = [
    { name: '2701.png', cp: ImgFont.cpFromName('2701.png'), ink: (x, y, W, H) => x >= 10 && x < W - 10 && y >= 10 && y < H - 10 },
    { name: 'u1F600.png', cp: ImgFont.cpFromName('u1F600.png'), ink: (x, y, W, H) => {
      const dx = x - W / 2 + 0.5, dy = y - H / 2 + 0.5;
      const r = Math.sqrt(dx * dx + dy * dy);
      return r > 8 && r < 18;
    } },
    { name: '\u2764.png', cp: ImgFont.cpFromName('\u2764.png'), ink: (x, y, W, H) => Math.abs(x - W / 2) < 4 || Math.abs(y - H / 2) < 4 }
  ];
  const rows = ImgFont.plan(pics.map((p, i) => ({ key: i, cp: p.cp })), { free: 100 });
  assert.deepEqual(rows.map((r) => r.state), ['add', 'add', 'add']);
  let total = 0;
  pics.forEach((p, i) => {
    const img = picture(48, 48, (x, y) => p.ink(x, y, 48, 48));
    const res = Trace.trace(img, placeFor(font, rows[i].cp, 48, 48), preset);
    assert.ok(res.contours.length >= 1, p.name + ' has outlines');
    total += res.anchors;
    const g = Model.addGlyph(font, rows[i].cp);
    g.contours = res.contours;
  });
  assert.ok(total > 12);

  const sfnt = Sfnt.parse(TTF.buildTTF(font, { now: new Date(0) }));
  assert.equal(sfnt.cmap.format, 12);
  for (const p of pics) {
    const gid = sfnt.gidForCp(p.cp);
    assert.ok(gid > 0, p.name);
    const contours = sfnt.contours(gid);
    assert.ok(contours.length >= 1, p.name + ' kept its outlines');
    const area = Math.abs(Vector.signedArea(Curve.flattenRing(contours[0], 0.1)));
    assert.ok(area > 10000, p.name + ' covers a real area (' + Math.round(area) + ')');
  }
  /* The glyphs sit inside the picture placement: 0..600 across, 0..700 up. */
  const box = Model.glyphBounds(Model.glyphFor(font, 0x2701));
  assert.ok(box.xMin >= 0 && box.xMax <= 600 && box.yMin >= 0 && box.yMax <= 700, JSON.stringify(box));

  const files = require('../js/ufo.js').toFiles(font);
  assert.ok(files['glyphs/uni2701.glif'] && files['glyphs/u1F600.glif'] && files['glyphs/uni2764.glif']);
  const back = require('../js/ufo.js').fromFiles(files).font;
  for (const p of pics) assert.equal(Model.glyphFor(back, p.cp).contours.length >= 1, true, p.name);
});

test('a sheet picture gives each cell its character', () => {
  const font = Model.createFont({ family: 'Sheet Font', style: 'Regular' });
  const rowsN = 2, cols = 3, cell = 32;
  const W = cols * cell, H = rowsN * cell;
  /* Every cell holds a different bar count: 1, 2, 3, 4, 5, 6 bars. */
  const bars = [[0], [0, 1], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]];
  const sheetPic = picture(W, H, (x, y) => {
    const c = Math.floor(x / cell), r = Math.floor(y / cell);
    const i = r * cols + c;
    const lx = x - c * cell;
    const slot = Math.floor((lx - 4) / 4);
    return lx >= 4 && lx < 4 + 6 * 4 && slot >= 0 && slot < bars[i].length && (lx - 4) % 4 < 2 && y - r * cell >= 5 && y - r * cell < cell - 5;
  });
  const cut = ImgFont.sheet(rowsN, cols, 0x2705);
  const rows = ImgFont.plan(cut.cells.map((c, i) => ({ key: i, cp: c.cp })), { free: 10 });
  assert.deepEqual(rows.map((r) => r.state), ['add', 'add', 'add', 'add', 'add', 'add']);
  const preset = Trace.presetSettings('technical-drawing');
  const areas = [];
  rows.forEach((row, i) => {
    const c = cut.cells[i];
    /* Crop the cell from the sheet picture, as the app does. */
    const x0 = Math.round(c.col * W / cols), x1 = Math.round((c.col + 1) * W / cols);
    const y0 = Math.round(c.row * H / rowsN), y1 = Math.round((c.row + 1) * H / rowsN);
    const cw = x1 - x0, ch = y1 - y0;
    const data = new Uint8ClampedArray(cw * ch * 4);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const src = ((y0 + y) * W + (x0 + x)) * 4, dst = (y * cw + x) * 4;
        data[dst] = data[dst + 1] = data[dst + 2] = sheetPic.data[src];
        data[dst + 3] = 255;
      }
    }
    const res = Trace.trace({ width: cw, height: ch, data: data }, placeFor(font, row.cp, cw, ch), preset);
    assert.equal(res.contours.length, bars[i].length, 'bar ' + i + ' count');
    const g = Model.addGlyph(font, row.cp);
    g.contours = res.contours;
    areas.push(res.contours.reduce((n, ct) => n + Math.abs(Vector.signedArea(Curve.flattenRing(ct, 0.1))), 0));
  });
  /* More bars, more ink: the cells map to the right characters in order. */
  for (let i = 1; i < areas.length; i++) assert.ok(areas[i] > areas[i - 1], 'cell ' + i + ' has more ink than cell ' + (i - 1));
  const sfnt = Sfnt.parse(TTF.buildTTF(font, { now: new Date(0) }));
  /* All six cells are in the BMP: a format 4 cmap is enough. */
  assert.equal(sfnt.cmap.format, 4);
  for (const c of cut.cells) assert.ok(sfnt.gidForCp(c.cp) > 0, 'U+' + c.cp.toString(16));
  assert.ok(!sfnt.gidForCp(0x270B), 'the character after the last cell is not in the font');
});
