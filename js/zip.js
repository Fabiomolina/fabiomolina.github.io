/* FontCraft — a small ZIP writer for the Craft Fonts package (js/zip.js).
 *
 * buildZip(files, options) -> Uint8Array
 *   files: [{ name, data }]. `name` is a relative path with '/' separators
 *   (folders are allowed, e.g. "my-font/README.txt"). `data` is a string
 *   (written as UTF-8) or bytes (Uint8Array, ArrayBuffer or any view).
 *   options.now (Date or epoch ms) sets the DOS date and time stamp; the
 *   default is the current time (tests pass a fixed one).
 * crc32(bytes) -> unsigned 32-bit CRC-32 (IEEE 802.3, reflected polynomial
 *   0xEDB88320) of a byte array.
 * readZip(bytes) -> { names: [name], files: { name: Uint8Array } }
 *   Build 22: reads a zip file through its central directory: stored
 *   entries (method 0, what buildZip writes) and deflate entries (method 8,
 *   what Finder, Explorer, 7-Zip and `zip` write by default); folder entries
 *   are skipped. The CRC-32 of every entry is checked. An entry with another
 *   compression method, an encrypted entry, a Zip64 archive, an entry over
 *   64 MB and a file that is not a zip throw an Error with a reason.
 * inflateRaw(bytes, limit) -> Uint8Array
 *   Raw DEFLATE decompression (RFC 1951: stored, fixed and dynamic Huffman
 *   blocks), the data of a method 8 zip entry. Throws when the stream is bad
 *   or the output is more than limit bytes.
 *
 * The archive uses the "stored" method (compression method 0): nothing is
 * compressed. A font file is already small as WOFF2, and fonts.css and
 * README.txt are a few hundred bytes, so the package needs no deflate code
 * and every unzip tool (Windows Explorer, macOS Archive Utility, Info-ZIP,
 * Python zipfile) can open it.
 *
 * Layout, all numbers little-endian:
 *   for each file:  local file header (30 bytes + name), then the data
 *   central directory: one 46-byte record (+ name) per file
 *   end of central directory record: 22 bytes (+ comment: none)
 * The sizes and the CRC are written in the local header (no data
 * descriptor). Names are UTF-8: general purpose flag bit 11 (0x0800) is set.
 * Version needed and version made by are 2.0 (20). No extra fields, no
 * file attributes, no disk numbers and no Zip64: every file is far below
 * 4 GB and there are fewer than 65,535 files.
 *
 * Browser: window.FontCraftZip. Node: require('./js/zip.js').
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FontCraftZip = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CRC_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function toBytes(data) {
    if (typeof data === 'string') return new TextEncoder().encode(data);
    if (data instanceof Uint8Array) return data;
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    return new Uint8Array(0);
  }

  /* DOS time and date: two 16-bit words (MS-DOS epoch starts in 1980). */
  function dosStamp(when) {
    const d = when instanceof Date ? when : new Date(when === undefined ? Date.now() : when);
    const year = Math.min(2107, Math.max(1980, d.getFullYear()));
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
    const day = ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    return { time: time & 0xFFFF, day: day & 0xFFFF };
  }

  function buildZip(files, options) {
    const stamp = dosStamp(options && options.now);
    const encoder = new TextEncoder();
    const entries = (files || []).map(function (file) {
      const data = toBytes(file && file.data);
      return {
        name: encoder.encode(String(file && file.name !== undefined ? file.name : '').replace(/^\/+/, '')),
        data: data,
        crc: crc32(data)
      };
    });

    let localSize = 0;
    let centralSize = 0;
    for (const e of entries) {
      localSize += 30 + e.name.length + e.data.length;
      centralSize += 46 + e.name.length;
    }
    const out = new Uint8Array(localSize + centralSize + 22);
    const dv = new DataView(out.buffer);
    let at = 0;
    const offsets = [];

    // Local file headers and file data.
    for (const e of entries) {
      offsets.push(at);
      dv.setUint32(at, 0x04034B50, true);      // local file header signature
      dv.setUint16(at + 4, 20, true);          // version needed: 2.0
      dv.setUint16(at + 6, 0x0800, true);      // flag: UTF-8 file name
      dv.setUint16(at + 8, 0, true);           // method: stored
      dv.setUint16(at + 10, stamp.time, true);
      dv.setUint16(at + 12, stamp.day, true);
      dv.setUint32(at + 14, e.crc, true);
      dv.setUint32(at + 18, e.data.length, true);  // compressed size
      dv.setUint32(at + 22, e.data.length, true);  // uncompressed size
      dv.setUint16(at + 26, e.name.length, true);
      dv.setUint16(at + 28, 0, true);          // extra field length
      out.set(e.name, at + 30);
      out.set(e.data, at + 30 + e.name.length);
      at += 30 + e.name.length + e.data.length;
    }

    // Central directory.
    const centralAt = at;
    entries.forEach(function (e, i) {
      dv.setUint32(at, 0x02014B50, true);      // central directory signature
      dv.setUint16(at + 4, 20, true);          // version made by
      dv.setUint16(at + 6, 20, true);          // version needed
      dv.setUint16(at + 8, 0x0800, true);      // flag: UTF-8 file name
      dv.setUint16(at + 10, 0, true);          // method: stored
      dv.setUint16(at + 12, stamp.time, true);
      dv.setUint16(at + 14, stamp.day, true);
      dv.setUint32(at + 16, e.crc, true);
      dv.setUint32(at + 20, e.data.length, true);
      dv.setUint32(at + 24, e.data.length, true);
      dv.setUint16(at + 28, e.name.length, true);
      dv.setUint16(at + 30, 0, true);          // extra field length
      dv.setUint16(at + 32, 0, true);          // comment length
      dv.setUint16(at + 34, 0, true);          // disk number start
      dv.setUint16(at + 36, 0, true);          // internal attributes
      dv.setUint32(at + 38, 0, true);          // external attributes
      dv.setUint32(at + 42, offsets[i], true); // offset of the local header
      out.set(e.name, at + 46);
      at += 46 + e.name.length;
    });

    // End of central directory record.
    dv.setUint32(at, 0x06054B50, true);
    dv.setUint16(at + 4, 0, true);             // this disk
    dv.setUint16(at + 6, 0, true);             // disk with the central directory
    dv.setUint16(at + 8, entries.length, true);
    dv.setUint16(at + 10, entries.length, true);
    dv.setUint32(at + 12, centralSize, true);
    dv.setUint32(at + 16, centralAt, true);
    dv.setUint16(at + 20, 0, true);            // comment length
    return out;
  }

  /* Build 22: read a zip file: the stored entries, through the central
   * directory. See the header of this file. */
  const MAX_ENTRY = 64 * 1024 * 1024;
  const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const CL_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

  /* Raw DEFLATE decompression (RFC 1951), after the method of zlib's puff.c:
   * bit stream, stored / fixed Huffman / dynamic Huffman blocks, canonical
   * Huffman codes, length and distance tables with extra bits. */
  function inflateRaw(input, limit) {
    const src = input instanceof Uint8Array ? input : new Uint8Array(input);
    const max = Math.max(1, Math.min(MAX_ENTRY, limit === undefined ? MAX_ENTRY : Number(limit) || 0));
    let out = new Uint8Array(Math.min(max, Math.max(256, src.length * 4 + 64)));
    let outLen = 0;
    let pos = 0;
    let bit = 0;
    function grow(need) {
      if (outLen + need <= out.length) return;
      let size = out.length;
      while (size < outLen + need) size *= 2;
      if (size > max) size = max;
      if (size < outLen + need) throw new Error('the uncompressed data is larger than the zip says');
      const next = new Uint8Array(size);
      next.set(out.subarray(0, outLen));
      out = next;
    }
    function bits(n) {
      let v = 0;
      for (let i = 0; i < n; i++) {
        if (pos >= src.length) throw new Error('the compressed data ends early');
        v |= ((src[pos] >> bit) & 1) << i;
        bit += 1;
        if (bit === 8) { bit = 0; pos += 1; }
      }
      return v;
    }
    function huffman(lengths) {
      const counts = new Uint16Array(16);
      for (let i = 0; i < lengths.length; i++) counts[lengths[i]] += 1;
      counts[0] = 0;
      const offs = new Uint16Array(16);
      for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + counts[i - 1];
      const symbols = new Uint16Array(lengths.length);
      for (let i = 0; i < lengths.length; i++) if (lengths[i]) symbols[offs[lengths[i]]++] = i;
      return { counts: counts, symbols: symbols };
    }
    function decode(h) {
      let code = 0;
      let first = 0;
      let index = 0;
      for (let len = 1; len <= 15; len++) {
        code |= bits(1);
        const count = h.counts[len];
        if (code - count < first) return h.symbols[index + (code - first)];
        index += count;
        first += count;
        first <<= 1;
        code <<= 1;
      }
      throw new Error('bad Huffman code in the compressed data');
    }
    let fixedLit = null;
    let fixedDist = null;
    function fixed() {
      if (fixedLit) return;
      const l = new Uint8Array(288);
      for (let i = 0; i < 144; i++) l[i] = 8;
      for (let i = 144; i < 256; i++) l[i] = 9;
      for (let i = 256; i < 280; i++) l[i] = 7;
      for (let i = 280; i < 288; i++) l[i] = 8;
      fixedLit = huffman(l);
      const d = new Uint8Array(30);
      for (let i = 0; i < 30; i++) d[i] = 5;
      fixedDist = huffman(d);
    }
    let last = 0;
    while (!last) {
      last = bits(1);
      const type = bits(2);
      if (type === 0) {
        if (bit) { bit = 0; pos += 1; }
        if (pos + 4 > src.length) throw new Error('the compressed data ends early');
        const n = src[pos] | (src[pos + 1] << 8);
        const nn = src[pos + 2] | (src[pos + 3] << 8);
        pos += 4;
        if ((n ^ 0xffff) !== nn) throw new Error('bad stored block in the compressed data');
        if (pos + n > src.length) throw new Error('the compressed data ends early');
        grow(n);
        out.set(src.subarray(pos, pos + n), outLen);
        outLen += n;
        pos += n;
        continue;
      }
      let lit;
      let dist;
      if (type === 1) {
        fixed();
        lit = fixedLit;
        dist = fixedDist;
      } else if (type === 2) {
        const hlit = bits(5) + 257;
        const hdist = bits(5) + 1;
        const hclen = bits(4) + 4;
        if (hlit > 286 || hdist > 30) throw new Error('bad dynamic block in the compressed data');
        const cl = new Uint8Array(19);
        for (let i = 0; i < hclen; i++) cl[CL_ORDER[i]] = bits(3);
        const clh = huffman(cl);
        const lens = new Uint8Array(hlit + hdist);
        let i = 0;
        while (i < lens.length) {
          const sym = decode(clh);
          if (sym < 16) { lens[i++] = sym; continue; }
          let repeat = 0;
          let fill = 0;
          if (sym === 16) {
            if (i === 0) throw new Error('bad dynamic block in the compressed data');
            repeat = bits(2) + 3;
            fill = lens[i - 1];
          } else if (sym === 17) {
            repeat = bits(3) + 3;
          } else {
            repeat = bits(7) + 11;
          }
          if (i + repeat > lens.length) throw new Error('bad dynamic block in the compressed data');
          while (repeat-- > 0) lens[i++] = fill;
        }
        if (lens[256] === 0) throw new Error('bad dynamic block in the compressed data');
        lit = huffman(lens.subarray(0, hlit));
        dist = huffman(lens.subarray(hlit));
      } else {
        throw new Error('bad block type in the compressed data');
      }
      for (;;) {
        const sym = decode(lit);
        if (sym < 256) { grow(1); out[outLen++] = sym; continue; }
        if (sym === 256) break;
        const li = sym - 257;
        if (li >= 29) throw new Error('bad length code in the compressed data');
        const length = LEN_BASE[li] + bits(LEN_EXTRA[li]);
        const di = decode(dist);
        if (di >= 30) throw new Error('bad distance code in the compressed data');
        const distance = DIST_BASE[di] + bits(DIST_EXTRA[di]);
        if (distance > outLen) throw new Error('bad distance in the compressed data');
        grow(length);
        for (let k = 0; k < length; k++) {
          out[outLen] = out[outLen - distance];
          outLen += 1;
        }
      }
    }
    return out.slice(0, outLen);
  }

  function readZip(input) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    const len = bytes.length;
    if (len < 22) throw new Error('not a zip file: too short');
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let eocd = -1;
    const stop = Math.max(0, len - 22 - 65535);
    for (let i = len - 22; i >= stop; i--) {
      if (dv.getUint32(i, true) === 0x06054B50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('not a zip file: no end record');
    const count = dv.getUint16(eocd + 10, true);
    const cdSize = dv.getUint32(eocd + 12, true);
    const cdAt = dv.getUint32(eocd + 16, true);
    if (count === 0xffff || cdSize === 0xffffffff || cdAt === 0xffffffff) throw new Error('Zip64 zip files are not read');
    if (cdAt + cdSize > len) throw new Error('not a zip file: the central directory is outside the file');
    const dec = new TextDecoder('utf-8');
    const names = [];
    const files = {};
    let at = cdAt;
    for (let n = 0; n < count; n++) {
      if (at + 46 > len || dv.getUint32(at, true) !== 0x02014B50) throw new Error('not a zip file: bad central directory');
      const flags = dv.getUint16(at + 8, true);
      const method = dv.getUint16(at + 10, true);
      const crc = dv.getUint32(at + 16, true);
      const csize = dv.getUint32(at + 20, true);
      const usize = dv.getUint32(at + 24, true);
      const nameLen = dv.getUint16(at + 28, true);
      const extraLen = dv.getUint16(at + 30, true);
      const commentLen = dv.getUint16(at + 32, true);
      const local = dv.getUint32(at + 42, true);
      if (flags & 1) throw new Error('encrypted zip files are not read');
      if (method !== 0 && method !== 8) throw new Error('this zip file uses compression method ' + method + '; only stored and deflate zip files are read');
      if (at + 46 + nameLen > len) throw new Error('not a zip file: bad central directory');
      const name = dec.decode(bytes.subarray(at + 46, at + 46 + nameLen));
      if (local + 30 > len || dv.getUint32(local, true) !== 0x04034B50) throw new Error('not a zip file: bad local header for ' + name);
      const lNameLen = dv.getUint16(local + 26, true);
      const lExtraLen = dv.getUint16(local + 28, true);
      const dataAt = local + 30 + lNameLen + lExtraLen;
      if (dataAt + csize > len) throw new Error('not a zip file: ' + name + ' is outside the file');
      if (name.charAt(name.length - 1) !== '/') {
        if (usize > MAX_ENTRY) throw new Error(name + ' is too large to read (' + usize + ' bytes uncompressed)');
        if (flags & 8 && csize === 0) throw new Error(name + ' has no size in the central directory');
        if (method === 0) {
          if (csize !== usize) throw new Error('not a zip file: bad size for ' + name);
          files[name] = bytes.slice(dataAt, dataAt + csize);
        } else {
          let raw;
          try { raw = inflateRaw(bytes.subarray(dataAt, dataAt + csize), usize); } catch (err) {
            throw new Error('cannot unpack ' + name + ': ' + err.message);
          }
          if (raw.length !== usize) throw new Error('cannot unpack ' + name + ': the size does not match the zip directory');
          files[name] = raw;
        }
        if (crc32(files[name]) !== crc) throw new Error('cannot unpack ' + name + ': the CRC does not match');
        names.push(name);
      }
      at += 46 + nameLen + extraLen + commentLen;
    }
    return { names: names, files: files };
  }

  return { crc32: crc32, buildZip: buildZip, readZip: readZip, inflateRaw: inflateRaw };
});
