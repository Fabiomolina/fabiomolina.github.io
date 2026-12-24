/* FontCraft — pair a heading font with a body font (js/pairing.js).
 * Build 19, from Typestash (github.com/jatinkrmalik/typestash, MIT): its
 * Pairing section sets a heading face with a body face in the same place,
 * suggests a body face of a contrasting category, and can swap the two
 * roles. These are the rules: which fonts are the other choice, the
 * suggestion, the swap and the sizes. Fresh JavaScript; no code is copied.
 * UMD: window.FontCraftPairing in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftPairing = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MIN = 2; // fonts in a pairing: a heading font and a body font
  const MIN_TITLE_SIZE = 20; // px
  const MAX_TITLE_SIZE = 96;
  const TITLE_SIZE = 40;
  const MIN_BODY_SIZE = 12; // px
  const MAX_BODY_SIZE = 32;
  const BODY_SIZE = 18;

  const TITLE = 'A heading that speaks, and text that reads';
  const TEXT = 'Typography gives language a lasting visual form. Pair a confident heading face with a calm text face, and let each one do the job it was drawn for.\nNumbers 0123456789, “quotes”, (brackets) and ampersands — all set in the body face at reading size.';

  /* Categories that go well with a heading of a category (Typestash). A
   * sans heading takes a serif or a sans body; a serif heading takes a sans
   * body; and so on. */
  const CONTRAST = {
    serif: ['sans'],
    display: ['sans', 'serif'],
    script: ['sans', 'serif'],
    sans: ['serif', 'sans'],
    mono: ['sans'],
    other: ['sans', 'serif']
  };

  /* A lane category as one of the CONTRAST keys; '' for anything else. */
  function cleanCat(cat) {
    const v = typeof cat === 'string' ? cat.trim().toLowerCase() : '';
    return Object.prototype.hasOwnProperty.call(CONTRAST, v) ? v : '';
  }

  function list(lanes) {
    return (Array.isArray(lanes) ? lanes : []).filter(function (l) { return l && l.id; });
  }

  function find(lanes, id) {
    const all = list(lanes);
    for (let i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* The lanes that can be the other part of the pairing: every lane except
   * the heading lane, in lane order. */
  function others(lanes, headingId) {
    return list(lanes).filter(function (l) { return l.id !== headingId; });
  }

  /* The heading and body lanes by id. null when either is missing or when
   * both are the same lane. */
  function pick(lanes, headingId, bodyId) {
    if (!headingId || !bodyId || headingId === bodyId) return null;
    const heading = find(lanes, headingId);
    const body = find(lanes, bodyId);
    if (!heading || !body) return null;
    return { heading: heading, body: body };
  }

  /* The id of a suggested body lane for the heading lane `headingId`. The
   * pool is the other lanes whose category is a contrast for the heading
   * category; without one, every other lane. `rand` is a number source
   * (Math.random by default) that returns 0 to 1. '' when there is no other
   * lane. */
  function suggest(lanes, headingId, rand) {
    const rest = others(lanes, headingId);
    if (!rest.length) return '';
    const heading = find(lanes, headingId);
    const want = CONTRAST[cleanCat(heading && heading.cat)] || ['sans'];
    const pool = rest.filter(function (l) { return want.indexOf(cleanCat(l.cat)) >= 0; });
    const from = pool.length ? pool : rest;
    let r = typeof rand === 'function' ? Number(rand()) : Math.random();
    if (!Number.isFinite(r)) r = 0;
    r = Math.abs(r) % 1;
    let i = Math.floor(r * from.length);
    if (i >= from.length) i = from.length - 1;
    return from[i].id;
  }

  /* The two ids with the heading and body roles swapped. */
  function swap(headingId, bodyId) {
    return { heading: bodyId, body: headingId };
  }

  /* A usable heading and body id from the saved ones. A heading id that is
   * not a lane falls back to the first lane; a body id that is missing, the
   * same as the heading or not a lane is replaced by a suggestion. Both are
   * '' when there are no lanes. */
  function ensure(lanes, headingId, bodyId, rand) {
    const all = list(lanes);
    if (!all.length) return { heading: '', body: '' };
    const heading = find(all, headingId) ? headingId : all[0].id;
    let body = '';
    if (bodyId && bodyId !== heading && find(all, bodyId)) body = bodyId;
    else body = suggest(all, heading, rand);
    return { heading: heading, body: body };
  }

  function clampTitleSize(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return TITLE_SIZE;
    const n = Number(value);
    if (!Number.isFinite(n)) return TITLE_SIZE;
    return Math.max(MIN_TITLE_SIZE, Math.min(MAX_TITLE_SIZE, Math.round(n)));
  }

  function clampBodySize(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return BODY_SIZE;
    const n = Number(value);
    if (!Number.isFinite(n)) return BODY_SIZE;
    return Math.max(MIN_BODY_SIZE, Math.min(MAX_BODY_SIZE, Math.round(n)));
  }

  return {
    MIN: MIN,
    MIN_TITLE_SIZE: MIN_TITLE_SIZE,
    MAX_TITLE_SIZE: MAX_TITLE_SIZE,
    TITLE_SIZE: TITLE_SIZE,
    MIN_BODY_SIZE: MIN_BODY_SIZE,
    MAX_BODY_SIZE: MAX_BODY_SIZE,
    BODY_SIZE: BODY_SIZE,
    TITLE: TITLE,
    TEXT: TEXT,
    CONTRAST: CONTRAST,
    cleanCat: cleanCat,
    others: others,
    pick: pick,
    suggest: suggest,
    swap: swap,
    ensure: ensure,
    clampTitleSize: clampTitleSize,
    clampBodySize: clampBodySize
  };
});
