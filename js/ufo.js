/* FontCraft — UFO (Unified Font Object) packages (js/ufo.js).
 * Build 22, from FontForge (github.com/fontforge/fontforge, GPL-3.0): the
 * Edit Many Formats list of FontForge names UFO (Unified Font Object) first,
 * and the Design With FontForge book and the FontForge docs describe a UFO
 * as a folder of plist files and one .glif file for each glyph. This module
 * writes and reads UFO 3 (also UFO 1 and 2 on read) after the UFO
 * specification at unifiedfontobject.org. Fresh JavaScript; no code copied.
 *
 *   toFiles(font, { folder }) -> { 'metainfo.plist': text, ... }
 *     metainfo.plist, fontinfo.plist, lib.plist (public.glyphOrder),
 *     layercontents.plist, glyphs/contents.plist, glyphs/<name>.glif for
 *     every glyph, and kerning.plist when the font has kerning pairs. With
 *     `folder` (for example 'demo.ufo') every path starts with it.
 *   zipOf(font, options) -> Uint8Array, a stored zip of those files.
 *   fromZip(bytes) -> fromFiles() of the files in a stored zip.
 *   fromFiles(files) -> { font, stats }: a FontCraft font from the files of
 *     a UFO package (paths relative to the .ufo folder, or with it as the
 *     first folder). Throws an Error with a reason for a file set that is
 *     not a UFO, for a bad plist or for a format version above 3.
 *   glif(glyph), parseGlif(text), contourPoints(contour), plist(value),
 *     parsePlist(text), fileName(name, used), xmlEscape(text).
 *
 * Outlines: FontCraft stores TrueType quadratic outlines ({ x, y, on }
 * points in closed contours). GLIF closed contours of quadratic points are
 * written with the point types of the specification: "line" and "qcurve"
 * on-curve points and "offcurve" control points, with no "move" point (a
 * "move" point means an open contour). A cubic segment on read (type
 * "curve" with two off-curve points, what FontForge writes) is changed into
 * two quadratic segments: the cubic is split at the middle and each half
 * gets its closest quadratic. Glyphs without a Unicode value and components
 * are not brought in; stats counts them.
 * UMD: window.FontCraftUFO in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./zip.js'), require('./model.js'));
  else root.FontCraftUFO = factory(root.FontCraftZip, root.FontCraftModel);
})(typeof self !== 'undefined' ? self : this, function (Zip, Model) {
  'use strict';

  const FORMAT_VERSION = 3;
  const CREATOR = 'org.xoxide101.fontcraft';
  const COORD = 16384; // the coordinate limit of the font model

  function xmlEscape(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }

  function entity(text) {
    return String(text || '')
      .replace(/&#x([0-9a-fA-F]+);/g, function (m, h) { return String.fromCodePoint(parseInt(h, 16)); })
      .replace(/&#(\d+);/g, function (m, d) { return String.fromCodePoint(Number(d)); })
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  }

  // ---- property lists (XML plist) ----

  function plistValue(v, pad) {
    if (typeof v === 'string') return pad + '<string>' + xmlEscape(v) + '</string>\n';
    if (typeof v === 'boolean') return pad + (v ? '<true/>' : '<false/>') + '\n';
    if (typeof v === 'number') {
      if (!Number.isFinite(v)) return pad + '<integer>0</integer>\n';
      if (Number.isInteger(v)) return pad + '<integer>' + v + '</integer>\n';
      return pad + '<real>' + String(v) + '</real>\n';
    }
    if (Array.isArray(v)) {
      if (!v.length) return pad + '<array/>\n';
      let out = pad + '<array>\n';
      v.forEach(function (x) { out += plistValue(x, pad + '\t'); });
      return out + pad + '</array>\n';
    }
    const o = v && typeof v === 'object' ? v : {};
    const keys = Object.keys(o).sort();
    if (!keys.length) return pad + '<dict/>\n';
    let out = pad + '<dict>\n';
    keys.forEach(function (k) { out += pad + '\t<key>' + xmlEscape(k) + '</key>\n' + plistValue(o[k], pad + '\t'); });
    return out + pad + '</dict>\n';
  }

  function plist(value) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n' + plistValue(value, '') + '</plist>\n';
  }

  /* parsePlist(text) -> the value of the first element in an XML plist:
   * object for <dict>, array for <array>, string, number or boolean. */
  function parsePlist(text) {
    const s = String(text === null || text === undefined ? '' : text);
    let at = 0;
    function skip() {
      for (;;) {
        while (at < s.length && /\s/.test(s.charAt(at))) at += 1;
        if (s.substr(at, 2) === '<?') { const e = s.indexOf('?>', at); if (e < 0) return; at = e + 2; continue; }
        if (s.substr(at, 4) === '<!--') { const e = s.indexOf('-->', at); if (e < 0) return; at = e + 3; continue; }
        if (s.substr(at, 9) === '<!DOCTYPE') { const e = s.indexOf('>', at); if (e < 0) return; at = e + 1; continue; }
        return;
      }
    }
    function readTag() {
      skip();
      if (s.charAt(at) !== '<') throw new Error('expected a tag');
      const end = s.indexOf('>', at);
      if (end < 0) throw new Error('a tag is not closed');
      const raw = s.slice(at + 1, end).trim();
      at = end + 1;
      const self = raw.charAt(raw.length - 1) === '/';
      const body = self ? raw.slice(0, -1).trim() : raw;
      const sp = body.search(/\s/);
      const name = sp < 0 ? body : body.slice(0, sp);
      if (!self && (name === 'string' || name === 'key' || name === 'integer' || name === 'real' || name === 'data' || name === 'date')) {
        const close = s.indexOf('</' + name + '>', at);
        if (close < 0) throw new Error('<' + name + '> is not closed');
        const content = s.slice(at, close);
        at = close + name.length + 3;
        return { name: name, text: content, self: false };
      }
      return { name: name, text: '', self: self };
    }
    function value(tag) {
      const name = tag.name;
      if (name === 'true') return true;
      if (name === 'false') return false;
      if (name === 'string' || name === 'date' || name === 'data') return entity(tag.text);
      if (name === 'integer') {
        const n = parseInt(tag.text.trim(), 10);
        if (!Number.isFinite(n)) throw new Error('bad integer');
        return n;
      }
      if (name === 'real') {
        const n = Number(tag.text.trim());
        if (!Number.isFinite(n)) throw new Error('bad real');
        return n;
      }
      if (name === 'dict') {
        const out = {};
        if (tag.self) return out;
        for (;;) {
          const t = readTag();
          if (t.name === '/dict') return out;
          if (t.name !== 'key') throw new Error('a dict needs a key, found <' + t.name + '>');
          if (t.self) throw new Error('an empty key');
          const k = entity(t.text);
          out[k] = value(readTag());
        }
      }
      if (name === 'array') {
        const out = [];
        if (tag.self) return out;
        for (;;) {
          const t = readTag();
          if (t.name === '/array') return out;
          out.push(value(t));
        }
      }
      throw new Error('unknown element <' + name + '>');
    }
    const first = readTag();
    if (first.name !== 'plist') throw new Error('no <plist> element');
    return value(readTag());
  }

  // ---- GLIF outlines ----

  function round(v) {
    const n = Math.round(Number(v) || 0);
    return Math.max(-COORD, Math.min(COORD, n));
  }

  /* The points of one closed contour as GLIF points: [{ x, y, type }].
   * The contour starts at an on-curve point. The type of a point is the
   * segment that arrives at it: "line" from an on-curve point, "qcurve"
   * through one or more off-curve points, "offcurve" for a control point.
   * A contour without an on-curve point is written as all off-curve points
   * (the specification reads it as a quadratic contour). */
  function contourPoints(contour) {
    const nodes = (Array.isArray(contour) ? contour : []).filter(function (n) {
      return n && Number.isFinite(Number(n.x)) && Number.isFinite(Number(n.y));
    });
    const n = nodes.length;
    if (!n) return [];
    const pt = function (node, type) { return { x: round(node.x), y: round(node.y), type: type }; };
    let start = -1;
    for (let i = 0; i < n; i++) if (nodes[i].on !== false) { start = i; break; }
    const out = [];
    if (start < 0) {
      nodes.forEach(function (node) { out.push(pt(node, 'offcurve')); });
      return out;
    }
    const prev = nodes[(start - 1 + n) % n];
    out.push(pt(nodes[start], prev.on !== false ? 'line' : 'qcurve'));
    let lastOff = false;
    for (let k = 1; k < n; k++) {
      const node = nodes[(start + k) % n];
      if (node.on === false) { out.push(pt(node, 'offcurve')); lastOff = true; }
      else { out.push(pt(node, lastOff ? 'qcurve' : 'line')); lastOff = false; }
    }
    return out;
  }

  /* A cubic segment (p0, c1, c2, p3) as two quadratic segments: the cubic
   * is split at its middle point and each half gets its closest quadratic
   * (control = (3 (c1 + c2) - p0 - p3) / 4). Returns four nodes: off-curve,
   * on-curve middle, off-curve, on-curve end. */
  function cubicNodes(p0, c1, c2, p3) {
    const mid = function (a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    const ab = mid(p0, c1), bc = mid(c1, c2), cd = mid(c2, p3);
    const abc = mid(ab, bc), bcd = mid(bc, cd);
    const m = mid(abc, bcd);
    const ctrl = function (a, b, c, d) {
      return { x: (3 * (b.x + c.x) - a.x - d.x) / 4, y: (3 * (b.y + c.y) - a.y - d.y) / 4 };
    };
    const off = function (p) { return { x: round(p.x), y: round(p.y), on: false }; };
    const on = function (p) { return { x: round(p.x), y: round(p.y), on: true }; };
    return [off(ctrl(p0, ab, abc, m)), on(m), off(ctrl(m, bcd, cd, p3)), on(p3)];
  }

  /* The nodes of one closed contour from GLIF points. "line", "qcurve" and
   * "move" are on-curve points; "offcurve" points are controls; a "curve"
   * with one or two off-curve points is a quadratic or a cubic segment. */
  function contourNodes(pts) {
    const n = pts.length;
    if (!n) return [];
    let start = -1;
    for (let i = 0; i < n; i++) if (pts[i].type !== 'offcurve') { start = i; break; }
    if (start < 0) {
      return pts.map(function (p) { return { x: round(p.x), y: round(p.y), on: false }; });
    }
    const rot = [];
    for (let i = 0; i < n; i++) rot.push(pts[(start + i) % n]);
    const nodes = [{ x: round(rot[0].x), y: round(rot[0].y), on: true }];
    let last = rot[0];
    let buffer = [];
    for (let k = 1; k <= n; k++) {
      const t = rot[k % n];
      const closing = k === n;
      if (!closing && t.type === 'offcurve') { buffer.push(t); continue; }
      if (t.type === 'curve' && buffer.length >= 2) {
        for (let j = 0; j < buffer.length - 2; j++) nodes.push({ x: round(buffer[j].x), y: round(buffer[j].y), on: false });
        const quad = cubicNodes(last, buffer[buffer.length - 2], buffer[buffer.length - 1], t);
        quad.forEach(function (nd, qi) {
          if (closing && qi === quad.length - 1) return; // the contour closes at its first node
          nodes.push(nd);
        });
      } else {
        buffer.forEach(function (p) { nodes.push({ x: round(p.x), y: round(p.y), on: false }); });
        if (!closing) nodes.push({ x: round(t.x), y: round(t.y), on: true });
      }
      buffer = [];
      if (!closing) last = t;
    }
    return nodes;
  }

  function glif(glyph) {
    const g = glyph && typeof glyph === 'object' ? glyph : {};
    const name = typeof g.name === 'string' && g.name ? g.name : 'notdef';
    const lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<glyph name="' + xmlEscape(name) + '" format="2">');
    lines.push('  <advance width="' + round(Math.max(0, Number(g.advance) || 0)) + '"/>');
    if (Number.isInteger(g.cp)) lines.push('  <unicode hex="' + g.cp.toString(16).toUpperCase().padStart(4, '0') + '"/>');
    const contours = (Array.isArray(g.contours) ? g.contours : []).map(contourPoints).filter(function (c) { return c.length > 0; });
    if (contours.length) {
      lines.push('  <outline>');
      contours.forEach(function (points) {
        lines.push('    <contour>');
        points.forEach(function (p) {
          lines.push('      <point x="' + p.x + '" y="' + p.y + '" type="' + p.type + '"/>');
        });
        lines.push('    </contour>');
      });
      lines.push('  </outline>');
    }
    lines.push('</glyph>');
    return lines.join('\n') + '\n';
  }

  function attr(attrs, key) {
    const m = new RegExp('\\b' + key + '="([^"]*)"').exec(attrs);
    return m ? entity(m[1]) : '';
  }

  /* parseGlif(text) -> { name, advance, unicodes, contours, components }. */
  function parseGlif(text) {
    const s = String(text === null || text === undefined ? '' : text);
    const head = /<glyph\b([^>]*)>/.exec(s);
    if (!head) throw new Error('a .glif file has no <glyph> element');
    const out = { name: attr(head[1], 'name'), advance: 0, unicodes: [], contours: [], components: 0 };
    const adv = /<advance\b([^>]*?)\/?>/.exec(s);
    if (adv) {
      const w = Number(attr(adv[1], 'width'));
      if (Number.isFinite(w)) out.advance = w;
    }
    const uni = /<unicode\b([^>]*?)\/?>/g;
    let m;
    while ((m = uni.exec(s))) {
      const hex = attr(m[1], 'hex');
      if (/^[0-9a-fA-F]{1,6}$/.test(hex)) out.unicodes.push(parseInt(hex, 16));
    }
    const outline = /<outline\b[^>]*>([\s\S]*?)<\/outline>/.exec(s);
    const body = outline ? outline[1] : '';
    const comp = /<component\b[^>]*?\/?>/g;
    while (comp.exec(body)) out.components += 1;
    const cRe = /<contour\b[^>]*>([\s\S]*?)<\/contour>/g;
    let cm;
    while ((cm = cRe.exec(body))) {
      const pts = [];
      const pRe = /<point\b([^>]*?)\/?>/g;
      let pm;
      while ((pm = pRe.exec(cm[1]))) {
        const a = pm[1];
        const x = Number(attr(a, 'x'));
        const y = Number(attr(a, 'y'));
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        pts.push({ x: x, y: y, type: attr(a, 'type') || 'offcurve' });
      }
      const nodes = contourNodes(pts);
      if (nodes.length) out.contours.push(nodes);
    }
    return out;
  }

  // ---- UFO file set ----

  /* A safe GLIF file name for a glyph name: A.glif, space.glif, uni00E9.glif.
   * Names that clash get _2, _3 and so on; `used` (lower case names already
   * taken) is updated. */
  function fileName(name, used) {
    const taken = used && typeof used === 'object' ? used : {};
    let base = String(name === null || name === undefined ? '' : name).replace(/[^A-Za-z0-9_.-]+/g, '_').replace(/^_+|_+$/g, '');
    if (!base || base === '.' || base === '..') base = 'glyph';
    let file = base + '.glif';
    let n = 1;
    while (taken[file.toLowerCase()]) {
      n += 1;
      file = base + '_' + n + '.glif';
    }
    taken[file.toLowerCase()] = true;
    return file;
  }

  /* The files of a UFO package for a FontCraft font: { path: text }. */
  function toFiles(font, options) {
    const f = font && typeof font === 'object' ? font : {};
    const opt = options && typeof options === 'object' ? options : {};
    const prefix = typeof opt.folder === 'string' && opt.folder.trim() ? opt.folder.trim().replace(/\/+$/, '') + '/' : '';
    const glyphs = f.glyphs && typeof f.glyphs === 'object' ? f.glyphs : {};
    const files = {};
    const order = [];
    const contents = {};
    const names = {};
    const used = {};
    const glifs = {};
    Object.keys(glyphs).forEach(function (key) {
      const g = glyphs[key];
      if (!g || typeof g !== 'object') return;
      const name = typeof g.name === 'string' && g.name ? g.name : key;
      if (names[name]) return;
      names[name] = true;
      order.push(name);
      const file = fileName(name, used);
      contents[name] = file;
      glifs['glyphs/' + file] = glif(Object.assign({}, g, { name: name }));
    });
    const info = {
      familyName: String(f.family || 'Untitled font'),
      styleName: String(f.style || 'Regular'),
      unitsPerEm: round(Math.max(1, Number(f.unitsPerEm) || 1000)),
      ascender: round(Number(f.ascender) || 0),
      descender: round(Number(f.descender) || 0),
      xHeight: round(Number(f.xHeight) || 0),
      capHeight: round(Number(f.capHeight) || 0)
    };
    if (f.designer) info.openTypeNameDesigner = String(f.designer);
    if (f.licence) info.copyright = String(f.licence);
    if (f.meta && f.meta.note) info.note = String(f.meta.note);
    files[prefix + 'metainfo.plist'] = plist({ creator: CREATOR, formatVersion: FORMAT_VERSION });
    files[prefix + 'fontinfo.plist'] = plist(info);
    files[prefix + 'layercontents.plist'] = plist([['public.default', 'glyphs']]);
    files[prefix + 'lib.plist'] = plist({ 'public.glyphOrder': order });
    files[prefix + 'glyphs/contents.plist'] = plist(contents);
    const kern = {};
    (Array.isArray(f.kerning) ? f.kerning : []).forEach(function (pair) {
      if (!pair || !names[pair.left] || !names[pair.right]) return;
      const v = round(Number(pair.value) || 0);
      if (!v) return;
      if (!kern[pair.left]) kern[pair.left] = {};
      kern[pair.left][pair.right] = v;
    });
    if (Object.keys(kern).length) files[prefix + 'kerning.plist'] = plist(kern);
    Object.keys(glifs).forEach(function (k) { files[prefix + k] = glifs[k]; });
    return files;
  }

  function zipOf(font, options) {
    const files = toFiles(font, options);
    const list = Object.keys(files).map(function (name) { return { name: name, data: files[name] }; });
    return Zip.buildZip(list, options && options.now ? { now: options.now } : undefined);
  }

  function decode(value) {
    if (typeof value === 'string') return value;
    if (value instanceof Uint8Array) return new TextDecoder('utf-8').decode(value);
    if (value && value.buffer instanceof ArrayBuffer) return new TextDecoder('utf-8').decode(new Uint8Array(value.buffer, value.byteOffset || 0, value.byteLength));
    return null;
  }

  /* fromFiles(files) -> { font, stats }. `files` maps a path to its text or
   * bytes. The UFO folder may be at the start of every path ('name.ufo/…')
   * or not. Throws an Error when the files are not a UFO package. */
  function fromFiles(files) {
    const all = {};
    if (files && typeof files === 'object' && !Array.isArray(files)) {
      Object.keys(files).forEach(function (key) {
        const text = decode(files[key]);
        if (text !== null) all[String(key).replace(/\\/g, '/')] = text;
      });
    }
    let prefix = null;
    Object.keys(all).forEach(function (key) {
      if (/(^|\/)metainfo\.plist$/.test(key)) {
        const p = key.slice(0, key.length - 'metainfo.plist'.length);
        if (prefix === null || p.length < prefix.length) prefix = p;
      }
    });
    if (prefix === null) throw new Error('not a UFO package: there is no metainfo.plist');
    const get = function (rel) {
      const v = all[prefix + rel];
      return typeof v === 'string' ? v : null;
    };
    let meta;
    try { meta = parsePlist(get('metainfo.plist')); } catch (err) { throw new Error('metainfo.plist could not be read (' + err.message + ')'); }
    if (!meta || typeof meta !== 'object' || Array.isArray(meta)) throw new Error('metainfo.plist is empty');
    const version = Number(meta.formatVersion);
    if (!Number.isFinite(version) || Math.floor(version) < 1) throw new Error('metainfo.plist has no format version');
    if (Math.floor(version) > FORMAT_VERSION) throw new Error('this UFO has format version ' + meta.formatVersion + '; FontCraft reads UFO 1, 2 and 3');
    let info = {};
    const infoText = get('fontinfo.plist');
    if (infoText !== null) {
      try { info = parsePlist(infoText) || {}; } catch (err) { throw new Error('fontinfo.plist could not be read (' + err.message + ')'); }
    }
    if (!info || typeof info !== 'object' || Array.isArray(info)) info = {};
    let contents = {};
    const cText = get('glyphs/contents.plist');
    if (cText !== null) {
      try { contents = parsePlist(cText) || {}; } catch (err) { throw new Error('glyphs/contents.plist could not be read (' + err.message + ')'); }
    }
    if (!contents || typeof contents !== 'object' || Array.isArray(contents)) contents = {};
    let order = [];
    const libText = get('lib.plist');
    if (libText !== null) {
      try {
        const lib = parsePlist(libText) || {};
        if (Array.isArray(lib['public.glyphOrder'])) order = lib['public.glyphOrder'].filter(function (x) { return typeof x === 'string'; });
      } catch (err) { order = []; }
    }
    const names = [];
    const seen = {};
    const add = function (name) {
      if (typeof name === 'string' && name && !seen[name] && typeof contents[name] === 'string') { seen[name] = true; names.push(name); }
    };
    order.forEach(add);
    Object.keys(contents).forEach(add);

    const font = Model.createFont({ family: info.familyName || 'Untitled font', style: info.styleName || 'Regular' });
    if (info.unitsPerEm !== undefined) font.unitsPerEm = info.unitsPerEm;
    if (info.ascender !== undefined) font.ascender = info.ascender;
    if (info.descender !== undefined) font.descender = info.descender;
    if (info.xHeight !== undefined) font.xHeight = info.xHeight;
    if (info.capHeight !== undefined) font.capHeight = info.capHeight;
    font.designer = typeof info.openTypeNameDesigner === 'string' ? info.openTypeNameDesigner : (typeof info.designer === 'string' ? info.designer : '');
    font.licence = typeof info.copyright === 'string' ? info.copyright : '';
    if (typeof info.note === 'string') font.meta.note = info.note;
    font.glyphs = { notdef: Model.createGlyph(null, Model.DEFAULT_ADVANCE) };
    const byGlif = {};
    const stats = { files: names.length, glyphs: 0, noUnicode: 0, unreadable: 0, components: 0, skipped: 0 };
    names.forEach(function (name) {
      const file = contents[name];
      const text = get('glyphs/' + file);
      if (text === null) { stats.unreadable += 1; return; }
      let g;
      try { g = parseGlif(text); } catch (err) { stats.unreadable += 1; return; }
      stats.components += g.components;
      if (!g.unicodes.length) { stats.noUnicode += 1; return; }
      const cp = g.unicodes[0];
      if (!Number.isInteger(cp) || cp < 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) { stats.noUnicode += 1; return; }
      const canonical = Model.glyphName(cp);
      if (font.glyphs[canonical]) { stats.skipped += 1; return; }
      const advance = Number.isFinite(g.advance) && g.advance > 0 ? g.advance : Model.defaultAdvance(cp);
      font.glyphs[canonical] = { name: canonical, cp: cp, advance: advance, contours: g.contours };
      byGlif[name] = canonical;
      stats.glyphs += 1;
    });
    if (!stats.glyphs) throw new Error('the UFO has no glyph with a Unicode value');
    const kText = get('kerning.plist');
    if (kText !== null) {
      try {
        const k = parsePlist(kText) || {};
        Object.keys(k).forEach(function (left) {
          const inner = k[left];
          if (!inner || typeof inner !== 'object' || Array.isArray(inner)) return;
          const l = byGlif[left] || (font.glyphs[left] ? left : '');
          if (!l) return;
          Object.keys(inner).forEach(function (right) {
            const r = byGlif[right] || (font.glyphs[right] ? right : '');
            const v = Number(inner[right]);
            if (!r || !Number.isFinite(v) || !v) return;
            font.kerning.push({ left: l, right: r, value: v });
          });
        });
      } catch (err) { font.kerning = []; }
    }
    const clean = Model.cleanFont(font);
    if (!clean) throw new Error('the UFO files do not make a font');
    stats.glyphs = Object.keys(clean.glyphs).length - 1;
    return { font: clean, stats: stats, formatVersion: Math.floor(version), creator: typeof meta.creator === 'string' ? meta.creator : '' };
  }

  function fromZip(bytes) {
    const z = Zip.readZip(bytes);
    return fromFiles(z.files);
  }

  /* True when a zip holds a UFO package: it has a metainfo.plist (for a
   * quick message before the full read). */
  function looksLikeUFO(names) {
    return (Array.isArray(names) ? names : []).some(function (n) { return /(^|\/)metainfo\.plist$/.test(String(n)); });
  }

  return {
    FORMAT_VERSION: FORMAT_VERSION,
    CREATOR: CREATOR,
    COORD: COORD,
    xmlEscape: xmlEscape,
    plist: plist,
    parsePlist: parsePlist,
    contourPoints: contourPoints,
    contourNodes: contourNodes,
    cubicNodes: cubicNodes,
    glif: glif,
    parseGlif: parseGlif,
    fileName: fileName,
    toFiles: toFiles,
    zipOf: zipOf,
    fromFiles: fromFiles,
    fromZip: fromZip,
    looksLikeUFO: looksLikeUFO
  };
});
