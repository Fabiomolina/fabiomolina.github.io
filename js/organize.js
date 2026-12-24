/* FontCraft — organize font families (js/organize.js).
 * Build 17, from ZFontManager (github.com/TheHolyOneZ/ZFontManager, GPL-3.0):
 * its tags, favorites and notes on a font family, the filters over them, and
 * the export and import of that curation data. Fresh JavaScript and fresh
 * limits; no code is copied.
 * UMD: window.FontCraftOrganize in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftOrganize = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const KEY = 'fontcraft.organize.v1';
  const MAX_TAGS = 12; // tags on one family
  const TAG_LEN = 24; // characters in one tag
  const NOTE_LEN = 1000; // characters in one note
  const FAMILY_LEN = 80;

  function text(v) {
    return typeof v === 'string' ? v : '';
  }

  /* One tag: spaces squeezed, trimmed, at most TAG_LEN characters. */
  function cleanTag(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, TAG_LEN).trim();
  }

  /* A tag list from an array or from text split on commas: cleaned, no
   * doubles (in any case), at most MAX_TAGS. */
  function tagsFrom(input) {
    const list = Array.isArray(input) ? input : String(input == null ? '' : input).split(',');
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const t = cleanTag(list[i]);
      if (!t) continue;
      let seen = false;
      for (let j = 0; j < out.length; j++) {
        if (out[j].toLowerCase() === t.toLowerCase()) { seen = true; break; }
      }
      if (seen) continue;
      out.push(t);
      if (out.length >= MAX_TAGS) break;
    }
    return out;
  }

  function cleanNote(v) {
    return String(v == null ? '' : v).replace(/\r\n?/g, '\n').slice(0, NOTE_LEN);
  }

  function cleanFamily(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, FAMILY_LEN);
  }

  /* One entry: { favorite, tags, note, at } (at = milliseconds, 0 when not
   * known). */
  function entry(raw) {
    const o = raw && typeof raw === 'object' ? raw : {};
    const at = Number(o.at);
    return {
      favorite: !!o.favorite,
      tags: tagsFrom(o.tags),
      note: cleanNote(o.note),
      at: Number.isFinite(at) && at > 0 ? Math.floor(at) : 0
    };
  }

  function blank() {
    return { favorite: false, tags: [], note: '', at: 0 };
  }

  /* True when an entry carries nothing: no favorite, no tags, an empty note. */
  function empty(raw) {
    const e = entry(raw);
    return !e.favorite && !e.tags.length && !e.note.trim();
  }

  /* A map of family → entry, from an object or its JSON text. Bad values are
   * dropped; families with nothing in them are left out. */
  function clean(raw) {
    let src = raw;
    if (typeof src === 'string') {
      try { src = JSON.parse(src); } catch (err) { src = null; }
    }
    const out = {};
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    Object.keys(src).forEach(function (key) {
      const name = cleanFamily(key);
      if (!name) return;
      const e = entry(src[key]);
      if (empty(e)) return;
      out[name] = e;
    });
    return out;
  }

  /* The entry of one family; a blank entry when the family has none. */
  function get(map, family) {
    const name = cleanFamily(family);
    const all = clean(map);
    return all[name] ? entry(all[name]) : blank();
  }

  /* A new map with the entry of one family set (or removed when it is
   * empty). `at` (milliseconds) stamps the change when given. */
  function set(map, family, raw, at) {
    const name = cleanFamily(family);
    const out = clean(map);
    if (!name) return out;
    const e = entry(raw);
    const stamp = Number(at);
    if (Number.isFinite(stamp) && stamp > 0) e.at = Math.floor(stamp);
    if (empty(e)) delete out[name];
    else out[name] = e;
    return out;
  }

  /* A new map with the favorite of one family set. */
  function favorite(map, family, on, at) {
    const e = get(map, family);
    e.favorite = !!on;
    return set(map, family, e, at);
  }

  /* A new map with one tag added to a family (no double, up to MAX_TAGS). */
  function addTag(map, family, rawTag, at) {
    const e = get(map, family);
    const t = cleanTag(rawTag);
    if (t) e.tags = tagsFrom(e.tags.concat([t]));
    return set(map, family, e, at);
  }

  /* A new map with one tag removed from a family (in any case). */
  function removeTag(map, family, rawTag, at) {
    const e = get(map, family);
    const t = cleanTag(rawTag).toLowerCase();
    e.tags = e.tags.filter(function (x) { return x.toLowerCase() !== t; });
    return set(map, family, e, at);
  }

  /* A new map with the note of one family set. */
  function setNote(map, family, note, at) {
    const e = get(map, family);
    e.note = cleanNote(note);
    return set(map, family, e, at);
  }

  /* Merge imported data into a map (ZFontManager's import): the favorite of
   * either wins, tags are united, an imported note replaces an empty or older
   * note, and the later time is kept. */
  function merge(map, imported) {
    const out = clean(map);
    const add = clean(imported);
    Object.keys(add).forEach(function (name) {
      const x = add[name];
      const cur = out[name] || blank();
      const e = {
        favorite: cur.favorite || x.favorite,
        tags: tagsFrom(cur.tags.concat(x.tags)),
        note: x.note.trim() ? x.note : cur.note,
        at: Math.max(cur.at, x.at)
      };
      if (!empty(e)) out[name] = e;
    });
    return out;
  }

  /* Every family of the map, sorted by name: [{ family, favorite, tags,
   * note, at }]. */
  function list(map) {
    const all = clean(map);
    return Object.keys(all).map(function (name) {
      const e = all[name];
      return { family: name, favorite: e.favorite, tags: e.tags.slice(), note: e.note, at: e.at };
    }).sort(function (a, b) {
      const x = a.family.toLowerCase();
      const y = b.family.toLowerCase();
      if (x < y) return -1;
      if (x > y) return 1;
      return a.family < b.family ? -1 : a.family > b.family ? 1 : 0;
    });
  }

  /* Every tag of the map once (in any case), sorted by name. */
  function allTags(map) {
    const all = clean(map);
    const seen = {};
    const out = [];
    Object.keys(all).forEach(function (name) {
      all[name].tags.forEach(function (t) {
        const key = t.toLowerCase();
        if (seen[key]) return;
        seen[key] = true;
        out.push(t);
      });
    });
    return out.sort(function (a, b) {
      const x = a.toLowerCase();
      const y = b.toLowerCase();
      return x < y ? -1 : x > y ? 1 : 0;
    });
  }

  /* The families that pass the filters: opts = { query, tag, favorites }.
   * The query is a part of the family name, a tag or the note; a tag must be
   * on the family; favorites keeps only the starred families. */
  function filter(map, opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const query = String(o.query == null ? '' : o.query).trim().toLowerCase();
    const tag = cleanTag(o.tag).toLowerCase();
    const favOnly = !!o.favorites;
    return list(map).filter(function (row) {
      if (favOnly && !row.favorite) return false;
      if (tag && !row.tags.some(function (t) { return t.toLowerCase() === tag; })) return false;
      if (!query) return true;
      if (row.family.toLowerCase().indexOf(query) >= 0) return true;
      if (row.tags.some(function (t) { return t.toLowerCase().indexOf(query) >= 0; })) return true;
      return row.note.toLowerCase().indexOf(query) >= 0;
    });
  }

  /* The map as the text of an organizer file. */
  function toJSON(map) {
    return JSON.stringify({ app: 'fontcraft', kind: 'organize', version: 1, families: list(map) }, null, 2);
  }

  /* The map of an organizer file's text; throws Error with a clear message
   * for anything else. */
  function fromJSON(raw) {
    let obj = raw;
    if (typeof raw === 'string') {
      try { obj = JSON.parse(raw); } catch (err) { throw new Error('Not a FontCraft organizer file.'); }
    }
    if (!obj || typeof obj !== 'object' || obj.kind !== 'organize' || !Array.isArray(obj.families)) {
      throw new Error('Not a FontCraft organizer file.');
    }
    if (obj.version !== 1) {
      throw new Error(typeof obj.version === 'number' && obj.version > 1
        ? 'This organizer file version is not supported.'
        : 'Not a FontCraft organizer file.');
    }
    let out = {};
    obj.families.forEach(function (row) {
      if (!row || typeof row !== 'object') return;
      out = set(out, row.family, row, row.at);
    });
    return out;
  }

  return {
    KEY: KEY,
    MAX_TAGS: MAX_TAGS,
    TAG_LEN: TAG_LEN,
    NOTE_LEN: NOTE_LEN,
    FAMILY_LEN: FAMILY_LEN,
    cleanTag: cleanTag,
    tagsFrom: tagsFrom,
    entry: entry,
    blank: blank,
    empty: empty,
    clean: clean,
    get: get,
    set: set,
    favorite: favorite,
    addTag: addTag,
    removeTag: removeTag,
    setNote: setNote,
    merge: merge,
    list: list,
    allTags: allTags,
    filter: filter,
    toJSON: toJSON,
    fromJSON: fromJSON
  };
});
