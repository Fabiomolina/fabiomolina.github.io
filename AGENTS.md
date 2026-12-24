# AGENTS.md — notes for coding agents

FontCraft is an offline font studio that runs in the browser: draw glyphs,
import `.ttf`/`.otf` fonts, set spacing and kerning, preview, and export
`.ttf`, `.woff` and `.woff2` (or send the font to the Craft Fonts store).
The **Library…** dialog browses the FontLib fonts and emoji packs (from the
FontCraft app for Android, `RipperHybrid/FontCraft`) and imports fonts; it
needs a network link, so it loads only when the user opens it. The **Element**
menu and ribbon group (FontForge's Element tools: Transform, Add extrema,
Cleanup glyph, Correct direction, Validate font) live in `js/clean.js` and
work offline. The Shift-style studio tools (Build 11: Snap to metrics and
points, Handle angle and length, Outlines list, Copy / Paste outline,
Languages, Appearance themes) live in `js/snap.js`, `js/langs.js`,
`js/curve.js` and `js/app.js`. The font manager studio tools (Build 12, from
ZFontManager: command palette, specimen sheet PNG export, character map, and
accent colour and interface font) live in `js/palette.js`, `js/specimen.js`,
`js/style.js` and `js/app.js`. The font manager utility tools (Build 13,
from Font Manager: font categories, Font properties dialog, character map
language filter) live in `js/classify.js` and `js/app.js`. The Typestash
library tools (Build 14, from Typestash: preview presets with script
samples, the Scripts coverage list and glyph details in the character map)
live in `js/scripts.js` and `js/app.js`. The font set tools (Build 15, from
FontWizard: project Backups, preflight Checks in Font properties, Copy
characters from the source font) live in `js/backup.js`, `js/preflight.js`,
`js/sourcecopy.js` and `js/app.js`. The Font Manager metadata tools (Build
16, from Font Manager: licence type and extra source font facts in Font
properties, and the character map search by character, code point or glyph
name) live in `js/fontinfo.js`, `js/cmfind.js`, `js/sfnt.js` and `js/app.js`.
The ZFontManager organize and compare tools (Build 17, from ZFontManager:
tags, favorite star and notes on each family with Export and Import data,
the compare view for two to four fonts, and the Copy buttons for the family
and PostScript names in Font properties) live in `js/organize.js`,
`js/compare.js` and `js/app.js`.

