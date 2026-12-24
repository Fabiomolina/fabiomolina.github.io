/* FontCraft — built-in default fonts (js/builtin.js).
 *
 * Fonts that live inside the app: no network link is needed. Each font is a
 * real TrueType file, stored as base64 in its own script (js/builtin/<id>.js)
 * and loaded only when it is used: Load (an editable project), Reference (a
 * ghost outline behind the canvas glyph) or QuickLook trials.
 *
 * FONTS: [{ id, family, style, file, fileBase, bytes, sha256 }] in display
 * order. `file` is the data script, `fileBase` is the name of the font file
 * (the source link name after Load), `bytes` is the TrueType file size.
 * SOURCE: where the files come from (repo, commit, licence, copyright).
 * find(id) -> the font entry, or null for an unknown id.
 * label(entry) -> 'Hack Regular'.
 * decode(base64) -> Uint8Array of the font file.
 * load(id) -> Promise<Uint8Array>: the font bytes. A script tag loads the
 *   data script in the browser; Node requires it.
 * loadSync(id) -> Uint8Array: the font bytes now (Node: the data script is
 *   required). Throws when the data is not there.
 *
 * Browser: window.FontCraftBuiltin. Node: require('./js/builtin.js').
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(root);
  else root.FontCraftBuiltin = factory(root);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const SOURCE = {
    repo: 'source-foundry/Hack',
    commit: 'a737c121cabb337fdfe655d8c7304729f351e30f',
    url: 'https://github.com/source-foundry/Hack',
    licence: 'MIT',
    copyright: 'Copyright 2018 Source Foundry Authors'
  };

  const FONTS = [
    {
      id: 'hack-regular',
      family: 'Hack',
      style: 'Regular',
      file: 'js/builtin/hack-regular.js',
      fileBase: 'Hack-Regular.ttf',
      bytes: 309408,
      sha256: '15f55cc0c85a2988d2b4b3a8cdb5d77fdfbaf319e1bb5309d725db9818fb7125'
    },
    {
      id: 'hack-bold',
      family: 'Hack',
      style: 'Bold',
      file: 'js/builtin/hack-bold.js',
      fileBase: 'Hack-Bold.ttf',
      bytes: 317628,
      sha256: '5bbf531eff7f8a0c2559c9a0656718e2828a012a9b1f60b5f54006d59a4de8d4'
    },
    {
      id: 'hack-italic',
      family: 'Hack',
      style: 'Italic',
      file: 'js/builtin/hack-italic.js',
      fileBase: 'Hack-Italic.ttf',
      bytes: 316156,
      sha256: '096fb67a2b85f3c866e9cb3e965b27c2c10b977315f4d3d7f095674be35091c1'
    },
    {
      id: 'hack-bolditalic',
      family: 'Hack',
      style: 'Bold Italic',
      file: 'js/builtin/hack-bolditalic.js',
      fileBase: 'Hack-BoldItalic.ttf',
      bytes: 322288,
      sha256: '64f74a079700b7dfe128551a1e28875d5ba980971e55f5e0f0596e37bdc6a6bc'
    }
  ];

  function find(id) {
    for (const entry of FONTS) {
      if (entry.id === id) return entry;
    }
    return null;
  }

  function label(entry) {
    return entry ? entry.family + ' ' + entry.style : '';
  }

  function decode(base64) {
    if (typeof atob === 'function') {
      const bin = atob(base64);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }

  function dataOf(id) {
    const data = root.FontCraftBuiltinData;
    return data && typeof data[id] === 'string' ? data[id] : null;
  }

  function loadSync(id) {
    const entry = find(id);
    if (!entry) throw new Error('Unknown built-in font: ' + id);
    let b64 = dataOf(id);
    if (!b64 && typeof require === 'function') {
      require('./builtin/' + id + '.js');
      b64 = dataOf(id);
    }
    if (!b64) throw new Error('The data of ' + label(entry) + ' is not loaded.');
    return decode(b64);
  }

  function load(id) {
    const entry = find(id);
    if (!entry) return Promise.reject(new Error('Unknown built-in font: ' + id));
    const have = dataOf(id);
    if (have) return Promise.resolve(decode(have));
    if (typeof document === 'undefined') {
      try { return Promise.resolve(loadSync(id)); } catch (err) { return Promise.reject(err); }
    }
    return new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      script.src = entry.file;
      script.async = true;
      script.onload = function () {
        const b64 = dataOf(id);
        if (b64) resolve(decode(b64));
        else reject(new Error(label(entry) + ' loaded without data.'));
      };
      script.onerror = function () { reject(new Error('Cannot load ' + entry.file + '.')); };
      document.head.appendChild(script);
    });
  }

  return {
    SOURCE: SOURCE,
    FONTS: FONTS,
    find: find,
    label: label,
    decode: decode,
    load: load,
    loadSync: loadSync
  };
});
