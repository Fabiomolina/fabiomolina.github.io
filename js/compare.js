/* FontCraft — compare fonts side by side (js/compare.js).
 * Build 17, from ZFontManager (github.com/TheHolyOneZ/ZFontManager, GPL-3.0):
 * its compare view puts two to four families next to each other with the same
 * preview text. These are the rules: the lanes, the default pick, the size
 * limits and the coverage note. Build 19 adds the compare views and the
 * metric bars of Typestash (github.com/jatinkrmalik/typestash, MIT): side
 * by side, rows, or overlaid on one baseline; x-height, cap height,
 * ascender, descender and average width as fractions of the em. Fresh
 * JavaScript; no code is copied.
 * UMD: window.FontCraftCompare in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftCompare = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MIN = 2; // fonts in a compare
  const MAX = 4;
  const MIN_SIZE = 12; // px
  const MAX_SIZE = 96;
  const DEFAULT_SIZE = 40;

  /* A preview size in px: 12 to 96, whole; DEFAULT_SIZE for anything that is
   * not a number. */
  function clampSize(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return DEFAULT_SIZE;
    const n = Number(value);
    if (!Number.isFinite(n)) return DEFAULT_SIZE;
    return Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.round(n)));
  }

  /* The lanes picked by id, in the order of `lanes`, at most MAX. `ids` is an
   * array or a Set. */
  function pick(lanes, ids) {
    const want = ids instanceof Set ? ids : new Set(Array.isArray(ids) ? ids : []);
    const out = [];
    (lanes || []).forEach(function (lane) {
      if (lane && want.has(lane.id) && out.length < MAX) out.push(lane);
    });
    return out;
  }

  /* True when the number of picked lanes is enough to compare. */
  function enough(ids) {
    const n = ids instanceof Set ? ids.size : Array.isArray(ids) ? ids.length : 0;
    return n >= MIN && n <= MAX;
  }

  /* The lanes picked at first: this project, then the source font, then the
   * newest backups, until two are picked (or as many as there are). */
  function defaultPick(lanes) {
    const list = (lanes || []).filter(Boolean);
    const ids = [];
    for (let i = 0; i < list.length && ids.length < MIN; i++) ids.push(list[i].id);
    return ids;
  }

  /* The note under a lane: how many characters of the sample the font has.
   * `have` and `total` are counts of distinct characters (Scripts.textStats). */
  function coverageNote(have, total) {
    const t = Math.max(0, Math.floor(Number(total) || 0));
    if (!t) return '';
    const h = Math.max(0, Math.min(t, Math.floor(Number(have) || 0)));
    const chars = t === 1 ? 'character' : 'characters';
    const verb = t === 1 ? 'is' : 'are';
    if (!h) return 'None of the ' + t + ' ' + chars + ' of the sample ' + verb + ' in this font.';
    if (h === t) return 'All ' + t + ' ' + chars + ' of the sample ' + verb + ' in this font.';
    return 'This font has ' + h + ' of ' + t + ' characters of the sample (' + (t - h) + ' missing).';
  }

  /* Build 19: the compare views (Typestash). */
  const VIEWS = ['cols', 'rows', 'overlay'];

  /* A view id; 'cols' (side by side) for anything else. */
  function cleanView(view) {
    return VIEWS.indexOf(view) >= 0 ? view : 'cols';
  }

  /* The word shown in the overlay: the first word of the text, up to 16
   * characters; 'Handgloves' when the text has no word. */
  function word(text) {
    const t = text === null || text === undefined ? '' : String(text);
    const first = t.trim().split(/\s+/)[0] || '';
    return first ? first.slice(0, 16) : 'Handgloves';
  }

  /* Build 19: the metric bars (Typestash metrics_of). Each value is a
   * fraction of the em, rounded to 3 decimals; the descender is positive. */
  const METRICS = [
    { id: 'xHeight', name: 'x-height' },
    { id: 'capHeight', name: 'Cap height' },
    { id: 'ascender', name: 'Ascender' },
    { id: 'descender', name: 'Descender' },
    { id: 'width', name: 'Avg width' }
  ];

  /* Normalised metrics from raw font units: { unitsPerEm, xHeight,
   * capHeight, ascender, descender, meanWidth }. A unitsPerEm that is not a
   * positive number counts as 1000; a value that is not a number counts as
   * 0. */
  function metricsOf(raw) {
    const o = raw && typeof raw === 'object' ? raw : {};
    const upm = Number(o.unitsPerEm) > 0 ? Number(o.unitsPerEm) : 1000;
    const r = function (v) {
      const n = Math.abs(Number(v));
      return Number.isFinite(n) && n > 0 ? Math.round((n / upm) * 1000) / 1000 : 0;
    };
    return {
      xHeight: r(o.xHeight),
      capHeight: r(o.capHeight),
      ascender: r(o.ascender),
      descender: r(o.descender),
      width: r(o.meanWidth)
    };
  }

  /* The largest value of each metric across the compared fonts. `items` is
   * a list of { metrics } (the compare lanes). */
  function metricMax(items) {
    const out = {};
    METRICS.forEach(function (m) { out[m.id] = 0; });
    (Array.isArray(items) ? items : []).forEach(function (it) {
      if (!it || !it.metrics) return;
      METRICS.forEach(function (m) {
        const v = Number(it.metrics[m.id]) || 0;
        if (v > out[m.id]) out[m.id] = v;
      });
    });
    return out;
  }

  /* The bar width in whole percent, 0 to 100: the value against the largest
   * value of that metric. A value above 0 gets at least 4 %, so a small
   * value still shows. 0 when either is not above 0. */
  function metricPct(value, max) {
    const v = Number(value) || 0;
    const m = Number(max) || 0;
    if (v <= 0 || m <= 0) return 0;
    return Math.max(4, Math.min(100, Math.round((v / m) * 100)));
  }

  /* The text of a metric value: 3 decimals, or a dash for 0 / no value. */
  function metricText(value) {
    const v = Number(value) || 0;
    return v > 0 ? v.toFixed(3) : '—';
  }

  return {
    MIN: MIN,
    MAX: MAX,
    MIN_SIZE: MIN_SIZE,
    MAX_SIZE: MAX_SIZE,
    DEFAULT_SIZE: DEFAULT_SIZE,
    clampSize: clampSize,
    pick: pick,
    enough: enough,
    defaultPick: defaultPick,
    coverageNote: coverageNote,
    VIEWS: VIEWS,
    cleanView: cleanView,
    word: word,
    METRICS: METRICS,
    metricsOf: metricsOf,
    metricMax: metricMax,
    metricPct: metricPct,
    metricText: metricText
  };
});
