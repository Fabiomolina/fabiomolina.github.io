/* FontCraft — the font project document (js/model.js).
 *
 * One font project is one plain object. The studio, the exporter and the
 * tests all read and write this shape. No DOM and no storage here.
 *
 * Browser: window.FontCraftModel.  Node: require('./js/model.js').
 *
 * A glyph is { name, cp, advance, contours }.  A contour is a list of nodes
 * { x, y, on } in font units; a closed contour joins the last node to the
 * first.  "on" is true for an on-curve point and false for a quadratic
 * off-curve control point, as TrueType uses.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FontCraftModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FORMAT = 'fontcraft.font';
  const FORMAT_VERSION = 1;
  const UNITS_PER_EM = 1000;
  const DEFAULT_METRICS = { ascender: 800, capHeight: 700, xHeight: 500, descender: -200 };
  const DEFAULT_ADVANCE = 600;
  const SPACE_ADVANCE = 300;

  const LIMITS = {
    family: 64,
    style: 32,
    designer: 80,
    licence: 240,
    /* Build 24: the whole Unicode range is allowed, so the slot count fits
     * several symbol and picture blocks (Dingbats, Emoticons, PUA and so on). */
    glyphs: 4096,
    contours: 128,
    nodesPerContour: 2048,
    advance: 16384,
    coordinate: 16384,
    unitsPerEm: { min: 16, max: 16384 },
    kerningPairs: 2048,
    kerningValue: 2000,
    note: 2000
  };

  const ADVANCE_BY_CP = { 32: SPACE_ADVANCE };

  const DIGIT_NAMES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

  const PUNCT_NAMES = {
    32: 'space', 33: 'exclam', 34: 'quotedbl', 35: 'numbersign', 36: 'dollar', 37: 'percent',
    38: 'ampersand', 39: 'quotesingle', 40: 'parenleft', 41: 'parenright', 42: 'asterisk',
    43: 'plus', 44: 'comma', 45: 'hyphen', 46: 'period', 47: 'slash', 58: 'colon', 59: 'semicolon',
    60: 'less', 61: 'equal', 62: 'greater', 63: 'question', 64: 'at', 91: 'bracketleft',
    92: 'backslash', 93: 'bracketright', 94: 'asciicircum', 95: 'underscore', 96: 'grave',
    123: 'braceleft', 124: 'bar', 125: 'braceright', 126: 'asciitilde'
  };

  /* The character rows of the left panel. */
  const CHAR_GROUPS = [
    { id: 'upper', label: 'A–Z', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
    { id: 'lower', label: 'a–z', chars: 'abcdefghijklmnopqrstuvwxyz' },
    { id: 'digits', label: '0–9', chars: '0123456789' },
    { id: 'punct', label: 'Punctuation', chars: ' .,;:!?-\'"(/)&@+=%$#*[]{}<>\\|_~^`' }
  ];

  function isCodepoint(cp) {
    return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff);
  }

  function clampInt(value, lo, hi, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(lo, Math.min(hi, Math.round(n)));
  }

  function cleanText(value, maxLength, fallback) {
    if (typeof value !== 'string') return fallback;
    const s = value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maxLength);
    return s || fallback;
  }

  /* Glyph name of a code point, by the Adobe glyph-list convention: A, z,
   * zero, period; uniXXXX for the rest of the Basic Multilingual Plane
   * (uni03A9, uni2701, uniE000); uXXXXX or uXXXXXX above it (u1F600). */
  function glyphName(cp) {
    if (!isCodepoint(cp)) return 'notdef';
    if (cp >= 65 && cp <= 90) return String.fromCharCode(cp);
    if (cp >= 97 && cp <= 122) return String.fromCharCode(cp);
    if (cp >= 48 && cp <= 57) return DIGIT_NAMES[cp - 48];
    if (PUNCT_NAMES[cp]) return PUNCT_NAMES[cp];
    if (cp > 0xFFFF) return 'u' + cp.toString(16).toUpperCase();
    return 'uni' + cp.toString(16).toUpperCase().padStart(4, '0');
  }

  function defaultAdvance(cp) {
    return Object.prototype.hasOwnProperty.call(ADVANCE_BY_CP, cp) ? ADVANCE_BY_CP[cp] : DEFAULT_ADVANCE;
  }

  function createGlyph(cp, advance) {
    const code = isCodepoint(cp) ? cp : null;
    const name = code === null ? 'notdef' : glyphName(code);
    const fallback = code === null ? DEFAULT_ADVANCE : defaultAdvance(code);
    return {
      name: name,
      cp: code,
      advance: clampInt(advance, 0, LIMITS.advance, fallback),
      contours: []
    };
  }

  function glyphFor(font, cp) {
    if (!font || !font.glyphs || !isCodepoint(cp)) return null;
    const glyph = font.glyphs[glyphName(cp)];
    return glyph && glyph.cp === cp ? glyph : null;
  }

  function addGlyph(font, cp) {
    if (!font || !font.glyphs || !isCodepoint(cp)) return null;
    const have = glyphFor(font, cp);
    if (have) return have;
    const name = glyphName(cp);
    if (font.glyphs[name]) return null;
    const glyph = createGlyph(cp);
    font.glyphs[name] = glyph;
    return glyph;
  }

  function setAdvance(font, cp, advance) {
    const glyph = glyphFor(font, cp);
    if (!glyph) return null;
    glyph.advance = clampInt(advance, 0, LIMITS.advance, glyph.advance);
    return glyph.advance;
  }

  function glyphList(font) {
    if (!font || !font.glyphs) return [];
    return Object.values(font.glyphs).sort(function (a, b) {
      if (a.cp === null) return -1;
      if (b.cp === null) return 1;
      return a.cp - b.cp;
    });
  }

  /* A rectangle as one closed contour, clockwise in font units (TrueType
   * outer contours run clockwise). The corners are snapped to ints and
   * clamped to the coordinate limit. */
  function rectangleContour(x0, y0, x1, y1) {
    const lo = -LIMITS.coordinate;
    const hi = LIMITS.coordinate;
    const xa = clampInt(Math.min(x0, x1), lo, hi, 0);
    const xb = clampInt(Math.max(x0, x1), lo, hi, 0);
    const ya = clampInt(Math.min(y0, y1), lo, hi, 0);
    const yb = clampInt(Math.max(y0, y1), lo, hi, 0);
    return [
      { x: xa, y: ya, on: true },
      { x: xa, y: yb, on: true },
      { x: xb, y: yb, on: true },
      { x: xb, y: ya, on: true }
    ];
  }

  /* An ellipse as one closed contour: four on-curve points (top, right,
   * bottom, left) and four off-curve corner controls, clockwise. rx and ry
   * are half-width and half-height. */
  function ellipseContour(cx, cy, rx, ry) {
    const lo = -LIMITS.coordinate;
    const hi = LIMITS.coordinate;
    const c = function (v) { return clampInt(v, lo, hi, 0); };
    const x = c(cx);
    const y = c(cy);
    const a = Math.max(1, c(Math.abs(rx)));
    const b = Math.max(1, c(Math.abs(ry)));
    return [
      { x: x, y: c(y + b), on: true },
      { x: c(x + a), y: c(y + b), on: false },
      { x: c(x + a), y: y, on: true },
      { x: c(x + a), y: c(y - b), on: false },
      { x: x, y: c(y - b), on: true },
      { x: c(x - a), y: c(y - b), on: false },
      { x: c(x - a), y: y, on: true },
      { x: c(x - a), y: c(y + b), on: false }
    ];
  }

  function glyphBounds(glyph) {
    if (!glyph || !Array.isArray(glyph.contours)) return null;
    let xMin = Infinity;
    let yMin = Infinity;
    let xMax = -Infinity;
    let yMax = -Infinity;
    let count = 0;
    for (const nodes of glyph.contours) {
      if (!Array.isArray(nodes)) continue;
      for (const node of nodes) {
        if (!node || !Number.isFinite(node.x) || !Number.isFinite(node.y)) continue;
        xMin = Math.min(xMin, node.x);
        yMin = Math.min(yMin, node.y);
        xMax = Math.max(xMax, node.x);
        yMax = Math.max(yMax, node.y);
        count++;
      }
    }
    return count ? { xMin: xMin, yMin: yMin, xMax: xMax, yMax: yMax } : null;
  }

  function createFont(options) {
    const opt = options && typeof options === 'object' ? options : {};
    const font = {
      format: FORMAT,
      version: FORMAT_VERSION,
      family: cleanText(opt.family, LIMITS.family, 'Untitled font'),
      style: cleanText(opt.style, LIMITS.style, 'Regular'),
      designer: '',
      licence: '',
      unitsPerEm: UNITS_PER_EM,
      ascender: DEFAULT_METRICS.ascender,
      capHeight: DEFAULT_METRICS.capHeight,
      xHeight: DEFAULT_METRICS.xHeight,
      descender: DEFAULT_METRICS.descender,
      glyphs: {},
      kerning: [],
      meta: { note: '' },
      source: null
    };
    font.glyphs.notdef = createGlyph(null, DEFAULT_ADVANCE);
    for (const group of CHAR_GROUPS) {
      for (const ch of group.chars) addGlyph(font, ch.codePointAt(0));
    }
    return font;
  }

  function orderedGlyphs(glyphs) {
    const out = { notdef: glyphs.notdef };
    for (const glyph of glyphList({ glyphs: glyphs })) {
      if (glyph.name !== 'notdef') out[glyph.name] = glyph;
    }
    return out;
  }

  function cleanNode(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const x = Number(raw.x);
    const y = Number(raw.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return {
      x: clampInt(x, -LIMITS.coordinate, LIMITS.coordinate, 0),
      y: clampInt(y, -LIMITS.coordinate, LIMITS.coordinate, 0),
      on: raw.on !== false
    };
  }

  function cleanGlyph(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const cp = raw.cp === null || raw.cp === undefined ? null : raw.cp;
    if (cp !== null && !isCodepoint(cp)) return null;
    const name = cp === null ? 'notdef' : glyphName(cp);
    const fallback = cp === null ? DEFAULT_ADVANCE : defaultAdvance(cp);
    const glyph = {
      name: name,
      cp: cp,
      advance: clampInt(raw.advance, 0, LIMITS.advance, fallback),
      contours: []
    };
    if (Array.isArray(raw.contours)) {
      for (const contour of raw.contours) {
        if (glyph.contours.length >= LIMITS.contours) break;
        if (!Array.isArray(contour)) continue;
        const nodes = [];
        for (const rawNode of contour) {
          if (nodes.length >= LIMITS.nodesPerContour) break;
          const node = cleanNode(rawNode);
          if (node) nodes.push(node);
        }
        if (nodes.length) glyph.contours.push(nodes);
      }
    }
    return glyph;
  }

  function cleanFont(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (raw.format !== FORMAT) return null;
    const upm = clampInt(raw.unitsPerEm, LIMITS.unitsPerEm.min, LIMITS.unitsPerEm.max, UNITS_PER_EM);
    const metricMax = Math.min(32767, upm * 2);
    const font = {
      format: FORMAT,
      version: FORMAT_VERSION,
      family: cleanText(raw.family, LIMITS.family, 'Untitled font'),
      style: cleanText(raw.style, LIMITS.style, 'Regular'),
      designer: cleanText(raw.designer, LIMITS.designer, ''),
      licence: cleanText(raw.licence, LIMITS.licence, ''),
      unitsPerEm: upm,
      ascender: clampInt(raw.ascender, 0, metricMax, Math.min(DEFAULT_METRICS.ascender, metricMax)),
      capHeight: clampInt(raw.capHeight, 0, metricMax, Math.min(DEFAULT_METRICS.capHeight, metricMax)),
      xHeight: clampInt(raw.xHeight, 0, metricMax, Math.min(DEFAULT_METRICS.xHeight, metricMax)),
      descender: clampInt(raw.descender, -metricMax, 0, -Math.min(200, upm)),
      glyphs: {},
      kerning: [],
      meta: { note: '' },
      source: null
    };
    font.glyphs.notdef = createGlyph(null, DEFAULT_ADVANCE);

    /* An imported font keeps a link to its source file. Only the glyphs the
     * user opened or changed are stored in the project; the rest stay in the
     * source font (held by the browser for the session and in IndexedDB). */
    if (raw.source && typeof raw.source === 'object' && !Array.isArray(raw.source)) {
      const key = cleanText(raw.source.key, 120, '');
      if (key) {
        font.source = {
          key: key,
          file: cleanText(raw.source.file, 120, ''),
          format: raw.source.format === 'cff' ? 'cff' : 'truetype',
          glyphs: clampInt(raw.source.glyphs, 1, 1000000, 0)
        };
      }
    }

    const source = raw.glyphs && typeof raw.glyphs === 'object' && !Array.isArray(raw.glyphs) ? raw.glyphs : {};
    for (const value of Object.values(source)) {
      if (Object.keys(font.glyphs).length >= LIMITS.glyphs) break;
      const glyph = cleanGlyph(value);
      if (!glyph || glyph.name === 'notdef') continue;
      if (font.glyphs[glyph.name]) continue;
      if (glyph.cp !== null && glyphFor(font, glyph.cp)) continue;
      font.glyphs[glyph.name] = glyph;
    }
    font.glyphs = orderedGlyphs(font.glyphs);

    if (Array.isArray(raw.kerning)) {
      const seen = new Set();
      for (const pair of raw.kerning) {
        if (font.kerning.length >= LIMITS.kerningPairs) break;
        if (!pair || typeof pair !== 'object') continue;
        const left = typeof pair.left === 'string' ? pair.left : '';
        const right = typeof pair.right === 'string' ? pair.right : '';
        if (!left || !right || !font.glyphs[left] || !font.glyphs[right]) continue;
        const key = left + ' ' + right;
        if (seen.has(key)) continue;
        const value = clampInt(pair.value, -LIMITS.kerningValue, LIMITS.kerningValue, 0);
        if (value === 0) continue;
        seen.add(key);
        font.kerning.push({ left: left, right: right, value: value });
      }
    }

    if (raw.meta && typeof raw.meta === 'object') {
      font.meta.note = cleanText(raw.meta.note, LIMITS.note, '');
    }
    return font;
  }

  function serializeFont(font) {
    const clean = cleanFont(font) || createFont();
    return JSON.stringify(clean, null, 2) + '\n';
  }

  function parseFont(text) {
    if (typeof text !== 'string') return null;
    let raw;
    try {
      raw = JSON.parse(text);
    } catch (err) {
      return null;
    }
    return cleanFont(raw);
  }

  return {
    FORMAT: FORMAT,
    FORMAT_VERSION: FORMAT_VERSION,
    UNITS_PER_EM: UNITS_PER_EM,
    LIMITS: LIMITS,
    DEFAULT_METRICS: DEFAULT_METRICS,
    DEFAULT_ADVANCE: DEFAULT_ADVANCE,
    SPACE_ADVANCE: SPACE_ADVANCE,
    CHAR_GROUPS: CHAR_GROUPS,
    isCodepoint: isCodepoint,
    glyphName: glyphName,
    defaultAdvance: defaultAdvance,
    createGlyph: createGlyph,
    createFont: createFont,
    glyphFor: glyphFor,
    addGlyph: addGlyph,
    setAdvance: setAdvance,
    glyphList: glyphList,
    rectangleContour: rectangleContour,
    ellipseContour: ellipseContour,
    glyphBounds: glyphBounds,
    cleanFont: cleanFont,
    serializeFont: serializeFont,
    parseFont: parseFont
  };
});
