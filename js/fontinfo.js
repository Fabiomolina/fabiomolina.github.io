/* FontCraft — font info facts (js/fontinfo.js).
 * Build 16, from Font Manager (github.com/FontManager/font-manager, GPL-3.0):
 * its License tab names the licence type from the licence text, the copyright
 * notice and the licence URL, and its Properties tab shows the embedding
 * restrictions (OS/2 fsType) and the PANOSE family kind. Fresh JavaScript and
 * fresh keyword lists; no code is copied.
 * UMD: window.FontCraftFontInfo in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftFontInfo = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Known licences in match order: a more specific entry comes before a
   * shorter one it contains (CC-BY-SA before CC-BY, LGPL before GPL, the
   * font exception before the GPL). `words` are matched as whole words, in
   * any case, against the licence text, the copyright notice and the URL. */
  const LICENCES = [
    { id: 'ofl', name: 'SIL Open Font License 1.1', url: 'https://openfontlicense.org/',
      words: ['SIL Open Font License', 'Open Font License', 'OFL', 'openfontlicense', 'scripts.sil.org/OFL'] },
    { id: 'gpl-font', name: 'GPL with font exception', url: 'https://www.gnu.org/licenses/gpl-faq.html#FontException',
      words: ['GPL font exception', 'font exception', 'as a special exception'] },
    { id: 'lgpl', name: 'GNU Lesser General Public License', url: 'https://www.gnu.org/licenses/lgpl-3.0.html',
      words: ['GNU Lesser General Public License', 'LGPL'] },
    { id: 'gpl', name: 'GNU General Public License', url: 'https://www.gnu.org/licenses/gpl-3.0.html',
      words: ['GNU General Public License', 'GPL'] },
    { id: 'apache', name: 'Apache License 2.0', url: 'https://www.apache.org/licenses/LICENSE-2.0',
      words: ['Apache License', 'Apache 2', 'Apache'] },
    { id: 'mit', name: 'MIT License', url: 'https://opensource.org/license/mit',
      words: ['MIT License', 'MIT Licence', 'M.I.T.', 'MIT'] },
    { id: 'cc-by-sa', name: 'Creative Commons Attribution ShareAlike', url: 'https://creativecommons.org/licenses/by-sa/4.0/',
      words: ['CC-BY-SA', 'Attribution-ShareAlike'] },
    { id: 'cc-by', name: 'Creative Commons Attribution', url: 'https://creativecommons.org/licenses/by/4.0/',
      words: ['CC-BY', 'Creative Commons Attribution'] },
    { id: 'cc0', name: 'Creative Commons Zero (CC0)', url: 'https://creativecommons.org/publicdomain/zero/1.0/',
      words: ['CC0', 'CC-0', 'publicdomain/zero'] },
    { id: 'ufl', name: 'Ubuntu Font License 1.0', url: 'https://ubuntu.com/legal/font-licence',
      words: ['Ubuntu Font License', 'Ubuntu Font Licence', 'UFL'] },
    { id: 'bitstream', name: 'Bitstream Vera License', url: 'https://dejavu-fonts.github.io/License.html',
      words: ['Bitstream Vera'] },
    { id: 'public-domain', name: 'Public Domain', url: 'https://en.wikipedia.org/wiki/Public_domain',
      words: ['Public Domain'] },
    { id: 'freeware', name: 'Freeware', url: 'https://en.wikipedia.org/wiki/Freeware',
      words: ['Freeware'] }
  ];
  const UNKNOWN = { id: 'unknown', name: 'Unknown License', url: '' };

  const FAMILY_KINDS = ['Any', 'No Fit', 'Text and Display', 'Script', 'Decorative', 'Pictorial'];

  function textOf(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  /* The first http(s) URL of a text, without trailing punctuation. */
  function firstUrl(text) {
    const m = String(text == null ? '' : text).match(/https?:\/\/[^\s<>"'`]+/i);
    if (!m) return '';
    return m[0].replace(/[.,;:!?)\]}'"]+$/, '');
  }

  function wordMatcher(word) {
    const esc = String(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|[^a-z0-9])' + esc + '($|[^a-z0-9]|v?\\d)', 'i');
  }

  const MATCHERS = LICENCES.map(function (entry) {
    return { entry: entry, res: entry.words.map(wordMatcher) };
  });

  /* The licence type from the licence text, the copyright notice and the
   * licence URL, as Font Manager's License tab names it. Returns null when
   * all three are empty, { id, name, url } of the first known licence whose
   * word appears, or the Unknown License entry with the URL found in the
   * text when no known licence matches. */
  function licenceType(licence, copyright, url) {
    const parts = [textOf(licence), textOf(copyright), textOf(url)].filter(Boolean);
    if (!parts.length) return null;
    let hit = null;
    for (let i = 0; i < MATCHERS.length && !hit; i++) {
      const res = MATCHERS[i].res;
      for (let j = 0; j < res.length && !hit; j++) {
        for (let k = 0; k < parts.length; k++) {
          if (res[j].test(parts[k])) { hit = MATCHERS[i].entry; break; }
        }
      }
    }
    const link = textOf(url);
    const found = firstUrl(licence) || firstUrl(copyright) || (link && /^https?:\/\//i.test(link) ? link : '');
    if (!hit) return { id: UNKNOWN.id, name: UNKNOWN.name, url: found };
    return { id: hit.id, name: hit.name, url: hit.url || found };
  }

  /* The OS/2 fsType embedding level as text (OpenType: least restrictive
   * bit set wins; no subsetting applies to the preview and editable levels). */
  function embedding(fsType) {
    if (fsType === null || fsType === undefined || fsType === '') return '';
    const n = Number(fsType);
    if (!Number.isFinite(n) || n < 0) return '';
    const bits = Math.floor(n);
    let name = 'Installable embedding';
    if (bits & 0x0008) name = 'Editable embedding';
    else if (bits & 0x0004) name = 'Preview & print embedding';
    else if (bits & 0x0002) name = 'Restricted license embedding';
    const notes = [];
    if ((bits & 0x0008 || bits & 0x0004) && (bits & 0x0100)) notes.push('no subsetting');
    if (bits & 0x0200) notes.push('bitmap embedding only');
    return notes.length ? name + '; ' + notes.join('; ') : name;
  }

  /* The PANOSE family kind (first PANOSE byte) as text; '' when the PANOSE
   * data is missing or the kind is not known. */
  function familyKind(panose) {
    if (!panose || typeof panose.length !== 'number' || !panose.length) return '';
    const k = Number(panose[0]);
    if (!Number.isInteger(k) || k < 0 || k >= FAMILY_KINDS.length) return '';
    return FAMILY_KINDS[k];
  }

  /* OpenType feature tags that Font properties names (Build 18, from the
   * features tuna-fonts filters by), in the order shown. */
  const FEATURES = [
    { id: 'smcp', name: 'Small caps', tags: ['smcp'] },
    { id: 'c2sc', name: 'Caps to small caps', tags: ['c2sc'] },
    { id: 'onum', name: 'Oldstyle figures', tags: ['onum'] },
    { id: 'lnum', name: 'Lining figures', tags: ['lnum'] },
    { id: 'tnum', name: 'Tabular figures', tags: ['tnum'] },
    { id: 'pnum', name: 'Proportional figures', tags: ['pnum'] },
    { id: 'liga', name: 'Ligatures', tags: ['liga'] },
    { id: 'dlig', name: 'Discretionary ligatures', tags: ['dlig'] },
    { id: 'swsh', name: 'Swashes', tags: ['swsh'] },
    { id: 'salt', name: 'Alternates', tags: ['salt'] },
    { id: 'frac', name: 'Fractions', tags: ['frac'] },
    { id: 'zero', name: 'Slashed zero', tags: ['zero'] }
  ];
  const STYLISTIC_SET = /^ss(0[1-9]|1[0-9]|20)$/;

  function cleanTags(tags) {
    if (!tags || typeof tags.length !== 'number' || typeof tags === 'string') return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < tags.length; i++) {
      const t = typeof tags[i] === 'string' ? tags[i].trim().toLowerCase() : '';
      if (!t || seen.has(t)) continue;
      seen.add(t);
      out.push(t);
    }
    return out;
  }

  /* The GSUB tags as one line for the OpenType features row: known features
   * in FEATURES order with their tag, the stylistic sets ss01…ss20 together,
   * then any other tag as it is. '' when there is no tag. */
  function featureSummary(tags) {
    const all = cleanTags(tags);
    if (!all.length) return '';
    const parts = [];
    const known = new Set();
    FEATURES.forEach(function (f) {
      f.tags.forEach(function (tag) {
        known.add(tag);
        if (all.indexOf(tag) >= 0) parts.push(f.name + ' (' + tag + ')');
      });
    });
    const sets = all.filter(function (t) { return STYLISTIC_SET.test(t); }).sort();
    if (sets.length) parts.push((sets.length === 1 ? 'Stylistic set' : 'Stylistic sets') + ' (' + sets.join(', ') + ')');
    all.forEach(function (t) { if (!known.has(t) && !STYLISTIC_SET.test(t)) parts.push(t); });
    return parts.join(', ');
  }

  return {
    LICENCES: LICENCES,
    UNKNOWN: UNKNOWN,
    FAMILY_KINDS: FAMILY_KINDS,
    FEATURES: FEATURES,
    firstUrl: firstUrl,
    licenceType: licenceType,
    embedding: embedding,
    familyKind: familyKind,
    featureSummary: featureSummary
  };
});
