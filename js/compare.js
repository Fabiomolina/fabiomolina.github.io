/* FontCraft — compare fonts side by side (js/compare.js).
 * Build 17, from ZFontManager (github.com/TheHolyOneZ/ZFontManager, GPL-3.0):
 * its compare view puts two to four families next to each other with the same
 * preview text. These are the rules: the lanes, the default pick, the size
 * limits and the coverage note. Fresh JavaScript; no code is copied.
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
    coverageNote: coverageNote
  };
});
