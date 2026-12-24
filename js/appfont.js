/* FontCraft — app font, weights and text styles (js/appfont.js).
 * Build 20, from mtpFontManager (github.com/MostafaTaghipour/mtpFontManager,
 * MIT): its FontManager picks one font for the whole app (currentFont); an
 * AppFont maps the nine font weights (Ultra Light to Black) to faces, with
 * the default font for every weight that has none; its Dynamic Types map
 * the eleven text styles to a weight (Headline → Semibold, the rest →
 * Regular, else the default font) and scale each style with the content
 * size. These are the rules: the weight list, the styles, the content size
 * categories, the clean-up of a saved mapping, the resolved font and the
 * scaled size. Fresh JavaScript; no code is copied. FontCraft uses one
 * factor per content size for every style (Large = 1); UIKit uses its own
 * sizes, which mtpFontManager takes from it.
 * UMD: window.FontCraftAppFont in the browser, require() in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftAppFont = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const KEY = 'fontcraft.appfont.v1';
  const DEFAULT_APP = 'project';
  const DEFAULT_CATEGORY = 'l';

  /* The nine weights of UIFont.Weight, with the titles of UIFont.Weight.title
   * in mtpFontManager. */
  const WEIGHTS = [
    { id: 'ultraLight', name: 'Ultra Light' },
    { id: 'thin', name: 'Thin' },
    { id: 'light', name: 'Light' },
    { id: 'regular', name: 'Regular' },
    { id: 'medium', name: 'Medium' },
    { id: 'semibold', name: 'Semibold' },
    { id: 'bold', name: 'Bold' },
    { id: 'heavy', name: 'Heavy' },
    { id: 'black', name: 'Black' }
  ];

  /* The eleven text styles of UIFont.TextStyle with their point size at the
   * Large content size. The weight is the role of mtpFontManager's
   * applyFontToDynamicTypes: Headline takes Semibold, every other style
   * takes Regular. */
  const STYLES = [
    { id: 'largeTitle', name: 'Large Title', size: 34, weight: 'regular', sample: 'Large Title' },
    { id: 'title1', name: 'Title 1', size: 28, weight: 'regular', sample: 'Title One' },
    { id: 'title2', name: 'Title 2', size: 22, weight: 'regular', sample: 'Title Two' },
    { id: 'title3', name: 'Title 3', size: 20, weight: 'regular', sample: 'Title Three' },
    { id: 'headline', name: 'Headline', size: 17, weight: 'semibold', sample: 'Headline text' },
    { id: 'body', name: 'Body', size: 17, weight: 'regular', sample: 'Body text reads like this.' },
    { id: 'callout', name: 'Callout', size: 16, weight: 'regular', sample: 'Callout text' },
    { id: 'subheadline', name: 'Subheadline', size: 15, weight: 'regular', sample: 'Subheadline text' },
    { id: 'footnote', name: 'Footnote', size: 13, weight: 'regular', sample: 'Footnote text' },
    { id: 'caption1', name: 'Caption 1', size: 12, weight: 'regular', sample: 'Caption one' },
    { id: 'caption2', name: 'Caption 2', size: 11, weight: 'regular', sample: 'Caption two' }
  ];

  /* The twelve content size categories of UIContentSizeCategory, from Extra
   * Small to Accessibility Extra Extra Extra Large, with the factor of each
   * style size (Large = 1). */
  const CATEGORIES = [
    { id: 'xs', name: 'Extra Small', scale: 0.82 },
    { id: 's', name: 'Small', scale: 0.88 },
    { id: 'm', name: 'Medium', scale: 0.94 },
    { id: 'l', name: 'Large (default)', scale: 1 },
    { id: 'xl', name: 'Extra Large', scale: 1.06 },
    { id: 'xxl', name: 'Extra Extra Large', scale: 1.12 },
    { id: 'xxxl', name: 'Extra Extra Extra Large', scale: 1.18 },
    { id: 'ax-m', name: 'Accessibility Medium', scale: 1.35 },
    { id: 'ax-l', name: 'Accessibility Large', scale: 1.5 },
    { id: 'ax-xl', name: 'Accessibility Extra Large', scale: 1.65 },
    { id: 'ax-xxl', name: 'Accessibility Extra Extra Large', scale: 1.8 },
    { id: 'ax-xxxl', name: 'Accessibility Extra Extra Extra Large', scale: 2 }
  ];

  function find(list, id) {
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function weightById(id) {
    return find(WEIGHTS, id);
  }

  function styleById(id) {
    return find(STYLES, id);
  }

  function categoryById(id) {
    return find(CATEGORIES, id);
  }

  /* The title of a weight ('Semibold'), or '' for anything else. */
  function weightName(id) {
    const w = weightById(id);
    return w ? w.name : '';
  }

  /* A weight id when it is one of the nine; else the fallback (`fallback` for
   * anything else). */
  function cleanWeight(id, fallback) {
    return weightById(id) ? id : (weightById(fallback) ? fallback : 'regular');
  }

  /* A content size id; 'l' (Large) for anything else. */
  function cleanCategory(id) {
    return categoryById(id) ? id : DEFAULT_CATEGORY;
  }

  /* The weight a style has when no role is saved. */
  function defaultRole(styleId) {
    const s = styleById(styleId);
    return s ? s.weight : 'regular';
  }

  /* The font of each of the nine weights as a map weight → font id; a value
   * that is not a non-empty string becomes '' (no font: the app font is
   * used). */
  function cleanWeights(raw) {
    const o = raw && typeof raw === 'object' ? raw : {};
    const out = {};
    WEIGHTS.forEach(function (w) {
      const v = typeof o[w.id] === 'string' ? o[w.id].trim() : '';
      out[w.id] = v;
    });
    return out;
  }

  /* The weight of each text style as a map style → weight id. A missing or
   * unknown weight takes the default weight of the style (Headline →
   * semibold, all others → regular). */
  function cleanRoles(raw) {
    const o = raw && typeof raw === 'object' ? raw : {};
    const out = {};
    STYLES.forEach(function (s) {
      out[s.id] = cleanWeight(o[s.id], s.weight);
    });
    return out;
  }

  /* The starting mapping: the project is the app font, Large size, no weight
   * has a font of its own and every style takes its default weight. */
  function defaults() {
    return { app: DEFAULT_APP, category: DEFAULT_CATEGORY, weights: cleanWeights(), roles: cleanRoles() };
  }

  /* A usable mapping from a saved object or JSON text: { app, category,
   * weights, roles }. The app font is a non-empty string or 'project'; the
   * other parts are cleaned as above. */
  function clean(raw) {
    let o = raw;
    if (typeof o === 'string') {
      try { o = JSON.parse(o); } catch (err) { o = null; }
    }
    if (!o || typeof o !== 'object') o = {};
    const app = typeof o.app === 'string' && o.app.trim() ? o.app.trim() : DEFAULT_APP;
    return { app: app, category: cleanCategory(o.category), weights: cleanWeights(o.weights), roles: cleanRoles(o.roles) };
  }

  /* The weight of a style in a mapping. */
  function roleOf(styleId, roles) {
    const key = roles && typeof roles === 'object' ? roles[styleId] : '';
    return cleanWeight(key, defaultRole(styleId));
  }

  /* The font id of a style: the font of the style's weight, else the app
   * font; '' when neither is there. `mapping` is { app, weights, roles }. */
  function resolve(styleId, mapping) {
    const m = mapping && typeof mapping === 'object' ? mapping : {};
    const weight = roleOf(styleId, m.roles);
    const own = m.weights && typeof m.weights[weight] === 'string' ? m.weights[weight].trim() : '';
    if (own) return own;
    return typeof m.app === 'string' ? m.app.trim() : '';
  }

  /* The font ids that the text styles draw with, in style order, each one
   * once. */
  function used(mapping) {
    const out = [];
    STYLES.forEach(function (s) {
      const id = resolve(s.id, mapping);
      if (id && out.indexOf(id) < 0) out.push(id);
    });
    return out;
  }

  /* The size in px of a style at a content size: the Large size of the style
   * times the factor of the category, whole, at least 1. A style or category
   * that is not known takes the defaults (regular style size, Large). */
  function scaledSize(styleId, categoryId) {
    const s = styleById(styleId);
    if (!s) return 0;
    const c = categoryById(cleanCategory(categoryId));
    return Math.max(1, Math.round(s.size * c.scale));
  }

  return {
    KEY: KEY,
    DEFAULT_APP: DEFAULT_APP,
    DEFAULT_CATEGORY: DEFAULT_CATEGORY,
    WEIGHTS: WEIGHTS,
    STYLES: STYLES,
    CATEGORIES: CATEGORIES,
    weightById: weightById,
    styleById: styleById,
    categoryById: categoryById,
    weightName: weightName,
    cleanWeight: cleanWeight,
    cleanCategory: cleanCategory,
    defaultRole: defaultRole,
    cleanWeights: cleanWeights,
    cleanRoles: cleanRoles,
    defaults: defaults,
    clean: clean,
    roleOf: roleOf,
    resolve: resolve,
    used: used,
    scaledSize: scaledSize
  };
});
