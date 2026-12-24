/* FontCraft — the whole Unicode range (js/unicode.js).
 *
 * Fonts are Unicode: a glyph is keyed by a code point, from U+0000 to
 * U+10FFFF, in any plane (the Basic Multilingual Plane, the symbol and
 * picture planes with emoji, the Private Use Area, and every new block a
 * later Unicode version adds). This file holds the rules shared by the
 * "Add characters" dialog and the "Image to font" dialog: how a typed code
 * (U+2701, 0x2701, 2701, uni2701, u1F600, #9730, or a literal character)
 * becomes a code point, how a list or a range (U+2700–U+27BF) is read, and
 * a short list of blocks for the symbol, dingbat and picture planes.
 *
 * Browser: window.FontCraftUnicode.  Node: require('./js/unicode.js').
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FontCraftUnicode = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MAX = 0x10FFFF;
  /* The largest range one token may name. The project holds at most 4096
   * glyphs, so a bigger range can never be added in full; give several
   * ranges instead. */
  const RANGE_MAX = 20000;

  /* Unicode blocks with symbols, dingbats, pictures and private-use code
   * points, in code order. A block is only a typing aid: any other code
   * point works just as well. */
  const BLOCKS = [
    { id: 'arrows', name: 'Arrows', from: 0x2190, to: 0x21FF },
    { id: 'math', name: 'Math operators', from: 0x2200, to: 0x22FF },
    { id: 'technical', name: 'Misc technical', from: 0x2300, to: 0x23FF },
    { id: 'box', name: 'Box drawing', from: 0x2500, to: 0x257F },
    { id: 'blocks', name: 'Block elements', from: 0x2580, to: 0x259F },
    { id: 'geometric', name: 'Geometric shapes', from: 0x25A0, to: 0x25FF },
    { id: 'symbols', name: 'Misc symbols', from: 0x2600, to: 0x26FF },
    { id: 'dingbats', name: 'Dingbats', from: 0x2700, to: 0x27BF },
    { id: 'braille', name: 'Braille patterns', from: 0x2800, to: 0x28FF },
    { id: 'misc-arrows', name: 'Misc symbols and arrows', from: 0x2B00, to: 0x2BFF },
    { id: 'pua', name: 'Private use (PUA)', from: 0xE000, to: 0xF8FF },
    { id: 'cards', name: 'Playing cards', from: 0x1F0A0, to: 0x1F0FF },
    { id: 'pictographs', name: 'Symbols and pictographs', from: 0x1F300, to: 0x1F5FF },
    { id: 'emoticons', name: 'Emoticons', from: 0x1F600, to: 0x1F64F },
    { id: 'transport', name: 'Transport and map', from: 0x1F680, to: 0x1F6FF },
    { id: 'shapes-ext', name: 'Geometric shapes extended', from: 0x1F780, to: 0x1F7FF },
    { id: 'supplemental', name: 'Supplemental symbols', from: 0x1F900, to: 0x1F9FF },
    { id: 'symbols-ext-a', name: 'Symbols extended-A', from: 0x1FA70, to: 0x1FAFF },
    { id: 'legacy-computing', name: 'Legacy computing', from: 0x1FB00, to: 0x1FBFF }
  ];

  /* A valid Unicode scalar value: 0 to 10FFFF, not a UTF-16 surrogate. */
  function isCode(cp) {
    return Number.isInteger(cp) && cp >= 0 && cp <= MAX && !(cp >= 0xD800 && cp <= 0xDFFF);
  }

  function label(cp) {
    return 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
  }

  function rangeLabel(from, to) {
    return from === to ? label(from) : label(from) + '\u2013' + label(to);
  }

  /* The next valid code point after cp, over the surrogate gap. Null after
   * the last code point. */
  function next(cp) {
    if (!isCode(cp)) return null;
    let n = cp + 1;
    if (n >= 0xD800 && n <= 0xDFFF) n = 0xE000;
    return n <= MAX ? n : null;
  }

  /* A character that can be shown in a text field: not a space, a control
   * character or a soft hyphen. An empty string when it cannot. */
  function printable(cp) {
    if (!isCode(cp)) return '';
    if (cp < 0x21 || cp === 0x7F || (cp >= 0x80 && cp <= 0xA0) || cp === 0xAD) return '';
    try { return String.fromCodePoint(cp); } catch (err) { return ''; }
  }

  function code(n) {
    return isCode(n) ? n : null;
  }

  /* One code point from text. Accepts a single literal character (A, ✁, 😀),
   * the glyph-name forms uni2701 and u1F600, the code forms U+2701, 0x2701,
   * &#x2701;, #x2701, #9730 (decimal), and a bare hex code of 3 to 6 digits
   * (2701, 1F600, 0041). Null when the text is none of these or names a
   * surrogate or a code point above U+10FFFF. */
  function single(raw) {
    if (raw === null || raw === undefined) return null;
    const text = String(raw).trim();
    if (!text) return null;
    const chars = Array.from(text);
    if (chars.length === 1) return code(chars[0].codePointAt(0));
    let m = text.match(/^uni([0-9A-Fa-f]{4})$/i);
    if (m) return code(parseInt(m[1], 16));
    m = text.match(/^u([0-9A-Fa-f]{4,6})$/i);
    if (m) return code(parseInt(m[1], 16));
    m = text.match(/^(?:U\+|0x|&#x|#x)([0-9A-Fa-f]{1,6});?$/i);
    if (m) return code(parseInt(m[1], 16));
    m = text.match(/^(?:&#|#)(\d{1,7});?$/);
    if (m) return code(parseInt(m[1], 10));
    if (/^[0-9A-Fa-f]{3,6}$/.test(text)) return code(parseInt(text, 16));
    return null;
  }

  /* How many valid code points lie from `from` to `to`, both included. */
  function count(from, to) {
    const lo = Math.max(from, 0xD800);
    const hi = Math.min(to, 0xDFFF);
    return to - from + 1 - (lo <= hi ? hi - lo + 1 : 0);
  }

  /* A range in text: A-Z, U+2700-U+27BF, U+2700–U+27BF, U+2700..U+27BF.
   * Returns [from, to] or null. */
  const RANGE_SEPS = ['..', '\u2013', '\u2014', ' - ', '-'];
  function rangeOf(token) {
    for (const sep of RANGE_SEPS) {
      const at = token.indexOf(sep);
      if (at <= 0) continue;
      const left = single(token.slice(0, at));
      const right = single(token.slice(at + sep.length));
      if (left !== null && right !== null) return [Math.min(left, right), Math.max(left, right)];
    }
    return null;
  }

  /* A list of characters, codes and ranges, separated by spaces, commas or
   * semicolons: "✁ ✂ U+2764", "U+2700–U+27BF", "1F600 u1F601 0xE000".
   * Returns { cps (sorted, unique), bad (tokens not understood or ranges
   * above RANGE_MAX) }. */
  function parse(text) {
    const tokens = String(text === null || text === undefined ? '' : text).split(/[\s,;]+/).filter(Boolean);
    const bad = [];
    const set = new Set();
    for (const token of tokens) {
      const one = single(token);
      if (one !== null) { set.add(one); continue; }
      const range = rangeOf(token);
      if (range) {
        if (count(range[0], range[1]) > RANGE_MAX) { bad.push(token); continue; }
        for (let cp = range[0]; cp <= range[1]; cp++) if (isCode(cp)) set.add(cp);
        continue;
      }
      const chars = Array.from(token);
      /* A run of literal symbols or emoji with no ASCII letter or digit:
       * "✁✂❤" adds all three. Words with letters stay bad, so a typing
       * mistake is reported and not taken as characters. */
      if (chars.length > 1 && !/[A-Za-z0-9]/.test(token)) {
        for (const ch of chars) { const cp = ch.codePointAt(0); if (isCode(cp)) set.add(cp); }
        continue;
      }
      bad.push(token);
    }
    return { cps: Array.from(set).sort(function (a, b) { return a - b; }), bad: bad };
  }

  return {
    MAX: MAX,
    RANGE_MAX: RANGE_MAX,
    BLOCKS: BLOCKS,
    isCode: isCode,
    label: label,
    rangeLabel: rangeLabel,
    next: next,
    printable: printable,
    single: single,
    count: count,
    parse: parse
  };
});
