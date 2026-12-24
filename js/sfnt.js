/* FontCraft — read a font file (js/sfnt.js).
 *
 * Reads TrueType (.ttf, `glyf`) and CFF OpenType (.otf) files, in the page
 * and in Node. Nothing is rasterised: a glyph comes back as closed contours
 * of vector nodes { x, y, on }, the same shape js/model.js uses.
 *
 * - TrueType outlines keep their on-curve and off-curve (quadratic) points
 *   exactly as the file stores them. Composite glyphs are flattened with
 *   their transform (offset, scale, 2x2) into plain contours.
 * - CFF outlines are cubic. Each cubic becomes one or more quadratic
 *   segments within CURVE_TOLERANCE (0.25 font units), so the whole editor
 *   stays in one quadratic vector model; a 1000-unit em is accurate to
 *   1/4000 em.
 *
 * The reader is lazy: parse() reads the tables, the names and the cmap; a
 * glyph's contours are decoded only when contours(gid) is called.
 *
 * Browser: window.FontCraftSfnt.  Node: require('./js/sfnt.js').
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FontCraftSfnt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CURVE_TOLERANCE = 0.25;
  const MAX_COMPOSITE_DEPTH = 6;

  function u16(b, o) { return (b[o] << 8) | b[o + 1]; }
  function i16(b, o) { const v = u16(b, o); return v & 0x8000 ? v - 0x10000 : v; }
  function u32(b, o) { return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0; }
  function i32(b, o) { return (b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]; }
  function tagOf(b, o) { return String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]); }
  function f2dot14(b, o) { return i16(b, o) / 16384; }

  function toBytes(input) {
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    throw new Error('The font data is not bytes.');
  }

  /* A short, stable key for a font file: two 32-bit FNV-1a hashes + the byte
   * length. It names the IndexedDB copy and links a saved project to it. */
  function keyFor(input) {
    const b = toBytes(input);
    let h1 = 0x811c9dc5;
    let h2 = 0xcbf29ce4;
    for (let i = 0; i < b.length; i++) {
      h1 ^= b[i];
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= b[b.length - 1 - i];
      h2 = Math.imul(h2, 0x01000193) >>> 0;
    }
    const hex = function (v) { return (v >>> 0).toString(16).padStart(8, '0'); };
    return hex(h1) + hex(h2) + '-' + b.length.toString(16);
  }

  // ---- cubic to quadratic (keeps the curve vector) ----

  /* One cubic (p0, c1, c2, p3) as a list of quadratics { cx, cy, x, y },
   * split in half until every piece is within `tol` of the cubic. The error
   * bound is the standard (sqrt(3)/36) * |p3 - 3c2 + 3c1 - p0| for the best
   * single quadratic control (3c1 - p0 + 3c2 - p3) / 4. */
  function cubicToQuadratics(p0x, p0y, c1x, c1y, c2x, c2y, p3x, p3y, tol, out, depth) {
    const limit = tol === undefined ? CURVE_TOLERANCE : tol;
    const d = depth || 0;
    const qx = (3 * c1x - p0x + 3 * c2x - p3x) / 4;
    const qy = (3 * c1y - p0y + 3 * c2y - p3y) / 4;
    const dx = p3x - 3 * c2x + 3 * c1x - p0x;
    const dy = p3y - 3 * c2y + 3 * c1y - p0y;
    const err = (Math.sqrt(3) / 36) * Math.hypot(dx, dy);
    if (err <= limit || d >= 9) {
      out.push({ cx: qx, cy: qy, x: p3x, y: p3y });
      return out;
    }
    const a1x = (p0x + c1x) / 2;
    const a1y = (p0y + c1y) / 2;
    const b1x = (c1x + c2x) / 2;
    const b1y = (c1y + c2y) / 2;
    const c1x2 = (c2x + p3x) / 2;
    const c1y2 = (c2y + p3y) / 2;
    const a2x = (a1x + b1x) / 2;
    const a2y = (a1y + b1y) / 2;
    const b2x = (b1x + c1x2) / 2;
    const b2y = (b1y + c1y2) / 2;
    const mx = (a2x + b2x) / 2;
    const my = (a2y + b2y) / 2;
    cubicToQuadratics(p0x, p0y, a1x, a1y, a2x, a2y, mx, my, tol, out, d + 1);
    cubicToQuadratics(mx, my, b2x, b2y, c1x2, c1y2, p3x, p3y, tol, out, d + 1);
    return out;
  }

  /* Largest distance between a cubic and its quadratic background (in font
   * units), used by the tests to prove the tolerance holds. */
  function cubicError(p0x, p0y, c1x, c1y, c2x, c2y, p3x, p3y) {
    const dx = p3x - 3 * c2x + 3 * c1x - p0x;
    const dy = p3y - 3 * c2y + 3 * c1y - p0y;
    return (Math.sqrt(3) / 36) * Math.hypot(dx, dy);
  }

  // ---- table directory ----

  function readTables(bytes) {
    if (!bytes || bytes.length < 12) throw new Error('This file is too short to be a font.');
    const sfnt = u32(bytes, 0);
    if (sfnt === 0x74746366) throw new Error('Font collections (.ttc) are opened face by face: pick one face first with FontCraftCollection.extract, then parse the face bytes.');
    if (sfnt === 0x774F4646 || sfnt === 0x774F4632) throw new Error('This is a WOFF file. Unpack it first with FontCraftWOFF.toSfnt, then parse the sfnt bytes.');
    if (sfnt !== 0x00010000 && sfnt !== 0x4F54544F && sfnt !== 0x74727565) {
      throw new Error('This file is not a TrueType or OpenType font.');
    }
    const num = u16(bytes, 4);
    if (num < 1 || num > 256) throw new Error('The font has no readable table list.');
    const tables = {};
    for (let i = 0; i < num; i++) {
      const r = 12 + 16 * i;
      const tag = tagOf(bytes, r);
      const off = u32(bytes, r + 8);
      const len = u32(bytes, r + 12);
      if (off + len > bytes.length) throw new Error('Table ' + tag.trim() + ' runs outside the file.');
      tables[tag] = { offset: off, length: len };
    }
    return { sfnt, tables };
  }

  // ---- name ----

  function decodeUtf16be(b, off, len) {
    let s = '';
    const end = off + len - (len & 1);
    for (let p = off; p < end; p += 2) s += String.fromCharCode(u16(b, p));
    return s;
  }

  function decodeLatin(b, off, len) {
    let s = '';
    for (let p = off; p < off + len; p++) {
      const c = b[p];
      s += c >= 32 && c < 127 ? String.fromCharCode(c) : ' ';
    }
    return s;
  }

  function readNames(bytes, tab) {
    const out = {};
    if (!tab) return out;
    const o = tab.offset;
    const count = u16(bytes, o + 2);
    const strOff = o + u16(bytes, o + 4);
    const best = {};
    for (let i = 0; i < count; i++) {
      const r = o + 6 + 12 * i;
      if (r + 12 > o + tab.length) break;
      const pid = u16(bytes, r);
      const eid = u16(bytes, r + 2);
      const lang = u16(bytes, r + 4);
      const nid = u16(bytes, r + 6);
      const len = u16(bytes, r + 8);
      const off = strOff + u16(bytes, r + 10);
      if (off + len > bytes.length) continue;
      let score = 0;
      let text = '';
      if (pid === 3 && eid === 1) { score = lang === 0x409 ? 5 : 4; text = decodeUtf16be(bytes, off, len); }
      else if (pid === 0) { score = 3; text = decodeUtf16be(bytes, off, len); }
      else if (pid === 1 && eid === 0) { score = lang === 0 ? 2 : 1; text = decodeLatin(bytes, off, len); }
      if (!score) continue;
      text = text.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
      if (!text) continue;
      if (!best[nid] || score > best[nid].score) best[nid] = { score, text };
    }
    for (const id of Object.keys(best)) out[id] = best[id].text;
    return out;
  }

  // ---- cmap ----

  function parseFormat4(bytes, o) {
    const map = new Map();
    const segX2 = u16(bytes, o + 6);
    const seg = segX2 / 2;
    const endO = o + 14;
    const startO = endO + segX2 + 2;
    const deltaO = startO + segX2;
    const rangeO = deltaO + segX2;
    for (let s = 0; s < seg; s++) {
      const end = u16(bytes, endO + 2 * s);
      const start = u16(bytes, startO + 2 * s);
      const delta = i16(bytes, deltaO + 2 * s);
      const ro = u16(bytes, rangeO + 2 * s);
      if (start === 0xFFFF) break;
      for (let cp = start; cp <= end && cp !== 0xFFFF; cp++) {
        let gid;
        if (ro === 0) gid = (cp + delta) & 0xFFFF;
        else {
          const at = rangeO + 2 * s + ro + 2 * (cp - start);
          if (at + 1 >= bytes.length) continue;
          gid = u16(bytes, at);
          if (gid) gid = (gid + delta) & 0xFFFF;
        }
        if (gid) map.set(cp, gid);
      }
    }
    return { map, format: 4 };
  }

  function parseFormat12(bytes, o) {
    const map = new Map();
    const groups = u32(bytes, o + 12);
    const base = o + 16;
    for (let g = 0; g < groups; g++) {
      const r = base + 12 * g;
      const start = u32(bytes, r);
      const end = u32(bytes, r + 4);
      const gid = u32(bytes, r + 8);
      const last = Math.min(end, 0x10FFFF);
      for (let cp = start; cp <= last; cp++) {
        const id = gid + (cp - start);
        if (id) map.set(cp, id);
      }
    }
    return { map, format: 12 };
  }

  function parseFormat6(bytes, o) {
    const map = new Map();
    const first = u16(bytes, o + 6);
    const count = u16(bytes, o + 8);
    for (let i = 0; i < count; i++) {
      const gid = u16(bytes, o + 10 + 2 * i);
      if (gid) map.set(first + i, gid);
    }
    return { map, format: 6 };
  }

  function parseFormat0(bytes, o) {
    const map = new Map();
    for (let cp = 0; cp < 256; cp++) {
      const gid = bytes[o + 6 + cp];
      if (gid) map.set(cp, gid);
    }
    return { map, format: 0 };
  }

  function readCmap(bytes, tab) {
    const out = { cpToGid: new Map(), gidToCp: new Map(), codepoints: [], format: 0 };
    if (!tab) return out;
    const base = tab.offset;
    const n = u16(bytes, base + 2);
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < n; i++) {
      const r = base + 4 + 8 * i;
      if (r + 8 > base + tab.length) break;
      const pid = u16(bytes, r);
      const eid = u16(bytes, r + 2);
      const off = base + u32(bytes, r + 4);
      const fmt = u16(bytes, off);
      let score = -1;
      if (fmt === 12 && ((pid === 3 && eid === 10) || (pid === 0 && (eid === 4 || eid === 6)))) score = 100;
      else if (fmt === 4 && ((pid === 3 && eid === 1) || (pid === 0 && (eid === 3 || eid === 0 || eid === 2)))) score = 60;
      else if (fmt === 6 && ((pid === 3 && eid === 1) || pid === 0)) score = 40;
      else if (fmt === 0 && (pid === 1 || pid === 0)) score = 10;
      if (score > bestScore) { bestScore = score; best = { fmt, off }; }
    }
    if (!best) return out;
    let parsed;
    if (best.fmt === 12) parsed = parseFormat12(bytes, best.off);
    else if (best.fmt === 4) parsed = parseFormat4(bytes, best.off);
    else if (best.fmt === 6) parsed = parseFormat6(bytes, best.off);
    else parsed = parseFormat0(bytes, best.off);
    const cps = [];
    for (const [cp, gid] of parsed.map) {
      if (cp >= 0xD800 && cp <= 0xDFFF) continue;
      out.cpToGid.set(cp, gid);
      if (!out.gidToCp.has(gid)) out.gidToCp.set(gid, cp);
      cps.push(cp);
    }
    cps.sort(function (a, b) { return a - b; });
    out.codepoints = cps;
    out.format = parsed.format;
    return out;
  }

  // ---- TrueType glyf ----

  function readGlyfParser(bytes, glyfTab, locaTab, glyphCount, longLoca) {
    const offsets = new Array(glyphCount + 1);
    for (let i = 0; i <= glyphCount; i++) {
      offsets[i] = longLoca ? u32(bytes, locaTab.offset + 4 * i) : 2 * u16(bytes, locaTab.offset + 2 * i);
    }
    const base = glyfTab.offset;
    const glyfLen = glyfTab.length;

    function range(gid) {
      if (gid < 0 || gid >= glyphCount) return null;
      const a = offsets[gid];
      const b = offsets[gid + 1];
      if (b <= a || a >= glyfLen) return null;
      return { a: base + a, b: base + Math.min(b, glyfLen) };
    }

    function simple(start, end) {
      const nc = i16(bytes, start);
      let p = start + 10;
      const ends = [];
      for (let c = 0; c < nc; c++) { ends.push(u16(bytes, p)); p += 2; }
      const instr = u16(bytes, p);
      p += 2 + instr;
      const count = nc ? ends[nc - 1] + 1 : 0;
      if (count > 65535) throw new Error('Glyph has too many points.');
      const flags = new Uint8Array(count);
      let i = 0;
      while (i < count) {
        if (p >= end) throw new Error('Glyph data is cut short.');
        const f = bytes[p++];
        flags[i++] = f;
        if (f & 0x08) {
          const rep = bytes[p++];
          for (let k = 0; k < rep && i < count; k++) flags[i++] = f;
        }
      }
      const xs = new Int32Array(count);
      const ys = new Int32Array(count);
      let v = 0;
      for (i = 0; i < count; i++) {
        const f = flags[i];
        if (f & 0x02) { const d = bytes[p++]; v += (f & 0x10) ? d : -d; }
        else if (!(f & 0x10)) { v += i16(bytes, p); p += 2; }
        xs[i] = v;
      }
      v = 0;
      for (i = 0; i < count; i++) {
        const f = flags[i];
        if (f & 0x04) { const d = bytes[p++]; v += (f & 0x20) ? d : -d; }
        else if (!(f & 0x20)) { v += i16(bytes, p); p += 2; }
        ys[i] = v;
      }
      const contours = [];
      let s = 0;
      for (let c = 0; c < nc; c++) {
        const e = ends[c];
        if (e < s || e >= count) break;
        const nodes = [];
        for (i = s; i <= e; i++) nodes.push({ x: xs[i], y: ys[i], on: !!(flags[i] & 0x01) });
        if (nodes.length) contours.push(nodes);
        s = e + 1;
      }
      return contours;
    }

    function composite(start, end, depth, seen) {
      let p = start + 10;
      const contours = [];
      let more = true;
      let guard = 0;
      while (more) {
        if (p + 4 > end || ++guard > 64) break;
        const flags = u16(bytes, p);
        const gid = u16(bytes, p + 2);
        p += 4;
        let a1 = 0;
        let a2 = 0;
        if (flags & 0x0001) {
          if (flags & 0x0002) { a1 = i16(bytes, p); a2 = i16(bytes, p + 2); }
          else { a1 = u16(bytes, p); a2 = u16(bytes, p + 2); }
          p += 4;
        } else {
          if (flags & 0x0002) {
            a1 = bytes[p]; if (a1 > 127) a1 -= 256;
            a2 = bytes[p + 1]; if (a2 > 127) a2 -= 256;
          } else { a1 = bytes[p]; a2 = bytes[p + 1]; }
          p += 2;
        }
        let xx = 1, xy = 0, yx = 0, yy = 1;
        if (flags & 0x0008) { xx = yy = f2dot14(bytes, p); p += 2; }
        else if (flags & 0x0040) { xx = f2dot14(bytes, p); yy = f2dot14(bytes, p + 2); p += 4; }
        else if (flags & 0x0080) {
          xx = f2dot14(bytes, p); xy = f2dot14(bytes, p + 2);
          yx = f2dot14(bytes, p + 4); yy = f2dot14(bytes, p + 6); p += 8;
        }
        const comp = decode(gid, depth + 1, seen);
        const tf = function (x, y) { return { x: xx * x + xy * y, y: yx * x + yy * y }; };
        let dx = 0;
        let dy = 0;
        if (flags & 0x0002) {
          dx = a1;
          dy = a2;
          if ((flags & 0x0800) && !(flags & 0x1000)) {
            const o = tf(dx, dy);
            dx = o.x;
            dy = o.y;
          }
        } else {
          const parentPts = [];
          for (const c of contours) for (const n of c) parentPts.push(n);
          const compPts = [];
          for (const c of comp) for (const n of c) compPts.push(n);
          const pa = parentPts[a1];
          const pb = compPts[a2];
          if (pa && pb) {
            const o = tf(pb.x, pb.y);
            dx = pa.x - o.x;
            dy = pa.y - o.y;
          }
        }
        for (const c of comp) {
          const out = [];
          for (const n of c) {
            const o = tf(n.x, n.y);
            out.push({ x: Math.round(o.x + dx), y: Math.round(o.y + dy), on: n.on });
          }
          if (out.length) contours.push(out);
        }
        more = !!(flags & 0x0020);
      }
      return contours;
    }

    function decode(gid, depth, seen) {
      const r = range(gid);
      if (!r) return [];
      if (depth > MAX_COMPOSITE_DEPTH) return [];
      const seenSet = seen || new Set();
      if (seenSet.has(gid)) return [];
      seenSet.add(gid);
      const nc = i16(bytes, r.a);
      const out = nc >= 0 ? simple(r.a, r.b) : composite(r.a, r.b, depth, seenSet);
      seenSet.delete(gid);
      return out;
    }

    function header(gid) {
      const r = range(gid);
      if (!r || r.b - r.a < 10) return null;
      const nc = i16(bytes, r.a);
      return { numberOfContours: nc, xMin: i16(bytes, r.a + 2), yMin: i16(bytes, r.a + 4), xMax: i16(bytes, r.a + 6), yMax: i16(bytes, r.a + 8) };
    }

    return { decode, range, header };
  }

  // ---- CFF (Type 2 charstrings) ----

  function cffIndex(bytes, pos) {
    const count = u16(bytes, pos);
    if (count === 0) return { count: 0, items: [], end: pos + 2 };
    const offSize = bytes[pos + 2];
    if (offSize < 1 || offSize > 4) throw new Error('The CFF index is damaged.');
    let p = pos + 3;
    const offsets = new Array(count + 1);
    for (let i = 0; i <= count; i++) {
      let v = 0;
      for (let k = 0; k < offSize; k++) v = v * 256 + bytes[p++];
      offsets[i] = v;
    }
    const dataStart = p - 1;
    const items = [];
    for (let i = 0; i < count; i++) items.push({ start: dataStart + offsets[i], end: dataStart + offsets[i + 1] });
    return { count, items, end: dataStart + offsets[count] };
  }

  function cffDict(bytes, start, end) {
    const out = {};
    const stack = [];
    let p = start;
    while (p < end) {
      const b0 = bytes[p];
      if (b0 <= 21) {
        let op = b0;
        p++;
        if (b0 === 12) { op = 1200 + bytes[p]; p++; }
        out[op] = stack.slice();
        stack.length = 0;
      } else if (b0 === 28) {
        stack.push(i16(bytes, p + 1)); p += 3;
      } else if (b0 === 29) {
        stack.push(i32(bytes, p + 1)); p += 5;
      } else if (b0 === 30) {
        p++;
        while (p < end) {
          const v = bytes[p++];
          if ((v & 0x0F) === 0x0F || (v >> 4) === 0x0F) break;
        }
        stack.push(0);
      } else if (b0 >= 32 && b0 <= 246) {
        stack.push(b0 - 139); p++;
      } else if (b0 >= 247 && b0 <= 250) {
        stack.push((b0 - 247) * 256 + bytes[p + 1] + 108); p += 2;
      } else if (b0 >= 251 && b0 <= 254) {
        stack.push(-(b0 - 251) * 256 - bytes[p + 1] - 108); p += 2;
      } else {
        p++;
      }
    }
    return out;
  }

  function subrBias(count) {
    return count < 1240 ? 107 : count < 33900 ? 1131 : 32768;
  }

  function readCff(bytes, tab, glyphCount) {
    const base = tab.offset;
    const end = base + tab.length;
    const hdrSize = bytes[base + 2];
    let p = base + hdrSize;
    p = cffIndex(bytes, p).end; // Name INDEX
    const topIndex = cffIndex(bytes, p);
    if (!topIndex.count) throw new Error('The CFF table has no top dictionary.');
    const top = cffDict(bytes, topIndex.items[0].start, topIndex.items[0].end);
    const stringIndex = cffIndex(bytes, topIndex.end);
    const gsubrs = cffIndex(bytes, stringIndex.end);
    if (!top[17]) throw new Error('The CFF table has no CharStrings.');
    const charStrings = cffIndex(bytes, base + top[17][0]);

    function privateFor(pair) {
      if (!pair || pair.length < 2) return { subrs: [], nominal: 0, dflt: 0 };
      const size = pair[0];
      const off = base + pair[1];
      if (size < 0 || off + size > end) return { subrs: [], nominal: 0, dflt: 0 };
      const dict = cffDict(bytes, off, off + size);
      const subrs = dict[19] ? cffIndex(bytes, off + dict[19][0]) : { count: 0, items: [] };
      return { subrs, nominal: dict[21] ? dict[21][0] : 0, dflt: dict[20] ? dict[20][0] : 0 };
    }

    let single = null;
    let fdPrivs = null;
    let fdSelect = null;
    if (top[1236]) {
      // CID-keyed: FDArray (1206) and FDSelect (1207)
      const fdArray = cffIndex(bytes, base + top[1236][0]);
      fdPrivs = [];
      for (const item of fdArray.items) {
        const dict = cffDict(bytes, item.start, item.end);
        fdPrivs.push(privateFor(dict[18]));
      }
      if (top[1237]) {
        const o = base + top[1237][0];
        const fmt = bytes[o];
        fdSelect = new Uint16Array(glyphCount);
        if (fmt === 0) {
          for (let g = 0; g < glyphCount; g++) fdSelect[g] = bytes[o + 1 + g];
        } else if (fmt === 3) {
          const nRanges = u16(bytes, o + 1);
          let q = o + 3;
          const firsts = [];
          const fds = [];
          for (let i = 0; i < nRanges; i++) {
            firsts.push(u16(bytes, q));
            fds.push(bytes[q + 2]);
            q += 3;
          }
          const sentinel = u16(bytes, q);
          for (let i = 0; i < nRanges; i++) {
            const from = firsts[i];
            const to = i + 1 < nRanges ? firsts[i + 1] : sentinel;
            for (let g = from; g < to && g < glyphCount; g++) fdSelect[g] = fds[i];
          }
        } else {
          throw new Error('Unsupported CFF FDSelect format ' + fmt + '.');
        }
      }
    } else {
      single = privateFor(top[18]);
    }

    function fontFor(gid) {
      if (!fdPrivs) return single;
      const i = fdSelect ? fdSelect[gid] : 0;
      return fdPrivs[i] || fdPrivs[0] || { subrs: [], nominal: 0, dflt: 0 };
    }

    const csCount = charStrings.count;

    function decode(gid) {
      if (gid < 0 || gid >= csCount) return [];
      const item = charStrings.items[gid];
      const font = fontFor(gid);
      const contours = [];
      let cur = null;
      let x = 0;
      let y = 0;
      let nStems = 0;
      const stack = [];
      const transient = [];
      const subrDepth = { n: 0 };

      function moveTo(nx, ny) {
        if (cur && cur.length > 1) contours.push(cur);
        x = nx;
        y = ny;
        cur = [{ x: x, y: y, on: true }];
      }
      function ensureCur() { if (!cur) cur = [{ x: x, y: y, on: true }]; }
      function lineTo(nx, ny) {
        ensureCur();
        x = nx;
        y = ny;
        cur.push({ x: x, y: y, on: true });
      }
      function curveTo(c1x, c1y, c2x, c2y, tx, ty) {
        ensureCur();
        const quads = cubicToQuadratics(x, y, c1x, c1y, c2x, c2y, tx, ty, CURVE_TOLERANCE, []);
        for (const q of quads) {
          cur.push({ x: q.cx, y: q.cy, on: false });
          cur.push({ x: q.x, y: q.y, on: true });
        }
        x = tx;
        y = ty;
      }

      function run(start, endAt, depth) {
        if (depth > 12) throw new Error('CFF subroutine call is too deep.');
        let q = start;
        while (q < endAt) {
          const b0 = bytes[q];
          if (b0 >= 32 || b0 === 28 || b0 === 255) {
            if (b0 === 28) { stack.push(i16(bytes, q + 1)); q += 3; }
            else if (b0 === 255) { stack.push(i32(bytes, q + 1) / 65536); q += 5; }
            else if (b0 <= 246) { stack.push(b0 - 139); q++; }
            else if (b0 <= 250) { stack.push((b0 - 247) * 256 + bytes[q + 1] + 108); q += 2; }
            else if (b0 <= 254) { stack.push(-(b0 - 251) * 256 - bytes[q + 1] - 108); q += 2; }
            else q++;
            continue;
          }
          q++;
          const n = stack.length;
          if (b0 === 1 || b0 === 3 || b0 === 18 || b0 === 23) {
            nStems += n >> 1;
            stack.length = 0;
          } else if (b0 === 19 || b0 === 20) {
            nStems += n >> 1;
            stack.length = 0;
            q += (nStems + 7) >> 3;
          } else if (b0 === 21) {
            const nx = x + stack[n - 2];
            const ny = y + stack[n - 1];
            moveTo(nx, ny);
            stack.length = 0;
          } else if (b0 === 22) {
            moveTo(x + stack[n - 1], y);
            stack.length = 0;
          } else if (b0 === 4) {
            moveTo(x, y + stack[n - 1]);
            stack.length = 0;
          } else if (b0 === 5) {
            for (let i = 0; i + 1 < n; i += 2) lineTo(x + stack[i], y + stack[i + 1]);
            stack.length = 0;
          } else if (b0 === 6 || b0 === 7) {
            let horiz = b0 === 6;
            for (let i = 0; i < n; i++) {
              if (horiz) lineTo(x + stack[i], y);
              else lineTo(x, y + stack[i]);
              horiz = !horiz;
            }
            stack.length = 0;
          } else if (b0 === 8) {
            for (let i = 0; i + 5 < n; i += 6) {
              const c1x = x + stack[i], c1y = y + stack[i + 1];
              const c2x = c1x + stack[i + 2], c2y = c1y + stack[i + 3];
              curveTo(c1x, c1y, c2x, c2y, c2x + stack[i + 4], c2y + stack[i + 5]);
            }
            stack.length = 0;
          } else if (b0 === 24) {
            let i = 0;
            for (; i + 7 < n; i += 6) {
              const c1x = x + stack[i], c1y = y + stack[i + 1];
              const c2x = c1x + stack[i + 2], c2y = c1y + stack[i + 3];
              curveTo(c1x, c1y, c2x, c2y, c2x + stack[i + 4], c2y + stack[i + 5]);
            }
            if (i + 1 < n) lineTo(x + stack[i], y + stack[i + 1]);
            stack.length = 0;
          } else if (b0 === 25) {
            let i = 0;
            for (; i + 7 < n; i += 2) lineTo(x + stack[i], y + stack[i + 1]);
            if (i + 5 < n) {
              const c1x = x + stack[i], c1y = y + stack[i + 1];
              const c2x = c1x + stack[i + 2], c2y = c1y + stack[i + 3];
              curveTo(c1x, c1y, c2x, c2y, c2x + stack[i + 4], c2y + stack[i + 5]);
            }
            stack.length = 0;
          } else if (b0 === 26 || b0 === 27) {
            // vvcurveto / hhcurveto
            let i = 0;
            let first = 0;
            if (n % 4 === 1) { first = stack[0]; i = 1; }
            while (i + 3 < n) {
              let c1x, c1y, c2x, c2y, ex, ey;
              if (b0 === 26) {
                c1x = x + first; c1y = y + stack[i];
                c2x = c1x + stack[i + 1]; c2y = c1y + stack[i + 2];
                ex = c2x; ey = c2y + stack[i + 3];
              } else {
                c1x = x + stack[i]; c1y = y + first;
                c2x = c1x + stack[i + 1]; c2y = c1y + stack[i + 2];
                ex = c2x + stack[i + 3]; ey = c2y;
              }
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
              first = 0;
              i += 4;
            }
            stack.length = 0;
          } else if (b0 === 30 || b0 === 31) {
            // vhcurveto / hvcurveto: alternate vertical and horizontal curves
            let i = 0;
            let horizontal = b0 === 31;
            while (i + 3 < n) {
              const five = n - i === 5;
              const a = stack[i], b = stack[i + 1], c = stack[i + 2], d = stack[i + 3];
              const extra = five ? stack[i + 4] : 0;
              let c1x, c1y, c2x, c2y, ex, ey;
              if (horizontal) {
                c1x = x + a; c1y = y;
                c2x = c1x + b; c2y = c1y + c;
                ex = c2x + extra; ey = c2y + d;
              } else {
                c1x = x; c1y = y + a;
                c2x = c1x + b; c2y = c1y + c;
                ex = c2x + d; ey = c2y + extra;
              }
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
              i += five ? 5 : 4;
              horizontal = !horizontal;
            }
            stack.length = 0;
          } else if (b0 === 10 || b0 === 29) {
            const subrs = b0 === 10 ? font.subrs : gsubrs;
            if (!subrs || !subrs.count) throw new Error('CFF subroutine is missing.');
            const idx = stack.pop() + subrBias(subrs.count);
            if (idx < 0 || idx >= subrs.count) throw new Error('CFF subroutine index is out of range.');
            const it = subrs.items[idx];
            run(it.start, it.end, depth + 1);
          } else if (b0 === 11) {
            return;
          } else if (b0 === 14) {
            // endchar (a seac form with 4 args is ignored: no accent composition)
            stack.length = 0;
            return;
          } else if (b0 === 12) {
            const op = bytes[q++];
            if (op === 34) { // hflex
              const s = stack;
              let i = 0;
              let c1x = x + s[i], c1y = y;
              let c2x = c1x + s[i + 1], c2y = c1y + s[i + 2];
              let ex = c2x + s[i + 3], ey = c2y;
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
              c1x = x + s[i + 4]; c1y = y;
              c2x = c1x + s[i + 5]; c2y = c1y - s[i + 2];
              ex = c2x + s[i + 6]; ey = c2y;
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
            } else if (op === 36) { // hflex1
              const s = stack;
              let c1x = x + s[0], c1y = y + s[1];
              let c2x = c1x + s[2], c2y = c1y + s[3];
              let ex = c2x + s[4], ey = c2y;
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
              const y0 = y;
              c1x = x + s[5]; c1y = y;
              c2x = c1x + s[6]; c2y = c1y + s[7];
              ex = c2x + s[8]; ey = y0;
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
            } else if (op === 35) { // flex
              const s = stack;
              let c1x = x + s[0], c1y = y + s[1];
              let c2x = c1x + s[2], c2y = c1y + s[3];
              let ex = c2x + s[4], ey = c2y + s[5];
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
              c1x = x + s[6]; c1y = y + s[7];
              c2x = c1x + s[8]; c2y = c1y + s[9];
              ex = c2x + s[10]; ey = c2y + s[11];
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
            } else if (op === 37) { // flex1
              const s = stack;
              const sx = x, sy = y;
              let c1x = x + s[0], c1y = y + s[1];
              let c2x = c1x + s[2], c2y = c1y + s[3];
              let ex = c2x + s[4], ey = c2y + s[5];
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
              c1x = x + s[6]; c1y = y + s[7];
              c2x = c1x + s[8]; c2y = c1y + s[9];
              const dxs = s[0] + s[2] + s[4] + s[6] + s[8];
              const dys = s[1] + s[3] + s[5] + s[7] + s[9];
              if (Math.abs(dxs) > Math.abs(dys)) { ex = c2x + s[10]; ey = sy; }
              else { ex = sx; ey = c2y + s[10]; }
              curveTo(c1x, c1y, c2x, c2y, ex, ey);
            } else if (op === 3 || op === 4 || op === 5 || op === 9 || op === 10 || op === 11 || op === 12 || op === 14 || op === 18 || op === 20 || op === 21 || op === 22 || op === 24 || op === 26 || op === 27 || op === 28 || op === 29 || op === 30) {
              arithmetic(op, stack, transient);
            } else {
              throw new Error('Unsupported CFF operator 12 ' + op + '.');
            }
            if (op !== 3 && op !== 4 && op !== 5 && op !== 9 && op !== 10 && op !== 11 && op !== 12 && op !== 14 && op !== 18 && op !== 20 && op !== 21 && op !== 22 && op !== 24 && op !== 26 && op !== 27 && op !== 28 && op !== 29 && op !== 30) stack.length = 0;
          } else {
            throw new Error('Unsupported CFF operator ' + b0 + '.');
          }
        }
      }

      run(item.start, item.end, 0);
      if (cur && cur.length > 1) contours.push(cur);
      // Round to whole font units and drop the closing point when it repeats
      // the first point.
      const clean = [];
      for (const c of contours) {
        const nodes = c.map(function (n) { return { x: Math.round(n.x), y: Math.round(n.y), on: n.on }; });
        while (nodes.length > 1) {
          const a = nodes[0];
          const b = nodes[nodes.length - 1];
          if (a.x === b.x && a.y === b.y && a.on && b.on) nodes.pop();
          else break;
        }
        if (nodes.length > 1) clean.push(nodes);
      }
      return clean;
    }

    return { decode, count: csCount };
  }

  function arithmetic(op, s, transient) {
    let a, b;
    if (op === 3) { a = s.pop(); b = s.pop(); s.push(b && a ? 1 : 0); }
    else if (op === 4) { a = s.pop(); b = s.pop(); s.push(b || a ? 1 : 0); }
    else if (op === 5) { a = s.pop(); s.push(a ? 0 : 1); }
    else if (op === 9) { s.push(Math.abs(s.pop())); }
    else if (op === 10) { a = s.pop(); b = s.pop(); s.push(b + a); }
    else if (op === 11) { a = s.pop(); b = s.pop(); s.push(b - a); }
    else if (op === 12) { a = s.pop(); b = s.pop(); s.push(a === 0 ? 0 : b / a); }
    else if (op === 14) { s.push(-s.pop()); }
    else if (op === 18) { s.pop(); }
    else if (op === 20) { a = s.pop(); b = s.pop(); transient[b & 31] = a; }
    else if (op === 21) { a = s.pop(); s.push(transient[a & 31] || 0);     } else if (op === 22) {
      const v2 = s.pop(), v1 = s.pop(), s2 = s.pop(), s1 = s.pop();
      s.push(s1 <= s2 ? v1 : v2);
    } else if (op === 24) { a = s.pop(); b = s.pop(); s.push(b * a); }
    else if (op === 26) { s.push(Math.sqrt(Math.abs(s.pop()))); }
    else if (op === 27) { a = s.pop(); s.push(a, a); }
    else if (op === 28) { a = s.pop(); b = s.pop(); s.push(a, b); }
    else if (op === 29) {
      a = s.pop();
      if (a < 0) s.push(0);
      else s.push(s[s.length - 1 - a] || 0);
    } else if (op === 30) {
      const j = s.pop();
      const n = s.pop();
      if (n > 0 && n <= s.length) {
        const arr = s.slice(s.length - n);
        const shift = ((j % n) + n) % n;
        for (let i = 0; i < n; i++) s[s.length - n + ((i + shift) % n)] = arr[i];
      }
    } else if (op === 15) {
      a = s.pop(); b = s.pop(); s.push(a === b ? 1 : 0);
    }
  }

  // ---- OS/2 ----

  function readOs2(bytes, tab) {
    const out = {
      weight: 400, bold: false, italic: false, typoAscender: null, typoDescender: null, xHeight: null, capHeight: null,
      fsType: null, panose: [], vendorId: '', familyClass: 0, unicode: [0, 0, 0, 0], codepages: null
    };
    if (!tab || tab.length < 78) return out;
    const o = tab.offset;
    out.weight = u16(bytes, o + 4);
    out.fsType = u16(bytes, o + 8);
    // Build 16: PANOSE (10 bytes at offset 32) and the vendor ID (4 ASCII characters at offset 58).
    const pan = [];
    for (let i = 0; i < 10; i++) pan.push(bytes[o + 32 + i] || 0);
    out.panose = pan;
    // Build 18: sFamilyClass (offset 30) and the four ulUnicodeRange words (offsets 42..57).
    out.familyClass = i16(bytes, o + 30);
    const uni = [];
    for (let i = 0; i < 4; i++) uni.push(u32(bytes, o + 42 + 4 * i));
    out.unicode = uni;
    let vid = '';
    for (let i = 0; i < 4; i++) {
      const c = bytes[o + 58 + i];
      if (c >= 32 && c < 127) vid += String.fromCharCode(c);
    }
    out.vendorId = vid.trim();
    const sel = u16(bytes, o + 62);
    out.italic = !!(sel & 0x0001);
    out.bold = !!(sel & 0x0020);
    out.typoAscender = i16(bytes, o + 68);
    out.typoDescender = i16(bytes, o + 70);
    const version = u16(bytes, o);
    // Build 18: ulCodePageRange1 (offset 78) comes from OS/2 version 1 on.
    if (version >= 1 && tab.length >= 80) out.codepages = u32(bytes, o + 78);
    if (version >= 2 && tab.length >= 90) {
      const xh = i16(bytes, o + 86);
      const ch = i16(bytes, o + 88);
      if (xh > 0) out.xHeight = xh;
      if (ch > 0) out.capHeight = ch;
    }
    return out;
  }

  // ---- GSUB ----

  /* OpenType feature tags of a GSUB table (Build 18, from tuna-fonts, which
   * filters fonts by the features of this table): the tags of the FeatureList
   * in file order, each once, in lower case. [] when the table is missing or
   * malformed. */
  function readGsubFeatures(bytes, tab) {
    const out = [];
    if (!tab || tab.length < 10) return out;
    const o = tab.offset;
    const at = o + u16(bytes, o + 6);
    if (at < o || at + 2 > o + tab.length) return out;
    const count = u16(bytes, at);
    const seen = new Set();
    for (let i = 0; i < count; i++) {
      const r = at + 2 + 6 * i;
      if (r + 6 > o + tab.length || r + 6 > bytes.length) break;
      const tag = tagOf(bytes, r);
      if (!/^[A-Za-z0-9]{1,4}$/.test(tag)) continue;
      const key = tag.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(key);
    }
    return out;
  }

  // ---- parse ----

  function parse(input) {
    const bytes = toBytes(input);
    const dir = readTables(bytes);
    const t = dir.tables;
    const need = function (name, what) {
      if (!t[name]) throw new Error('This font has no ' + name.trim() + ' table (' + what + ').');
      return t[name];
    };
    const head = need('head', 'the font header');
    const maxp = need('maxp', 'the glyph count');
    const hhea = need('hhea', 'the horizontal metrics header');
    const hmtx = need('hmtx', 'the advance widths');
    const cmapTab = need('cmap', 'the character map');

    const unitsPerEm = u16(bytes, head.offset + 18);
    if (unitsPerEm < 16 || unitsPerEm > 16384) throw new Error('Unsupported units per em (' + unitsPerEm + ').');
    const indexToLocFormat = i16(bytes, head.offset + 50);
    const glyphCount = u16(bytes, maxp.offset + 4);
    if (!glyphCount) throw new Error('The font has no glyphs.');
    const numberOfHMetrics = Math.max(1, u16(bytes, hhea.offset + 34));
    const hheaAscender = i16(bytes, hhea.offset + 4);
    const hheaDescender = i16(bytes, hhea.offset + 6);
    const hheaLineGap = i16(bytes, hhea.offset + 8);

    const names = readNames(bytes, t['name']);
    const os2 = readOs2(bytes, t['OS/2']);
    const gsubFeatures = readGsubFeatures(bytes, t['GSUB']);
    const cmap = readCmap(bytes, cmapTab);

    let glyf = null;
    let cff = null;
    if (t['glyf'] && t['loca']) {
      glyf = readGlyfParser(bytes, t['glyf'], t['loca'], glyphCount, indexToLocFormat === 1);
    } else if (t['CFF ']) {
      cff = readCff(bytes, t['CFF '], glyphCount);
    } else {
      throw new Error('This font has no TrueType or CFF outlines.');
    }
    const outline = glyf ? 'truetype' : 'cff';

    function advanceOf(gid) {
      let advance;
      let lsb;
      if (gid < numberOfHMetrics) {
        advance = u16(bytes, hmtx.offset + 4 * gid);
        lsb = i16(bytes, hmtx.offset + 4 * gid + 2);
      } else {
        advance = u16(bytes, hmtx.offset + 4 * (numberOfHMetrics - 1));
        const at = hmtx.offset + 4 * numberOfHMetrics + 2 * (gid - numberOfHMetrics);
        lsb = at + 1 < hmtx.offset + hmtx.length ? i16(bytes, at) : 0;
      }
      return { advance, lsb };
    }

    const cache = new Map();

    function contours(gid) {
      if (!Number.isInteger(gid) || gid < 0 || gid >= glyphCount) return [];
      if (cache.has(gid)) return cache.get(gid);
      let out;
      if (glyf) out = glyf.decode(gid, 0, new Set());
      else out = cff.decode(gid);
      cache.set(gid, out);
      return out;
    }

    function hasOutline(gid) {
      if (!Number.isInteger(gid) || gid < 0 || gid >= glyphCount) return false;
      if (glyf) {
        const r = glyf.range(gid);
        if (!r) return false;
        return i16(bytes, r.a) !== 0 || r.b - r.a > 10;
      }
      return cff.decode(gid).length > 0;
    }

    function nameOf(gid) {
      const cp = cmap.gidToCp.get(gid);
      if (cp !== undefined) return 'uni' + cp.toString(16).toUpperCase().padStart(4, '0');
      return 'gid' + gid;
    }

    const family = names[16] || names[1] || 'Imported font';
    let style = names[17] || names[2] || 'Regular';
    if (os2.bold && !/bold/i.test(style)) style = 'Bold';
    if (os2.italic && !/italic|oblique/i.test(style)) style = style === 'Regular' ? 'Italic' : style + ' Italic';
    const ascender = os2.typoAscender !== null && os2.typoAscender > 0 ? os2.typoAscender : hheaAscender;
    let descender = os2.typoDescender !== null && os2.typoDescender < 0 ? os2.typoDescender : hheaDescender;
    if (!(descender < 0)) descender = -Math.round(unitsPerEm * 0.2);
    const xHeight = os2.xHeight || Math.round(unitsPerEm * 0.5);
    const capHeight = os2.capHeight || Math.round(unitsPerEm * 0.7);
    let version = names[5] || '';
    version = version.replace(/^version\s*/i, '').replace(/;.*$/, '').trim();

    return {
      key: keyFor(bytes),
      size: bytes.length,
      sfntVersion: dir.sfnt,
      outline: outline,
      tables: Object.keys(t).sort(),
      unitsPerEm: unitsPerEm,
      glyphCount: glyphCount,
      family: family,
      style: style,
      fullName: names[4] || (family + ' ' + style),
      postScriptName: names[6] || '',
      designer: names[9] || '',
      licence: names[13] || '',
      // Build 16: the extra name records and OS/2 facts of Font Manager's Properties and License tabs.
      copyright: names[0] || '',
      description: names[10] || '',
      vendor: names[8] || '',
      vendorUrl: names[11] || '',
      designerUrl: names[12] || '',
      licenceUrl: names[14] || '',
      fsType: os2.fsType,
      panose: os2.panose,
      vendorId: os2.vendorId,
      // Build 18: the rest of OS/2 for the tuna-fonts category, and the GSUB feature tags.
      familyClass: os2.familyClass,
      unicode: os2.unicode,
      codepages: os2.codepages,
      opentypeFeatures: gsubFeatures,
      version: version,
      bold: os2.bold,
      italic: os2.italic,
      ascender: ascender,
      descender: descender,
      lineGap: hheaLineGap,
      capHeight: capHeight,
      xHeight: xHeight,
      xMin: i16(bytes, head.offset + 36),
      yMin: i16(bytes, head.offset + 38),
      xMax: i16(bytes, head.offset + 40),
      yMax: i16(bytes, head.offset + 42),
      cmap: cmap,
      codepoints: function () { return cmap.codepoints.slice(); },
      gidForCp: function (cp) { return cmap.cpToGid.get(cp) || 0; },
      cpForGid: function (gid) { const cp = cmap.gidToCp.get(gid); return cp === undefined ? null : cp; },
      hasCp: function (cp) { return cmap.cpToGid.has(cp); },
      glyphName: nameOf,
      advance: function (gid) { return advanceOf(gid).advance; },
      lsb: function (gid) { return advanceOf(gid).lsb; },
      metrics: function (gid) { return advanceOf(gid); },
      contours: contours,
      hasOutline: hasOutline,
      rawGlyph: glyf ? function (gid) {
        const r = glyf.range(gid);
        return r ? bytes.subarray(r.a, r.b) : null;
      } : function () { return null; },
      glyphHeader: glyf ? function (gid) { return glyf.header(gid); } : function () { return null; }
    };
  }

  return {
    CURVE_TOLERANCE: CURVE_TOLERANCE,
    parse: parse,
    keyFor: keyFor,
    cubicToQuadratics: cubicToQuadratics,
    cubicError: cubicError
  };
});
