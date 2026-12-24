/* FontCraft — the category of a font file (js/category.js).
 * Build 18, from tuna-fonts (github.com/atunfrito/tuna-fonts, MIT): its
 * categoria.rs works out sans serif, serif, script, display, monospace or
 * other scripts from the font itself (the OS/2 PANOSE bytes, sFamilyClass,
 * the code page bits and, last, the name), and a subcategory for serif and
 * sans fonts (old style, transitional, modern, slab; grotesque, humanist,
 * geometric, rounded). The rules are rewritten in fresh JavaScript.
 * UMD: window.FontCraftCategory in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftCategory = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CATEGORIES = {
    sans: 'Sans serif',
    serif: 'Serif',
    script: 'Script',
    display: 'Display',
    mono: 'Monospace',
    other: 'Other scripts'
  };

  const SUBS = {
    serif: { oldstyle: 'Old style', transitional: 'Transitional', modern: 'Modern (Didone)', slab: 'Slab serif' },
    sans: { grotesque: 'Grotesque', humanist: 'Humanist', geometric: 'Geometric', rounded: 'Rounded' }
  };

  // Names that point to another script (CJK, Arabic, Indic, and so on).
  const LANGUAGES = [
    'arabic', 'hebrew', 'devanagari', 'bengali', 'tamil', 'telugu', 'kannada', 'malayalam', 'gujarati',
    'gurmukhi', 'oriya', 'sinhala', 'thai', 'lao', 'khmer', 'myanmar', 'tibetan', 'ethiopic', 'georgian',
    'armenian', 'mongolian', 'naskh', 'kufi', 'nastaliq', 'mincho', 'hangul', 'batang', 'gulim', 'dotum',
    'gungsuh', 'malgun', 'meiryo', 'simsun', 'simhei', 'nsimsun', 'mingliu', 'pmingliu', 'kaiti', 'fangsong',
    'dengxian', 'yahei', 'jhenghei', 'nirmala', 'ebrima', 'gadugi', 'leelawadee', 'javanese', 'mongolian',
    'yi baiti', 'himalaya', 'estrangelo', 'mangal', 'kokila', 'aparajita', 'utsaah', 'vani', 'vijaya',
    // Source Han can come without a region. In Noto, SC and TC go with the full
    // family name because they can also mean Small Caps or Tall Caps.
    'source han', 'sourcehan', '\u601d\u6e90', 'chinese', 'noto sans cjk', 'noto serif cjk',
    'noto sans sc', 'noto serif sc', 'noto sans tc', 'noto serif tc'
  ];

  // ulCodePageRange1 bits of the Latin, Greek and Cyrillic alphabets.
  const CP_LATIN = (1 << 0) | (1 << 1) | (1 << 2) | (1 << 3) | (1 << 4) | (1 << 7) | (1 << 8);
  // ulCodePageRange1 bits of the other scripts (Thai, CJK, Arabic, Hebrew...).
  const CP_OTHER = (1 << 5) | (1 << 6) | (1 << 16) | (1 << 17) | (1 << 18) | (1 << 19) | (1 << 20) | (1 << 21);

  function has(name, words) {
    for (let i = 0; i < words.length; i++) if (name.indexOf(words[i]) >= 0) return true;
    return false;
  }

  // Whole words only: " jp" must not match inside "jpeg".
  function hasWord(name, words) {
    const parts = name.split(/[^a-z0-9]+/);
    for (let i = 0; i < parts.length; i++) if (words.indexOf(parts[i]) >= 0) return true;
    return false;
  }

  function datos(info) {
    const d = info || {};
    const panose = [];
    for (let i = 0; i < 10; i++) {
      const v = d.panose && typeof d.panose.length === 'number' && i < d.panose.length ? Number(d.panose[i]) : 0;
      panose.push(Number.isFinite(v) ? v & 0xff : 0);
    }
    const unicode = [];
    for (let i = 0; i < 4; i++) {
      const v = d.unicode && typeof d.unicode.length === 'number' && i < d.unicode.length ? Number(d.unicode[i]) : 0;
      unicode.push(Number.isFinite(v) ? v >>> 0 : 0);
    }
    let familyClass = 0;
    if (d.familyClass !== null && d.familyClass !== undefined && d.familyClass !== '') {
      const fc = Number(d.familyClass);
      if (Number.isFinite(fc)) familyClass = Math.trunc(fc) & 0xffff;
    }
    let codepages = null;
    if (d.codepages !== null && d.codepages !== undefined && d.codepages !== '') {
      const cp = Number(d.codepages);
      if (Number.isFinite(cp)) codepages = cp >>> 0;
    }
    return {
      family: typeof d.family === 'string' ? d.family : '',
      panose: panose,
      familyClass: familyClass,
      unicode: unicode,
      codepages: codepages
    };
  }

  function categoria(d) {
    const n = d.family.toLowerCase();
    const kind = d.panose[0];
    const cls = (d.familyClass >> 8) & 0xff;

    // Other scripts: the name says so, or no Latin alphabet but another one.
    const noLatin = d.codepages !== null && (d.codepages & CP_LATIN) === 0 && (d.codepages & CP_OTHER) !== 0;
    const unicodeLatin = (d.unicode[0] & 0b11) !== 0;
    if (has(n, LANGUAGES) || hasWord(n, ['jp', 'kr', 'hk', 'cn', 'cjk', 'yu']) || n.indexOf('ms gothic') === 0 || n.indexOf('ms mincho') === 0 || (noLatin && !unicodeLatin)) {
      return 'other';
    }

    // Monospace: PANOSE (Latin text with the "monospaced" proportion) or the
    // name ("JetBrainsMono" yes; "Monotype Corsiva" and "Lucida Sans Unicode" no).
    let monoName = false;
    const words = n.split(/[^a-z0-9]+/);
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if ((w.slice(-4) === 'mono' && w !== 'monotype') || ['code', 'courier', 'typewriter', 'terminal', 'fixedsys'].indexOf(w) >= 0 || w.slice(0, 6) === 'consol') { monoName = true; break; }
    }
    if ((kind === 2 && d.panose[3] === 9) || monoName) return 'mono';

    // Symbols, dingbats and decorative fonts.
    if (kind === 5 || cls === 12 || has(n, ['dings', 'symbol', 'icons', 'mdl2', 'marlett', 'webdings', 'emoji'])) return 'display';

    // Handwriting.
    if (kind === 3 || cls === 10 || has(n, ['script', 'hand', 'brush', 'marker', 'caveat', 'pacifico', 'signature', 'cursive', 'kalam', 'calligraph', 'chancery', 'gochi'])) return 'script';
    if (kind === 4 || cls === 9) return 'display';

    // By the PANOSE of Latin text (serif style); when missing, sFamilyClass.
    if (kind === 2) {
      if (d.panose[1] >= 2 && d.panose[1] <= 10) return 'serif';
      if (d.panose[1] >= 11 && d.panose[1] <= 15) return 'sans';
    }
    if ((cls >= 1 && cls <= 5) || cls === 7) return 'serif';
    if (cls === 8) return 'sans';

    // By the name.
    if (has(n, ['sans', 'grotesk', 'grotesque', 'gothic', 'helvetica', 'arial', 'verdana', 'segoe', 'inter', 'roboto', 'calibri', 'tahoma'])) return 'sans';
    if (has(n, ['serif', 'roman', 'garamond', 'baskerville', 'times', 'georgia', 'bodoni', 'caslon', 'didot', 'slab', 'antiqua', 'book'])) return 'serif';
    return 'display';
  }

  /* Subcategory inside serif or sans, in the manner of the Vox-ATypI groups
   * but with few: old style, transitional, modern (Didone) or slab; grotesque,
   * humanist, geometric or rounded. '' when it is not clear. The name first,
   * then the sFamilyClass subclass, then PANOSE. When the class says something
   * else than the category (Century Gothic calls itself a transitional serif),
   * it is ignored. */
  function subcategoria(d, cat) {
    const n = d.family.toLowerCase();
    const cls = (d.familyClass >> 8) & 0xff;
    const sub = d.familyClass & 0xff;
    if (cat === 'serif') {
      if (has(n, ['slab', 'egyptian', 'rockwell', 'clarendon', 'courier', 'memphis', 'roboto slab', 'zilla', 'arvo', 'bitter', 'crete'])) return 'slab';
      if (has(n, ['bodoni', 'didot', 'didone', 'walbaum', 'playfair', 'abril', 'bodoni moda', 'modern no'])) return 'modern';
      if (has(n, ['baskerville', 'times', 'georgia', 'caslon', 'fournier', 'century', 'cambria', 'constantia', 'charter', 'libre caslon'])) return 'transitional';
      if (has(n, ['garamond', 'jenson', 'bembo', 'palatino', 'minion', 'sabon', 'centaur', 'goudy', 'book antiqua', 'crimson', 'cormorant', 'eb garamond', 'lora', 'alegreya'])) return 'oldstyle';
      if (cls === 1) return 'oldstyle';
      if (cls === 2) return 'transitional';
      if (cls === 3) return 'modern';
      if (cls === 4 || cls === 5) return 'slab';
      if (d.panose[0] === 2) {
        if (d.panose[1] === 6) return 'slab';
        if (d.panose[1] === 7) return 'modern';
        if (d.panose[4] >= 8) return 'modern';
      }
      return '';
    }
    if (cat === 'sans') {
      if (has(n, ['rounded', 'round', 'nunito', 'varela', 'comfortaa', 'quicksand', 'm plus rounded', 'arial rounded'])) return 'rounded';
      if (has(n, ['futura', 'avenir', 'century gothic', 'gotham', 'poppins', 'montserrat', 'geometric', 'josefin', 'urbanist', 'outfit', 'jost', 'kumbh', 'lexend', 'questrial', 'didact', 'tw cen', 'eurostile', 'eras '])) return 'geometric';
      if (has(n, ['gill', 'frutiger', 'myriad', 'segoe', 'calibri', 'candara', 'corbel', 'open sans', 'source sans', 'fira sans', 'noto sans', 'lato', 'optima', 'syntax', 'humanist', 'tahoma', 'verdana', 'trebuchet', 'lucida sans', 'ubuntu', 'pt sans', 'cabin'])) return 'humanist';
      if (has(n, ['helvetica', 'arial', 'grotesk', 'grotesque', 'akzidenz', 'univers', 'franklin', 'inter', 'roboto', 'san francisco', 'sf pro', 'aktiv', 'neue haas', 'archivo', 'work sans', 'dm sans', 'manrope', 'bahnschrift'])) return 'grotesque';
      if (cls === 8) {
        if (sub === 1 || sub === 5 || sub === 6 || sub === 9) return 'grotesque';
        if (sub === 2) return 'humanist';
        if (sub === 3 || sub === 4) return 'geometric';
      }
      if (d.panose[0] === 2) {
        if (d.panose[1] === 14) return 'humanist';
        if (d.panose[1] === 15) return 'rounded';
      }
      return '';
    }
    return '';
  }

  /* The category of a font file from its facts:
   *   { family, panose: [10 bytes], familyClass, codepages, unicode: [4 words] }
   * Returns { id, name, sub, subName }: 'sans', 'serif', 'script', 'display',
   * 'mono' or 'other'; sub and subName are for serif and sans fonts, else ''. */
  function classify(info) {
    const d = datos(info);
    const id = categoria(d);
    const sub = subcategoria(d, id);
    return {
      id: id,
      name: CATEGORIES[id],
      sub: sub,
      subName: sub ? SUBS[id][sub] : ''
    };
  }

  return {
    CATEGORIES: CATEGORIES,
    SUBS: SUBS,
    classify: classify
  };
});
