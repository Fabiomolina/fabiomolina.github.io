/* FontCraft — pictures to glyphs (js/imgfont.js).
 *
 * The rules behind the "Image to font" dialog: which files are pictures, the
 * character a picture file name stands for, the plan for each picture (new
 * glyph, fill an empty glyph, replace outlines, keep, left out), the cells of
 * one sheet picture, and their summary. The tracing itself is in trace.js
 * (Trace.trace); the app reads each picture into pixels and applies the plan.
 *
 * File names: A.png, ✁.png, 😀.png (one character), 2701.png (4 to 6 hex
 * digits), U+2701.png, 0x2701.png, uni2701.png, u1F600.png.
 *
 * Browser: window.FontCraftImgFont.  Node: require('./js/imgfont.js').
 */
(function (root, factory) {
  let unicode = null;
  if (typeof module === 'object' && module.exports) unicode = require('./unicode.js');
  else unicode = root.FontCraftUnicode;
  const api = factory(unicode);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FontCraftImgFont = api;
})(typeof self !== 'undefined' ? self : this, function (Unicode) {
  'use strict';

  const EXT = /\.(png|jpe?g|webp|gif|svg|bmp)$/i;
  const MAX_ROWS = 64;
  const MAX_COLS = 64;

  /* States of one picture in a plan. */
  const WRITABLE = { add: true, fill: true, replace: true };

  function ok(cp) {
    return Unicode.isCode(cp) ? cp : null;
  }

  function isImage(name) {
    return EXT.test(String(name || ''));
  }

  /* The file name without its folder and extension. */
  function stemOf(name) {
    const base = String(name || '').replace(/^.*[\\/]/, '');
    return base.replace(EXT, '').trim();
  }

  /* The character a picture file name stands for, or null when the name
   * says nothing (home.png, logo-2.png, AB.png). */
  function cpFromName(name) {
    const stem = stemOf(name);
    if (!stem) return null;
    let m = stem.match(/^uni([0-9A-Fa-f]{4})$/i);
    if (m) return ok(parseInt(m[1], 16));
    m = stem.match(/^u([0-9A-Fa-f]{4,6})$/i);
    if (m) return ok(parseInt(m[1], 16));
    m = stem.match(/^(?:U\+|0x|&#x|#x)([0-9A-Fa-f]{1,6});?$/i);
    if (m) return ok(parseInt(m[1], 16));
    const chars = Array.from(stem);
    if (chars.length === 1) return ok(chars[0].codePointAt(0));
    /* Four to six hex digits: 2701.png, 1F600.png, 0041.png. Two or three
     * digits are left alone, so 1.png and 123.png stay unnamed pictures. */
    if (/^[0-9A-Fa-f]{4,6}$/.test(stem)) return ok(parseInt(stem, 16));
    return null;
  }

  /* Plan for a list of pictures: entries [{ key, cp }].
   * opts: { hasGlyph(cp), hasOutline(cp), replace, free } where free is the
   * number of empty glyph slots left in the project.
   * Each row: { key, cp, state } with state one of
   *   add     new glyph
   *   fill    the glyph is in the font and empty: its outlines are added
   *   replace the glyph has outlines and Replace is on
   *   skip    the glyph has outlines and Replace is off: kept as it is
   *   dup     the same character as an earlier picture
   *   nopick  no valid character
   *   full    the font is full (no free glyph slot) */
  function plan(entries, opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const hasGlyph = typeof o.hasGlyph === 'function' ? o.hasGlyph : function () { return false; };
    const hasOutline = typeof o.hasOutline === 'function' ? o.hasOutline : function () { return false; };
    let free = Number.isFinite(o.free) ? Math.max(0, Math.floor(o.free)) : 0;
    const seen = new Set();
    return (entries || []).map(function (entry) {
      const raw = entry ? entry.cp : null;
      const valid = Unicode.isCode(raw);
      const cp = valid ? raw : null;
      let state;
      if (!valid) state = 'nopick';
      else if (seen.has(cp)) state = 'dup';
      else if (hasGlyph(cp)) {
        if (!hasOutline(cp)) state = 'fill';
        else state = o.replace ? 'replace' : 'skip';
      } else if (free > 0) { state = 'add'; free--; } else state = 'full';
      if (valid) seen.add(cp);
      return { key: entry ? entry.key : null, cp: cp, state: state };
    });
  }

  function summary(rows) {
    const out = { total: 0, add: 0, fill: 0, replace: 0, skip: 0, dup: 0, nopick: 0, full: 0, writes: 0 };
    for (const row of rows || []) {
      out.total++;
      if (row && Object.prototype.hasOwnProperty.call(out, row.state)) out[row.state]++;
    }
    out.writes = out.add + out.fill + out.replace;
    return out;
  }

  function writable(state) {
    return WRITABLE[state] === true;
  }

  /* A sheet is one picture cut into rows × cols cells. Cell 0 is the top
   * left; cells go left to right, then down. Cell i gets the i-th code point
   * from `start`, over the surrogate gap. Returns { rows, cols, cells } with
   * cells [{ row, col, cp }]; cp is null past the last code point. */
  function sheet(rows, cols, start) {
    const r = Math.max(1, Math.min(MAX_ROWS, Math.round(Number(rows) || 1)));
    const c = Math.max(1, Math.min(MAX_COLS, Math.round(Number(cols) || 1)));
    const cells = [];
    let cp = Unicode.isCode(start) ? start : null;
    for (let i = 0; i < r * c; i++) {
      cells.push({ row: Math.floor(i / c), col: i % c, cp: cp });
      if (cp !== null) cp = Unicode.next(cp);
    }
    return { rows: r, cols: c, cells: cells };
  }

  return {
    EXT: EXT,
    MAX_ROWS: MAX_ROWS,
    MAX_COLS: MAX_COLS,
    isImage: isImage,
    stemOf: stemOf,
    cpFromName: cpFromName,
    plan: plan,
    summary: summary,
    writable: writable,
    sheet: sheet
  };
});
