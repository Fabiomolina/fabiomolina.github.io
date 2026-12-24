/* FontCraft — the studio (js/app.js).
 *
 * Build 3: TTF export, TTF/OTF import with source-backed editing in vector
 * mode, the Craft Fonts catalog (fonts used by the other Craft apps), the
 * plugin polygon tools (Remove overlap) and Reverse outline.
 *
 * Build 4: desktop chrome — menu bar (File, Edit, View, Tools, Help), ribbon
 * with undo/redo arrows, status line under the ribbon, bottom bar with the
 * glyph readout and scale (zoom, Fit), zoom and pan on the canvas, shortcuts
 * and About dialogs.
 *
 * Build 5: the image and curve tools from VectorCraft (Add Anchor Point,
 * Delete Anchor Point, Anchor Point / convert, Curvature, Simplify, the
 * Pathfinder booleans and reflect/rotate) and a picture guide with Image
 * Trace; the glyph tools from ABDCraft (cell size, copy character / code
 * point / HTML entity / glyph name, Tester, Waterfall and Compare).
 *
 * Build 6: WOFF and WOFF2 export (js/woff.js, js/vendor/brotli-encode.js),
 * the Spacing and kerning dialog (js/spacing.js: drag a gap to set an
 * advance width or a kerning pair, pair list) and the kerning `kern` table
 * in the exported font.
 *
 * Build 7: start screen and starter sets (js/starter.js), Send to Craft Fonts
 * (js/send.js, js/zip.js). Build 8: OpenType GPOS kerning in the export,
 * auto-spacing help in the Spacing dialog, .woff/.woff2 import. Build 9: the
 * font library dialog (js/fontlib.js) — FontLib fonts and emoji packs with
 * previews, downloads with progress and cancel, mirror fallback, a custom
 * library URL, and import of a font into the studio. Build 10: the Element
 * menu and ribbon group from FontForge's Element menu (js/clean.js) —
 * Transform, Add extrema, Cleanup glyph, Correct direction, and Validate
 * font with per-glyph and Fix all repairs.
 *
 * Imported fonts stay in the browser (IndexedDB) as the source. The project
 * holds only the glyphs you open for editing or add; TTF export merges the
 * edited glyphs back into the source font. Everything stays in this browser.
 */
(function () {
  'use strict';

  const Model = window.FontCraftModel;
  const Sfnt = window.FontCraftSfnt;
  const TTF = window.FontCraftTTF;
  const Vector = window.FontCraftVector;
  const Curve = window.FontCraftCurve;
  const Clean = window.FontCraftClean;
  const Snap = window.FontCraftSnap;
  const Langs = window.FontCraftLangs;
  const Palette = window.FontCraftPalette;
  const Specimen = window.FontCraftSpecimen;
  const Style = window.FontCraftStyle;
  const Classify = window.FontCraftClassify;
  const Scripts = window.FontCraftScripts;
  const Backup = window.FontCraftBackup;
  const Preflight = window.FontCraftPreflight;
  const SourceCopy = window.FontCraftSourceCopy;
  const FontInfo = window.FontCraftFontInfo;
  const CharmapFind = window.FontCraftCharmapFind;
  const Organize = window.FontCraftOrganize;
  const Compare = window.FontCraftCompare;
  // Build 19: pairing of a heading font with a body font (Typestash pairing).
  const Pairing = window.FontCraftPairing;
  // Build 20: app font, weights and text styles (mtpFontManager).
  const AppFont = window.FontCraftAppFont;
  // Build 21: QuickLook, a large preview of one font at a time (yunatype).
  const QuickLook = window.FontCraftQuickLook;
  // Build 22: UFO (Unified Font Object) packages, written and read (FontForge Edit Many Formats: UFO).
  const UFO = window.FontCraftUFO;
  // Build 23: built-in default fonts (real font files inside the app).
  const Builtin = window.FontCraftBuiltin;
  // Build 24: the whole Unicode range (codes, ranges, blocks) and pictures to glyphs.
  const Unicode = window.FontCraftUnicode;
  const ImgFont = window.FontCraftImgFont;
  // Build 18: font collections, the category of a font file and its GSUB features (tuna-fonts).
  const Collection = window.FontCraftCollection;
  const Category = window.FontCraftCategory;
  const Trace = window.FontCraftTrace;
  const Catalog = window.FontCraftCatalog;
  const View = window.FontCraftView;
  const WOFF = window.FontCraftWOFF;
  const Spacing = window.FontCraftSpacing;
  const Zip = window.FontCraftZip;
  const Starter = window.FontCraftStarter;
  const Send = window.FontCraftSend;
  const Library = window.FontCraftLibrary;
  const $ = function (id) { return document.getElementById(id); };

  const PROJECT_KEY = 'fontcraft.project.v1';
  const UI_KEY = 'fontcraft.ui.v1';
  const LIBRARY_KEY = 'fontcraft.library.v1';
  const THEME_KEY = 'fontcraft.theme.v1';
  const APPEARANCE_KEY = 'fontcraft.appearance.v1'; // Build 12: accent colour and interface font
  /* Build 11: colour themes, after Shift's Settings › Appearance. */
  const THEMES = [
    { id: 'system', name: 'System', note: 'Follow the light or dark setting of this computer' },
    { id: 'light', name: 'Light', note: 'FontCraft Light' },
    { id: 'dark', name: 'Dark', note: 'FontCraft Dark' },
    { id: 'solarized', name: 'Solarized Light', note: 'Solarized' },
    { id: 'dracula', name: 'Dracula', note: 'Dracula' },
    { id: 'nord', name: 'Nord', note: 'Nord' },
    { id: 'gruvbox', name: 'Gruvbox', note: 'Gruvbox dark' },
    { id: 'one-dark', name: 'One Dark', note: 'Atom One Dark' },
    // Build 19: four more of the twelve themes of Typestash.
    { id: 'github', name: 'GitHub Light', note: 'GitHub' },
    { id: 'tokyo', name: 'Tokyo Night', note: 'Tokyo Night' },
    { id: 'catppuccin', name: 'Catppuccin Mocha', note: 'Catppuccin' },
    { id: 'rose-pine', name: 'Rosé Pine Dawn', note: 'Rosé Pine' }
  ];
  const DARK_THEMES = ['dark', 'dracula', 'nord', 'gruvbox', 'one-dark', 'tokyo', 'catppuccin'];
  const DB_NAME = 'fontcraft';
  const DB_STORE = 'sources';
  const TOOLS = ['select', 'pen', 'curve', 'add', 'convert', 'delete', 'shape', 'erase'];
  const SHAPES = ['rect', 'ellipse'];
  const TABS = ['characters', 'craft'];
  const MAX_HISTORY = 120;
  const MORE_STEP = 120;
  const NODE_HIT_PX = 9;
  const CLOSE_HIT_PX = 11;
  const SHAPE_HIT_PX = 11; // Build 23: a shape anchor grabs within this many pixels
  const MIN_SHAPE_UNITS = 8;
  const GRID_COLS = { min: 4, max: 10, value: 7 };
  /* The Waterfall sizes, in points, from ABDCraft's Test tab. */
  const LADDER = [8, 9, 10, 11, 12, 14, 16, 18, 21, 24, 28, 32, 36, 48, 60, 72, 96, 120];
  const PICTURE_MAX = 512;
  /* HTML character references: the named ones ABDCraft uses, else hex. */
  const NAMED_ENTITIES = {
    38: 'amp', 60: 'lt', 62: 'gt', 34: 'quot', 160: 'nbsp', 169: 'copy', 174: 'reg', 8482: 'trade',
    8364: 'euro', 163: 'pound', 165: 'yen', 167: 'sect', 176: 'deg', 177: 'plusmn', 215: 'times',
    247: 'divide', 8211: 'ndash', 8212: 'mdash', 8230: 'hellip', 171: 'laquo', 187: 'raquo'
  };

  const state = {
    font: Model.createFont({ family: 'Untitled font' }),
    source: null, // parsed SfntFont of the imported source font (in memory)
    srcCps: null, // sorted codepoints of the source font
    working: {}, // glyphs opened from the source font, not edited yet
    picked: 65, // 'A'
    tool: 'select',
    shape: 'rect',
    tab: 'characters',
    filter: '',
    moreShown: MORE_STEP,
    gridTotal: 0,
    moreTotal: 0,
    moreShownCount: 0,
    busy: false,
    zoom: 1, // 1 = fit: the whole glyph box is on screen
    gridCols: GRID_COLS.value,
    showGrid: true, // Build 23: the font-unit grid reference on the canvas
    refFont: '', // Build 23: built-in reference font id ('' = none)
    selectedShape: null, // Build 23: picked shape (contour index) on the canvas
    guides: {}, // picture guides by codepoint: { canvas, name, width, height } (this session)
    trace: { preset: 'default', threshold: 128, paths: 50, corners: 75, noise: 25, snap: false, preview: true },
    tracePreview: null, // { cp, contours } shown dashed until Trace or a setting change
    clipboard: null, // copied outlines for Paste outline (this session)
    theme: 'system', // colour theme: system, light, dark, solarized, dracula, nord, gruvbox, one-dark, github, tokyo, catppuccin, rose-pine
    appearance: { accent: null, font: 'default' }, // Build 12: accent override and interface font (ZFontManager theme editor)
    build: null
  };

  const view = { scale: 1, originX: 0, baselineY: 0 };
  let pan = { x: 0, y: 0 }; // in font units; 0, 0 keeps the box centred
  let spaceDown = false;
  let past = [];
  let future = [];
  let gesture = null;
  let hover = null;
  let drawQueued = false;
  let saveTimer = 0;
  let statusTimer = 0;
  let traceTimer = 0;
  let editBefore = null;
  let checkFace = null;
  let sendBuild = null;
  let cellMenuCp = null;
  let snapGuides = null; // { guideX, guideY } shown while a point snaps (this drag)
  let langPicked = 'en'; // picked language in the Languages dialog
  let backups = []; // Build 15: saved project backups (fontcraft.backups.v1)
  let organize = {}; // Build 17: tags, favorites and notes by family (fontcraft.organize.v1)
  // Build 12: command palette, specimen sheet and character map (ZFontManager studio tools).
  const palette = { shown: [], active: -1 }; // the filtered entries and the picked row
  const specimen = { face: null, family: '', loading: false, name: '', ready: false, note: '' };
  const charmap = { face: null, family: '', loading: false, shown: 240, size: 48, lang: '', query: '', note: '', picked: null };
  const CM_STEP = 240;
  const preview = {
    face: null, family: '', sourceFace: null, sourceFamily: '', key: '', counter: 0,
    text: null, size: 36, align: 'left', guides: false, tab: 'tester', loading: false
  };
  // Build 17: the organizer dialog state and the compare view (ZFontManager).
  const org = { query: '', tag: '', favorites: false };
  const compare = { text: null, size: 40, view: 'cols', hidden: [], picked: [], lanes: [], items: [], faces: [], key: '', counter: 0, token: 0, loading: false };
  const SP_SIZE = 180; // px per em in the spacing strip
  const SP_HINT = 'Drag a gap handle. Arrow keys move it by 10 units (Shift: 1).';
  const spacing = {
    face: null, family: '', key: '', counter: 0, loading: false,
    text: 'Hamburgefonstiv', mode: 'space', last: null
  };
  let spacingDrag = null;
  const library = {
    prefs: { source: 'auto', url: '' }, // saved library source (fontcraft.library.v1)
    data: null, // { Fonts: [item], Emoji: [item] } from the library JSON
    repo: '', // name of the source that answered
    category: 'Fonts',
    loading: false,
    token: 0,
    error: '',
    status: '',
    active: null // the one download in progress: { key, item, file, controller, ... }
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function codeLabel(cp) {
    return 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
  }

  function cleanName(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  // ---- glyphs: overlay project + source font ----

  function sourceHas(cp) {
    return !!(state.source && state.source.hasCp(cp));
  }

  /* The glyph for a codepoint: the edited/drawn copy in the project, or a
   * glyph read from the source font into the session cache. */
  function loadedGlyph(cp) {
    const name = Model.glyphName(cp);
    if (state.font.glyphs[name]) return state.font.glyphs[name];
    if (state.working[name]) return state.working[name];
    if (!state.source) return null;
    const gid = state.source.gidForCp(cp);
    if (!gid) return null;
    const glyph = Model.createGlyph(cp, state.source.advance(gid));
    glyph.contours = state.source.contours(gid);
    state.working[name] = glyph;
    return glyph;
  }

  function currentGlyph() {
    return loadedGlyph(state.picked);
  }

  /* The glyph to edit: a source glyph moves into the project on its first edit. */
  function editableGlyph() {
    const glyph = currentGlyph();
    if (glyph && !state.font.glyphs[glyph.name]) state.font.glyphs[glyph.name] = glyph;
    return glyph;
  }

  function glyphExists(cp) {
    return !!Model.glyphFor(state.font, cp) || sourceHas(cp);
  }

  function glyphHasOutline(cp) {
    const glyph = Model.glyphFor(state.font, cp);
    if (glyph) return glyph.contours.length > 0;
    if (!sourceHas(cp)) return false;
    const gid = state.source.gidForCp(cp);
    return !!gid && state.source.hasOutline(gid);
  }

  function sourceCodepoints() {
    if (!state.source) return [];
    if (!state.srcCps) {
      const raw = typeof state.source.codepoints === 'function' ? state.source.codepoints() : state.source.codepoints;
      state.srcCps = Array.from(raw || []).sort(function (a, b) { return a - b; });
    }
    return state.srcCps;
  }

  function theme() {
    const css = getComputedStyle(document.documentElement);
    const read = function (name, fallback) {
      return (css.getPropertyValue(name) || '').trim() || fallback;
    };
    return {
      paper: read('--panel', '#fffdf8'),
      line: read('--line', '#ddd5c6'),
      fg: read('--fg', '#23201b'),
      muted: read('--muted', '#6f675b'),
      accent: read('--accent', '#c2185b')
    };
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  /* The drawing box follows the font metrics, so 2048-unit fonts and fonts
   * with tall ascenders fit the canvas. */
  function viewBox() {
    const f = state.font;
    const upm = f.unitsPerEm || 1000;
    const k = Math.max(0.25, upm / 1000);
    const top = Math.max(f.ascender || 0, f.capHeight || 0, upm);
    const bottom = Math.min(f.descender || 0, 0);
    return { xMin: -100 * k, xMax: upm + 100 * k, yMin: bottom - 150 * k, yMax: top + 150 * k };
  }

  // ---- status line ----

  function toolHint() {
    if (state.tool === 'pen') {
      return state.active == null
        ? 'Pen: click to add a point. Drag to pull a curve handle. Click the first point to close.'
        : 'Pen: click to add a point. Click the first point to close · Enter closes · Esc drops this shape.';
    }
    if (state.tool === 'shape') {
      return state.shape === 'ellipse'
        ? 'Shape: drag on the canvas to draw an ellipse.'
        : 'Shape: drag on the canvas to draw a rectangle.';
    }
    if (state.tool === 'curve') {
      return state.active == null
        ? 'Curve: click to place a smooth point. Click the first point to close the shape.'
        : 'Curve: click to place the next smooth point. Click the first point to close · Enter closes · Esc drops this shape.';
    }
    if (state.tool === 'add') {
      return 'Add point: click an outline to add a point there. The curve keeps its shape.';
    }
    if (state.tool === 'convert') {
      return 'Convert: click a point to change it between a corner and a smooth point.';
    }
    if (state.tool === 'delete') {
      return 'Delete point: click a point to remove it. On a corner, its handles go too.';
    }
    if (state.tool === 'erase') {
      return 'Erase: click a point to remove it, or click inside a shape to remove the whole shape.';
    }
    return 'Select: click a point and drag to move it. Click a shape or its anchor (the diamond) and drag to move the whole shape. Delete removes the picked point.';
  }

  function setStatus(text) {
    const line = $('status-left');
    line.textContent = text;
    line.title = text;
  }

  function flash(text, ms) {
    clearTimeout(statusTimer);
    setStatus(text);
    statusTimer = setTimeout(function () {
      statusTimer = 0;
      setStatus(toolHint());
    }, ms || 3500);
  }

  // ---- zoom and pan (bottom bar: scale and Fit) ----

  function zoomBy(direction) {
    setZoom(View.zoomStep(state.zoom, direction));
  }

  /* Change the zoom. With `around` (canvas pixels) the font unit under that
   * point stays under it (Ctrl+wheel). Zoom 1 is the fit view. */
  function setZoom(next, around) {
    const zoom = View.clampZoom(next);
    const canvas = $('glyph-canvas');
    if (around && zoom !== state.zoom && view.scale > 0) {
      const nextScale = view.scale * (zoom / state.zoom);
      pan = View.panForZoom(pan, around.x, around.y, canvas.clientWidth, canvas.clientHeight, view.scale, nextScale);
    } else if (zoom === 1) {
      pan = { x: 0, y: 0 };
    }
    state.zoom = zoom;
    drawGlyphCanvas();
    scheduleSave();
  }

  function fitView() {
    state.zoom = 1;
    pan = { x: 0, y: 0 };
    drawGlyphCanvas();
    scheduleSave();
  }

  function updateZoomUI() {
    const pct = $('zoom-pct');
    if (!pct) return;
    pct.textContent = View.percent(state.zoom);
    $('zoom-out').disabled = state.zoom <= View.MIN_ZOOM;
    $('zoom-in').disabled = state.zoom >= View.MAX_ZOOM;
    const panned = Math.abs(pan.x) > 0.5 || Math.abs(pan.y) > 0.5;
    $('zoom-fit').classList.toggle('active', state.zoom === 1 && !panned);
  }

  function applyCursor() {
    const canvas = $('glyph-canvas');
    if (!canvas) return;
    if (spaceDown) { canvas.style.cursor = 'grab'; return; }
    canvas.style.cursor = state.tool === 'select' ? 'default'
      : state.tool === 'erase' || state.tool === 'delete' ? 'cell'
      : state.tool === 'convert' ? 'pointer'
      : 'crosshair';
  }

  /* Keep the menu, ribbon and bottom bar in step with the state. */
  function syncChrome() {
    updateZoomUI();
    updateHandleBlock();
    const g = currentGlyph();
    const shapes = g ? g.contours.length : 0;
    document.querySelectorAll('#menubar [data-need]').forEach(function (btn) {
      const need = btn.dataset.need;
      btn.disabled = need === 'undo' ? !past.length
        : need === 'redo' ? !future.length
        : need === 'selection' ? !state.selected
        : need === 'clipboard' ? !state.clipboard
        : need === 'multi' ? shapes < 2
        : need === 'outline' ? shapes < 1
        : false;
    });
    ['export-ttf', 'export-woff', 'export-woff2', 'export-ufo', 'send'].forEach(function (cmd) {
      const item = document.querySelector('#menubar [data-cmd="' + cmd + '"]');
      if (item) item.disabled = state.busy;
    });
  }

  // ---- menu bar, commands and dialogs ----

  const MENUS = [
    {
      label: 'File',
      items: [
        { label: 'Start screen…', cmd: 'start', hint: 'Start a blank font or a starter set, or open a file' },
        { label: 'New font', cmd: 'new', hint: 'Start a new blank font' },
        { label: 'Open…', keys: 'Ctrl+O', cmd: 'open', hint: 'Open a .fontcraft.json project, a .ttf, .otf, .woff or .woff2 font file, or a UFO package (.ufo.zip)' },
        { label: 'Save', keys: 'Ctrl+S', cmd: 'save', hint: 'Save the project as a .fontcraft.json file' },
        { label: 'Backups\u2026', cmd: 'backups', hint: 'Save a copy of this project in this browser and restore it (FontWizard backup and restore)' },
        { sep: true },
        { label: 'Import font…', cmd: 'import-font', hint: 'Open a .ttf, .otf, .ttc, .otc, .woff or .woff2 font for editing in vector mode' },
        { label: 'Import picture…', cmd: 'import-picture', hint: 'Load a picture as a guide for the picked character and trace it' },
        { label: 'Image to font…', cmd: 'image-font', hint: 'Turn pictures into glyph outlines: one picture for each character, or one sheet split into cells (any Unicode character)' },
        { label: 'Craft Fonts', cmd: 'craft-fonts', hint: 'Fonts used by the other Craft apps' },
        { label: 'Default fonts…', cmd: 'defaults', hint: 'Built-in fonts that work offline: load one as a project, use it as a drawing reference, or open it in QuickLook' },
        { label: 'Font library…', cmd: 'library', hint: 'Fonts and emoji packs from FontLib (RipperHybrid/FontCraft): previews, downloads and import' },
        { sep: true },
        { label: 'Export specimen…', cmd: 'specimen', hint: 'Save a specimen sheet PNG: the alphabet, sizes and sample text in this font (ZFontManager Export specimen)' },
        { label: 'Export TTF', cmd: 'export-ttf', hint: 'Write a TrueType (.ttf) font and check that the browser loads it' },
        { label: 'Export WOFF', cmd: 'export-woff', hint: 'Write a WOFF web font (.woff) and check that the browser loads it' },
        { label: 'Export WOFF2', cmd: 'export-woff2', hint: 'Write a WOFF2 web font (.woff2) and check that the browser loads it' },
        { label: 'Export UFO (.zip)', cmd: 'export-ufo', hint: 'Write a UFO (Unified Font Object) package (.ufo.zip) for FontForge and other font editors' },
        { sep: true },
        { label: 'Send to Craft Fonts…', cmd: 'send', hint: 'Make a package for the Craft Fonts store or the craft-fonts repository' }
      ]
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', keys: 'Ctrl+Z', cmd: 'undo', need: 'undo' },
        { label: 'Redo', keys: 'Ctrl+Shift+Z', cmd: 'redo', need: 'redo' },
        { sep: true },
        { label: 'Add characters…', cmd: 'add-char', hint: 'Add characters to the font: type them, or use codes and ranges like U+2700-U+27BF; any Unicode code point works' },
        { label: 'Delete picked point', keys: 'Del', cmd: 'delete-point', need: 'selection' },
        { sep: true },
        { label: 'Copy outline', cmd: 'copy-outline', need: 'outline', hint: 'Copy the outlines of this glyph to paste into another glyph (Shift Copy and Paste between glyphs)' },
        { label: 'Paste outline', cmd: 'paste-outline', need: 'clipboard', hint: 'Replace the outlines of this glyph with the copied outlines; the advance width stays' },
        { label: 'Reverse outline', cmd: 'reverse', hint: 'Reverse the picked outline, or the only outline' },
        { label: 'Remove overlap', cmd: 'merge', need: 'multi', hint: 'Remove overlaps with the polygon clipper (curves stay vector)' },
        { label: 'Subtract', cmd: 'subtract', need: 'multi', hint: 'Cut the picked shape out of the others' },
        { label: 'Intersect', cmd: 'intersect', need: 'multi', hint: 'Keep only the area every shape covers' },
        { label: 'Exclude', cmd: 'exclude', need: 'multi', hint: 'Keep the areas covered by one shape only' },
        { label: 'Simplify outline', cmd: 'simplify', need: 'outline', hint: 'Remove extra points and keep the shape' },
        { sep: true },
        { label: 'Flip horizontal', cmd: 'flip-h', need: 'outline', hint: 'Mirror the glyph left to right in its advance width' },
        { label: 'Flip vertical', cmd: 'flip-v', need: 'outline', hint: 'Mirror the glyph up and down' },
        { label: 'Rotate 90° clockwise', cmd: 'rotate-cw', need: 'outline', hint: 'Turn the glyph a quarter turn clockwise' },
        { sep: true },
        { label: 'Spacing and kerning…', cmd: 'spacing', hint: 'Set advance widths and kerning pairs by eye' }
      ]
    },
    {
      label: 'Element',
      items: [
        { label: 'Transform…', cmd: 'transform', hint: 'Scale, turn, slant or move outlines (FontForge Element › Transform)' },
        { sep: true },
        { label: 'Add extrema', cmd: 'add-extrema', need: 'outline', hint: 'Add a point where a curve reaches its top, bottom, left or right' },
        { label: 'Cleanup glyph', cmd: 'cleanup-glyph', need: 'outline', hint: 'Remove zero-length pieces and straight curves with control points' },
        { label: 'Correct direction', cmd: 'correct-direction', need: 'outline', hint: 'Make outer outlines clockwise and holes counter-clockwise' },
        { sep: true },
        { label: 'Validate font…', cmd: 'validate', hint: 'Check every glyph for outline errors (FontForge Element › Validate)' }
      ]
    },
    {
      label: 'View',
      items: [
        { label: 'Command palette…', keys: 'Ctrl+K', cmd: 'palette', hint: 'Type to find and run any command, tool or theme (ZFontManager command palette)' },
        { label: 'Character map…', cmd: 'charmap', hint: 'Every character in this font, drawn in the font; click to copy (ZFontManager Character map)' },
        { label: 'Font properties…', cmd: 'properties', hint: 'Metadata of this font and its source font, with the automatic categories (Font Manager Properties)' },
        { label: 'Compare fonts…', cmd: 'compare', hint: 'Two to four fonts side by side with the same sample text: this project, its source font and backups (ZFontManager Compare)' },
        { label: 'Pair fonts…', cmd: 'pair', hint: 'A heading font with a body font, in the same place, with your own text: this project, its source font and backups, Suggest for contrast, and Swap roles (Typestash pairing)' },
        { label: 'App font…', cmd: 'appfont', hint: 'One font for the whole app, the nine weights mapped to fonts, a weight for each text style, and Dynamic Type content sizes (mtpFontManager AppFont and Dynamic Types)' },
        { label: 'QuickLook…', cmd: 'quicklook', hint: 'A large preview of one font at a time: sample text and presets, the weights of the family, the character set and details. Arrow up and down move through the fonts, arrow left and right through the weights (yunatype QuickLook)' },
        { label: 'Organize…', cmd: 'organize', hint: 'Tags, favorite star and notes for each font family in this browser, with Export and Import data (ZFontManager tags, favorites and notes)' },
        { sep: true },
        { label: 'Zoom in', keys: 'Ctrl++', cmd: 'zoom-in' },
        { label: 'Zoom out', keys: 'Ctrl+−', cmd: 'zoom-out' },
        { label: 'Fit glyph', keys: 'F', cmd: 'fit', hint: 'Fit the glyph box on screen (100%)' },
        { label: 'Grid reference', keys: 'G', cmd: 'grid', hint: 'Show or hide the font-unit grid behind the outlines', check: function () { return state.showGrid; } },
        { sep: true },
        { label: 'Preview…', cmd: 'preview', hint: 'Tester, Waterfall and Compare with the font from this project' },
        { label: 'Languages…', cmd: 'languages', hint: 'Language coverage: the characters each language needs, what is missing, and Generate (Shift Languages)' },
        { label: 'Appearance…', cmd: 'appearance', hint: 'Colour theme, accent colour and interface font: System, Light, Dark, Solarized Light, Dracula, Nord, Gruvbox, One Dark, GitHub Light, Tokyo Night, Catppuccin Mocha or Rosé Pine Dawn' },
        { sep: true },
        { label: 'Characters tab', cmd: 'tab-characters' },
        { label: 'Craft Fonts tab', cmd: 'tab-craft' },
        { label: 'Find a character', keys: '/', cmd: 'focus-search' }
      ]
    },
    {
      label: 'Tools',
      items: [
        { label: 'Select', keys: 'V', cmd: 'tool-select' },
        { label: 'Pen', keys: 'P', cmd: 'tool-pen' },
        { label: 'Curve', keys: 'C', cmd: 'tool-curve', hint: 'Click to place smooth curve points' },
        { label: 'Add point', keys: '+', cmd: 'tool-add', hint: 'Click an outline to add a point there' },
        { label: 'Convert point', keys: 'Shift+C', cmd: 'tool-convert', hint: 'Click a point to change it between a corner and a smooth point' },
        { label: 'Delete point', keys: '−', cmd: 'tool-delete', hint: 'Click a point to remove it' },
        { sep: true },
        { label: 'Rectangle', keys: 'U', cmd: 'shape-rect' },
        { label: 'Ellipse', cmd: 'shape-ellipse' },
        { label: 'Erase', keys: 'E', cmd: 'tool-erase' }
      ]
    },
    {
      label: 'Help',
      right: true,
      items: [
        { label: 'Keyboard shortcuts', keys: '?', cmd: 'shortcuts' },
        { label: 'About FontCraft', cmd: 'about' }
      ]
    }
  ];

  function closeMenus(except) {
    document.querySelectorAll('#menubar details.mb-menu[open]').forEach(function (details) {
      if (details !== except) details.open = false;
    });
  }

  const menuChecks = {};

  function buildMenubar() {
    const host = $('menubar');
    if (!host) return;
    host.textContent = '';
    MENUS.forEach(function (menu) {
      const details = document.createElement('details');
      details.className = 'mb-menu';
      if (menu.right) details.classList.add('mb-right');
      const trigger = document.createElement('summary');
      trigger.className = 'mb-trigger';
      trigger.textContent = menu.label;
      details.appendChild(trigger);
      const drop = document.createElement('div');
      drop.className = 'mb-dropdown';
      drop.setAttribute('role', 'menu');
      drop.setAttribute('aria-label', menu.label);
      menu.items.forEach(function (item) {
        if (item.sep) {
          const sep = document.createElement('div');
          sep.className = 'mb-sep';
          sep.setAttribute('role', 'separator');
          drop.appendChild(sep);
          return;
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mb-item';
        btn.setAttribute('role', 'menuitem');
        btn.dataset.cmd = item.cmd;
        if (item.need) btn.dataset.need = item.need;
        if (item.disabled) btn.disabled = true;
        if (item.hint) btn.title = item.hint;
        if (item.check) {
          menuChecks[item.cmd] = item.check;
          btn.dataset.check = '1';
          btn.classList.toggle('on', !!item.check());
        }
        const lbl = document.createElement('span');
        lbl.className = 'mb-item-lbl';
        lbl.textContent = item.label;
        btn.appendChild(lbl);
        if (item.keys) {
          const sc = document.createElement('span');
          sc.className = 'mb-item-sc';
          sc.textContent = item.keys;
          btn.appendChild(sc);
        }
        btn.addEventListener('click', function () {
          closeMenus();
          runCommand(item.cmd);
        });
        drop.appendChild(btn);
      });
      details.appendChild(drop);
      // Desktop feel: hovering another menu while one is open switches to it.
      details.addEventListener('mouseenter', function () {
        const open = host.querySelector('details.mb-menu[open]');
        if (open && open !== details) {
          open.open = false;
          details.open = true;
        }
      });
      details.addEventListener('toggle', function () {
        if (details.open) closeMenus(details);
      });
      host.appendChild(details);
    });
  }

  /* Keep the tick marks in the menus (View › Grid reference) in step. */
  function syncMenuChecks() {
    document.querySelectorAll('#menubar .mb-item[data-check]').forEach(function (btn) {
      const check = menuChecks[btn.dataset.cmd];
      if (check) btn.classList.toggle('on', !!check());
    });
  }

  function openDialog(id) {
    const dlg = $(id);
    if (dlg && typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
  }

  function runCommand(cmd) {
    switch (cmd) {
      case 'start': openStartScreen(); break;
      case 'send': openSend(); break;
      case 'new': newFont(); break;
      case 'open': $('open-file').click(); break;
      case 'save': saveFile(); break;
      case 'backups': openBackups(); break;
      case 'import-font': $('font-file').click(); break;
      case 'import-picture': $('picture-file').click(); break;
      case 'craft-fonts': setTab('craft'); break;
      case 'defaults': openDefaults(); break;
      case 'library': openLibrary(); break;
      case 'transform': openTransform(); break;
      case 'add-extrema': addExtremaGlyph(); break;
      case 'cleanup-glyph': cleanupGlyph(); break;
      case 'correct-direction': correctDirectionGlyph(); break;
      case 'validate': openValidate(); break;
      case 'export-ttf': exportFont('ttf'); break;
      case 'export-woff': exportFont('woff'); break;
      case 'export-woff2': exportFont('woff2'); break;
      case 'export-ufo': exportUFO(); break;
      case 'spacing': openSpacing(); break;
      case 'undo': undo(); break;
      case 'redo': redo(); break;
      case 'add-char': openChars(); break;
      case 'image-font': openImgFont(); break;
      case 'copy-outline': copyOutline(); break;
      case 'paste-outline': pasteOutline(); break;
      case 'delete-point': deleteSelectedNode(); break;
      case 'reverse': reverseOutline(); break;
      case 'merge': mergeOutlines(); break;
      case 'subtract': subtractShape(); break;
      case 'intersect': intersectShapes(); break;
      case 'exclude': excludeShapes(); break;
      case 'simplify': simplifyOutline(); break;
      case 'flip-h': flipGlyph('h'); break;
      case 'flip-v': flipGlyph('v'); break;
      case 'rotate-cw': rotateGlyph(); break;
      case 'preview': openPreview(); break;
      case 'palette': openPalette(); break;
      case 'specimen': openSpecimen(); break;
      case 'charmap': openCharmap(); break;
      case 'properties': openProperties(); break;
      case 'compare': openCompare(); break;
      case 'pair': openPair(); break;
      case 'appfont': openAppFont(); break;
      case 'quicklook': openQuickLook(); break;
      case 'organize': openOrganize(); break;
      case 'languages': openLanguages(); break;
      case 'appearance': openAppearance(); break;
      case 'zoom-in': zoomBy(1); break;
      case 'zoom-out': zoomBy(-1); break;
      case 'fit': fitView(); break;
      case 'grid': toggleGrid(); break;
      case 'tab-characters': setTab('characters'); break;
      case 'tab-craft': setTab('craft'); break;
      case 'focus-search':
        setTab('characters');
        $('glyph-search').focus();
        $('glyph-search').select();
        break;
      case 'tool-select': setTool('select'); break;
      case 'tool-pen': setTool('pen'); break;
      case 'tool-curve': setTool('curve'); break;
      case 'tool-add': setTool('add'); break;
      case 'tool-convert': setTool('convert'); break;
      case 'tool-delete': setTool('delete'); break;
      case 'tool-erase': setTool('erase'); break;
      case 'shape-rect': setShape('rect'); setTool('shape'); break;
      case 'shape-ellipse': setShape('ellipse'); setTool('shape'); break;
      case 'shortcuts': openDialog('shortcuts-dialog'); break;
      case 'about': openDialog('about-dialog'); break;
      default: break;
    }
  }

  // ---- history ----

  function remember(before) {
    past.push(before);
    if (past.length > MAX_HISTORY) past.shift();
    future = [];
    updateHistoryButtons();
  }

  function mutate(fn) {
    const before = Model.serializeFont(state.font);
    fn();
    if (Model.serializeFont(state.font) !== before) remember(before);
  }

  function updateHistoryButtons() {
    $('undo-btn').disabled = past.length === 0;
    $('redo-btn').disabled = future.length === 0;
  }

  function clearEditState() {
    state.selected = null;
    state.selectedShape = null;
    state.active = null;
    gesture = null;
    hover = null;
    snapGuides = null;
    state.tracePreview = null;
  }

  function ensurePicked() {
    if (glyphExists(state.picked)) return;
    for (const group of Model.CHAR_GROUPS) {
      for (const ch of group.chars) {
        const cp = ch.codePointAt(0);
        if (glyphExists(cp)) { state.picked = cp; return; }
      }
    }
    const cps = sourceCodepoints();
    if (cps.length) { state.picked = cps[0]; return; }
    const list = Model.glyphList(state.font).filter(function (g) { return g.cp !== null; });
    state.picked = list.length ? list[0].cp : 65;
  }

  function afterChange() {
    refresh();
    scheduleSave();
    updateHistoryButtons();
  }

  function undo() {
    if (!past.length) return;
    const before = Model.serializeFont(state.font);
    const font = Model.parseFont(past.pop());
    if (!font) { updateHistoryButtons(); return; }
    future.push(before);
    state.font = font;
    state.working = {};
    clearEditState();
    ensurePicked();
    afterChange();
    flash('Undone.');
  }

  function redo() {
    if (!future.length) return;
    const before = Model.serializeFont(state.font);
    const font = Model.parseFont(future.pop());
    if (!font) { updateHistoryButtons(); return; }
    past.push(before);
    state.font = font;
    state.working = {};
    clearEditState();
    ensurePicked();
    afterChange();
    flash('Redone.');
  }

  // ---- browser storage: project text and source font bytes ----

  function dbOpen() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('No browser database')); return; }
      let req;
      try { req = window.indexedDB.open(DB_NAME, 1); } catch (err) { reject(err); return; }
      req.onupgradeneeded = function () {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('Browser database failed')); };
      req.onblocked = function () { reject(new Error('Browser database is blocked')); };
    });
  }

  function sourcePut(key, bytes) {
    return dbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        try {
          const tx = db.transaction(DB_STORE, 'readwrite');
          tx.objectStore(DB_STORE).put(bytes, key);
          tx.oncomplete = function () { db.close(); resolve(true); };
          tx.onerror = tx.onabort = function () { db.close(); reject(tx.error || new Error('Could not store the source font')); };
        } catch (err) { db.close(); reject(err); }
      });
    });
  }

  function sourceGet(key) {
    return dbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        try {
          const tx = db.transaction(DB_STORE, 'readonly');
          const req = tx.objectStore(DB_STORE).get(key);
          req.onsuccess = function () { db.close(); resolve(req.result || null); };
          req.onerror = function () { db.close(); reject(req.error || new Error('Could not read the source font')); };
        } catch (err) { db.close(); reject(err); }
      });
    });
  }

  async function storeSource(key, bytes) {
    try {
      await sourcePut(key, bytes);
      return true;
    } catch (err) {
      return false;
    }
  }

  async function restoreSource(silent) {
    const link = state.font.source;
    if (!link || state.source) return false;
    try {
      const data = await sourceGet(link.key);
      if (data) {
        const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
        const sfnt = Sfnt.parse(bytes);
        if (sfnt.key !== link.key) throw new Error('The stored font does not match this project.');
        state.source = sfnt;
        state.srcCps = null;
        state.working = {};
        ensurePicked();
        afterChange();
        if (!silent) flash('Source font loaded: ' + (link.file || 'imported font') + ' · ' + sfnt.glyphCount.toLocaleString('en-US') + ' glyphs.');
        return true;
      }
    } catch (err) {
      /* fall through to the note below */
    }
    if (!silent) {
      flash('The bytes of ' + (link.file || 'the source font') + ' are not in this browser. Use Import font… and pick the file again to edit its other glyphs.', 9000);
    }
    return false;
  }

  function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    try {
      localStorage.setItem(PROJECT_KEY, Model.serializeFont(state.font));
      const t = state.trace;
      localStorage.setItem(UI_KEY, JSON.stringify({
        picked: state.picked, tool: state.tool, shape: state.shape, tab: state.tab, zoom: state.zoom,
        gridCols: state.gridCols,
        grid: state.showGrid, ref: state.refFont,
        trace: { preset: t.preset, threshold: t.threshold, paths: t.paths, corners: t.corners, noise: t.noise, snap: t.snap, preview: t.preview }
      }));
    } catch (err) {
      /* storage is off: the app still works in memory */
    }
  }

  function scheduleSave() {
    if (saveTimer) return;
    saveTimer = setTimeout(saveNow, 250);
  }

  function loadSaved() {
    let saved = false;
    try {
      const ui = JSON.parse(localStorage.getItem(UI_KEY) || 'null');
      if (ui && typeof ui === 'object') {
        if (Number.isInteger(ui.picked) && ui.picked >= 0) state.picked = ui.picked;
        if (TOOLS.indexOf(ui.tool) >= 0) state.tool = ui.tool;
        if (SHAPES.indexOf(ui.shape) >= 0) state.shape = ui.shape;
        if (TABS.indexOf(ui.tab) >= 0) state.tab = ui.tab;
        if (Number.isFinite(ui.zoom)) state.zoom = View.clampZoom(ui.zoom);
        if (Number.isFinite(ui.gridCols)) state.gridCols = clamp(Math.round(ui.gridCols), GRID_COLS.min, GRID_COLS.max);
        if (typeof ui.grid === 'boolean') state.showGrid = ui.grid;
        if (typeof ui.ref === 'string' && typeof Builtin !== 'undefined' && Builtin.find(ui.ref)) state.refFont = ui.ref;
        if (ui.trace && typeof ui.trace === 'object') {
          const s = Trace.settings(ui.trace);
          const ids = Trace.PRESETS.map(function (p) { return p.id; }).concat(['custom']);
          state.trace = {
            preset: ids.indexOf(ui.trace.preset) >= 0 ? ui.trace.preset : 'default',
            threshold: s.threshold, paths: s.paths, corners: s.corners, noise: Math.max(1, s.noise), snap: s.snap,
            preview: ui.trace.preview !== false
          };
        }
      }
      const text = localStorage.getItem(PROJECT_KEY);
      if (text) {
        const font = Model.parseFont(text);
        if (font) { state.font = font; saved = true; }
      }
    } catch (err) {
      /* keep the fresh font */
    }
    ensurePicked();
    return saved;
  }

  function fileNameFor(font, ext) {
    const base = cleanName(font.family) || 'font';
    const style = cleanName(font.style);
    return base + (style && style !== 'regular' ? '-' + style : '') + ext;
  }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function saveFile() {
    saveNow();
    const name = fileNameFor(state.font, '.fontcraft.json');
    downloadBlob(new Blob([Model.serializeFont(state.font)], { type: 'application/json' }), name);
    flash('Saved ' + name + '.');
  }

  function newFont() {
    if (!window.confirm('Start a new blank font? This replaces the project kept in this browser. Imported source fonts stay in this browser.')) return;
    resetProject(Model.createFont({ family: 'Untitled font' }));
    flash('Started a new blank font.');
  }

  // ---- import: FontCraft projects, TTF and OTF fonts, Craft Fonts catalog ----

  function tag4(bytes) {
    return String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  }

  // ---- Build 18: font collections (.ttc / .otc), from tuna-fonts ----

  let collection = { bytes: null, fileName: '', faces: [], pick: -1 };

  function closeCollection() {
    if ($('ttc-dialog').open) $('ttc-dialog').close();
    collection = { bytes: null, fileName: '', faces: [], pick: -1 };
  }

  function renderCollection() {
    const host = $('ttc-list');
    host.textContent = '';
    const total = collection.faces.length;
    collection.faces.forEach(function (face, i) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'ttc-row';
      row.dataset.index = String(i);
      row.setAttribute('aria-pressed', String(collection.pick === i));
      row.disabled = !!face.error;
      const name = document.createElement('span');
      name.className = 'ttc-row-name';
      name.textContent = face.error ? 'Face ' + (i + 1) + ' · cannot be read' : face.family + ' · ' + face.style;
      const meta = document.createElement('span');
      meta.className = 'ttc-row-meta';
      meta.textContent = face.error ? face.error
        : face.glyphCount.toLocaleString('en-US') + ' glyphs · ' + (face.outline === 'cff' ? 'OpenType CFF' : 'TrueType') + ' · face ' + (i + 1) + ' of ' + total;
      row.appendChild(name);
      row.appendChild(meta);
      row.addEventListener('click', function () {
        if (face.error) return;
        collection.pick = i;
        renderCollection();
      });
      row.addEventListener('dblclick', function () {
        if (face.error) return;
        collection.pick = i;
        importCollectionFace();
      });
      host.appendChild(row);
    });
    const pick = collection.faces[collection.pick];
    $('ttc-import').disabled = !pick || !!pick.error;
  }

  function openCollection(bytes, fileName) {
    let doc;
    try {
      doc = Collection.read(bytes);
    } catch (err) {
      flash('Cannot open ' + fileName + ': ' + (err && err.message ? err.message : 'not a font collection') + '.', 8000);
      return;
    }
    let pick = -1;
    for (let i = 0; i < doc.faces.length; i++) { if (!doc.faces[i].error) { pick = i; break; } }
    collection = { bytes: bytes, fileName: fileName, faces: doc.faces, pick: pick };
    $('ttc-file').textContent = fileName;
    $('ttc-status').textContent = 'This collection holds ' + countWords(doc.faces.length, 'face', 'faces') + '.' + (pick < 0 ? ' None of them can be read.' : ' Pick one to import.');
    renderCollection();
    $('ttc-dialog').showModal();
  }

  async function importCollectionFace() {
    const face = collection.faces[collection.pick];
    if (!face || face.error || !collection.bytes) return;
    const bytes = collection.bytes, fileName = collection.fileName, index = collection.pick;
    closeCollection();
    let cut;
    try {
      cut = Collection.extract(bytes, index);
    } catch (err) {
      flash('Cannot import face ' + (index + 1) + ' of ' + fileName + ': ' + (err && err.message ? err.message : 'not a readable font') + '.', 8000);
      return;
    }
    setStatus('Importing face ' + (index + 1) + ' of ' + fileName + '…');
    await importFontBytes(cut, fileName + ' · face ' + (index + 1));
  }

  async function openAnyFile(file) {
    try {
      const buf = await file.arrayBuffer();
      const len = buf.byteLength;
      const head = new Uint8Array(buf, 0, Math.min(4, len));
      const isFont = len >= 12 && (
        (head[0] === 0 && head[1] === 1 && head[2] === 0 && head[3] === 0) ||
        tag4(head) === 'OTTO' || tag4(head) === 'true' || tag4(head) === 'ttcf' || tag4(head) === 'wOFF' || tag4(head) === 'wOF2'
      );
      if (isFont) {
        await importFontBytes(new Uint8Array(buf), file.name);
        return;
      }
      // Build 22: a zip file: a UFO (Unified Font Object) package (FontForge Edit Many Formats: UFO).
      const isZip = len >= 4 && head[0] === 0x50 && head[1] === 0x4b &&
        (head[2] === 3 || head[2] === 5 || head[2] === 7) && (head[3] === 4 || head[3] === 6 || head[3] === 8);
      if (isZip) {
        let got = null;
        try {
          const zip = Zip.readZip(new Uint8Array(buf));
          if (!UFO.looksLikeUFO(zip.names)) {
            flash('Cannot open ' + file.name + ': that zip file is not a UFO package (it has no metainfo.plist).', 10000);
            return;
          }
          got = UFO.fromFiles(zip.files);
        } catch (err) {
          flash('Cannot open ' + file.name + ': ' + (err && err.message ? err.message : 'not a UFO package') + '.', 10000);
          return;
        }
        state.source = null;
        state.srcCps = null;
        state.working = {};
        state.guides = {};
        state.tracePreview = null;
        state.font = got.font;
        state.zoom = 1;
        pan = { x: 0, y: 0 };
        past = [];
        future = [];
        clearEditState();
        ensurePicked();
        afterChange();
        saveNow();
        const st = got.stats || {};
        const g = st.glyphs || 0;
        const parts = [g.toLocaleString('en-US') + (g === 1 ? ' glyph' : ' glyphs')];
        if (st.noUnicode) parts.push(st.noUnicode + (st.noUnicode === 1 ? ' glyph without a Unicode value skipped' : ' glyphs without a Unicode value skipped'));
        if (st.components) parts.push(st.components + (st.components === 1 ? ' component not brought in' : ' components not brought in'));
        if (st.unreadable) parts.push(st.unreadable + (st.unreadable === 1 ? ' unreadable .glif file skipped' : ' unreadable .glif files skipped'));
        if (st.skipped) parts.push(st.skipped + (st.skipped === 1 ? ' glyph with a duplicate code point skipped' : ' glyphs with a duplicate code point skipped'));
        flash('Opened UFO ' + file.name + ' · ' + parts.join(' · ') + '.', 10000);
        return;
      }
      const font = Model.parseFont(new TextDecoder().decode(buf));
      if (!font) { flash('That file is not a FontCraft project or a font.'); return; }
      state.source = null;
      state.srcCps = null;
      state.working = {};
      state.guides = {};
      state.tracePreview = null;
      state.font = font;
      state.zoom = 1;
      pan = { x: 0, y: 0 };
      past = [];
      future = [];
      clearEditState();
      ensurePicked();
      afterChange();
      saveNow();
      if (font.source) {
        flash('Opened ' + file.name + '. Looking for its source font…', 6000);
        await restoreSource(false);
      } else {
        flash('Opened ' + file.name + '.');
      }
    } catch (err) {
      flash('Could not read that file.');
    }
  }

  async function importFontBytes(bytes, fileName) {
    // .woff and .woff2 files are unpacked to plain sfnt first (Build 8).
    let sfntBytes = bytes;
    let unpacked = '';
    const sig = bytes.length >= 4 ? tag4(bytes) : '';
    if (sig === 'wOFF' || sig === 'wOF2') {
      setStatus('Unpacking ' + fileName + '…');
      try {
        const web = await WOFF.toSfnt(bytes);
        sfntBytes = web.sfnt;
        unpacked = web.format === 'woff' ? ' Unpacked from WOFF.' : ' Unpacked from WOFF2.';
      } catch (err) {
        clearTimeout(statusTimer);
        statusTimer = 0;
        flash('Cannot import ' + fileName + ': ' + (err && err.message ? err.message : 'not a font') + '.', 10000);
        return;
      }
      clearTimeout(statusTimer);
      statusTimer = 0;
    }
    // Build 18: a font collection (.ttc / .otc) lists its faces first.
    if (tag4(sfntBytes) === 'ttcf') {
      openCollection(sfntBytes, fileName);
      return;
    }
    let sfnt;
    try {
      sfnt = Sfnt.parse(sfntBytes);
    } catch (err) {
      flash('Cannot import ' + fileName + ': ' + (err && err.message ? err.message : 'not a font') + '.', 8000);
      return;
    }
    // Same source font as the open project: connect it and keep the edits.
    if (state.font && state.font.source && !state.source && state.font.source.key === sfnt.key) {
      state.source = sfnt;
      state.srcCps = null;
      state.working = {};
      ensurePicked();
      await storeSource(sfnt.key, sfntBytes);
      afterChange();
      flash('Source font connected: ' + fileName + '. Your edits are kept.' + unpacked);
      return;
    }
    state.source = sfnt;
    state.srcCps = null;
    state.working = {};
    state.font = Model.cleanFont({
      format: 'fontcraft.font',
      family: sfnt.family || 'Untitled font',
      style: sfnt.style || 'Regular',
      designer: sfnt.designer || '',
      licence: sfnt.licence || '',
      unitsPerEm: sfnt.unitsPerEm,
      ascender: sfnt.ascender,
      descender: sfnt.descender,
      capHeight: sfnt.capHeight,
      xHeight: sfnt.xHeight,
      glyphs: {},
      kerning: [],
      source: { key: sfnt.key, file: fileName, format: sfnt.outline, glyphs: sfnt.glyphCount }
    });
    state.zoom = 1;
    pan = { x: 0, y: 0 };
    past = [];
    future = [];
    state.filter = '';
    state.moreShown = MORE_STEP;
    $('glyph-search').value = '';
    clearEditState();
    state.picked = 65;
    ensurePicked();
    setTab('characters');
    const stored = await storeSource(sfnt.key, sfntBytes);
    afterChange();
    saveNow();
    const how = sfnt.outline === 'cff'
      ? 'CFF curves become quadratic vector nodes (within 0.25 unit).'
      : 'TrueType vector nodes stay exact.';
    const keep = stored ? '' : ' Browser storage is off: the font stays in memory for this tab only.';
    flash('Imported ' + sfnt.family + ' ' + sfnt.style + ' · ' + sfnt.glyphCount.toLocaleString('en-US') + ' glyphs · ' + sfnt.unitsPerEm + ' units per em. ' + how + unpacked + keep, 9000);
  }

  async function importFontFile(input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      await importFontBytes(new Uint8Array(buf), file.name);
    } catch (err) {
      flash('Could not read ' + file.name + '.');
    }
  }

  async function importCatalog(index) {
    const entry = Catalog.fonts[index];
    if (!entry || state.busy) return;
    state.busy = true;
    clearTimeout(statusTimer);
    statusTimer = 0;
    setStatus('Downloading ' + Catalog.labelFor(entry) + ' (' + (entry.bytes / 1048576).toFixed(1) + ' MB)…');
    try {
      const res = await fetch(Catalog.urlFor(entry), { cache: 'force-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const buf = await res.arrayBuffer();
      setStatus('Importing ' + Catalog.labelFor(entry) + ' (' + (buf.byteLength / 1048576).toFixed(1) + ' MB)…');
      await new Promise(function (r) { setTimeout(r, 30); });
      state.busy = false;
      await importFontBytes(new Uint8Array(buf), entry.file.split('/').pop());
    } catch (err) {
      state.busy = false;
      clearTimeout(statusTimer);
      statusTimer = 0;
      flash('Cannot download ' + Catalog.labelFor(entry) + ' (' + (err && err.message ? err.message : 'network error') + '). Use "Pick a font file…" and choose ' + entry.file.split('/').pop() + ' from your craft-fonts folder.', 10000);
    }
  }

  // ---- start screen and starter sets (Build 7) ----

  function projectPristine() {
    if (state.source) return false;
    const fresh = Model.createFont({ family: state.font.family || 'Untitled font' });
    return Model.serializeFont(state.font) === Model.serializeFont(fresh);
  }

  /* Replace the whole project with `font` (new blank, starter set, start
   * screen). Source fonts in IndexedDB stay where they are. */
  function resetProject(font) {
    state.font = font;
    state.source = null;
    state.srcCps = null;
    state.working = {};
    state.guides = {};
    state.tracePreview = null;
    state.picked = 65;
    state.zoom = 1;
    pan = { x: 0, y: 0 };
    state.filter = '';
    state.moreShown = MORE_STEP;
    $('glyph-search').value = '';
    past = [];
    future = [];
    clearEditState();
    ensurePicked();
    setTab('characters');
    afterChange();
    saveNow();
  }

  function buildStartCards() {
    const host = $('start-cards');
    if (!host) return;
    host.textContent = '';
    const cards = [{
      id: 'blank',
      name: 'Blank font',
      meta: 'A–Z, a–z, 0–9 and punctuation',
      note: 'All basic characters, empty and ready to draw. Advance width 600.'
    }];
    Starter.SETS.forEach(function (set) {
      cards.push({ id: set.id, name: set.name, meta: Starter.glyphCount(set) + ' characters', note: set.note });
    });
    cards.forEach(function (c) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'start-card';
      btn.dataset.start = c.id;
      const name = document.createElement('span');
      name.className = 'start-card-name';
      name.textContent = c.name;
      const meta = document.createElement('span');
      meta.className = 'start-card-meta';
      meta.textContent = c.meta;
      const note = document.createElement('span');
      note.className = 'start-card-note';
      note.textContent = c.note;
      btn.appendChild(name);
      btn.appendChild(meta);
      btn.appendChild(note);
      btn.addEventListener('click', function () { startFrom(c.id); });
      host.appendChild(btn);
    });
  }

  function closeStartScreen() {
    const dlg = $('start-dialog');
    if (dlg && dlg.open) dlg.close();
  }

  function openStartScreen() {
    buildStartCards();
    openDialog('start-dialog');
  }

  function startFrom(kind) {
    if (kind === 'open') { closeStartScreen(); $('open-file').click(); return; }
    if (kind === 'library') {
      closeStartScreen();
      openLibrary();
      return;
    }
    if (kind === 'craft') {
      closeStartScreen();
      setTab('craft');
      flash('Pick a font in the Craft Fonts tab and choose Import.');
      return;
    }
    let font = null;
    let what = '';
    if (kind === 'blank') {
      font = Model.createFont({ family: 'Untitled font' });
      what = 'a new blank font';
    } else {
      const set = Starter.find(kind);
      if (!set) return;
      font = Starter.fontFor(kind, { family: 'Untitled font' });
      what = 'the starter set ' + set.name;
    }
    if (!projectPristine()) {
      const ok = window.confirm('Start ' + what + '? This replaces the project kept in this browser. Imported source fonts stay in this browser.');
      if (!ok) return;
    }
    closeStartScreen();
    resetProject(font);
    flash(kind === 'blank' ? 'Started a new blank font.' : 'Started ' + what + ' (' + Starter.glyphCount(Starter.find(kind)) + ' characters). Use + Character to add more.');
  }

  // ---- Build 23: built-in default fonts, reference font and the grid ----

  const ref = { id: '', entry: null, sfnt: null, token: 0 };
  const builtinCache = {}; // parsed SfntFont by built-in id
  const defaultFaces = {}; // FontFace family names for the dialog samples

  function builtinParsed(id, bytes) {
    if (!builtinCache[id]) builtinCache[id] = Sfnt.parse(bytes || Builtin.loadSync(id));
    return builtinCache[id];
  }

  /* Show or hide the font-unit grid reference on the canvas. */
  function toggleGrid() {
    state.showGrid = !state.showGrid;
    syncMenuChecks();
    drawGlyphCanvas();
    scheduleSave();
    const g = View.gridStep(state.font.unitsPerEm || 1000);
    flash(state.showGrid
      ? 'Grid reference on: a line every ' + g.step + ' units, a strong line every ' + g.major + '.'
      : 'Grid reference off.');
  }

  /* Use a built-in font as the drawing reference: a faint ghost of the
   * picked character behind the outlines. '' turns the reference off. */
  async function setReference(id) {
    const entry = id ? Builtin.find(id) : null;
    const token = ++ref.token;
    ref.id = entry ? entry.id : '';
    ref.entry = entry;
    ref.sfnt = null;
    state.refFont = ref.id;
    if (entry) {
      try {
        const bytes = await Builtin.load(entry.id);
        if (token !== ref.token) return;
        ref.sfnt = builtinParsed(entry.id, bytes);
      } catch (err) {
        if (token !== ref.token) return;
        ref.id = '';
        ref.entry = null;
        state.refFont = '';
        flash('Cannot load the reference font ' + Builtin.label(entry) + '.');
      }
    }
    updateDefaultsUI();
    drawGlyphCanvas();
    scheduleSave();
  }

  /* Load a built-in font as an editable project: the same path as Import
   * font, so its glyphs stay in this browser and merge on export. */
  async function loadBuiltin(id) {
    const entry = Builtin.find(id);
    if (!entry || state.busy) return;
    if (!projectPristine()) {
      const ok = window.confirm('Load ' + Builtin.label(entry) + '? This replaces the project kept in this browser. Imported source fonts stay in this browser.');
      if (!ok) return;
    }
    state.busy = true;
    setStatus('Loading ' + Builtin.label(entry) + '…');
    try {
      const bytes = await Builtin.load(id);
      state.busy = false;
      const dlg = $('defaults-dialog');
      if (dlg && dlg.open) dlg.close();
      await importFontBytes(bytes, entry.fileBase);
    } catch (err) {
      state.busy = false;
      clearTimeout(statusTimer);
      statusTimer = 0;
      flash('Cannot load ' + Builtin.label(entry) + ': ' + (err && err.message ? err.message : 'unknown error') + '.');
    }
  }

  function openDefaults() {
    renderDefaults();
    openDialog('defaults-dialog');
  }

  /* One row per built-in font: a live sample (the real font), the facts and
   * the three actions: Load, Reference, Try (QuickLook). */
  function renderDefaults() {
    const host = $('defaults-list');
    if (!host) return;
    host.textContent = '';
    const src = $('defaults-source');
    if (src) {
      src.textContent = 'Source: github.com/' + Builtin.SOURCE.repo + ' at commit ' + Builtin.SOURCE.commit.slice(0, 7) +
        ' · ' + Builtin.SOURCE.licence + ' licence (' + Builtin.SOURCE.copyright + '). The bytes are inside this app (js/builtin/); nothing is downloaded.';
    }
    Builtin.FONTS.forEach(function (entry) {
      const row = document.createElement('div');
      row.className = 'default-row';
      row.dataset.id = entry.id;
      const head = document.createElement('div');
      head.className = 'default-head';
      const name = document.createElement('b');
      name.className = 'default-name';
      name.textContent = Builtin.label(entry);
      const meta = document.createElement('span');
      meta.className = 'default-meta';
      meta.textContent = Math.round(entry.bytes / 1024) + ' KB · ' + Builtin.SOURCE.licence + ' · TrueType';
      head.appendChild(name);
      head.appendChild(meta);
      const sample = document.createElement('div');
      sample.className = 'default-sample';
      sample.textContent = 'Handgloves 0123 {} <> //';
      const btns = document.createElement('div');
      btns.className = 'default-btns';
      const load = document.createElement('button');
      load.type = 'button';
      load.className = 'btn primary';
      load.dataset.act = 'load';
      load.textContent = 'Load';
      load.title = 'Load ' + Builtin.label(entry) + ' as an editable project';
      load.addEventListener('click', function () { loadBuiltin(entry.id); });
      const refBtn = document.createElement('button');
      refBtn.type = 'button';
      refBtn.className = 'btn';
      refBtn.dataset.act = 'ref';
      refBtn.textContent = 'Reference';
      refBtn.title = 'Use ' + Builtin.label(entry) + ' as a ghost outline behind the canvas glyph';
      refBtn.setAttribute('aria-pressed', state.refFont === entry.id ? 'true' : 'false');
      refBtn.addEventListener('click', function () {
        setReference(state.refFont === entry.id ? '' : entry.id);
      });
      const tryBtn = document.createElement('button');
      tryBtn.type = 'button';
      tryBtn.className = 'btn';
      tryBtn.dataset.act = 'try';
      tryBtn.textContent = 'Try';
      tryBtn.title = 'Open QuickLook with ' + Builtin.label(entry) + ' and your sample text';
      tryBtn.addEventListener('click', function () {
        const dlg = $('defaults-dialog');
        if (dlg && dlg.open) dlg.close();
        openQuickLook();
        ql.cur = 'builtin:' + entry.id;
        renderQuickLook();
      });
      btns.appendChild(load);
      btns.appendChild(refBtn);
      btns.appendChild(tryBtn);
      row.appendChild(head);
      row.appendChild(sample);
      row.appendChild(btns);
      host.appendChild(row);
      // The sample in the real font: loaded from the app, no network link.
      if (typeof FontFace !== 'undefined' && document.fonts) {
        Builtin.load(entry.id).then(function (bytes) {
          if (defaultFaces[entry.id]) { sample.style.fontFamily = defaultFaces[entry.id]; return; }
          const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
          const face = new FontFace('FontCraftBuiltin_' + entry.id.replace(/-/g, '_'), copy);
          return face.load().then(function () {
            document.fonts.add(face);
            defaultFaces[entry.id] = '"' + face.family + '", monospace';
            sample.style.fontFamily = defaultFaces[entry.id];
          });
        }).catch(function () { /* the sample stays in the interface font */ });
      }
    });
  }

  function updateDefaultsUI() {
    document.querySelectorAll('#defaults-list .default-row').forEach(function (row) {
      const btn = row.querySelector('[data-act="ref"]');
      if (btn) btn.setAttribute('aria-pressed', state.refFont === row.dataset.id ? 'true' : 'false');
    });
  }

  // ---- Send to Craft Fonts dialog (Build 7) ----

  function platformName() {
    const nav = window.navigator || {};
    const data = nav.userAgentData && nav.userAgentData.platform ? nav.userAgentData.platform : '';
    return Send.platformFrom(data || nav.platform || nav.userAgent || '');
  }

  function sendInfo(ttfBytes, check) {
    const build = state.build || {};
    const edited = Object.keys(state.font.glyphs).filter(function (k) { return k !== 'notdef'; }).length;
    const pairs = Array.isArray(state.font.kerning) ? state.font.kerning.length : 0;
    const d = new Date();
    const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return {
      version: build.version || 1,
      build: build.build || 7,
      date: date,
      ttf: ttfBytes ? ttfBytes.length : undefined,
      glyphs: edited,
      pairs: pairs,
      check: check
    };
  }

  async function openSend() {
    const platform = platformName();
    $('send-store-path').textContent = Send.storePath(platform);
    $('send-store-note').textContent = Send.storeNote(platform);
    $('send-status').textContent = 'Building the font package…';
    ['send-ttf', 'send-woff2', 'send-zip'].forEach(function (id) { $(id).disabled = true; });
    sendBuild = null;
    openDialog('send-dialog');
    await new Promise(function (r) { setTimeout(r, 30); });
    try {
      const base = Send.packageBase(state.font);
      const ttf = TTF.buildTTF(state.font, { source: state.source || undefined });
      let woff2 = null;
      try { woff2 = await WOFF.buildWOFF2(state.font, { sfnt: ttf }); } catch (err) { woff2 = null; }
      let check = 'not checked';
      if (typeof FontFace !== 'undefined' && document.fonts) {
        try {
          const copy = ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength);
          const face = new FontFace('FontCraftSendCheck', copy);
          await face.load();
          check = 'pass';
        } catch (err) {
          check = 'FAILED';
        }
      }
      const info = sendInfo(ttf, check);
      const files = Send.filesFor(state.font, { ttf: ttf, woff2: woff2 }, info);
      const zip = Zip.buildZip(files, { now: Date.now() });
      sendBuild = { base: base, ttf: ttf, woff2: woff2, zip: zip };
      $('send-ttf').disabled = false;
      $('send-woff2').disabled = !woff2;
      $('send-zip').disabled = false;
      $('send-status').textContent = 'Package ready: ' + zip.length.toLocaleString('en-US') + ' bytes · TTF ' + ttf.length.toLocaleString('en-US') +
        (woff2 ? ' bytes · WOFF2 ' + woff2.length.toLocaleString('en-US') + ' bytes' : ' bytes · no WOFF2 (no Brotli encoder in this browser)') +
        ' · fonts.css · README.txt · Font check: ' + check + '.';
    } catch (err) {
      $('send-status').textContent = 'The package could not be made: ' + (err && err.message ? err.message : 'unknown error') + '.';
    }
  }

  function closeSend() {
    const dlg = $('send-dialog');
    if (dlg && dlg.open) dlg.close();
  }

  function sendFile(kind) {
    if (!sendBuild) return;
    if (kind === 'ttf' && sendBuild.ttf) {
      downloadBlob(new Blob([sendBuild.ttf], { type: 'font/ttf' }), sendBuild.base + '.ttf');
      flash('Downloaded ' + sendBuild.base + '.ttf. Put it in the Craft Fonts store.');
    } else if (kind === 'woff2' && sendBuild.woff2) {
      downloadBlob(new Blob([sendBuild.woff2], { type: 'font/woff2' }), sendBuild.base + '.woff2');
      flash('Downloaded ' + sendBuild.base + '.woff2. Put it in the Craft Fonts store.');
    } else if (kind === 'zip' && sendBuild.zip) {
      downloadBlob(new Blob([sendBuild.zip], { type: 'application/zip' }), sendBuild.base + '.zip');
      flash('Downloaded ' + sendBuild.base + '.zip. Upload it to xoxide101/craft-fonts.');
    }
  }

  // ---- font library dialog (Build 9) ----
  // The FontLib library of the FontCraft app for Android (RipperHybrid/FontCraft):
  // font and emoji packs in one JSON file, with previews, mirror fallback and
  // a custom source. Fonts import into the studio; emoji packs can only be
  // saved. One download runs at a time, with progress on the card, Cancel, a
  // stall timer, a time limit and a size and SHA-256 check.

  function saveLibraryPrefs() {
    try { localStorage.setItem(LIBRARY_KEY, Library.prefsTo(library.prefs)); } catch (err) { /* storage is off */ }
  }

  function loadLibraryPrefs() {
    try {
      library.prefs = Library.prefsFrom(localStorage.getItem(LIBRARY_KEY));
    } catch (err) {
      library.prefs = { source: 'auto', url: '' };
    }
  }

  function syncLibrarySource() {
    const custom = library.prefs.source === 'custom';
    $('lib-source').value = custom ? 'custom' : 'auto';
    const input = $('lib-source-url');
    input.hidden = !custom;
    input.value = custom ? library.prefs.url : '';
  }

  function closeLibrary() {
    const dlg = $('library-dialog');
    if (dlg && dlg.open) dlg.close();
  }

  function openLibrary() {
    syncLibrarySource();
    if (!library.data && !library.loading) loadLibraryData();
    renderLibrary();
    openDialog('library-dialog');
  }

  async function loadLibraryData() {
    if (library.active) return;
    const token = ++library.token;
    const custom = library.prefs.source === 'custom';
    library.loading = true;
    library.error = '';
    library.data = null;
    library.repo = '';
    library.status = custom ? 'Loading the library from ' + Library.hostOf(library.prefs.url) + '…' : 'Loading the font library…';
    renderLibrary();
    try {
      const res = await Library.loadLibrary(library.prefs);
      if (token !== library.token) return;
      library.data = res.data;
      library.repo = res.repo;
      library.loading = false;
      library.status = 'Library loaded from ' + res.repo + ': ' + res.data.Fonts.length + ' fonts and ' + res.data.Emoji.length + ' emoji packs.';
    } catch (err) {
      if (token !== library.token) return;
      library.loading = false;
      library.error = err && err.code === 'library' ? err.message : Library.errorText(err);
      library.status = /[.!?]$/.test(library.error) ? library.error : library.error + '.';
    }
    renderLibrary();
  }

  function applyLibrarySource() {
    if (library.loading || library.active) return;
    if ($('lib-source').value === 'custom') {
      const url = Library.customUrl($('lib-source-url').value);
      if (!url) {
        library.status = 'Enter a full library URL that starts with http:// or https://.';
        renderLibrary();
        return;
      }
      library.prefs = { source: 'custom', url: url };
    } else {
      library.prefs = { source: 'auto', url: '' };
    }
    saveLibraryPrefs();
    syncLibrarySource();
    loadLibraryData();
  }

  function libraryPaintProgress(active) {
    const pct = active.pct;
    if (active.bar) active.bar.style.width = (pct === null ? 0 : pct) + '%';
    if (active.prog && pct !== null) active.prog.setAttribute('aria-valuenow', String(pct));
    if (active.pctEl) active.pctEl.textContent = pct === null ? Library.sizeText(active.got) : pct + '%';
    if (library.active !== active) return;
    $('lib-status').textContent = 'Downloading ' + active.item.name + (pct === null
      ? ' (' + Library.sizeText(active.got) + ')'
      : ': ' + pct + '% (' + Library.sizeText(active.got) + (active.total ? ' of ' + Library.sizeText(active.total) : '') + ')') + '…';
  }

  function libraryProgress(active, got, total, pct) {
    if (library.active !== active) return;
    active.got = got;
    if (total) active.total = total;
    active.pct = pct;
    libraryPaintProgress(active);
  }

  function libraryStart(item, file, kind, key) {
    if (library.active || library.loading) return;
    const active = {
      key: key, item: item, file: file, kind: kind, controller: new AbortController(),
      got: 0, total: file.bytes || 0, pct: 0, bar: null, prog: null, pctEl: null
    };
    library.active = active;
    library.status = 'Downloading ' + item.name + '…';
    renderLibrary();
    Library.download(file.url, {
      expectedBytes: file.bytes || 0,
      sha256: file.sha256 || '',
      signal: active.controller.signal,
      onProgress: function (got, total, pct) { libraryProgress(active, got, total, pct); }
    }).then(function (bytes) {
      if (library.active === active) library.active = null;
      if (kind === 'import') {
        library.status = 'Downloaded ' + file.filename + ' (' + Library.sizeText(bytes.length) + ').';
        renderLibrary();
        closeLibrary();
        return importFontBytes(bytes, file.filename);
      }
      downloadBlob(new Blob([bytes], { type: 'font/ttf' }), file.filename);
      library.status = 'Downloaded ' + item.name + ' · ' + file.filename + ' (' + Library.sizeText(bytes.length) + '). An emoji pack is a colour font for Android: FontCraft can save it but cannot edit it.';
      renderLibrary();
      flash('Downloaded ' + file.filename + ' (' + Library.sizeText(bytes.length) + '). Emoji packs are colour fonts: save them for Android; they do not open for editing here.', 7000);
    }, function (err) {
      if (library.active === active) library.active = null;
      if (err && err.code === 'cancelled') {
        library.status = 'Download cancelled: ' + item.name + '.';
        flash('Download cancelled.');
      } else {
        library.status = 'Cannot download ' + item.name + ': ' + Library.errorText(err) + '. Check the network link and try again.';
      }
      renderLibrary();
    });
  }

  function libraryCard(item) {
    const card = document.createElement('article');
    card.className = 'lib-card';
    const prev = document.createElement('div');
    prev.className = 'lib-preview';
    if (item.preview) {
      const img = document.createElement('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.alt = 'Preview of ' + item.name;
      img.src = item.preview;
      img.addEventListener('error', function () {
        prev.textContent = 'Aa';
        prev.classList.add('lib-ph');
      });
      prev.appendChild(img);
    } else {
      prev.textContent = 'Aa';
      prev.classList.add('lib-ph');
    }
    card.appendChild(prev);
    const body = document.createElement('div');
    body.className = 'lib-body';
    const heading = document.createElement('h3');
    heading.textContent = item.name;
    heading.title = item.name;
    body.appendChild(heading);
    const isFont = item.category === 'Fonts';
    item.files.forEach(function (file) {
      const key = item.category + '|' + item.id + '|' + file.filename;
      const active = library.active && library.active.key === key ? library.active : null;
      const meta = document.createElement('div');
      meta.className = 'lib-meta';
      meta.textContent = file.filename + ' · ' + Library.sizeText(file.bytes);
      body.appendChild(meta);
      const row = document.createElement('div');
      row.className = 'lib-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn' + (isFont ? ' primary' : '');
      btn.textContent = isFont ? 'Import' : 'Download';
      btn.title = isFont ? 'Download ' + file.filename + ' and open it for editing' : 'Download ' + file.filename + ' (an emoji pack for Android)';
      btn.hidden = !!active;
      btn.disabled = library.loading || (!!library.active && !active);
      btn.addEventListener('click', function () { libraryStart(item, file, isFont ? 'import' : 'download', key); });
      row.appendChild(btn);
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn';
      cancel.textContent = 'Cancel';
      cancel.title = 'Stop this download';
      cancel.hidden = !active;
      cancel.addEventListener('click', function () {
        if (library.active && library.active.key === key) library.active.controller.abort();
      });
      row.appendChild(cancel);
      const pct = document.createElement('span');
      pct.className = 'lib-pct';
      pct.hidden = !active;
      row.appendChild(pct);
      body.appendChild(row);
      const prog = document.createElement('div');
      prog.className = 'lib-progress';
      prog.hidden = !active;
      prog.setAttribute('role', 'progressbar');
      prog.setAttribute('aria-valuemin', '0');
      prog.setAttribute('aria-valuemax', '100');
      prog.setAttribute('aria-label', 'Download of ' + item.name);
      const bar = document.createElement('div');
      bar.className = 'lib-bar';
      prog.appendChild(bar);
      body.appendChild(prog);
      if (active) {
        active.bar = bar;
        active.prog = prog;
        active.pctEl = pct;
        bar.style.width = '0%';
        pct.textContent = '0%';
        prog.setAttribute('aria-valuenow', '0');
      }
    });
    card.appendChild(body);
    return card;
  }

  function renderLibrary() {
    const grid = $('lib-grid');
    const data = library.data;
    [['Fonts', 'lib-tab-fonts'], ['Emoji', 'lib-tab-emoji']].forEach(function (pair) {
      const tab = $(pair[1]);
      const on = library.category === pair[0];
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.textContent = (pair[0] === 'Fonts' ? 'Fonts' : 'Emojis') + (data ? ' (' + data[pair[0]].length + ')' : '');
    });
    $('lib-source-note').textContent = library.repo ? 'Source: ' + library.repo : '';
    $('lib-status').textContent = library.status || '';
    $('lib-reload').disabled = library.loading || !!library.active;
    $('lib-apply').disabled = library.loading || !!library.active;
    grid.textContent = '';
    if (library.loading || !data) {
      const msg = document.createElement('p');
      msg.className = 'lib-msg';
      msg.textContent = library.loading
        ? 'Loading the font library…'
        : library.error
          ? (library.error + (/[.!?]$/.test(library.error) ? '' : '.') + ' Use Reload to try again, or pick a font file on this computer.')
          : 'Open Font library to load the list.';
      grid.appendChild(msg);
      return;
    }
    const items = data[library.category] || [];
    if (!items.length) {
      const msg = document.createElement('p');
      msg.className = 'lib-msg';
      msg.textContent = library.category === 'Fonts' ? 'This library has no fonts.' : 'This library has no emoji packs.';
      grid.appendChild(msg);
      return;
    }
    items.forEach(function (item) { grid.appendChild(libraryCard(item)); });
  }

  // ---- font export: TTF, WOFF and WOFF2 ----

  function tableCount(bytes) {
    return bytes.length >= 6 ? ((bytes[4] << 8) | bytes[5]) : 0;
  }

  async function exportFont(kind) {
    if (state.busy) return;
    const info = {
      ttf: { label: 'TTF', ext: '.ttf', mime: 'font/ttf' },
      woff: { label: 'WOFF', ext: '.woff', mime: 'font/woff' },
      woff2: { label: 'WOFF2', ext: '.woff2', mime: 'font/woff2' }
    }[kind];
    if (!info) return;
    state.busy = true;
    const src = state.source;
    const big = !!(src && src.outline === 'cff' && src.glyphCount > 5000);
    clearTimeout(statusTimer);
    statusTimer = 0;
    let message = 'Writing ' + info.label + '…';
    if (kind !== 'ttf' && big) message += ' This can take a while for a large font.';
    else if (kind === 'ttf' && big) message = 'Writing TTF from ' + src.glyphCount.toLocaleString('en-US') + ' CFF glyphs in vector mode… this can take up to 30 s.';
    setStatus(message);
    const buttons = ['export-ttf-btn', 'export-woff-btn', 'export-woff2-btn'];
    buttons.forEach(function (id) { if ($(id)) $(id).disabled = true; });
    await new Promise(function (r) { setTimeout(r, 40); });
    let bytes = null;
    let failure = '';
    let tables = 0;
    try {
      const sfnt = TTF.buildTTF(state.font, { source: src || undefined });
      tables = tableCount(sfnt);
      if (kind === 'ttf') bytes = sfnt;
      else if (kind === 'woff') bytes = await WOFF.buildWOFF(state.font, { sfnt: sfnt });
      else bytes = await WOFF.buildWOFF2(state.font, { sfnt: sfnt });
    } catch (err) {
      failure = err && err.message ? err.message : String(err);
    }
    buttons.forEach(function (id) { if ($(id)) $(id).disabled = false; });
    state.busy = false;
    if (!bytes) {
      flash(info.label + ' export failed: ' + failure, 10000);
      return;
    }
    const name = fileNameFor(state.font, info.ext);
    downloadBlob(new Blob([bytes], { type: info.mime }), name);

    // Check that the browser can load the font it just wrote.
    let check = 'not checked';
    if (typeof FontFace !== 'undefined' && document.fonts) {
      try {
        const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        const face = new FontFace('FontCraftCheck', copy);
        await face.load();
        if (checkFace) {
          try { document.fonts.delete(checkFace); } catch (err) { /* old face */ }
        }
        document.fonts.add(face);
        checkFace = face;
        check = 'pass';
      } catch (err) {
        check = 'FAILED';
      }
    }
    const edited = Object.keys(state.font.glyphs).filter(function (k) { return k !== 'notdef'; }).length;
    const parts = [edited.toLocaleString('en-US') + (edited === 1 ? ' glyph' : ' glyphs')];
    const pairs = Array.isArray(state.font.kerning) ? state.font.kerning.length : 0;
    if (pairs) parts.push(pairs + (pairs === 1 ? ' kerning pair' : ' kerning pairs'));
    if (src) parts.push(src.glyphCount.toLocaleString('en-US') + ' source glyphs');
    const short = 'Exported ' + name + ' · ' + bytes.length.toLocaleString('en-US') + ' bytes · ' + tables + ' tables · ' + parts.join(', ') + ' · Font check: ' + check + '.';
    flash(short + ' For the Craft apps: the Craft Fonts store.', 12000);
    const line = $('status-left');
    if (line) line.title = short + ' For the Craft apps, put the file in the Craft Fonts store ("Craft Fonts" on macOS and Windows, "craft-fonts" under XDG_DATA_HOME on Linux).';
  }

  // ---- UFO export: a package for FontForge and other font editors (Build 22, FontForge Edit Many Formats: UFO) ----

  /* The font that goes into a UFO package. A project made from a source font
   * keeps only the glyphs it changed; the other glyphs are in the source
   * font in this browser. Like the TTF export, the package gets the whole
   * font: the project glyphs, then each source glyph the project has no
   * glyph for (by code point), with its advance and contours. At most
   * UFO_MAX_SOURCE source glyphs are added; the message says when the
   * source font has more. */
  const UFO_MAX_SOURCE = 4096;

  function ufoFontForExport() {
    const font = state.font;
    const src = state.source;
    if (!src) return { font: font, fromSource: 0, left: 0 };
    const glyphs = { notdef: font.glyphs.notdef || Model.createGlyph(null) };
    Object.keys(font.glyphs).forEach(function (k) { if (k !== 'notdef') glyphs[k] = font.glyphs[k]; });
    let fromSource = 0;
    let left = 0;
    sourceCodepoints().forEach(function (cp) {
      if (!Number.isInteger(cp) || cp < 0 || cp > 0x10ffff || cp === 0xfffe || cp === 0xffff) return;
      const name = Model.glyphName(cp);
      if (name === 'notdef' || glyphs[name]) return;
      const gid = src.gidForCp(cp);
      if (!gid) return;
      if (fromSource >= UFO_MAX_SOURCE) { left += 1; return; }
      const advance = src.advance(gid);
      const contours = src.hasOutline(gid) ? src.contours(gid) : [];
      glyphs[name] = { name: name, cp: cp, advance: advance > 0 ? advance : Model.defaultAdvance(cp), contours: contours || [] };
      fromSource += 1;
    });
    return { font: Object.assign({}, font, { glyphs: glyphs }), fromSource: fromSource, left: left };
  }

  function exportUFO() {
    if (state.busy) return;
    const folder = fileNameFor(state.font, '.ufo');
    const name = fileNameFor(state.font, '.ufo.zip');
    let files;
    let bytes;
    let built;
    try {
      built = ufoFontForExport();
      files = UFO.toFiles(built.font, { folder: folder });
      bytes = UFO.zipOf(built.font, { folder: folder });
    } catch (err) {
      flash('UFO export failed: ' + (err && err.message ? err.message : 'unknown error') + '.', 10000);
      return;
    }
    downloadBlob(new Blob([bytes], { type: 'application/zip' }), name);
    // Read the zip back: every file must parse and the counts must match.
    // (The font model holds at most Model.LIMITS.glyphs glyphs, so a package
    // with more glyphs than that is checked file by file, not through fromZip.)
    const want = Object.keys(built.font.glyphs).length;
    const total = Object.keys(files).length;
    let check = 'not checked';
    try {
      const z = Zip.readZip(bytes);
      const dec = new TextDecoder('utf-8');
      const meta = UFO.parsePlist(dec.decode(z.files[folder + '/metainfo.plist']));
      UFO.parsePlist(dec.decode(z.files[folder + '/fontinfo.plist']));
      UFO.parsePlist(dec.decode(z.files[folder + '/lib.plist']));
      const contents = UFO.parsePlist(dec.decode(z.files[folder + '/glyphs/contents.plist']));
      const names = Object.keys(contents);
      let glifs = 0;
      for (let i = 0; i < names.length; i++) {
        const data = z.files[folder + '/glyphs/' + contents[names[i]]];
        if (!data) continue;
        UFO.parseGlif(dec.decode(data));
        glifs += 1;
      }
      check = meta && meta.formatVersion === UFO.FORMAT_VERSION && z.names.length === total && names.length === want && glifs === want ? 'pass' : 'FAILED';
    } catch (err) {
      check = 'FAILED';
    }
    const glyphs = Object.keys(files).filter(function (k) { return /\.glif$/.test(k); }).length;
    const plists = Object.keys(files).length - glyphs;
    let parts = glyphs + (glyphs === 1 ? ' glyph' : ' glyphs') + ' in .glif files and ' + plists + ' plists under ' + folder + '/';
    if (built.fromSource) parts += ' (' + built.fromSource + ' from the source font)';
    if (!built.fromSource && state.font.source && !state.source) parts += ' \u00b7 only the project glyphs are in the package: the source font is not in this browser (Import font\u2026 with the same file to add the other glyphs)';
    if (built.left) parts += ' \u00b7 the source font has ' + built.left.toLocaleString('en-US') + ' more glyphs; the package stops at ' + UFO_MAX_SOURCE.toLocaleString('en-US') + ' source glyphs';
    flash('Exported ' + name + ' \u00b7 ' + bytes.length.toLocaleString('en-US') + ' bytes \u00b7 ' + parts + ' \u00b7 Read-back check: ' + check + '. Open the zip with File \u203a Open\u2026 to import it.', 12000);
  }

  // ---- outline tools (vector) ----

  function reverseOutline() {
    const glyph = editableGlyph();
    if (!glyph) return;
    let index = state.selected ? state.selected.contour : -1;
    if (index < 0 || !glyph.contours[index]) {
      if (glyph.contours.length === 1) index = 0;
      else if (!glyph.contours.length) { flash('This glyph has no outline to reverse.'); return; }
      else { flash('Pick a point on the outline to reverse first. A glyph with one outline reverses directly.'); return; }
    }
    const count = glyph.contours[index].length;
    mutate(function () { glyph.contours[index].reverse(); });
    state.selected = null;
    state.active = null;
    afterChange();
    flash('Reversed outline ' + (index + 1) + ' (' + count + ' points). TTF export sets the winding of single outlines.');
  }

  /* Reverse one named outline (the Reverse button of an Outlines row). */
  function reverseContour(index) {
    const glyph = editableGlyph();
    if (!glyph) return;
    const nodes = glyph.contours[index];
    if (!nodes) return;
    const count = nodes.length;
    mutate(function () { glyph.contours[index].reverse(); });
    state.selected = null;
    state.active = null;
    afterChange();
    flash('Reversed outline ' + (index + 1) + ' (' + count + ' points). Outer outlines run clockwise.');
  }

  /* Copy, Paste and Duplicate between glyphs (Shift). The clipboard holds
   * one glyph's outlines for this session. Paste replaces the picked
   * glyph's outlines and keeps its advance width. */
  function copyOutline() {
    const glyph = currentGlyph();
    if (!glyph || !glyph.contours.length) { flash('This glyph has no outlines to copy.'); return; }
    const contours = glyph.contours.map(function (nodes) {
      return nodes.map(function (n) { return { x: n.x, y: n.y, on: !!n.on }; });
    });
    const points = contours.reduce(function (n, c) { return n + c.length; }, 0);
    state.clipboard = { from: glyph.name || String.fromCodePoint(state.picked), cp: state.picked, contours: contours };
    afterChange();
    flash('Copied ' + contours.length + (contours.length === 1 ? ' outline' : ' outlines') + ' (' + points + ' points) from ' + state.clipboard.from + '. Pick another glyph and use Edit › Paste outline.');
  }

  function pasteOutline() {
    const glyph = editableGlyph();
    if (!glyph) return;
    const clip = state.clipboard;
    if (!clip) { flash('Nothing to paste yet. Use Edit › Copy outline on a glyph first.'); return; }
    const copy = clip.contours.slice(0, Model.LIMITS.contours).map(function (nodes) {
      return nodes.slice(0, Model.LIMITS.nodesPerContour).map(function (n) { return { x: n.x, y: n.y, on: !!n.on }; });
    });
    mutate(function () { glyph.contours = copy; });
    state.selected = null;
    state.active = null;
    afterChange();
    const points = glyph.contours.reduce(function (n, c) { return n + c.length; }, 0);
    flash('Pasted ' + glyph.contours.length + (glyph.contours.length === 1 ? ' outline' : ' outlines') + ' (' + points + ' points) into ' + glyph.name + ' from ' + clip.from + '. Advance stays ' + glyph.advance + '; Undo brings the old outlines back.');
  }

  function mergeOutlines() {
    const glyph = editableGlyph();
    if (!glyph) return;
    if (glyph.contours.length < 2) {
      flash('Nothing to merge: this glyph has fewer than two shapes.');
      return;
    }
    let out;
    try {
      out = Vector.removeOverlap(glyph.contours);
    } catch (err) {
      flash('Remove overlap failed: ' + (err && err.message ? err.message : 'unknown error') + '.', 7000);
      return;
    }
    if (!out.length) { flash('Remove overlap found no shape left.'); return; }
    mutate(function () { glyph.contours = out; });
    state.selected = null;
    state.active = null;
    afterChange();
    const points = out.reduce(function (n, c) { return n + c.length; }, 0);
    flash('Removed overlaps: ' + out.length + (out.length === 1 ? ' shape' : ' shapes') + ' · ' + points + ' vector points (plugin polygon clipper, 0.15-unit curve tolerance).', 6000);
  }

  /* Pathfinder booleans (VectorCraft): Subtract cuts the picked shape out of
   * the others; Intersect keeps what every shape covers; Exclude keeps the
   * areas covered by one shape only. The plugin clipper does the work. */
  function applyBoolean(kind) {
    const glyph = editableGlyph();
    if (!glyph) return;
    if (glyph.contours.length < 2) {
      flash('This needs two or more shapes in the glyph.');
      return;
    }
    let out = null;
    let name = '';
    let cutter = -1;
    try {
      if (kind === 'subtract') {
        cutter = state.selected ? state.selected.contour : glyph.contours.length - 1;
        if (!glyph.contours[cutter]) cutter = glyph.contours.length - 1;
        out = Vector.subtractShape(glyph.contours, cutter);
        name = 'Subtract';
      } else if (kind === 'intersect') {
        out = Vector.intersectShapes(glyph.contours);
        name = 'Intersect';
      } else {
        out = Vector.excludeShapes(glyph.contours);
        name = 'Exclude';
      }
    } catch (err) {
      flash(name + ' failed: ' + (err && err.message ? err.message : 'unknown error') + '.', 7000);
      return;
    }
    if (out === null) {
      flash('Pick a point on the shape to subtract first.');
      return;
    }
    if (!out.length) {
      flash(name + ' found no shape left.');
      return;
    }
    mutate(function () { glyph.contours = out; });
    state.selected = null;
    state.active = null;
    afterChange();
    const points = out.reduce(function (n, c) { return n + c.length; }, 0);
    flash(name + ': ' + out.length + (out.length === 1 ? ' shape' : ' shapes') + ' · ' + points + ' vector points (plugin polygon clipper, 0.15-unit curve tolerance).', 6000);
  }

  function subtractShape() { applyBoolean('subtract'); }
  function intersectShapes() { applyBoolean('intersect'); }
  function excludeShapes() { applyBoolean('exclude'); }

  /* Simplify (VectorCraft Object › Path › Simplify): fewer points, same shape.
   * Tolerance is 2 units at 1000 units per em (upm / 500). */
  function simplifyOutline() {
    const glyph = editableGlyph();
    if (!glyph || !glyph.contours.length) {
      flash('This glyph has no outline to simplify.');
      return;
    }
    const tol = Math.max(1, Math.round((state.font.unitsPerEm || 1000) / 500));
    const before = Curve.countNodes(glyph.contours);
    const out = glyph.contours
      .map(function (c) { return Curve.simplify(c, tol); })
      .filter(function (c) { return c && c.length >= 2; });
    if (!out.length) {
      flash('Simplify left no outline.');
      return;
    }
    const after = Curve.countNodes(out);
    mutate(function () { glyph.contours = out; });
    state.selected = null;
    state.active = null;
    afterChange();
    flash(before.nodes === after.nodes
      ? 'These outlines are already simple: ' + after.nodes + ' points (tolerance ' + tol + ' units).'
      : 'Simplified outlines: ' + before.nodes + ' → ' + after.nodes + ' points (' + after.anchors + ' smooth points, tolerance ' + tol + ' units).', 6000);
  }

  /* Reflect (Flip H / Flip V) and Rotate 90°, the VectorCraft transform tools. */
  function flipGlyph(axis) {
    const glyph = editableGlyph();
    if (!glyph || !glyph.contours.length) {
      flash('This glyph has no outline to flip.');
      return;
    }
    const b = Model.glyphBounds(glyph);
    mutate(function () {
      glyph.contours = axis === 'h'
        ? Curve.flipX(glyph.contours, glyph.advance / 2)
        : Curve.flipY(glyph.contours, (b.yMin + b.yMax) / 2);
    });
    state.selected = null;
    state.active = null;
    afterChange();
    flash(axis === 'h'
      ? 'Flipped left to right in the advance width (' + glyph.advance + ' units).'
      : 'Flipped top to bottom.', 4000);
  }

  function rotateGlyph() {
    const glyph = editableGlyph();
    if (!glyph || !glyph.contours.length) {
      flash('This glyph has no outline to rotate.');
      return;
    }
    const b = Model.glyphBounds(glyph);
    const cx = (b.xMin + b.xMax) / 2;
    const cy = (b.yMin + b.yMax) / 2;
    mutate(function () { glyph.contours = Curve.rotateQuarter(glyph.contours, 1, cx, cy); });
    state.selected = null;
    state.active = null;
    afterChange();
    flash('Turned the outlines a quarter turn clockwise around their centre.', 4000);
  }

  // ---- Element tools (FontForge: Element menu) ----

  function addExtremaGlyph() {
    const glyph = editableGlyph();
    if (!glyph || !glyph.contours.length) {
      flash('This glyph has no outline to add points to.');
      return;
    }
    const res = Clean.addExtremaTo(glyph.contours);
    if (!res.added) {
      flash('Every curve already has a point at its own top, bottom, left or right. Nothing to add.', 4500);
      return;
    }
    mutate(function () { glyph.contours = res.contours; });
    state.selected = null;
    state.active = null;
    afterChange();
    flash('Added ' + res.added + (res.added === 1 ? ' point' : ' points') + ' at curve extremes (' + res.contours.length + (res.contours.length === 1 ? ' outline' : ' outlines') + ', whole units).', 5500);
  }

  function cleanupGlyph() {
    const glyph = editableGlyph();
    if (!glyph || !glyph.contours.length) {
      flash('This glyph has no outline to clean up.');
      return;
    }
    const res = Clean.cleanup(glyph.contours);
    if (!res.removed) {
      flash('Nothing to clean up: no zero-length pieces and no straight curves with control points.', 4500);
      return;
    }
    mutate(function () { glyph.contours = res.contours; });
    state.selected = null;
    state.active = null;
    afterChange();
    flash('Cleaned up the outline: removed ' + res.removed + (res.removed === 1 ? ' point' : ' points') + ' (zero-length pieces and straight curves). ' + (res.contours.length ? res.contours.length + (res.contours.length === 1 ? ' outline' : ' outlines') + ' kept.' : 'No outline was left.'), 5500);
  }

  function correctDirectionGlyph() {
    const glyph = editableGlyph();
    if (!glyph || !glyph.contours.length) {
      flash('This glyph has no outline to turn.');
      return;
    }
    const res = Clean.correctDirection(glyph.contours);
    if (!res.changed) {
      flash('Directions are already correct: outer outlines run clockwise, holes counter-clockwise.', 4500);
      return;
    }
    mutate(function () { glyph.contours = res.contours; });
    state.selected = null;
    state.active = null;
    afterChange();
    flash('Reversed ' + res.changed + (res.changed === 1 ? ' outline' : ' outlines') + ': outer outlines run clockwise, holes counter-clockwise.', 4500);
  }

  function fieldNumber(id) {
    const raw = $(id).value.trim();
    if (raw === '') return NaN;
    const v = Number(raw);
    return Number.isFinite(v) ? v : NaN;
  }

  function openTransform() {
    const glyph = currentGlyph();
    const status = $('tf-status');
    if (glyph && glyph.contours.length) {
      status.textContent = 'Picked glyph: ' + glyph.name + ' · ' + glyph.contours.length + (glyph.contours.length === 1 ? ' outline' : ' outlines') + ' · ' + glyph.advance + ' units advance. Set values and press Apply.';
    } else if (glyph) {
      status.textContent = 'Picked glyph: ' + glyph.name + ' (no outline yet). Draw an outline first, or apply to every glyph with an outline.';
    } else {
      status.textContent = 'No glyph is picked.';
    }
    openDialog('transform-dialog');
  }

  /* FontForge Element > Transform: scale, rotate, skew and move. Applied to
   * the picked glyph or to every project glyph with an outline, around the
   * baseline origin or the centre of each glyph, as one undo step. */
  function applyTransform() {
    const status = $('tf-status');
    const opts = {
      scaleX: fieldNumber('tf-scale-x') / 100,
      scaleY: fieldNumber('tf-scale-y') / 100,
      rotate: fieldNumber('tf-rotate'),
      skewX: fieldNumber('tf-skew'),
      moveX: fieldNumber('tf-move-x'),
      moveY: fieldNumber('tf-move-y')
    };
    if (!Number.isFinite(opts.scaleX) || !Number.isFinite(opts.scaleY) || !Number.isFinite(opts.rotate) ||
        !Number.isFinite(opts.skewX) || !Number.isFinite(opts.moveX) || !Number.isFinite(opts.moveY)) {
      status.textContent = 'Enter a number for scale, rotate, skew and move.';
      return;
    }
    if (Math.abs(opts.skewX) >= 80) {
      status.textContent = 'Use a skew between −79° and 79°.';
      return;
    }
    if (opts.scaleX === 1 && opts.scaleY === 1 && opts.rotate === 0 && opts.skewX === 0 && opts.moveX === 0 && opts.moveY === 0) {
      status.textContent = 'Nothing to apply: these values do not change the outlines.';
      return;
    }
    const all = $('tf-target').value === 'all';
    const scaleAdvance = $('tf-advance').checked;
    const aroundCentre = $('tf-origin').value === 'centre';
    let glyphs;
    if (all) {
      glyphs = Model.glyphList(state.font);
    } else {
      const g = editableGlyph();
      glyphs = g ? [g] : [];
    }
    const work = glyphs.filter(function (g) { return g.contours && g.contours.length; });
    if (!work.length) {
      status.textContent = all
        ? 'No glyph in this project has an outline to transform.'
        : 'The picked glyph has no outline to transform.';
      return;
    }
    const plans = [];
    let overflow = 0;
    for (const glyph of work) {
      let ox = 0, oy = 0;
      if (aroundCentre) {
        const b = Model.glyphBounds(glyph);
        ox = (b.xMin + b.xMax) / 2;
        oy = (b.yMin + b.yMax) / 2;
      }
      const m = Clean.matrix({
        scaleX: opts.scaleX, scaleY: opts.scaleY, rotate: opts.rotate, skewX: opts.skewX,
        moveX: opts.moveX, moveY: opts.moveY, originX: ox, originY: oy
      });
      const res = Clean.applyMatrix(glyph.contours, m, Model.LIMITS.coordinate);
      if (res.overflow) { overflow++; continue; }
      const advance = scaleAdvance
        ? Math.max(0, Math.min(Model.LIMITS.advance, Math.round(glyph.advance * Math.abs(opts.scaleX))))
        : glyph.advance;
      plans.push({ glyph: glyph, contours: res.contours, advance: advance });
    }
    if (overflow) {
      status.textContent = 'This transform moves points past the ±' + Model.LIMITS.coordinate + ' unit limit (' + overflow + (overflow === 1 ? ' glyph' : ' glyphs') + '). Use smaller values. Nothing changed.';
      return;
    }
    let changed = 0, points = 0;
    mutate(function () {
      for (const plan of plans) {
        if (plan.glyph.advance === plan.advance && JSON.stringify(plan.glyph.contours) === JSON.stringify(plan.contours)) continue;
        plan.glyph.contours = plan.contours;
        plan.glyph.advance = plan.advance;
        changed++;
        points += plan.contours.reduce(function (n, c) { return n + c.length; }, 0);
      }
    });
    if (!changed) {
      status.textContent = 'Nothing changed: these values leave the outlines as they are.';
      return;
    }
    state.selected = null;
    state.active = null;
    afterChange();
    const parts = [];
    if (opts.scaleX !== 1 || opts.scaleY !== 1) parts.push('scale ' + Math.round(opts.scaleX * 1000) / 10 + '% × ' + Math.round(opts.scaleY * 1000) / 10 + '%');
    if (opts.rotate) parts.push('rotate ' + opts.rotate + '°');
    if (opts.skewX) parts.push('skew ' + opts.skewX + '°');
    if (opts.moveX || opts.moveY) parts.push('move ' + opts.moveX + ', ' + opts.moveY + ' units');
    status.textContent = 'Transformed ' + changed + (changed === 1 ? ' glyph' : ' glyphs') + ' (' + points + ' points): ' + parts.join(', ') +
      (aroundCentre ? ', around the centre of each glyph' : ', around the baseline origin') +
      '. Whole font units. Undo puts it back.';
  }

  function glyphLabel(name, cp) {
    if (cp === null || cp === undefined) return name || 'notdef';
    return name + ' (U+' + cp.toString(16).toUpperCase().padStart(4, '0') + ')';
  }

  /* FontForge Element > Validate: list the project glyphs that break the
   * TrueType rules, with a Fix button for each glyph and Fix all. */
  function renderValidate() {
    const result = Clean.validateFont(state.font);
    const summary = $('val-summary');
    const list = $('val-list');
    list.textContent = '';
    if (!result.total) {
      summary.textContent = 'This project has no glyphs to check.';
      return;
    }
    if (!result.problems.length) {
      summary.textContent = 'No problems found in ' + result.total + (result.total === 1 ? ' glyph' : ' glyphs') + '.';
      const p = document.createElement('p');
      p.className = 'hint val-empty';
      p.textContent = 'Every glyph passes: outer outlines clockwise, holes counter-clockwise, a point at each curve extreme, no zero-length pieces and no crossing outlines.';
      list.appendChild(p);
      return;
    }
    summary.textContent = result.problems.length + ' of ' + result.total + ' glyphs ' + (result.problems.length === 1 ? 'has' : 'have') + ' problems. Fix repairs direction, curve extremes and zero-length pieces; a crossing outline needs Edit › Remove overlap or Simplify outline.';
    result.problems.forEach(function (item) {
      const row = document.createElement('div');
      row.className = 'val-row';
      row.dataset.glyph = item.name;
      const info = document.createElement('div');
      info.className = 'val-info';
      const title = document.createElement('div');
      title.className = 'val-name';
      title.textContent = glyphLabel(item.name, item.cp);
      info.appendChild(title);
      const probs = document.createElement('div');
      probs.className = 'val-probs';
      probs.textContent = item.problems.map(function (code) { return Clean.PROBLEM_LABEL[code] || code; }).join(' · ');
      info.appendChild(probs);
      row.appendChild(info);
      const fixable = item.problems.some(function (code) { return Clean.FIXABLE.indexOf(code) >= 0; });
      const btn = document.createElement('button');
      btn.className = 'btn val-fix';
      btn.type = 'button';
      btn.textContent = 'Fix';
      btn.disabled = !fixable;
      btn.title = fixable ? 'Fix the direction, curve extremes and zero-length pieces of this glyph' : 'This problem needs a hand fix';
      row.appendChild(btn);
      list.appendChild(row);
    });
  }

  function openValidate() {
    $('val-note').textContent = '';
    renderValidate();
    openDialog('validate-dialog');
  }

  function validateFixNote(label, res) {
    const parts = [];
    if (res.fixed.indexOf('zero') >= 0) parts.push('removed ' + res.removed + (res.removed === 1 ? ' zero-length point' : ' zero-length points'));
    if (res.fixed.indexOf('direction') >= 0) parts.push('reversed ' + res.changed + (res.changed === 1 ? ' outline' : ' outlines'));
    if (res.fixed.indexOf('extremes') >= 0) parts.push('added ' + res.added + (res.added === 1 ? ' point at a curve extreme' : ' points at curve extremes'));
    return 'Fixed ' + label + ': ' + parts.join('; ') + '.';
  }

  function fixValidateGlyph(name) {
    const glyph = state.font.glyphs[name];
    if (!glyph) return;
    const problems = Clean.validateGlyph(glyph);
    const res = Clean.fixGlyph(glyph, problems);
    if (!res.fixed.length) {
      $('val-note').textContent = 'Nothing to fix automatically in ' + glyphLabel(glyph.name, glyph.cp) + '.';
      return;
    }
    const label = glyphLabel(glyph.name, glyph.cp);
    mutate(function () { glyph.contours = res.contours; });
    state.selected = null;
    state.active = null;
    afterChange();
    renderValidate();
    $('val-note').textContent = validateFixNote(label, res);
  }

  function fixValidateAll() {
    const result = Clean.validateFont(state.font);
    const plans = [];
    for (const item of result.problems) {
      const glyph = state.font.glyphs[item.name];
      if (!glyph) continue;
      const res = Clean.fixGlyph(glyph, item.problems);
      if (res.fixed.length) plans.push({ glyph: glyph, res: res });
    }
    if (!plans.length) {
      $('val-note').textContent = result.problems.length
        ? 'Nothing to fix automatically: a crossing outline needs Edit › Remove overlap or Simplify outline (unless the outline crosses itself, which needs a hand edit).'
        : 'Nothing to fix: no glyph has a problem.';
      return;
    }
    mutate(function () {
      for (const plan of plans) plan.glyph.contours = plan.res.contours;
    });
    state.selected = null;
    state.active = null;
    afterChange();
    renderValidate();
    $('val-note').textContent = 'Fixed ' + plans.length + (plans.length === 1 ? ' glyph' : ' glyphs') + ' (direction, curve extremes, zero-length pieces). Undo puts it back.';
  }

  // ---- left panel: tabs, search, character grid, Craft Fonts ----

  function setTab(name) {
    if (TABS.indexOf(name) < 0) return;
    state.tab = name;
    const onCharacters = name === 'characters';
    $('tab-characters').setAttribute('aria-selected', onCharacters ? 'true' : 'false');
    $('tab-craft').setAttribute('aria-selected', onCharacters ? 'false' : 'true');
    $('glyph-grid').hidden = !onCharacters;
    $('search-wrap').hidden = !onCharacters;
    $('craft-panel').hidden = onCharacters;
    scheduleSave();
  }

  function renderCraftPanel() {
    const host = $('craft-panel');
    host.textContent = '';
    const intro = document.createElement('p');
    intro.className = 'hint';
    intro.style.marginBottom = '8px';
    intro.textContent = 'These are the fonts used in the other Craft apps. Import opens the font in vector mode. Nothing changes in FontCraft until you click Import.';
    host.appendChild(intro);
    Catalog.fonts.forEach(function (entry, index) {
      const card = document.createElement('article');
      card.className = 'craft-card';
      const title = document.createElement('h3');
      title.textContent = Catalog.labelFor(entry);
      card.appendChild(title);
      const meta = document.createElement('div');
      meta.className = 'craft-meta';
      meta.textContent = (entry.bytes / 1048576).toFixed(1) + ' MB · ' + entry.scripts.join(', ') + ' · ' + entry.licence;
      card.appendChild(meta);
      const used = document.createElement('div');
      used.className = 'craft-meta';
      used.textContent = 'Used for: ' + entry.used;
      card.appendChild(used);
      const file = document.createElement('div');
      file.className = 'craft-meta';
      file.textContent = entry.file;
      card.appendChild(file);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.textContent = 'Import';
      btn.title = 'Download ' + entry.file + ' and open it for editing';
      btn.addEventListener('click', function () { importCatalog(index); });
      card.appendChild(btn);
      host.appendChild(card);
    });
    const note = document.createElement('p');
    note.className = 'hint craft-note';
    note.style.marginBottom = '8px';
    note.textContent = 'Fonts come from github.com/' + Catalog.repo + ' at commit ' + Catalog.commit.slice(0, 7) + ' (' + Catalog.fonts.length + ' files, 6 families). The first import needs a network link. After that the font stays in this browser.';
    host.appendChild(note);
    const pickBtn = document.createElement('button');
    pickBtn.type = 'button';
    pickBtn.className = 'btn';
    pickBtn.style.marginBottom = '8px';
    pickBtn.textContent = 'Pick a font file…';
    pickBtn.title = 'Choose a .ttf or .otf file from this computer';
    pickBtn.addEventListener('click', function () { $('font-file').click(); });
    host.appendChild(pickBtn);
    const offline = document.createElement('p');
    offline.className = 'hint';
    offline.textContent = 'No download? Use "Pick a font file…" and choose the file from your craft-fonts folder. The licence of each font is in its OFL.txt next to the file in that repository.';
    host.appendChild(offline);
  }

  function knownCodepoints() {
    const known = new Set();
    for (const group of Model.CHAR_GROUPS) {
      for (const ch of group.chars) known.add(ch.codePointAt(0));
    }
    return known;
  }

  /* Every codepoint in the font beyond the named groups: source font glyphs
   * plus added glyphs. Sorted. */
  function extraCodepoints() {
    const known = knownCodepoints();
    const seen = new Set();
    const out = [];
    for (const cp of sourceCodepoints()) {
      if (!known.has(cp) && !seen.has(cp)) { seen.add(cp); out.push(cp); }
    }
    for (const glyph of Model.glyphList(state.font)) {
      if (glyph.cp !== null && !known.has(glyph.cp) && !seen.has(glyph.cp)) { seen.add(glyph.cp); out.push(glyph.cp); }
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  function matchesFilter(cp, query) {
    if (!query) return true;
    const chars = Array.from(query);
    if (chars.length === 1) return cp === chars[0].codePointAt(0);
    const lower = query.toLowerCase();
    const hex = lower.replace(/^u\+/, '').replace(/^0x/, '').replace(/^\\u/, '');
    if (/^[0-9a-f]{1,6}$/.test(hex) && cp === parseInt(hex, 16)) return true;
    let ch = '';
    try { ch = String.fromCodePoint(cp); } catch (err) { return false; }
    if (ch.toLowerCase() === lower) return true;
    return Model.glyphName(cp).toLowerCase().indexOf(lower) >= 0;
  }

  function gridGroups() {
    const query = state.filter.trim();
    if (query) {
      const seen = new Set();
      const found = [];
      for (const group of Model.CHAR_GROUPS) {
        for (const ch of group.chars) {
          const cp = ch.codePointAt(0);
          if (!seen.has(cp) && matchesFilter(cp, query)) { seen.add(cp); found.push(cp); }
        }
      }
      for (const cp of extraCodepoints()) {
        if (!seen.has(cp) && matchesFilter(cp, query)) { seen.add(cp); found.push(cp); }
      }
      found.sort(function (a, b) { return a - b; });
      state.gridTotal = found.length;
      return [{ label: 'Matches (' + found.length.toLocaleString('en-US') + ')', cps: found.slice(0, state.moreShown) }];
    }
    const groups = Model.CHAR_GROUPS.map(function (g) {
      return { label: g.label, cps: Array.from(g.chars, function (ch) { return ch.codePointAt(0); }) };
    });
    const extra = extraCodepoints();
    state.moreTotal = extra.length;
    state.moreShownCount = Math.min(extra.length, state.moreShown);
    if (extra.length) {
      groups.push({
        label: 'More in this font (' + extra.length.toLocaleString('en-US') + ')',
        cps: extra.slice(0, state.moreShown)
      });
    }
    return groups;
  }

  function cellChar(cp) {
    if (cp === 32) return '␣';
    if (cp < 32 || cp === 127 || (cp >= 0x80 && cp < 0xa0)) return '·';
    try { return String.fromCodePoint(cp); } catch (err) { return '·'; }
  }

  function pickCharacter(cp) {
    if (state.picked === cp) return;
    leavePen();
    state.selected = null;
    state.selectedShape = null;
    state.tracePreview = null;
    state.picked = cp;
    pan = { x: 0, y: 0 };
    refresh();
    scheduleSave();
  }

  function renderGrid() {
    const host = $('glyph-grid');
    host.textContent = '';
    host.style.setProperty('--cell-cols', String(state.gridCols));
    for (const group of gridGroups()) {
      const wrap = document.createElement('section');
      wrap.className = 'glyph-group';
      const head = document.createElement('h3');
      head.textContent = group.label;
      wrap.appendChild(head);
      const grid = document.createElement('div');
      grid.className = 'glyph-cells';
      for (const cp of group.cps) {
        const present = glyphExists(cp);
        const outline = glyphHasOutline(cp);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'glyph-cell';
        if (!present) btn.classList.add('missing');
        if (outline) btn.classList.add('has-outline');
        btn.dataset.cp = String(cp);
        btn.title = Model.glyphName(cp) + ' · ' + codeLabel(cp) +
          (outline ? ' · has an outline' : present ? '' : ' · not in this font');
        btn.setAttribute('aria-pressed', cp === state.picked ? 'true' : 'false');
        if (cp === state.picked) btn.classList.add('picked');
        btn.textContent = cellChar(cp);
        btn.title += ' · double-click copies the character · right-click copies more';
        btn.addEventListener('click', function () { pickCharacter(cp); });
        btn.addEventListener('dblclick', function () { copyCell(cp, 'character'); });
        btn.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); copyCell(cp, 'character'); }
        });
        btn.addEventListener('contextmenu', function (e) {
          e.preventDefault();
          openCellMenu(cp, e.clientX || (btn.getBoundingClientRect().left + 8), e.clientY || (btn.getBoundingClientRect().bottom + 4));
        });
        grid.appendChild(btn);
      }
      wrap.appendChild(grid);
      host.appendChild(wrap);
    }
    // "Show more" for long lists (big CJK fonts, search results).
    const query = state.filter.trim();
    const total = query ? state.gridTotal : state.moreTotal;
    const shown = query ? state.moreShown : state.moreShownCount;
    if (total > shown) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'btn more-btn';
      const left = total - shown;
      more.textContent = 'Show ' + Math.min(MORE_STEP, left).toLocaleString('en-US') + ' more… (' + left.toLocaleString('en-US') + ' left)';
      more.addEventListener('click', function () {
        state.moreShown += MORE_STEP;
        renderGrid();
      });
      host.appendChild(more);
    }
  }

  // ---- copy from the character grid (ABDCraft Glyphs tab) ----

  function charText(cp) {
    try { return String.fromCodePoint(cp); } catch (err) { return ''; }
  }

  function entityFor(cp) {
    const name = NAMED_ENTITIES[cp];
    return name ? '&' + name + ';' : '&#x' + cp.toString(16).toUpperCase() + ';';
  }

  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove();
    return ok;
  }

  function copyText(text, what) {
    const done = function () { flash('Copied ' + what + ': ' + text, 2600); };
    const fallback = function () {
      if (legacyCopy(text)) done();
      else flash('Could not copy ' + what + ' to the clipboard.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  function copyCell(cp, what) {
    if (what === 'character') copyText(charText(cp), 'character');
    else if (what === 'code') copyText(codeLabel(cp), 'code point');
    else if (what === 'entity') copyText(entityFor(cp), 'HTML entity');
    else copyText(Model.glyphName(cp), 'glyph name');
  }

  function closeCellMenu() {
    const menu = $('cell-menu');
    if (menu) menu.hidden = true;
    cellMenuCp = null;
  }

  function openCellMenu(cp, clientX, clientY) {
    const menu = $('cell-menu');
    if (!menu) return;
    menu.textContent = '';
    cellMenuCp = cp;
    const head = document.createElement('div');
    head.className = 'hint';
    head.style.padding = '4px 9px 5px';
    head.textContent = Model.glyphName(cp) + ' · ' + codeLabel(cp);
    menu.appendChild(head);
    [
      ['character', 'Copy Character', charText(cp)],
      ['code', 'Copy Code Point', codeLabel(cp)],
      ['entity', 'Copy HTML Entity', entityFor(cp)],
      ['name', 'Copy Glyph Name', Model.glyphName(cp)]
    ].forEach(function (row) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ctx-item';
      btn.setAttribute('role', 'menuitem');
      btn.dataset.copy = row[0];
      btn.textContent = row[1];
      btn.title = row[2];
      btn.addEventListener('click', function () {
        closeCellMenu();
        copyCell(cp, row[0]);
      });
      menu.appendChild(btn);
    });
    menu.hidden = false;
    const rect = menu.getBoundingClientRect();
    menu.style.left = Math.max(6, Math.min(clientX, window.innerWidth - rect.width - 6)) + 'px';
    menu.style.top = Math.max(6, Math.min(clientY, window.innerHeight - rect.height - 6)) + 'px';
  }

  // ---- picture guide and Image Trace (VectorCraft Place + Image Trace) ----

  /* Where the picture sits in font units: fitted across the advance width
   * and from the baseline to the cap height, centred, aspect kept. */
  function placementFor(glyph, guide) {
    const font = state.font;
    const img = guide || state.guides[state.picked];
    const upm = font.unitsPerEm || 1000;
    const adv = Math.max(1, glyph ? glyph.advance : Model.DEFAULT_ADVANCE);
    const cap = Math.max(1, font.capHeight || Math.round(upm * 0.7));
    const w = img && img.canvas ? img.canvas.width : 1;
    const h = img && img.canvas ? img.canvas.height : 1;
    const k = Math.min(adv / w, cap / h);
    const pw = w * k;
    const ph = h * k;
    return { x: (adv - pw) / 2, y: (cap - ph) / 2, width: pw, height: ph };
  }

  /* Read a picture file into a working canvas: black ink on white paper,
   * never bigger than `max` pixels on its long side. Resolves to null when
   * the file is not a picture the browser can read. */
  function pictureCanvas(file, max) {
    return new Promise(function (resolve) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        URL.revokeObjectURL(url);
        if (!w || !h) { resolve(null); return; }
        const k = Math.min(1, max / Math.max(w, h));
        const work = document.createElement('canvas');
        work.width = Math.max(1, Math.round(w * k));
        work.height = Math.max(1, Math.round(h * k));
        const cctx = work.getContext('2d', { willReadFrequently: true });
        cctx.fillStyle = '#ffffff';
        cctx.fillRect(0, 0, work.width, work.height);
        cctx.drawImage(img, 0, 0, work.width, work.height);
        resolve(work);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  }

  function importPictureFile(input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    const nameOk = /\.[a-z0-9]+$/i.test(file.name || '') && /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(file.name || '');
    if (!/^image\//.test(file.type || '') && !nameOk) {
      flash('Choose a picture file (PNG, JPG, WebP, GIF, SVG or BMP).');
      return;
    }
    pictureCanvas(file, PICTURE_MAX).then(function (work) {
      if (!work) {
        flash('Could not read that picture.');
        return;
      }
      state.guides[state.picked] = { canvas: work, name: file.name || 'picture', width: work.width, height: work.height };
      state.tracePreview = null;
      updatePictureBlock();
      drawGlyphCanvas();
      flash('Picture ' + (file.name || '') + ' is a guide for ' + charText(state.picked) + ' (' + work.width + '×' + work.height + ' working size). Use Trace to turn it into outlines.', 6000);
      scheduleTracePreview();
    });
  }

  function removePicture() {
    if (!state.guides[state.picked]) return;
    delete state.guides[state.picked];
    state.tracePreview = null;
    updatePictureBlock();
    drawGlyphCanvas();
    flash('Removed the picture from this character.');
  }

  function runTrace() {
    const guide = state.guides[state.picked];
    const glyph = currentGlyph();
    if (!guide || !glyph) return null;
    const cctx = guide.canvas.getContext('2d', { willReadFrequently: true });
    const pixels = cctx.getImageData(0, 0, guide.canvas.width, guide.canvas.height);
    return Trace.trace(pixels, placementFor(glyph, guide), state.trace);
  }

  function sameContours(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      const ca = a[i];
      const cb = b[i];
      if (!ca || !cb || ca.length !== cb.length) return false;
      for (let j = 0; j < ca.length; j++) {
        if (ca[j].x !== cb[j].x || ca[j].y !== cb[j].y || ca[j].on !== cb[j].on) return false;
      }
    }
    return true;
  }

  function updateTraceCounts(result) {
    const line = $('trace-counts');
    if (!line) return;
    if (!state.guides[state.picked]) { line.textContent = 'Import a picture to trace.'; return; }
    if (!result) { line.textContent = ''; return; }
    line.textContent = 'Paths ' + result.paths + ' · Anchors ' + result.anchors + '.';
  }

  function tracePreviewNow() {
    if (!state.guides[state.picked] || !state.trace.preview) {
      state.tracePreview = null;
      updateTraceCounts(null);
      drawGlyphCanvas();
      return;
    }
    let result = null;
    try { result = runTrace(); } catch (err) { result = null; }
    const glyph = currentGlyph();
    const same = !!(result && glyph && sameContours(glyph.contours, result.contours));
    state.tracePreview = result && result.paths && !same ? { cp: state.picked, contours: result.contours } : null;
    updateTraceCounts(result);
    drawGlyphCanvas();
  }

  function scheduleTracePreview() {
    clearTimeout(traceTimer);
    traceTimer = setTimeout(function () { traceTimer = 0; tracePreviewNow(); }, 140);
  }

  function traceNow() {
    if (!state.guides[state.picked]) {
      flash('Import a picture first: Picture and Image Trace › Import picture…');
      return;
    }
    const glyph = editableGlyph();
    if (!glyph) return;
    let result = null;
    try { result = runTrace(); } catch (err) {
      flash('Trace failed: ' + (err && err.message ? err.message : 'unknown error') + '.', 7000);
      return;
    }
    updateTraceCounts(result);
    if (!result || !result.contours.length) {
      flash('The trace found no dark areas. Change the threshold or the picture.');
      return;
    }
    mutate(function () { glyph.contours = result.contours; });
    state.selected = null;
    state.active = null;
    state.tracePreview = null;
    afterChange();
    flash('Traced ' + result.paths + (result.paths === 1 ? ' path' : ' paths') + ' · ' + result.anchors + ' anchors for ' + charText(state.picked) + '. Trace replaces the outlines; Undo brings them back.', 7000);
  }

  function syncTraceInputs() {
    const t = state.trace;
    const set = function (id, value) { const el = $(id); if (el && el.value !== String(value)) el.value = String(value); };
    set('trace-preset', t.preset);
    set('trace-threshold', t.threshold); $('trace-threshold-out').textContent = String(t.threshold);
    set('trace-paths', t.paths); $('trace-paths-out').textContent = String(t.paths);
    set('trace-corners', t.corners); $('trace-corners-out').textContent = String(t.corners);
    set('trace-noise', t.noise); $('trace-noise-out').textContent = String(t.noise);
    $('trace-snap').checked = !!t.snap;
    $('trace-preview').checked = !!t.preview;
  }

  function updatePictureBlock() {
    const guide = state.guides[state.picked];
    const line = $('picture-line');
    if (line) {
      line.textContent = guide
        ? 'Picture ' + guide.name + ' (' + guide.width + '×' + guide.height + '). It is a guide, never part of the font.'
        : 'No picture in this character. Import a picture to trace over it; the picture is a guide, never part of the font.';
    }
    const btn = $('trace-btn');
    if (btn) btn.disabled = !guide || state.busy;
    const rm = $('picture-remove-btn');
    if (rm) rm.disabled = !guide;
    syncTraceInputs();
    if (!guide) updateTraceCounts(null);
  }

  function traceSettingChanged(key, value) {
    state.trace[key] = value;
    const p = Trace.PRESETS.find(function (x) { return x.id === state.trace.preset; });
    if (p) {
      const base = Trace.presetSettings(p.id);
      const same = base.threshold === state.trace.threshold && base.paths === state.trace.paths &&
        base.corners === state.trace.corners && base.noise === state.trace.noise && base.snap === !!state.trace.snap;
      if (!same) state.trace.preset = 'custom';
    }
    syncTraceInputs();
    scheduleSave();
    scheduleTracePreview();
  }

  // ---- Preview dialog: Tester, Waterfall and Compare (ABDCraft Test tab + Compare) ----

  function defaultSample() {
    return glyphHasOutline(state.picked) ? charText(state.picked) : 'Handgloves';
  }

  function setPreviewStatus(text) {
    const el = $('pv-status');
    if (el) el.textContent = text;
  }

  function setPreviewTab(name) {
    if (['tester', 'waterfall', 'compare'].indexOf(name) < 0) name = 'tester';
    preview.tab = name;
    document.querySelectorAll('[data-pv-tab]').forEach(function (btn) {
      const on = btn.dataset.pvTab === name;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      const pane = $('pv-pane-' + btn.dataset.pvTab);
      if (pane) pane.hidden = !on;
    });
  }

  function openPreview() {
    openDialog('preview-dialog');
    if (preview.text === null) preview.text = defaultSample();
    $('pv-sample').value = preview.text;
    $('pv-size').value = String(preview.size);
    $('pv-size-out').textContent = preview.size + ' pt';
    $('pv-align').value = preview.align;
    $('pv-guides').checked = preview.guides;
    setPreviewTab(preview.tab);
    ensurePreviewFont();
  }

  /* Guide line positions inside one line of text, in CSS pixels from the
   * top of the line box: line-height 1.4, ascent and descent from the
   * project's metrics. */
  function guidePositions(size) {
    const font = state.font;
    const upm = font.unitsPerEm || 1000;
    const em = size;
    const lineH = em * 1.4;
    const asc = Math.max(0, font.ascender || 0) / upm;
    const desc = Math.max(0, -(font.descender || 0)) / upm;
    const half = Math.max(0, (lineH - (asc + desc) * em) / 2);
    const baseline = half + asc * em;
    return {
      baseline: baseline,
      xHeight: baseline - ((font.xHeight || 0) / upm) * em,
      cap: baseline - ((font.capHeight || 0) / upm) * em
    };
  }

  function applyGuides(host, size, on) {
    if (!host) return;
    host.querySelectorAll('.pv-guide').forEach(function (el) { el.remove(); });
    if (!on) return;
    const g = guidePositions(size);
    [['Cap height', g.cap], ['x-height', g.xHeight], ['Baseline', g.baseline]].forEach(function (row) {
      const line = document.createElement('div');
      line.className = 'pv-guide';
      line.setAttribute('data-label', row[0]);
      line.style.top = Math.round(row[1]) + 'px';
      host.appendChild(line);
    });
  }

  /* Build 14: the note under the presets says how much of the chosen sample
   * text (a preset or a script sample) this font has. Typestash's Scripts menu. */
  function renderPreviewPreset(text) {
    const note = $('pv-preset-note');
    if (!note) return;
    const hit = Scripts.match(text);
    const sel = $('pv-script');
    if (sel) sel.value = hit && hit.kind === 'script' ? hit.id : '';
    if (!hit) { note.hidden = true; note.textContent = ''; return; }
    const st = Scripts.textStats(fontCodepoints(), text);
    let msg = (hit.kind === 'script' ? 'Script: ' : 'Preset: ') + hit.label + '. This font has ' + st.have + ' of ' + st.total + ' characters of the sample';
    if (!st.have) msg += '; no character of it is in this font yet.';
    else if (st.missing) msg += ' (' + st.missing + ' missing).';
    else msg += '. Complete.';
    note.textContent = msg;
    note.hidden = false;
  }

  function applyPresetText(text) {
    preview.text = text;
    const sample = $('pv-sample');
    if (sample) sample.value = text;
    renderPreview();
  }

  function renderPreview() {
    const familyCss = preview.family ? '"' + preview.family + '", serif' : 'Georgia, serif';
    const text = preview.text || '';
    const sample = $('pv-sample');
    if (sample && sample.value !== text) sample.value = text;

    // Tester: the sample you type, at one size and alignment.
    const test = $('pv-test-sample');
    if (test) {
      test.textContent = text;
      test.style.fontFamily = familyCss;
      test.style.fontSize = preview.size + 'px';
      test.style.textAlign = preview.align;
      applyGuides(test, preview.size, preview.guides);
    }
    renderPreviewPreset(text);

    // Waterfall: the sample at the ladder of sizes 8 to 120 pt.
    const wf = $('pv-waterfall');
    if (wf) {
      wf.textContent = '';
      LADDER.forEach(function (size) {
        const row = document.createElement('div');
        row.className = 'pv-wf-row';
        const cap = document.createElement('span');
        cap.className = 'pv-wf-size';
        cap.textContent = size + ' pt';
        row.appendChild(cap);
        const line = document.createElement('div');
        line.className = 'pv-wf-line';
        line.style.fontFamily = familyCss;
        line.style.fontSize = size + 'px';
        line.textContent = text;
        row.appendChild(line);
        wf.appendChild(row);
      });
    }

    // Compare: this font against its source font, side by side, with guides.
    const hasSource = !!(preview.sourceFamily && state.source);
    const compare = $('pv-compare');
    const note = $('pv-compare-note');
    if (compare && note) {
      compare.classList.toggle('single', !hasSource);
      const bCol = $('pv-compare-b-col');
      if (bCol) bCol.hidden = !hasSource;
      note.textContent = hasSource
        ? 'This font against its source font (' + ((state.font.source && state.font.source.file) || 'imported font') + '). Guides show the baseline, x-height and cap height of this project.'
        : 'Compare needs a second font. Use Import font… to open a .ttf or .otf font, then Compare puts this font against it.';
      const a = $('pv-compare-a');
      if (a) {
        a.textContent = text;
        a.style.fontFamily = familyCss;
        a.style.fontSize = '36px';
        applyGuides(a, 36, preview.guides);
      }
      const b = $('pv-compare-b');
      if (b) {
        b.textContent = text;
        b.style.fontFamily = hasSource ? '"' + preview.sourceFamily + '", serif' : familyCss;
        b.style.fontSize = '36px';
        applyGuides(b, 36, preview.guides);
      }
    }
  }

  function previewKey() {
    return Model.serializeFont(state.font) + '|' + (state.source ? state.source.key : '') + '|' + state.font.family;
  }

  async function ensurePreviewFont() {
    if (preview.loading) return;
    const key = previewKey();
    if (key === preview.key && preview.family) { renderPreview(); return; }
    preview.loading = true;
    setPreviewStatus('Preparing the font from this project…');
    await new Promise(function (r) { setTimeout(r, 30); });
    try {
      if (typeof FontFace === 'undefined' || !document.fonts) throw new Error('this browser has no FontFace');
      const bytes = TTF.buildTTF(state.font, { source: state.source || undefined });
      preview.counter += 1;
      const family = 'FontCraftPreview' + preview.counter;
      const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      const face = new FontFace(family, copy);
      await face.load();
      document.fonts.add(face);
      if (preview.face) { try { document.fonts.delete(preview.face); } catch (err) { /* old face */ } }
      preview.face = face;
      preview.family = family;

      // The source font for Compare, from the copy kept in this browser.
      preview.sourceFace = null;
      preview.sourceFamily = '';
      if (state.source && state.font.source && state.font.source.key) {
        try {
          const data = await sourceGet(state.font.source.key);
          if (data) {
            const raw = data instanceof Uint8Array ? data : new Uint8Array(data);
            const srcFamily = 'FontCraftSource' + preview.counter;
            const srcFace = new FontFace(srcFamily, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
            await srcFace.load();
            document.fonts.add(srcFace);
            preview.sourceFace = srcFace;
            preview.sourceFamily = srcFamily;
          }
        } catch (err) { /* Compare shows the note instead */ }
      }
      preview.key = key;
      preview.loading = false;
      setPreviewStatus('Preview font ready: ' + bytes.length.toLocaleString('en-US') + ' bytes written from this project.');
      renderPreview();
    } catch (err) {
      preview.loading = false;
      preview.face = null;
      preview.family = '';
      preview.key = '';
      setPreviewStatus('The preview font could not be made: ' + (err && err.message ? err.message : 'unknown error') + '.');
      renderPreview();
    }
  }

  // ---- Spacing and kerning dialog (Build 6) ----

  function spacingOpen() {
    const dlg = $('spacing-dialog');
    return !!(dlg && dlg.open);
  }

  function spacingGlyphOptions() {
    return Object.values(state.font.glyphs)
      .filter(function (g) { return g && g.cp !== null && g.cp !== undefined; })
      .sort(function (a, b) { return a.cp - b.cp; });
  }

  function fillSpacingSelects() {
    const left = $('sp-pair-left');
    const right = $('sp-pair-right');
    if (!left || !right) return;
    const opts = spacingGlyphOptions();
    const prevL = left.value;
    const prevR = right.value;
    [left, right].forEach(function (sel) {
      sel.textContent = '';
      opts.forEach(function (g) {
        const o = document.createElement('option');
        o.value = g.name;
        o.textContent = charText(g.cp) + '  ' + g.name + ' (' + codeLabel(g.cp) + ')';
        sel.appendChild(o);
      });
    });
    if (prevL && state.font.glyphs[prevL]) left.value = prevL;
    if (prevR && state.font.glyphs[prevR]) right.value = prevR;
    if (!left.value && opts.length) left.value = opts[0].name;
    if (!right.value && opts.length) right.value = (opts[1] || opts[0]).name;
  }

  function openSpacing() {
    fillSpacingSelects();
    syncSpacingAuto();
    $('sp-sample').value = spacing.text;
    setSpacingMode(spacing.mode, true);
    openDialog('spacing-dialog');
    ensureSpacingFont();
  }

  /* Auto-spacing help (Build 8): preset buttons show their unit value for
   * this font; the source-advance button is shown only with a source font. */
  function syncSpacingAuto() {
    const upm = state.font.unitsPerEm || 1000;
    const presets = Spacing.bearingPresets(upm);
    presets.forEach(function (p) {
      const btn = $('sp-bear-' + p.id);
      if (!btn) return;
      btn.textContent = p.label + ' (' + p.value + ')';
      btn.title = 'Set the left and the right side bearing to ' + p.value + ' units on every glyph with an outline';
    });
    const hint = $('sp-auto-hint');
    if (hint) {
      hint.textContent = 'Side bearings: ' + presets.map(function (p) { return p.label.toLowerCase() + ' ' + p.value; }).join(', ') +
        ' units (at ' + upm + ' units per em). Each press is one undo step.';
    }
    const src = $('sp-source-advance');
    if (src) src.hidden = !state.source;
  }

  /* One undo step for each auto-spacing action. */
  function autoSpace(kind) {
    const before = Model.serializeFont(state.font);
    let message = '';
    const none = 'No glyphs with an outline yet. Draw a glyph first.';
    if (kind === 'tight' || kind === 'normal' || kind === 'loose') {
      const p = Spacing.bearingPresets(state.font.unitsPerEm || 1000).find(function (x) { return x.id === kind; });
      const r = Spacing.applyBearings(state.font, p.value, p.value);
      if (!r.glyphs) { flash(none); return; }
      message = 'Side bearings set to ' + r.left + ' left and ' + r.right + ' right on ' + r.glyphs + (r.glyphs === 1 ? ' glyph.' : ' glyphs.');
    } else if (kind === 'equal') {
      const r = Spacing.equalSpacing(state.font);
      if (!r.glyphs) { flash(none); return; }
      message = 'Equal side bearings: ' + r.value + ' units left and right on ' + r.glyphs + (r.glyphs === 1 ? ' glyph.' : ' glyphs.');
    } else if (kind === 'source') {
      if (!state.source) { flash('No source font is connected to this project.'); return; }
      const r = Spacing.copySourceAdvances(state.font, state.source);
      if (!r.glyphs) { flash('No glyph in this project matches a glyph in the source font.'); return; }
      message = r.changed
        ? 'Copied the advance width from the source font: ' + r.changed + (r.changed === 1 ? ' glyph changed' : ' glyphs changed') + ' of ' + r.glyphs + '.'
        : 'All ' + r.glyphs + ' matching glyphs already use the source font advance width.';
    } else {
      return;
    }
    if (Model.serializeFont(state.font) !== before) {
      remember(before);
      afterChange();
    } else {
      renderSpacing();
    }
    spacing.last = null;
    if ($('sp-readout')) $('sp-readout').textContent = message;
    flash(message);
  }

  function setSpacingMode(mode, quiet) {
    spacing.mode = mode === 'kern' ? 'kern' : 'space';
    $('sp-mode-space').checked = spacing.mode === 'space';
    $('sp-mode-kern').checked = spacing.mode === 'kern';
    $('sp-pane-kern').hidden = spacing.mode !== 'kern';
    if (!quiet) {
      spacing.last = null;
      $('sp-readout').textContent = SP_HINT;
      renderSpacing();
    }
  }

  function spacingKey() {
    return Model.serializeFont(state.font) + '|' + (state.source ? state.source.key : '') + '|' + state.font.family;
  }

  async function ensureSpacingFont() {
    if (spacing.loading) return;
    const key = spacingKey();
    if (key === spacing.key && spacing.family) { renderSpacing(); return; }
    spacing.loading = true;
    $('sp-status').textContent = 'Preparing the font from this project…';
    await new Promise(function (r) { setTimeout(r, 30); });
    try {
      if (typeof FontFace === 'undefined' || !document.fonts) throw new Error('this browser has no FontFace');
      const bytes = TTF.buildTTF(state.font, { source: state.source || undefined });
      spacing.counter += 1;
      const family = 'FontCraftSpacing' + spacing.counter;
      const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      const face = new FontFace(family, copy);
      await face.load();
      document.fonts.add(face);
      if (spacing.face) { try { document.fonts.delete(spacing.face); } catch (err) { /* old face */ } }
      spacing.face = face;
      spacing.family = family;
      spacing.key = key;
      spacing.loading = false;
      $('sp-status').textContent = 'Font ready: ' + bytes.length.toLocaleString('en-US') + ' bytes written from this project. ' +
        (spacing.mode === 'kern' ? 'Drag a gap between two glyphs to set their kerning.' : 'Drag the gap after a glyph to set its advance width.');
      renderSpacing();
    } catch (err) {
      spacing.loading = false;
      spacing.face = null;
      spacing.family = '';
      spacing.key = '';
      $('sp-status').textContent = 'The spacing font could not be made: ' + (err && err.message ? err.message : 'unknown error') + '.';
      renderSpacing();
    }
  }

  function spacingScale() {
    const upm = state.font.unitsPerEm || 1000;
    const em = SP_SIZE;
    const lineH = em * 1.4;
    const asc = Math.max(0, state.font.ascender || 0) / upm;
    const desc = Math.max(0, -(state.font.descender || 0)) / upm;
    const half = Math.max(0, (lineH - (asc + desc) * em) / 2);
    return { k: em / upm, lineH: lineH, baseline: half + asc * em };
  }

  function fmtSigned(n) {
    return n > 0 ? '+' + n : String(n);
  }

  function spacingReadout(kind, i) {
    const run = Spacing.layout(state.font, Spacing.textCps(spacing.text));
    const item = run.items[i];
    const out = $('sp-readout');
    if (!item || !out) return false;
    if (kind === 'space') {
      out.textContent = charText(item.cp) + ' (' + item.name + ') · advance width ' + item.advance + ' units';
    } else {
      const next = run.items[i + 1];
      if (!next) return false;
      out.textContent = charText(item.cp) + ' ' + charText(next.cp) + ' (' + item.name + ' + ' + next.name + ') · kerning ' + fmtSigned(item.kern) + ' units';
    }
    spacing.last = { kind: kind, i: i };
    return true;
  }

  function renderSpacing() {
    const strip = $('sp-strip');
    if (!strip) return;
    Array.prototype.slice.call(strip.querySelectorAll('.sp-glyph, .sp-gap, .sp-empty')).forEach(function (el) { el.remove(); });
    const run = Spacing.layout(state.font, Spacing.textCps(spacing.text));
    const sc = spacingScale();
    const familyCss = spacing.family ? '"' + spacing.family + '", serif' : 'Georgia, serif';
    strip.style.height = Math.round(sc.lineH) + 'px';
    const base = strip.querySelector('.sp-base');
    if (base) base.style.top = Math.round(sc.baseline) + 'px';
    const wrap = $('sp-strip-wrap');
    const totalPx = (run.width + 120) * sc.k + 40;
    strip.style.width = Math.max(totalPx, (wrap ? wrap.clientWidth : 600) - 34) + 'px';
    const items = run.items;
    items.forEach(function (item, i) {
      const span = document.createElement('span');
      span.className = 'sp-glyph';
      span.style.left = (item.x * sc.k).toFixed(2) + 'px';
      span.style.fontFamily = familyCss;
      span.style.fontSize = SP_SIZE + 'px';
      span.textContent = item.cp === 32 ? '\u00a0' : String.fromCodePoint(item.cp);
      strip.appendChild(span);
      const next = items[i + 1];
      let handle = null;
      if (spacing.mode === 'space') {
        handle = { kind: 'space', x: (item.x + item.advance) * sc.k, label: 'Gap after ' + charText(item.cp) + ': advance width ' + item.advance };
      } else if (next) {
        handle = { kind: 'kern', x: (item.x + item.advance + item.kern / 2) * sc.k, label: 'Gap between ' + charText(item.cp) + ' and ' + charText(next.cp) + ': kerning ' + fmtSigned(item.kern) };
      }
      if (!handle) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sp-gap';
      btn.style.left = handle.x.toFixed(2) + 'px';
      btn.dataset.kind = handle.kind;
      btn.dataset.i = String(i);
      btn.title = handle.label;
      btn.setAttribute('aria-label', handle.label);
      strip.appendChild(btn);
    });
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'hint sp-empty';
      empty.textContent = 'This sample has no glyphs in this font. Type characters that the font has.';
      strip.appendChild(empty);
    }

    // Kerning pair list.
    const host = $('sp-pairs');
    if (host) {
      host.textContent = '';
      const pairs = Array.isArray(state.font.kerning) ? state.font.kerning : [];
      if (!pairs.length) {
        const p = document.createElement('p');
        p.className = 'hint';
        p.textContent = 'No kerning pairs yet. Drag a gap in the strip, or pick two glyphs above and add them.';
        host.appendChild(p);
      }
      pairs.forEach(function (pair) {
        const row = document.createElement('div');
        row.className = 'sp-pair';
        const name = document.createElement('span');
        name.className = 'sp-pair-name';
        const lg = state.font.glyphs[pair.left];
        const rg = state.font.glyphs[pair.right];
        name.textContent = (lg && lg.cp !== null ? charText(lg.cp) : pair.left) + ' ' + (rg && rg.cp !== null ? charText(rg.cp) : pair.right) + '  ·  ' + pair.left + ' + ' + pair.right;
        const val = document.createElement('input');
        val.type = 'number';
        val.className = 'sp-pair-val';
        val.min = String(-Spacing.MAX_VALUE);
        val.max = String(Spacing.MAX_VALUE);
        val.step = '10';
        val.value = String(pair.value);
        val.setAttribute('aria-label', 'Kerning value for ' + pair.left + ' and ' + pair.right);
        val.addEventListener('change', function () {
          const before = Model.serializeFont(state.font);
          Spacing.setKern(state.font, pair.left, pair.right, Number(val.value) || 0);
          if (Model.serializeFont(state.font) !== before) remember(before);
          afterChange();
        });
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'btn sp-pair-del';
        del.textContent = '×';
        del.title = 'Remove the pair ' + pair.left + ' ' + pair.right;
        del.setAttribute('aria-label', del.title);
        del.addEventListener('click', function () {
          const before = Model.serializeFont(state.font);
          Spacing.setKern(state.font, pair.left, pair.right, 0);
          if (Model.serializeFont(state.font) !== before) remember(before);
          afterChange();
        });
        row.appendChild(name);
        row.appendChild(val);
        row.appendChild(del);
        host.appendChild(row);
      });
    }
    // Keep the readout in step with undo, redo and other edits.
    if (spacing.last && !spacingReadout(spacing.last.kind, spacing.last.i)) {
      spacing.last = null;
      $('sp-readout').textContent = SP_HINT;
    }
  }

  function spacingDragStart(e) {
    const btn = e.target && e.target.closest ? e.target.closest('.sp-gap') : null;
    if (!btn || (e.button !== undefined && e.button !== 0)) return;
    const i = Number(btn.dataset.i) || 0;
    const kind = btn.dataset.kind === 'kern' ? 'kern' : 'space';
    const run = Spacing.layout(state.font, Spacing.textCps(spacing.text));
    const item = run.items[i];
    const next = run.items[i + 1];
    if (!item || (kind === 'kern' && !next)) return;
    e.preventDefault();
    spacingDrag = {
      kind: kind, i: i, startX: e.clientX,
      startValue: kind === 'space' ? item.advance : item.kern,
      left: item.name, right: next ? next.name : '', cp: item.cp,
      before: Model.serializeFont(state.font), moved: false
    };
    btn.classList.add('dragging');
    window.addEventListener('pointermove', spacingDragMove);
    window.addEventListener('pointerup', spacingDragEnd);
    window.addEventListener('pointercancel', spacingDragEnd);
    spacingDragMove(e);
  }

  function spacingDragMove(e) {
    if (!spacingDrag) return;
    const dx = Math.round((e.clientX - spacingDrag.startX) / spacingScale().k);
    if (dx === 0 && !spacingDrag.moved) { spacingReadout(spacingDrag.kind, spacingDrag.i); return; }
    spacingDrag.moved = true;
    if (spacingDrag.kind === 'space') {
      Model.setAdvance(state.font, spacingDrag.cp, clamp(spacingDrag.startValue + dx, 0, Model.LIMITS.advance));
    } else {
      Spacing.setKern(state.font, spacingDrag.left, spacingDrag.right, spacingDrag.startValue + dx);
    }
    renderSpacing();
    const again = $('sp-strip').querySelector('.sp-gap[data-i="' + spacingDrag.i + '"][data-kind="' + spacingDrag.kind + '"]');
    if (again) again.classList.add('dragging');
    spacingReadout(spacingDrag.kind, spacingDrag.i);
  }

  function spacingDragEnd() {
    window.removeEventListener('pointermove', spacingDragMove);
    window.removeEventListener('pointerup', spacingDragEnd);
    window.removeEventListener('pointercancel', spacingDragEnd);
    if (!spacingDrag) return;
    const drag = spacingDrag;
    spacingDrag = null;
    if (drag.moved && Model.serializeFont(state.font) !== drag.before) {
      remember(drag.before);
      afterChange();
    } else {
      renderSpacing();
    }
  }

  function spacingKeydown(e) {
    const btn = e.target && e.target.closest ? e.target.closest('.sp-gap') : null;
    if (!btn) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const step = (e.shiftKey ? 1 : 10) * (e.key === 'ArrowRight' ? 1 : -1);
    const kind = btn.dataset.kind === 'kern' ? 'kern' : 'space';
    const i = Number(btn.dataset.i) || 0;
    const run = Spacing.layout(state.font, Spacing.textCps(spacing.text));
    const item = run.items[i];
    const next = run.items[i + 1];
    if (!item || (kind === 'kern' && !next)) return;
    const before = Model.serializeFont(state.font);
    if (kind === 'space') Model.setAdvance(state.font, item.cp, clamp(item.advance + step, 0, Model.LIMITS.advance));
    else Spacing.setKern(state.font, item.name, next.name, item.kern + step);
    if (Model.serializeFont(state.font) !== before) {
      remember(before);
      afterChange();
      const again = $('sp-strip') ? $('sp-strip').querySelector('.sp-gap[data-i="' + i + '"][data-kind="' + kind + '"]') : null;
      if (again) again.focus();
      spacingReadout(kind, i);
    }
  }

  function addSpacingPair() {
    const left = $('sp-pair-left').value;
    const right = $('sp-pair-right').value;
    const value = Number($('sp-pair-value').value) || 0;
    if (!left || !right) return;
    if (value === 0) { flash('Type a kerning value that is not 0.'); return; }
    const before = Model.serializeFont(state.font);
    const set = Spacing.setKern(state.font, left, right, value);
    if (set === null) { flash('That pair cannot be added (unknown glyph, or the pair list is full).'); return; }
    if (Model.serializeFont(state.font) !== before) { remember(before); afterChange(); }
    spacing.last = null;
    $('sp-readout').textContent = left + ' + ' + right + ' · kerning ' + fmtSigned(set) + ' units';
  }

  // ---- geometry helpers ----

  function mapUnit(x, y) {
    return { x: view.originX + x * view.scale, y: view.baselineY - y * view.scale };
  }

  /* ---- Build 11: snapping (Shift's Snap to metrics and points) ---- */

  /* The other on-curve points of the glyph, as snap targets. */
  function onCurvePoints(glyph, skipContour, skipNode) {
    const out = [];
    glyph.contours.forEach(function (nodes, c) {
      nodes.forEach(function (n, i) {
        if (!n.on) return;
        if (c === skipContour && i === skipNode) return;
        out.push({ x: n.x, y: n.y });
      });
    });
    return out;
  }

  /* Snap (x, y) to the metric lines and the other on-curve points, within
   * Snap.SNAP_PX screen pixels. off = true (Alt, Ctrl or Cmd held) skips
   * snapping. Returns the Snap.snapPoint result, or null when off. */
  function snapNode(glyph, contourIndex, nodeIndex, x, y, off) {
    if (off || !Snap) return null;
    return Snap.snapPoint(x, y, {
      metrics: Snap.metricLines(state.font),
      points: onCurvePoints(glyph, contourIndex, nodeIndex),
      threshold: Snap.pxToUnits(Snap.SNAP_PX, view.scale)
    });
  }

  function snapGuideOf(res) {
    if (!res || (!res.guideX && !res.guideY)) return null;
    return { guideX: res.guideX, guideY: res.guideY };
  }

  function eventPoint(e) {
    const canvas = $('glyph-canvas');
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const ux = (px - view.originX) / view.scale;
    const uy = (view.baselineY - py) / view.scale;
    const lo = -Model.LIMITS.coordinate;
    const hi = Model.LIMITS.coordinate;
    return {
      x: clamp(Math.round(ux), lo, hi),
      y: clamp(Math.round(uy), lo, hi),
      px: px,
      py: py
    };
  }

  function hitNode(px, py) {
    const glyph = currentGlyph();
    if (!glyph) return null;
    let best = null;
    let bestD = NODE_HIT_PX;
    for (let c = glyph.contours.length - 1; c >= 0; c--) {
      const nodes = glyph.contours[c];
      for (let i = nodes.length - 1; i >= 0; i--) {
        const p = mapUnit(nodes[i].x, nodes[i].y);
        const d = Math.hypot(px - p.x, py - p.y);
        if (d <= bestD) {
          bestD = d;
          best = { contour: c, node: i };
        }
      }
    }
    return best;
  }

  function pointInPolygon(x, y, nodes) {
    let inside = false;
    for (let i = 0, j = nodes.length - 1; i < nodes.length; j = i++) {
      const xi = nodes[i].x;
      const yi = nodes[i].y;
      const xj = nodes[j].x;
      const yj = nodes[j].y;
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function hitContour(px, py) {
    const glyph = currentGlyph();
    if (!glyph) return -1;
    const ux = (px - view.originX) / view.scale;
    const uy = (view.baselineY - py) / view.scale;
    for (let c = glyph.contours.length - 1; c >= 0; c--) {
      const nodes = glyph.contours[c];
      if (nodes.length < 3) continue;
      if (pointInPolygon(ux, uy, nodes)) return c;
    }
    return -1;
  }

  /* The shape under the pointer for the Select tool: an anchor (the diamond
   * in the middle of a shape) first, then the inside of a shape. -1 when
   * there is none. */
  function hitShape(px, py) {
    const glyph = currentGlyph();
    if (!glyph) return -1;
    let best = -1;
    let bestD = SHAPE_HIT_PX;
    for (let c = glyph.contours.length - 1; c >= 0; c--) {
      const a = Curve.anchorOf(glyph.contours[c]);
      if (!a) continue;
      const p = mapUnit(a.x, a.y);
      const d = Math.hypot(px - p.x, py - p.y);
      if (d <= bestD) {
        bestD = d;
        best = c;
      }
    }
    if (best >= 0) return best;
    return hitContour(px, py);
  }

  // ---- centre desk: canvas ----

  function traceContour(ctx, nodes, map) {
    const n = nodes.length;
    if (!n) return;
    const pts = nodes.map(function (nd) { return map(nd.x, nd.y); });
    let startIdx = -1;
    for (let i = 0; i < n; i++) {
      if (nodes[i].on) { startIdx = i; break; }
    }
    let start;
    if (startIdx >= 0) {
      start = pts[startIdx];
    } else {
      start = { x: (pts[n - 1].x + pts[0].x) / 2, y: (pts[n - 1].y + pts[0].y) / 2 };
      startIdx = 0;
    }
    ctx.moveTo(start.x, start.y);
    let ctrl = null;
    for (let k = 1; k <= n; k++) {
      const i = (startIdx + k) % n;
      const p = pts[i];
      if (nodes[i].on) {
        if (ctrl) {
          ctx.quadraticCurveTo(ctrl.x, ctrl.y, p.x, p.y);
          ctrl = null;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      } else {
        if (ctrl) {
          const mx = (ctrl.x + p.x) / 2;
          const my = (ctrl.y + p.y) / 2;
          ctx.quadraticCurveTo(ctrl.x, ctrl.y, mx, my);
        }
        ctrl = p;
      }
    }
    if (ctrl) ctx.quadraticCurveTo(ctrl.x, ctrl.y, start.x, start.y);
    ctx.closePath();
  }

  function requestDraw() {
    if (drawQueued) return;
    drawQueued = true;
    requestAnimationFrame(function () {
      drawQueued = false;
      drawGlyphCanvas();
    });
  }

  function drawGlyphCanvas() {
    const canvas = $('glyph-canvas');
    const frame = $('frame');
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const cssW = Math.max(300, frame.clientWidth);
    const cssH = Math.max(300, frame.clientHeight);
    const pxW = Math.round(cssW * dpr);
    const pxH = Math.round(cssH * dpr);
    if (canvas.width !== pxW) canvas.width = pxW;
    if (canvas.height !== pxH) canvas.height = pxH;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // One CSS pixel lines land on whole device pixels: crisp on 1x and 2x
    // screens alike (Build 23 hi-res scaling).
    const crisp = function (v) {
      const w = Math.max(1, Math.round(dpr));
      return (Math.round(v * dpr) + (w % 2 ? 0.5 : 0)) / dpr;
    };

    const col = theme();
    const font = state.font;
    const VIEW = viewBox();
    const glyph = currentGlyph();
    const ch = String.fromCodePoint(state.picked);

    const pad = 22;
    const lay = View.layout(VIEW, cssW, cssH, state.zoom, pan, pad);
    const scale = lay.scale;
    const boxW = lay.width;
    const boxH = lay.height;
    const left = lay.left;
    const top = lay.top;
    const originX = lay.originX;
    const baselineY = lay.baselineY;
    view.scale = scale;
    view.originX = originX;
    view.baselineY = baselineY;
    syncChrome();
    const X = function (u) { return originX + u * scale; };
    const Y = function (v) { return baselineY - v * scale; };
    const map = function (u, v) { return { x: X(u), y: Y(v) }; };

    // Paper.
    roundRect(ctx, left, top, boxW, boxH, 12);
    ctx.fillStyle = col.paper;
    ctx.fill();
    ctx.strokeStyle = col.line;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.save();
    roundRect(ctx, left, top, boxW, boxH, 12);
    ctx.clip();

    // Grid reference: a faint font-unit grid behind the outlines (View › Grid reference).
    if (state.showGrid) {
      const grid = View.gridStep(font.unitsPerEm || 1000);
      const cellPx = grid.step * scale;
      const majorPx = grid.major * scale;
      const drawGrid = function (step, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = col.line;
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        ctx.beginPath();
        for (let gx = Math.ceil(VIEW.xMin / step) * step; gx <= VIEW.xMax; gx += step) {
          const px = crisp(X(gx));
          ctx.moveTo(px, top);
          ctx.lineTo(px, top + boxH);
        }
        for (let gy = Math.ceil(VIEW.yMin / step) * step; gy <= VIEW.yMax; gy += step) {
          const py = crisp(Y(gy));
          ctx.moveTo(left, py);
          ctx.lineTo(left + boxW, py);
        }
        ctx.stroke();
        ctx.restore();
      };
      if (cellPx >= 9) drawGrid(grid.step, 0.4);
      if (majorPx >= 6) drawGrid(grid.major, 0.85);
    }

    // Horizontal metric lines.
    const rows = [
      ['Ascender', font.ascender, false],
      ['Cap height', font.capHeight, false],
      ['x-height', font.xHeight, false],
      ['Baseline', 0, true],
      ['Descender', font.descender, false]
    ];
    const lineEnd = left + boxW - Math.max(92, 104 * Math.min(1, scale * 1.6));
    ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (const row of rows) {
      const ly = Y(row[1]);
      const lyc = crisp(ly);
      ctx.beginPath();
      ctx.setLineDash(row[2] ? [] : [4, 4]);
      ctx.strokeStyle = row[2] ? col.fg : col.line;
      ctx.lineWidth = row[2] ? 1.25 : 1;
      ctx.moveTo(left + 12, lyc);
      ctx.lineTo(lineEnd, lyc);
      ctx.stroke();
      ctx.fillStyle = col.muted;
      ctx.fillText(row[0] + ' ' + row[1], left + boxW - 8, ly);
    }

    // Vertical lines: origin and advance width.
    const vTop = Y(VIEW.yMax);
    const vBottom = Y(VIEW.yMin);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = col.line;
    ctx.beginPath();
    ctx.moveTo(crisp(X(0)), vTop);
    ctx.lineTo(crisp(X(0)), vBottom);
    ctx.stroke();

    if (glyph) {
      const ax = crisp(X(glyph.advance));
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = col.accent;
      ctx.beginPath();
      ctx.moveTo(ax, vTop);
      ctx.lineTo(ax, vBottom);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col.accent;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const label = 'Advance ' + glyph.advance;
      const nearRight = ax + ctx.measureText(label).width + 10 > left + boxW;
      ctx.textAlign = nearRight ? 'right' : 'left';
      ctx.fillText(label, nearRight ? ax - 6 : ax + 6, top + 10);
    }

    // The picked character, faint, while the glyph has no outline yet.
    if (glyph && !glyph.contours.length) {
      ctx.setLineDash([]);
      ctx.save();
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = col.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const boxMidX = X(Math.max(200, glyph.advance / 2));
      const boxMidY = Y(font.capHeight / 2);
      ctx.font = '600 ' + Math.round(boxH * 0.42) + 'px Georgia, "Times New Roman", serif';
      ctx.fillText(ch, boxMidX, boxMidY);
      ctx.restore();
    }

    // The guide picture of this character (never part of the font).
    const guide = state.guides[state.picked];
    if (guide && guide.canvas && glyph) {
      const place = placementFor(glyph, guide);
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(guide.canvas, X(place.x), Y(place.y + place.height), place.width * scale, place.height * scale);
      ctx.restore();
    }

    // Image Trace preview: the traced outlines, dashed in the accent colour.
    if (state.tracePreview && state.tracePreview.cp === state.picked) {
      ctx.save();
      ctx.beginPath();
      for (const nodes of state.tracePreview.contours) traceContour(ctx, nodes, map);
      ctx.fillStyle = col.accent;
      ctx.globalAlpha = 0.14;
      ctx.fill('nonzero');
      ctx.globalAlpha = 1;
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = col.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Built-in reference font: a faint ghost of the picked character behind
    // the outlines (Default fonts… › Reference).
    if (glyph && ref.sfnt) {
      const k = (font.unitsPerEm || 1000) / (ref.sfnt.unitsPerEm || 1000);
      const rgid = ref.sfnt.hasCp(state.picked) ? ref.sfnt.gidForCp(state.picked) : 0;
      const rcontours = rgid ? ref.sfnt.contours(rgid) : [];
      if (rcontours.length) {
        const rmap = function (u, v) { return map(u * k, v * k); };
        ctx.save();
        ctx.beginPath();
        for (const nodes of rcontours) traceContour(ctx, nodes, rmap);
        ctx.fillStyle = col.accent;
        ctx.globalAlpha = 0.16;
        ctx.fill('nonzero');
        ctx.globalAlpha = 0.75;
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = col.accent;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = col.accent;
        ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('Reference: ' + Builtin.label(ref.entry), left + 12, top + 10);
        ctx.restore();
      }
    }

    // The outlines of the glyph.
    if (glyph && glyph.contours.length) {
      ctx.save();
      ctx.beginPath();
      for (const nodes of glyph.contours) traceContour(ctx, nodes, map);
      ctx.fillStyle = col.fg;
      ctx.fill('nonzero');
      ctx.strokeStyle = col.fg;
      ctx.lineWidth = 1.25;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // The picked shape: a soft accent wash and a dashed outline around it.
    if (glyph && state.selectedShape != null && glyph.contours[state.selectedShape]) {
      ctx.save();
      ctx.beginPath();
      traceContour(ctx, glyph.contours[state.selectedShape], map);
      ctx.fillStyle = col.accent;
      ctx.globalAlpha = 0.12;
      ctx.fill('nonzero');
      ctx.globalAlpha = 1;
      ctx.setLineDash([6, 3]);
      ctx.strokeStyle = col.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Shape preview while dragging.
    if (gesture && gesture.kind === 'shape') {
      const px = X(Math.min(gesture.x0, gesture.x1));
      const py = Y(Math.max(gesture.y0, gesture.y1));
      const w = Math.abs(X(gesture.x1) - X(gesture.x0));
      const h = Math.abs(Y(gesture.y1) - Y(gesture.y0));
      ctx.save();
      ctx.beginPath();
      if (state.shape === 'ellipse') ctx.ellipse(px + w / 2, py + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      else ctx.rect(px, py, w, h);
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = col.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Pen previews: the closing hint, the next segment and a pulled handle.
    ctx.setLineDash([]);
    if ((state.tool === 'pen' || state.tool === 'curve') && state.active != null && glyph) {
      const contour = glyph.contours[state.active];
      if (contour && contour.length) {
        const first = contour[0];
        const last = contour[contour.length - 1];
        const fp = map(first.x, first.y);
        const lp = map(last.x, last.y);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = col.accent;
        ctx.lineWidth = 1.25;
        if (contour.length >= 2) {
          ctx.beginPath();
          ctx.moveTo(lp.x, lp.y);
          ctx.lineTo(fp.x, fp.y);
          ctx.stroke();
        }
        if (hover) {
          const hp = map(hover.x, hover.y);
          ctx.beginPath();
          ctx.moveTo(lp.x, lp.y);
          ctx.lineTo(hp.x, hp.y);
          ctx.stroke();
        }
        if (contour.length >= 2) {
          ctx.beginPath();
          ctx.setLineDash([]);
          ctx.strokeStyle = col.accent;
          ctx.lineWidth = 1.5;
          ctx.arc(fp.x, fp.y, 8, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    if (gesture && gesture.kind === 'pen' && gesture.ctrl && glyph) {
      const contour = glyph.contours[gesture.contour];
      const node = contour && contour[gesture.node];
      if (node) {
        const np = map(node.x, node.y);
        const cp = map(gesture.ctrl.x, gesture.ctrl.y);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = col.accent;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(np.x, np.y);
        ctx.lineTo(cp.x, cp.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = col.paper;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Handle lines: an off-curve control joins its on-curve neighbours.
    if (glyph) {
      ctx.save();
      ctx.setLineDash([]);
      ctx.strokeStyle = col.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      for (let c = 0; c < glyph.contours.length; c++) {
        const nodes = glyph.contours[c];
        const n = nodes.length;
        for (let i = 0; i < n; i++) {
          if (nodes[i].on) continue;
          const p = map(nodes[i].x, nodes[i].y);
          const prev = nodes[(i - 1 + n) % n];
          const next = nodes[(i + 1) % n];
          if (prev && prev.on) {
            const q = map(prev.x, prev.y);
            ctx.beginPath();
            ctx.moveTo(q.x, q.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
          if (next && next.on) {
            const q = map(next.x, next.y);
            ctx.beginPath();
            ctx.moveTo(q.x, q.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    // Shape anchors: one diamond in the middle of each outline; drag it (or
    // the inside of the shape) in the Select tool to move the whole shape.
    if (glyph && state.tool === 'select') {
      for (let c = 0; c < glyph.contours.length; c++) {
        const a = Curve.anchorOf(glyph.contours[c]);
        if (!a) continue;
        const p = map(a.x, a.y);
        const pickedShape = state.selectedShape === c;
        const r = pickedShape ? 6.5 : 5;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - r);
        ctx.lineTo(p.x + r, p.y);
        ctx.lineTo(p.x, p.y + r);
        ctx.lineTo(p.x - r, p.y);
        ctx.closePath();
        ctx.fillStyle = pickedShape ? col.accent : col.paper;
        ctx.strokeStyle = col.accent;
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Points of every outline. A point that rests exactly on a metric line
    // gets a soft halo; the first point of each outline has a small dot.
    if (glyph) {
      const metricsList = Snap ? Snap.metricLines(state.font) : [];
      for (let c = 0; c < glyph.contours.length; c++) {
        const nodes = glyph.contours[c];
        let firstOn = -1;
        for (let k = 0; k < nodes.length; k++) {
          if (nodes[k].on) { firstOn = k; break; }
        }
        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i];
          const p = map(node.x, node.y);
          const picked = state.selected && state.selected.contour === c && state.selected.node === i;
          ctx.save();
          ctx.lineWidth = 1.5;
          if (node.on) {
            if (Snap && Snap.metricAt(node.y, metricsList)) {
              ctx.beginPath();
              ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
              ctx.fillStyle = col.accent;
              ctx.globalAlpha = 0.16;
              ctx.fill();
              ctx.globalAlpha = 1;
            }
            const s = picked ? 8 : 6;
            ctx.fillStyle = picked ? col.accent : col.paper;
            ctx.strokeStyle = col.accent;
            ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
            ctx.strokeRect(p.x - s / 2, p.y - s / 2, s, s);
            if (i === firstOn && !picked) {
              ctx.beginPath();
              ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
              ctx.fillStyle = col.accent;
              ctx.fill();
            }
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, picked ? 4.5 : 3.5, 0, Math.PI * 2);
            ctx.fillStyle = picked ? col.accent : col.paper;
            ctx.strokeStyle = picked ? col.accent : col.muted;
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    // Snap guides: the metric line or the other point a dragged or placed
    // point lines up with (Shift's snap guides).
    if (snapGuides) {
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = col.accent;
      ctx.lineWidth = 1;
      ctx.fillStyle = col.accent;
      ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
      if (snapGuides.guideX) {
        const gx = crisp(X(snapGuides.guideX.value));
        ctx.beginPath();
        ctx.moveTo(gx, vTop);
        ctx.lineTo(gx, vBottom);
        ctx.stroke();
        const label = snapGuides.guideX.name ? snapGuides.guideX.name + ' ' + snapGuides.guideX.value : 'x ' + snapGuides.guideX.value;
        const right = gx + 8 + ctx.measureText(label).width > left + boxW;
        ctx.textAlign = right ? 'right' : 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(label, right ? gx - 6 : gx + 6, top + 28);
      }
      if (snapGuides.guideY) {
        const gy = crisp(Y(snapGuides.guideY.value));
        ctx.beginPath();
        ctx.moveTo(left + 12, gy);
        ctx.lineTo(lineEnd, gy);
        ctx.stroke();
        const label = snapGuides.guideY.name ? snapGuides.guideY.name + ' ' + snapGuides.guideY.value : 'y ' + snapGuides.guideY.value;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(label, left + 16, gy - 3);
      }
      ctx.restore();
    }

    // Hint line.
    let hint = '';
    if (!glyph) hint = 'This character is not in the font yet. Use + Character to add it.';
    else if (state.tool === 'pen') {
      hint = state.active == null
        ? 'Pen: click to add a point. Drag to pull a curve handle. Click the first point to close.'
        : 'Click the first point to close · Enter closes · Esc drops this shape.';
    } else if (state.tool === 'curve') {
      hint = state.active == null
        ? 'Curve: click to place a smooth point. Click the first point to close.'
        : 'Click the first point to close · Enter closes · Esc drops this shape.';
    }
    if (hint) {
      ctx.fillStyle = col.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(hint, left + 12, Y(font.descender - 100) - 18);
    }

    ctx.restore();
  }

  // ---- tools ----

  function leavePen() {
    if ((state.tool !== 'pen' && state.tool !== 'curve') || state.active == null) return;
    const glyph = currentGlyph();
    if (glyph && glyph.contours[state.active] && glyph.contours[state.active].length < 2) {
      mutate(function () { glyph.contours.splice(state.active, 1); });
    }
    state.active = null;
    state.selected = null;
    hover = null;
  }

  function setTool(name) {
    if (TOOLS.indexOf(name) < 0 || state.tool === name) return;
    leavePen();
    state.tool = name;
    state.selected = null;
    state.selectedShape = null;
    syncOutlinePick();
    hover = null;
    gesture = null;
    updateRibbon();
    drawGlyphCanvas();
    scheduleSave();
  }

  function setShape(name) {
    if (SHAPES.indexOf(name) < 0) return;
    state.shape = name;
    updateRibbon();
    drawGlyphCanvas();
    scheduleSave();
  }

  function capturePointer(canvas, e) {
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* no capture */ }
  }

  function onPointerDown(e) {
    const canvas = $('glyph-canvas');
    // Pan: hold Space and drag, or drag with the middle button.
    if (e.button === 1 || (e.button === 0 && spaceDown)) {
      e.preventDefault();
      gesture = { kind: 'pan', startPx: e.clientX, startPy: e.clientY, pan: { x: pan.x, y: pan.y } };
      capturePointer(canvas, e);
      canvas.style.cursor = 'grabbing';
      return;
    }
    if (e.button !== 0) return;
    const glyph = editableGlyph();
    if (!glyph) return;
    const pt = eventPoint(e);

    if (state.tool === 'select') {
      const hit = hitNode(pt.px, pt.py);
      if (hit) {
        state.selected = hit;
        state.selectedShape = hit.contour;
        gesture = { kind: 'node', contour: hit.contour, node: hit.node, before: Model.serializeFont(state.font) };
        capturePointer(canvas, e);
      } else {
        const shapeHit = hitShape(pt.px, pt.py);
        if (shapeHit >= 0) {
          state.selected = null;
          state.selectedShape = shapeHit;
          gesture = {
            kind: 'shape',
            move: true,
            contour: shapeHit,
            startX: pt.x,
            startY: pt.y,
            dx: 0,
            dy: 0,
            nodes: glyph.contours[shapeHit].map(function (n) { return { x: n.x, y: n.y, on: n.on !== false }; }),
            before: Model.serializeFont(state.font)
          };
          capturePointer(canvas, e);
        } else {
          state.selected = null;
          state.selectedShape = null;
        }
      }
      syncOutlinePick();
      drawGlyphCanvas();
      return;
    }

    if (state.tool === 'pen') {
      if (state.active != null) {
        const contour = glyph.contours[state.active];
        if (!contour) {
          state.active = null;
        } else if (contour.length >= 2) {
          const fp = mapUnit(contour[0].x, contour[0].y);
          if (Math.hypot(pt.px - fp.x, pt.py - fp.y) <= CLOSE_HIT_PX) {
            state.active = null;
            state.selected = null;
            hover = null;
            refresh();
            scheduleSave();
            return;
          }
        }
      }
      const before = Model.serializeFont(state.font);
      if (state.active == null) {
        if (glyph.contours.length >= Model.LIMITS.contours) {
          flash('This glyph already has the most shapes it can hold.');
          return;
        }
        glyph.contours.push([]);
        state.active = glyph.contours.length - 1;
      }
      const contour = glyph.contours[state.active];
      if (contour.length >= Model.LIMITS.nodesPerContour) {
        flash('This shape already has the most points it can hold.');
        return;
      }
      const penSnap = snapNode(glyph, null, -1, pt.x, pt.y, e.altKey || e.ctrlKey || e.metaKey);
      contour.push({ x: penSnap ? penSnap.x : pt.x, y: penSnap ? penSnap.y : pt.y, on: true });
      snapGuides = snapGuideOf(penSnap);
      state.selected = { contour: state.active, node: contour.length - 1 };
      gesture = {
        kind: 'pen',
        contour: state.active,
        node: contour.length - 1,
        startPx: pt.px,
        startPy: pt.py,
        moved: false,
        ctrl: null,
        before: before
      };
      capturePointer(canvas, e);
      updateStatusNow();
      drawGlyphCanvas();
      return;
    }

    if (state.tool === 'curve') {
      if (state.active != null) {
        const contour = glyph.contours[state.active];
        if (!contour) {
          state.active = null;
        } else if (contour.length >= 2) {
          const firstOn = contour.find(function (n) { return n.on; }) || contour[0];
          const fp = mapUnit(firstOn.x, firstOn.y);
          if (Math.hypot(pt.px - fp.x, pt.py - fp.y) <= CLOSE_HIT_PX) {
            state.active = null;
            state.selected = null;
            hover = null;
            refresh();
            scheduleSave();
            return;
          }
        }
      }
      const before = Model.serializeFont(state.font);
      if (state.active == null) {
        if (glyph.contours.length >= Model.LIMITS.contours) {
          flash('This glyph already has the most shapes it can hold.');
          return;
        }
        glyph.contours.push([]);
        state.active = glyph.contours.length - 1;
      }
      const contour = glyph.contours[state.active];
      const anchors = contour.filter(function (n) { return n.on; }).map(function (n) { return { x: n.x, y: n.y }; });
      if (anchors.length >= Model.LIMITS.nodesPerContour) {
        flash('This shape already has the most points it can hold.');
        return;
      }
      const curveSnap = snapNode(glyph, null, -1, pt.x, pt.y, e.altKey || e.ctrlKey || e.metaKey);
      const cx = curveSnap ? curveSnap.x : pt.x;
      const cy = curveSnap ? curveSnap.y : pt.y;
      snapGuides = snapGuideOf(curveSnap);
      anchors.push({ x: cx, y: cy });
      const next = Curve.smoothContour(anchors);
      if (next.length > Model.LIMITS.nodesPerContour) {
        flash('This shape already has the most points it can hold.');
        return;
      }
      glyph.contours[state.active] = next;
      const added = next.findIndex(function (n) { return n.on && n.x === cx && n.y === cy; });
      state.selected = added >= 0 ? { contour: state.active, node: added } : null;
      hover = null;
      if (Model.serializeFont(state.font) !== before) remember(before);
      afterChange();
      return;
    }

    if (state.tool === 'add') {
      const maxDist = NODE_HIT_PX / Math.max(0.0001, view.scale);
      let found = null;
      for (let c = glyph.contours.length - 1; c >= 0 && !found; c--) {
        const nml = Curve.normalize(glyph.contours[c]);
        const near = Curve.nearestPoint(nml, pt.x, pt.y, maxDist);
        if (near) found = { contour: c, nml: nml, near: near };
      }
      if (!found) return;
      const next = Curve.addPoint(found.nml, found.near.seg, found.near.t);
      if (next.length > Model.LIMITS.nodesPerContour) {
        flash('This shape already has the most points it can hold.');
        return;
      }
      mutate(function () { glyph.contours[found.contour] = next; });
      let idx = 0;
      let bestD = Infinity;
      next.forEach(function (n, i) {
        const d = Math.hypot(n.x - found.near.x, n.y - found.near.y);
        if (d < bestD) { bestD = d; idx = i; }
      });
      state.selected = { contour: found.contour, node: idx };
      state.active = null;
      afterChange();
      flash('Added a point at ' + Math.round(found.near.x) + ', ' + Math.round(found.near.y) + '.');
      return;
    }

    if (state.tool === 'delete') {
      const hit = hitNode(pt.px, pt.py);
      if (!hit) return;
      const contour = glyph.contours[hit.contour];
      if (!contour) return;
      const next = Curve.deletePoint(contour, hit.node);
      mutate(function () {
        if (next.length < 2) glyph.contours.splice(hit.contour, 1);
        else glyph.contours[hit.contour] = next;
      });
      state.selected = null;
      state.active = null;
      afterChange();
      flash('Removed a point.');
      return;
    }

    if (state.tool === 'convert') {
      const hit = hitNode(pt.px, pt.py);
      if (!hit) return;
      const contour = glyph.contours[hit.contour];
      const node = contour && contour[hit.node];
      if (!node) return;
      if (!node.on) {
        flash('Convert changes an on-curve point (a square). Pick a square point.');
        return;
      }
      const nml = Curve.normalize(contour);
      let idx = -1;
      for (let i = 0; i < nml.length; i++) {
        if (nml[i].on && nml[i].x === node.x && nml[i].y === node.y) { idx = i; break; }
      }
      if (idx < 0) return;
      const res = Curve.togglePoint(nml, idx);
      mutate(function () { glyph.contours[hit.contour] = res.nodes; });
      state.selected = null;
      state.active = null;
      afterChange();
      flash(res.kind === 'smooth' ? 'Point is smooth: two mirrored handles.' : 'Point is a corner: its handles are gone.');
      return;
    }

    if (state.tool === 'shape') {
      gesture = {
        kind: 'shape',
        x0: pt.x,
        y0: pt.y,
        x1: pt.x,
        y1: pt.y,
        before: Model.serializeFont(state.font)
      };
      capturePointer(canvas, e);
      drawGlyphCanvas();
      return;
    }

    if (state.tool === 'erase') {
      const hit = hitNode(pt.px, pt.py);
      if (hit) {
        mutate(function () {
          const contour = glyph.contours[hit.contour];
          contour.splice(hit.node, 1);
          if (!contour.length) glyph.contours.splice(hit.contour, 1);
        });
        state.active = null;
        state.selected = null;
        afterChange();
        return;
      }
      const index = hitContour(pt.px, pt.py);
      if (index >= 0) {
        mutate(function () { glyph.contours.splice(index, 1); });
        state.active = null;
        state.selected = null;
        afterChange();
      }
    }
  }

  function onPointerMove(e) {
    if (gesture && gesture.kind === 'pan') {
      pan = View.panBy(gesture.pan, e.clientX - gesture.startPx, e.clientY - gesture.startPy, view.scale);
      requestDraw();
      return;
    }
    const glyph = currentGlyph();
    if (!glyph) return;
    const pt = eventPoint(e);
    if (gesture) {
      if (gesture.kind === 'node') {
        const contour = glyph.contours[gesture.contour];
        const node = contour && contour[gesture.node];
        if (node) {
          const res = snapNode(glyph, gesture.contour, gesture.node, pt.x, pt.y, e.altKey || e.ctrlKey || e.metaKey);
          const lim = Model.LIMITS.coordinate;
          const tx = clamp(res ? res.x : pt.x, -lim, lim);
          const ty = clamp(res ? res.y : pt.y, -lim, lim);
          // movePoint: a smooth point takes its handles along; a handle
          // keeps its smooth anchor's other handle opposite.
          const next = Curve.movePoint(contour, gesture.node, tx, ty);
          for (const n of next) {
            n.x = clamp(n.x, -lim, lim);
            n.y = clamp(n.y, -lim, lim);
          }
          glyph.contours[gesture.contour] = next;
          snapGuides = snapGuideOf(res);
        }
        requestDraw();
      } else if (gesture.kind === 'shape') {
        gesture.x1 = pt.x;
        gesture.y1 = pt.y;
        const nodes = gesture.move ? glyph.contours[gesture.contour] : null;
        if (nodes) {
          const lim = Model.LIMITS.coordinate;
          let dx = Math.round(pt.x - gesture.startX);
          let dy = Math.round(pt.y - gesture.startY);
          let xLo = -Infinity;
          let xHi = Infinity;
          let yLo = -Infinity;
          let yHi = Infinity;
          for (const n of gesture.nodes) {
            xLo = Math.max(xLo, -lim - n.x);
            xHi = Math.min(xHi, lim - n.x);
            yLo = Math.max(yLo, -lim - n.y);
            yHi = Math.min(yHi, lim - n.y);
          }
          dx = clamp(dx, xLo, xHi);
          dy = clamp(dy, yLo, yHi);
          nodes.forEach(function (n, i) {
            n.x = gesture.nodes[i].x + dx;
            n.y = gesture.nodes[i].y + dy;
          });
          gesture.dx = dx;
          gesture.dy = dy;
        }
        requestDraw();
      } else if (gesture.kind === 'pen') {
        if (!gesture.moved && Math.hypot(pt.px - gesture.startPx, pt.py - gesture.startPy) > 6) {
          gesture.moved = true;
        }
        if (gesture.moved) {
          const res = snapNode(glyph, gesture.contour, gesture.node, pt.x, pt.y, e.altKey || e.ctrlKey || e.metaKey);
          gesture.ctrl = { x: res ? res.x : pt.x, y: res ? res.y : pt.y };
          snapGuides = snapGuideOf(res);
        } else {
          snapGuides = null;
        }
        requestDraw();
      }
      return;
    }
    if (state.tool === 'pen' && state.active != null) {
      hover = { x: pt.x, y: pt.y };
      requestDraw();
    } else if (hover) {
      hover = null;
      requestDraw();
    }
  }

  function commitGesture(before) {
    if (Model.serializeFont(state.font) !== before) remember(before);
    afterChange();
  }

  function onPointerUp(e) {
    if (!gesture) return;
    snapGuides = null;
    const g = gesture;
    gesture = null;
    const canvas = $('glyph-canvas');
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* no capture */ }
    if (g.kind === 'pan') {
      applyCursor();
      drawGlyphCanvas();
      return;
    }
    const glyph = currentGlyph();
    if (!glyph) { drawGlyphCanvas(); return; }

    if (g.kind === 'node') {
      commitGesture(g.before);
      return;
    }

    if (g.kind === 'shape' && g.move) {
      const changed = Model.serializeFont(state.font) !== g.before;
      commitGesture(g.before);
      if (changed) flash('Moved shape ' + (g.contour + 1) + ' by ' + g.dx + ', ' + g.dy + '. Drag a point to tweak it, or a shape anchor to move the shape.');
      return;
    }

    if (g.kind === 'pen') {
      if (g.moved && g.ctrl) {
        const contour = glyph.contours[g.contour];
        if (contour && contour.length < Model.LIMITS.nodesPerContour) {
          contour.splice(g.node + 1, 0, { x: g.ctrl.x, y: g.ctrl.y, on: false });
          state.selected = { contour: g.contour, node: g.node };
        }
      }
      hover = null;
      commitGesture(g.before);
      return;
    }

    if (g.kind === 'shape') {
      const w = Math.abs(g.x1 - g.x0);
      const h = Math.abs(g.y1 - g.y0);
      if (w >= MIN_SHAPE_UNITS && h >= MIN_SHAPE_UNITS && glyph.contours.length < Model.LIMITS.contours) {
        const contour = state.shape === 'ellipse'
          ? Model.ellipseContour((g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2, w / 2, h / 2)
          : Model.rectangleContour(g.x0, g.y0, g.x1, g.y1);
        glyph.contours.push(contour);
        state.selected = null;
        commitGesture(g.before);
      } else {
        drawGlyphCanvas();
      }
    }
  }

  function closeActiveContour() {
    if ((state.tool !== 'pen' && state.tool !== 'curve') || state.active == null) return;
    const glyph = currentGlyph();
    const contour = glyph && glyph.contours[state.active];
    if (!contour || contour.length < 2) {
      flash('Add at least two points before you close the shape.');
      return;
    }
    state.active = null;
    state.selected = null;
    hover = null;
    refresh();
    scheduleSave();
  }

  function cancelActiveContour() {
    if (state.active == null) return;
    const glyph = currentGlyph();
    if (glyph) {
      mutate(function () { glyph.contours.splice(state.active, 1); });
    }
    state.active = null;
    state.selected = null;
    hover = null;
    afterChange();
  }

  function deleteSelectedNode() {
    if (!state.selected) return;
    const glyph = editableGlyph();
    if (!glyph) return;
    const sel = state.selected;
    mutate(function () {
      const contour = glyph.contours[sel.contour];
      if (!contour) return;
      const next = Curve.deletePoint(contour, sel.node);
      if (next.length < 2) glyph.contours.splice(sel.contour, 1);
      else glyph.contours[sel.contour] = next;
    });
    state.selected = null;
    if (state.active != null && !glyph.contours[state.active]) state.active = null;
    afterChange();
  }

  // ---- Build 24: the whole Unicode range (Add characters) ----

  /* The "Add characters" dialog: literal characters, codes and ranges in any
   * plane. New characters are empty glyphs; draw them, trace a picture or
   * use Image to font. */
  const chars = { cps: [], fresh: [], existing: 0 };

  function freeSlots() {
    return Math.max(0, Model.LIMITS.glyphs - Object.keys(state.font.glyphs).length);
  }

  /* "U+2701 ✁" when the character can be shown, else just the code. */
  function charLabel(cp) {
    const ch = Unicode.printable(cp);
    return ch ? ch + ' (' + Unicode.label(cp) + ')' : Unicode.label(cp);
  }

  /* A range label for a run of code points without gaps, else up to three
   * codes and an ellipsis. */
  function codesText(cps) {
    if (!cps.length) return '';
    if (cps.length > 1 && Unicode.count(cps[0], cps[cps.length - 1]) === cps.length) return Unicode.rangeLabel(cps[0], cps[cps.length - 1]);
    const parts = cps.slice(0, 3).map(Unicode.label);
    if (cps.length > 3) parts.push('…');
    return parts.join(', ');
  }

  function openChars(prefill) {
    const input = $('chars-input');
    if (input) input.value = typeof prefill === 'string' ? prefill : '';
    renderCharsBlocks();
    openDialog('chars-dialog');
    updateCharsPreview();
    if (input) {
      input.focus();
      try { input.setSelectionRange(input.value.length, input.value.length); } catch (err) { /* not a text field */ }
    }
  }

  /* One chip per Unicode block. A click adds the block's range to the list;
   * a second click takes it out. */
  function renderCharsBlocks() {
    const host = $('chars-blocks');
    if (!host || host.childElementCount) return;
    Unicode.BLOCKS.forEach(function (b) {
      const n = Unicode.count(b.from, b.to);
      const token = Unicode.label(b.from) + '-' + Unicode.label(b.to);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn chip';
      btn.dataset.block = b.id;
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = b.name + ' · ' + n;
      btn.title = Unicode.rangeLabel(b.from, b.to) + ' · ' + n.toLocaleString('en-US') + ' code points';
      btn.addEventListener('click', function () {
        const input = $('chars-input');
        const have = String(input.value).split(/[\s,;]+/).filter(Boolean);
        const at = have.indexOf(token);
        if (at >= 0) { have.splice(at, 1); btn.setAttribute('aria-pressed', 'false'); }
        else { have.push(token); btn.setAttribute('aria-pressed', 'true'); }
        input.value = have.join(' ');
        updateCharsPreview();
        input.focus();
      });
      host.appendChild(btn);
    });
  }

  function updateCharsPreview() {
    const input = $('chars-input');
    const status = $('chars-status');
    const add = $('chars-add');
    if (!input || !status || !add) return;
    const found = Unicode.parse(input.value);
    const fresh = found.cps.filter(function (cp) { return !glyphExists(cp); });
    const free = freeSlots();
    chars.cps = found.cps;
    chars.fresh = fresh;
    chars.existing = found.cps.length - fresh.length;
    add.disabled = fresh.length === 0;
    let text = '';
    if (found.bad.length) {
      text += 'Not understood (or a range above ' + Unicode.RANGE_MAX.toLocaleString('en-US') + '): ' + found.bad.slice(0, 4).map(function (t) { return '"' + t + '"'; }).join(', ') + (found.bad.length > 4 ? ', …' : '') + '. ';
    }
    if (!found.cps.length) {
      text += found.bad.length ? '' : 'Type a character or code, or pick a block. Any Unicode code point works, from U+0000 to U+10FFFF (also emoji, dingbats and Private Use).';
    } else {
      text += 'Found ' + found.cps.length.toLocaleString('en-US') + ' code point' + (found.cps.length === 1 ? '' : 's') + ' · ' +
        fresh.length.toLocaleString('en-US') + ' new · ' + chars.existing.toLocaleString('en-US') + ' already in this font.';
      if (fresh.length > free) {
        text += free === 0
          ? ' The font is full (' + Model.LIMITS.glyphs.toLocaleString('en-US') + ' glyphs).'
          : ' Only ' + free.toLocaleString('en-US') + ' fit: the font is full at ' + Model.LIMITS.glyphs.toLocaleString('en-US') + ' glyphs.';
      }
      text += ' Free glyph slots: ' + free.toLocaleString('en-US') + ' of ' + Model.LIMITS.glyphs.toLocaleString('en-US') + '.';
    }
    status.textContent = text;
  }

  function addCharacters() {
    updateCharsPreview();
    const status = $('chars-status');
    const found = chars.cps;
    const free = freeSlots();
    const room = chars.fresh.slice(0, free);
    if (!room.length) {
      if (status) status.textContent = found.length ? 'No new characters to add: they are all in this font, or the font is full.' : 'Type at least one character or code.';
      return;
    }
    let added = 0;
    let first = null;
    mutate(function () {
      for (const cp of room) {
        if (Model.addGlyph(state.font, cp)) { added++; if (first === null) first = cp; }
      }
    });
    if (!added) {
      if (status) status.textContent = 'No glyphs were added.';
      return;
    }
    leavePen();
    state.picked = first;
    state.selected = null;
    state.selectedShape = null;
    state.tracePreview = null;
    pan = { x: 0, y: 0 };
    const dlg = $('chars-dialog');
    if (dlg && dlg.open) dlg.close();
    afterChange();
    const done = chars.fresh.slice(0, added);
    let text = added === 1
      ? 'Added ' + charLabel(first) + '. It is empty: draw it, trace a picture, or use Image to font…'
      : 'Added ' + added.toLocaleString('en-US') + ' empty glyphs (' + codesText(room.slice(0, added)) + '). Pick one under More in this font, or search for its code.';
    const left = [];
    if (chars.existing) left.push(chars.existing.toLocaleString('en-US') + ' already in the font');
    const full = chars.fresh.length - done.length;
    if (full > 0) left.push(full.toLocaleString('en-US') + ' left out: the font is full at ' + Model.LIMITS.glyphs.toLocaleString('en-US') + ' glyphs');
    if (left.length) text += ' (' + left.join('; ') + ').';
    flash(text, 8000);
  }

  // ---- Build 24: Image to font (pictures to glyph outlines) ----

  /* The dialog turns pictures into glyph outlines with the Image Trace
   * engine: one picture for each character, or one sheet cut into cells.
   * The pictures stay out of the font; only the outlines are stored. */
  const SHEET_PIXELS = 2048;
  const imgfont = { mode: 'files', files: [], nextKey: 1, sheet: null, busy: false, skipped: [], rows: [], cut: null };

  const IMG_STATE_TEXT = {
    add: 'New glyph',
    fill: 'Empty glyph: outlines will be added',
    replace: 'Outlines will be replaced',
    skip: 'Kept: it already has outlines (turn on Replace to change it)',
    dup: 'Same character as an earlier one: left out',
    nopick: 'Type a character or code',
    full: 'The font is full: no free glyph slot'
  };

  function imgfontSettings() {
    const id = $('imgfont-preset') ? $('imgfont-preset').value : 'current';
    if (id && id !== 'current') return Trace.presetSettings(id);
    const t = state.trace;
    return { threshold: t.threshold, paths: t.paths, corners: t.corners, noise: t.noise, snap: t.snap };
  }

  function imgfontSettingsText() {
    const id = $('imgfont-preset') ? $('imgfont-preset').value : 'current';
    const p = id && id !== 'current' ? Trace.PRESETS.find(function (x) { return x.id === id; }) : null;
    return p ? p.name + ' preset' : 'Picture panel settings';
  }

  function renderImgFontPresets() {
    const sel = $('imgfont-preset');
    if (!sel || sel.options.length > 1) return;
    Trace.PRESETS.forEach(function (p) {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.name + ' preset';
      sel.appendChild(o);
    });
  }

  function imgfontEntries() {
    if (imgfont.mode === 'sheet') {
      const cut = ImgFont.sheet($('imgfont-rows').value, $('imgfont-cols').value, Unicode.single($('imgfont-first').value));
      imgfont.cut = imgfont.sheet ? cut : null;
      return imgfont.sheet ? cut.cells.map(function (cell, i) { return { key: i, cp: cell.cp }; }) : [];
    }
    return imgfont.files.map(function (f) { return { key: f.key, cp: f.cp }; });
  }

  function imgfontPlan() {
    return ImgFont.plan(imgfontEntries(), {
      hasGlyph: glyphExists,
      hasOutline: glyphHasOutline,
      replace: !!($('imgfont-replace') && $('imgfont-replace').checked),
      free: freeSlots()
    });
  }

  function renderImgFontList() {
    const host = $('imgfont-list');
    if (!host) return;
    host.textContent = '';
    imgfont.files.forEach(function (f) {
      const row = document.createElement('div');
      row.className = 'imgfont-row';
      row.dataset.key = String(f.key);
      const thumb = document.createElement('img');
      thumb.className = 'imgfont-thumb';
      thumb.alt = '';
      thumb.src = f.url;
      const name = document.createElement('span');
      name.className = 'imgfont-name';
      name.textContent = f.file.name || 'picture';
      name.title = f.file.name || 'picture';
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'imgfont-cp';
      input.spellcheck = false;
      input.autocomplete = 'off';
      input.setAttribute('aria-label', 'Character for ' + (f.file.name || 'picture'));
      input.value = Unicode.isCode(f.cp) ? (Unicode.printable(f.cp) || Unicode.label(f.cp)) : '';
      input.placeholder = 'U+2701';
      input.addEventListener('input', function () {
        f.cp = Unicode.single(input.value);
        updateImgFontPlan();
      });
      const note = document.createElement('span');
      note.className = 'imgfont-note';
      row.appendChild(thumb);
      row.appendChild(name);
      row.appendChild(input);
      row.appendChild(note);
      host.appendChild(row);
      f.noteEl = note;
    });
  }

  function setImgFontFiles(input) {
    const list = Array.from(input.files || []);
    input.value = '';
    imgfont.files.forEach(function (f) { URL.revokeObjectURL(f.url); });
    imgfont.files = [];
    imgfont.skipped = [];
    list.forEach(function (file) {
      if (!(ImgFont.isImage(file.name || '') || /^image\//.test(file.type || ''))) { imgfont.skipped.push(file.name || 'file'); return; }
      imgfont.files.push({ key: imgfont.nextKey++, file: file, url: URL.createObjectURL(file), cp: ImgFont.cpFromName(file.name || ''), noteEl: null });
    });
    renderImgFontList();
    updateImgFontPlan();
  }

  function imgfontSheetNote(text) {
    const s = $('imgfont-status');
    if (s) s.textContent = text;
  }

  function setImgFontSheet(input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    if (!(ImgFont.isImage(file.name || '') || /^image\//.test(file.type || ''))) {
      imgfontSheetNote('Choose a picture file (PNG, JPG, WebP, GIF, SVG or BMP).');
      return;
    }
    if (imgfont.sheet && imgfont.sheet.url) URL.revokeObjectURL(imgfont.sheet.url);
    const url = URL.createObjectURL(file);
    const img = new Image();
    const sheet = { file: file, url: url, img: img, loaded: false };
    imgfont.sheet = sheet;
    img.onload = function () {
      if (imgfont.sheet !== sheet) return;
      sheet.loaded = true;
      renderImgFontSheet();
      updateImgFontPlan();
    };
    img.onerror = function () {
      if (imgfont.sheet !== sheet) return;
      imgfont.sheet = null;
      renderImgFontSheet();
      updateImgFontPlan();
      imgfontSheetNote('Could not read that picture.');
    };
    img.src = url;
    renderImgFontSheet();
    updateImgFontPlan();
  }

  /* The sheet picture with cell lines over it: check the rows and columns
   * before the conversion. */
  function renderImgFontSheet() {
    const cvs = $('imgfont-sheet-preview');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const w = cvs.width, h = cvs.height;
    ctx.clearRect(0, 0, w, h);
    const sheet = imgfont.sheet;
    if (!sheet || !sheet.loaded) return;
    const iw = sheet.img.naturalWidth || sheet.img.width;
    const ih = sheet.img.naturalHeight || sheet.img.height;
    if (!iw || !ih) return;
    const k = Math.min(w / iw, h / ih);
    const dw = iw * k, dh = ih * k, dx = Math.round((w - dw) / 2), dy = Math.round((h - dh) / 2);
    ctx.drawImage(sheet.img, dx, dy, dw, dh);
    const rows = clamp(Math.round(Number($('imgfont-rows').value) || 1), 1, ImgFont.MAX_ROWS);
    const cols = clamp(Math.round(Number($('imgfont-cols').value) || 1), 1, ImgFont.MAX_COLS);
    const css = getComputedStyle(document.documentElement);
    const accent = (css.getPropertyValue('--accent') || '').trim() || '#c2185b';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    for (let c = 1; c < cols; c++) {
      const x = Math.round(dx + dw * c / cols) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, dy); ctx.lineTo(x, dy + dh); ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = Math.round(dy + dh * r / rows) + 0.5;
      ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx + dw, y); ctx.stroke();
    }
    ctx.strokeStyle = accent;
    ctx.strokeRect(Math.round(dx) + 0.5, Math.round(dy) + 0.5, Math.round(dw) - 1, Math.round(dh) - 1);
  }

  function updateImgFontPlan() {
    const status = $('imgfont-status');
    const go = $('imgfont-go');
    if (!status || !go || imgfont.busy) return;
    const rows = imgfontPlan();
    imgfont.rows = rows;
    const sum = ImgFont.summary(rows);
    if (imgfont.mode === 'files') {
      const byKey = {};
      rows.forEach(function (r) { byKey[r.key] = r; });
      imgfont.files.forEach(function (f) {
        if (!f.noteEl) return;
        const r = byKey[f.key];
        let text = r ? IMG_STATE_TEXT[r.state] : '';
        if (r && r.state !== 'nopick' && Unicode.isCode(r.cp)) text += ' · ' + Unicode.label(r.cp);
        f.noteEl.textContent = text;
        f.noteEl.dataset.state = r ? r.state : '';
      });
    }
    let text = '';
    if (imgfont.mode === 'sheet') {
      if (!imgfont.sheet) text = 'Choose a sheet picture, then set the rows, the columns and the first character.';
      else if (imgfont.cut && imgfont.cut.cells.length) {
        const valid = rows.filter(function (r) { return Unicode.isCode(r.cp); }).map(function (r) { return r.cp; });
        let span = '';
        if (valid.length) {
          const a = valid[0], b = valid[valid.length - 1];
          span = ' (' + (Unicode.count(a, b) === valid.length ? Unicode.rangeLabel(a, b) : codesText([a, b])) + ')';
        }
        text = imgfont.cut.cells.length + ' cell' + (imgfont.cut.cells.length === 1 ? '' : 's') + span + '. ';
      }
    } else if (!rows.length) text = 'Choose one or more pictures. FontCraft takes the character from each file name; you can change it.';
    if (rows.length) {
      const bits = [];
      if (sum.add) bits.push(sum.add + ' new');
      if (sum.fill) bits.push(sum.fill + ' empty glyph' + (sum.fill === 1 ? '' : 's') + ' to fill');
      if (sum.replace) bits.push(sum.replace + ' replaced');
      text += 'To convert: ' + (sum.writes ? sum.writes + ' (' + bits.join(', ') + ')' : 'none') + '.';
      const left = [];
      if (sum.skip) left.push(sum.skip + ' already ' + (sum.skip === 1 ? 'has' : 'have') + ' outlines');
      if (sum.dup) left.push(sum.dup + ' same character as an earlier one');
      if (sum.nopick) left.push(sum.nopick + ' without a character');
      if (sum.full) left.push(sum.full + ' with the font full');
      if (left.length) text += ' Left out: ' + left.join(', ') + '.';
      text += ' Free glyph slots: ' + freeSlots().toLocaleString('en-US') + ' of ' + Model.LIMITS.glyphs.toLocaleString('en-US') + '.';
    }
    if (imgfont.mode === 'files' && imgfont.skipped.length) text += ' Not a picture file: ' + imgfont.skipped.slice(0, 3).join(', ') + (imgfont.skipped.length > 3 ? ', …' : '') + '.';
    status.textContent = text;
    go.disabled = sum.writes === 0; 
  }

  function syncImgFontMode() {
    document.querySelectorAll('#imgfont-dialog input[name="imgfont-mode"]').forEach(function (r) { r.checked = r.value === imgfont.mode; });
    $('imgfont-pane-files').hidden = imgfont.mode !== 'files';
    $('imgfont-pane-sheet').hidden = imgfont.mode !== 'sheet';
  }

  function openImgFont() {
    renderImgFontPresets();
    imgfont.mode = 'files';
    imgfont.skipped = [];
    syncImgFontMode();
    renderImgFontList();
    const first = $('imgfont-first');
    if (first && !first.value && Unicode.isCode(state.picked)) first.value = Unicode.label(state.picked);
    renderImgFontSheet();
    openDialog('imgfont-dialog');
    updateImgFontPlan();
  }

  function closeImgFont() {
    const dlg = $('imgfont-dialog');
    if (dlg && dlg.open) dlg.close();
  }

  /* Trace one picture (pixels of width × height) into contours for a
   * character. The placement is the Image Trace rule: baseline to cap
   * height, across the advance width, centred, aspect kept. */
  function tracePixels(data, w, h, cp, options) {
    const g = Model.glyphFor(state.font, cp);
    const adv = g ? g.advance : Model.defaultAdvance(cp);
    const place = placementFor({ advance: adv }, { canvas: { width: w, height: h } });
    return Trace.trace(data, place, options);
  }

  function imageDataOf(canvas) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  }

  async function convertImages() {
    if (imgfont.busy) return;
    const status = $('imgfont-status');
    const go = $('imgfont-go');
    const mode = imgfont.mode;
    const files = imgfont.files.slice();
    const sheetFile = imgfont.sheet ? imgfont.sheet.file : null;
    const rows = imgfontPlan();
    const jobs = rows.filter(function (r) { return ImgFont.writable(r.state); });
    if (!jobs.length) { updateImgFontPlan(); return; }
    const cut = ImgFont.sheet($('imgfont-rows').value, $('imgfont-cols').value, Unicode.single($('imgfont-first').value));
    if (mode === 'sheet' && !sheetFile) { updateImgFontPlan(); return; }
    const options = imgfontSettings();
    const what = imgfontSettingsText();
    const pause = function () { return new Promise(function (r) { setTimeout(r, 0); }); };
    imgfont.busy = true;
    if (go) go.disabled = true;
    const made = [];
    const failed = [];
    try {
      if (mode === 'files') {
        for (let i = 0; i < jobs.length; i++) {
          const job = jobs[i];
          const f = files.find(function (x) { return x.key === job.key; });
          const nm = f && f.file ? (f.file.name || 'picture') : 'picture';
          if (status) status.textContent = 'Converting picture ' + (i + 1) + ' of ' + jobs.length + ' (' + nm + ')…';
          await pause();
          const canvas = f ? await pictureCanvas(f.file, PICTURE_MAX) : null;
          if (!canvas) { failed.push({ name: nm, why: 'not a readable picture' }); continue; }
          let result = null;
          try { result = tracePixels(imageDataOf(canvas), canvas.width, canvas.height, job.cp, options); } catch (err) { result = null; }
          if (!result) { failed.push({ name: nm, why: 'the trace failed' }); continue; }
          if (!result.contours.length) { failed.push({ name: nm, why: 'no dark areas' }); continue; }
          made.push({ cp: job.cp, contours: result.contours, name: nm });
        }
      } else {
        const sheetCanvas = await pictureCanvas(sheetFile, SHEET_PIXELS);
        if (!sheetCanvas) {
          if (status) status.textContent = 'Could not read that sheet picture.';
          return;
        }
        const W = sheetCanvas.width, H = sheetCanvas.height;
        for (let i = 0; i < jobs.length; i++) {
          const job = jobs[i];
          const cell = cut.cells[job.key];
          const x0 = Math.round(cell.col * W / cut.cols), x1 = Math.round((cell.col + 1) * W / cut.cols);
          const y0 = Math.round(cell.row * H / cut.rows), y1 = Math.round((cell.row + 1) * H / cut.rows);
          const cw = Math.max(1, x1 - x0), ch = Math.max(1, y1 - y0);
          if (status) status.textContent = 'Converting cell ' + (i + 1) + ' of ' + jobs.length + ' (' + Unicode.label(job.cp) + ')…';
          await pause();
          const cellCanvas = document.createElement('canvas');
          cellCanvas.width = cw;
          cellCanvas.height = ch;
          const cctx = cellCanvas.getContext('2d', { willReadFrequently: true });
          cctx.fillStyle = '#ffffff';
          cctx.fillRect(0, 0, cw, ch);
          cctx.drawImage(sheetCanvas, x0, y0, cw, ch, 0, 0, cw, ch);
          let result = null;
          try { result = tracePixels(imageDataOf(cellCanvas), cw, ch, job.cp, options); } catch (err) { result = null; }
          if (!result || !result.contours.length) { failed.push({ name: 'cell ' + (job.key + 1) + ' (' + Unicode.label(job.cp) + ')', why: 'no dark areas' }); continue; }
          made.push({ cp: job.cp, contours: result.contours, name: 'cell ' + (job.key + 1) });
        }
      }
    } finally {
      imgfont.busy = false;
    }
    if (!made.length) {
      updateImgFontPlan();
      if (status) status.textContent = 'No outlines were made. ' + (failed.length ? failed.map(function (f) { return f.name + ' (' + f.why + ')'; }).join('; ') + '.' : 'Check the pictures.');
      return;
    }
    /* One undo step for the whole batch. */
    let added = 0, filled = 0, replaced = 0, dropped = 0;
    let first = null;
    mutate(function () {
      for (const m of made) {
        let g = Model.glyphFor(state.font, m.cp);
        if (!g) {
          if (Object.keys(state.font.glyphs).length >= Model.LIMITS.glyphs) { dropped++; continue; }
          g = Model.addGlyph(state.font, m.cp);
          if (!g) { dropped++; continue; }
          added++;
        } else if (g.contours.length) replaced++;
        else filled++;
        g.contours = m.contours;
        if (first === null) first = m.cp;
      }
    });
    if (first === null) {
      updateImgFontPlan();
      if (status) status.textContent = 'No outlines were made: the font is full (' + Model.LIMITS.glyphs.toLocaleString('en-US') + ' glyphs).';
      return;
    }
    leavePen();
    clearEditState();
    state.picked = first;
    pan = { x: 0, y: 0 };
    closeImgFont();
    afterChange();
    const total = added + filled + replaced;
    const parts = [];
    if (added) parts.push(added + ' new');
    if (filled) parts.push(filled + ' filled');
    if (replaced) parts.push(replaced + ' replaced');
    let text = 'Made ' + total + ' glyph' + (total === 1 ? '' : 's') + ' from pictures (' + what + '): ' + parts.join(', ') + '.';
    if (dropped) text += ' ' + dropped + ' left out: the font is full.';
    const kept = rows.length - jobs.length;
    if (kept > 0) text += ' ' + kept + ' left out (kept, without a character, or the same one twice).';
    if (failed.length) text += ' No outline from: ' + failed.map(function (f) { return f.name + ' (' + f.why + ')'; }).join(', ') + '.';
    flash(text, 10000);
  }

  // ---- right panel: inspector ----

  function updateGlyphRows() {
    const glyph = currentGlyph();
    let shapes = '—';
    let bearings = '—';
    if (glyph) {
      const points = glyph.contours.reduce(function (n, c) { return n + c.length; }, 0);
      shapes = glyph.contours.length + (glyph.contours.length === 1 ? ' shape' : ' shapes') +
        ' · ' + points + (points === 1 ? ' point' : ' points');
      const b = Model.glyphBounds(glyph);
      if (b) bearings = 'Left ' + b.xMin + ' · Right ' + (glyph.advance - b.xMax);
    }
    $('insp-shapes').textContent = shapes;
    $('insp-bearings').textContent = bearings;
    if (state.selectedShape != null && (!glyph || state.selectedShape >= glyph.contours.length)) state.selectedShape = null;
    updatePathButtons(glyph);
    renderOutlines(glyph);
    updateCap();
  }

  /* The outline buttons follow the picked glyph: booleans need two shapes,
   * the rest need at least one. */
  function updatePathButtons(glyph) {
    const count = glyph ? glyph.contours.length : 0;
    ['reverse-btn', 'simplify-btn', 'flip-h-btn', 'flip-v-btn', 'rotate-btn'].forEach(function (id) {
      const el = $(id);
      if (el) el.disabled = count < 1;
    });
    ['merge-btn', 'subtract-btn', 'intersect-btn', 'exclude-btn'].forEach(function (id) {
      const el = $(id);
      if (el) el.disabled = count < 2;
    });
  }

  /* Shift's Handle section: when a handle (an off-curve control point) is
   * picked, set its exact angle and length around its on-curve anchor. */
  function updateHandleBlock() {
    const hint = $('handle-hint');
    const fields = $('handle-fields');
    if (!hint || !fields) return;
    const glyph = currentGlyph();
    const sel = state.selected;
    let handle = null;
    if (glyph && sel && glyph.contours[sel.contour]) {
      const nodes = glyph.contours[sel.contour];
      const node = nodes[sel.node];
      if (node && !node.on) {
        const h = Curve.handleOf(nodes, sel.node);
        if (h) handle = { contour: sel.contour, node: sel.node, h: h };
      }
    }
    if (!handle) {
      hint.hidden = false;
      fields.hidden = true;
      let picked = null;
      if (glyph && sel && glyph.contours[sel.contour]) picked = glyph.contours[sel.contour][sel.node] || null;
      hint.textContent = picked
        ? 'The picked point is an on-curve point. Pick a handle (a round control point) to set its angle and length.'
        : 'Pick a handle (a round control point) to set its exact angle and length.';
      return;
    }
    hint.hidden = true;
    fields.hidden = false;
    const h = handle.h;
    const active = document.activeElement;
    if (active !== $('handle-angle')) $('handle-angle').value = String(Math.round(h.angle * 10) / 10);
    if (active !== $('handle-length')) $('handle-length').value = String(Math.round(h.length));
    $('handle-anchor').textContent = 'Outline ' + (handle.contour + 1) + ' · from anchor (' + h.anchor.x + ', ' + h.anchor.y + ')';
    fields.dataset.contour = String(handle.contour);
    fields.dataset.node = String(handle.node);
  }

  function applyHandle() {
    const fields = $('handle-fields');
    if (!fields || fields.hidden) return;
    const glyph = editableGlyph();
    if (!glyph) return;
    const c = Number(fields.dataset.contour);
    const n = Number(fields.dataset.node);
    const nodes = glyph.contours[c];
    if (!nodes || !nodes[n] || nodes[n].on) { updateHandleBlock(); return; }
    const rawAngle = String($('handle-angle').value).trim();
    const rawLength = String($('handle-length').value).trim();
    const angle = Number(rawAngle);
    const length = Number(rawLength);
    if (rawAngle === '' || rawLength === '' || !Number.isFinite(angle) || !Number.isFinite(length)) {
      flash('Enter an angle in degrees and a length in font units for the handle.');
      return;
    }
    if (length <= 0) {
      flash('The handle length must be more than 0 font units.');
      return;
    }
    const next = Curve.moveHandle(nodes, n, angle, length);
    if (!next || !next[n]) { flash('That point is not a handle.'); return; }
    const lim = Model.LIMITS.coordinate;
    if (next[n].x < -lim || next[n].x > lim || next[n].y < -lim || next[n].y > lim) {
      flash('That handle would leave the drawing area (limit ' + lim + ' units).');
      return;
    }
    mutate(function () { glyph.contours[c] = next; });
    afterChange();
    const h2 = Curve.handleOf(glyph.contours[c], n);
    if (h2) {
      flash('Handle set: ' + (Math.round(h2.angle * 10) / 10) + '° and ' + Math.round(h2.length) + ' units from (' + h2.anchor.x + ', ' + h2.anchor.y + ').');
    }
  }

  /* Shift's Objects sidebar: one row per outline with its direction and a
   * Reverse button. The first point of each outline has a dot on the canvas. */
  function renderOutlines(glyph) {
    const host = $('outline-list');
    if (!host) return;
    host.textContent = '';
    const hint = $('outline-hint');
    if (!glyph || !glyph.contours.length) {
      const empty = document.createElement('p');
      empty.className = 'hint';
      empty.textContent = glyph ? 'This glyph has no outlines yet.' : 'Pick a glyph to see its outlines.';
      host.appendChild(empty);
      if (hint) hint.hidden = true;
      return;
    }
    if (hint) {
      hint.hidden = false;
      hint.textContent = 'Each outline shows its direction. Click an outline to pick the shape on the canvas; drag the anchor (the diamond) or the inside of a shape to move it.';
    }
    glyph.contours.forEach(function (nodes, i) {
      const dir = Clean.directionOf(nodes);
      const row = document.createElement('div');
      row.className = 'outline-row' + (state.selectedShape === i ? ' picked' : '');
      row.dataset.contour = String(i);
      const info = document.createElement('button');
      info.type = 'button';
      info.className = 'outline-pick';
      info.title = 'Pick shape ' + (i + 1) + ' on the canvas';
      info.setAttribute('aria-pressed', state.selectedShape === i ? 'true' : 'false');
      const title = document.createElement('b');
      title.className = 'outline-info-title';
      title.textContent = '#' + (i + 1) + ' · ' + nodes.length + (nodes.length === 1 ? ' point' : ' points');
      const meta = document.createElement('span');
      meta.className = 'outline-meta';
      const metaBase = dir === 'cw' ? 'Clockwise' : dir === 'ccw' ? 'Counter-clockwise' : 'Line';
      meta.dataset.base = metaBase;
      meta.textContent = metaBase + (state.selectedShape === i ? ' · picked' : '');
      info.appendChild(title);
      info.appendChild(meta);
      info.addEventListener('click', function () {
        state.selected = null;
        state.selectedShape = state.selectedShape === i ? null : i;
        syncOutlinePick();
        drawGlyphCanvas();
      });
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn outline-rev';
      btn.dataset.contour = String(i);
      btn.textContent = 'Reverse';
      btn.title = 'Reverse outline ' + (i + 1);
      row.appendChild(info);
      row.appendChild(btn);
      host.appendChild(row);
    });
  }

  /* The picked shape row in the Outlines list follows the canvas pick. */
  function syncOutlinePick() {
    document.querySelectorAll('#outline-list .outline-row').forEach(function (row) {
      const on = row.dataset.contour !== undefined && Number(row.dataset.contour) === state.selectedShape;
      row.classList.toggle('picked', on);
      const pick = row.querySelector('.outline-pick');
      if (pick) pick.setAttribute('aria-pressed', on ? 'true' : 'false');
      const meta = row.querySelector('.outline-meta');
      if (meta) meta.textContent = on ? meta.dataset.base + ' · picked' : meta.dataset.base;
    });
  }

  function updateSourceBlock() {
    const src = state.source;
    const link = state.font.source;
    const line = $('insp-source');
    const hint = $('source-hint');
    const copyBtn = $('copy-source-btn');
    if (copyBtn) copyBtn.hidden = !(src && link);
    if (src) {
      const fmt = src.outline === 'cff'
        ? 'OpenType CFF curves become quadratic vector nodes (within 0.25 unit).'
        : 'TrueType vector nodes are kept exact.';
      line.textContent = (link && link.file ? link.file : 'Imported font') + ' · ' + src.glyphCount.toLocaleString('en-US') + ' glyphs · ' + src.unitsPerEm + ' units per em';
      hint.textContent = fmt + ' Only glyphs you edit or add live in this project; the other glyphs stay in this browser\'s copy of the source font and are merged on TTF export.';
    } else if (link) {
      line.textContent = 'Not connected: ' + (link.file || 'source font') + ' (' + (link.glyphs || 0).toLocaleString('en-US') + ' glyphs)';
      hint.textContent = 'The font bytes are not in this browser. Use Import font… and pick ' + (link.file || 'the font file') + ' again to edit its other glyphs.';
    } else {
      line.textContent = 'Drawn in FontCraft.';
      hint.textContent = 'No source font. The project keeps every glyph as vector nodes.';
    }
  }

  function updateInspector() {
    const font = state.font;
    const glyph = currentGlyph();
    const ch = String.fromCodePoint(state.picked);
    $('insp-char').textContent = ch;
    $('insp-cp').textContent = codeLabel(state.picked);
    $('insp-name').textContent = glyph ? glyph.name : '—';
    const advance = $('insp-advance');
    advance.value = glyph ? String(glyph.advance) : '';
    advance.disabled = !glyph;
    $('insp-family').value = font.family;
    $('insp-style').textContent = font.style;
    $('insp-designer').value = font.designer || '';
    $('insp-licence').value = font.licence || '';
    $('insp-upm').textContent = String(font.unitsPerEm);
    $('insp-asc').textContent = String(font.ascender);
    $('insp-cap').textContent = String(font.capHeight);
    $('insp-x').textContent = String(font.xHeight);
    $('insp-desc').textContent = String(font.descender);
    $('project-name').textContent = font.family;
    $('status-mid').textContent = (font.family || 'Untitled font') + ' · ' + font.style + ' · ' + font.unitsPerEm + ' upm';
    updateCategories();
    updateSourceBlock();
    updateGlyphRows();
  }

  /* Bottom-left readout: the picked glyph. */
  function updateCap() {
    const glyph = currentGlyph();
    const ch = String.fromCodePoint(state.picked);
    const parts = [];
    parts.push(ch === ' ' ? 'Space' : 'Character ' + ch);
    parts.push(codeLabel(state.picked));
    if (glyph) {
      parts.push(glyph.name);
      parts.push('advance ' + glyph.advance);
      if (glyph.contours.length) {
        const points = glyph.contours.reduce(function (n, c) { return n + c.length; }, 0);
        parts.push(glyph.contours.length + (glyph.contours.length === 1 ? ' shape' : ' shapes'));
        parts.push(points + (points === 1 ? ' point' : ' points'));
      }
    } else {
      parts.push('not in the font');
    }
    const line = $('status-glyph');
    line.textContent = parts.join(' · ');
    line.title = line.textContent;
  }

  function updateRibbon() {
    document.querySelectorAll('[data-tool]').forEach(function (btn) {
      const on = btn.dataset.tool === state.tool;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('shape-kind').value = state.shape;
    applyCursor();
    if (!statusTimer) setStatus(toolHint());
  }

  function updateStatusNow() {
    if (!statusTimer) setStatus(toolHint());
    else { clearTimeout(statusTimer); statusTimer = 0; setStatus(toolHint()); }
  }

  function refresh() {
    renderGrid();
    updateInspector();
    updateInspectorTrace();
    updateRibbon();
    drawGlyphCanvas();
    scheduleTracePreview();
    if (spacingOpen()) ensureSpacingFont();
  }

  function updateInspectorTrace() {
    updatePictureBlock();
  }

  // ---- languages (Shift's language coverage) ----

  /* Every character code the font covers: the glyphs of this project plus
   * the glyphs of an imported source font. */
  function fontCodepoints() {
    const set = new Set();
    Object.keys(state.font.glyphs).forEach(function (name) {
      const g = state.font.glyphs[name];
      if (g && Number.isInteger(g.cp)) set.add(g.cp);
    });
    sourceCodepoints().forEach(function (cp) { set.add(cp); });
    return set;
  }

  function renderLanguages() {
    const list = $('lang-list');
    const detail = $('lang-detail');
    if (!list || !detail) return;
    const haveSet = fontCodepoints();
    list.textContent = '';
    Langs.LANGUAGES.forEach(function (lang) {
      const cov = Langs.coverage(haveSet, lang);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'lang-row' + (lang.code === langPicked ? ' sel' : '');
      row.dataset.code = lang.code;
      row.setAttribute('aria-pressed', lang.code === langPicked ? 'true' : 'false');
      const name = document.createElement('span');
      name.className = 'lang-name';
      name.textContent = lang.name;
      const count = document.createElement('span');
      count.className = 'lang-count';
      count.textContent = cov.have.length + ' / ' + cov.total;
      const bar = document.createElement('span');
      bar.className = 'lang-bar';
      const fill = document.createElement('span');
      fill.className = 'lang-fill';
      fill.style.width = Math.round(cov.have.length / cov.total * 100) + '%';
      bar.appendChild(fill);
      row.appendChild(name);
      row.appendChild(count);
      row.appendChild(bar);
      list.appendChild(row);
    });
    const lang = Langs.language(langPicked) || Langs.LANGUAGES[0];
    langPicked = lang.code;
    const cov = Langs.coverage(haveSet, lang);
    detail.textContent = '';
    const head = document.createElement('h3');
    head.textContent = lang.name + ' · ' + cov.have.length + ' of ' + cov.total + ' characters';
    detail.appendChild(head);
    const chars = document.createElement('div');
    chars.className = 'lang-chars';
    cov.list.forEach(function (item) {
      const chip = document.createElement('span');
      chip.className = 'lang-chip ' + (item.have ? 'on' : 'off');
      chip.textContent = String.fromCodePoint(item.cp);
      chip.title = codeLabel(item.cp) + (item.have ? ' — in this font' : ' — missing');
      chars.appendChild(chip);
    });
    detail.appendChild(chars);
    const sub = document.createElement('p');
    sub.className = 'hint';
    sub.textContent = cov.missing.length
      ? 'Filled chips are in this font; outlined chips are missing. Generate adds the missing characters as empty glyphs.'
      : 'This font has every character ' + lang.name + ' needs.';
    detail.appendChild(sub);
    const gen = $('lang-gen');
    if (gen) {
      gen.disabled = !cov.missing.length;
      gen.textContent = cov.missing.length
        ? 'Generate ' + cov.missing.length + ' missing glyph' + (cov.missing.length === 1 ? '' : 's')
        : 'Nothing missing';
    }
    renderScripts(haveSet);
  }

  /* Build 14: writing systems, like the Scripts menu of Typestash. */
  function renderScripts(haveSet) {
    const host = $('lang-scripts');
    if (!host) return;
    const rows = Scripts.list(haveSet);
    host.textContent = '';
    rows.forEach(function (row) {
      const wrap = document.createElement('div');
      wrap.className = 'script-row ' + row.state;
      wrap.dataset.script = row.id;
      wrap.title = row.name + ': ' + row.have.length + ' of ' + row.total + ' characters in this font (' + row.state + ').';
      const name = document.createElement('span');
      name.className = 'script-name';
      name.textContent = row.name;
      const count = document.createElement('span');
      count.className = 'script-count';
      count.textContent = row.have.length + ' / ' + row.total;
      const state = document.createElement('span');
      state.className = 'script-state';
      state.textContent = row.state;
      const bar = document.createElement('span');
      bar.className = 'script-bar';
      const fill = document.createElement('span');
      fill.className = 'script-fill';
      fill.style.width = Math.round(row.have.length / row.total * 100) + '%';
      bar.appendChild(fill);
      wrap.appendChild(name);
      wrap.appendChild(count);
      wrap.appendChild(state);
      wrap.appendChild(bar);
      host.appendChild(wrap);
    });
  }

  function openLanguages() {
    renderLanguages();
    openDialog('langs-dialog');
  }

  function generateMissing() {
    const lang = Langs.language(langPicked);
    if (!lang) return;
    const cov = Langs.coverage(fontCodepoints(), lang);
    if (!cov.missing.length) { flash(lang.name + ' has every character it needs in this font.'); return; }
    const missing = cov.missing.slice();
    let added = 0;
    let full = false;
    mutate(function () {
      for (const cp of missing) {
        if (Object.keys(state.font.glyphs).length >= Model.LIMITS.glyphs) { full = true; break; }
        if (Model.addGlyph(state.font, cp)) added++;
      }
    });
    afterChange();
    renderLanguages();
    const after = Langs.coverage(fontCodepoints(), lang);
    let note = added
      ? 'Added ' + added + ' empty glyph' + (added === 1 ? '' : 's') + ' for ' + lang.name + '.'
      : 'No glyphs were added for ' + lang.name + '.';
    if (full) note += ' The font is full (' + Model.LIMITS.glyphs + ' glyphs).';
    if (after.missing.length) note += ' ' + after.missing.length + ' character' + (after.missing.length === 1 ? ' is' : 's are') + ' still missing.';
    else note += ' ' + lang.name + ' is complete.';
    $('lang-note').textContent = note;
    flash(note);
  }

  // ---- organize: tags, favorites and notes (Build 17, ZFontManager) ----

  function loadOrganize() {
    try { organize = Organize.clean(localStorage.getItem(Organize.KEY)); } catch (err) { organize = {}; }
  }

  function saveOrganize() {
    try { localStorage.setItem(Organize.KEY, JSON.stringify(organize)); return true; } catch (err) { return false; }
  }

  function currentFamily() {
    return String(state.font.family || '').trim() || 'Untitled font';
  }

  function orgStatus(text) {
    const el = $('org-status');
    if (el) el.textContent = text;
  }

  function organizeSummary(e) {
    const parts = [];
    if (e.favorite) parts.push('favorite');
    if (e.tags.length) parts.push(countWords(e.tags.length, 'tag', 'tags'));
    if (e.note.trim()) parts.push(countWords(e.note.trim().length, 'character', 'characters') + ' of notes');
    return parts.join(', ');
  }

  function orgStatusFor(family) {
    const sum = organizeSummary(Organize.get(organize, family));
    return sum ? 'Saved in this browser: ' + sum + '.' : 'No tags, favorite or notes for this family yet.';
  }

  function renderOrganizeEditor() {
    const family = currentFamily();
    const e = Organize.get(organize, family);
    $('org-family').textContent = family + ' · ' + (state.font.style || 'Regular');
    const fav = $('org-fav');
    fav.setAttribute('aria-pressed', e.favorite ? 'true' : 'false');
    fav.textContent = (e.favorite ? '★' : '☆') + ' Favorite';
    const tags = $('org-tags');
    tags.textContent = '';
    if (!e.tags.length) {
      const none = document.createElement('span');
      none.className = 'hint org-no-tags';
      none.textContent = 'No tags yet.';
      tags.appendChild(none);
    }
    e.tags.forEach(function (t) {
      const chip = document.createElement('span');
      chip.className = 'org-tag';
      const label = document.createElement('span');
      label.className = 'org-tag-name';
      label.textContent = t;
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'org-tag-x';
      x.setAttribute('aria-label', 'Remove tag ' + t);
      x.title = 'Remove tag ' + t;
      x.textContent = '×';
      x.addEventListener('click', function () {
        organize = Organize.removeTag(organize, family, t, Date.now());
        orgChange();
      });
      chip.appendChild(label);
      chip.appendChild(x);
      tags.appendChild(chip);
    });
    const note = $('org-note');
    if (note.value !== e.note) note.value = e.note;
  }

  function renderOrganizeList() {
    const list = $('org-list');
    if (!list) return;
    const filterSel = $('org-tag-filter');
    const tags = Organize.allTags(organize);
    let tag = org.tag;
    let found = false;
    tags.forEach(function (t) { if (t.toLowerCase() === tag.toLowerCase()) { tag = t; found = true; } });
    if (tag && !found) { tag = ''; org.tag = ''; }
    filterSel.textContent = '';
    const all = document.createElement('option');
    all.value = '';
    all.textContent = 'All tags';
    filterSel.appendChild(all);
    tags.forEach(function (t) {
      const o = document.createElement('option');
      o.value = t;
      o.textContent = t;
      filterSel.appendChild(o);
    });
    filterSel.value = tag;
    const rows = Organize.filter(organize, { query: org.query, tag: org.tag, favorites: org.favorites });
    list.textContent = '';
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'org-empty';
      empty.textContent = Organize.list(organize).length
        ? 'No family matches these filters.'
        : 'No families yet. Add a tag, favorite or note to this project, or import an organizer file.';
      list.appendChild(empty);
      return;
    }
    rows.forEach(function (row) {
      const el = document.createElement('div');
      el.className = 'org-row' + (row.family === currentFamily() ? ' current' : '');
      el.setAttribute('role', 'listitem');
      el.dataset.family = row.family;
      const head = document.createElement('div');
      head.className = 'org-row-head';
      const star = document.createElement('span');
      star.className = 'org-row-star' + (row.favorite ? ' on' : '');
      star.textContent = row.favorite ? '★' : '☆';
      star.title = row.favorite ? 'Favorite' : 'Not a favorite';
      const name = document.createElement('b');
      name.className = 'org-row-name';
      name.textContent = row.family;
      head.appendChild(star);
      head.appendChild(name);
      if (row.tags.length) {
        const chips = document.createElement('span');
        chips.className = 'org-row-tags';
        row.tags.forEach(function (t) {
          const c = document.createElement('span');
          c.className = 'org-chip';
          c.textContent = t;
          chips.appendChild(c);
        });
        head.appendChild(chips);
      }
      el.appendChild(head);
      if (row.note.trim()) {
        const note = document.createElement('div');
        note.className = 'org-row-note';
        note.textContent = row.note;
        el.appendChild(note);
      }
      list.appendChild(el);
    });
  }

  function orgChange(message) {
    const ok = saveOrganize();
    renderOrganizeEditor();
    renderOrganizeList();
    orgStatus(ok ? (message || orgStatusFor(currentFamily())) : 'Browser storage is off; this organizer data stays until the page closes.');
  }

  function openOrganize() {
    org.query = '';
    org.tag = '';
    org.favorites = false;
    $('org-search').value = '';
    $('org-fav-only').checked = false;
    $('org-tag-input').value = '';
    $('org-note').value = '';
    renderOrganizeEditor();
    renderOrganizeList();
    orgStatus(orgStatusFor(currentFamily()));
    openDialog('organize-dialog');
  }

  function toggleOrgFavorite() {
    const family = currentFamily();
    const e = Organize.get(organize, family);
    organize = Organize.favorite(organize, family, !e.favorite, Date.now());
    orgChange();
  }

  function addOrgTag() {
    const input = $('org-tag-input');
    if (!Organize.cleanTag(input.value)) {
      orgStatus('Type a tag first.');
      input.focus();
      return;
    }
    const family = currentFamily();
    const before = Organize.get(organize, family).tags.length;
    organize = Organize.addTag(organize, family, input.value, Date.now());
    const after = Organize.get(organize, family).tags.length;
    input.value = '';
    orgChange(after > before ? null : 'That tag is already there, or the list of ' + Organize.MAX_TAGS + ' tags is full.');
    input.focus();
  }

  function onOrgNote() {
    const family = currentFamily();
    organize = Organize.setNote(organize, family, $('org-note').value, Date.now());
    if (!saveOrganize()) {
      orgStatus('Browser storage is off; the notes stay until the page closes.');
      return;
    }
    renderOrganizeList();
    orgStatus(orgStatusFor(family));
  }

  function exportOrganize() {
    const count = Organize.list(organize).length;
    downloadBlob(new Blob([Organize.toJSON(organize)], { type: 'application/json' }), 'fontcraft-organize.json');
    orgStatus('Saved fontcraft-organize.json: ' + (count ? countWords(count, 'family', 'families') : 'no families yet') + '.');
  }

  async function importOrganize(file) {
    if (!file) return;
    let text = '';
    try { text = await file.text(); } catch (err) { orgStatus('The file could not be read.'); return; }
    let imported;
    try { imported = Organize.fromJSON(text); } catch (err) { orgStatus(err.message); return; }
    const old = organize;
    organize = Organize.merge(organize, imported);
    if (!saveOrganize()) {
      organize = old;
      orgStatus('Browser storage is off; the file was not imported.');
      return;
    }
    renderOrganizeEditor();
    renderOrganizeList();
    orgStatus('Merged ' + countWords(Object.keys(imported).length, 'family', 'families') + ' from ' + file.name + '. ' + countWords(Organize.list(organize).length, 'family', 'families') + ' in this browser.');
  }

  // ---- compare fonts side by side (Build 17, ZFontManager) ----

  function compareLanes() {
    const font = state.font;
    const lanes = [{ id: 'project', kind: 'project', label: (font.family || 'Untitled font') + ' · ' + (font.style || 'Regular') + ' · this project' }];
    if (state.source) {
      const src = state.source;
      lanes.push({ id: 'source', kind: 'source', label: (src.family || font.family || 'Untitled font') + ' · ' + (src.style || 'Regular') + ' · source font' });
    }
    backups.slice(0, 3).forEach(function (b) {
      lanes.push({ id: 'backup:' + b.id, kind: 'backup', entry: b, label: Backup.label(b) + ' · backup ' + backupWhen(b.at) });
    });
    return lanes;
  }

  function compareKey(lanes) {
    return lanes.map(function (l) { return l.id; }).join('|') + '#' + Model.serializeFont(state.font) + '#' + (state.source ? state.source.key : '') + '#' + backups.map(function (b) { return b.id; }).join(',');
  }

  /* Build 19: the metrics bars of a lane, from the raw values that the lane
   * draws with. The average width is the mean advance of a to z, else of all
   * glyphs (Typestash metrics_of). */
  function meanAdvance(font, src) {
    const g = font && font.glyphs ? font.glyphs : {};
    let sum = 0;
    let n = 0;
    for (let cp = 97; cp <= 122; cp++) {
      const gl = g[String.fromCharCode(cp)];
      if (gl && Number.isFinite(Number(gl.advance))) { sum += Number(gl.advance); n++; }
      else if (src && src.hasCp && src.hasCp(cp)) { sum += src.advance(src.gidForCp(cp)); n++; }
    }
    if (!n) {
      Object.keys(g).forEach(function (k) {
        const gl = g[k];
        if (gl && Number.isFinite(Number(gl.advance))) { sum += Number(gl.advance); n++; }
      });
    }
    return n ? sum / n : 0;
  }

  function modelMetrics(font, src) {
    return Compare.metricsOf({ unitsPerEm: font.unitsPerEm, xHeight: font.xHeight, capHeight: font.capHeight, ascender: font.ascender, descender: font.descender, meanWidth: meanAdvance(font, src) });
  }

  function sourceMetrics(src) {
    let sum = 0;
    let n = 0;
    for (let cp = 97; cp <= 122; cp++) {
      if (src.hasCp(cp)) { sum += src.advance(src.gidForCp(cp)); n++; }
    }
    return Compare.metricsOf({ unitsPerEm: src.unitsPerEm, xHeight: src.xHeight, capHeight: src.capHeight, ascender: src.ascender, descender: src.descender, meanWidth: n ? sum / n : 0 });
  }

  /* The bytes, codepoints and metrics of one lane: this project, its source
   * font or a backup. Shared by Compare and Pair (Build 19). */
  async function laneBytes(lane) {
    let bytes;
    let cps;
    let metrics;
    let upm;
    if (lane.kind === 'project') {
      bytes = TTF.buildTTF(state.font, { source: state.source || undefined });
      cps = fontCodepoints();
      metrics = modelMetrics(state.font, state.source);
      upm = state.font.unitsPerEm || 1000;
    } else if (lane.kind === 'source') {
      const srcKey = state.font.source && state.font.source.key;
      const data = srcKey ? await sourceGet(srcKey) : null;
      if (!data) throw new Error('the source font bytes are not in this browser; import the file again');
      bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
      cps = new Set(state.source.codepoints());
      metrics = sourceMetrics(state.source);
      upm = state.source.unitsPerEm || 1000;
    } else if (lane.kind === 'builtin') {
      bytes = await Builtin.load(lane.builtinId);
      const parsed = builtinParsed(lane.builtinId, bytes);
      cps = new Set(parsed.codepoints());
      metrics = sourceMetrics(parsed);
      upm = parsed.unitsPerEm || 1000;
    } else {
      const parsed = Model.parseFont(lane.entry.text);
      if (!parsed) throw new Error('the backup ' + Backup.label(lane.entry) + ' could not be read');
      const set = new Set();
      Object.keys(parsed.glyphs).forEach(function (n) {
        const g = parsed.glyphs[n];
        if (g && Number.isInteger(g.cp)) set.add(g.cp);
      });
      bytes = TTF.buildTTF(parsed);
      cps = set;
      metrics = modelMetrics(parsed, state.source);
      upm = parsed.unitsPerEm || 1000;
    }
    return { bytes: bytes, cps: cps, metrics: metrics, upm: upm };
  }

  function releaseCompareFaces() {
    compare.faces.forEach(function (face) { try { document.fonts.delete(face); } catch (err) { /* old face */ } });
    compare.faces = [];
  }

  function renderComparePicks() {
    const host = $('cmp-picks');
    if (!host) return;
    host.textContent = '';
    const full = compare.picked.length >= Compare.MAX;
    compare.lanes.forEach(function (lane) {
      const label = document.createElement('label');
      label.className = 'check cmp-pick';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.className = 'cmp-pick-box';
      box.value = lane.id;
      box.checked = compare.picked.indexOf(lane.id) >= 0;
      box.disabled = !box.checked && full;
      box.addEventListener('change', function () {
        if (box.checked) {
          if (compare.picked.indexOf(lane.id) < 0 && compare.picked.length < Compare.MAX) compare.picked.push(lane.id);
        } else {
          compare.picked = compare.picked.filter(function (x) { return x !== lane.id; });
        }
        renderComparePicks();
        renderCompare();
      });
      const span = document.createElement('span');
      span.textContent = lane.label;
      label.appendChild(box);
      label.appendChild(span);
      host.appendChild(label);
    });
  }

  function openCompare() {
    compare.lanes = compareLanes();
    if (compare.text === null) compare.text = preview.text || defaultSample();
    $('cmp-sample').value = compare.text;
    compare.size = Compare.clampSize(compare.size);
    $('cmp-size').value = String(compare.size);
    $('cmp-size-out').textContent = compare.size + ' px';
    compare.picked = Compare.defaultPick(compare.lanes);
    compare.key = '';
    compare.items = [];
    renderComparePicks();
    $('cmp-status').textContent = '';
    renderCompareViews();
    openDialog('compare-dialog');
    renderCompare();
  }

  async function renderCompare() {
    const grid = $('cmp-grid');
    if (!grid) return;
    const token = ++compare.token;
    const lanes = Compare.pick(compare.lanes, compare.picked);
    const text = compare.text || '';
    const size = Compare.clampSize(compare.size);
    if (!Compare.enough(lanes)) {
      releaseCompareFaces();
      compare.key = '';
      compare.items = [];
      grid.textContent = '';
      grid.className = 'cmp-grid';
      const hint = document.createElement('p');
      hint.className = 'hint cmp-empty';
      hint.textContent = 'Pick at least ' + Compare.MIN + ' fonts to compare (up to ' + Compare.MAX + ').';
      grid.appendChild(hint);
      $('cmp-status').textContent = compare.lanes.length < Compare.MIN
        ? 'Compare needs a second font. Import a .ttf or .otf font, or make a backup in File › Backups…, then compare again.'
        : 'Pick at least ' + Compare.MIN + ' fonts to compare.';
      return;
    }
    const key = compareKey(lanes);
    if (key !== compare.key || compare.items.length !== lanes.length) {
      compare.key = '';
      $('cmp-status').textContent = 'Preparing ' + countWords(lanes.length, 'font', 'fonts') + '…';
      const items = [];
      let faces = [];
      try {
        if (typeof FontFace === 'undefined' || !document.fonts) throw new Error('this browser has no FontFace');
        for (let i = 0; i < lanes.length; i++) {
          const lane = lanes[i];
          const part = await laneBytes(lane);
          items.push({ lane: lane, bytes: part.bytes, cps: part.cps, family: '', metrics: part.metrics });
        }
        for (let j = 0; j < items.length; j++) {
          compare.counter += 1;
          const family = 'FontCraftCompare' + compare.counter;
          const raw = items[j].bytes;
          const copy = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
          const face = new FontFace(family, copy);
          await face.load();
          document.fonts.add(face);
          faces.push(face);
          items[j].family = family;
        }
      } catch (err) {
        faces.forEach(function (face) { try { document.fonts.delete(face); } catch (e) { /* old face */ } });
        if (token === compare.token) {
          $('cmp-status').textContent = 'The compare could not be made: ' + (err && err.message ? err.message : 'unknown error') + '.';
        }
        return;
      }
      if (token !== compare.token) {
        faces.forEach(function (face) { try { document.fonts.delete(face); } catch (e) { /* stale */ } });
        return;
      }
      releaseCompareFaces();
      compare.faces = faces;
      compare.items = items;
      compare.key = key;
    }
    grid.textContent = '';
    const view = Compare.cleanView(compare.view);
    grid.className = 'cmp-grid cmp-view-' + view;
    if (view === 'overlay') {
      renderCompareOverlay(grid, text, size);
      return;
    }
    const max = view === 'cols' ? Compare.metricMax(compare.items) : null;
    compare.items.forEach(function (item) {
      const st = Scripts.textStats(item.cps, text);
      const laneEl = document.createElement('div');
      laneEl.className = 'cmp-lane';
      laneEl.dataset.id = item.lane.id;
      const head = document.createElement('div');
      head.className = 'cmp-head';
      const name = document.createElement('b');
      name.className = 'cmp-name';
      name.textContent = item.lane.label;
      head.appendChild(name);
      laneEl.appendChild(head);
      const body = document.createElement('div');
      body.className = 'cmp-text';
      body.style.fontFamily = '"' + item.family + '", serif';
      body.style.fontSize = size + 'px';
      body.textContent = text;
      laneEl.appendChild(body);
      if (max) laneEl.appendChild(metricsBlock(item, max));
      const foot = document.createElement('div');
      foot.className = 'cmp-note';
      foot.textContent = Compare.coverageNote(st.have, st.total);
      laneEl.appendChild(foot);
      grid.appendChild(laneEl);
    });
    $('cmp-status').textContent = 'Comparing ' + countWords(compare.items.length, 'font', 'fonts') + (view === 'rows' ? ' in rows at ' : ' at ') + size + ' px.';
  }

  /* Build 19: the metric bars of one lane (Typestash compare metrics). */
  function metricsBlock(item, max) {
    const dl = document.createElement('dl');
    dl.className = 'cmp-metrics';
    Compare.METRICS.forEach(function (m) {
      const v = item.metrics ? item.metrics[m.id] : 0;
      const row = document.createElement('div');
      row.className = 'cmp-metric';
      row.dataset.metric = m.id;
      const dt = document.createElement('dt');
      dt.textContent = m.name;
      const dd = document.createElement('dd');
      const bar = document.createElement('span');
      bar.className = 'cmp-bar';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('i');
      fill.style.width = Compare.metricPct(v, max[m.id]) + '%';
      bar.appendChild(fill);
      const num = document.createElement('code');
      num.textContent = Compare.metricText(v);
      dd.appendChild(bar);
      dd.appendChild(num);
      row.appendChild(dt);
      row.appendChild(dd);
      dl.appendChild(row);
    });
    return dl;
  }

  /* Build 19: the overlay view: every font on one baseline, the first word of
   * the sample, in the lane colour. A name in the legend shows or hides its
   * font (Typestash compare overlay). */
  function renderCompareOverlay(grid, text, size) {
    const legend = document.createElement('div');
    legend.className = 'cmp-legend';
    legend.setAttribute('role', 'group');
    legend.setAttribute('aria-label', 'Fonts in the overlay; click a name to show or hide it');
    const stage = document.createElement('div');
    stage.className = 'cmp-stage';
    const stack = document.createElement('div');
    stack.className = 'cmp-stack';
    stack.style.fontSize = size + 'px';
    const rule = document.createElement('span');
    rule.className = 'cmp-baseline';
    rule.setAttribute('aria-hidden', 'true');
    stack.appendChild(rule);
    const w = Compare.word(text);
    compare.items.forEach(function (item, i) {
      const k = i % 4;
      const off = compare.hidden.indexOf(item.lane.id) >= 0;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'cmp-chip cmp-k' + k + (off ? ' off' : '');
      chip.dataset.id = item.lane.id;
      chip.setAttribute('aria-pressed', off ? 'false' : 'true');
      chip.title = (off ? 'Show ' : 'Hide ') + item.lane.label;
      const dot = document.createElement('span');
      dot.className = 'cmp-dot';
      dot.setAttribute('aria-hidden', 'true');
      const lab = document.createElement('span');
      lab.className = 'cmp-chip-name';
      lab.textContent = item.lane.label;
      chip.appendChild(dot);
      chip.appendChild(lab);
      chip.addEventListener('click', function () {
        const at = compare.hidden.indexOf(item.lane.id);
        if (at >= 0) compare.hidden.splice(at, 1);
        else compare.hidden.push(item.lane.id);
        renderCompare();
      });
      legend.appendChild(chip);
      if (off) return;
      const layer = document.createElement('span');
      layer.className = 'cmp-layer cmp-k' + k;
      layer.dataset.id = item.lane.id;
      layer.style.fontFamily = '"' + item.family + '", serif';
      layer.textContent = w;
      stack.appendChild(layer);
    });
    stage.appendChild(stack);
    grid.appendChild(legend);
    grid.appendChild(stage);
    $('cmp-status').textContent = 'Comparing ' + countWords(compare.items.length, 'font', 'fonts') + ' overlaid at ' + size + ' px. Click a name to show or hide it.';
  }

  function renderCompareViews() {
    const host = $('cmp-view');
    if (!host) return;
    const view = Compare.cleanView(compare.view);
    Array.prototype.forEach.call(host.querySelectorAll('.cmp-view-btn'), function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.view === view ? 'true' : 'false');
    });
  }

  // ---- pair a heading font with a body font (Build 19, Typestash pairing) ----

  const pair = { lanes: [], heading: '', body: '', headingText: null, bodyText: null, titleSize: 40, bodySize: 18, faces: [], families: [], key: '', counter: 0, token: 0 };

  function fontLanes(includeBuiltin) {
    const font = state.font;
    const src = state.source;
    const srcCat = src ? Category.classify({ family: src.family, panose: src.panose, familyClass: src.familyClass, codepages: src.codepages, unicode: src.unicode }).id : '';
    const same = function (family) { return !!(src && family && src.family && family === src.family); };
    const lanes = [{
      id: 'project', kind: 'project', cat: same(font.family) ? srcCat : '',
      family: font.family || 'Untitled font', style: font.style || 'Regular',
      label: (font.family || 'Untitled font') + ' \u00b7 ' + (font.style || 'Regular') + ' \u00b7 this project',
      short: (font.family || 'Untitled font') + ' ' + (font.style || 'Regular')
    }];
    if (src) {
      lanes.push({
        id: 'source', kind: 'source', cat: srcCat,
        family: src.family || font.family || 'Untitled font', style: src.style || 'Regular',
        label: (src.family || font.family || 'Untitled font') + ' \u00b7 ' + (src.style || 'Regular') + ' \u00b7 source font',
        short: (src.family || font.family || 'Untitled font') + ' ' + (src.style || 'Regular')
      });
    }
    backups.slice(0, 3).forEach(function (b) {
      lanes.push({ id: 'backup:' + b.id, kind: 'backup', entry: b, cat: '', family: b.family || 'Untitled font', style: b.style || 'Regular', label: Backup.label(b) + ' \u00b7 backup ' + backupWhen(b.at), short: Backup.label(b).split(' \u00b7 ').join(' ') });
    });
    // Build 23: the built-in default fonts join the QuickLook list for trials.
    if (includeBuiltin && typeof Builtin !== 'undefined') {
      Builtin.FONTS.forEach(function (entry) {
        lanes.push({
          id: 'builtin:' + entry.id, kind: 'builtin', builtinId: entry.id, cat: '',
          family: entry.family, style: entry.style,
          label: Builtin.label(entry) + ' \u00b7 default font (built in)',
          short: Builtin.label(entry)
        });
      });
    }
    return lanes;
  }

  function releasePairFaces() {
    pair.faces.forEach(function (face) { try { document.fonts.delete(face); } catch (err) { /* old face */ } });
    pair.faces = [];
  }

  function renderPairChoices() {
    const sel = $('pair-with');
    if (!sel) return;
    const heading = pair.lanes.filter(function (l) { return l.id === pair.heading; })[0];
    const rest = Pairing.others(pair.lanes, pair.heading);
    sel.textContent = '';
    rest.forEach(function (l) {
      const opt = document.createElement('option');
      opt.value = l.id;
      opt.textContent = l.label;
      sel.appendChild(opt);
    });
    sel.value = pair.body;
    sel.disabled = !rest.length;
    $('pair-suggest').disabled = !rest.length;
    $('pair-swap').disabled = !rest.length || !pair.body;
    $('pair-role').textContent = heading ? heading.label + ' as heading, with' : 'No heading font';
  }

  function applyPairSizes() {
    $('pair-title-size').value = String(pair.titleSize);
    $('pair-title-size-out').textContent = pair.titleSize + ' px';
    $('pair-body-size').value = String(pair.bodySize);
    $('pair-body-size-out').textContent = pair.bodySize + ' px';
    $('pair-heading-sample').style.fontSize = pair.titleSize + 'px';
    $('pair-para-sample').style.fontSize = pair.bodySize + 'px';
  }

  function openPair() {
    pair.lanes = fontLanes();
    if (pair.headingText === null) pair.headingText = Pairing.TITLE;
    if (pair.bodyText === null) pair.bodyText = Pairing.TEXT;
    const norm = Pairing.ensure(pair.lanes, pair.heading, pair.body);
    pair.heading = norm.heading;
    pair.body = norm.body;
    pair.titleSize = Pairing.clampTitleSize(pair.titleSize);
    pair.bodySize = Pairing.clampBodySize(pair.bodySize);
    $('pair-heading-text').value = pair.headingText;
    $('pair-body-text').value = pair.bodyText;
    applyPairSizes();
    pair.key = '';
    $('pair-status').textContent = '';
    renderPairChoices();
    openDialog('pair-dialog');
    renderPair();
  }

  function pairKey() {
    return pair.heading + '|' + pair.body + '#' + Model.serializeFont(state.font) + '#' + (state.source ? state.source.key : '') + '#' + backups.map(function (b) { return b.id; }).join(',');
  }

  async function renderPair() {
    const preview = $('pair-preview');
    if (!preview) return;
    const token = ++pair.token;
    const headingSample = $('pair-heading-sample');
    const paraSample = $('pair-para-sample');
    headingSample.textContent = pair.headingText || Pairing.TITLE;
    paraSample.textContent = pair.bodyText || Pairing.TEXT;
    const got = Pairing.pick(pair.lanes, pair.heading, pair.body);
    if (!got) {
      releasePairFaces();
      pair.key = '';
      pair.families = [];
      $('pair-kicker').textContent = '';
      headingSample.textContent = '';
      paraSample.textContent = '';
      $('pair-role').textContent = 'Pairing needs a second font';
      $('pair-status').textContent = 'Pairing needs a second font. Import a .ttf or .otf font, or make a backup in File \u203a Backups\u2026, then pair again.';
      return;
    }
    if (typeof FontFace === 'undefined' || !document.fonts) {
      $('pair-status').textContent = 'The pairing could not be made: this browser has no FontFace.';
      return;
    }
    const key = pairKey();
    if (key !== pair.key) {
      pair.key = '';
      $('pair-status').textContent = 'Pairing 2 fonts\u2026';
      const faces = [];
      const families = [];
      try {
        for (let i = 0; i < 2; i++) {
          const part = await laneBytes(i === 0 ? got.heading : got.body);
          pair.counter += 1;
          const family = 'FontCraftPair' + pair.counter;
          const raw = part.bytes;
          const copy = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
          const face = new FontFace(family, copy);
          await face.load();
          document.fonts.add(face);
          faces.push(face);
          families.push(family);
        }
      } catch (err) {
        faces.forEach(function (face) { try { document.fonts.delete(face); } catch (e) { /* old face */ } });
        if (token === pair.token) {
          $('pair-status').textContent = 'The pairing could not be made: ' + (err && err.message ? err.message : 'unknown error') + '.';
        }
        return;
      }
      if (token !== pair.token) {
        faces.forEach(function (face) { try { document.fonts.delete(face); } catch (e) { /* stale */ } });
        return;
      }
      releasePairFaces();
      pair.faces = faces;
      pair.families = families;
      pair.key = key;
    }
    if (pair.families[0]) headingSample.style.fontFamily = '"' + pair.families[0] + '", serif';
    if (pair.families[1]) {
      paraSample.style.fontFamily = '"' + pair.families[1] + '", serif';
      $('pair-kicker').style.fontFamily = '"' + pair.families[1] + '", serif';
    }
    $('pair-kicker').textContent = (got.heading.short || got.heading.label) + ' + ' + (got.body.short || got.body.label);
    applyPairSizes();
    $('pair-status').textContent = 'Paired ' + (got.heading.short || got.heading.label) + ' as heading, with ' + (got.body.short || got.body.label) + ' as body.';
  }

  // ---- app font: one font for the whole app, weights and text styles (Build 20, mtpFontManager) ----

  const appFont = { data: null, lanes: [], faces: {}, families: {}, key: '', counter: 0, token: 0 };

  function loadAppFont() {
    try { appFont.data = AppFont.clean(localStorage.getItem(AppFont.KEY)); } catch (err) { appFont.data = AppFont.defaults(); }
  }

  function saveAppFont() {
    try { localStorage.setItem(AppFont.KEY, JSON.stringify(appFont.data)); return true; } catch (err) { return false; }
  }

  function releaseAppFontFaces() {
    Object.keys(appFont.faces).forEach(function (id) {
      try { document.fonts.delete(appFont.faces[id].face); } catch (err) { /* old face */ }
    });
    appFont.faces = {};
    appFont.families = {};
  }

  function shortLane(lanes, id) {
    for (let i = 0; i < lanes.length; i++) if (lanes[i].id === id) return lanes[i].short || lanes[i].label;
    return '';
  }

  /* A saved mapping against the lanes that are here now: an app font or
   * weight font that is not a lane falls back to the project or to the app
   * font. */
  function fitAppFont(data, lanes) {
    const has = function (id) { return lanes.some(function (l) { return l.id === id; }); };
    data.app = has(data.app) ? data.app : 'project';
    AppFont.WEIGHTS.forEach(function (w) {
      if (data.weights[w.id] && !has(data.weights[w.id])) data.weights[w.id] = '';
    });
    return data;
  }

  function openAppFont() {
    appFont.lanes = fontLanes();
    appFont.data = fitAppFont(AppFont.clean(appFont.data || localStorage.getItem(AppFont.KEY)), appFont.lanes);
    fillAppFontSelects();
    appFont.key = '';
    $('af-status').textContent = '';
    openDialog('appfont-dialog');
    renderAppFont();
  }

  function fillAppFontSelects() {
    const data = appFont.data;
    const appSel = $('af-app');
    appSel.textContent = '';
    appFont.lanes.forEach(function (l) {
      const opt = document.createElement('option');
      opt.value = l.id;
      opt.textContent = l.label;
      appSel.appendChild(opt);
    });
    appSel.value = data.app;
    const catSel = $('af-category');
    catSel.textContent = '';
    AppFont.CATEGORIES.forEach(function (c) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      catSel.appendChild(opt);
    });
    catSel.value = data.category;
  }

  function appFontKey(lanes) {
    return JSON.stringify({ lanes: lanes.map(function (l) { return l.id; }), data: appFont.data, font: Model.serializeFont(state.font), src: state.source ? state.source.key : '', backups: backups.map(function (b) { return b.id; }) });
  }

  async function renderAppFont() {
    const host = $('af-styles');
    if (!host) return;
    const token = ++appFont.token;
    const lanes = appFont.lanes;
    const data = appFont.data;
    const key = appFontKey(lanes);
    if (key !== appFont.key) {
      appFont.key = '';
      $('af-status').textContent = 'Preparing the app font\u2026';
      const used = AppFont.used(data);
      const fresh = {};
      const freshFamilies = {};
      try {
        if (!used.length) throw new Error('no font is set for the app');
        if (typeof FontFace === 'undefined' || !document.fonts) throw new Error('this browser has no FontFace');
        for (let i = 0; i < used.length; i++) {
          const id = used[i];
          const lane = lanes.filter(function (l) { return l.id === id; })[0];
          if (!lane) throw new Error('the font ' + id + ' is not here');
          if (appFont.faces[id]) {
            fresh[id] = appFont.faces[id];
            freshFamilies[id] = appFont.families[id];
            continue;
          }
          const part = await laneBytes(lane);
          appFont.counter += 1;
          const family = 'FontCraftApp' + appFont.counter;
          const raw = part.bytes;
          const copy = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
          const face = new FontFace(family, copy);
          await face.load();
          document.fonts.add(face);
          fresh[id] = { face: face };
          freshFamilies[id] = family;
        }
      } catch (err) {
        Object.keys(fresh).forEach(function (id) {
          if (!appFont.faces[id]) { try { document.fonts.delete(fresh[id].face); } catch (e) { /* old face */ } }
        });
        if (token === appFont.token) {
          $('af-status').textContent = 'The app font could not be made: ' + (err && err.message ? err.message : 'unknown error') + '.';
        }
        return;
      }
      if (token !== appFont.token) {
        Object.keys(fresh).forEach(function (id) {
          if (!appFont.faces[id]) { try { document.fonts.delete(fresh[id].face); } catch (e) { /* stale */ } }
        });
        return;
      }
      Object.keys(appFont.faces).forEach(function (id) {
        if (!fresh[id]) { try { document.fonts.delete(appFont.faces[id].face); } catch (e) { /* no longer used */ } }
      });
      appFont.faces = fresh;
      appFont.families = freshFamilies;
      appFont.key = key;
    }
    renderAppFontRows();
    const cat = AppFont.categoryById(data.category);
    $('af-status').textContent = 'App font: ' + shortLane(lanes, data.app) + ' \u00b7 Content size: ' + cat.name + '.';
  }

  function renderAppFontRows() {
    const data = appFont.data;
    const lanes = appFont.lanes;
    const wHost = $('af-weights');
    wHost.textContent = '';
    AppFont.WEIGHTS.forEach(function (w) {
      const row = document.createElement('label');
      row.className = 'af-wrow';
      const name = document.createElement('span');
      name.className = 'af-wname';
      name.textContent = w.name;
      const sel = document.createElement('select');
      sel.className = 'af-wsel';
      sel.dataset.weight = w.id;
      sel.setAttribute('aria-label', 'Font for ' + w.name);
      const none = document.createElement('option');
      none.value = '';
      none.textContent = 'App font';
      sel.appendChild(none);
      lanes.forEach(function (l) {
        const opt = document.createElement('option');
        opt.value = l.id;
        opt.textContent = l.label;
        sel.appendChild(opt);
      });
      sel.value = data.weights[w.id] || '';
      sel.addEventListener('change', function () {
        data.weights[w.id] = sel.value;
        saveAppFont();
        renderAppFont();
      });
      row.appendChild(name);
      row.appendChild(sel);
      wHost.appendChild(row);
    });
    const sHost = $('af-styles');
    sHost.textContent = '';
    AppFont.STYLES.forEach(function (s) {
      const role = AppFont.roleOf(s.id, data.roles);
      const laneId = AppFont.resolve(s.id, data);
      const size = AppFont.scaledSize(s.id, data.category);
      const row = document.createElement('div');
      row.className = 'af-srow';
      row.dataset.style = s.id;
      const head = document.createElement('div');
      head.className = 'af-shead';
      const name = document.createElement('span');
      name.className = 'af-sname';
      name.textContent = s.name;
      const meta = document.createElement('span');
      meta.className = 'af-smeta';
      meta.textContent = size + ' px \u00b7 ' + AppFont.weightName(role);
      const sel = document.createElement('select');
      sel.className = 'af-sweight';
      sel.dataset.style = s.id;
      sel.setAttribute('aria-label', 'Weight of ' + s.name);
      AppFont.WEIGHTS.forEach(function (w) {
        const opt = document.createElement('option');
        opt.value = w.id;
        opt.textContent = w.name;
        sel.appendChild(opt);
      });
      sel.value = role;
      sel.addEventListener('change', function () {
        data.roles[s.id] = AppFont.cleanWeight(sel.value, s.weight);
        saveAppFont();
        renderAppFont();
      });
      head.appendChild(name);
      head.appendChild(meta);
      head.appendChild(sel);
      row.appendChild(head);
      const sample = document.createElement('div');
      sample.className = 'af-sample';
      sample.textContent = s.sample;
      sample.style.fontSize = size + 'px';
      const family = appFont.families[laneId];
      if (family) sample.style.fontFamily = '"' + family + '", serif';
      row.appendChild(sample);
      sHost.appendChild(row);
    });
  }

  // ---- QuickLook: a large preview of one font at a time (Build 21, yunatype QuickLook) ----

  const ql = { lanes: [], cur: '', text: null, size: QuickLook.SIZE, faces: {}, key: '', counter: 0, token: 0 };

  function releaseQuickLookFaces() {
    Object.keys(ql.faces).forEach(function (id) {
      try { document.fonts.delete(ql.faces[id].face); } catch (err) { /* old face */ }
    });
    ql.faces = {};
  }

  /* The face cache key of one lane: the lane and the font data behind it. */
  function quickLookKey(lane) {
    return lane.id + '#' + Model.serializeFont(state.font) + '#' + (state.source ? state.source.key : '') + '#' + backups.map(function (b) { return b.id; }).join(',');
  }

  function fillQuickLookPresets() {
    const sel = $('ql-preset');
    sel.textContent = '';
    const own = document.createElement('option');
    own.value = '';
    own.textContent = 'Your own text';
    sel.appendChild(own);
    QuickLook.PRESETS.forEach(function (p) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      sel.appendChild(opt);
    });
    sel.value = QuickLook.matchPreset($('ql-sample').value);
  }

  function renderQuickLookList() {
    const host = $('ql-list');
    if (!host) return;
    host.textContent = '';
    ql.lanes.forEach(function (lane) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ql-row';
      btn.dataset.id = lane.id;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', lane.id === ql.cur ? 'true' : 'false');
      const name = document.createElement('b');
      name.textContent = lane.short || lane.label;
      const kind = document.createElement('span');
      kind.className = 'ql-kind';
      kind.textContent = QuickLook.KINDS[lane.kind] || 'Font';
      btn.appendChild(name);
      btn.appendChild(kind);
      btn.addEventListener('click', function () {
        if (ql.cur === lane.id) return;
        ql.cur = lane.id;
        renderQuickLook();
      });
      host.appendChild(btn);
    });
  }

  function renderQuickLookWeights() {
    const host = $('ql-weights');
    if (!host) return;
    host.textContent = '';
    const ws = QuickLook.weights(ql.lanes, ql.cur);
    if (!ws.length) {
      const note = document.createElement('span');
      note.className = 'hint ql-one';
      note.textContent = 'No font.';
      host.appendChild(note);
      return;
    }
    if (ws.length === 1) {
      const note = document.createElement('span');
      note.className = 'hint ql-one';
      note.textContent = (ws[0].style || 'Regular') + ': one weight in this list.';
      host.appendChild(note);
      return;
    }
    ws.forEach(function (lane) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ql-w';
      btn.dataset.id = lane.id;
      btn.textContent = lane.style || lane.short || lane.label;
      btn.title = lane.label;
      btn.setAttribute('aria-pressed', lane.id === ql.cur ? 'true' : 'false');
      btn.addEventListener('click', function () {
        if (ql.cur === lane.id) return;
        ql.cur = lane.id;
        renderQuickLook();
      });
      host.appendChild(btn);
    });
  }

  function openQuickLook() {
    ql.lanes = fontLanes(true);
    ql.cur = QuickLook.ensure(ql.lanes, ql.cur);
    if (ql.text === null) ql.text = preview.text || defaultSample();
    ql.text = QuickLook.cleanSample(ql.text);
    ql.size = QuickLook.clampSize(ql.size);
    $('ql-sample').value = ql.text;
    $('ql-size').value = String(ql.size);
    $('ql-size-out').textContent = ql.size + ' px';
    fillQuickLookPresets();
    ql.key = '';
    $('ql-status').textContent = '';
    renderQuickLookList();
    renderQuickLookWeights();
    openDialog('quicklook-dialog');
    $('ql-big').focus();
    renderQuickLook();
  }

  async function renderQuickLook() {
    const big = $('ql-big');
    if (!big) return;
    const token = ++ql.token;
    renderQuickLookList();
    renderQuickLookWeights();
    const lane = ql.lanes.filter(function (l) { return l.id === ql.cur; })[0];
    const text = QuickLook.cleanSample(ql.text);
    const size = QuickLook.clampSize(ql.size);
    const charsHost = $('ql-chars');
    const detHost = $('ql-details');
    big.textContent = text;
    big.style.fontSize = size + 'px';
    if (!lane) {
      releaseQuickLookFaces();
      big.textContent = '';
      charsHost.textContent = '';
      detHost.textContent = '';
      $('ql-chars-note').textContent = '';
      $('ql-status').textContent = 'QuickLook needs a font. Draw a glyph or import a font first.';
      return;
    }
    if (typeof FontFace === 'undefined' || !document.fonts) {
      $('ql-status').textContent = 'QuickLook could not show the font: this browser has no FontFace.';
      return;
    }
    const key = quickLookKey(lane);
    let item = ql.faces[lane.id] && ql.faces[lane.id].key === key ? ql.faces[lane.id] : null;
    if (!item) {
      $('ql-status').textContent = 'Preparing QuickLook\u2026';
      let face = null;
      try {
        const part = await laneBytes(lane);
        ql.counter += 1;
        const family = 'FontCraftLook' + ql.counter;
        const raw = part.bytes;
        const copy = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
        face = new FontFace(family, copy);
        await face.load();
        document.fonts.add(face);
        item = { key: key, face: face, family: family, cps: part.cps, metrics: part.metrics, upm: part.upm };
      } catch (err) {
        if (face) { try { document.fonts.delete(face); } catch (e) { /* old face */ } }
        if (token === ql.token) $('ql-status').textContent = 'QuickLook could not show ' + (lane.short || lane.label) + ': ' + (err && err.message ? err.message : 'unknown error') + '.';
        return;
      }
      if (token !== ql.token) {
        try { document.fonts.delete(face); } catch (e) { /* stale */ }
        return;
      }
      if (ql.faces[lane.id]) { try { document.fonts.delete(ql.faces[lane.id].face); } catch (e) { /* old face */ } }
      ql.faces[lane.id] = item;
    }
    if (token !== ql.token) return;
    const familyCss = '"' + item.family + '", serif';
    big.style.fontFamily = familyCss;
    big.textContent = text;
    big.style.fontSize = size + 'px';
    const set = QuickLook.chars(item.cps, QuickLook.MAX_CHARS);
    charsHost.textContent = '';
    charsHost.style.fontFamily = familyCss;
    set.list.forEach(function (cp) {
      const cell = document.createElement('span');
      cell.className = 'ql-char';
      cell.textContent = String.fromCodePoint(cp);
      cell.title = 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
      charsHost.appendChild(cell);
    });
    $('ql-chars-note').textContent = QuickLook.charsNote(set);
    detHost.textContent = '';
    const glyphs = item.cps && typeof item.cps.size === 'number' ? item.cps.size : 0;
    QuickLook.details(lane, { upm: item.upm, glyphs: glyphs, metrics: item.metrics }).forEach(function (row) {
      const dt = document.createElement('dt');
      dt.textContent = row.label;
      const dd = document.createElement('dd');
      dd.textContent = row.value;
      detHost.appendChild(dt);
      detHost.appendChild(dd);
    });
    $('ql-status').textContent = QuickLook.status(lane, size, glyphs, { index: ql.lanes.indexOf(lane) + 1, count: ql.lanes.length });
  }

  // ---- appearance: colour themes (Shift's Settings › Appearance) ----

  function systemDark() {
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function themeIdOf(id) {
    return THEMES.some(function (t) { return t.id === id; }) ? id : 'system';
  }

  /* System follows the computer: data-theme becomes light or dark. Without
   * the attribute the stylesheet already follows the media query. */
  function applyTheme() {
    const active = state.theme === 'system' ? (systemDark() ? 'dark' : 'light') : state.theme;
    document.documentElement.setAttribute('data-theme', active);
    applyAppearance(active);
  }

  /* Build 12: "Make a theme your own", after ZFontManager's theme editor.
   * The accent colour and the interface font are inline CSS variables on
   * <html>; they sit on top of the colour theme. Without an accent override
   * the variables are removed and the theme accent shows again. */
  function applyAppearance(active) {
    const root = document.documentElement.style;
    const accent = Style.cleanHex(state.appearance.accent);
    const dark = DARK_THEMES.indexOf(active) >= 0;
    if (accent) {
      root.setProperty('--accent', accent);
      root.setProperty('--accent-ink', Style.contrastInk(accent));
      root.setProperty('--accent-soft', Style.soft(accent, dark));
    } else {
      root.removeProperty('--accent');
      root.removeProperty('--accent-ink');
      root.removeProperty('--accent-soft');
    }
    const stack = Style.fontStack(state.appearance.font);
    if (stack) root.setProperty('--font-ui', stack);
    else root.removeProperty('--font-ui');
  }

  function loadAppearance() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(APPEARANCE_KEY) || 'null'); } catch (err) { raw = null; }
    state.appearance = Style.appearanceFrom(raw);
  }

  function saveAppearance() {
    try { localStorage.setItem(APPEARANCE_KEY, JSON.stringify(state.appearance)); } catch (err) { /* storage is off */ }
  }

  /* Set an accent override (a hex colour), or null for the accent of the
   * theme. The canvas reads its accent from the stylesheet. */
  function setAccent(hex) {
    state.appearance.accent = Style.cleanHex(hex);
    saveAppearance();
    applyTheme();
    renderAppearance();
    drawGlyphCanvas();
  }

  function setUiFont(id) {
    state.appearance = Style.appearanceFrom({ accent: state.appearance.accent, font: id });
    saveAppearance();
    applyTheme();
    renderAppearance();
  }

  /* The accent swatches, the colour picker and the interface font list of
   * the Appearance dialog. */
  function renderAppearance() {
    const host = $('accent-swatches');
    if (!host) return;
    const current = Style.cleanHex(state.appearance.accent);
    host.textContent = '';
    Style.ACCENTS.forEach(function (hex) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'accent-swatch' + (hex === current ? ' sel' : '');
      btn.style.background = hex;
      btn.dataset.accent = hex;
      btn.title = 'Accent colour ' + hex;
      btn.setAttribute('aria-label', 'Accent colour ' + hex);
      btn.setAttribute('aria-pressed', hex === current ? 'true' : 'false');
      btn.addEventListener('click', function () { setAccent(hex); });
      host.appendChild(btn);
    });
    const picker = $('accent-color');
    if (picker) {
      const shown = current || Style.cleanHex(getComputedStyle(document.documentElement).getPropertyValue('--accent')) || Style.ACCENTS[0];
      picker.value = shown;
    }
    const reset = $('accent-reset');
    if (reset) reset.disabled = !current;
    const sel = $('ui-font');
    if (sel) sel.value = state.appearance.font;
  }

  function loadTheme() {
    let id = 'system';
    try { id = localStorage.getItem(THEME_KEY) || 'system'; } catch (err) { /* storage is off */ }
    state.theme = themeIdOf(id);
    loadAppearance();
    applyTheme();
  }

  function setTheme(id) {
    state.theme = themeIdOf(id);
    try { localStorage.setItem(THEME_KEY, state.theme); } catch (err) { /* storage is off */ }
    applyTheme();
    renderThemes();
    drawGlyphCanvas(); // the canvas reads its colours from the stylesheet
  }

  function renderThemes() {
    const host = $('theme-list');
    if (!host) return;
    host.textContent = '';
    const active = state.theme === 'system' ? (systemDark() ? 'dark' : 'light') : state.theme;
    THEMES.forEach(function (t) {
      const row = document.createElement('label');
      row.className = 'theme-row';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'fc-theme';
      input.value = t.id;
      input.checked = state.theme === t.id;
      input.addEventListener('change', function () { if (input.checked) setTheme(t.id); });
      const sw = document.createElement('span');
      sw.className = 'theme-swatch';
      sw.dataset.theme = t.id === 'system' ? active : t.id;
      sw.setAttribute('aria-hidden', 'true');
      sw.textContent = 'Aa';
      const name = document.createElement('span');
      name.className = 'theme-name';
      name.textContent = t.name;
      const note = document.createElement('span');
      note.className = 'theme-note';
      note.textContent = t.note;
      row.appendChild(input);
      row.appendChild(sw);
      row.appendChild(name);
      row.appendChild(note);
      host.appendChild(row);
    });
  }

  function openAppearance() {
    renderThemes();
    renderAppearance();
    openDialog('theme-dialog');
  }

  // ---- command palette (Build 12, ZFontManager) ----

  /* The need values of the menu items, for the palette rows: the same rules
   * as the menu bar uses. */
  function paletteDisabled(item) {
    const g = state.font.glyphs[state.picked];
    const shapes = g ? g.contours.length : 0;
    switch (item.need) {
      case 'undo': return past.length === 0;
      case 'redo': return future.length === 0;
      case 'selection': return !state.selected;
      case 'clipboard': return !state.clipboard;
      case 'multi': return shapes < 2;
      case 'outline': return shapes < 1;
      default: return false;
    }
  }

  function openPalette() {
    const input = $('palette-input');
    input.value = '';
    renderPalette();
    openDialog('palette-dialog');
    input.focus();
  }

  function renderPalette() {
    const host = $('palette-list');
    if (!host) return;
    const query = $('palette-input').value;
    const items = Palette.build(MENUS, THEMES).map(function (item) {
      return {
        cmd: item.cmd, label: item.label, menu: item.menu, keys: item.keys, hint: item.hint, need: item.need,
        disabled: paletteDisabled(item)
      };
    });
    palette.shown = Palette.filter(items, query);
    palette.active = Palette.step(palette.shown, -1, 1);
    host.textContent = '';
    if (!palette.shown.length) {
      const empty = document.createElement('p');
      empty.className = 'hint palette-empty';
      empty.textContent = 'No command matches \u201c' + query.trim() + '\u201d.';
      host.appendChild(empty);
      return;
    }
    palette.shown.forEach(function (item, index) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'palette-row' + (index === palette.active ? ' active' : '') + (item.disabled ? ' off' : '');
      row.dataset.index = String(index);
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', index === palette.active ? 'true' : 'false');
      row.disabled = item.disabled;
      row.title = item.disabled ? item.label + ' (not available now)' : (item.hint || item.label);
      const label = document.createElement('span');
      label.className = 'palette-label';
      label.textContent = item.label;
      const menu = document.createElement('span');
      menu.className = 'palette-menu';
      menu.textContent = item.menu;
      row.appendChild(label);
      row.appendChild(menu);
      if (item.keys) {
        const keys = document.createElement('span');
        keys.className = 'palette-keys';
        keys.textContent = item.keys;
        row.appendChild(keys);
      }
      host.appendChild(row);
      if (index === palette.active) row.scrollIntoView({ block: 'nearest' });
    });
  }

  function movePalette(delta) {
    if (!palette.shown.length) return;
    const next = Palette.step(palette.shown, palette.active, delta);
    if (next < 0 || next === palette.active) return;
    palette.active = next;
    $('palette-list').querySelectorAll('.palette-row').forEach(function (row, index) {
      const on = index === next;
      row.classList.toggle('active', on);
      row.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) row.scrollIntoView({ block: 'nearest' });
    });
  }

  function runPaletteItem(item) {
    if (!item) return;
    if (item.disabled) { flash('\u201c' + item.label + '\u201d is not available now.'); return; }
    $('palette-dialog').close();
    if (item.cmd.indexOf('theme:') === 0) setTheme(item.cmd.slice(6));
    else runCommand(item.cmd);
  }

  function runPaletteActive() {
    const item = palette.shown[palette.active];
    if (item) runPaletteItem(item);
  }

  // ---- specimen sheet (Build 12, ZFontManager Export specimen) ----

  /* A loaded FontFace from the font in this project (and its source), like
   * the preview font. label + a count makes every face a new family name. */
  function projectFace(label) {
    if (typeof FontFace === 'undefined' || !document.fonts) return Promise.reject(new Error('this browser has no FontFace'));
    const bytes = TTF.buildTTF(state.font, { source: state.source || undefined });
    const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    projectFace.count = (projectFace.count || 0) + 1;
    const family = label + projectFace.count;
    const face = new FontFace(family, copy);
    return face.load().then(function () {
      document.fonts.add(face);
      return { face: face, family: family };
    });
  }

  const SPEC_UI_FONT = 'system-ui, "Segoe UI", sans-serif';

  /* Drop the specimen FontFace; a fresh one is made the next time. */
  function releaseSpecimenFace() {
    if (specimen.face) { try { document.fonts.delete(specimen.face); } catch (err) { /* face gone */ } }
    specimen.face = null;
    specimen.family = '';
  }

  function specimenStack() {
    return (specimen.family ? '"' + specimen.family + '", ' : '') + 'Georgia, "Times New Roman", serif';
  }

  function openSpecimen() {
    const input = $('spec-sample');
    if (!input.value.trim()) input.value = Specimen.DEFAULT_SAMPLE;
    specimen.ready = false;
    specimen.note = '';
    openDialog('specimen-dialog');
    ensureSpecimenFont();
  }

  async function ensureSpecimenFont() {
    if (specimen.loading) return;
    specimen.loading = true;
    specimen.note = '';
    $('spec-status').textContent = 'Preparing the font from this project\u2026';
    await new Promise(function (r) { setTimeout(r, 30); });
    try {
      releaseSpecimenFace();
      const made = await projectFace('FontCraftSpecimen');
      specimen.face = made.face;
      specimen.family = made.family;
    } catch (err) {
      specimen.note = 'The font from this project could not be made (' + (err && err.message ? err.message : 'unknown error') + '); the sheet uses a fallback serif.';
    }
    specimen.loading = false;
    drawSpecimen();
  }

  function drawSpecimen() {
    const canvas = $('spec-canvas');
    if (!canvas || !canvas.getContext) return;
    const font = state.font;
    const cps = fontCodepoints();
    const ctx = canvas.getContext('2d');
    const fontStack = specimenStack();
    const measure = function (text, px, face, weight) {
      ctx.font = (weight || '400') + ' ' + px + 'px ' + (face === 'ui' ? SPEC_UI_FONT : fontStack);
      return ctx.measureText(text).width;
    };
    const sheet = Specimen.sheet({
      family: font.family,
      style: font.style,
      designer: font.designer,
      licence: font.licence,
      unitsPerEm: font.unitsPerEm,
      glyphCount: cps.size,
      cps: cps,
      sample: $('spec-sample').value,
      caps: $('spec-caps').checked,
      measure: measure
    });
    canvas.width = sheet.width;
    canvas.height = sheet.height;
    const css = theme();
    ctx.save();
    ctx.fillStyle = css.paper;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.fillStyle = css.line;
    sheet.rules.forEach(function (rule) { ctx.fillRect(rule.x, rule.y, rule.w, 1); });
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    sheet.rows.forEach(function (row) {
      ctx.font = row.weight + ' ' + row.px + 'px ' + (row.face === 'ui' ? SPEC_UI_FONT : fontStack);
      ctx.fillStyle = row.color === 'muted' ? css.muted : css.fg;
      ctx.fillText(row.text, row.x, row.y);
    });
    ctx.restore();
    specimen.name = sheet.name;
    specimen.ready = true;
    let note = 'Specimen ready: ' + cps.size.toLocaleString('en-US') + (cps.size === 1 ? ' character' : ' characters') + ', ' + sheet.width + ' \u00d7 ' + sheet.height + ' px. Save PNG writes ' + sheet.name + '.';
    if (specimen.note) note = specimen.note + ' ' + note;
    $('spec-status').textContent = note;
  }

  function saveSpecimen() {
    const canvas = $('spec-canvas');
    if (!canvas || !specimen.ready) { flash('The specimen sheet is not ready yet.'); return; }
    const name = specimen.name || Specimen.fileName(state.font.family, state.font.style);
    canvas.toBlob(function (blob) {
      if (!blob) { flash('Could not make the PNG.'); return; }
      downloadBlob(blob, name);
      flash('Saved ' + name + '.');
    }, 'image/png');
  }

  // ---- character map (Build 12, ZFontManager Character map) ----

  /* Every printable character of the project and its source font, in code
   * point order. Controls, DEL..APC and surrogates are left out. */
  function charmapList() {
    return Array.from(fontCodepoints()).filter(function (cp) {
      return cp >= 33 && !(cp >= 0x7f && cp <= 0x9f) && !(cp >= 0xd800 && cp <= 0xdfff) && cp <= 0x10ffff;
    }).sort(function (a, b) { return a - b; });
  }

  function releaseCharmapFace() {
    if (charmap.face) { try { document.fonts.delete(charmap.face); } catch (err) { /* face gone */ } }
    charmap.face = null;
    charmap.family = '';
  }

  /* Build 14: glyph details of the picked character (Typestash glyph map:
   * click to inspect). */
  function charmapInfoText(cp) {
    const g = Model.glyphFor(state.font, cp);
    const name = g ? g.name : Model.glyphName(cp);
    const head = charText(cp) + ' \u00b7 ' + codeLabel(cp) + ' \u00b7 glyph ' + name;
    if (!g) return head + ' \u00b7 in the source font only (not in this project yet)';
    let text = head + ' \u00b7 advance ' + g.advance;
    const shapes = g.contours.length;
    if (!shapes) return text + ' \u00b7 no outlines yet';
    let points = 0;
    g.contours.forEach(function (c) { points += c.length; });
    return text + ' \u00b7 ' + shapes + (shapes === 1 ? ' shape' : ' shapes') + ', ' + points + (points === 1 ? ' point' : ' points');
  }

  function renderCharmapInfo() {
    const info = $('cm-info');
    if (!info) return;
    if (charmap.picked === null) { info.textContent = 'Click a character to copy it and see its glyph details here.'; return; }
    info.textContent = charmapInfoText(charmap.picked);
  }

  function openCharmap() {
    charmap.shown = CM_STEP;
    charmap.note = '';
    charmap.picked = null;
    $('cm-size').value = String(charmap.size);
    $('cm-size-out').textContent = charmap.size + ' px';
    $('cm-lang').value = charmap.lang || '';
    charmap.query = '';
    $('cm-search').value = '';
    renderCharmap();
    openDialog('charmap-dialog');
    ensureCharmapFont();
  }

  async function ensureCharmapFont() {
    if (charmap.loading) return;
    charmap.loading = true;
    charmap.note = '';
    renderCharmap(); // the status line says the font is on its way
    await new Promise(function (r) { setTimeout(r, 30); });
    try {
      releaseCharmapFace();
      const made = await projectFace('FontCraftCharMap');
      charmap.face = made.face;
      charmap.family = made.family;
    } catch (err) {
      charmap.note = 'The font from this project could not be made (' + (err && err.message ? err.message : 'unknown error') + '); the characters use a fallback serif.';
    }
    charmap.loading = false;
    renderCharmap();
  }

  function renderCharmap() {
    const grid = $('cm-grid');
    if (!grid) return;
    const all = charmapList();
    // Build 13: Language Support, after Font Manager's character map sidebar.
    const lang = charmap.lang ? Langs.language(charmap.lang) : null;
    const cov = lang ? Langs.coverage(all, lang) : null;
    const want = lang ? new Set(Langs.chars(lang)) : null;
    const pool = want ? all.filter(function (cp) { return want.has(cp); }) : all;
    // Build 16: search by character, code point or glyph name, after the search bar of Font Manager's character map.
    const found = CharmapFind.filter(pool, charmap.query, Model.glyphName);
    const parsed = found.parsed;
    const list = found.cps;
    if (charmap.picked !== null && list.indexOf(charmap.picked) < 0) charmap.picked = null;
    const count = $('cm-count');
    if (count) {
      if (lang) {
        let text = lang.name + ': ' + cov.have.length.toLocaleString('en-US') + ' of ' + cov.total.toLocaleString('en-US') + ' characters in this font.';
        if (!pool.length) text += ' No characters of ' + lang.name + ' are in this font yet.';
        else if (cov.missing.length) text += ' ' + cov.missing.length + ' missing. Click one to copy it.';
        else text += ' Complete. Click one to copy it.';
        count.textContent = text;
      } else {
        count.textContent = all.length
          ? all.length.toLocaleString('en-US') + (all.length === 1 ? ' character' : ' characters') + ' in this font. Click one to copy it.'
          : 'This font has no characters yet. Add characters in the Characters tab.';
      }
    }
    grid.style.setProperty('--cm-size', charmap.size + 'px');
    grid.style.fontFamily = (charmap.family ? '"' + charmap.family + '", ' : '') + 'Georgia, "Times New Roman", serif';
    grid.textContent = '';
    const shown = list.slice(0, charmap.shown);
    shown.forEach(function (cp) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cm-cell' + (cp === charmap.picked ? ' sel' : '');
      cell.dataset.cp = String(cp);
      cell.textContent = String.fromCodePoint(cp);
      cell.title = codeLabel(cp) + ' \u00b7 ' + Model.glyphName(cp) + ' \u00b7 click to copy';
      cell.setAttribute('aria-label', 'Copy ' + codeLabel(cp) + ' ' + Model.glyphName(cp));
      if (cp === charmap.picked) cell.setAttribute('aria-pressed', 'true');
      grid.appendChild(cell);
    });
    const more = $('cm-more');
    if (more) {
      const left = list.length - shown.length;
      more.hidden = left <= 0;
      more.textContent = 'Show ' + Math.min(CM_STEP, left) + ' more (' + left + ' left)';
    }
    const status = $('cm-status');
    if (status) {
      let text = 'Characters come from this project and its source font, drawn in the font.';
      if (charmap.loading) text = 'Preparing the font from this project\u2026';
      else if (charmap.note) text = charmap.note;
      else if (parsed.kind !== 'empty') text = CharmapFind.status(charmap.query, list.length, lang ? lang.name : '');
      else if (lang) text = 'Filtered to ' + lang.name + ' (' + cov.total + ' characters), like the Language Support list of Font Manager.';
      status.textContent = text;
    }
    renderCharmapInfo();
  }

  /* Build 16: copy the character and pick its cell (click, or Enter in the
   * Find field picks and copies the first match). */
  function charmapPick(cp) {
    const grid = $('cm-grid');
    const cell = grid ? grid.querySelector('.cm-cell[data-cp="' + cp + '"]') : null;
    copyText(charText(cp), 'character');
    if (cell) {
      cell.classList.add('copied');
      setTimeout(function () { cell.classList.remove('copied'); }, 400);
    }
    charmap.picked = cp;
    if (grid) {
      grid.querySelectorAll('.cm-cell.sel').forEach(function (el) { el.classList.remove('sel'); el.removeAttribute('aria-pressed'); });
    }
    if (cell) {
      cell.classList.add('sel');
      cell.setAttribute('aria-pressed', 'true');
      if (cell.scrollIntoView) cell.scrollIntoView({ block: 'nearest' });
    }
    renderCharmapInfo();
  }

  // ---- font categories and properties (Build 13, Font Manager) ----

  /* The Categories block of the inspector: Font Manager's automatic
   * categories for this font (Weight, Width, Slant, Spacing), with the
   * advance facts that Width and Spacing come from. */
  function updateCategories() {
    const note = $('cat-note');
    if (!note) return;
    const cat = Classify.classify(state.font);
    $('cat-weight').textContent = cat.weight;
    $('cat-width').textContent = cat.width;
    $('cat-slant').textContent = cat.slant;
    $('cat-spacing').textContent = cat.spacing;
    if (cat.stats.count) {
      note.textContent = 'From the style name and ' + cat.stats.count.toLocaleString('en-US') + ' outlined ' +
        (cat.stats.count === 1 ? 'character' : 'characters') + '; mean advance ' + cat.stats.avgAdvance.toLocaleString('en-US') +
        ' units (' + Math.round(cat.stats.ratio * 100) + '% of the em).';
    } else {
      note.textContent = 'Weight and Slant come from the style name. Add outlines to a character to estimate Width and Spacing.';
    }
  }

  function propRows(host, rows) {
    if (!host) return;
    host.textContent = '';
    rows.forEach(function (pair) {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = pair[0];
      const td = document.createElement('td');
      td.textContent = pair[1];
      tr.appendChild(th);
      tr.appendChild(td);
      host.appendChild(tr);
    });
  }

  /* Build 17: Family and PostScript name rows get a Copy button (ZFontManager:
   * click a font's name to copy it). The value sits in its own span. */
  function addNameCopy(host, names) {
    if (!host) return;
    Array.from(host.querySelectorAll('tr')).forEach(function (tr) {
      const th = tr.querySelector('th');
      const td = tr.querySelector('td');
      if (!th || !td || names.indexOf(th.textContent) < 0) return;
      const value = td.textContent;
      if (!value || value === '—') return;
      const span = document.createElement('span');
      span.className = 'prop-val';
      span.textContent = value;
      td.textContent = '';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'prop-copy';
      btn.textContent = 'Copy';
      btn.title = 'Copy the ' + th.textContent.toLowerCase() + ': ' + value;
      btn.dataset.copy = th.textContent;
      btn.addEventListener('click', function () { copyPropName(th.textContent, value); });
      td.appendChild(span);
      td.appendChild(btn);
    });
  }

  function copyPropName(what, value) {
    const note = $('prop-copy-note');
    const kind = what.toLowerCase();
    const done = function () { if (note) note.textContent = 'Copied ' + kind + ': ' + value + '.'; };
    const failed = function () { if (note) note.textContent = 'Could not copy the ' + kind + '.'; };
    const fallback = function () { if (legacyCopy(value)) done(); else failed(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).then(done, fallback);
    else fallback();
  }

  /* View › Font properties…: the metadata of this project and its source
   * font, and the automatic categories. Facts only: the font is not changed. */
  function openProperties() {
    const copyNote = $('prop-copy-note');
    if (copyNote) copyNote.textContent = '';
    const font = state.font;
    const glyphs = Object.keys(font.glyphs).map(function (name) { return font.glyphs[name]; });
    const named = glyphs.filter(function (g) { return g && Number.isInteger(g.cp); });
    const cps = fontCodepoints();
    let outlined = 0;
    let contours = 0;
    let nodes = 0;
    named.forEach(function (g) {
      if (g.contours.length) outlined++;
      contours += g.contours.length;
      g.contours.forEach(function (c) { nodes += c.length; });
    });
    const cat = Classify.classify(font);
    const nm = Classify.names(font);
    const pairs = Array.isArray(font.kerning) ? font.kerning.length : 0;
    // Build 16: the licence type of the project and of the source font (Font Manager License tab).
    const licence = FontInfo.licenceType(font.licence, '', '');
    let size = 0;
    try { size = Model.serializeFont(font).length; } catch (err) { size = 0; }
    propRows($('prop-project'), [
      ['Family', font.family || 'Untitled font'],
      ['Style', font.style || 'Regular'],
      ['Full name', nm.fullName],
      ['PostScript name', nm.postScriptName],
      ['Designer', font.designer || '—'],
      ['Licence', font.licence || '—'],
      ['Licence type', licence ? licence.name : '—'],
      ['Units per em', String(font.unitsPerEm)],
      ['Ascender / cap height', font.ascender + ' / ' + font.capHeight],
      ['x-height / descender', font.xHeight + ' / ' + font.descender],
      ['Glyphs', named.length.toLocaleString('en-US') + ' in the project, ' + cps.size.toLocaleString('en-US') + ' characters'],
      ['Outlines', outlined.toLocaleString('en-US') + ' characters, ' + contours.toLocaleString('en-US') + ' outlines, ' + nodes.toLocaleString('en-US') + ' points'],
      ['Kerning pairs', pairs.toLocaleString('en-US')],
      ['Project size', size.toLocaleString('en-US') + ' characters of JSON']
    ]);
    // Build 17: click a name to copy it (ZFontManager: click a font's name to copy it).
    addNameCopy($('prop-project'), ['Family', 'PostScript name']);
    propRows($('prop-categories'), [
      ['Weight', cat.weight],
      ['Width', cat.width],
      ['Slant', cat.slant],
      ['Spacing', cat.spacing],
      ['Mean advance', cat.stats.count ? cat.stats.avgAdvance.toLocaleString('en-US') + ' units (' + Math.round(cat.stats.ratio * 100) + '% of the em)' : '—'],
      ['Advance range', cat.stats.count ? cat.stats.minAdvance.toLocaleString('en-US') + '–' + cat.stats.maxAdvance.toLocaleString('en-US') + ' units' : '—'],
      ['Outlined characters', cat.stats.count.toLocaleString('en-US')]
    ]);
    const src = state.source;
    if (src) {
      // Build 16: the extra facts of Font Manager's Properties and License tabs.
      const info = FontInfo.licenceType(src.licence, src.copyright, src.licenceUrl);
      const srcRows = [];
      srcRows.push(['Family', src.family || '—']);
      srcRows.push(['Style', src.style || '—']);
      srcRows.push(['Full name', src.fullName || '—']);
      srcRows.push(['PostScript name', src.postScriptName || '—']);
      srcRows.push(['Version', src.version || '—']);
      srcRows.push(['Designer', src.designer || '—']);
      if (src.designerUrl) srcRows.push(['Designer URL', src.designerUrl]);
      const vendor = src.vendor || src.vendorId || '';
      if (vendor) srcRows.push(['Vendor', vendor]);
      srcRows.push(['Licence', src.licence || '—']);
      srcRows.push(['Licence type', info ? info.name : '—']);
      const licenceLink = info && info.url ? info.url : (src.licenceUrl || '');
      if (licenceLink) srcRows.push(['Licence URL', licenceLink]);
      if (src.copyright) srcRows.push(['Copyright', src.copyright]);
      if (src.description) srcRows.push(['Description', src.description]);
      srcRows.push(['Outlines', src.outline === 'cff' ? 'OpenType CFF (cubic curves)' : 'TrueType (quadratic curves)']);
      const embed = FontInfo.embedding(src.fsType);
      if (embed) srcRows.push(['Embedding', embed]);
      const kind = FontInfo.familyKind(src.panose);
      if (kind) srcRows.push(['Family kind', kind + ' (PANOSE ' + src.panose.join(' ') + ')']);
      // Build 18: the category that tuna-fonts works out from the file (PANOSE,
      // sFamilyClass, code pages, then the name) and its OpenType features.
      const fileCat = Category.classify({ family: src.family, panose: src.panose, familyClass: src.familyClass, codepages: src.codepages, unicode: src.unicode });
      srcRows.push(['Category', fileCat.subName ? fileCat.name + ' · ' + fileCat.subName : fileCat.name]);
      const feats = FontInfo.featureSummary(src.opentypeFeatures);
      if (feats) srcRows.push(['OpenType features', feats]);
      srcRows.push(['Glyphs', src.glyphCount.toLocaleString('en-US') + ', ' + src.codepoints().length.toLocaleString('en-US') + ' characters']);
      srcRows.push(['Units per em', String(src.unitsPerEm)]);
      srcRows.push(['File size', src.size.toLocaleString('en-US') + ' bytes']);
      srcRows.push(['Tables', (src.tables || []).join(', ') || '—']);
      propRows($('prop-source'), srcRows);
      addNameCopy($('prop-source'), ['Family', 'PostScript name']);
    } else if (font.source) {
      propRows($('prop-source'), [
        ['Source', 'Not connected: ' + (font.source.file || 'source font') + ' (' + (font.source.glyphs || 0).toLocaleString('en-US') + ' glyphs)'],
        ['Note', 'The font bytes are not in this browser. Import the file again to see its metadata here.']
      ]);
    } else {
      propRows($('prop-source'), [['Source', 'None: drawn in FontCraft']]);
    }
    // Build 15: preflight checks, like the checks FontWizard runs before a change.
    let outlinedChars = 0;
    cps.forEach(function (cp) { if (glyphHasOutline(cp)) outlinedChars++; });
    const preflight = Preflight.run(font, {
      chars: cps.size,
      outlined: outlinedChars,
      projectGlyphs: glyphs.length,
      limit: Model.LIMITS.glyphs,
      source: state.source
        ? { state: 'connected', file: (font.source && font.source.file) || '', glyphs: state.source.glyphCount }
        : (font.source ? { state: 'off', file: font.source.file || '', glyphs: font.source.glyphs || 0 } : null)
    });
    renderPreflight(preflight);
    openDialog('properties-dialog');
  }

  // ---- backups, preflight checks and copying from the source (Build 15, FontWizard) ----

  function renderPreflight(report) {
    const host = $('prop-checks');
    if (!host) return;
    host.textContent = '';
    const marks = { ok: '\u2713', note: '\u00b7', warn: '!' };
    report.rows.forEach(function (row) {
      const tr = document.createElement('tr');
      tr.className = 'check-' + row.state;
      tr.dataset.check = row.id;
      const th = document.createElement('th');
      th.scope = 'row';
      const mark = document.createElement('span');
      mark.className = 'check-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = marks[row.state] || '';
      th.appendChild(mark);
      th.appendChild(document.createTextNode(row.label));
      const td = document.createElement('td');
      td.textContent = row.text;
      tr.appendChild(th);
      tr.appendChild(td);
      host.appendChild(tr);
    });
    const sum = $('prop-checks-summary');
    if (sum) sum.textContent = report.summary;
  }

  function backupId(now) {
    return 'b' + now.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function loadBackups() {
    try { backups = Backup.clean(localStorage.getItem(Backup.KEY)); } catch (err) { backups = []; }
  }

  function saveBackups() {
    try { localStorage.setItem(Backup.KEY, JSON.stringify(backups)); return true; } catch (err) { return false; }
  }

  function backupWhen(at) {
    const d = new Date(at);
    if (isNaN(d.getTime())) return at;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear() + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function countWords(n, one, many) {
    return n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many);
  }

  function renderBackups() {
    const list = $('backup-list');
    if (!list) return;
    list.textContent = '';
    if (!backups.length) {
      const empty = document.createElement('p');
      empty.className = 'bk-empty';
      empty.textContent = 'No backups yet. Press Back up now to keep a copy of this project here.';
      list.appendChild(empty);
      return;
    }
    backups.forEach(function (entry) {
      const row = document.createElement('div');
      row.className = 'bk-row';
      row.setAttribute('role', 'listitem');
      row.dataset.id = entry.id;
      const main = document.createElement('div');
      main.className = 'bk-main';
      const label = document.createElement('span');
      label.className = 'bk-label';
      label.textContent = Backup.label(entry);
      const meta = document.createElement('span');
      meta.className = 'bk-meta';
      meta.textContent = backupWhen(entry.at) + ' \u00b7 ' + countWords(entry.glyphs, 'glyph', 'glyphs') + ' \u00b7 ' + countWords(entry.chars, 'character', 'characters') + ' \u00b7 ' + entry.size.toLocaleString('en-US') + ' characters of JSON';
      main.appendChild(label);
      main.appendChild(meta);
      const restore = document.createElement('button');
      restore.type = 'button';
      restore.className = 'btn bk-restore';
      restore.textContent = 'Restore';
      restore.title = 'Put this backup back as this project (one Undo step)';
      restore.addEventListener('click', function () { restoreBackup(entry.id); });
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn bk-delete';
      del.textContent = 'Delete';
      del.title = 'Remove this backup';
      del.addEventListener('click', function () { deleteBackup(entry.id); });
      row.appendChild(main);
      row.appendChild(restore);
      row.appendChild(del);
      list.appendChild(row);
    });
  }

  function openBackups() {
    renderBackups();
    $('backup-note').textContent = '';
    openDialog('backups-dialog');
  }

  function makeBackup() {
    const text = Model.serializeFont(state.font);
    const now = new Date();
    const entry = Backup.create(text, {
      family: state.font.family,
      style: state.font.style,
      glyphs: Object.keys(state.font.glyphs).length,
      chars: fontCodepoints().size
    }, now.toISOString(), backupId(now.getTime()));
    const next = Backup.add(backups, entry);
    if (!next.length) { $('backup-note').textContent = 'The backup could not be made.'; return; }
    const old = backups;
    backups = next;
    if (!saveBackups()) {
      backups = old;
      $('backup-note').textContent = 'The backup could not be saved: browser storage is full or off.';
      return;
    }
    renderBackups();
    const note = 'Backed up ' + Backup.label(entry) + ' (' + countWords(entry.glyphs, 'glyph', 'glyphs') + '). ' + backups.length + ' of ' + Backup.MAX + ' backups kept.';
    $('backup-note').textContent = note;
    flash(note);
  }

  function deleteBackup(id) {
    backups = Backup.remove(backups, id);
    saveBackups();
    renderBackups();
    $('backup-note').textContent = backups.length
      ? 'Deleted the backup. ' + backups.length + ' of ' + Backup.MAX + ' backups kept.'
      : 'Deleted the backup. No backups left.';
  }

  function restoreBackup(id) {
    const entry = backups.find(function (e) { return e.id === id; });
    if (!entry) return;
    const font = Model.parseFont(entry.text);
    if (!font) { $('backup-note').textContent = 'This backup could not be read; the project is unchanged.'; return; }
    const prevSource = state.font.source ? state.font.source.key : '';
    const nextSource = font.source ? font.source.key : '';
    mutate(function () {
      state.font = font;
      state.working = {};
      state.srcCps = null;
      if (nextSource !== prevSource) state.source = null;
      clearEditState();
      ensurePicked();
    });
    afterChange();
    renderBackups();
    const note = 'Restored the backup of ' + Backup.label(entry) + '. Ctrl+Z brings the project back.';
    $('backup-note').textContent = note;
    flash(note);
    if (nextSource && !state.source) restoreSource(true);
  }

  function sourceCopyPlan() {
    const replace = !!($('sc-replace') && $('sc-replace').checked);
    const mode = $('sc-mode-latin') && $('sc-mode-latin').checked ? 'latin' : 'all';
    const existing = new Set();
    Object.keys(state.font.glyphs).forEach(function (name) {
      const g = state.font.glyphs[name];
      if (g && Number.isInteger(g.cp)) existing.add(g.cp);
    });
    const cps = sourceCodepoints();
    const free = Math.max(0, Model.LIMITS.glyphs - Object.keys(state.font.glyphs).length);
    const base = SourceCopy.plan(cps, existing, { mode: mode, replace: false });
    const limit = free + (replace ? base.skipped : 0);
    return { plan: SourceCopy.plan(cps, existing, { mode: mode, replace: replace, limit: limit }), free: free };
  }

  function renderSourceCopy() {
    const planEl = $('sc-plan');
    const copyBtn = $('sc-copy');
    if (!planEl || !copyBtn) return;
    if (!state.source) {
      planEl.textContent = 'The source font is not connected. Import the font file again to copy its characters.';
      copyBtn.disabled = true;
      copyBtn.textContent = 'Copy characters';
      return;
    }
    const made = sourceCopyPlan();
    const plan = made.plan;
    const freeNote = 'Free glyph slots in this project: ' + made.free + ' of ' + Model.LIMITS.glyphs + '.';
    planEl.textContent = SourceCopy.describe(plan) + ' ' + freeNote;
    copyBtn.disabled = !plan.copy.length;
    copyBtn.textContent = plan.copy.length
      ? 'Copy ' + plan.copy.length.toLocaleString('en-US') + (plan.copy.length === 1 ? ' character' : ' characters')
      : 'Nothing to copy';
  }

  function openSourceCopy() {
    if (!state.source) { flash('No source font is connected. Import the font file again to copy its characters.'); return; }
    $('sc-note').textContent = '';
    renderSourceCopy();
    openDialog('sourcecopy-dialog');
  }

  function copyFromSource() {
    if (!state.source) return;
    const made = sourceCopyPlan();
    const plan = made.plan;
    if (!plan.copy.length) {
      $('sc-note').textContent = 'Nothing to copy: ' + SourceCopy.describe(plan);
      return;
    }
    const source = state.source;
    let copied = 0;
    mutate(function () {
      plan.copy.forEach(function (cp) {
        const gid = source.gidForCp(cp);
        if (!gid) return;
        const g = Model.createGlyph(cp, source.advance(gid));
        g.contours = source.contours(gid);
        state.font.glyphs[Model.glyphName(cp)] = g;
        copied++;
      });
      state.working = {};
    });
    afterChange();
    renderSourceCopy();
    let note = 'Copied ' + copied.toLocaleString('en-US') + ' ' + (copied === 1 ? 'character' : 'characters') + ' from the source font into this project.';
    if (plan.full) note += ' The project is full (' + Model.LIMITS.glyphs + ' glyphs); ' + plan.extra.toLocaleString('en-US') + ' ' + (plan.extra === 1 ? 'character stays' : 'characters stay') + ' in the source font.';
    if (plan.skipped) note += ' ' + plan.skipped.toLocaleString('en-US') + ' already in this project ' + (plan.skipped === 1 ? 'was' : 'were') + ' skipped.';
    $('sc-note').textContent = note;
    flash(note);
  }

  // ---- build number ----

  async function loadBuild() {
    // file:// cannot fetch: the static build marks in index.html stay.
    if (location.protocol === 'file:') return;
    try {
      const res = await fetch('./build.json', { cache: 'no-store' });
      if (!res.ok) return;
      const build = await res.json();
      if (!build || build.app !== 'fontcraft') return;
      state.build = build;
      const label = build.build || build.revision || '?';
      $('build-name').textContent = 'v' + (build.version || 1);
      $('build-rev').textContent = build.revision ? ' · ' + build.revision : '';
      $('status-build').textContent = 'Build ' + label;
      const about = $('about-build');
      if (about) about.textContent = 'FontCraft v' + (build.version || 1) + ' · Build ' + label;
    } catch (err) {
      /* file:// has no fetch; the page keeps its default mark */
    }
  }

  // ---- events ----

  $('undo-btn').addEventListener('click', undo);
  $('redo-btn').addEventListener('click', redo);
  $('open-file').addEventListener('change', function () {
    const input = $('open-file');
    const file = input.files && input.files[0];
    input.value = '';
    if (file) openAnyFile(file);
  });
  $('add-char-btn').addEventListener('click', function () { openChars(); });
  $('chars-close').addEventListener('click', function () { $('chars-dialog').close(); });
  $('chars-add').addEventListener('click', addCharacters);
  $('chars-input').addEventListener('input', updateCharsPreview);
  $('imgfont-close').addEventListener('click', closeImgFont);
  $('imgfont-go').addEventListener('click', convertImages);
  $('imgfont-pick').addEventListener('click', function () { $('imgfont-files').click(); });
  $('imgfont-files').addEventListener('change', function () { setImgFontFiles($('imgfont-files')); });
  $('imgfont-sheet-pick').addEventListener('click', function () { $('imgfont-sheet-file').click(); });
  $('imgfont-sheet-file').addEventListener('change', function () { setImgFontSheet($('imgfont-sheet-file')); });
  $('imgfont-replace').addEventListener('change', updateImgFontPlan);
  $('imgfont-preset').addEventListener('change', updateImgFontPlan);
  document.querySelectorAll('#imgfont-dialog input[name="imgfont-mode"]').forEach(function (r) {
    r.addEventListener('change', function () {
      if (!r.checked) return;
      imgfont.mode = r.value === 'sheet' ? 'sheet' : 'files';
      syncImgFontMode();
      updateImgFontPlan();
    });
  });
  ['imgfont-rows', 'imgfont-cols', 'imgfont-first'].forEach(function (id) {
    $(id).addEventListener('input', function () { renderImgFontSheet(); updateImgFontPlan(); });
  });
  $('imgfont-dialog').addEventListener('cancel', function (e) { if (imgfont.busy) e.preventDefault(); });
  $('imgfont-dialog').addEventListener('close', function () {
    imgfont.files.forEach(function (f) { URL.revokeObjectURL(f.url); });
    imgfont.files = [];
    if (imgfont.sheet && imgfont.sheet.url) URL.revokeObjectURL(imgfont.sheet.url);
    imgfont.sheet = null;
    imgfont.skipped = [];
  });
  $('import-picture-btn').addEventListener('click', function () { $('picture-file').click(); });
  $('imgfont-btn').addEventListener('click', openImgFont);
  $('picture-btn').addEventListener('click', function () { $('picture-file').click(); });
  $('picture-file').addEventListener('change', function () { importPictureFile($('picture-file')); });
  $('picture-remove-btn').addEventListener('click', removePicture);
  $('trace-btn').addEventListener('click', traceNow);
  $('preview-btn').addEventListener('click', openPreview);
  $('spacing-btn').addEventListener('click', openSpacing);
  $('transform-btn').addEventListener('click', openTransform);
  $('extrema-btn').addEventListener('click', addExtremaGlyph);
  $('cleanup-btn').addEventListener('click', cleanupGlyph);
  $('direction-btn').addEventListener('click', correctDirectionGlyph);
  $('validate-btn').addEventListener('click', openValidate);
  $('tf-apply').addEventListener('click', applyTransform);
  $('tf-close').addEventListener('click', function () { $('transform-dialog').close(); });
  $('transform-dialog').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') {
      e.preventDefault();
      applyTransform();
    }
  });
  $('val-fix-all').addEventListener('click', fixValidateAll);
  $('val-close').addEventListener('click', function () { $('validate-dialog').close(); });

  // ---- Build 11: Handle, Outlines, Languages and Appearance ----
  $('handle-apply').addEventListener('click', applyHandle);
  ['handle-angle', 'handle-length'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); applyHandle(); }
    });
  });
  $('outline-list').addEventListener('click', function (e) {
    const btn = e.target && e.target.closest ? e.target.closest('.outline-rev') : null;
    if (!btn) return;
    reverseContour(Number(btn.dataset.contour));
  });
  $('langs-btn').addEventListener('click', openLanguages);
  $('lang-close').addEventListener('click', function () { $('langs-dialog').close(); });
  $('lang-gen').addEventListener('click', generateMissing);
  $('lang-list').addEventListener('click', function (e) {
    const row = e.target && e.target.closest ? e.target.closest('.lang-row') : null;
    if (!row) return;
    langPicked = row.dataset.code;
    renderLanguages();
  });
  $('theme-close').addEventListener('click', function () { $('theme-dialog').close(); });
  // Build 12: appearance extras (accent colour and interface font).
  $('accent-color').addEventListener('input', function () { setAccent($('accent-color').value); });
  $('accent-reset').addEventListener('click', function () { setAccent(null); });
  $('ui-font').addEventListener('change', function () { setUiFont($('ui-font').value); });

  // Build 17: organizer (tags, favorites, notes) and the compare view.
  $('org-fav').addEventListener('click', toggleOrgFavorite);
  $('org-tag-add').addEventListener('click', addOrgTag);
  $('org-tag-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); addOrgTag(); }
  });
  $('org-note').addEventListener('input', onOrgNote);
  $('org-search').addEventListener('input', function () { org.query = $('org-search').value; renderOrganizeList(); });
  $('org-tag-filter').addEventListener('change', function () { org.tag = $('org-tag-filter').value; renderOrganizeList(); });
  $('org-fav-only').addEventListener('change', function () { org.favorites = $('org-fav-only').checked; renderOrganizeList(); });
  $('org-export').addEventListener('click', exportOrganize);
  $('org-import').addEventListener('click', function () { $('org-file').click(); });
  $('org-file').addEventListener('change', function () {
    const file = $('org-file').files && $('org-file').files[0];
    importOrganize(file);
    $('org-file').value = '';
  });
  $('org-close').addEventListener('click', function () { $('organize-dialog').close(); });
  $('cmp-sample').addEventListener('input', function () { compare.text = $('cmp-sample').value; renderCompare(); });
  $('cmp-size').addEventListener('input', function () {
    compare.size = Compare.clampSize($('cmp-size').value);
    $('cmp-size-out').textContent = compare.size + ' px';
    renderCompare();
  });
  $('cmp-view').addEventListener('click', function (ev) {
    const btn = ev.target && ev.target.closest ? ev.target.closest('.cmp-view-btn') : null;
    if (!btn || !btn.dataset.view) return;
    compare.view = Compare.cleanView(btn.dataset.view);
    renderCompareViews();
    renderCompare();
  });
  $('cmp-close').addEventListener('click', function () { $('compare-dialog').close(); });
  $('compare-dialog').addEventListener('close', function () {
    compare.token += 1;
    compare.key = '';
    compare.items = [];
    compare.hidden = [];
    releaseCompareFaces();
  });

  // Build 19: pairing controls (Typestash pairing).
  $('pair-with').addEventListener('change', function () {
    const pick = $('pair-with').value;
    if (Pairing.pick(pair.lanes, pair.heading, pick)) pair.body = pick;
    renderPairChoices();
    renderPair();
  });
  $('pair-suggest').addEventListener('click', function () {
    const id = Pairing.suggest(pair.lanes, pair.heading, Math.random);
    if (id) pair.body = id;
    renderPairChoices();
    renderPair();
  });
  $('pair-swap').addEventListener('click', function () {
    if (!Pairing.pick(pair.lanes, pair.body, pair.heading)) return;
    const swapped = Pairing.swap(pair.heading, pair.body);
    pair.heading = swapped.heading;
    pair.body = swapped.body;
    renderPairChoices();
    renderPair();
  });
  $('pair-heading-text').addEventListener('input', function () {
    pair.headingText = $('pair-heading-text').value;
    $('pair-heading-sample').textContent = pair.headingText || Pairing.TITLE;
  });
  $('pair-body-text').addEventListener('input', function () {
    pair.bodyText = $('pair-body-text').value;
    $('pair-para-sample').textContent = pair.bodyText || Pairing.TEXT;
  });
  $('pair-title-size').addEventListener('input', function () {
    pair.titleSize = Pairing.clampTitleSize($('pair-title-size').value);
    applyPairSizes();
  });
  $('pair-body-size').addEventListener('input', function () {
    pair.bodySize = Pairing.clampBodySize($('pair-body-size').value);
    applyPairSizes();
  });
  $('pair-close').addEventListener('click', function () { $('pair-dialog').close(); });
  $('pair-dialog').addEventListener('close', function () {
    pair.token += 1;
    pair.key = '';
    pair.families = [];
    releasePairFaces();
  });

  // Build 20: app font controls (mtpFontManager AppFont and Dynamic Types).
  $('af-app').addEventListener('change', function () {
    appFont.data.app = $('af-app').value || 'project';
    saveAppFont();
    renderAppFont();
  });
  $('af-category').addEventListener('change', function () {
    appFont.data.category = AppFont.cleanCategory($('af-category').value);
    saveAppFont();
    renderAppFont();
  });
  $('af-reset').addEventListener('click', function () {
    if (!appFont.data) return;
    appFont.data = AppFont.defaults();
    saveAppFont();
    fillAppFontSelects();
    renderAppFont();
  });
  $('af-close').addEventListener('click', function () { $('appfont-dialog').close(); });
  $('appfont-dialog').addEventListener('close', function () {
    appFont.token += 1;
    appFont.key = '';
    releaseAppFontFaces();
  });

  // Build 21: QuickLook controls (yunatype QuickLook).
  $('ql-sample').addEventListener('input', function () {
    ql.text = $('ql-sample').value;
    $('ql-preset').value = QuickLook.matchPreset(ql.text);
    renderQuickLook();
  });
  $('ql-preset').addEventListener('change', function () {
    const id = $('ql-preset').value;
    if (!id) return;
    const hit = QuickLook.PRESETS.filter(function (p) { return p.id === id; })[0];
    if (!hit) return;
    ql.text = hit.text;
    $('ql-sample').value = hit.text;
    renderQuickLook();
  });
  $('ql-size').addEventListener('input', function () {
    ql.size = QuickLook.clampSize($('ql-size').value);
    $('ql-size-out').textContent = ql.size + ' px';
    renderQuickLook();
  });
  $('quicklook-dialog').addEventListener('keydown', function (e) {
    const tag = ((e.target && e.target.tagName) || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    let next = '';
    if (e.key === 'ArrowDown') next = QuickLook.step(ql.lanes, ql.cur, 1);
    else if (e.key === 'ArrowUp') next = QuickLook.step(ql.lanes, ql.cur, -1);
    else if (e.key === 'ArrowRight') next = QuickLook.stepWeight(ql.lanes, ql.cur, 1);
    else if (e.key === 'ArrowLeft') next = QuickLook.stepWeight(ql.lanes, ql.cur, -1);
    else return;
    e.preventDefault();
    if (next && next !== ql.cur) {
      ql.cur = next;
      renderQuickLook();
    }
  });
  $('ql-close').addEventListener('click', function () { $('quicklook-dialog').close(); });
  $('quicklook-dialog').addEventListener('close', function () {
    ql.token += 1;
    ql.key = '';
    releaseQuickLookFaces();
  });

  // Build 18: font collection dialog (tuna-fonts reads every face of a .ttc).
  $('ttc-import').addEventListener('click', importCollectionFace);
  $('ttc-close').addEventListener('click', closeCollection);
  $('ttc-dialog').addEventListener('close', function () {
    collection = { bytes: null, fileName: '', faces: [], pick: -1 };
  });

  // Build 18: drop a font or a FontCraft project on the window to open it,
  // like dropping files on tuna-fonts.
  let dropDepth = 0;
  function dropHasFiles(e) {
    const dt = e.dataTransfer;
    if (!dt || !dt.types) return false;
    for (let i = 0; i < dt.types.length; i++) if (dt.types[i] === 'Files') return true;
    return false;
  }
  window.addEventListener('dragenter', function (e) {
    if (!dropHasFiles(e)) return;
    e.preventDefault();
    dropDepth += 1;
    $('drop-overlay').hidden = false;
  });
  window.addEventListener('dragover', function (e) {
    if (!dropHasFiles(e)) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'copy'; } catch (err) { /* old browser */ }
  });
  window.addEventListener('dragleave', function (e) {
    if (!dropHasFiles(e)) return;
    dropDepth = Math.max(0, dropDepth - 1);
    if (!dropDepth) $('drop-overlay').hidden = true;
  });
  window.addEventListener('drop', function (e) {
    if (!dropHasFiles(e)) return;
    e.preventDefault();
    dropDepth = 0;
    $('drop-overlay').hidden = true;
    const dt = e.dataTransfer;
    let file = dt.files && dt.files[0];
    if (!file && dt.items) {
      for (let i = 0; i < dt.items.length; i++) {
        const it = dt.items[i];
        if (it.kind === 'file') { file = it.getAsFile(); if (file) break; }
      }
    }
    if (file) openAnyFile(file);
  });

  // Build 12: command palette.
  $('palette-btn').addEventListener('click', openPalette);
  $('palette-input').addEventListener('input', renderPalette);
  $('palette-input').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); movePalette(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); movePalette(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); runPaletteActive(); }
    else if (e.key === 'Escape') { e.preventDefault(); $('palette-dialog').close(); }
  });
  $('palette-list').addEventListener('click', function (e) {
    const row = e.target && e.target.closest ? e.target.closest('.palette-row') : null;
    if (!row || row.disabled) return;
    const item = palette.shown[Number(row.dataset.index)];
    if (item) runPaletteItem(item);
  });
  $('palette-close').addEventListener('click', function () { $('palette-dialog').close(); });
  $('palette-dialog').addEventListener('close', function () { palette.shown = []; palette.active = -1; });

  // Build 12: specimen sheet.
  $('spec-sample').addEventListener('input', drawSpecimen);
  $('spec-caps').addEventListener('change', drawSpecimen);
  $('spec-save').addEventListener('click', saveSpecimen);
  $('spec-close').addEventListener('click', function () { $('specimen-dialog').close(); });
  $('specimen-dialog').addEventListener('close', function () { releaseSpecimenFace(); specimen.ready = false; });

  // Build 12: character map.
  $('cm-grid').addEventListener('click', function (e) {
    const cell = e.target && e.target.closest ? e.target.closest('.cm-cell') : null;
    if (!cell) return;
    const cp = Number(cell.dataset.cp);
    if (!Number.isFinite(cp)) return;
    // Build 14: the clicked character is also the picked one; its details show below the grid.
    charmapPick(cp);
  });
  $('cm-size').addEventListener('input', function () {
    const v = Number($('cm-size').value);
    if (!Number.isFinite(v)) return;
    charmap.size = Math.max(16, Math.min(96, Math.round(v)));
    $('cm-size-out').textContent = charmap.size + ' px';
    $('cm-grid').style.setProperty('--cm-size', charmap.size + 'px');
  });
  $('cm-more').addEventListener('click', function () { charmap.shown += CM_STEP; renderCharmap(); });
  $('cm-close').addEventListener('click', function () { $('charmap-dialog').close(); });
  $('charmap-dialog').addEventListener('close', function () { releaseCharmapFace(); });
  // Build 13: language filter of the character map (Font Manager Language Support).
  Langs.LANGUAGES.forEach(function (lang) {
    const opt = document.createElement('option');
    opt.value = lang.code;
    opt.textContent = lang.name;
    $('cm-lang').appendChild(opt);
  });
  $('cm-lang').addEventListener('change', function () {
    charmap.lang = $('cm-lang').value;
    charmap.shown = CM_STEP;
    renderCharmap();
  });
  // Build 16: character map search (Font Manager character map search bar).
  function onCharmapSearch() {
    charmap.query = $('cm-search').value;
    charmap.shown = CM_STEP;
    renderCharmap();
  }
  $('cm-search').addEventListener('input', onCharmapSearch);
  $('cm-search').addEventListener('search', onCharmapSearch);
  $('cm-search').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const first = $('cm-grid').querySelector('.cm-cell');
    if (first) charmapPick(Number(first.dataset.cp));
  });
  // Build 13: font properties dialog.
  $('properties-close').addEventListener('click', function () { $('properties-dialog').close(); });
  // Build 15: backups and copying characters from the source (FontWizard).
  $('backup-now').addEventListener('click', makeBackup);
  $('backup-close').addEventListener('click', function () { $('backups-dialog').close(); });
  $('copy-source-btn').addEventListener('click', openSourceCopy);
  $('sc-close').addEventListener('click', function () { $('sourcecopy-dialog').close(); });
  $('sc-copy').addEventListener('click', copyFromSource);
  ['sc-mode-all', 'sc-mode-latin', 'sc-replace'].forEach(function (id) {
    $(id).addEventListener('change', function () { $('sc-note').textContent = ''; renderSourceCopy(); });
  });
  $('val-list').addEventListener('click', function (e) {
    const btn = e.target && e.target.closest ? e.target.closest('.val-fix') : null;
    if (!btn || btn.disabled) return;
    const row = btn.closest('.val-row');
    if (row && row.dataset.glyph) fixValidateGlyph(row.dataset.glyph);
  });
  $('import-font-btn').addEventListener('click', function () { $('font-file').click(); });
  $('font-file').addEventListener('change', function () { importFontFile($('font-file')); });
  $('export-ttf-btn').addEventListener('click', function () { exportFont('ttf'); });
  $('export-woff-btn').addEventListener('click', function () { exportFont('woff'); });
  $('export-woff2-btn').addEventListener('click', function () { exportFont('woff2'); });
  $('export-ufo-btn').addEventListener('click', exportUFO);
  $('send-btn').addEventListener('click', openSend);
  $('start-open').addEventListener('click', function () { startFrom('open'); });
  $('start-craft').addEventListener('click', function () { startFrom('craft'); });
  $('start-defaults').addEventListener('click', function () {
    closeStartScreen();
    openDefaults();
  });
  $('start-imgfont').addEventListener('click', function () {
    closeStartScreen();
    openImgFont();
  });
  $('defaults-close').addEventListener('click', function () { $('defaults-dialog').close(); });
  $('start-close').addEventListener('click', closeStartScreen);
  $('send-close').addEventListener('click', closeSend);
  $('send-copy-path').addEventListener('click', function () { copyText($('send-store-path').textContent, 'store path'); });
  $('send-ttf').addEventListener('click', function () { sendFile('ttf'); });
  $('send-woff2').addEventListener('click', function () { sendFile('woff2'); });
  $('send-zip').addEventListener('click', function () { sendFile('zip'); });
  $('library-btn').addEventListener('click', openLibrary);
  $('start-library').addEventListener('click', function () { startFrom('library'); });
  $('lib-close').addEventListener('click', closeLibrary);
  $('lib-reload').addEventListener('click', function () { loadLibraryData(); });
  $('lib-apply').addEventListener('click', applyLibrarySource);
  $('lib-source').addEventListener('change', function () {
    const custom = $('lib-source').value === 'custom';
    const input = $('lib-source-url');
    input.hidden = !custom;
    if (custom) {
      if (!input.value && library.prefs.url) input.value = library.prefs.url;
      input.focus();
    }
  });
  $('lib-source-url').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); applyLibrarySource(); }
  });
  $('lib-tab-fonts').addEventListener('click', function () { library.category = 'Fonts'; renderLibrary(); });
  $('lib-tab-emoji').addEventListener('click', function () { library.category = 'Emoji'; renderLibrary(); });
  $('lib-pick-local').addEventListener('click', function () { closeLibrary(); $('font-file').click(); });
  $('library-dialog').addEventListener('close', function () {
    if (library.active) library.active.controller.abort();
  });
  $('subtract-btn').addEventListener('click', subtractShape);
  $('intersect-btn').addEventListener('click', intersectShapes);
  $('exclude-btn').addEventListener('click', excludeShapes);
  $('simplify-btn').addEventListener('click', simplifyOutline);
  $('flip-h-btn').addEventListener('click', function () { flipGlyph('h'); });
  $('flip-v-btn').addEventListener('click', function () { flipGlyph('v'); });
  $('rotate-btn').addEventListener('click', rotateGlyph);
  $('cell-size').addEventListener('input', function () {
    state.gridCols = clamp(Math.round(Number($('cell-size').value) || GRID_COLS.value), GRID_COLS.min, GRID_COLS.max);
    renderGrid();
    scheduleSave();
  });
  $('glyph-grid').addEventListener('scroll', closeCellMenu);

  // Image Trace settings.
  $('trace-preset').addEventListener('change', function () {
    const id = $('trace-preset').value;
    if (id === 'custom') {
      state.trace.preset = 'custom';
      scheduleSave();
      return;
    }
    const base = Trace.presetSettings(id);
    state.trace.preset = id;
    state.trace.threshold = base.threshold;
    state.trace.paths = base.paths;
    state.trace.corners = base.corners;
    state.trace.noise = base.noise;
    state.trace.snap = base.snap;
    syncTraceInputs();
    scheduleSave();
    scheduleTracePreview();
  });
  $('trace-threshold').addEventListener('input', function () {
    traceSettingChanged('threshold', clamp(Math.round(Number($('trace-threshold').value) || 0), 0, 255));
  });
  $('trace-paths').addEventListener('input', function () {
    traceSettingChanged('paths', clamp(Number($('trace-paths').value) || 0, 0, 100));
  });
  $('trace-corners').addEventListener('input', function () {
    traceSettingChanged('corners', clamp(Number($('trace-corners').value) || 0, 0, 100));
  });
  $('trace-noise').addEventListener('input', function () {
    traceSettingChanged('noise', clamp(Math.round(Number($('trace-noise').value) || 1), 1, 100));
  });
  $('trace-snap').addEventListener('change', function () {
    traceSettingChanged('snap', $('trace-snap').checked);
  });
  $('trace-preview').addEventListener('change', function () {
    state.trace.preview = $('trace-preview').checked;
    scheduleSave();
    tracePreviewNow();
  });

  // Preview dialog.
  $('pv-sample').addEventListener('input', function () {
    preview.text = $('pv-sample').value;
    renderPreview();
  });
  // Build 14: preview presets and the Scripts menu (Typestash).
  Scripts.PRESETS.forEach(function (preset) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn pv-preset';
    btn.dataset.preset = preset.id;
    btn.textContent = preset.label;
    btn.title = preset.text;
    btn.addEventListener('click', function () { applyPresetText(preset.text); });
    $('pv-preset-btns').appendChild(btn);
  });
  Scripts.SCRIPTS.forEach(function (script) {
    const opt = document.createElement('option');
    opt.value = script.id;
    opt.textContent = script.name;
    $('pv-script').appendChild(opt);
  });
  $('pv-script').addEventListener('change', function () {
    const text = Scripts.sample($('pv-script').value);
    if (text) applyPresetText(text); else renderPreview();
  });
  $('pv-size').addEventListener('input', function () {
    preview.size = clamp(Math.round(Number($('pv-size').value) || 36), 8, 120);
    $('pv-size-out').textContent = preview.size + ' pt';
    renderPreview();
  });
  $('pv-align').addEventListener('change', function () {
    preview.align = $('pv-align').value;
    renderPreview();
  });
  $('pv-guides').addEventListener('change', function () {
    preview.guides = $('pv-guides').checked;
    renderPreview();
  });
  document.querySelectorAll('[data-pv-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () { setPreviewTab(btn.dataset.pvTab); });
  });
  $('pv-close').addEventListener('click', function () {
    const dlg = $('preview-dialog');
    if (dlg && dlg.open) dlg.close();
  });

  // Spacing and kerning dialog.
  $('sp-sample').addEventListener('input', function () {
    spacing.text = $('sp-sample').value;
    renderSpacing();
  });
  $('sp-mode-space').addEventListener('change', function () { setSpacingMode('space'); });
  $('sp-mode-kern').addEventListener('change', function () { setSpacingMode('kern'); });
  $('sp-strip').addEventListener('pointerdown', spacingDragStart);
  $('sp-strip').addEventListener('keydown', spacingKeydown);
  $('sp-pair-add').addEventListener('click', addSpacingPair);
  $('sp-bear-tight').addEventListener('click', function () { autoSpace('tight'); });
  $('sp-bear-normal').addEventListener('click', function () { autoSpace('normal'); });
  $('sp-bear-loose').addEventListener('click', function () { autoSpace('loose'); });
  $('sp-equal').addEventListener('click', function () { autoSpace('equal'); });
  $('sp-source-advance').addEventListener('click', function () { autoSpace('source'); });
  $('sp-close').addEventListener('click', function () {
    const dlg = $('spacing-dialog');
    if (dlg && dlg.open) dlg.close();
  });
  $('spacing-dialog').addEventListener('close', function () {
    if (spacingDrag) spacingDragEnd();
  });
  // Undo and redo work inside the dialog even when a text field has focus.
  $('spacing-dialog').addEventListener('keydown', function (e) {
    const mod = e.ctrlKey || e.metaKey;
    const key = (e.key || '').toLowerCase();
    if (!mod || (key !== 'z' && key !== 'y')) return;
    e.preventDefault();
    e.stopPropagation();
    if (key === 'y' || e.shiftKey) redo(); else undo();
  });
  $('zoom-out').addEventListener('click', function () { zoomBy(-1); });
  $('zoom-in').addEventListener('click', function () { zoomBy(1); });
  $('zoom-pct').addEventListener('click', fitView);
  $('zoom-fit').addEventListener('click', fitView);
  $('reverse-btn').addEventListener('click', reverseOutline);
  $('merge-btn').addEventListener('click', mergeOutlines);
  $('craft-tab-btn').addEventListener('click', function () { setTab('craft'); });
  document.querySelectorAll('[data-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () { setTab(btn.dataset.tab); });
  });

  $('glyph-search').addEventListener('input', function () {
    state.filter = $('glyph-search').value;
    state.moreShown = MORE_STEP;
    renderGrid();
  });
  $('glyph-search').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const groups = gridGroups();
    renderGrid();
    if (groups.length && groups[0].cps.length) pickCharacter(groups[0].cps[0]);
  });

  document.querySelectorAll('[data-tool]').forEach(function (btn) {
    btn.addEventListener('click', function () { setTool(btn.dataset.tool); });
  });
  $('shape-kind').addEventListener('change', function () { setShape($('shape-kind').value); });

  const canvas = $('glyph-canvas');
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', function () {
    if (state.tool === 'pen' && hover && !gesture) {
      hover = null;
      requestDraw();
    }
  });
  // Wheel: Ctrl+wheel zooms at the pointer; wheel and Shift+wheel pan.
  canvas.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const at = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      setZoom(View.zoomWheel(state.zoom, e.deltaY < 0), at);
      return;
    }
    e.preventDefault();
    if (e.shiftKey) pan = View.panBy(pan, -e.deltaY, 0, view.scale);
    else pan = View.panBy(pan, -e.deltaX, -e.deltaY, view.scale);
    requestDraw();
  }, { passive: false });
  // Click outside the menu bar closes any open menu.
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && !e.target.closest('#menubar')) closeMenus();
    if (e.target && e.target.closest && !e.target.closest('#cell-menu')) closeCellMenu();
  });

  $('insp-advance').addEventListener('focus', function () { editBefore = Model.serializeFont(state.font); });
  $('insp-advance').addEventListener('input', function () {
    const raw = $('insp-advance').value.trim();
    if (raw === '') return;
    const value = Number(raw);
    if (!Number.isFinite(value)) return;
    if (!editableGlyph()) return;
    if (Model.setAdvance(state.font, state.picked, value) === null) return;
    drawGlyphCanvas();
    updateGlyphRows();
  });
  $('insp-advance').addEventListener('change', function () {
    const before = editBefore;
    editBefore = null;
    const raw = $('insp-advance').value.trim();
    if (raw !== '') {
      const value = Number(raw);
      if (Number.isFinite(value) && editableGlyph()) Model.setAdvance(state.font, state.picked, value);
    }
    if (before && Model.serializeFont(state.font) !== before) remember(before);
    afterChange();
  });

  $('insp-family').addEventListener('focus', function () { editBefore = Model.serializeFont(state.font); });
  $('insp-family').addEventListener('change', function () {
    const before = editBefore;
    editBefore = null;
    const draft = Object.assign({}, state.font, { family: $('insp-family').value });
    const clean = Model.cleanFont(draft);
    if (clean && clean.family) state.font.family = clean.family;
    if (before && Model.serializeFont(state.font) !== before) remember(before);
    afterChange();
  });

  function bindFontText(inputId, field, fallback) {
    $(inputId).addEventListener('focus', function () { editBefore = Model.serializeFont(state.font); });
    $(inputId).addEventListener('change', function () {
      const before = editBefore;
      editBefore = null;
      const value = $(inputId).value;
      const draft = Object.assign({}, state.font);
      draft[field] = value;
      const clean = Model.cleanFont(draft);
      state.font[field] = clean ? clean[field] : fallback;
      if (before && Model.serializeFont(state.font) !== before) remember(before);
      afterChange();
    });
  }
  bindFontText('insp-designer', 'designer', '');
  bindFontText('insp-licence', 'licence', '');

  window.addEventListener('keydown', function (e) {
    const tag = ((e.target && e.target.tagName) || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    const mod = e.ctrlKey || e.metaKey;
    const key = (e.key || '').toLowerCase();
    const dialogOpen = !!document.querySelector('dialog[open]');
    if (e.key === 'Escape') { closeMenus(); closeCellMenu(); }
    if (mod && key === 'k') {
      // Command palette: works from the canvas and from text fields.
      e.preventDefault();
      if (!dialogOpen) openPalette();
      return;
    }
    if (mod && key === 'z' && !typing) {
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
      return;
    }
    if (mod && key === 'y' && !typing) {
      e.preventDefault();
      redo();
      return;
    }
    if (mod && key === 's') {
      e.preventDefault();
      saveFile();
      return;
    }
    if (mod && key === 'o') {
      e.preventDefault();
      $('open-file').click();
      return;
    }
    if (mod && (key === '=' || key === '+')) {
      e.preventDefault();
      zoomBy(1);
      return;
    }
    if (mod && (key === '-' || key === '_')) {
      e.preventDefault();
      zoomBy(-1);
      return;
    }
    if (mod && key === '0') {
      e.preventDefault();
      fitView();
      return;
    }
    if (e.key === ' ' && !typing && !mod && !e.altKey && !dialogOpen && tag !== 'button') {
      e.preventDefault();
      if (!spaceDown) { spaceDown = true; applyCursor(); }
      return;
    }
    if (typing || mod || e.altKey || dialogOpen) return;
    if (e.key === '?') {
      e.preventDefault();
      openDialog('shortcuts-dialog');
      return;
    }
    if (key === '/') {
      e.preventDefault();
      runCommand('focus-search');
      return;
    }
    if (key === 'f') { fitView(); return; }
    if (key === 'g') { toggleGrid(); return; }
    if (key === 'v') setTool('select');
    else if (key === 'p') setTool('pen');
    else if (key === 'c') setTool(e.shiftKey ? 'convert' : 'curve');
    else if (key === 'u') setTool('shape');
    else if (key === 'e') setTool('erase');
    else if (e.key === '+') setTool('add');
    else if (e.key === '-' || e.key === '_') setTool('delete');
    else if (key === 'enter') closeActiveContour();
    else if (key === 'escape') {
      if (state.active != null) cancelActiveContour();
      else if (state.selected || state.selectedShape != null) {
        state.selected = null;
        state.selectedShape = null;
        syncOutlinePick();
        drawGlyphCanvas();
      }
    } else if (key === 'delete' || key === 'backspace') {
      e.preventDefault();
      deleteSelectedNode();
    }
  });

  window.addEventListener('keyup', function (e) {
    if (e.key === ' ') {
      spaceDown = false;
      applyCursor();
    }
  });
  window.addEventListener('blur', function () {
    spaceDown = false;
    applyCursor();
  });

  let raf = 0;
  const redrawSoon = function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(drawGlyphCanvas);
  };
  window.addEventListener('resize', redrawSoon);

  // Build 23 hi-res scaling: redraw at the new pixel density when the window
  // moves to another screen or the browser zoom changes, and when the canvas
  // frame changes size (side panels, dialogs).
  if (window.matchMedia) {
    let dprQuery = null;
    const onDprChange = function () {
      watchDpr();
      redrawSoon();
    };
    const watchDpr = function () {
      if (dprQuery && dprQuery.removeEventListener) dprQuery.removeEventListener('change', onDprChange);
      dprQuery = window.matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)');
      if (dprQuery.addEventListener) dprQuery.addEventListener('change', onDprChange);
    };
    watchDpr();
  }
  if (typeof ResizeObserver !== 'undefined') {
    const frameEl = $('frame');
    if (frameEl) new ResizeObserver(redrawSoon).observe(frameEl);
  }

  if (window.matchMedia) {
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    if (dark.addEventListener) dark.addEventListener('change', function () {
      if (state.theme === 'system') { applyTheme(); renderThemes(); }
      drawGlyphCanvas();
    });
  }

  window.addEventListener('beforeunload', saveNow);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') saveNow();
  });

  // ---- start ----

  buildMenubar();
  const hadSaved = loadSaved();
  syncMenuChecks();
  loadLibraryPrefs();
  loadBackups();
  loadOrganize();
  loadAppFont();
  loadTheme();
  if (state.refFont) setReference(state.refFont);
  $('cell-size').value = String(state.gridCols);
  setTab(state.tab);
  renderCraftPanel();
  refresh();
  updateHistoryButtons();
  loadBuild();
  restoreSource(false);
  if (!hadSaved) openStartScreen();
})();
