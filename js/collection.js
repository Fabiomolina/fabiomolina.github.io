/* FontCraft — font collections (.ttc / .otc) (js/collection.js).
 * Build 18, from tuna-fonts (github.com/atunfrito/tuna-fonts, MIT): it reads
 * every face of a TrueType collection (the 'ttcf' header, the face offsets and
 * each face's name table). This module lists the faces of a collection and
 * cuts one face out as a plain font file, so the normal import path can open
 * it. Fresh JavaScript; no code is copied.
 * UMD: window.FontCraftCollection in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftCollection = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TTCF = 0x74746366; // 'ttcf'
  const SFNT_TRUETYPE = 0x00010000;
  const SFNT_TRUE = 0x74727565; // 'true'
  const SFNT_OTTO = 0x4F54544F; // 'OTTO'
  const MAX_FACES = 256;

  function u16(b, o) { return (b[o] << 8) | b[o + 1]; }
  function i16(b, o) { const v = u16(b, o); return v & 0x8000 ? v - 0x10000 : v; }
  function u32(b, o) { return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0; }
  function tagOf(b, o) { return String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]); }

  function toBytes(input) {
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (input && input.buffer instanceof ArrayBuffer) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    throw new Error('The collection bytes are missing.');
  }

  function decodeUtf16be(b, off, len) {
    let out = '';
    for (let i = 0; i + 1 < len; i += 2) {
      const c = (b[off + i] << 8) | b[off + i + 1];
      if (c === 0) continue;
      out += String.fromCharCode(c);
    }
    return out;
  }

  function decodeLatin(b, off, len) {
    let out = '';
    for (let i = 0; i < len; i++) {
      const c = b[off + i];
      if (c) out += String.fromCharCode(c);
    }
    return out;
  }

  /* Name records of one face: Windows English first, then Unicode, then Mac. */
  function readNames(bytes, tab) {
    const out = {};
    if (!tab) return out;
    const o = tab.offset;
    const count = u16(bytes, o + 2);
    const strOff = o + u16(bytes, o + 4);
    const best = {};
    for (let i = 0; i < count; i++) {
      const r = o + 6 + 12 * i;
      if (r + 12 > o + tab.length || r + 12 > bytes.length) break;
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

  /* Table directory of a face that starts at `offset` in the file. Offsets in
   * a TTC table record are from the start of the file. */
  function readDirectory(bytes, offset) {
    if (offset < 0 || offset + 12 > bytes.length) throw new Error('Face runs outside the file.');
    const sfnt = u32(bytes, offset);
    if (sfnt !== SFNT_TRUETYPE && sfnt !== SFNT_TRUE && sfnt !== SFNT_OTTO) throw new Error('Not a TrueType or OpenType face.');
    const num = u16(bytes, offset + 4);
    if (num < 1 || num > 256) throw new Error('No readable table list.');
    const tables = {};
    for (let i = 0; i < num; i++) {
      const r = offset + 12 + 16 * i;
      if (r + 16 > bytes.length) throw new Error('The table list runs outside the file.');
      const tag = tagOf(bytes, r);
      const off = u32(bytes, r + 8);
      const len = u32(bytes, r + 12);
      if (off + len > bytes.length) throw new Error('Table ' + tag.trim() + ' runs outside the file.');
      tables[tag] = { offset: off, length: len, checksum: u32(bytes, r + 4) };
    }
    return { sfnt: sfnt, tables: tables };
  }

  function readFace(bytes, index, offset) {
    const dir = readDirectory(bytes, offset);
    const t = dir.tables;
    const names = readNames(bytes, t['name']);
    const family = names[16] || names[1] || 'Face ' + (index + 1);
    const style = names[17] || names[2] || 'Regular';
    let glyphCount = 0;
    if (t['maxp'] && t['maxp'].length >= 6) glyphCount = u16(bytes, t['maxp'].offset + 4);
    return {
      index: index,
      offset: offset,
      sfnt: dir.sfnt,
      outline: dir.sfnt === SFNT_OTTO ? 'cff' : 'truetype',
      family: family,
      style: style,
      fullName: names[4] || (family + ' ' + style),
      postScriptName: names[6] || '',
      glyphCount: glyphCount,
      tables: Object.keys(t).sort()
    };
  }

  /* True when the bytes start with the collection tag 'ttcf'. */
  function isCollection(input) {
    try {
      const b = toBytes(input);
      return b.length >= 4 && tagOf(b, 0) === 'ttcf';
    } catch (err) {
      return false;
    }
  }

  /* All faces of a collection, in file order. Each face has its index, file
   * offset, outline kind ('truetype' or 'cff'), family, style, fullName,
   * postScriptName, glyphCount and table tags; a face that cannot be read has
   * `error` instead of those facts. Throws when the bytes are not a collection. */
  function read(input) {
    const bytes = toBytes(input);
    if (bytes.length < 12 || tagOf(bytes, 0) !== 'ttcf') throw new Error('This file is not a font collection.');
    const version = u32(bytes, 4);
    const major = version >>> 16;
    if (major !== 1 && major !== 2) throw new Error('Unsupported collection version (' + major + '.' + (version & 0xffff) + ').');
    const total = u32(bytes, 8);
    if (total < 1) throw new Error('The collection has no fonts.');
    if (total > MAX_FACES) throw new Error('The collection lists ' + total + ' fonts; the limit is ' + MAX_FACES + '.');
    if (12 + 4 * total > bytes.length) throw new Error('The list of fonts runs outside the file.');
    const faces = [];
    for (let i = 0; i < total; i++) {
      const offset = u32(bytes, 12 + 4 * i);
      try {
        faces.push(readFace(bytes, i, offset));
      } catch (err) {
        faces.push({ index: i, offset: offset, error: (err && err.message) ? err.message : 'Not a readable font.' });
      }
    }
    return { version: version, faces: faces };
  }

  function sum32(b) {
    let sum = 0;
    for (let i = 0; i < b.length; i += 4) {
      const w = ((b[i] || 0) << 24) | ((b[i + 1] || 0) << 16) | ((b[i + 2] || 0) << 8) | (b[i + 3] || 0);
      sum = (sum + w) >>> 0;
    }
    return sum;
  }

  function writeU32(b, o, v) {
    b[o] = (v >>> 24) & 0xff;
    b[o + 1] = (v >>> 16) & 0xff;
    b[o + 2] = (v >>> 8) & 0xff;
    b[o + 3] = v & 0xff;
  }

  /* One face as a plain font file: a new table directory with the tables of
   * that face in a row, 4-byte aligned, with the head checksum set again.
   * `index` is the face index from read(). */
  function extract(input, index) {
    const bytes = toBytes(input);
    const doc = read(bytes);
    const face = doc.faces[index];
    if (!face) throw new Error('There is no face ' + index + ' in this collection.');
    if (face.error) throw new Error('Face ' + (index + 1) + ': ' + face.error);
    const dir = readDirectory(bytes, face.offset);
    const tags = Object.keys(dir.tables).sort();
    const num = tags.length;
    let power = 1;
    let log2 = 0;
    while (power * 2 <= num) { power *= 2; log2 += 1; }
    const searchRange = 16 * power;
    const rangeShift = num * 16 - searchRange;
    const headerLen = 12 + 16 * num;
    let cursor = headerLen;
    const placed = tags.map(function (tag) {
      const t = dir.tables[tag];
      const at = cursor;
      cursor += (t.length + 3) & ~3;
      return { tag: tag, offset: at, length: t.length, from: t.offset };
    });
    const out = new Uint8Array(cursor);
    writeU32(out, 0, dir.sfnt);
    out[4] = (num >>> 8) & 0xff;
    out[5] = num & 0xff;
    out[6] = (searchRange >>> 8) & 0xff;
    out[7] = searchRange & 0xff;
    out[8] = (log2 >>> 8) & 0xff;
    out[9] = log2 & 0xff;
    out[10] = (rangeShift >>> 8) & 0xff;
    out[11] = rangeShift & 0xff;
    let headAt = -1;
    placed.forEach(function (p, i) {
      const r = 12 + 16 * i;
      for (let k = 0; k < 4; k++) out[r + k] = p.tag.charCodeAt(k);
      out.set(bytes.subarray(p.from, p.from + p.length), p.offset);
      // The head checksum is taken with checkSumAdjustment at zero (OpenType).
      if (p.tag === 'head' && p.length >= 12) {
        headAt = p.offset;
        out[p.offset + 8] = 0;
        out[p.offset + 9] = 0;
        out[p.offset + 10] = 0;
        out[p.offset + 11] = 0;
      }
      const checksum = sum32(out.subarray(p.offset, p.offset + ((p.length + 3) & ~3)));
      writeU32(out, r + 4, checksum);
      writeU32(out, r + 8, p.offset);
      writeU32(out, r + 12, p.length);
    });
    if (headAt >= 0) {
      const total = sum32(out);
      writeU32(out, headAt + 8, (0xB1B0AFBA - total) >>> 0);
    }
    return out;
  }

  /* 'Family · Style' for the dialog; 'Face N' for a face that cannot be read. */
  function label(face) {
    if (!face) return '';
    if (face.error) return 'Face ' + ((face.index || 0) + 1);
    return face.family + ' · ' + face.style;
  }

  return {
    MAX_FACES: MAX_FACES,
    isCollection: isCollection,
    read: read,
    extract: extract,
    label: label
  };
});
