/* FontCraft — QuickLook: a large preview of one font at a time (js/quicklook.js).
 * Build 21, from yunatype (github.com/yunatype/yunatype): its QuickLook
 * shows a large preview, the weights of the font family, the character set
 * and details, and moves through the fonts with the arrow up and down keys
 * and through the weights with the arrow left and right keys. yunatype is
 * closed source (its README and i18n texts are read, no code is copied).
 * These are the rules: sample text, presets, movement in the font list and
 * in the family, the character set and the detail rows.
 * UMD: window.FontCraftQuickLook in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftQuickLook = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MIN_SIZE = 16; // px
  const MAX_SIZE = 96;
  const SIZE = 44;
  const MAX_SAMPLE = 120; // characters
  const MAX_CHARS = 240; // characters in the character set grid
  const SAMPLE = 'Handgloves';

  /* Sample text presets, like the "Sample text" list of yunatype. */
  const PRESETS = [
    { id: 'handgloves', name: 'Handgloves', text: 'Handgloves' },
    { id: 'pangram', name: 'Pangram', text: 'The quick brown fox jumps over the lazy dog' },
    { id: 'numbers', name: 'Numbers', text: '0123456789' },
    { id: 'capitals', name: 'Capitals', text: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
    { id: 'kana', name: 'Japanese kana', text: '\u3044\u308d\u306f\u306b\u307b\u3078\u3068 \u3061\u308a\u306c\u308b\u3092' }
  ];

  const KINDS = { project: 'This project', source: 'Source font', backup: 'Backup', builtin: 'Default font (built in)' };

  function clampSize(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return SIZE;
    const n = Number(value);
    if (!Number.isFinite(n)) return SIZE;
    return Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.round(n)));
  }

  /* The sample text to show: one line, trimmed, at most MAX_SAMPLE
   * characters; SAMPLE when it is empty. */
  function cleanSample(text) {
    const s = String(text === null || text === undefined ? '' : text).replace(/[\r\n\t]+/g, ' ').trim().slice(0, MAX_SAMPLE);
    return s || SAMPLE;
  }

  /* The id of the preset with this text, or '' for your own text. */
  function matchPreset(text) {
    const s = String(text === null || text === undefined ? '' : text);
    for (let i = 0; i < PRESETS.length; i++) if (PRESETS[i].text === s) return PRESETS[i].id;
    return '';
  }

  function list(lanes) {
    return (Array.isArray(lanes) ? lanes : []).filter(function (l) { return l && l.id; });
  }

  function find(lanes, id) {
    const all = list(lanes);
    for (let i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function sign(dir) {
    return Number(dir) < 0 ? -1 : 1;
  }

  /* A lane id that is in the list: `id` itself, else the first lane, else
   * ''. */
  function ensure(lanes, id) {
    const all = list(lanes);
    if (!all.length) return '';
    return find(all, id) ? id : all[0].id;
  }

  /* The font one step up (dir -1) or down (dir 1) in the list, with a wrap
   * at both ends. The same id when the list has one font or none. */
  function step(lanes, id, dir) {
    const all = list(lanes);
    if (!all.length) return '';
    let i = -1;
    for (let k = 0; k < all.length; k++) if (all[k].id === id) i = k;
    if (i < 0) return all[0].id;
    return all[(i + sign(dir) + all.length) % all.length].id;
  }

  /* The weights of the family of lane `id`: the lanes with the same family
   * name (lower case, trimmed), in list order. The lane itself is always in
   * the list. A lane without a family name is the only weight. [] when the
   * lane is not in the list. */
  function weights(lanes, id) {
    const cur = find(lanes, id);
    if (!cur) return [];
    const family = typeof cur.family === 'string' ? cur.family.trim().toLowerCase() : '';
    if (!family) return [cur];
    return list(lanes).filter(function (l) {
      return typeof l.family === 'string' && l.family.trim().toLowerCase() === family;
    });
  }

  /* The next (dir 1) or previous (dir -1) weight of the family of lane
   * `id`, with a wrap. The same id when the family has one weight; '' when
   * the lane is not in the list. */
  function stepWeight(lanes, id, dir) {
    const ws = weights(lanes, id);
    if (!ws.length) return '';
    if (ws.length === 1) return ws[0].id;
    let i = 0;
    for (let k = 0; k < ws.length; k++) if (ws[k].id === id) i = k;
    return ws[(i + sign(dir) + ws.length) % ws.length].id;
  }

  function printable(cp) {
    return Number.isInteger(cp) && cp >= 32 && cp <= 0x10ffff && !(cp >= 0x7f && cp <= 0x9f) && !(cp >= 0xd800 && cp <= 0xdfff);
  }

  /* The character set of a font: the codepoints in order, without control
   * characters and without repeats, at most `max` (MAX_CHARS by default).
   * `cps` is a Set or an array of codepoints. */
  function chars(cps, max) {
    const seen = {};
    const all = [];
    const add = function (cp) {
      const n = Number(cp);
      if (!printable(n) || seen[n]) return;
      seen[n] = true;
      all.push(n);
    };
    if (cps && typeof cps.forEach === 'function') cps.forEach(add);
    else if (Array.isArray(cps)) cps.forEach(add);
    all.sort(function (a, b) { return a - b; });
    let limit = Math.floor(Number(max));
    if (!Number.isFinite(limit) || limit < 1) limit = MAX_CHARS;
    const list = all.slice(0, limit);
    return { list: list, total: all.length, shown: list.length };
  }

  function fmt(n) {
    const v = Math.round(Number(n) || 0);
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* The detail rows of a font. `lane` is a lane ({ family, style, kind }),
   * `info` is { upm, glyphs, metrics } with the metrics of Compare.metricsOf
   * (fractions of the em). Values of the vertical metrics are in font
   * units. */
  function details(lane, info) {
    const l = lane && typeof lane === 'object' ? lane : {};
    const o = info && typeof info === 'object' ? info : {};
    const upm = Number(o.upm) > 0 ? Math.round(Number(o.upm)) : 1000;
    const m = o.metrics && typeof o.metrics === 'object' ? o.metrics : {};
    const unit = function (v) {
      const n = Math.round(Math.abs(Number(v) || 0) * upm);
      return fmt(n);
    };
    const glyphs = Math.max(0, Math.round(Number(o.glyphs) || 0));
    const desc = Math.round(Math.abs(Number(m.descender) || 0) * upm);
    return [
      { label: 'Family', value: l.family || 'Untitled font' },
      { label: 'Style', value: l.style || 'Regular' },
      { label: 'From', value: KINDS[l.kind] || 'Font' },
      { label: 'Glyphs', value: fmt(glyphs) },
      { label: 'Units per em', value: fmt(upm) },
      { label: 'Ascender', value: unit(m.ascender) },
      { label: 'Cap height', value: unit(m.capHeight) },
      { label: 'x-height', value: unit(m.xHeight) },
      { label: 'Descender', value: desc ? '\u2212' + fmt(desc) : '0' },
      { label: 'Average width', value: unit(m.width) }
    ];
  }

  /* The character set note: how many characters are shown of the total. */
  function charsNote(set) {
    const o = set && typeof set === 'object' ? set : {};
    const total = Math.max(0, Math.round(Number(o.total) || 0));
    const shown = Math.max(0, Math.round(Number(o.shown) || 0));
    if (!total) return 'No characters.';
    if (shown < total) return 'Showing ' + fmt(shown) + ' of ' + fmt(total) + ' characters.';
    return fmt(total) + (total === 1 ? ' character.' : ' characters.');
  }

  /* The status line: "QuickLook: B20 Sans Regular · 44 px · 53 glyphs ·
   * font 2 of 3." `pos` is { index, count } (index starts at 1). */
  function status(lane, size, glyphs, pos) {
    const l = lane && typeof lane === 'object' ? lane : {};
    const name = l.short || ((l.family || 'Untitled font') + ' ' + (l.style || 'Regular'));
    const n = Math.max(0, Math.round(Number(glyphs) || 0));
    const p = pos && typeof pos === 'object' ? pos : {};
    const index = Math.max(1, Math.round(Number(p.index) || 1));
    const count = Math.max(1, Math.round(Number(p.count) || 1));
    return 'QuickLook: ' + name + ' \u00b7 ' + clampSize(size) + ' px \u00b7 ' + fmt(n) + (n === 1 ? ' glyph' : ' glyphs') + ' \u00b7 font ' + index + ' of ' + count + '.';
  }

  return {
    MIN_SIZE: MIN_SIZE,
    MAX_SIZE: MAX_SIZE,
    SIZE: SIZE,
    MAX_SAMPLE: MAX_SAMPLE,
    MAX_CHARS: MAX_CHARS,
    SAMPLE: SAMPLE,
    PRESETS: PRESETS,
    KINDS: KINDS,
    clampSize: clampSize,
    cleanSample: cleanSample,
    matchPreset: matchPreset,
    ensure: ensure,
    step: step,
    weights: weights,
    stepWeight: stepWeight,
    chars: chars,
    charsNote: charsNote,
    details: details,
    status: status,
    fmt: fmt
  };
});