The tuna-fonts collection, category and feature tools (Build 18, from
tuna-fonts: `.ttc` / `.otc` collections opened face by face, the automatic
category of the source font and its OpenType features from GSUB in Font
properties, and dropping a font or a project on the window to open it) live
in `js/collection.js`, `js/category.js`, `js/sfnt.js`, `js/fontinfo.js` and
`js/app.js`.
The Typestash pairing and compare tools (Build 19, from Typestash: View › 
Pair fonts… sets a heading font with a body font, with Suggest and Swap roles;
the compare dialog adds the Rows and Overlay views and metric bars; and four
more Appearance themes: GitHub Light, Tokyo Night, Catppuccin Mocha, Rosé Pine
Dawn) live in `js/pairing.js`, `js/compare.js` and `js/app.js`.
The mtpFontManager app font tools (Build 20, from mtpFontManager: View › App
font… sets one font for the whole app, a font for each of the nine weights, a
weight for each of the eleven text styles, and the Dynamic Type content
sizes) live in `js/appfont.js` and `js/app.js`.
The yunatype QuickLook tool (Build 21, from yunatype: View › QuickLook… is
a large preview of one font at a time, with sample text and presets, the
weights of the family, the character set and details, and the arrow keys
move through the fonts and the weights) lives in `js/quicklook.js` and
`js/app.js`.
The UFO package tools (Build 22, from FontForge: the ribbon UFO button and
File › Export UFO (.zip) write a UFO 3 package of plists and one `.glif` per
glyph; File › Open… reads a UFO zip, stored or deflate, as the project)
live in `js/ufo.js`, `js/zip.js` and `js/app.js`.
The direct-editing and built-in font tools (Build 23: shape anchors and
whole-shape dragging, smooth-point tweaks, the View › Grid reference grid,
crisp device-pixel canvas drawing at 2×/3×, and the built-in Hack styles for
Load, Reference and QuickLook trials) live in `js/curve.js`, `js/view.js`,
`js/builtin.js`, `js/builtin/hack-*.js`, `js/quicklook.js` and `js/app.js`.
Default fonts load their data script (`js/builtin/<id>.js`, base64 of the
TrueType file) on demand; nothing comes from the network.
The Unicode range and picture-to-glyph tools (Build 24: Add characters
with codes, ranges and 19 block chips; 4,096 glyph slots; `uniXXXX` and
`uXXXXX` glyph names; Image to font with one picture per character or a sheet
cut into cells) live in `js/unicode.js`, `js/imgfont.js`, `js/model.js` and
`js/app.js`. The tracer stays in `js/trace.js`.
Image to font opens from the ribbon (#imgfont-btn), the start screen (#start-imgfont) and File (Build 25), all through openImgFont.
Build 26 (UI details): `.glyph-group h3` has no uppercase transform, so the lowercase group reads `a–z`; `loadBuild` sets `#build-rev` to ` · Build N` (the same number as `#status-build`); the top pill reads `Works offline` in muted colors.
This file is the short guide for an agent that changes code here. Read
[docs/HANDOFF.md](docs/HANDOFF.md) first for the state and history. The
product spec is [docs/SPEC.md](docs/SPEC.md); the module API is
[docs/API-MAP.md](docs/API-MAP.md).

## Layout

The repo root IS the app folder and the live site: GitHub Pages serves `main`
from the root. There is no build step — plain HTML, CSS and classic JavaScript.

    index.html              the studio shell; holds the ?v= marks and the dialogs
    css/fontcraft.css       one stylesheet (colour tokens and the Appearance themes)
    js/model.js ... app.js  classic UMD-style scripts (browser global window.FontCraft*,
                            Node require); tests load the same files
    js/builtin/             built-in default font data (base64 TrueType, one script per style; loaded on demand)
    js/unicode.js           Unicode code points, codes, ranges and block list (Build 24)
    js/imgfont.js           picture file names to characters, plans and sheet cells (Build 24)
    js/vendor/              vendored code (polygon clipper, Brotli encoder) — do not edit by hand
    test/*.test.js          node --test tests, one file per module
    docs/                   SPEC, HANDOFF, API-MAP, TTF-PLAN
    build.json, VERSION     build number (revision, build) and one note per build
    launcher.json           entry for the Craft Hub

## Rules

- `index.html` must open offline by double-click (`file://`): classic scripts
  only, no ES modules, no network calls on load. The only fetch at load is
  `./build.json` in `loadBuild()`; `loadBuild()` returns early on `file:`, so
  keep the static fallback values in the HTML (`#build-rev`, `#status-build`,
  `#about-build`) in step. The font library (`js/fontlib.js`) and the Craft
  Fonts import fetch only after the user opens the library or clicks Import.
- Keep `build.json`, `VERSION`, `docs/` and the `?v=` marks in `index.html` in
  step. Bump the `?v=` mark of a script or stylesheet when it changes.
- One user action = one undo step. Export, save and the Send dialog never
  change the project. The project stays in this browser unless the user
  exports or saves it.
- Simple English, short sentences, in UI text, docs and comments.
- Build only what the task asks for. No new libraries or tools unless the
  project already uses them; no framework, no bundler for app code.
- Do not commit downloads, screenshots or `node_modules`.

## Check

    for f in js/model.js js/sfnt.js js/ttf.js js/vector.js js/curve.js js/trace.js \
             js/craft-fonts.js js/fontlib.js js/clean.js js/snap.js js/langs.js \
             js/palette.js js/specimen.js js/style.js js/classify.js js/scripts.js \
             js/backup.js js/preflight.js js/sourcecopy.js js/fontinfo.js js/cmfind.js js/organize.js js/compare.js js/pairing.js js/appfont.js js/quicklook.js js/ufo.js js/category.js js/collection.js \
             js/view.js js/woff.js \
             js/spacing.js js/zip.js js/starter.js js/send.js js/app.js; do node --check "$f"; done
    npm test

`npm test` runs `node --test` (see `docs/HANDOFF.md` for the test count).
Run it after changing any module or test. For a UI change, open the page and
try the flow; in your report say what you checked and what you did not.

## Browser storage

- localStorage `fontcraft.project.v1` — the open project (`serializeFont` JSON)
- localStorage `fontcraft.ui.v1` — UI marks (`picked, tool, shape, tab, zoom, gridCols, trace`)
- localStorage `fontcraft.library.v1` — library source: `{ source: 'auto' | 'custom', url }`
- localStorage `fontcraft.theme.v1` — colour theme id: `system` (default) or `light`, `dark`, `solarized`, `dracula`, `nord`, `gruvbox`, `one-dark`, `github`, `tokyo`, `catppuccin`, `rose-pine` (Build 19: the last four)
- localStorage `fontcraft.appearance.v1` — accent colour and interface font: `{ accent: null | '#rrggbb', font: 'default' | 'serif' | 'mono' }` (Build 12)
- localStorage `fontcraft.backups.v1` — project backups: array of `{ id, at, family, style, glyphs, chars, size, text }`, newest first, at most 3 (Build 15)
- localStorage `fontcraft.organize.v1` — organizer data: map of family → `{ favorite, tags, note, at }` (at most 12 tags of 24 characters, 1000 characters of notes) (Build 17)
- localStorage `fontcraft.appfont.v1` — app font mapping: `{ app, category, weights, roles }` (Build 20)
- No localStorage key (Build 21): QuickLook keeps its state and its `FontCraftLook<N>` `FontFace`s in memory
- No localStorage key (Build 23): the grid on/off (`grid`) and the reference font id (`ref`) ride in `fontcraft.ui.v1`; the built-in font bytes are scripts in `js/builtin/` (no setting, no download)
- No localStorage key (Build 24): the Add characters and Image to font dialogs keep their lists in memory (`chars`, `imgfont` in `js/app.js`); new characters and converted glyphs are ordinary project glyphs. The model holds at most 4,096 glyphs.
- No localStorage key (Build 22): a UFO import replaces the project like Open (it is saved at once as `fontcraft.project.v1`); UFO export has no setting
- IndexedDB `fontcraft` → object store `sources` — imported source font bytes

## Ship

1. Make the change in this folder (`apps/fontcraft/` in the Craft workspace;
   the live repo `xoxide101/fontcraft` holds the same files).
2. Update `build.json`, `VERSION`, `README.md`, `docs/SPEC.md`,
   `docs/HANDOFF.md` (state, checks, build history row) and `docs/API-MAP.md`.
3. Run the checks above.
4. Commit on `main` with a message `Build N: …` and a short body, and push.
   GitHub Pages publishes the repo root; poll
   `https://xoxide101.github.io/fontcraft/build.json` for the new revision.
5. Put the commit hash in the `docs/HANDOFF.md` build history and commit the
   docs update.

Never stage or commit the Craft workspace root repo for FontCraft work.
