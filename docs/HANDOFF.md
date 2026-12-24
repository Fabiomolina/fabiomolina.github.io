# FontCraft — handoff and project map

Last update: December 24, 2026 (Build 26).

This page is the short way into the project. It says where the work lives, what
the app does now, how to check a change, how to ship it, and what comes next.

## Where the project lives

| What | Where |
| --- | --- |
| GitHub project folder | <https://github.com/xoxide101/fontcraft> — the repo root is the app folder |
| Live site (the same files) | <https://xoxide101.github.io/fontcraft/> — GitHub Pages serves `main`, repo root |
| Workspace copy | `apps/fontcraft/` in the Craft workspace |
| Studio base (read) | <https://github.com/xoxide101/presscraft> — the PressCraft studio pattern |
| ABDCraft base (read) | <https://github.com/storytold/fontcraft> — ArtCraft's FontCraft font manager (Rust, MIT OR Apache-2.0); confirmed by the user Dec 23 at commit `8822ac9`. Shared parts: Craft Fonts store, Info facts, the 10 tables its reader reads (the same set FontCraft writes), and in Build 5 its glyph tools: cell copy (Character, Code Point, HTML Entity, Glyph Name), Tester, Waterfall (size ladder) and Compare with Guides. See SPEC §2. |
| GeoCraft base chosen by the user (read) | **VectorCraft** <https://github.com/storytold/vectorcraft> at commit `3410d10` — source of the Build 5 image and curve tools: Image Trace (six Black and White presets with the same values, from `crates/trace/src/params.rs`), Curve tool, Add / Convert / Delete anchor point, Simplify, Pathfinder booleans (Subtract, Intersect, Exclude, Unite), Flip, Rotate 90°, handle lines. No code copied (Rust desktop app); `js/curve.js` and `js/trace.js` are fresh JavaScript. |
| Element tools (read) | <https://github.com/fontforge/fontforge> — FontForge (GPL-3.0): its Element menu (Transform, Add Extrema, Cleanup Glyph, Correct Direction, Validate) is the model for the Build 10 tools; no code copied |
| Fonts for the Craft apps | <https://github.com/xoxide101/craft-fonts> — 7 files, 6 families; the app lists them at commit `3d9ab3a132ed0eff457e424226a435a901da30d3` |
| Shift (read) | <https://github.com/shift-editor/shift> — Shift, a cross-platform desktop font editor (Rust, TypeScript, React, Canvas 2D, Electron; Apache-2.0/MIT after its relicense; alpha releases 0.1.1 and 0.2.0; site `shift.graphics`). Release notes 0.1.1 and 0.2.0 read at <https://shift.graphics/releases>. Model for the Build 11 tools: Snap to metrics and points, the Handle section (angle and length), the Objects sidebar (outline direction and first point), Copy / Paste between glyphs, Languages coverage, and Settings › Appearance themes. No code copied; `js/snap.js`, `js/langs.js`, `js/curve.js` and `js/app.js` are fresh JavaScript. |
| ZFontManager (read) | <https://github.com/TheHolyOneZ/ZFontManager> — ZFontManager, a desktop font manager (Tauri 2, Rust, React 19; GPL-3.0; site `zsync.eu/zfontmanager`). Model for the Build 12 tools: the command palette (`Ctrl+K`), Export specimen (PNG), Character map, and "Make a theme your own" (accent colour, interface font). Build 17 adds its organizer (tags, favorites, notes, Export / Import data), its compare view (two to four fonts side by side) and its click-to-copy font name. No code copied; `js/palette.js`, `js/specimen.js`, `js/style.js`, `js/organize.js`, `js/compare.js` and `js/app.js` are fresh JavaScript. |
| Font Manager (read) | <https://github.com/FontManager/font-manager> — Font Manager, a GTK desktop font manager (C and Vala; GPL-3.0; site `fontmanager.github.io`). Model for the Build 13 tools: automatic font Categories (Weight, Width, Slant, Spacing), the Properties tab metadata and the Language Support filter of the character map. Build 16 takes its licence list (License tab), its OS/2 `fsType` embedding bits and PANOSE family kind, and its character map search bar. No code copied; `js/classify.js`, `js/fontinfo.js`, `js/cmfind.js` and `js/app.js` are fresh JavaScript. |
| Typestash (read) | <https://github.com/jatinkrmalik/typestash> — Typestash, a self-hosted font library (Python standard-library server, plain JavaScript page; MIT; site `typestash.j47.in`). Model for the Build 14 tools: preview presets and the Scripts menu (script support of twelve writing systems) and the glyph map (click to inspect). No code copied; `js/scripts.js` and `js/app.js` are fresh JavaScript.  Build 19 added the pairing (Suggest, Swap roles), the compare views (Rows, Overlay) and metric bars, and four more themes. |
| FontWizard (read) | <https://github.com/karnyadavdev/FontWizard> — FontWizard, a Windows 10/11 system font changer (Python and Qt, MIT, about v6.0.0): style variant weight cards with closest-weight matching, Local Fonts folder, Fetch Fonts cloud catalog, preflight checks, glyph and identity transplant, backup and restore of the system fonts. Read: README and source; no code is copied |
| tuna-fonts (read) | <https://github.com/atunfrito/tuna-fonts> — tuna-fonts, a Windows font manager (Tauri 2, Rust, Svelte 5; MIT; site `atunfrito.es/tuna-fonts`). Model for the Build 18 tools: every face of a `.ttc` collection, the category of a font from PANOSE, sFamilyClass, code pages and name, the OpenType feature tags of GSUB, and dropping files on the window. No code copied; `js/collection.js`, `js/category.js`, `js/sfnt.js`, `js/fontinfo.js` and `js/app.js` are fresh JavaScript. |
| mtpFontManager (read) | <https://github.com/MostafaTaghipour/mtpFontManager> — mtpFontManager, a font manager for iOS (Swift, MIT; CocoaPods). Model for the Build 20 tools: an app font (one font for the whole app), `AppFont` with the nine weight faces (Ultra Light to Black, the default font for every weight that has none), and Dynamic Types (the eleven text styles, Headline in Semibold and the rest in Regular, scaled with the content size). No code copied; `js/appfont.js` and `js/app.js` are fresh JavaScript. |
| yunatype (read) | <https://github.com/yunatype/yunatype> — Yunatype, a font manager for Windows and macOS (closed source; the repo holds the README in 14 languages, images and the EULA). Model for the Build 21 tool: QuickLook — a large preview of one font at a time with the weights of the family, the character set and details, arrow up and down through the fonts, arrow left and right through the weights, and a "Sample text ▾" list. No code copied (there is none to copy); `js/quicklook.js` and `js/app.js` are fresh JavaScript. |
| UFO format (spec) | <https://unifiedfontobject.org/> — the UFO 3 specification and GLIF format 2: the format of the Build 22 export and import |
| Plugin vector code | PluginsCraft `include/craft-polyclip.js` (polygon-clipping 0.15.7, MIT), vendored as `js/vendor/craft-polyclip.js` |

GitHub Pages serves the same folder that holds the code. There is no build
output and no second copy to keep in step. A push to `main` changes the live
site. `index.html` must stay at the repo root for Pages to find it.

## State of the work (Build 26)

- `build.json`: app `fontcraft`, version 1, revision 27, build 26. The bottom
  bar reads `Build <build>` (26); the badge reads `v1 · Build 26`. `#build-rev`
  has a static fallback (` · Build 26`), so the revision also shows on
  `file://`; both numbers are the build number now.
- Tests: 348, all pass (`npm test` in this folder): `model` 22, `sfnt` 7,
  `ttf` 14, `vector` 8, `curve` 15, `trace` 7, `woff` 9, `spacing` 12,
  `zip` 7, `starter` 5, `send` 6, `fontlib` 20, `clean` 23, `snap` 7,
  `langs` 5, `palette` 5, `specimen` 6, `style` 5, `classify` 8, `scripts` 8,
  `backup` 6, `preflight` 6, `sourcecopy` 6, `fontinfo` 8, `cmfind` 8,
  `organize` 9, `compare` 12, `category` 9, `collection` 7, `features` 4,
  `pairing` 9, `appfont` 10, `quicklook` 11, `ufo` 11, `builtin` 4, `view` 8,
  `unicode` 14, `imgfont` 7.
- No build step, no backend, no API keys. Static HTML, CSS and classic JS.
  `AGENTS.md` at the repo root tells coding agents the layout, rules and ship
  steps.
- The page still opens offline by double-click on `index.html` (classic
  scripts, no ES modules; no network calls on load). The first download of a
  Craft Fonts entry and the **Library…** dialog need a network link.
- Module `?v=` marks: `js/app.js` at `?v=28`; `css/fontcraft.css` at `?v=24`;
  `js/unicode.js`, `js/imgfont.js` at `?v=24`; `js/builtin.js` at `?v=23`;
  `js/quicklook.js`, `js/ufo.js`, `js/zip.js` at
  `?v=22`; `js/appfont.js` at `?v=20`; `js/compare.js`, `js/pairing.js` at
  `?v=19`; `js/category.js`, `js/collection.js` at `?v=18`; `js/fontinfo.js`,
  `js/organize.js` at `?v=17`; `js/cmfind.js` at `?v=16`; `js/backup.js`,
  `js/preflight.js`, `js/sourcecopy.js` at `?v=15`; `js/scripts.js` at
  `?v=14`; `js/classify.js` at `?v=13`; `js/curve.js`, `js/palette.js`,
  `js/specimen.js`, `js/style.js` at `?v=12`; `js/snap.js`, `js/langs.js` at
  `?v=11`; `js/clean.js` at `?v=10`; `js/fontlib.js` at `?v=9`; `js/ttf.js`,
  `js/woff.js`, `js/spacing.js`, `js/vendor/brotli-encode.js` at `?v=8`;
  `js/starter.js`, `js/send.js` at `?v=7`; `js/vector.js`, `js/trace.js`,
  `js/sfnt.js`, `js/view.js` at `?v=5`; `js/model.js` at `?v=4`; the rest at
  `?v=3`. 41 classic scripts.
- Build 26 check (real Chromium in the VM, 1280×800; 20 checks pass): offline
  `file://` — badge `FontCraft v1 · Build 26`, bottom `Build 26`, about
  `Build 26`, no revision number in the badge; pill `Works offline` in muted
  text on the panel color, not the accent; 41 scripts, 0 modules,
  `app.js?v=28`, CSS `?v=24`; caps starter (28 glyphs) then the four headings
  are `A–Z`, `a–z`, `0–9`, `Punctuation` as shown text, `text-transform` none,
  and the first two differ; no page or console errors. Over a local HTTP
  server: `build.json` (revision 27, build 26) sets the badge to
  `FontCraft v1 · Build 26`, the bottom bar to `Build 26` and About to
  `FontCraft v1 · Build 26`; no page or console errors. Screenshot viewed:
  the main window with `A–Z` and `a–z` headings, the `Works offline` pill,
  `FontCraft v1 · Build 26` and `Build 26`.
- Build 25 check (real Chromium in the VM on `file://`, fresh context,
  1280×800; 16 checks pass): ` · 26`, `Build 25`, 41 scripts, 0 modules,
  `app.js?v=27`; the start screen shows `Image to font…` (`#start-imgfont`);
  the button closes the start screen and opens the dialog (`#imgfont-dialog`
  open, title `Image to font`, files pane, 7 presets, Convert disabled); the
  caps starter makes a 28-glyph project; the ribbon Characters group has
  `Image to font…` (`#imgfont-btn`) right after `Import picture…`; the
  Picture and Image Trace panel names `Image to font…`; the ribbon button
  and File › Image to font… both open the dialog; opening and closing it
  leaves the project at 28 glyphs; no page errors, no console messages.
  Screenshots viewed: the ribbon with the new button, the start screen with
  the new button.
- Build 24 check (real Chromium in the VM on `file://`, fresh context,
  1280×800, no network; 87 checks pass): 41 classic scripts, 0 modules,
  `unicode.js?v=24`, `imgfont.js?v=24`, `model.js?v=4`, `app.js?v=26`, CSS
  `?v=23`; `FontCraftUnicode` and `FontCraftImgFont` loaded; Edit menu `Add
  characters…`, File menu `Image to font…`; caps starter (28 glyphs).
  Add characters: 19 block chips (`Dingbats · 192`); the Dingbats chip fills
  `U+2700-U+27BF` (`Found 192 code points · 192 new · 0 already in this
  font`), a second click takes it out; mixed input `U+2701–U+2703 ✂ 😀 U+E000
  hello` gives `Not understood (or a range above 20,000): "hello". Found 5
  code points · 5 new · 0 already in this font. Free glyph slots: 4,068 of
  4,096.`; Add flashes `Added 5 empty glyphs (U+2701, U+2702, U+2703, …).
  Pick one under More in this font, or search for its code.`, picks U+2701
  (`uni2701`), one undo step; `u1F600` and `uniE000` stored with their cp;
  the grid lists the emoji cell (`U+1F600` / `u1F600`, character 😀 in the
  inspector); Undo takes the 5 back, Redo returns them. Whole Dingbats block:
  `Found 192 code points · 189 new · 3 already in this font. Free glyph slots:
  4,063 of 4,096.`; Add flashes `Added 189 empty glyphs (U+2700, U+2704,
  U+2705, …). … (3 already in the font).`; the project holds `uni2700` …
  `uni27BF` (222 glyphs); picked U+2700. Image to font (files): 7 presets
  (current + 6); 5 files chosen (`u1F601.png`, `2700.png`, `uni2602.png`,
  `home.png`, `notes.txt`): 4 rows, notes `New glyph · U+1F601`, `Empty
  glyph: outlines will be added · U+2700`, `New glyph · U+2602`, `Type a
  character or code`; the status line shows `To convert: 3 (2 new, 1 empty
  glyph to fill). Left out: 1 without a character.` and `Not a picture file:
  notes.txt.`; typing `263A` in the home.png field makes it `New glyph ·
  U+263A` (`To convert: 4 (3 new, 1 empty glyph to fill).`); Convert flashes
  `Made 4 glyphs from pictures (Picture panel settings): 3 new, 1 filled.`;
  `u1F601` (outlines from the circle), `uni2700` (filled), `uni2602`,
  `uni263A`; picked U+1F601 / `u1F601`, 1 shape, the canvas draws the traced
  circle in the accent colour; one Undo takes the whole batch back, Redo
  returns it. Keep or replace: `2700.png` again shows `Kept: it already has
  outlines (turn on Replace to change it)`, `To convert: none. Left out: 1
  already has outlines.`; Replace on → `Outlines will be replaced · U+2700`;
  Convert flashes `Made 1 glyph from pictures (Picture panel settings): 1
  replaced.`; the glyph count stays. Sheet: 2 rows × 3 columns, first
  `U+1F610`, `sheet.png` (96×64, 1 to 6 bars): preview canvas draws the ink
  and the accent cell lines; status `6 cells (U+1F610–U+1F615). To convert: 6
  (6 new). Free glyph slots: 3,871 of 4,096.`; Convert flashes `Made 6
  glyphs from pictures (Picture panel settings): 6 new.`; `u1F610` … `u1F615`
  hold 1, 2, … 6 contours; picked U+1F610. Reload: 230 glyphs kept, picked
  U+1F610 kept, 41 scripts, 0 modules, no start dialog, search `U+1F610`
  finds the cell (`Matches (1)`). Export TTF: `Exported untitled-font.ttf ·
  3,412 bytes · 10 tables · 230 glyphs · Font check: pass.`; the download
  parsed with `js/sfnt.js`: 231 glyphs, cmap format 12, U+2602, U+263A,
  U+2700, U+1F601 with 1 contour, U+1F610 … U+1F615 with 1, 2, … 6 contours,
  empty glyphs (U+2701, U+2703, U+2700's block, U+E000, U+1F600) mapped with
  0 contours. No page errors, no console messages. Screenshots viewed: Add
  characters (mixed input; Dingbats block), Image to font (files list), the
  traced U+1F601 on the canvas, the sheet dialog with its preview, the
  U+1F610 bar glyph.
  - Not checked in the VM check: SVG, JPEG, WebP, GIF or BMP pictures (the
    check used PNG files); a picture with no dark areas, an unreadable file
    and a font that is full during a conversion (plan states are covered by
    `test/imgfont.test.js`); a first character that starts on a surrogate or
    at U+10FFFE (Node test); the 64 × 64 sheet limit in the browser (Node
    test); a source-backed project (all glyphs were project glyphs).
- Build 23 check (real Chromium in the VM on `file://`, 1280×800 at 1× and 2×
  HiDPI, and again after a reload; 67 checks pass): 39 classic scripts, 0
  modules, `Default fonts…` on the start screen; canvas backing store = CSS
  size × dpr (708×520 at 1×; 1416×1040 at 2×); grid reference on by default
  (tick in View › Grid reference), `G` flashes `Grid reference off.` and the
  canvas changes, `G` again flashes `Grid reference on: a line every 50 units,
  a strong line every 200.` and the picture is the same as before; Shape tool
  draws two 4-point rectangles on A; Select hint names the anchor; the anchor
  diamond is accent-coloured (1× and 2×); click inside shape 1 picks it
  (`picked` row), dragging it moves every point by 100, 50 (flash `Moved shape
  1 by 100, 50.`, one undo step, Undo puts it back), the shape 2 anchor moves
  shape 2 by −50, −100 and shape 1 stays, the Outlines row 2 is picked; a
  corner drag moves one point by 20, 30 and the others stay, Delete removes
  the picked point (4 → 3) and Undo restores it; an Outlines row click picks
  shape 2 and Esc clears it; UI state keeps `grid: true`; Default fonts
  dialog: 4 rows (Hack Regular, Bold, Italic, Bold Italic), samples in
  `FontCraftBuiltin_hack_*`, 4 faces loaded, source line `source-foundry/Hack`
  commit a737c12 MIT; Reference on (`ref: hack-regular` saved, ghost drawn in
  the accent colour near Hack A); Try on Hack Italic opens QuickLook (4
  built-in rows listed, `builtin:hack-italic` picked, big sample in
  `FontCraftLook`, details `Default font (built in)`, weights Regular, Bold,
  Italic, Bold Italic, status `QuickLook: Hack Italic · 44 px · 1,568 glyphs ·
  font 4 of 5.`); Load imports Hack Regular (`Imported Hack Regular · 1,573
  glyphs · 2048 units per em. TrueType vector nodes stay exact.`, source
  `Hack-Regular.ttf`, 215 cells), Export TTF `hack.ttf · 280,360 bytes · 10
  tables · 0 glyphs, 1,573 source glyphs · Font check: pass`; Curve tool +
  Enter makes one 8-point smooth contour, dragging a smooth point moves it
  and both handles by 20, 30 and the other points stay; reload keeps grid
  off and reference Hack Bold on; no network request on `file://`; no console
  or page errors (apart from the check's own pixel reads). Screenshots
  viewed: grid, select, picked shape, defaults dialog, reference ghost,
  QuickLook, Hack project, 2× HiDPI, smooth curve.
- Build 22 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 43 checks
  pass.
  - Tests: 319 pass (`test/ufo.test.js` 11 new; `test/zip.test.js` 7, 2 new).
  - Page: 38 scripts, 0 modules; `#build-rev` ` · 23`, `#status-build` and
    `#about-build` `Build 22`; `js/ufo.js?v=22`, `js/zip.js?v=22`,
    `js/app.js?v=24`, CSS `?v=21`; `FontCraftUFO` loaded on `file://`; the
    ribbon Export group ends with TTF, WOFF, WOFF2, `UFO`, Send to Craft
    Fonts….
  - Project fixture `b22-demo.fontcraft.json` (B22 Demo Regular; 5 glyphs
    notdef, space, A, B, O; a square in A, B and O; kerning A/O −40):
    - Palette `Export UFO` (File › Export UFO (.zip)): download
      `b22-demo.ufo.zip` (4,836 bytes); flash `Exported b22-demo.ufo.zip
      · 4,836 bytes · 5 glyphs in .glif files and 6 plists under
      b22-demo.ufo/ · Read-back check: pass. Open the zip with File › Open…
      to import it.`; the palette closes.
    - Zip (Python `zipfile`): 11 entries, all under `b22-demo.ufo/`, all
      stored (method 0), CRCs pass; `metainfo.plist` formatVersion 3 and
      creator `org.xoxide101.fontcraft`; `fontinfo.plist` B22 Demo,
      Regular, unitsPerEm; `layercontents.plist`, `lib.plist`
      (`public.glyphOrder`), `glyphs/contents.plist` (A → A.glif);
      `glyphs/A.glif` with `<advance width="600"/>`, `<unicode
      hex="0041"/>` and a contour of `type="line"` points, no `move` point;
      `kerning.plist` A → O → −40; 5 `.glif` files and 6 plists.
    - Palette `Save` → `b22-demo.fontcraft.json`.
    - A stored zip that is not a UFO (`b22-bad.zip`): `Cannot open
      b22-bad.zip: that zip file is not a UFO package (it has no
      metainfo.plist).`
    - The same package as a deflate zip (`b22-deflated.zip`, Python
      `zipfile` ZIP_DEFLATED): Open → `Opened UFO b22-deflated.zip · 4
      glyphs · 1 glyph without a Unicode value skipped.`; project B22 Demo
      Regular, 5 glyphs, 1 kerning pair.
    - Palette `New font` (Untitled font) → Open `b22-export.zip`: `Opened
      UFO b22-export.zip · 4 glyphs · 1 glyph without a Unicode value
      skipped.`; project B22 Demo Regular, 5 glyphs (notdef, space, A, B,
      O), kerning kept, A with its 4 on-curve nodes.
    - TTF export after the import: `Exported b22-demo.ttf · 1,000 bytes
      · 12 tables · 4 glyphs, 1 kerning pair · Font check: pass.`
    - Export UFO again: `A.glif` is the same as the first export; flash
      `Read-back check: pass`.
    - Screenshots at 1280×800 and 600×900: the Export group shows TTF,
      WOFF, WOFF2, UFO, Send to Craft Fonts…; the flash fits on mobile.
    - Source-backed project (fresh browser profile): Import font
      `b22-demo.ttf` → project B22 Demo with `source: true` and only
      `notdef` in the project → ribbon `UFO`: `Exported b22-demo.ufo.zip
      · 4,449 bytes · 5 glyphs in .glif files and 5 plists under
      b22-demo.ufo/ (4 from the source font) · Read-back check: pass.
      Open the zip with File › Open… to import it.`; the zip has 5
      `.glif` files (`A.glif`, `B.glif`, `O.glif`, `notdef.glif`,
      `space.glif`) and `A.glif` keeps its contour; Open on that zip gives
      B22 Demo with 5 glyphs.
- Real collection test (Build 22, after shipping; Chromium in the VM on
  `file://`; no page errors, no console errors): `wqy-zenhei.ttc` from the
  Debian `fonts-wqy-zenhei` package (16.8 MB, a real TrueType collection):
  - Import font `wqy-zenhei.ttc`: `#ttc-dialog` opens in 0.09 s; 3 rows:
    `WenQuanYi Zen Hei · Regular` / `WenQuanYi Zen Hei Mono · Regular` /
    `WenQuanYi Zen Hei Sharp · Regular`, each `44,960 glyphs · TrueType`;
    status `This collection holds 3 faces. Pick one to import.`; face 1
    picked at start.
  - Pick face 2 → Import face: project `WenQuanYi Zen Hei Mono` Regular in
    0.27 s; flash `Imported WenQuanYi Zen Hei Mono Regular · 44,960 glyphs
    · 1024 units per em. TrueType vector nodes stay exact.`; project holds
    `notdef` only, source link `wqy-zenhei.ttc · face 2`, 44,960 glyphs,
    1024 upm.
  - Grid: A–Z, a–z, 0–9, Punctuation and `More in this font (42,573)`,
    215 cells; search `U+4E2D` finds 1 cell and picks it (canvas 708×520).
  - TTF export: `wenquanyi-zen-hei-mono.ttf` · 11,006,184 bytes · 10
    tables · 0 glyphs, 44,960 source glyphs · Font check: pass (0.3 s).
  - UFO export: `wenquanyi-zen-hei-mono.ufo.zip` · 15,355,665 bytes · 4,097
    glyphs in .glif files and 5 plists under `wenquanyi-zen-hei-mono.ufo/`
    (4,096 from the source font) · the source font has 38,572 more glyphs;
    the package stops at 4,096 source glyphs · Read-back check: pass (1.6
    s). The zip has 4,102 entries (4,097 `.glif` + 5 plists); all 4,097
    GLIF files parse (294,652 nodes).
  - Found and fixed: the read-back check compared a `UFO.fromZip` font,
    which the model limits to 1,024 glyphs, so a larger package flashed
    `Read-back check: FAILED`; the check now parses the zip files directly
    (see the Build 22 fixes in the history).
- Build 21 check (history, at Build 21; real Chromium in the VM on the local
  server, 1280×800 and 600×900; `file://` offline; no page errors, no
  console errors): 75 checks pass.
  - Tests: 306 pass (`test/quicklook.test.js` 11 new).
  - Page: 37 scripts, 0 modules; `#build-rev` ` · 22`, `#status-build` and
    `#about-build` `Build 21` (`FontCraft v1 · Build 21` in About);
    `js/quicklook.js?v=21`, `js/app.js?v=21`, CSS `?v=21`; `FontCraftQuickLook`
    loaded (5 presets); `#quicklook-dialog` closed at start.
  - Test fonts `b21_regular.ttf` (family `B21 Sans`, Regular, 64 glyphs) and
    `b21_bold.ttf` (B21 Sans, Bold, 38 glyphs).
  - Blank project → View › QuickLook… (command palette `QuickLook`):
    - 1 lane `Untitled font Regular` (`This project`); family weights note
      `Regular: one weight in this list.`; preview `Handgloves` at 44 px in
      `FontCraftLook` (1 loaded face); `#ql-big` focused at once.
    - 10 detail rows: Family `Untitled font`, Style `Regular`, From `This
      project`, Glyphs 95, Units per em `1,000`, Ascender `800`, Cap height
      `700`, x-height `500`, Descender `−200`, Average width `600`.
    - Status `QuickLook: Untitled font Regular · 44 px · 95 glyphs
      · font 1 of 1.`; character set 95 characters, note `95 characters.`,
      first cell `U+0020`.
    - Presets: Your own text + 5, `handgloves` picked for Handgloves; Pangram
      and Japanese kana fill the sample field and the preview; own text
      `Hello 123` resets the preset to Your own text; blank sample →
      Handgloves; size 96 → preview 96 px, `96 px`, status `96 px`; size
      16 → 16 px.
    - Dialog fits 1280×800 without sideways overflow. Close → faces
      deleted, project `Untitled font` kept.
  - Import `b21_bold.ttf` → Backups → Back up now `Backed up B21 Sans
    · Bold` → import `b21_regular.ttf` (project `B21 Sans`, Regular):
    - QuickLook: 3 lanes `B21 Sans Regular` (This project), `B21 Sans
      Regular` (Source font), `B21 Sans Bold` (Backup); 3 weight buttons
      `Regular`, `Regular`, `Bold`; opens on the project (selected and
      pressed).
    - Status `QuickLook: B21 Sans Regular · 44 px · 63 glyphs
      · font 1 of 3.`; preview `Handgloves`, preset `handgloves`, 44 px,
      `FontCraftLook`; details Family `B21 Sans`, Style `Regular`, From `This
      project`, Glyphs `63`, `800`, `700`, `500`, `−200`, Average width
      `600`; character set `63 characters.` with `A` at `U+0041`.
    - ↓: source lane `… font 2 of 3.`, From `Source font`, own face
      (2 faces). ↓: backup lane `QuickLook: B21 Sans Bold · 44 px
      · 0 glyphs · font 3 of 3.`, Style `Bold`, From `Backup`, Bold
      weight pressed, third face, character set `No characters.` (the backup
      kept only the project glyphs with outlines). ↓: wraps to the first
      font, same cached face (3 faces). ↑: wraps to the last.
    - → from Bold: wraps to Regular (project); →: source; ←: back
      to project; ←: wraps to Bold (backup). Click on the source row and
      on the Bold weight button: the same cached faces, no new face.
    - Pangram on the Bold backup: preview and field show the pangram, status
      `QuickLook: B21 Sans Bold · 44 px · 0 glyphs · font 3 of
      3.`; size 96 → `96 px`; own text `Hello 123` → preset Your own
      text; ↓ in the sample field does not move the font; preset
      Handgloves → preview and field.
    - Close (`#ql-close`): 0 `FontCraftLook` faces, project `B21 Sans` kept.
      Reopen: opens on the last font (Bold backup) with a fresh face;
      ↓ wraps to the project with a second fresh face; Escape closes and
      deletes the faces.
    - Compare still opens with 3 fonts and `Comparing 2 fonts at 40 px.`;
      App font still opens with 3 lanes and its status; Pair fonts still opens
      with 2 other fonts (`Paired …`).
    - Dialog fits 1280×800; screenshot `tmp/b21_quicklook.png` viewed.
  - Mobile 600×900 (same browser, state restored: project `B21 Sans`):
    QuickLook opens with 3 lanes; the side list and the preview stack in one
    column; the dialog fits 600×900; nothing overflows sideways in the
    dialog or the page; close deletes the faces; screenshot
    `tmp/b21_mobile.png` viewed.
  - Offline `file://` at 600×900: 37 scripts, 0 modules, no network
    requests; static badge `FontCraft v1 · 22` and `Build 21`; QuickLook on a
    blank project: 1 lane, `Handgloves`, 1 face, 10 detail rows, dialog fits;
    screenshot `tmp/b21_offline.png` viewed.
- Build 20 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 66 checks
  pass.
  - Tests: 295 pass (`test/appfont.test.js` 10 new).
  - Page: 36 scripts, 0 modules; `#build-rev` ` · 21`, `#status-build`
    `Build 20`, `#about-build` `FontCraft v1 · Build 20`;
    `js/appfont.js?v=20`, `js/app.js?v=20`, CSS `?v=20`; `FontCraftAppFont`
    loaded; `#appfont-dialog`.
  - Test font `b20_sans.ttf` (family `B20 Sans`, 53 glyphs, unitsPerEm 1000):
    - Blank project → App font…: `#af-app` lists the project only
      (`Untitled font · Regular · this project`); `#af-category` has
      the 12 sizes (Large picked); 9 weight rows (Ultra Light … Black),
      each `App font` + the project; 11 style rows; defaults Headline
      `Semibold`, the rest `Regular`; sizes 34, 28, 22, 20, 17, 17, 16, 15,
      13, 12, 11 px; meta `17 px · Semibold` / `17 px · Regular`; one
      `FontCraftApp` face; status `App font: Untitled font Regular ·
      Content size: Large (default).`; closing removes the face.
    - Import `b20_sans.ttf` and Back up now → 3 lanes in `#af-app` and in
      each weight select; status `App font: B20 Sans Regular · Content
      size: Large (default).`; 1 face.
    - Weight Regular → source: Body, Callout, Caption 1 and Subheadline
      take the source face; Headline (Semibold, no font) stays on the app
      font face; 2 faces; saved in `fontcraft.appfont.v1`. Weight Semibold
      → source: Headline takes the source face, one face for all styles.
      Both back to App font: one face again.
    - Body → Bold (weight select): meta `17 px · Bold`, the app font
      shows (one face). Weight Bold → source: Body takes the source face,
      Headline stays the app font face, 2 faces, saved.
    - App font → source: Headline takes the source face, Body shares it,
      one face. Back to project: Headline takes the project face again, Body
      the source face, 2 faces.
    - Content size Accessibility Extra Extra Extra Large: Body 34 px, Large
      Title 68 px, Caption 2 22 px, status `… Content size: Accessibility
      Extra Extra Extra Large.`; Extra Small: 14, 28 and 9 px; Extra Extra
      Large: Body 19 px, meta `19 px · Bold`.
    - Reset: project, Large, every weight `App font`, Headline Semibold, the
      rest Regular, Body `17 px · Regular`, 1 face, saved defaults.
    - Reload: project `B20 Sans` back; App font… shows app project, size
      Extra Extra Large, Bold weight source, Body weight Bold; Body `19 px
      · Bold` in the source face, Headline in the project face, 2 faces.
    - Pair fonts… still opens with the shared lane helper renamed
      `fontLanes` (3 lanes, 2 options in `#pair-with`).
    - Dialog fits 1280×800 and 600×900; at 600×900 the two columns
      stack and nothing overflows sideways; screenshots `tmp/b20_appfont.png`,
      `tmp/b20_mobile.png` viewed.
    - Offline `file://` at 600×900: 36 scripts, 0 modules, static badge
      `FontCraft v1 · 21` and `Build 20`; no network requests; App font…
      opens with 11 styles in one face; screenshot `tmp/b20_offline.png`
      viewed.
- Build 19 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 100 checks
  pass.
  - Tests: 285 pass (`test/pairing.test.js` 9, `test/compare.test.js` 11 with
    5 new).
  - Page: 35 scripts, 0 modules; `#build-rev` ` · 20`, `#status-build`
    `Build 19`, `#about-build` `FontCraft v1 · Build 19`; `js/compare.js?v=19`,
    `js/pairing.js?v=19`, `js/app.js?v=19`, CSS `?v=19`; `FontCraftPairing`
    loaded; `#pair-dialog`, `#cmp-view`.
  - Test font `b19_sans.ttf` (family `B19 Sans`, category `sans` by name,
    53 glyphs, unitsPerEm 1000, ascender 800, descender −200, cap height 700,
    x-height 500, a–z advance 560):
    - Pair with one font (blank project): `#pair-role` `Pairing needs a second
      font`, `#pair-status` `Pairing needs a second font. Import a .ttf or
      .otf font, or make a backup in File › Backups…, then pair again.`,
      Suggest, Swap roles and the select disabled, samples empty.
    - Import `b19_sans.ttf` → project `B19 Sans`; Pair fonts…: role `B19 Sans
      · Regular · this project as heading, with`, select only `source`, status
      `Paired B19 Sans Regular as heading, with B19 Sans Regular as body.`,
      kicker `B19 Sans Regular + B19 Sans Regular`, heading text `A heading
      that speaks, and text that reads`, body text the two paragraphs;
      heading and body in two different `FontCraftPair` faces at 40 px and
      18 px; 2 pair faces loaded; heading `Hello Pairing`, body `Body text
      here` / `Second line`, sizes 64 px and 24 px; closing removes the faces.
    - Back up now → Pair fonts…: select lists `source` and `backup:…`; Swap
      roles → `… source font as heading, with`, select lists `project` and
      the backup with `project` picked; select the backup → Swap roles →
      role `… backup … as heading, with`, body `source`; Suggest
      (`Math.random` 0) → body `project`, (`Math.random` 0.99) → body
      `source`; select `project` and Swap roles → project heading with
      source body.
    - Pair dialog fits 1280×800 and 600×900; no sideways overflow in
      `#pair-preview`; screenshots `tmp/b19_pair.png`, `tmp/b19_mobile_pair.png`
      viewed.
    - Compare fonts…: view buttons `Side by side` (on), `Rows`, `Overlay`;
      grid `cmp-grid cmp-view-cols`; 2 lanes, `Comparing 2 fonts at 40 px.`,
      5 metric bars per lane in order (x-height `0.500`, Cap height `0.700`,
      Ascender `0.800`, Descender `0.200`, Avg width `0.560`), bars 100 %;
      2 compare faces; with the backup 3 lanes `Comparing 3 fonts at 40 px.`,
      3 metric blocks.
    - Rows: `Comparing 3 fonts in rows at 40 px.`, grid `cmp-grid
      cmp-view-rows`, no metric bars, 3 lanes at the grid width.
    - Overlay: `Comparing 3 fonts overlaid at 40 px. Click a name to show or
      hide it.`, 3 legend chips `cmp-k0`–`cmp-k2` with `aria-pressed` true,
      3 `.cmp-layer` spans `Handgloves` in three colours, all at one left and
      one bottom, one baseline rule at the baseline (0.2 em above the box
      bottom), each in a `FontCraftCompare` face at 40 px; a click on chip 2
      hides its layer (`cmp-chip off`, `aria-pressed` false, 2 layers) and a
      second click shows it; sample `Cat dog` → layers `Cat`; cols again → 3
      metric blocks; closing removes the compare faces. Dialog fits
      1280×800 and 600×900; screenshots `tmp/b19_overlay.png` (overlay) and
      `tmp/b19_cols.png` (cols, Tokyo Night) viewed.
    - Appearance…: 12 theme rows; GitHub Light, Tokyo Night, Catppuccin Mocha
      and Rosé Pine Dawn listed; each sets `data-theme`, `--bg`, `color-scheme`
      and its swatch; accent `#c2185b` → `--accent-soft` `#c2185b1f` on Rosé
      Pine Dawn and `#c2185b26` on Tokyo Night; Theme default removes it.
    - Offline `file://` at 600×900: 35 scripts, 0 modules, static badge
      `FontCraft v1 · 20` and `Build 19`; no network requests; Pair fonts…
      opens and asks for a second font; screenshot `tmp/b19_offline.png`
      viewed.
- Build 18 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 55 checks
  pass.
  - Tests: 271 pass (`test/category.test.js` 9, `test/collection.test.js` 7,
    `test/features.test.js` 4 new).
  - Page: 34 scripts, 0 modules; `#build-rev` ` · 19`, `#status-build`
    `Build 18`, `#about-build` `Build 18`; `js/category.js?v=18`,
    `js/collection.js?v=18`, `js/app.js?v=18`, `js/fontinfo.js?v=17`,
    `js/sfnt.js?v=5`, CSS `?v=18`; `FontCraftCollection` and
    `FontCraftCategory` loaded; `#ttc-dialog`, `#drop-overlay`.
  - Test collection `b18_pack.ttc` (2 faces: `Riviera · Regular` with
    sFamilyClass 0x0100, PANOSE 2 2 6 3 5 4 2 2 2 4, GSUB `smcp onum liga
    ss01 ss02`, and `Riviera · Bold`; 6 glyphs each), `b18_bad.ttc` (second
    face offset past the end), `b18_zero.ttc` (ttcf, 0 fonts):
    - Import font… → `#ttc-dialog` opens: `#ttc-file` `b18_pack.ttc`, rows
      `Riviera · Regular` `6 glyphs · TrueType · face 1 of 2` (picked) and
      `Riviera · Bold` `6 glyphs · TrueType · face 2 of 2`, `#ttc-import`
      enabled, `#ttc-status` `This collection holds 2 faces. Pick one to
      import.`, dialog fits 1280×800. Click face 2 → its box pressed.
      Double-click face 2 → dialog closes, `#insp-style` `Bold`, status
      `Imported Riviera Bold · 6 glyphs`, project `source.file` `b18_pack.ttc
      · face 2`. Import font… again, **Import face** → `#insp-style`
      `Regular`, `Imported Riviera Regular · 6 glyphs`.
    - Font properties (Source font): Category `Serif · Old style`,
      OpenType features `Small caps (smcp), Oldstyle figures (onum),
      Ligatures (liga), Stylistic sets (ss01, ss02)`, Family kind `Text and
      Display (PANOSE 2 2 6 3 5 4 2 2 2 4)`; both new rows before `Glyphs`.
      Reload → project `Riviera` and the source face come back from
      IndexedDB with the same Category and OpenType features.
    - Open… with the collection → dialog; Cancel → closed, project unchanged.
      `b18_zero.ttc` → no dialog, status `Cannot open b18_zero.ttc: The
      collection has no fonts.` `b18_bad.ttc` → row 2 `Face 2 · cannot be
      read` with `outside the file`, disabled and not pickable; face 1 stays
      picked and Import face enabled.
    - Drop: `dragenter` with a file shows `#drop-overlay` (`Drop a font or a
      FontCraft project to open it`), `dragleave` hides it; `drop` of
      `drop-pack.ttc` hides the overlay and opens `#ttc-dialog` with
      `drop-pack.ttc` and 2 faces; `drop` of `dropped.fontcraft.json` (no
      source) → `#project-name` `Dropped Test`, `Opened
      dropped.fontcraft.json.`
    - Offline `file://` at 600×900: 34 scripts, 0 modules, ` · 19`,
      Build 18, CSS `?v=18`, new marks and globals; the collection dialog
      fits 600×900 (2 faces); Import face → `Riviera` project, Font
      properties Category and OpenType features the same; the Properties
      dialog fits 600×900. Screenshots `tmp/b18_*.png` viewed; the tmp files
      are not committed.
- Build 17 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 33 checks
  pass.
  - Tests: 251 pass (`test/organize.test.js` 8, `test/compare.test.js` 6
    new).
  - Page: 32 scripts, 0 modules; badge `v1 · 18`, `#build-rev` ` · 18`,
    `#status-build` `Build 17`, `#about-build` `FontCraft v1 · Build 17`
    (the About text names tags, the favorite star, notes, the compare of two
    to four fonts and copying a name); `js/organize.js?v=17`,
    `js/compare.js?v=17`, `js/app.js?v=17`, CSS `?v=17`; `FontCraftOrganize`
    and `FontCraftCompare` loaded; View menu `Compare fonts…` and
    `Organize…`; `#organize-dialog` (`#org-family`, `#org-fav`, `#org-tags`,
    `#org-tag-input`, `#org-tag-add`, `#org-note`, `#org-status`,
    `#org-search`, `#org-tag-filter`, `#org-fav-only`, `#org-list`,
    `#org-export`, `#org-import`, `#org-file`); `#compare-dialog`
    (`#cmp-sample`, `#cmp-size`, `#cmp-size-out`, `#cmp-picks`, `#cmp-grid`,
    `#cmp-status`); `#prop-copy-note`.
  - Test project (B17 Test: family `B17 Test`, Regular, designer Grace
    Hopper, licence MIT, 1 kerning pair A/V −60; 128 glyphs incl. notdef —
    the 95 base characters plus U+0410–U+042F, a 4-point box and advance 600
    in each of the 126 outlined characters; 127 characters, 62,550
    characters of JSON), 3 backups and a source TTF (128 glyphs, 5,904
    bytes, 127 characters):
    - Organize: `#org-family` `B17 Test · Regular`, `☆ Favorite`, `No tags
      yet.`, `No families yet. Add a tag, favorite or note to this project,
      or import an organizer file.`, status `No tags, favorite or notes for
      this family yet.`; Favorite → `★ Favorite`, `Saved in this browser:
      favorite.`, `fontcraft.organize.v1` `{"B17 Test":{"favorite":true,
      "tags":[],"note":"","at":…}}`; tag `condensed` (button) → `Saved in
      this browser: favorite, 1 tag.`; tag `80s` (Enter) → `Saved in this
      browser: favorite, 2 tags.`; `CONDENSED` → `That tag is already
      there, or the list of 12 tags is full.`; remove `condensed` → 1 tag;
      add it again; note `licensed for Client X only` → `Saved in this
      browser: favorite, 2 tags, 26 characters of notes.`; search `CLIENT`
      → 1 row, `zzz` → `No family matches these filters.`; tag list `['',
      '80s', 'condensed']`; tag `80s` → 1 row; Favorites only → 1 row.
      Export → `fontcraft-organize.json`, `{ app: 'fontcraft', kind:
      'organize', version: 1, families: [{ family: 'B17 Test', favorite:
      true, tags: ['80s', 'condensed'], note: 'licensed for Client X only',
      at: … }] }`, status `Saved fontcraft-organize.json: 1 family.`
      Import `b17_import.json` → `Merged 2 families from b17_import.json. 2
      families in this browser.`, chips `80s condensed serif`, note `from
      file`, rows `B17 Test` (★, tags, note) and `Zeta` (★, `mono`);
      import `b17_bad.json` (`hello`) → `Not a FontCraft organizer file.`, 2
      rows unchanged. Reload → `#org-fav` `★ Favorite`, chips, note and 2
      rows still there, status `Saved in this browser: favorite, 3 tags, 9
      characters of notes.`
    - Font properties: Copy buttons on `Family` and `PostScript name` only;
      Copy Family → clipboard `B17 Test`, note `Copied family: B17 Test.`;
      Copy PostScript name → clipboard `B17Test-Regular`, note `Copied
      postscript name: B17Test-Regular.` Source font table (after Import
      font…): the same two Copy buttons, Licence type `SIL Open Font License
      1.1`, Embedding `Editable embedding`, Family kind `Text and Display
      (PANOSE 2 0 0 0 0 0 0 0 0 0)`.
    - Compare fonts (3 backups of `B17 Test 3`, `B17 Test 2` and `B17 Test`
      made before the source import, then the source TTF imported): picks 5
      — `B17 Test · Regular · this project`, `B17 Test · Regular · source
      font`, `B17 Test 3 · Regular · backup …`, `B17 Test 2 · Regular ·
      backup …`, `B17 Test · Regular · backup …`; the first two checked,
      none disabled; lanes 2 at 40 px, sample `A` (the picked glyph), note
      `All 1 character of the sample is in this font.` on both, status
      `Comparing 2 fonts at 40 px.`, text font family
      `"FontCraftCompareN"`; sample `Abc 123` → `All 6 characters of the
      sample are in this font.` on every lane; `AЖxz` → all 4; `⌘` → `None
      of the 1 character of the sample is in this font.`; size 64 →
      `#cmp-size-out` `64 px`, lanes `64px`, status `Comparing 4 fonts at 64
      px.` after 2 more boxes; 4 lanes, 5th box disabled; unchecking source,
      then the two backups → `Pick at least 2 fonts to compare (up to 4).`
      and status `Pick at least 2 fonts to compare.`; source checked again →
      2 lanes, all boxes enabled; Close → dialog closed, no
      `FontCraftCompare` `FontFace` left in `document.fonts`.
  - 600×900: the Organize dialog (favorite, one tag, a 71-character note)
    and the Compare dialog (this project and one backup, lanes stacked in
    one column) fit (width ≤ 568); screenshots viewed at 1280×800 and
    600×900 (`tmp/b17_*.png`; the tmp files are not committed).
  - Offline `file://`: 32 scripts, 0 modules, no network requests,
    `#build-rev` ` · 18`, Build 17, new UI and globals present; Organize on
    the blank font (`Untitled font · Regular`): Favorite + tag `test` →
    `Saved in this browser: favorite, 1 tag.`, one row, saved in
    `fontcraft.organize.v1`; Compare → one pick, `Pick at least 2 fonts to
    compare (up to 4).`, status `Compare needs a second font. Import a .ttf
    or .otf font, or make a backup in File › Backups…, then compare again.`;
    Properties: Licence type `—`, Copy Family → clipboard `Untitled font`,
    note `Copied family: Untitled font.`; no page errors or console errors.
- Build 16 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 31 checks
  pass.
  - Tests: 235 pass (`test/fontinfo.test.js` 8, `test/cmfind.test.js` 8 new;
    `test/sfnt.test.js` 7: one new test for the extra name records, the OS/2
    fsType, PANOSE and the vendor ID).
  - Page: 30 scripts, 0 modules; badge `v1 · 17`, `#build-rev` ` · 17`,
    `#status-build` `Build 16`, `#about-build` `FontCraft v1 · Build 16`
    (the About text names the licence type and the character map search);
    `js/fontinfo.js?v=16`, `js/cmfind.js?v=16`, `js/app.js?v=16`,
    `js/sfnt.js?v=4`, CSS `?v=16`; `FontCraftFontInfo` and
    `FontCraftCharmapFind` loaded; `#cm-search` in `.cm-controls`, `#cm-status`
    under the grid; the Character map hint names the search bar of Font
    Manager.
  - Test project (B16 Test: family `B16 Test`, Regular, designer Grace
    Hopper, licence MIT, 1 kerning pair A/V −60; 128 glyphs incl. notdef —
    the 95 base characters plus U+0410–U+042F Cyrillic capitals, a 4-point
    box and advance 600 in each of the 126 outlined characters; 127
    characters, 62,550 characters of JSON) and a source TTF built from it
    with `TTF.buildTTF` (128 glyphs, 127 characters, 5,904 bytes) whose
    `name` table is replaced and whose `OS/2` table is patched (fsType 8,
    PANOSE 2 0 0 0 0 0 0 0 0 0, vendor ID `TSTX`):
    - Font properties (project only): Licence `MIT`, Licence type `MIT
      License`; Checks 6 ok, summary `Preflight: 6 ok. All checks pass. Ready
      to export.`; dialog fits 1280×800. Licence → `All rights reserved.` →
      Licence type `Unknown License`; back to `MIT` → `MIT License`.
    - Character map: `#cm-count` `126 characters in this font. Click one to
      copy it.` (space is not listed), 126 cells, status `Characters come
      from this project and its source font, drawn in the font.`; `U+0041` →
      `[65]`, `Search "U+0041": 1 character.`, Enter → clipboard `A`, picked
      cell 65, `#cm-info` `A · U+0041 · glyph A · advance 600 · 1 shape, 4
      points`; `0x410`, `0410` and `&#1040` → `[1040]`; `#65` → `[65]`; `Ж`
      → `[1046]`; `uni04` → the 32 Cyrillic capitals,
      `Search "uni04": 32 characters.`; `zzz` → empty, `No character matches
      "zzz".`, `#cm-more` hidden, count unchanged; `42` → 16 matches (glyph
      names `uni0420`–`uni042F`), `Search "42": 16 characters.`; `U+ZZ` →
      empty, `No character matches "U+ZZ".`; Russian (`ru`): `uni04` → 32,
      `Search "uni04" in Russian: 32 characters.`, count `Russian: 32 of 66
      characters in this font. 34 missing. Click one to copy it.`; `A` in
      Russian → empty, `No character matches "A" in Russian.`, count
      unchanged; clear search → 32 cells, `Filtered to Russian (66
      characters), like the Language Support list of Font Manager.`; all
      characters + `ZERO` → `[48]`, Enter → clipboard `0`, `#cm-info` `0 ·
      U+0030 · glyph zero · advance 600 · 1 shape, 4 points`; clear → 126
      cells and the default status.
    - Import the source TTF (`#font-file`): Source font `b16_source.ttf · 128
      glyphs · 1000 units per em`. Properties → Project table Licence `SIL
      Open Font License 1.1`, Licence type `SIL Open Font License 1.1`,
      Glyphs `0 in the project, 127 characters`; Source font rows in order:
      Family `B16 Test`, Style `Regular`, Full name `B16 Test`, PostScript
      name `B16Test-Regular`, Version `1.0`, Designer `Grace Hopper`,
      Designer URL `https://ada.example/`, Vendor `Lovelace Type Foundry`,
      Licence `SIL Open Font License 1.1`, Licence type `SIL Open Font
      License 1.1`, Licence URL `https://openfontlicense.org/`, Copyright
      `Copyright 2026, Ada Lovelace.`, Description `A test face for the extra
      records.`, Outlines `TrueType (quadratic curves)`, Embedding `Editable
      embedding`, Family kind `Text and Display (PANOSE 2 0 0 0 0 0 0 0 0
      0)`, Glyphs `128, 127 characters`, Units per em `1000`, File size
      `5,904 bytes`, Tables `GPOS, OS/2, cmap, glyf, head, hhea, hmtx, kern,
      loca, maxp, name, post`; Checks — credit `Designer Grace Hopper, licence
      SIL Open Font License 1.1.`, outlines `126 of 127 characters have
      outlines.`, kerning note, source `Connected: b16_source.ttf, 128
      glyphs. Its characters count and merge on export.`, size `1 glyph in
      the project (limit 1024).`; summary `Preflight: 5 ok, 1 note. Ready to
      export; the note is optional.` The dialog fits 1280×800 and scrolls to
      the Checks table.
  - 600×900: the Properties dialog (project only and with the long Source
    font table) and the Character map with the Find field all fit (width ≤
    568); screenshots viewed at 1280×800 and 600×900 (`tmp/b16_*.png`; the
    tmp files are not committed).
  - Offline `file://`: 30 scripts, 0 modules, no network requests,
    `#build-rev` ` · 17`, Build 16, new UI and globals present; blank font
    (`Untitled font`): Properties Licence `—`, Licence type `—`, Checks
    unchanged (`2 ok, 2 notes, 2 warnings. Fix the warnings before export.`);
    Character map `U+0041` → `[65]`, Enter → clipboard `A`, `#cm-info` `A ·
    U+0041 · glyph A · advance 600 · no outlines yet`; `ZERO` → `[48]`; `zzz`
    → empty, `No character matches "zzz".`; clear → 94 cells; no page errors
    or console errors.
- Build 15 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 35 checks
  pass.
  - Tests: 218 pass (`test/backup.test.js` 6, `test/preflight.test.js` 6,
    `test/sourcecopy.test.js` 6 new).
  - Page: 28 scripts, 0 modules; badge `v1 · 16`, `#build-rev` ` · 16`,
    `#status-build` `Build 15`, `#about-build` `FontCraft v1 · Build 15`
    (the About text names FontWizard); `js/backup.js?v=15`,
    `js/preflight.js?v=15`, `js/sourcecopy.js?v=15`, `js/app.js?v=15`, CSS
    `?v=15`; `FontCraftBackup`, `FontCraftPreflight` and
    `FontCraftSourceCopy` loaded; File menu `Backups…` (`backups`);
    `#backups-dialog` (`#backup-list`, `#backup-now`, `#backup-note`);
    `#prop-checks`, `#prop-checks-summary`; `#copy-source-btn`;
    `#sourcecopy-dialog` (`#sc-mode-all`, `#sc-mode-latin`, `#sc-replace`,
    `#sc-plan`, `#sc-note`, `#sc-copy`, `#sc-close`).
  - Test project (B15 Test: family `B15 Test`, Regular, designer Grace
    Hopper, licence MIT, 1 kerning pair A/V −60; 162 glyphs incl. notdef —
    the 95 base characters plus U+00C0–U+00FF, U+3000 and U+4E00, a 4-point
    box and advance 600 in each of the 160 outlined characters; 161
    characters, 79,420 characters of JSON) and a source TTF built from it
    with `TTF.buildTTF` (6,712 bytes, 162 glyphs, 161 characters):
    - Font properties: Checks 6 ok — `✓Names` `Family "B15 Test", style
      "Regular".`; `✓Designer and licence` `Designer Grace Hopper, licence
      MIT.`; `✓Outlines` `160 of 161 characters have outlines.`;
      `✓Kerning` `1 kerning pair in this project.`; `✓Source font` `No
      source font: every glyph is in the project.`; `✓Project size` `162
      glyphs in the project (limit 1024).`; summary `Preflight: 6 ok. All
      checks pass. Ready to export.` The dialog fits 1280×800 and 600×900
      (the checks table stays inside the dialog width).
    - Backups: empty state `No backups yet. Press Back up now to keep a copy
      of this project here.`; Back up now → row `B15 Test · Regular`, meta
      `24 Dec 2026, 00:49 · 162 glyphs · 161 characters · 79,420 characters
      of JSON`, note `Backed up B15 Test · Regular (162 glyphs). 1 of 3
      backups kept.`, one entry in `fontcraft.backups.v1` with the exact
      project text. Family → `B15 Edited`; back up → rows newest first
      `B15 Edited · Regular`, `B15 Test · Regular`, note `Backed up B15
      Edited · Regular (162 glyphs). 2 of 3 backups kept.`, 2 entries.
      Delete first → one row `B15 Test · Regular`, note `Deleted the
      backup. 1 of 3 backups kept.`, 1 entry. Restore → project `B15 Test`,
      note `Restored the backup of B15 Test · Regular. Ctrl+Z brings the
      project back.`, Categories note `From the style name and 160 outlined
      characters; mean advance 600 units (60% of the em).`, one row kept.
      Close, `Ctrl+Z` → project `B15 Edited`, status `Undone.`. Three more
      backups → 3 rows (all `B15 Edited · Regular`, the oldest `B15 Test`
      backup dropped), note `Backed up B15 Edited · Regular (162 glyphs). 3
      of 3 backups kept.`, 3 entries. Reload → project `B15 Edited`, 3
      backups still there.
    - Import the source TTF (`#font-file`): Source font `b15_source.ttf ·
      162 glyphs · 1000 units per em`, `#copy-source-btn` shown (hidden
      before). Properties → Kerning note `No kerning pairs yet.`, Source
      font `Connected: b15_source.ttf, 162 glyphs. Its characters count and
      merge on export.`, Project size `1 glyph in the project (limit
      1024).`, Glyphs `0 in the project, 161 characters`, summary
      `Preflight: 5 ok, 1 note. Ready to export; the note is optional.`
    - Copy characters from the source (`#copy-source-btn`): all → `161
      characters will be copied. Free glyph slots in this project: 1023 of
      1024.`, button `Copy 161 characters`; Latin range only → `159
      characters will be copied (2 outside the Latin set). Free glyph slots
      in this project: 1023 of 1024.`, button `Copy 159 characters`; Copy →
      `Copied 161 characters from the source font into this project.`, plan
      `Nothing to copy (161 already in this project). Free glyph slots in
      this project: 862 of 1024.`, button disabled `Nothing to copy`.
      Replace → `161 characters will be copied. Free glyph slots in this
      project: 862 of 1024.`, button `Copy 161 characters` enabled. Close,
      Properties → Glyphs `161 in the project, 161 characters`, Outlines
      `160 characters, 160 outlines, 640 points`. `Ctrl+Z` → Glyphs `0 in
      the project, 161 characters`, Outlines `0 characters, 0 outlines, 0
      points`. The dialog fits 600×900.
  - 600×900: Properties dialog with Checks, Backups dialog with a row and
    the source copy dialog all fit (width ≤ 568); screenshots viewed at
    1280×800 and 600×900 (`tmp/b15_*.png`; the tmp files are not committed).
  - Offline `file://`: 28 scripts, 0 modules, no network requests,
    `#build-rev` ` · 16`, Build 15, new UI and globals present; blank font
    (`Untitled font`): Checks — `!Names` (warn), `·Designer and licence`
    (note), `!Outlines` (warn), `·Kerning` (note), `✓Source font` (ok),
    `✓Project size` `96 glyphs in the project (limit 1024).` (ok), summary
    `Preflight: 2 ok, 2 notes, 2 warnings. Fix the warnings before export.`;
    Backups: empty state, back up now → `Untitled font · Regular`, note
    `Backed up Untitled font · Regular (96 glyphs). 1 of 3 backups kept.`;
    no page errors or console errors.
- Build 14 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 34 checks
  pass.
  - Tests: 200 pass (`test/scripts.test.js` 8 new: script list, letter
    sets, sample probes, coverage states, arrays and Sets, list,
    sample/textStats/preset/match, textChars).
  - Page: 25 scripts, 0 modules; badge `v1 · 15`, `#build-rev` ` · 15`,
    `#status-build` `Build 14`, `#about-build` `FontCraft v1 · Build 14`
    (the About text names Typestash); `js/scripts.js?v=14`,
    `js/app.js?v=14`, CSS `?v=14`; `#pv-presets` (4 preset buttons,
    `#pv-script` with 13 options), `#pv-preset-note`, `#lang-scripts`,
    `#cm-info`; `FontCraftScripts` loaded, 12 scripts.
  - Test project (B14 Test: family `B14 Test`, Regular, designer Grace
    Hopper, licence MIT; 128 glyphs incl. notdef — the 95 base characters
    plus Cyrillic capitals U+0410–U+042F, a 4-point box and advance 600 in
    each; 126 characters in the map, 160 after Generate):
    - Preview (`#preview-btn`): default sample `A` (the picked glyph has an
      outline), no note. `Pangram` → sample and Tester text `The quick
      brown fox jumps over the lazy dog.`, note `Preset: Pangram. This font
      has 28 of 28 characters of the sample. Complete.`, `#pv-script` `''`.
      `Punctuation` → `Preset: Punctuation. This font has 17 of 17
      characters of the sample. Complete.`, Waterfall lines show the text.
      Script `cyrillic` → sample `Съешь ещё этих мягких французских булок,
      да выпей чаю.`, note `Script: Cyrillic. This font has 3 of 35
      characters of the sample (32 missing).` Script `kana` → `いろはにほへ
      とちりぬるを`, note `Script: Kana. This font has 0 of 12 characters
      of the sample; no character of it is in this font yet.` Typing `Hello`
      hides the note and sets `#pv-script` to `''`.
    - Languages (`#langs-btn`): 12 `.script-row` rows — Latin `52 / 52
      Complete` (bar 100%), Cyrillic `32 / 66 Partial` (bar 48%), Greek `0 /
      49 None` (0%), Arabic `0 / 28 None`, Hebrew `0 / 27 None`, Devanagari
      and Bengali and Tamil `0 / 53 None`, Thai `0 / 46 None`, CJK `0 / 8
      None`, Hangul `0 / 11 None`, Kana `0 / 12 None`. Russian → button
      `Generate 34 missing glyphs`; Generate → Cyrillic `66 / 66 Complete`,
      note `Added 34 empty glyphs for Russian. Russian is complete.`
    - Character map: `#cm-info` default `Click a character to copy it and
      see its glyph details here.`, 160 characters. Click `A` → clipboard
      `A`, flash `Copied character: A`, `A · U+0041 · glyph A · advance
      600 · 1 shape, 4 points`, cell `sel` with `aria-pressed`, one picked
      cell. Click `B` → details of B, pick moved. English filter (52 cells)
      keeps `B`; Russian filter (66 cells) clears it and the info text
      returns to the default. Click `а` (U+0430) → `а · U+0430 · glyph
      uni0430 · advance 600 · no outlines yet`.
  - 600×900: preview dialog and note fit (16..584 × 24..?, note inside);
    Languages dialog with the Scripts grid fits in 2 columns; character map
    with `#cm-info` fits; screenshots viewed at 1280×800 and 600×900
    (`tmp/b14_*.png`; the tmp files are not committed).
  - Offline `file://`: 25 scripts, 0 modules, no network requests,
    `#build-rev` ` · 15`, Build 14, new UI present; blank font: Pangram
    `28 of 28 … Complete.`, Kana `0 of 12 … no character of it is in this
    font yet.`; Scripts Latin `52 / 52 Complete`, Cyrillic `0 / 66 None`,
    Kana `0 / 12 None`; character map 94 cells, click `A` → `A · U+0041 ·
    glyph A · advance 600 · no outlines yet`; no page errors or console
    errors.
- Build 13 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors): 32 checks
  pass, plus a screenshot of the Categories block.
  - Tests: 192 pass (`test/classify.test.js` 8 new: weight names, weight
    numbers, slant, advance stats, spacing, width, classify, names).
  - Page: 24 scripts, 0 modules; badge `v1 · 14`, `#build-rev` ` · 14`,
    `#status-build` `Build 13`, `#about-build` `FontCraft v1 · Build 13`;
    `js/classify.js?v=13`, `js/app.js?v=13`, CSS `?v=13`; View menu has
    `Font properties…` (`properties`); `#categories-block` in the inspector
    between the Font and Source font blocks; `#properties-dialog` with
    `#prop-project`, `#prop-categories`, `#prop-source`; `#cm-lang` in the
    character map.
  - Test project (B13 Test: family `B13 Test`, style `Bold Italic`,
    designer Ada Lovelace, licence OFL 1.1; 288 glyphs incl. notdef; a
    4-point box and advance 600 in every character, U+00C0–U+017F added;
    286 outlined characters; 287 code points): Categories `Bold`, `Normal`,
    `Italic`, `Monospace`; note `From the style name and 286 outlined
    characters; mean advance 600 units (60% of the em).`
    - Properties (palette `font properties`): project rows `Family B13
      Test`, `Style Bold Italic`, `Full name B13 Test Bold Italic`,
      `PostScript name B13Test-BoldItalic`, `Designer Ada Lovelace`,
      `Licence OFL 1.1`, `Units per em 1000`, `Ascender / cap height 800 /
      700`, `x-height / descender 500 / -200`, `Glyphs 287 in the project,
      287 characters`, `Outlines 286 characters, 286 outlines, 1,144
      points`, `Kerning pairs 0`, `Project size 141,973 characters of
      JSON`; categories rows `Weight Bold`, `Width Normal`, `Slant Italic`,
      `Spacing Monospace`, `Mean advance 600 units (60% of the em)`,
      `Advance range 600–600 units`, `Outlined characters 286`; source
      `Source None: drawn in FontCraft`. Close works.
    - Character map: `#cm-lang` has 23 options (`All characters`, `English`
      … `Greek`). English → `English: 52 of 52 characters in this font.
      Complete. Click one to copy it.`, 52 cells (A–Z, a–z), no Show more
      button, status `Filtered to English (52 characters), like the
      Language Support list of Font Manager.`; click `A` → clipboard `A`,
      flash `Copied character: A`. Spanish → `Spanish: 66 of 68 characters
      in this font. 2 missing. Click one to copy it.`, 66 cells (`¡` and
      `¿` are not in the test font). French → `French: 84 of 84 characters
      in this font. Complete. Click one to copy it.`, 84 cells. Russian →
      `Russian: 0 of 66 characters in this font. No characters of Russian
      are in this font yet.`, 0 cells, no Show more, status `Filtered to
      Russian (66 characters), …`. All characters → `286 characters in this
      font. Click one to copy it.`, 240 cells, `Show 46 more (46 left)`.
    - Source font: import `b13_source.ttf` (TTF of the project, 11,140
      bytes) → source rows `Family B13 Test`, `Style Bold Italic`,
      `Full name B13 Test Bold Italic`, `PostScript name
      B13TestBoldItalic`, `Version 1.0`, `Designer Ada Lovelace`, `Licence
      OFL 1.1`, `Outlines TrueType (quadratic curves)`, `Glyphs 288, 287
      characters`, `Units per em 1000`, `File size 11,140 bytes`, `Tables
      OS/2, cmap, glyf, head, hhea, hmtx, loca, maxp, name, post`; project
      rows now `0 in the project, 287 characters`, `0 characters, 0
      outlines, 0 points`, `557 characters of JSON`; categories `Bold`,
      `Unknown`, `Italic`, `Unknown`, mean advance `—`.
  - 600×900: no sideways scroll, Categories block 14..586; properties
    dialog 16..584 × 150.8..749.2; character map dialog 16..584 ×
    107.1..792.8; screenshots viewed at 1280×800 and 600×900 (`tmp/b13_*.png`;
    the tmp files are not committed).
  - Offline `file://`: 24 scripts, 0 modules, no network requests,
    `#build-rev` ` · 14`, Build 13, new UI present; blank font categories
    `Regular`, `Unknown`, `Upright`, `Unknown`, note `Weight and Slant come
    from the style name. Add outlines to a character to estimate Width and
    Spacing.`; properties `Family Untitled font`, `PostScript name
    Untitledfont-Regular`, `Glyphs 95 in the project, 95 characters`,
    `Outlines 0 characters, 0 outlines, 0 points`, categories with `—` for
    mean advance and advance range, source `None: drawn in FontCraft`;
    character map `94 characters` → English filter `52 of 52`, 52 cells; no
    page errors or console errors.
- Build 12 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors):
  - Tests: 184 pass (`test/palette.test.js` 5 new: build from menus and
    themes, empty query, ranking, case and hint match, every word, step with
    disabled rows; `test/specimen.test.js` 6 new: cleanSample, fileName,
    alphaGroups, sheet rows and order, caps and wrapping and empty fonts,
    wrap; `test/style.test.js` 5 new: cleanHex, ink and luminance, soft,
    appearanceFrom, fonts and accents).
  - Page: 23 scripts, 0 modules; badge `v1 · 13`, `#build-rev` ` · 13`,
    `#status-build` `Build 12`, `#about-build` `FontCraft v1 · Build 12`;
    top bar **Commands** button (`#palette-btn`); File menu has `Export
    specimen…` (`specimen`); View menu has `Command palette…` (`Ctrl+K`,
    `palette`) and `Character map…` (`charmap`); dialogs `#palette-dialog`,
    `#specimen-dialog`, `#charmap-dialog`; `#theme-dialog` has
    `#accent-swatches`, `#accent-color`, `#accent-reset` and `#ui-font`.
  - Test project (B12 Test: family `B12 Test`, Regular, designer Ada
    Lovelace, licence OFL 1.1; 288 glyphs incl. notdef — A has two outlines
    (a 4-point outer box and a counter, advance 600), the other letters and
    digits are 4-point boxes, plus U+00C0–U+017F; 287 code points in all):
    - Palette: `Ctrl+K` opens `#palette-dialog` with the input focused,
      64 rows (56 commands + 8 themes), `Start screen…` active; `theme
      drac` → two rows, `Theme: Dracula` active then `Appearance…` (hint
      match); Enter → dialog closed, `data-theme="dracula"`,
      `fontcraft.theme.v1` = `dracula`. `outline` → rows `Copy outline`,
      `Paste outline`, `Reverse outline`, `Simplify outline`, `Transform…`,
      `Correct direction`, `Validate font…`, `Add point`; the disabled rows
      are `Copy outline`, `Paste outline`, `Simplify outline`, `Correct
      direction`; active row `Reverse outline` (disabled rows skipped); ↓ →
      `Transform…`, ↑ → `Reverse outline`. `zzzz` → `No command matches
      “zzzz”.`, no rows; Esc closes. Top bar button opens it with an empty
      input; a click on the `solarized` row → `data-theme="solarized"`.
    - Specimen: palette `specimen` → Enter opens `#specimen-dialog`;
      status `Specimen ready: 287 characters, 1200 × 1316 px. Save PNG writes
      b12-test-specimen.png.`; canvas 1200 × 1316, 174,940 ink pixels; font
      `FontCraftSpecimen1` in `document.fonts`. **Save PNG** → download
      `b12-test-specimen.png`, valid PNG signature, IHDR 1200 × 1316, 60,983
      bytes; flash `Saved b12-test-specimen.png.`; the downloaded file was
      viewed (title, facts, credit, alphabet, sizes 14–100, footer). Sample
      `Type & Test 123` → 188,032 ink pixels; **Capitals** → 185,008; the
      face is deleted on Close.
    - Character map: palette `character map` → Enter opens `#charmap-dialog`;
      `286 characters in this font. Click one to copy it.`; 240 cells first
      (U+0021 …), button `Show 46 more (46 left)`; **Show more** → 286 cells
      (last U+017F), button hidden; grid font `FontCraftCharMap2, Georgia,
      "Times New Roman", serif`. Size 80 → cell font 80px and `80 px`; 40
      → 40px. A click on cell `A` → cell class `copied`, clipboard `A`, flash
      `Copied character: A`; the face is deleted on Close.
    - Appearance: 6 swatches, **Theme default** disabled, picker at the
      theme accent (`#d33682` on Solarized Light). Swatch `#2563eb` →
      `--accent #2563eb`, `--accent-ink #ffffff`, `--accent-soft #2563eb1f`,
      swatch `sel`, reset enabled, `fontcraft.appearance.v1` =
      `{"accent":"#2563eb","font":"default"}`. Custom `#facc15` → ink
      `#161412`, soft `#facc151f` (light theme). Interface font Serif →
      `--font-ui` Georgia…, body `Georgia, "Times New Roman", serif`, saved
      `serif`. Dracula → `data-theme="dracula"`, accent `#facc15` stays,
      soft `#facc1526` (dark theme), no swatch selected. **Theme default** →
      inline `--accent` removed, computed `#ff79c6` (Dracula), ink `#282a36`,
      picker `#ff79c6`, reset disabled, saved `{"accent":null,"font":"serif"}`.
      Monospace → `ui-monospace, …`; Default → inline `--font-ui` removed,
      body `"Instrument Sans", …`. A reload with `fontcraft.theme.v1` =
      `nord` and `fontcraft.appearance.v1` = `{"accent":"#0f766e","font":
      "serif"}` → `data-theme="nord"`, `--accent #0f766e`, ink `#ffffff`,
      soft `#0f766e26`, `--font-ui` Georgia….
  - 600×900: palette 20..580 × 183..717; specimen dialog 16..584 ×
    104..796; character map dialog 16..584 × 135..765; appearance dialog
    20..580 × 120..780; screenshots viewed at 1280×800 and 600×900
    (`tmp/b12_*.png`; the tmp files are not committed).
  - Offline `file://`: 23 scripts, 0 modules, no network requests (no
    `build.json` fetch), `#build-rev` ` · 13`, Build 12, new UI present;
    palette 64 rows, `theme nord` from the palette works; specimen draws
    (95 characters, 1200 × 1144 px) and Save PNG gives
    `untitled-font-specimen.png` (valid PNG 1200 × 1144); character map
    `94 characters`, cell `A` copies (`Copied character: A`); no page errors
    or console errors.
- Build 11 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors):
  - Tests: 168 pass (`test/snap.test.js` 7 new: metric lines, point
    line-up, threshold, metric wins ties, metricAt, pxToUnits;
    `test/langs.test.js` 5 new: list, Latin sets, Cyrillic and Greek,
    coverage, lookups; `test/curve.test.js` +2: handleOf and moveHandle →
    12).
  - Page: 20 scripts, 0 modules; badge `v1 · 12`, `#build-rev` ` · 12`,
    `#status-build` `Build 11`, `#about-build` `FontCraft v1 · Build 11`;
    ribbon Characters group has **Languages…** (`#langs-btn`); Edit menu has
    `Copy outline` / `Paste outline`; View menu has `Languages…` and
    `Appearance…`; inspector has the `Handle` and `Outlines` blocks; dialogs
    `#langs-dialog` and `#theme-dialog`.
  - Test project (Shift Test: A = ellipse 8 nodes centred (300,350) r
    250×350, advance 600; B = outer rectangle + counter-clockwise hole; C =
    empty, advance 520):
    - Outlines: A row `#1 · 8 points · Clockwise`; B rows `#1 · 4 points ·
      Clockwise` and `#2 · 4 points · Counter-clockwise`; Reverse on B's hole
      → Clockwise (Undo restores); Reverse on A → Counter-clockwise.
    - Snap (Select drag, threshold ≈ 18.9 units at 1280×800): bottom anchor
      (300,0) dragged to near (318,343) → saved (300,350) (x and y lined up
      with on-curve points); dragged to near (304,488) → saved (300,500)
      (x-height line; guides `x 300` and `x-height 500` in the mid-drag
      screenshot); Alt+drag to (326,692) → saved (326,692); Ctrl+drag to
      (326,694) → saved (326,694); Undo after each restores (300,0); Pen
      click near (700,5) → new point (700,0) on the baseline, Esc drops the
      shape.
    - Handle: pick A's control point (550,700) → fields show Angle `0`,
      Length `250`, `Outline 1 · from anchor (300, 700)`; Angle 90, Length
      100, Apply → control point (300,800), flash `Handle set: 90° and 100
      units from (300, 700).`; Length 0 → `The handle length must be more
      than 0 font units.`; Length 30000 → `That handle would leave the
      drawing area (limit 16384 units).`; Enter in the Length field applies
      (Angle 180, Length 120 → (180,700)); Undo ×2 → (550,700).
    - Copy / Paste: Copy outline on A → `Copied 1 outline (8 points) from
      A.…`; Paste outline disabled before the copy; on C (empty) → `Pasted 1
      outline (8 points) into C from A. Advance stays 520; Undo brings the
      old outlines back.`, saved C has 8 nodes and advance 520; Undo clears
      C again.
    - Languages: 22 rows; English `52 / 52`, `Nothing missing` (disabled);
      Spanish `52 / 68`, 16 missing chips, button `Generate 16 missing
      glyphs`; Generate → `Added 16 empty glyphs for Spanish. Spanish is
      complete.`, saved glyphs 96 → 112, row `68 / 68`, button disabled;
      Russian → `Generate 66 missing glyphs`; Generate → glyphs 112 → 178,
      `Added 66 empty glyphs for Russian. Russian is complete.`; Ctrl+Z in
      the dialog removes the 66 Cyrillic glyphs; Greek `0 of 67`.
    - Appearance: 8 rows, System checked; Dracula → `data-theme="dracula"`,
      saved in `fontcraft.theme.v1`, body background `rgb(40, 42, 54)`,
      `--panel #21222c`; Nord `--accent #88c0d0`; Gruvbox `#fe8019`;
      Solarized Light body `rgb(238, 232, 213)`; One Dark `rgb(40, 44, 52)`;
      Dracula survives a reload; System → `data-theme` light or dark again
      and `fontcraft.theme.v1` = `system`.
  - 600×900: Languages dialog 16..584 × 129..771, no sideways scroll; the
    appearance dialog and the inspector fit; screenshots viewed at 1280×800
    and 600×900 (`tmp/b11-*.png`; the tmp files are not committed).
  - Offline `file://`: 20 scripts, 0 modules, no network requests,
    `FontCraftSnap` and `FontCraftLangs` loaded, `data-theme` set, `#build-rev`
    ` · 12`, Build 11, new UI present, no page errors or console errors
    (`loadBuild` returns early on `file:`, so no failing fetch is logged).
- Build 10 check (real Chromium in the VM on the local server, 1280×800 and
  600×900; `file://` offline; no page errors, no console errors):
  - Tests: 154 pass (`test/clean.test.js` 23 new: area and direction, nesting
    (outer, hole, island), extrema incl. implied on-curve points, cleanup,
    validation, fixing, matrix/transform, mirror winding, overflow).
  - Page: 18 scripts, 0 modules; badge `v1 · 11`, `#build-rev` ` · 11`,
    `#status-build` `Build 10`, `#about-build` `FontCraft v1 · Build 10`;
    menu bar `File, Edit, Element, View, Tools, Help`; Element menu items
    `Transform…, Add extrema, Cleanup glyph, Correct direction, Validate
    font…` (commands `transform, add-extrema, cleanup-glyph,
    correct-direction, validate`); ribbon groups `History, Characters, Font,
    Draw, Element, Export`; all five Element buttons found.
  - Test project (opened with `#open-file`): A = arch without its top point
    (50,0) ctrl (300,700) (550,0); B = counter-clockwise rectangle with its
    first point twice; C = bowtie; D = clean rectangle 50..450 × 0..700,
    advance 600.
    - Element › Add extrema on A → flash `Added 1 point at curve extremes (1
      outline, whole units).`; saved A = (50,0) off (175,350) on (300,350)
      off (425,350) on (550,0).
    - Validate → `2 of 5 glyphs have problems.…`; rows: `B (U+0042)` —
      `Outlines in the wrong direction · Zero-length pieces`, Fix on; `C
      (U+0043)` — `Crossing outlines (fix by hand)`, Fix off.
    - Fix on B → note `Fixed B (U+0042): removed 1 zero-length point;
      reversed 1 outline.`, list 1 of 5 (C), saved B = (0,0) (0,700)
      (400,700) (400,0); Fix all → `Nothing to fix automatically: a crossing
      outline needs…`; Undo and Redo bring B back to 5 points and to 4.
  - Element menu on a fresh copy: Cleanup glyph on B → `Cleaned up the
    outline: removed 1 point (zero-length pieces and straight curves). 1
    outline kept.`; Correct direction → `Reversed 1 outline: outer outlines
    run clockwise, holes counter-clockwise.`; again → `Directions are already
    correct: outer outlines run clockwise, holes counter-clockwise.`; Cleanup
    again → `Nothing to clean up: no zero-length pieces and no straight
    curves with control points.`; Add extrema on D → `Every curve already has
    a point at its own top, bottom, left or right. Nothing to add.`
  - Transform (D picked, advance 600): dialog opens with `Picked glyph: D · 1
    outline · 600 units advance. Set values and press Apply.`; Apply with
    the defaults → `Nothing to apply: these values do not change the
    outlines.`; 200% × 100% → `Transformed 1 glyph (4 points): scale 200% ×
    100%, around the baseline origin. Whole font units. Undo puts it back.`,
    saved D x 100..900, advance 1200; Move X 20000 → `This transform moves
    points past the ±16384 unit limit (1 glyph). Use smaller values. Nothing
    changed.`; Move X 0, Rotate 90°, target all → `Transformed 4 glyphs (15
    points): rotate 90°, around the baseline origin.…`, saved D = (0,100)
    (-700,100) (-700,900) (0,900), advance 1200; Ctrl+Z in the dialog undoes
    the rotate (saved D back to 100..900 × 0..700); 150% × 100%, picked
    glyph, around the centre → `Transformed 1 glyph (4 points): scale 150% ×
    100%, around the centre of each glyph.…`, saved D x −100..1100, advance
    1800; empty Scale X → `Enter a number for scale, rotate, skew and
    move.`; Skew X 85 → `Use a skew between −79° and 79°.`; Enter in a field
    applies (`Transformed 1 glyph (4 points): move 10, 0 units, around the
    centre of each glyph.…`).
  - Clean project (A with its top points, D): Validate → `No problems found
    in 3 glyphs.` and `Every glyph passes: …`; Fix all → `Nothing to fix: no
    glyph has a problem.`
  - 600×900: Validate dialog 16..584 × 253..647, Transform 20..580 ×
    268..632, no sideways scroll (document 600 px wide); screenshots viewed
    at 1280×800 and 600×900 (`tmp/fc-b10-validate.png`,
    `tmp/fc-b10-transform.png`, `tmp/fc-b10-narrow.png`,
    `tmp/fc-b10-narrow-transform.png`; the tmp files are not committed).
  - Offline `file://`: 18 scripts, 0 modules, no network requests,
    `FontCraftClean` loaded, `#build-rev` ` · 11`, Build 10, Element button
    there, no page errors.
- Build 9 check (real Chromium in the VM on a local server, 1280×800 and
  600×900; `file://` offline; no page errors except the expected aborted
  requests and the plain `build.json` fetch message):
  - Tests: 131 pass (`test/fontlib.test.js` 20 new: parse, mirrors, sources,
    time limit, streamed download with progress, cancel, stall, size and
    SHA-256, error text). Node with the real FontLib: `loadLibrary` loaded 45
    fonts and 12 emoji packs in 250 ms; Minecraft.ttf downloaded with its
    listed size and SHA-256 and parsed with `js/sfnt.js`; `mirrors.json`
    lists GH/RipperHybrid/FontLib, GH/ThawneRises/FontDist,
    GL/RipperHybrid/FontLib.
  - Library (1280×800): `#start-library` closes the start screen and opens
    `#library-dialog`; 45 font cards (4 columns), tabs `Fonts (45)` /
    `Emojis (12)`, `Source: RipperHybrid/FontLib`, status `Library loaded
    from RipperHybrid/FontLib: 45 fonts and 12 emoji packs.`; all 45 preview
    images loaded (800×450). Emojis tab: 12 cards, 12 previews. The card grid
    scrolls (2544 px in 496 px); tabs, source row and footer (`Pick a file on
    this computer…`, `Close`) stay in view after scrolling 900 px. Before the
    library is opened, the page requests only its own files and `build.json`.
  - Progress, cancel and checks (link limited to 2 MB/s): the BlobEmoji
    download showed 1% → 4% → 7% → 9% → 11% → 14%, bar and `aria-valuenow`
    in step, status `Downloading BlobEmoji: 17% (1.6 MB of 9.3 MB)…`, the
    other cards' buttons disabled; `Cancel` → `Download cancelled:
    BlobEmoji.`, flash `Download cancelled.`, button back to `Download`, no
    file saved. A full download finished in 5.4 s and saved
    `Blobmoji_17r1.ttf` at 9,733,936 bytes (the listed size; SHA-256
    matched) with the colour-font note. Esc and the `Close` button during a
    download both stopped it (`Download cancelled.`), and reopening showed
    the card ready again.
  - Import: Riviera `Import` → dialog closed, flash `Imported Riviera Regular
    · 3,320 glyphs · 1000 units per em. TrueType vector nodes stay exact.`,
    source line `Riviera.ttf · 3,320 glyphs · 1000 units per em`, bottom bar
    `Riviera · Regular · 1000 upm`. `Pick a file on this computer…` closed the
    dialog, opened the file chooser, and Minecraft.ttf imported as `Minecraft
    Regular · 3,379 glyphs`. Reopening the dialog kept the loaded list (no
    new fetch).
  - Source: custom URL `…/RipperHybrid/FontLib/Master/fonts.json` → `Source:
    raw.githubusercontent.com`, 45 cards, prefs `{"source":"custom","url":…}`;
    `ftp://…` → `Enter a full library URL that starts with http:// or
    https://.`; `https://example.com/nope.json` (CORS blocked, so the browser
    says `network error`) → grid message `Cannot load the library from
    example.com (network error). Use Reload to try again, or pick a font file
    on this computer.`; `Reload` shows it again; back to Auto → FontLib loads
    again, prefs `{"source":"auto","url":""}`.
  - 600×900: dialog 16..584 × 24..876 (fits), 3 columns, no sideways
    overflow, footer visible, previews loaded.
  - Offline `file://` with every http(s) request aborted: 17 classic scripts,
    0 modules, 0 network requests before the library is opened; Library shows
    `Cannot load the font library. Check the network link and try again. Use
    Reload to try again, or pick a font file on this computer.`; Close works
    and the studio still works. (Without the block, the VM has a network link
    and the library also loads from `file://`.)
- Build 8 check (Cloud browser on a local server, 1280×800; real Chromium in
  the VM on `file://`; no page errors; only the harmless `build.json` fetch
  message offline):
  - Tests: 111 pass (GPOS format 1 and format 2, WOFF/WOFF2 unpack with the
    vendored Brotli decoder on a font, transformed-WOFF2 refusals,
    auto-spacing).
  - GPOS (fontTools 4.69 + OTS 9.2): two pairs write format 1 (`DFLT`/`latn`,
    `kern`, PairPos, vf1 4, vf2 0, AV −60, VA +40); 26 pairs (5 left × 5 right
    at −40 plus A/a −10) write format 2 with 3 × 3 classes (A class 1; B–E
    class 2; V–Z class 1; a class 2). All 26 pairs read back from the class
    matrix and match `kern`. OTS accepts the TTF and WOFF2. Exports from the
    UI (TTF 1,188 bytes, WOFF 864, WOFF2 460) and the Send ZIP hold both
    `GPOS` and `kern` with AV −60 and 12 tables; the `FontFace` check passes.
  - Auto-spacing (cloud + offline): the Spacing dialog shows `Tight (30)`,
    `Normal (60)`, `Loose (100)`, `Equal sides` and the hint `Side bearings:
    tight 30, normal 60, loose 100 units (at 1000 units per em). Each press
    is one undo step.`; Normal on two drawn glyphs gave `Side bearings set to
    60 left and 60 right on 2 glyphs.` (A advance 540, x 60); Ctrl+Z in the
    dialog restored A advance 600; Equal sides 90 on the two glyphs; Loose
    100; the strip rebuilt with the new font each time. With an imported
    source, `Copy advance from the source` is shown: after setting A to 800
    it reported `Copied the advance width from the source font: 1 glyph
    changed of 1.` and A went back to 640; a second press reported all
    glyphs already match. Without a source the button is hidden.
  - Import (offline Chromium, real files): a fontTools-made `.woff` (zlib,
    browser `DecompressionStream`) → `Imported Web Source Test Regular · 96
    glyphs · 1000 units per em. TrueType vector nodes stay exact. Unpacked
    from WOFF.`; FontCraft's own `.woff2` → `… Unpacked from WOFF2.` (vendor
    decoder in the browser); a fontTools `.woff2` (transformed `glyf`) and a
    test file with the same flags → `Cannot import …: This WOFF2 file uses the
    transformed glyf table. FontCraft can import WOFF2 files with plain tables
    only (a WOFF2 written by FontCraft, or convert the font to .ttf and import
    that).`; **Open…** with `.woff` works too; a plain `.ttf` still imports
    without the extra sentence.
  - Offline `file://`: 16 classic scripts, 0 modules, no network requests;
    first-run start screen; labels `Build 8` / `v1 · 9` / ` · 9`.
- Build 7 check (Cloud browser on a local server, 1280×800 and 600×900, and
  real Chromium in the VM on `file://`; no page errors):
  - First visit (storage cleared, autosave on unload blocked): the Start a
    font screen opens by itself with 4 cards (Blank font, Caps first,
    Lowercase, Numbers); badge `FontCraft v1 · 8`, `Build 7`, About
    `FontCraft v1 · Build 7`; 16 classic scripts, 0 modules.
  - Caps first → project has 28 glyphs (A–Z, space, .notdef; no lowercase, no
    digits), flash `Started the starter set Caps first (27 characters). Use +
    Character to add more.`, picked A. Numbers → 19 glyphs (0–9, + - = . , :
    /, space), picked 0. Start screen again from File › Start screen… works
    and asks before replacing the drawn project; Open a project or font file…
    and Import from Craft Fonts… are on the screen too.
  - Send to Craft Fonts… (ribbon Export, File menu): status `Package ready:
    3,051 bytes · TTF 924 bytes · WOFF2 352 bytes · fonts.css · README.txt ·
    Font check: pass.`; store path on the cloud browser (Windows platform)
    `%LOCALAPPDATA%\Craft Fonts`; Copy store path flashed `Copied store path:
    …`; buttons off while building, on when ready.
  - Short export flash: `Exported untitled-font.woff2 · 352 bytes · 10
    tables · 18 glyphs · Font check: pass. For the Craft apps: the Craft
    Fonts store.` (613 px wide, one line at 1280); the tooltip (title) has
    the three store paths.
  - Layout: Send dialog 553 px wide and inside the viewport at 600×900; no
    sideways page overflow.
  - Offline `file://` run: 16 classic scripts (`zip`, `starter`, `send`
    added), 0 modules, no network requests; Start screen → Caps first (28
    glyphs) → draw an ellipse on A → Start screen → Lowercase (28 glyphs, no
    capitals) → draw on a → Spacing kern drag `a m · kerning -100 units` →
    Preview ready → Send dialog `Package ready: 3,229 bytes · TTF 1,052
    bytes · WOFF2 400 bytes … Font check: pass.` with the Linux store path
    `$XDG_DATA_HOME/craft-fonts` → downloaded `untitled-font.zip` and
    `untitled-font.woff2`; TTF / WOFF / WOFF2 exports 11 tables, 1 kerning
    pair, `Font check: pass`. The ZIP was checked with Python `zipfile`:
    folder `untitled-font/` with `untitled-font.ttf` (1,052), `untitled-font.woff2`
    (400), `fonts.css` (267), `README.txt` (962), all stored, testzip ok;
    `ots-sanitize` accepts the TTF and the WOFF2 from the ZIP and the
    downloaded WOFF2; `fonts.css` has the `@font-face` rule with TTF and WOFF2
    sources; `README.txt` lists the files, sizes, glyph/pair counts and the
    three store paths. Only the harmless `build.json` fetch message.
- Build 6 check (Cloud browser on a local server, 1280×800 and 600×900, and
  real Chromium in the VM on `file://`; no page errors):
  - Spacing dialog on a blank font (15 default glyphs) and on a loaded
    project (A, B, C with outlines): "Font ready: 1,524 bytes …" / 1,588
    bytes; 3 glyphs → 3 gaps in Spacing mode, 2 gaps in Kerning mode.
  - Spacing drag: gap after A moved +18 px → advance 600 → 700, readout
    `A (A) · advance width 700 units`, B moved from 342 to 324 px (100
    units × 0.18 px); `Ctrl+Z` with focus still in the Sample field undid it
    (advance 600, readout `… 600 units`, B back at 324 px);
    `Ctrl+Shift+Z` re-applied 700; Shift+ArrowLeft on a focused handle → 649.
  - Kerning: dragging the gap between H and a by −36 px made the pair
    H + a = −200; A + V = −60 added from the Left / Right / Value selects;
    the value field −75 + Enter changed it; Undo restored −60; × removed a
    pair and Undo brought it back; sample `AVATAR Halo` gave 11 glyphs and
    10 gaps.
  - Exports with 2 pairs: TTF 1,572 bytes · 11 tables · 95 edited or new
    glyphs, 2 kerning pairs · Font check: pass; WOFF 700 bytes · 11 tables ·
    Font check: pass; WOFF2 368 bytes · 11 tables · Font check: pass. Each
    flash ends with the Craft Fonts store sentence.
  - Kerning is applied by the browser: canvas `measureText` at 100 px for
    1000 upm — `AV` 114 px with the pair (120 px without), `Ha` 100 px (120
    px without), `AA` 120 px both ways.
  - Outside checks: `ots-sanitize` (OTS) accepts the WOFF2 written in
    Chromium with the vendored Brotli; fontTools reads the TTF, WOFF and
    WOFF2 written from Node (12 keys incl. `kern` `{('A', 'V'): -60}`).
  - Layout: dialog fits at 600×900 (553 px wide; the strip scrolls sideways;
    no sideways page overflow).
  - Three fixes that came out of this check: (1) the vendored Brotli threw
    `Browser is not defined` / `_malloc is not a function` / memory too small
    — `build/encode.js` does not export its module object in the browser
    branch and its memory image is Brotli-compressed; the bundle now adds a
    `Browser.T` shim that unpacks `build/mem.js` and exports `b`; (2) the
    `FontFace` check refused a font with no outlines (OTS: `glyf:
    zero-length table`) — `js/ttf.js` now writes 4 zero bytes when there are
    no outlines; (3) WOFF2 failed OTS (`offset fail; src_offset 408 length
    406`) — the file is now padded to 4 bytes after the compressed stream.
- Guides, Undo and offline checks (Build 5 wrap-up, done with Build 6):
  - Guides: loaded a test project (A rectangle 0..700, B rectangle 0..500, C
    ellipse; 1000 upm); in Tester at 100 px the three guide rows (Cap
    height 44.8, x-height 64.8, Baseline 114.8 px from the paper top) met
    pink guide rows in the pixels at 45 / 65 / 115, A's ink ran 46..115 and
    B's 66..115: guides sit on the ink within 1 px.
  - Undo: Subtract (2 shapes 16 pts → 1 shape 129 pts → undo → 2 shapes →
    redo → 1 shape 129 pts), Exclude, Convert (6 ↔ 4 points), Add point
    (6 → 8), Delete point (6 → 3), Flip H (bearings 79 / −280 → −280 / 79),
    Rotate 90° (−280 → 153 / −206), Trace (→ 1 shape 4 points → undo → no
    outline → redo → 4 points); Edit menu Undo, ribbon undo, button off
    states and `Ctrl+Shift+Z` all agreed.
  - Offline double-click (real Chromium in the VM, `file://`, Build 6): 13
    classic scripts, 0 modules, no network requests; File → New, ellipse
    drawn; Preview ready (1,548 bytes) with 3 guides; Spacing ready, drag
    700, undo 600, kern −100; TTF (1,588 bytes), WOFF (736 bytes) and WOFF2
    (404 bytes) each "Font check: pass" with 11 tables and 1 kerning pair;
    Open read the test project. One harmless console message (the
    `build.json` fetch on `file://`); the static HTML still shows `Build 6`
    and ` · 7`.
- Build 5 browser check (Cloud browser on a local server, 1280×800 and
  600×900; no page errors):
  - Curve tool: 3 clicks + Enter made `1 shape · 6 points` (3 on-curve, 3
    controls, checked in `fontcraft.project.v1`).
  - Convert: `Shift+C` + click made a smooth point a corner (6 → 4 points,
    "Point is a corner: its handles are gone."), again made it smooth (4 → 6).
  - Add point: `+` on a curve → 8 points, same curve, "Added a point at
    400, 765."; Delete point `−` → 5 points (the corner took its handles).
  - Shape (rectangle + ellipse on `B`): Intersect → 1 shape · 41 points;
    Exclude → 2 shapes · 136 points; Subtract → 1 shape · 43 points; Undo
    restored 2 shapes each time. Flip H mirrored the side bearings
    (`Left 79 · Right −363` → `Left −363 · Right 79`); Rotate 90° changed
    them to `Left −280 · Right 162`. Simplify on the simple ellipse left it at
    8 points ("already simple").
  - Picture: imported a 200×200 PNG as guide for `H` → "Paths 4 · Anchors
    92" live preview; preset Technical Drawing set Threshold 128 / Corners
    100 / Noise 1 / Snap on; moving Threshold turned the preset to Custom;
    **Trace** → `4 shapes · 92 points` (ring outer + hole + two bar halves;
    the ring hole came out counter-clockwise).
  - Cells: right-click `&` opened the menu (Copy Character, Code Point,
    HTML Entity, Glyph Name); HTML Entity flashed `Copied HTML entity: &amp;`;
    double-click copied the character; Enter on a focused cell copied it
    without changing the picked glyph; cell size 4 gave 51 px cells.
  - Preview…: "Preview font ready: 1,900 bytes written from this project.";
    sample followed the picked glyph; size 64 pt, centre alignment and
    Guides (Cap height, x-height, Baseline) applied; Waterfall showed the 18
    sizes 8–120 pt; Compare without a source showed its note. After
    **Import font…** of a small generated source TTF, Compare showed This
    font (`FontCraftPreview1`) against Source font (`FontCraftSource1`); TTF
    export of that project: 1,548 bytes, 10 tables, 96 source glyphs, Font
    check: pass.
  - Menus: Edit shows Subtract / Intersect / Exclude / Remove overlap off
    with one shape, Simplify / Flip / Rotate on; Tools has the 4 new tools;
    shortcuts list has 19 rows; About reads `FontCraft v1 · Build 5`.
  - Layout: 1280×800 ribbon wraps to 2 rows (83 px), no sideways overflow;
    600×900 ribbon wraps to a `.ribbon-group` that wraps its buttons, no
    sideways overflow, preview dialog fits.
- Build 4 browser check (Cloud browser on a local server, 1280×800 and
  600×900):
  - Menu bar shows File, Edit, View, Tools, Help; dropdowns paint above the
    ribbon, hover switches menus, Esc and a click outside close them, and
    Undo/Redo/WOFF2 items are off when they cannot run.
  - Drew an ellipse on `C`; the ribbon undo and redo arrows worked and the
    bottom glyph readout updated (`1 shape · 8 points`).
  - Zoom in ×2 → 150%, Ctrl+wheel → 188%, Fit → 100%, Ctrl+= → 125%, `F` →
    100%, zoom-out to the 25% limit disabled the button; zoom-in steps
    100 → 125 → 150 → 175%.
  - Space+drag panned at 150% (cursor grab, grabbing, default); the canvas
    pixels changed and `F` returned the exact fit image. Clicking the
    percent readout re-centred. Wheel, Shift+wheel and middle drag use the
    same pan path.
  - Help › Keyboard shortcuts opened a 15-row list (also `?`), Esc closed it;
    Help › About FontCraft showed `FontCraft v1 · Build 4`. No page errors.
- Build 3 browser check (Cloud browser on a local server):
  - BIZ UDPGothic Regular (`.ttf`, 13,932 glyphs, 2048 upm) imported through
    **Import font…**; a curve node dragged on the canvas; **Export TTF** gave
    4,508,564 bytes, 10 tables, Font check pass; fontTools: 0 bounds mismatches
    on 240 sampled glyphs; 300 random glyphs identical to the source.
  - Noto Sans CJK SC Regular (`.otf`, 65,535 CFF glyphs) imported; 永
    (U+6C38) opened and its advance changed to 1012; **Export TTF** gave
    25,772,464 bytes in about 4 s, Font check pass; 400 sampled glyphs
    identical; fontTools: 0 bounds mismatches. (The CFF path reads cubic
    charstrings into quadratic nodes within 0.25 font unit.)
  - Remove overlap on the real `A` (outer + counter) returned a clean vector
    outline; Undo restored the 16-point original. Reverse outline worked on `I`.
  - Noto Sans Thai Regular imported from the **Craft Fonts** tab (network
    download from the pinned raw URL). A reload reconnected the source font
    from IndexedDB and kept the edited `A`.
  - Noto Sans Arabic Regular (1,711 glyphs) imported, U+0628 opened
    (3 shapes, 51 points), exported 155,596 bytes, Font check pass.

## What the app is (Build 26)

FontCraft is an offline font studio and creation tool. The full spec and the
short plan are in [SPEC.md](SPEC.md); export/import notes are in
[TTF-PLAN.md](TTF-PLAN.md).

Built so far:

1. **Font model** (`js/model.js`): one project = one font object. Family,
   style, designer, licence, units per em (native; default 1000), metrics,
   glyphs keyed by name, kerning pairs, an optional `source` link.
   `cleanFont` checks and clamps any loaded project; `serializeFont` /
   `parseFont` read and write `.fontcraft.json`; `rectangleContour` and
   `ellipseContour` build shapes. Limits: 1024 overlay glyphs, 128 contours,
   2048 nodes per contour, advance and coordinate 16384, units per em
   16–16384.
2. **Studio** (`index.html`, `css/fontcraft.css`, `js/app.js`) in the
   PressCraft look: top bar, menu bar, ribbon, status line, left library,
   canvas desk, inspector, bottom status bar.
   - **Desktop chrome (Build 4):** menu bar File / Edit / View / Tools / Help
     built from `MENUS` in `js/app.js`; ribbon starts with History (undo and
     redo arrow buttons); status line under the ribbon (`#status-left`,
     `role="status"`, shows hints and flashes); bottom bar with `#status-glyph`,
     `#status-mid` (family · style · units per em), the scale group
     (`#zoom-out`, `#zoom-pct`, `#zoom-in`, `#zoom-fit`) and `#status-build`;
     `<dialog>` boxes for Keyboard shortcuts and About FontCraft.
   - **Shift-style studio tools (Build 11):** from Shift
     (github.com/shift-editor/shift; release notes 0.1.1 and 0.2.0; no code
     copied). **Snap to metrics and points** (`js/snap.js`,
     `FontCraftSnap`): a point dragged with Select, or placed with Pen or
     Curve, snaps within 6 screen pixels (`SNAP_PX`, `snapPoint`) to the
     ascender, cap height, x-height, baseline and descender lines and lines
     up with the x or y of other on-curve points; a metric line wins a tie
     with a point. Dashed accent guides name the line or value while it
     snaps (`x 300`, `x-height 500`); a point resting exactly on a metric
     line gets a soft halo (`metricAt`); the first point of each outline has
     a small dot. Alt turns snapping off for a drag; Ctrl or Cmd suspends it
     for the move. **Handle block** (`#handle-block`): pick an off-curve
     control point and set its exact Angle (°) and Length (units) around its
     on-curve anchor with Apply or Enter (`Curve.handleOf`,
     `Curve.moveHandle`; one undo step; whole units; a length of 0 or a point
     past ±16384 units is refused). **Outlines block** (`#outline-list`): one
     row per outline with its point count, its direction (Clockwise /
     Counter-clockwise / Line, `Clean.directionOf`) and a **Reverse** button
     (`reverseContour`). **Copy / Paste outline** (Edit menu): `copyOutline`
     keeps the glyph's outlines in `state.clipboard` for the session;
     `pasteOutline` replaces the picked glyph's outlines and keeps its
     advance width; Paste stays disabled until a copy. **Languages dialog**
     (`#langs-dialog`; ribbon **Languages…** and View › Languages…):
     `js/langs.js` (`FontCraftLangs`: `LANGUAGES` 22 entries, `language`,
     `chars`, `coverage`) lists 22 languages with the characters they need
     (A–Z, a–z plus each language's extra letters; Russian, Ukrainian and
     Greek alphabets); each row shows have / total and a bar; the picked
     language shows filled chips (in this font or its imported source) and
     dashed chips (missing), and **Generate** adds the missing characters as
     empty glyphs with `Model.addGlyph` (one undo step; stops at
     `LIMITS.glyphs` 1024). **Appearance** (`#theme-dialog`; View ›
     Appearance…): System, Light, Dark, Solarized Light, Dracula, Nord,
     Gruvbox and One Dark; `setTheme` sets `data-theme` on `<html>`, saves
     the id in `fontcraft.theme.v1`, and the canvas follows the stylesheet
     colours (`theme()`); System follows `prefers-color-scheme` and updates
     when it changes. Not from Shift: components, variable fonts and axes,
     pages and proof text, kerning in proof text, Hyperglot data (22
     built-in languages instead), SVG paste, bend curves, moving segments,
     the recent-font launcher, and its desktop-only features.
   - **Font manager studio tools (Build 12):** from ZFontManager
     (github.com/TheHolyOneZ/ZFontManager; no code copied). **Command
     palette** (`js/palette.js`, `FontCraftPalette`; `#palette-dialog`,
     `Ctrl+K` / `Cmd+K`, top bar **Commands** or View › Command palette…):
     entries from `MENUS` plus `Theme: <name>` for each theme; ranked
     case-insensitive search where every word must match; disabled commands
     (the menu `need` rules) are dimmed and skipped; ↑/↓, Enter, Esc and
     click. **Specimen sheet** (`js/specimen.js`, `FontCraftSpecimen`;
     `#specimen-dialog`, File › Export specimen…): `sheet()` lays out a
     1200 px column (title, meta, credit, alphabet, sample at 14–100 px,
     footer) as rows and rules; `drawSpecimen` draws it on `#spec-canvas` in
     a `FontFace` from `projectFace('FontCraftSpecimen')` (TTF from the
     project, released on close); **Save PNG** uses `canvas.toBlob` and
     `downloadBlob`. **Character map** (`#charmap-dialog`, View › Character
     map…): `charmapList()` = `fontCodepoints()` without controls, 240 cells
     at a time, size 16–96 px, `projectFace('FontCraftCharMap')`, click →
     `copyText`. **Appearance extras** (`js/style.js`, `FontCraftStyle`):
     six accent presets, a colour picker and **Theme default**; interface
     font Default / Serif / Monospace; `applyAppearance` sets or removes the
     inline `--accent`, `--accent-ink`, `--accent-soft` and `--font-ui` on
     `<html>` from `applyTheme`; `fontcraft.appearance.v1`. Not from
     ZFontManager: OS font activation, watched folders, the online Google
     Fonts / Nerd Fonts browser, variable axes, OpenType feature switches,
     tags, collections, favourites, notes, multi-font compare, interface
     languages, sounds, motion and scale settings, trash and backup.
   - **Font manager utility tools (Build 13):** from Font Manager
     (github.com/FontManager/font-manager; no code copied). **Categories**
     (`js/classify.js`, `FontCraftClassify`; `#categories-block` in the
     inspector): Weight and Slant from the style name (`weightOf`,
     `slantOf`), Width and Spacing from the outlined characters
     (`advanceStats`, `widthOf`, `spacingOf`), with `#cat-note`.
     **Font properties** (`#properties-dialog`, View › Font properties…,
     `properties`): `propRows` and `openProperties` fill three tables —
     this project, the categories and the source font (none, not connected
     or the imported font metadata). **Character map language filter**
     (`#cm-lang`): `charmap.lang`, the 22 `Langs.LANGUAGES`; the grid
     shows `Langs.chars(lang)`, the count text says how many the font has
     and misses, and Show more starts again at 240 cells. Not from Font
     Manager: OS font installation, activation and removal, watched
     folders, the Google Fonts catalog, font directories, substitutions,
     desktop settings, collections, sounds, and its preview and compare
     windows.
   - **Typestash library tools (Build 14):** from Typestash
     (github.com/jatinkrmalik/typestash, MIT; no code copied). **Preview
     presets** (`js/scripts.js`, `FontCraftScripts`; `#pv-presets` in
     `#preview-dialog`): `PRESETS` (Pangram, Alphabet, Numbers, Punctuation)
     and `SCRIPTS` (12 writing systems) fill the sample field
     (`applyPresetText`); `#pv-preset-note` shows `Scripts.textStats` of the
     font for a matching text (`Scripts.match`), and a typed sample hides
     it. **Scripts** (`#lang-scripts`, `renderScripts`): `Scripts.list` rows
     with count, bar and Complete / Partial / None. **Glyph details**
     (`#cm-info`, `charmapInfoText`): the clicked character cell is picked
     (`charmap.picked`, `sel`, `aria-pressed`) and its details are shown;
     a language filter keeps a listed pick and clears a hidden one. Not
     from Typestash: the server and library index, drag-and-drop fonts,
     uploads, favourites, collections and notes, categories, variable axes,
     OpenType feature switches, pairings, an eight-font compare, downloads,
     duplicates and issues, its themes, the welcome tour and settings page.
   - **Font set tools (Build 15):** from FontWizard
     (github.com/karnyadavdev/FontWizard, MIT; no code copied). **Backups**
     (`js/backup.js`, `FontCraftBackup`; File › `Backups…`,
     `#backups-dialog`): `#backup-now` keeps a copy of the project text in
     `fontcraft.backups.v1` (at most 3, newest first — `add` drops the
     oldest); rows (`.bk-row`) show `Backup.label(entry)` and `backupWhen`
     plus glyph, character and JSON size; Restore (`restoreBackup`) parses
     the text and replaces `state.font` inside `mutate` (one undo step,
     `Ctrl+Z` brings the current project back) and reconnects the source
     font from IndexedDB (`restoreSource(true)`) when the link changed;
     Delete removes one entry. **Preflight checks** (`js/preflight.js`,
     `FontCraftPreflight`; `renderPreflight` in `openProperties`): six rows
     — Names, Designer and licence, Outlines, Kerning, Source font, Project
     size — with states ok / note / warn (`✓` / `·` / `!`) and a summary
     line; nothing blocks a save. **Copy characters from the source**
     (`js/sourcecopy.js`, `FontCraftSourceCopy`; `#copy-source-btn` in the
     Source font block, shown only when a source font is connected and
     linked; `#sourcecopy-dialog`): `SourceCopy.plan` and `describe` preview
     the copy — all characters or the Latin range U+0020–U+2E7F, with
     **Replace characters that are already in this project**; the free
     slots are `Model.LIMITS.glyphs` (1024) minus the project glyphs and
     Replace adds back the characters already in the project; Copy makes
     each planned character a project glyph (advance and contours from the
     source) in one `mutate` step. Not from FontWizard: changes to the
     system fonts of Windows (registry, WinSxS, admin rights, restart), the
     style-slot weight cards, the Local Fonts folder, the Fetch Fonts cloud
     catalog and identity transplant.
   - **Font Manager metadata, licence and character map search tools (Build
     16):** from Font Manager (github.com/FontManager/font-manager, GPL-3.0;
     no code copied). **Licence type** (`js/fontinfo.js`, `FontCraftFontInfo`):
     `licenceType(licence, copyright, url)` matches the words of 13 licences
     in `LICENCES` order (first match wins; `UNKNOWN` = `Unknown License`
     with the URL found in the text) and `embedding(fsType)` / `familyKind`
     (panose) name the OS/2 facts; `openProperties` adds the **Licence type**
     row to the Project table and to the Source font table. **Extra source
     font facts** (`js/sfnt.js`): `SfntFont` gains `copyright`, `description`,
     `vendor`, `vendorUrl`, `designerUrl`, `licenceUrl` (name IDs 0, 10, 8,
     11, 12, 14), `fsType` (OS/2 offset 8), `panose` (10 bytes at offset 32)
     and `vendorId` (offset 58); the Source font table shows Designer URL,
     Vendor, Licence type, Licence URL, Copyright and Description when
     present, and Embedding and `Family kind (PANOSE …)` always when the
     table has them. **Character map search** (`js/cmfind.js`,
     `FontCraftCharmapFind`): `#cm-search` in `.cm-controls` (label `Find`);
     `parse` reads decimal (`#65`, `&#65`), hex (`U+0041`, `0x41`, `&#x41`,
     three to six bare hex digits), one character, else a glyph-name
     substring; `renderCharmap` filters the language pool with
     `CharmapFind.filter` (pool = `Langs.chars(lang)` or all characters;
     `charmap.found` is the grid list, the pool count keeps `#cm-count`),
     writes `#cm-status` from `CharmapFind.status` (or the default hint / the
     language filter line), Enter copies and picks the first match
     (`charmapPick`), and `openCharmap` / the language change keep `query`
     in `charmap.query`. Not from Font Manager: installing or activating
     fonts, watched folders, the Google Fonts catalog, collections,
     substitutions, desktop settings, its orthography data files and the
     Unicode name table.
   - **The whole Unicode range and Image to font (Build 24):** `js/unicode.js`
     (`FontCraftUnicode`) holds `isCode`, `label`, `rangeLabel`, `next`,
     `printable`, `single`, `count`, `parse` and `BLOCKS` (19 blocks).
     `Model.glyphName` gives `uniXXXX` in the BMP and `uXXXXX` above it
     (`u1F600`); `Model.LIMITS.glyphs` is 4,096 and `Model.isCodepoint` is
     exported. In `js/app.js` the Add characters dialog (`#chars-dialog`:
     `openChars`, `renderCharsBlocks`, `updateCharsPreview`,
     `addCharacters`; `chars` state; `+ Character` and Edit › `Add
     characters…`) parses the input with `Unicode.parse`, shows what is new,
     what is already in the font and the free slots, adds the new glyphs in
     one `mutate` step (at most 4,096) and picks the first. `js/imgfont.js`
     (`FontCraftImgFont`) holds `isImage`, `stemOf`, `cpFromName`, `plan`,
     `summary`, `writable` and `sheet`. File › `Image to font…`
     (`#imgfont-dialog`: `openImgFont`, `setImgFontFiles`, `setImgFontSheet`,
     `renderImgFontSheet`, `updateImgFontPlan`, `convertImages`,
     `tracePixels`, `pictureCanvas`; `imgfont` state) plans each picture
     (`ImgFont.plan` with `glyphExists`, `glyphHasOutline`, Replace and the
     free slots), traces each writable picture with `Trace.trace` and the
     Image Trace placement (`placementFor`) using the Picture panel settings
     or one of `Trace.PRESETS`, crops sheet cells from a 2048 px working
     copy, and writes every glyph in one `mutate` step. `pictureCanvas(file,
     max)` is shared with Import picture. The TTF writer needed no change:
     it already writes a format 12 `cmap` when a code point is above U+FFFF
     (`buildCmap`); UFO writes `<unicode hex="1F600"/>` and
     `glyphs/u1F600.glif` through `Model.glyphName`.
     Build 25 puts Image to font on the ribbon (`#imgfont-btn`, Characters
     group, next to Import picture…) and on the start screen (`#start-imgfont`),
     adds a hint in the Picture and Image Trace panel, and opens the same
     dialog from all three; File › Image to font… stays.
     Build 26 (UI details): `.glyph-group h3` loses `text-transform: uppercase`
     so the lowercase group reads `a–z`; `loadBuild` writes ` · Build <build>`
     into `#build-rev` (same number as `#status-build`); the `.pill` element
     reads `Works offline` in muted panel colors with a line border.
   - **Direct editing, grid, hi-res canvas and built-in fonts (Build 23):**
     `Curve.anchorOf(nodes)` gives the anchor of a shape (bounding-box
     centre) and `Curve.movePoint(nodes, index, x, y)` moves a point the way
     a designer expects (on-curve between two handles: the handles follow;
     off-curve whose anchor is smooth: the opposite handle turns with its
     length kept; corners alone). In `js/app.js` the Select tool picks a
     point (`hitNode`) or a shape (`hitShape`: anchor within `SHAPE_HIT_PX`
     11 px, then `hitContour`), draws the picked shape (accent wash, dashed
     outline, anchor diamonds for every shape in Select), a `gesture.kind =
     'shape'` with `move: true` drags every point of the shape by the
     rounded delta clamped to the model limits (one undo step, flash `Moved
     shape ...`), `state.selectedShape` drives the `.outline-row.picked` row
     and `.outline-pick` buttons, Esc clears the pick, and the Curve tool's
     Enter closes the shape. `View.gridStep(upm)` sets the grid step and the
     major line (4 steps); `state.showGrid` (saved as `grid`) draws the grid
     before the metric lines (minor from 9 px a cell, major from 6 px);
     View › Grid reference (`G`, `check` tick) toggles it. `crisp(v)` snaps
     1 px lines to whole device pixels for the `devicePixelRatio` (up to 3×)
     backing store; a `matchMedia('(resolution: …dppx)')` watcher and a
     `ResizeObserver` on `#frame` redraw. Built-in default fonts:
     `FontCraftBuiltin` (`js/builtin.js`, data in `js/builtin/hack-*.js`,
     base64 TrueType loaded with a script tag on demand) backs File ›
     Default fonts… (`#defaults-dialog`: `renderDefaults`, Load →
     `importFontBytes`, Reference → `setReference`, Try → `openQuickLook`
     with `builtin:<id>`), the reference ghost drawn in front of the glyph
     (`ref.sfnt`, scaled by units per em, label `Reference: Hack Regular`),
     and the built-in QuickLook lanes (`fontLanes(true)`, `laneBytes` kind
     `builtin`, `QuickLook.KINDS.builtin`).
   - **UFO packages (Build 22):** from FontForge
     (github.com/fontforge/fontforge, GPL-3.0; the feature list is read,
     the format from the UFO 3 specification; no code copied). Ribbon `UFO`
     (`#export-ufo-btn`), File › `Export UFO (.zip)` and the palette call
     `exportUFO`: `ufoFontForExport()` gives the project font, or for a
     source-backed project the project glyphs plus every source glyph the
     project has no glyph for (by code point, at most `UFO_MAX_SOURCE`
     4096); `UFO.toFiles(..., { folder: fileNameFor(font, '.ufo') })` and
     `UFO.zipOf(...)` (stored zip) are saved as `fileNameFor(font,
     '.ufo.zip')`; the zip is read back through `Zip.readZip`,
     `UFO.parsePlist` and `UFO.parseGlif` (every plist and `.glif` parses;
     the file count and the glyph count match; the model's 1,024-glyph
     limit does not cut the check) and the flash says `Read-back check:
     pass`. When a source-backed project has no
     source bytes in this browser, the package holds only the project
     glyphs and the flash says `only the project glyphs are in the
     package: the source font is not in this browser (Import font… with
     the same file to add the other glyphs)`.
     `openAnyFile` sees a zip signature (`PK`) and calls `Zip.readZip`; a
     zip without `metainfo.plist` (`UFO.looksLikeUFO`) flashes `that zip
     file is not a UFO package`. `UFO.fromFiles` makes the font
     (`createFont`/`cleanFont`: names by `glyphName(cp)` from the first
     Unicode value, advance, contours, kerning by glyph name) and the
     project is replaced like Open and saved at once. `js/zip.js` gained
     `readZip` (central directory, stored and deflate entries, CRC check)
     and `inflateRaw` (RFC 1951, after puff.c). Not from FontForge in Build
     22: UFO layers, components on import, hinting, scripting, SFD, SVG,
     BDF, CFF and Multiple Master export.
   - **yunatype QuickLook (Build 21):** from yunatype
     (github.com/yunatype/yunatype, closed source; README and i18n texts
     read, no code copied). View › `QuickLook…` (`#quicklook-dialog`)
     uses `js/quicklook.js` (`FontCraftQuickLook`). `ql` state: `lanes` (the
     same `fontLanes` as Compare, Pair and App font, now with `family` and
     `style`), `cur`, `text` (null at start → Preview text or the
     default sample), `size`, `faces` (lane id → `{ key, face, family,
     cps, metrics, upm }`), `counter`, `token`. `openQuickLook` cleans the
     sample, fills `#ql-sample`, `#ql-size` and the presets
     (`fillQuickLookPresets`), opens the dialog and focuses `#ql-big`.
     `renderQuickLook` loads one `FontFace` (`FontCraftLook<N>`) per visited
     lane on first use through `laneBytes` (which now also returns `upm`),
     keeps it in the cache while the dialog is open and shows
     `QuickLook could not show …` on an error; `renderQuickLookList`
     builds `#ql-list` (`.ql-row`: short name, kind), `renderQuickLookWeights`
     builds `#ql-weights` (`.ql-w` per lane of the same family, or a note
     for one weight). The large preview `#ql-big`, the character grid
     `#ql-chars` (`.ql-char` with a `U+` title), `#ql-chars-note`, the detail
     rows `#ql-details` (`dt`/`dd`) and `#ql-status` follow. Keys in the
     dialog: ↑↓ `QuickLook.step`, ←→ `QuickLook.stepWeight` (not
     while typing in the sample field). Close and Escape delete the faces.
     Not from yunatype: system font activation, folders on disk, the Inbox,
     drag and drop onto design apps, Google Fonts, automatic updates and the
     desktop app.
   - **mtpFontManager app font, weights and text styles (Build 20):** from
     mtpFontManager (github.com/MostafaTaghipour/mtpFontManager, MIT; no code
     copied). View › `App font…` (`#appfont-dialog`) uses
     `js/appfont.js` (`FontCraftAppFont`). `appFont` state holds `data`
     (`AppFont.clean(localStorage.getItem(AppFont.KEY))`, read at start by
     `loadAppFont`), `lanes` (the same `fontLanes` as Pair), `faces`,
     `families`, `key`, `counter`, `token`. `openAppFont` fits the saved
     mapping to the lanes (`fitAppFont`: an app font or weight font that is
     not a lane falls back), `fillAppFontSelects` fills `#af-app` and
     `#af-category`. `renderAppFont` loads one `FontFace` (`FontCraftApp<N>`)
     per lane in `AppFont.used(data)` through `laneBytes`, reuses the faces
     of lanes still in use, releases the others and shows `The app font could
     not be made: …` on an error; `renderAppFontRows` builds `#af-weights`
     (`.af-wrow`: `.af-wname`, `.af-wsel` with `App font` and the lanes) and
     `#af-styles` (`.af-srow`: `.af-sname`, `.af-smeta` size and weight,
     `.af-sweight` with the nine weights, `.af-sample` at
     `AppFont.scaledSize` in the face of `AppFont.resolve`). `#af-status`
     shows the app font and the content size. Every change saves the mapping
     in `fontcraft.appfont.v1` (`saveAppFont`); `#af-reset` returns the
     defaults; the dialog close handler deletes the faces. The style rows
     take a weight from `AppFont.roleOf`; a weight with no font falls back
     to the app font, as `AppFont` does in mtpFontManager. Not from
     mtpFontManager: system font swizzling, a navigation bar and bar button
     fonts, UIKit views, custom text styles (`DynamicFontRegistry`), plist
     files and the iOS package.
   - **Typestash pairing, compare views and four more themes (Build 19):**
     from Typestash (github.com/jatinkrmalik/typestash, MIT; no code copied).
     **Pair fonts** (`js/pairing.js`, `FontCraftPairing`; View › `Pair
     fonts…`, `#pair-dialog`): `openPair` builds `pairLanes` — this project,
     the source font (category through `Category.classify`) and up to three
     backups, with a `short` name for each lane — `Pairing.ensure` picks the
     heading and body, `renderPairChoices` fills `#pair-role` and `#pair-with`
     with `Pairing.others`, `#pair-suggest` calls `Pairing.suggest(lanes,
     heading, Math.random)`, `#pair-swap` calls `Pairing.swap`,
     `#pair-heading-text` and `#pair-body-text` feed the samples, and
     `#pair-title-size` / `#pair-body-size` call `applyPairSizes`. `renderPair`
     loads two `FontFace`s (`FontCraftPair<N>`) from the shared `laneBytes`
     (the bytes, codepoints and metrics of one lane, now also used by Compare)
     and deletes them on close or when the lanes change. **Compare views and
     metric bars** (`js/compare.js`; `#compare-dialog`): `compare.view` (`cols`,
     `rows`, `overlay`) with the view buttons `#cmp-view .cmp-view-btn` and
     `renderCompareViews`; `renderCompare` adds `metricsBlock` per lane in
     `cols` (values from `modelMetrics` / `sourceMetrics`, bars from
     `Compare.metricMax`, `metricPct`, `metricText`) and calls
     `renderCompareOverlay` in `overlay` (legend `.cmp-chip` with
     `aria-pressed`, hidden layers in `compare.hidden`, `.cmp-layer` spans at
     `Compare.word(text)` on one baseline `.cmp-baseline`). **Themes**: `THEMES`
     gains GitHub Light, Tokyo Night, Catppuccin Mocha and Rosé Pine Dawn; the
     CSS adds their tokens and swatches; `DARK_THEMES` decides the soft accent
     of the appearance editor. Not from Typestash: `.zip` archive drops,
     housekeeping, saved pairings, type tester leading, tracking, colour
     swatches and OpenType feature switches, more than four overlay lanes, a
     multi-family library, the server, search and accounts.
   - **tuna-fonts collection, category and feature tools (Build 18):** from
     tuna-fonts (github.com/atunfrito/tuna-fonts, MIT; no code copied).
     **Collections** (`js/collection.js`, `FontCraftCollection`;
     `#ttc-dialog`): `openCollection` reads the faces, picks the first
     readable one and fills `#ttc-list` with `.ttc-row` buttons (`.ttc-row-name`,
     `.ttc-row-meta`, `aria-pressed`, disabled with the error when the face
     cannot be read); `importCollectionFace` cuts the face out
     (`FontCraftCollection.extract`) and calls `importFontBytes` with the
     name `<file> · face N`; `closeCollection` resets the state. The `ttcf`
     branch in `importFontBytes` sends a collection to `openCollection`, so
     Import font…, Open… and drops all use it. **Category and OpenType
     features** (`js/category.js`, `FontCraftCategory`; `js/fontinfo.js`,
     `FontCraftFontInfo`; `js/sfnt.js`): `Sfnt.parse` adds `familyClass`,
     `unicode`, `codepages` (OS/2) and `opentypeFeatures` (GSUB FeatureList
     tags); Font properties puts `Category.classify(...)` and
     `FontInfo.featureSummary(src.opentypeFeatures)` in the Source font
     table. **Drop to open**: window `dragenter` / `dragover` / `dragleave`
     / `drop` listeners show `#drop-overlay` while files are over the window
     and pass the first dropped file to `openAnyFile`. Not from tuna-fonts:
     installing, activating or removing fonts, the registry and recycle bin,
     watched folders, the tray, the Google Fonts catalog, archive drops
     (`.zip`, `.7z`, `.rar`), OpenType feature switches and examples, a
     manual category, the sidebar categories, multi-select, `.ttc` writing,
     interface languages, sounds, motion and scale settings, the tour,
     auto-update and the support notice.
   - **ZFontManager organize and compare tools (Build 17):** from
     ZFontManager (github.com/TheHolyOneZ/ZFontManager, GPL-3.0; no code
     copied). **Organize** (`js/organize.js`, `FontCraftOrganize`;
     View › `Organize…`, `#organize-dialog`): `loadOrganize` reads
     `fontcraft.organize.v1` at start (map of family → `{ favorite, tags,
     note, at }`); `renderOrganizeEditor` fills the editor of this project's
     family (`#org-family`, `#org-fav`, `#org-tags` with `.org-tag-x`,
     `#org-note`, status `#org-status`); `renderOrganizeList` fills
     `#org-tag-filter` and `#org-list` from `Organize.filter` (`#org-search`,
     `#org-tag-filter`, `#org-fav-only`); `toggleOrgFavorite`, `addOrgTag`,
     `onOrgNote` change the map through `Organize.favorite` / `addTag` /
     `removeTag` / `setNote` and save; `exportOrganize` saves
     `fontcraft-organize.json` (`Organize.toJSON`); `importOrganize` merges
     a file with `Organize.merge` (`Organize.fromJSON`). **Compare fonts**
     (`js/compare.js`, `FontCraftCompare`; View › `Compare fonts…`,
     `#compare-dialog`): `compareLanes` lists this project, the source font
     (when connected) and the backups; `openCompare` picks the first two
     (`Compare.defaultPick`); `renderComparePicks` draws the checkboxes
     (at most `Compare.MAX`); `renderCompare` builds a `FontFace` per lane
     (`FontCraftCompare<N>`; project with `TTF.buildTTF`, source bytes from
     IndexedDB, backups with `Model.parseFont` + `TTF.buildTTF`), draws the
     lanes in `#cmp-grid` with `Compare.coverageNote(Scripts.textStats(...))`
     and deletes the faces on close or on a new pick. **Copy names**:
     `addNameCopy` adds a Copy button to the Family and PostScript name rows
     of `#prop-project` and `#prop-source`; `copyPropName` copies the value
     and writes `#prop-copy-note`. Not from ZFontManager: installing or
     activating fonts, watched folders, the online Google Fonts / Nerd Fonts
     browser, variable axes, OpenType feature switches, collections,
     interface languages, sounds, motion and scale settings, the tour, the
     trash, bulk actions and the tray.
   - **Zoom and pan (Build 4):** `js/view.js` (`FontCraftView`) lays the glyph
     box on the canvas: zoom 1 = fit, 25%–800% in 25% steps, pan in font
     units. Zoom buttons, View menu, `Ctrl+=` / `Ctrl+−`; Fit = `F`, `Ctrl+0`,
     percent readout or Fit button; `Ctrl+wheel` zooms at the pointer; wheel
     and `Shift+wheel` pan; `Space`+drag or middle drag pan. Zoom is saved in
     `fontcraft.ui.v1`; pan resets on a new character.
   - **Curve and path tools (Build 5):** `js/curve.js` (`FontCraftCurve`).
     Curve tool (`C`): smooth points through clicks, closed like the Pen.
     Add point (`+`): split a line or quadratic by de Casteljau without a
     shape change. Delete point (`−`): an on-curve point takes its handles
     with it. Convert (`Shift+C`): corner ⇄ smooth with mirrored handles.
     Handle lines are drawn on the canvas for every control point. Simplify
     (closed RDP + fit, tolerance `upm / 500`; never adds nodes), Flip H in
     the advance width, Flip V, Rotate 90° clockwise around the outline
     centre (`flipX` / `flipY` reverse contours so outer stays clockwise).
     Inspector and Edit menu: Subtract / Intersect / Exclude (via
     `js/vector.js` + the plugin clipper), Simplify, Flip H, Flip V, Rotate.
     Subtract uses the picked contour, or the last one.
   - **Picture guide and Image Trace (Build 5):** `js/trace.js`
     (`FontCraftTrace`). **Import picture…** (`#picture-file`) reads the image
     into an offscreen canvas (max side 512 px) kept in `state.guides` by
     codepoint (session only). The canvas draws it dimmed (alpha 0.32) behind
     the picked glyph, fitted from the baseline to the cap height across the
     advance width, centred, aspect kept. The inspector block shows the six
     VectorCraft Black and White presets, Threshold / Paths / Corners / Noise
     sliders, Snap curves to lines, live dashed preview (`state.tracePreview`),
     counts (`#trace-counts`) and **Trace** (`#trace-btn`: replaces the
     glyph's contours, one undo step). Threshold uses luminance
     `0.299 R + 0.587 G + 0.114 B` with alpha > 127. RDP tolerance is wider
     than VectorCraft's (0.75 / 1.10 / 1.75 px at Paths 100 / 50 / 0) because
     FontCraft fits the bare pixel staircase; corner angle = `90 − 0.55 ×
     Corners` degrees. Trace settings are saved in `fontcraft.ui.v1`.
   - **Glyph tools (Build 5):** Characters grid `--cell-cols` from the
     `#cell-size` slider (4–10, saved as `gridCols`); cell context menu
     (`#cell-menu`: Character, Code Point, HTML Entity from `NAMED_ENTITIES`
     else `&#x…;`, Glyph Name) and double-click / Enter to copy; copy uses
     `navigator.clipboard.writeText` with an `execCommand('copy')` fallback
     and flashes `Copied <what>: <text>`.
   - **Spacing and kerning (Build 6):** `js/spacing.js` (`FontCraftSpacing`:
     `kernFor`, `setKern`, `layout`, `textCps`, `MAX_VALUE` 2000,
     `MAX_PAIRS` 2048). Dialog `#spacing-dialog` opened by **Spacing…**
     (`#spacing-btn`) or Edit › Spacing and kerning…: Sample field
     (`#sp-sample`, start `Hamburgefonstiv`), mode radios Spacing / Kerning,
     `#sp-status`, the strip (`#sp-strip-wrap` → `#sp-strip`, 180 px per em,
     `SP_SIZE`; spans in `FontFace` `FontCraftSpacingN`, re-made after every
     change), pink gap handles (`.sp-gap`), `#sp-readout`, the pair list
     (`#sp-pairs`: value field + ×) and Left / Right / Value / Add pair
     (`#sp-pair-left`, `#sp-pair-right`, `#sp-pair-value`, `#sp-pair-add`).
     In Spacing mode a handle sits at the advance of a glyph (drag →
     `Model.setAdvance`); in Kerning mode between two glyphs (drag →
     `Spacing.setKern`, 0 removes the pair). ArrowLeft / ArrowRight on a
     focused handle move 10 units (Shift: 1). One drag = one undo step; the
     dialog has its own `Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+Y` handler so undo
     works while a field has focus; the readout follows undo and redo.
   - **Auto-spacing help (Build 8):** `js/spacing.js` adds `sideBearings`,
     `bearingPresets` (3%, 6%, 10% of the em: 30 / 60 / 100), `applyBearings`,
     `equalSpacing`, `copySourceAdvances`. In `#spacing-dialog`, section
     `#sp-pane-auto`: `#sp-bear-tight`, `#sp-bear-normal`, `#sp-bear-loose`
     (labels show the value for this font), `#sp-equal` (`Equal sides`),
     `#sp-source-advance` (hidden unless `state.source` is set) and the hint
     `#sp-auto-hint`. `syncSpacingAuto()` runs on `openSpacing()`;
     `autoSpace(kind)` wraps each press in one undo step (`remember` +
     `afterChange`), writes the result to `#sp-readout` and flashes it.
     `applyBearings` / `equalSpacing` move the outlines and set the advance
     to left + width + right for every glyph with contours; plain glyphs
     (space, `.notdef`) stay. `copySourceAdvances` sets the advance of each
     project glyph to `source.advance(gid)` for the same codepoint.
   - **Import `.woff` / `.woff2` (Build 8):** `importFontBytes` checks the
     first 4 bytes: `wOFF` or `wOF2` → `WOFF.toSfnt(bytes)` → sfnt bytes →
     `Sfnt.parse`; IndexedDB stores the unpacked sfnt bytes, so the key and
     restore work as for `.ttf`. `openAnyFile` also sniffs `wOF2`. The flash
     adds `Unpacked from WOFF.` or `Unpacked from WOFF2.`. `#font-file` and
     `#open-file` accept `.woff` and `.woff2`; menu hints and titles name
     them. A transformed WOFF2 (glyf, loca, hmtx or other) shows the
     `WOFF.toSfnt` error in the flash.
   - **Start screen and starter sets (Build 7):** `js/starter.js`
     (`FontCraftStarter`: `SETS`, `find`, `glyphCount`, `fontFor`). Dialog
     `#start-dialog` opens on the first visit (when `loadSaved()` found no
     saved project) and from File › Start screen… (`cmd 'start'`): cards
     `#start-cards` (`.start-card[data-start]`: `blank`, `caps`, `lowercase`,
     `numbers`), buttons `#start-open`, `#start-craft`, `#start-close`, and
     the first-steps list. `startFrom(kind)` asks with `confirm` when
     `projectPristine()` is false, then `resetProject(font)` replaces the
     project (same reset as New font; source fonts in IndexedDB stay).
     **New font** now calls `resetProject` too.
   - **Send to Craft Fonts (Build 7):** `js/send.js` (`FontCraftSend`:
     `platformFrom`, `storePath`, `storeNote`, `packageBase`, `cssFor`,
     `readmeFor`, `filesFor`) and `js/zip.js` (`FontCraftZip`: `crc32`,
     `buildZip`). Dialog `#send-dialog` (ribbon `#send-btn`, File menu `cmd
     'send'`): `#send-store-path` (store folder for `platformName()`),
     `#send-store-note`, `#send-status`, buttons `#send-copy-path` (`copyText`),
     `#send-ttf`, `#send-woff2`, `#send-zip`, `#send-close`. `openSend()`
     builds TTF + WOFF2 (Brotli via `FontCraftBrotli`; if that fails the
     package still gets TTF, fonts.css and README and the WOFF2 button stays
     off), checks the TTF with `FontFace`, builds the ZIP in memory
     (`sendBuild`) and enables the buttons. `sendFile(kind)` downloads
     `<base>.ttf`, `<base>.woff2` or `<base>.zip` (the ZIP holds a folder
     `<base>/` with both fonts, `fonts.css` and `README.txt`). The page cannot
     write to the store folder or push to GitHub; the dialog says so.
   - **Font and emoji library (Build 9, from RipperHybrid FontCraft):**
     `js/fontlib.js` (`FontCraftLibrary`: `DEFAULT_URL`, `MIRRORS_URL`,
     `parse`, `mirrorList`, `prefsFrom`, `prefsTo`, `customUrl`, `hostOf`,
     `sizeText`, `sha256Hex`, `fetchJson`, `loadLibrary`, `download`,
     `errorText`). Dialog `#library-dialog` (ribbon `#library-btn`, File menu
     `cmd 'library'`, start screen `#start-library`): tabs `#lib-tab-fonts` /
     `#lib-tab-emoji`, `#lib-source-note`, `#lib-reload`, `#lib-source`
     (`auto` / `custom`), `#lib-source-url`, `#lib-apply`, `#lib-status`,
     `#lib-grid`, `#lib-pick-local`, `#lib-close`. In `js/app.js`: `library`
     state (prefs, data, repo, category, loading, token, error, status,
     active), `loadLibraryPrefs` / `saveLibraryPrefs` (localStorage
     `fontcraft.library.v1`), `loadLibraryData`, `applyLibrarySource`,
     `libraryStart`, `libraryCard`, `renderLibrary`, `libraryPaintProgress`.
     One download at a time (AbortController); the dialog's `close` event
     aborts it. Font cards: **Import** → download → close → `importFontBytes`
     (same path as a local file, source stays in IndexedDB). Emoji cards:
     **Download** → `downloadBlob` of the `.ttf`; the dialog explains that an
     emoji pack is a colour font and cannot be edited. Cards: preview image
     (16:9, lazy), name, file name and size, progress bar, percent, Cancel.
     `.lib-dialog[open]` is a flex column: `#lib-grid` scrolls
     (`grid-auto-rows: max-content` keeps the rows at full height) and the
     footer stays in view.
   - **Element tools (Build 10, from FontForge):** `js/clean.js`
     (`FontCraftClean`: `COORD_LIMIT`, `PROBLEM_ORDER`, `PROBLEM_LABEL`,
     `FIXABLE`, `signedArea`, `directionOf`, `correctDirection`,
     `addExtrema`, `addExtremaTo`, `cleanup`, `matrix`, `applyMatrix`,
     `validateGlyph`, `validateFont`, `fixGlyph`). New menu **Element** (in
     `MENUS`, between Edit and View): `transform`, `add-extrema`,
     `cleanup-glyph`, `correct-direction`, `validate`. Ribbon group
     **Element**: `#transform-btn`, `#extrema-btn`, `#cleanup-btn`,
     `#direction-btn`, `#validate-btn`. In `js/app.js`: `addExtremaGlyph`,
     `cleanupGlyph`, `correctDirectionGlyph`, `openTransform`,
     `applyTransform`, `openValidate`, `renderValidate`, `fixValidateGlyph`,
     `fixValidateAll`, `glyphLabel`, `validateFixNote`. Dialogs
     `#transform-dialog` (`#tf-scale-x`, `#tf-scale-y`, `#tf-rotate`,
     `#tf-skew`, `#tf-move-x`, `#tf-move-y`, `#tf-target`, `#tf-origin`,
     `#tf-advance`, `#tf-status`, `#tf-apply`, `#tf-close`; Enter in a field
     applies) and `#validate-dialog` (`#val-summary`, `#val-list` with
     `.val-row` / `.val-fix`, `#val-note`, `#val-fix-all`, `#val-close`).
     The model stores whole font units only (`cleanNode` rounds), so every
     command rounds; Validate covers the glyphs in `font.glyphs` (for an
     imported font: the glyphs the user opened or changed). Each command and
     each Fix is one `mutate` step; Fix all is one step for all glyphs.
   - **Preview dialog (Build 5):** `#preview-dialog` with tabs Tester /
     Waterfall / Compare. The preview font is built synchronously with
     `TTF.buildTTF(state.font, { source })` (30 ms timeout) and loaded as
     `FontFace` `FontCraftPreviewN`; the source font face is `FontCraftSourceN`
     from the IndexedDB bytes. Tester: sample text, size 8–120 pt, alignment,
     Guides (cap height, x-height, baseline; labels via CSS `::after`
     `data-label` so they stay out of the text). Waterfall: `LADDER` = 8, 9,
     10, 11, 12, 14, 16, 18, 21, 24, 28, 32, 36, 48, 60, 72, 96, 120 pt.
     Compare: this font vs source font side by side, with guides on the
     source column; without a source font it shows a note.
3. **Drawing tools (Build 2):** Select (`V`), Pen (`P`, drag pulls a curve
   handle, click the first point or Enter closes, Esc drops the shape), Shape
   (`U`, rectangle or ellipse), Erase (`E`). Undo/redo (120 steps, `Ctrl+Z` /
   `Ctrl+Shift+Z` / `Ctrl+Y`). One action = one step.
4. **Import (Build 3):** **Import font…** or **Open…** reads `.ttf` and `.otf`
   (magic sniffed). `js/sfnt.js` reads `glyf` (simple and composite) and CFF
   (CID-keyed Type 2 charstrings); CFF cubics become quadratic nodes within
   0.25 unit. Glyphs load on demand; only edited or added glyphs enter the
   project. The font bytes stay in IndexedDB (`fontcraft` → `sources`); the
   autosaved project is small.
5. **Craft Fonts tab (Build 3):** lists the 7 files of `xoxide101/craft-fonts`
   at the pinned commit (`js/craft-fonts.js`); **Import** downloads from the
   pinned raw URL; **Pick a font file…** opens a local file instead. The
   Characters tab has a search box (character, `U+3042`, glyph name) and
   **More in this font** with **Show more** (120 at a time).
6. **Vector tools (Build 3):** **Reverse outline** (picked contour, or the
   only one); **Remove overlap** via `js/vector.js` +
   `js/vendor/craft-polyclip.js` (0.15-unit flatten for the clip, result is
   vector nodes, outer clockwise, holes counter-clockwise).
7. **Export TTF, WOFF, WOFF2 (Build 3 / Build 6):** `js/ttf.js` writes the
   ten tables, checksums, `cmap` format 4 and/or 12, designer (ID 9) and
   licence (ID 13), plus a `kern` table (Build 6: version 0, one horizontal
   format 0 subtable, pairs sorted by glyph id, non-zero pairs only, none
   when the project has no pairs) and a `GPOS` table (Build 8: version 1.0,
   scripts `DFLT` and `latn`, feature `kern`, lookup type 2 PairPos with
   valueFormat1 0x0004 and valueFormat2 0, one subtable; class-based format
   2 when it is not larger than format 1 — header, value matrix, coverage,
   ClassDef format 2 — else format 1; 12 tables with kerning). Both tables
   come from one `kernPairs` list. `js/woff.js` (`FontCraftWOFF`) wraps the
   same TTF bytes: `buildWOFF` (WOFF 1.0: 44-byte header, 20-byte entries,
   zlib per table via `CompressionStream('deflate')`, stored raw when not
   smaller, blocks padded to 4) and `buildWOFF2` (WOFF2: 48-byte header,
   known tags, UIntBase128 lengths, null transforms — `glyf`/`loca` version
   3, others 0 — one Brotli stream via `window.FontCraftBrotli`, file padded
   to 4 bytes). The page downloads `<family>.ttf` / `.woff` / `.woff2` with
   `exportFont(kind)`, loads the bytes with `FontFace` and reports
   `Font check: pass` (or the failure), byte size, table count (12 with
   kerning), glyph count, kerning pair count and the short Craft Fonts store
   sentence (`For the Craft apps: the Craft Fonts store.`); the full store
   paths go in the title (tooltip) of `#status-left`. Export buttons `#export-ttf-btn`, `#export-woff-btn`,
   `#export-woff2-btn` (and File menu items) are disabled while an export
   runs. Source merge: unchanged glyphs copied raw, CFF glyphs converted,
   edited glyphs replaced, new glyphs appended.
   **Web font import (Build 8):** `js/woff.js` also reads: `toSfnt(bytes,
   { inflate?, brotliDecompress? })` → `{ sfnt, format: 'woff' | 'woff2' }`,
   with `unpackWOFF` (zlib inflate via `DecompressionStream('deflate')` in
   the page, `zlib.inflateSync` in Node; stored tables copied) and
   `unpackWOFF2` (directory read, UIntBase128 lengths, one Brotli stream
   decoded with `window.FontCraftBrotliDecode` from the vendor bundle; any
   transformed table is refused with a message that names it). Tables are
   put back in tag order with fresh checksums and `head.checkSumAdjustment`,
   so a FontCraft WOFF/WOFF2 unpacks to the same bytes as its TTF.
8. **Autosave and files:** localStorage `fontcraft.project.v1` (debounced
   250 ms, flushed on hide/unload) and `fontcraft.ui.v1`. **Save** writes
   `<family>.fontcraft.json`; **Open…** reads a project or a font; **New**
   starts a blank font; `Ctrl+S` saves. **+ Character** adds a character.

Not built yet: transformed-`glyf` WOFF2 (export and import), loading the
707 KB Brotli script only at the first WOFF2 use, CFF/`.otf` export (later).
Android-only features of RipperHybrid/FontCraft stay in that app and are not
in this page: system font flashing (Magisk, KernelSU, APatch), the Font +
Emoji flash queue, the GMS font cleaner, root manager settings, the terminal,
reboot and the update check. From FontForge, hinting, OpenType layout
tables (GSUB, small caps, superscripts), stroke/outline/inline/shadow
styles, merging or interpolating fonts, bitmap strikes and its Python
scripting are not in this page. Left out of Build 5 on purpose: VectorCraft's colour and grayscale
trace, gradients, strokes, live shapes, OpenType features and variable axes
(a font glyph here is a single-colour outline); the picture guide is not
saved in the project file.

## Files

    index.html              studio shell; holds the ?v= marks
    css/fontcraft.css       one stylesheet, PressCraft colour tokens, light + dark
    js/model.js             the font project document and shape helpers
    js/sfnt.js              reads .ttf/.otf fonts (glyf + CFF) into vector contours; errors name WOFF
    js/ttf.js               writes a .ttf: ten tables, checksums, source merge, kern + GPOS
    js/vector.js            curve flattening, Remove overlap, Subtract, Intersect, Exclude
    js/curve.js             curve and path math: Curve tool, Add/Convert/Delete point, Simplify, Flip, Rotate, shape anchors (anchorOf, movePoint)
    js/builtin.js           built-in default fonts catalogue and loader; data in js/builtin/hack-*.js (base64 TrueType, loaded on demand)
    js/unicode.js           Unicode code points, codes, ranges and the block list for Add characters (Build 24)
    js/imgfont.js           picture file names to characters, plans and sheet cells for Image to font (Build 24)
    js/trace.js             Image Trace: mask, denoise, edge loops, presets, trace
    js/woff.js              writes .woff (zlib per table) and .woff2 (Brotli) from the TTF; unpacks .woff/.woff2 to sfnt
    js/spacing.js           spacing and kerning math: pairs, sample layout, auto-spacing (bearings, equal sides, source advances)
    js/zip.js               small ZIP writer (stored) and reader (readZip: stored and deflate entries; inflateRaw: RFC 1951)
    js/starter.js           starter sets for the start screen
    js/send.js              Craft Fonts store paths, fonts.css and README.txt for the package
    js/fontlib.js           FontLib library (RipperHybrid/FontCraft): parse, mirrors, custom source, download with cancel and checks
    js/clean.js             Element tools (FontForge): direction, curve extremes, cleanup, transform matrix, validation and fixes
    js/snap.js              snap rules for point drags and Pen / Curve placement (Shift Snap to metrics and points)
    js/langs.js             language coverage: 22 languages, required characters, missing count (Shift Languages)
    js/palette.js           command palette rules (ZFontManager command palette): entries from the menus and themes, ranked filter, disabled skip
    js/specimen.js          specimen sheet layout (ZFontManager Export specimen): alphabet, sizes, sample text, rules
    js/style.js             appearance helpers: accent presets, interface fonts, contrast ink, soft accent, saved appearance clean-up
    js/classify.js           font categories (Font Manager): weight and slant from the style, width and spacing from advances, names
    js/scripts.js            script coverage and preview presets (Typestash): writing systems, samples, text stats, presets, match
    js/backup.js             project backups (FontWizard): entries, clean, add, remove, label, at most 3
    js/preflight.js          preflight checks (FontWizard): names, credit, outlines, kerning, source, size
    js/sourcecopy.js         copy characters from the source font (FontWizard): Latin range, plan, describe
    js/fontinfo.js           font info facts (Font Manager): licence type, embedding from OS/2 fsType, PANOSE family kind, GSUB feature tags (Build 18)
    js/cmfind.js             character map search (Font Manager): parse a search, match, filter, status
    js/organize.js           family organizer (ZFontManager): tags, favorites, notes, filters, export and import
    js/compare.js            compare fonts (ZFontManager, Build 19 views and metrics of Typestash): lane pick, default pick, size limits, coverage note, rows and overlay, metric bars
    js/pairing.js            pair a heading font with a body font (Typestash): other lanes, suggestion by contrast, swap, sizes
    js/appfont.js            app font, nine weights and eleven text styles (mtpFontManager): clean, resolve, used, scaledSize
    js/quicklook.js          QuickLook (yunatype): sample presets, step through fonts and weights, chars, details, status
    js/ufo.js                UFO packages (FontForge): plists and GLIF read and write, contour points, cubic to quadratic, toFiles, fromFiles
    js/category.js           category of a font file (tuna-fonts): PANOSE, sFamilyClass, code pages, name, serif and sans subcategories
    js/collection.js         font collections (.ttc / .otc) (tuna-fonts): list faces, cut one out as a plain font
    js/vendor/craft-polyclip.js  polygon-clipping 0.15.7 (MIT), from PluginsCraft
    js/vendor/brotli-encode.js   Brotli encoder + decoder from npm brotli 1.3.3 (MIT): window.FontCraftBrotli, FontCraftBrotliDecode
    js/craft-fonts.js       catalog of xoxide101/craft-fonts at a pinned commit
    js/view.js              zoom and pan math (font box layout on the canvas)
    js/app.js               the studio: tools, canvas, menus, history, storage, inspector, library and element dialogs, import/export
    build.json, VERSION     the build number and one note per build
    launcher.json           entry for the Craft Hub (name, icon, group, order)
    package.json            npm test -> node --test
    test/model.test.js      22 tests for js/model.js
    test/sfnt.test.js       7 tests for js/sfnt.js (incl. extra name records and OS/2 facts)
    test/ttf.test.js        14 tests for js/ttf.js (incl. kern and GPOS)
    test/vector.test.js     8 tests for js/vector.js (clipper wrapper + booleans)
    test/curve.test.js      12 tests for js/curve.js (incl. handleOf and moveHandle)
    test/trace.test.js      7 tests for js/trace.js
    test/woff.test.js       10 tests for js/woff.js (WOFF/WOFF2 write and read)
    test/spacing.test.js    11 tests for js/spacing.js (kerning, auto-spacing)
    test/zip.test.js        7 tests for js/zip.js (stored and deflate entries, inflateRaw)
    test/starter.test.js    5 tests for js/starter.js
    test/send.test.js       6 tests for js/send.js
    test/fontlib.test.js    20 tests for js/fontlib.js (parse, mirrors, sources, download, cancel, stall)
    test/clean.test.js      23 tests for js/clean.js (direction, extrema, cleanup, validate, fix, transform)
    test/snap.test.js       7 tests for js/snap.js
    test/langs.test.js      5 tests for js/langs.js
    test/classify.test.js   8 tests for js/classify.js (categories, advances, names)
    test/scripts.test.js    8 tests for js/scripts.js (scripts, letter sets, coverage, textStats, match)
    test/backup.test.js     6 tests for js/backup.js
    test/preflight.test.js  6 tests for js/preflight.js
    test/sourcecopy.test.js 6 tests for js/sourcecopy.js
    test/fontinfo.test.js   8 tests for js/fontinfo.js
    test/cmfind.test.js     8 tests for js/cmfind.js
    test/organize.test.js   8 tests for js/organize.js
    test/compare.test.js    11 tests for js/compare.js (incl. views, word, metrics)
    test/pairing.test.js    9 tests for js/pairing.js
    test/appfont.test.js    10 tests for js/appfont.js
    test/quicklook.test.js  11 tests for js/quicklook.js
    test/ufo.test.js        11 tests for js/ufo.js (plist, contours, GLIF, cubic to quadratic, files, zip)
    test/category.test.js   9 tests for js/category.js
    test/collection.test.js 7 tests for js/collection.js
    test/features.test.js   4 tests for the GSUB feature tags and the extra OS/2 facts
    test/view.test.js       7 tests for js/view.js (zoom, pan, layout)
    AGENTS.md               notes for coding agents (layout, rules, checks, ship)
    docs/SPEC.md            product spec and the short plan
    docs/TTF-PLAN.md        TrueType export and import notes, as built
    docs/HANDOFF.md         this file
    docs/API-MAP.md         module exports and browser storage

`js/model.js` is a UMD-style script: in the browser it sets
`window.FontCraftModel`; in Node `require('./js/model.js')` returns the same
API. The other modules follow the same pattern (`FontCraftSfnt`,
`FontCraftTTF`, `FontCraftVector`, `FontCraftCurve`, `FontCraftTrace`,
`FontCraftWOFF`, `FontCraftSpacing`, `FontCraftZip`, `FontCraftStarter`,
`FontCraftSend`, `FontCraftCatalog`, `FontCraftSnap`, `FontCraftLangs`; the vendored
clipper sets `window.polygonClipping`; the vendored Brotli script sets
`window.FontCraftBrotli` and `window.FontCraftBrotliDecode` and is
browser-only (Node tests load it with `vm.runInThisContext`). That is how
the page stays double-click offline and still has tests.
`js/vendor/brotli-encode.js` is a bundle of npm `brotli` 1.3.3 (MIT) made
with bun, with three small patches: `build/encode.js` ends with
`module.exports=b;` (the browser branch does not export its module object),
the entry sets a `globalThis.Browser.T` shim that decodes `build/mem.js` with
the package's own decoder, and the bundle's decoder (`dec/*`,
`BrotliDecompressBuffer`, already inside) is exported as
`globalThis.FontCraftBrotliDecode`.

## Storage

- `fontcraft.project.v1` — the open project, `serializeFont` text (autosave).
  For an imported font: the overlay glyphs only, plus the `source` link.
- `fontcraft.ui.v1` — `{ picked, tool, shape, tab, zoom, gridCols, trace }`
  (`trace` = `{ preset, threshold, paths, corners, noise, snap, preview }`).
  Picture guides and the trace preview stay in memory only.
- `fontcraft.library.v1` — the library source: `{ source: 'auto' | 'custom',
  url }` (Build 9). The loaded library list, the open category and a download
  stay in memory only. Build 10 adds no key: the Transform fields and the
  Validate list live in the dialog and follow the project.
- `fontcraft.theme.v1` — the colour theme id (`system`, `light`, `dark`,
  `solarized`, `dracula`, `nord`, `gruvbox`, `one-dark`; Build 11). The Copy
  outline clipboard (`state.clipboard`) and the picked language stay in
  memory.
- `fontcraft.appearance.v1` — accent colour and interface font: `{ accent:
  null | '#rrggbb', font: 'default' | 'serif' | 'mono' }` (Build 12). `null`
  means the accent of the theme. The palette rows, the specimen sheet and
  the character map state stay in memory. Build 13 adds no key: the
  categories are computed from the project on each change, the Properties
  tables are filled when the dialog opens, and `charmap.lang` (the picked
  language) stays in memory. Build 14 adds no key: the preview presets and
  the Scripts rows are computed from the project, and `charmap.picked` (the
  the clicked character whose details show in `#cm-info`) stays in memory.
  Build 16 adds no key: `charmap.query` (the Find text), the found list and
  the parsed search stay in memory, and the licence type, embedding and
  family kind are computed from the project and the source font when Font
  properties opens.
- `fontcraft.backups.v1` — project backups (Build 15): array of `{ id, at,
  family, style, glyphs, chars, size, text }`, newest first, at most 3.
  `loadBackups` reads it at start and every change writes it back; the
  preflight report and the source copy plan stay in memory.
- `fontcraft.organize.v1` — organizer data (Build 17): map of family →
  `{ favorite, tags, note, at }` (at most 12 tags of 24 characters, 1000
  characters of notes). `loadOrganize` reads it at start; every change in
  the Organize dialog writes it back. The organizer filters, the compare
  picks and lanes and the compare `FontFace`s stay in memory.
- Build 18 adds no key: the collection bytes, face list and pick stay in
  memory; an imported face is stored as a source font under its own key in
  IndexedDB, like any imported font. Build 19 adds no key: the pair state and
its `FontCraftPair<N>` `FontFace`s, and the compare view and hidden overlay
layers (`compare.view`, `compare.hidden`), stay in memory. Build 20 adds
`fontcraft.appfont.v1`: the app font mapping (`{ app, category, weights,
roles }`); `loadAppFont` reads it at start and every change in the App
font dialog writes it back. The `FontCraftApp<N>` `FontFace`s stay in
memory. Build 21 adds no key: QuickLook keeps its state (the font, the
sample text, the size) and its `FontCraftLook<N>` `FontFace`s in memory.
- IndexedDB database `fontcraft`, object store `sources` — `key → Uint8Array`
  of each imported font (key = content hash from `Sfnt.keyFor`, about 20–25
  MB for the CFF CJK font, 4–8 MB for the Japanese fonts).
- Keys start with `fontcraft.` so apps on the same web address do not mix.
  Every storage call is wrapped in try/catch: with storage off, the app still
  works in memory and says so after an import.
- On start, the saved project loads and `font.source` reconnects from
  IndexedDB. If the bytes are missing (another browser, cleared site data) the
  overlay still opens and the Source font block explains how to reconnect by
  importing the same file again.
- Planned: `fontcraft.recent.v1`; cache-size readout and cleanup for `sources`.

## Run and check

    cd apps/fontcraft
    open index.html                  # double-click works offline
    python3 -m http.server 8000      # or open http://localhost:8000/
    for f in js/model.js js/sfnt.js js/ttf.js js/vector.js js/curve.js js/trace.js js/craft-fonts.js js/builtin.js js/unicode.js js/imgfont.js js/fontlib.js js/clean.js js/snap.js js/langs.js js/view.js js/woff.js js/spacing.js js/zip.js js/starter.js js/send.js js/category.js js/collection.js js/compare.js js/pairing.js js/appfont.js js/quicklook.js js/ufo.js js/app.js; do node --check "$f"; done
    npm test                         # node --test: 348 tests

Optional external check of an exported file (fontTools):

    PYTHONPATH=/tmp/ft python3 /tmp/verify_ft.py out.ttf   # table list + bounds

## How to ship a build

The live repo root is the app folder.

1. Make the change in this folder. If a script or stylesheet changed, bump its
   `?v=` mark in `index.html` (see the marks list under State of the work
   above; Build 26 is `?v=28` for `app.js`, `?v=24` for the CSS, `unicode.js` and `imgfont.js`, `?v=4` for `model.js`, `?v=23` for `builtin.js`, `?v=22` for `ufo.js`, `zip.js` and `quicklook.js`, `?v=12` for `curve.js`, `?v=5` for `view.js`). `AGENTS.md` has the same notes in short form.
2. Bump `"revision"` in `build.json`, add a line at the top of `VERSION`, and
   update `README.md` and `docs/SPEC.md` where the change is described.
3. Run the checks above and `npm test`.
4. Clone the live repo once: `git clone git@github.com-fontcraft:xoxide101/fontcraft.git /tmp/fontcraft-live`.
   Copy the changed files into the clone (the clone root is the app folder),
   commit with a message `Build N: …` and the Freebuff footer, and push `main`.
5. Poll `https://xoxide101.github.io/fontcraft/build.json` until it shows
   `"revision": N`. GitHub Pages takes a few seconds to a minute.

**Access note:** the fontcraft deploy key is `~/.ssh/fontcraft_deploy` and the
SSH host alias is `github.com-fontcraft` (in `~/.ssh/config`). The workspace
root git is a different repo: never stage or commit FontCraft there.

## Build history

| Build | Commit | What changed |
| --- | --- | --- |
| 1 | `3ac00a4` | Project start: repo, docs, short plan, font model, PressCraft-base studio shell |
| 2 | `b90577f` | Drawing tools (select, pen with curve handles, rectangle/ellipse, eraser), undo/redo, autosave, Save/Open `.fontcraft.json`, + Character, outline and side-bearing readout, shape helpers in the model |
| docs | `b6d1d63` | ABDCraft base confirmed as `storytold/fontcraft` (revision 3): SPEC §2 shared parts, TTF plan designer/licence records |
| 3 | `c93c445` | TTF export (`js/ttf.js`) + FontFace check; TTF/OTF import (`js/sfnt.js`) with source-backed vector editing (IndexedDB); Craft Fonts tab (`js/craft-fonts.js`, 7 files of `craft-fonts` at a pinned commit); designer and licence; Reverse outline; Remove overlap with the plugin clipper (`js/vector.js`, `js/vendor/craft-polyclip.js`); search and "More in this font" |
| 4 | `ce77ae4` | Desktop chrome: menu bar (File, Edit, View, Tools, Help); ribbon undo/redo arrows; status line under the ribbon; bottom bar with glyph readout and scale (zoom, Fit); canvas zoom and pan (`js/view.js`); Keyboard shortcuts and About dialogs; `build.json` gains `build` 4 |
| 5 | `260889c` | Image and curve tools from VectorCraft (`storytold/vectorcraft` at `3410d10`): picture guide, Image Trace with the six Black and White presets (`js/trace.js`), Curve tool, Add / Convert / Delete point, handle lines, Simplify, Pathfinder Subtract / Intersect / Exclude, Flip H/V, Rotate 90° (`js/curve.js`, `js/vector.js`). Glyph tools from ABDCraft (`storytold/fontcraft` at `8822ac9`): cell size slider, cell copy menu, Preview dialog with Tester, Waterfall and Compare. Tests 70; `build.json` revision 6, build 5 |
| docs | `176c285` | Build 5 row added to the build history |
| 6 | `ab46c82` | WOFF and WOFF2 export (`js/woff.js`, `js/vendor/brotli-encode.js` from npm `brotli` 1.3.3), spacing and kerning dialog (`js/spacing.js`, `kern` table in `js/ttf.js`), Craft Fonts store named in the export text, static `#build-rev` fallback. Tests 83; `build.json` revision 7, build 6 |
| docs | `aecf052` | Build 6 row and the Build 6 checks added to the build history |
| 7 | `1d9c0e3` | Start screen and starter sets (`js/starter.js`), Send to Craft Fonts (`js/send.js`, `js/zip.js`, dialog with store path and ZIP package), shorter export flash, fuller `js/woff.js` comment, `AGENTS.md`. Tests 99; `build.json` revision 8, build 7 |
| 8 | `263f11c` | OpenType `GPOS` kerning with pair classes next to `kern` (`js/ttf.js`), auto-spacing help in the Spacing dialog (`js/spacing.js`, `js/app.js`), import of `.woff` and `.woff2` (`js/woff.js` `toSfnt`, decoder exported from the vendor bundle, `js/app.js`), `js/sfnt.js` WOFF message. Tests 111; `build.json` revision 9, build 8 |
| docs | `968b856` | Build 7 row and the Build 7 checks added to the build history |
| docs | `32295fc` | Build 8 commit recorded in the build history |
| 9 | `071c595` | Font and emoji library from the FontCraft app for Android (RipperHybrid/FontCraft): FontLib fonts and emoji packs with previews, import and download with progress and cancel, mirrors and a custom source (`js/fontlib.js`, `js/app.js`, `css/fontcraft.css`, `index.html`), `AGENTS.md` network note. Tests 131; `build.json` revision 10, build 9 |
| docs | `a9921b4` | Build 9 commit recorded in the build history |
| docs | `163d197` | Build 9 checks added to the build history |
| 10 | `9f2bb53` | Element tools from FontForge (github.com/fontforge/fontforge): Transform dialog, Add extrema, Cleanup glyph, Correct direction, Validate font with Fix and Fix all (`js/clean.js`, `js/app.js`, `css/fontcraft.css`, `index.html`, `test/clean.test.js`). Tests 154; `build.json` revision 11, build 10 |
| docs | `c29df0a` | Build 10 row and the Build 10 checks added to the build history |
| 11 | `9a13b81` | Shift-style studio tools from Shift (github.com/shift-editor/shift): Snap to metrics and points with guides and halo (`js/snap.js`), Handle block (angle and length; `Curve.handleOf`, `Curve.moveHandle`), Outlines list with direction and Reverse, Copy / Paste outline, Languages coverage with Generate (`js/langs.js`), Appearance themes (`data-theme`, `fontcraft.theme.v1`); `build.json` revision 12, build 11. Tests 168 |
| docs | `e6b0f34` | Build 11 row and the Build 11 checks added to the build history |
| 12 | `70feede` | Font manager studio tools from ZFontManager (github.com/TheHolyOneZ/ZFontManager): command palette (`js/palette.js`), specimen sheet PNG export (`js/specimen.js`), character map, accent colour and interface font (`js/style.js`, `fontcraft.appearance.v1`); `build.json` revision 13, build 12. Tests 184 |
| docs | `29ebde0` | Build 12 row and the Build 12 checks added to the build history |
| 13 | `1038aa3` | Font manager utility tools from Font Manager (github.com/FontManager/font-manager): font categories (`js/classify.js`), Font properties dialog, character map language filter; `build.json` revision 14, build 13. Tests 192 |
| docs | `6afd933` | Build 13 row and the Build 13 checks added to the build history |
| 14 | `66190d8` | Typestash library tools from Typestash (github.com/jatinkrmalik/typestash): preview presets with a Script list (`js/scripts.js`), Scripts coverage in Languages, glyph details in the character map; `build.json` revision 15, build 14. Tests 200 |
| docs | `d782338` | Build 14 row and the Build 14 checks added to the build history |
| 15 | `2021c90` | Font set tools from FontWizard (`karnyadavdev/FontWizard`): project Backups (3 kept in this browser, restore as one undo step, delete), preflight Checks in Font properties, and Copy characters from the source font (all or the Latin range, replace option, one undo step) |
| docs | `79579cf` | Build 15 row and the Build 15 checks added to the build history |
| docs | `eccde3f` | Build 15 fix: the Backups row and note use the singular "1 glyph" and "1 character" |
| 16 | `097d13a` | Font Manager metadata, licence and character map search tools from Font Manager (`FontManager/font-manager`): licence type and extra source font facts in Font properties (`js/fontinfo.js`, `js/sfnt.js`), and the Find field of the character map (`js/cmfind.js`); `build.json` revision 17, build 16. Tests 235 |
| docs | `b088c5e` | Build 16 row, the Build 16 checks and the docs for the Font Manager metadata tools |
| 17 | `fd60527` | ZFontManager organize and compare tools from ZFontManager (`TheHolyOneZ/ZFontManager`): tags, favorite star and notes with Export / Import data (`js/organize.js`), the compare view of two to four fonts (`js/compare.js`), and Copy buttons for the family and PostScript names in Font properties; `build.json` revision 18, build 17. Tests 251 |
| docs | `15402f5` | Build 17 row, the Build 17 checks and the docs for the organizer and compare view |
| 18 | `2d49dd3` | Font collection, category and feature tools from tuna-fonts (`atunfrito/tuna-fonts`): `.ttc` / `.otc` collections opened face by face (face list, Import face, broken faces disabled), the automatic category and the OpenType feature tags (GSUB) of the source font in Font properties, and dropping a font or a project on the window to open it |
| docs | `aae18f1` | Build 18 row, the Build 18 checks and the docs for the collection, category and feature tools |
| 19 | `f69ad91` | Typestash pairing, compare views and metrics, and four more themes from Typestash (`jatinkrmalik/typestash`): pair a heading font with a body font (`js/pairing.js`, `#pair-dialog`, Suggest, Swap roles); compare views Side by side / Rows / Overlay with metric bars (`js/compare.js`); GitHub Light, Tokyo Night, Catppuccin Mocha and Rosé Pine Dawn themes (12 in all) |
| docs | `308f472` | Build 19 row, the Build 19 checks and the docs for pairing, the compare views and the themes |
| 20 | `c22299a` | mtpFontManager app font, weights and text styles from mtpFontManager (`MostafaTaghipour/mtpFontManager`): View › App font… sets one font for the whole app, a font for each of the nine weights, a weight for each of the eleven text styles, and the twelve Dynamic Type content sizes (`js/appfont.js`, `#appfont-dialog`, `fontcraft.appfont.v1`) |
| docs | `8e9fd4f` | Build 20 row, the Build 20 checks and the docs for the app font, weights and text styles |
| 21 | `4ce204f` | yunatype QuickLook from yunatype (`yunatype/yunatype`): View › QuickLook… shows one font large, with sample text and presets, the weights of the family, the character set and details; ↑↓ moves through the fonts and ←→ through the weights (`js/quicklook.js`, `#quicklook-dialog`) |
| docs | `721f984` | Build 21 row, the Build 21 checks and the docs for QuickLook |
| 22 | `9314a1c` | UFO (Unified Font Object) packages from FontForge (`fontforge/fontforge`, Edit Many Formats: UFO; UFO 3 specification at unifiedfontobject.org): `js/ufo.js` writes and reads UFO packages (plists, GLIF format 2, kerning, cubic to quadratic), `js/zip.js` gains `readZip` (stored and deflate entries, CRC check) and `inflateRaw` (RFC 1951), the ribbon `UFO` button and File › Export UFO (.zip) export with a read-back check, and File › Open… reads a UFO zip through `openAnyFile`; `build.json` revision 23, build 22. Tests 319 |
| docs | `e296ae2` | Build 22 row, the Build 22 checks and the docs for UFO packages |
| fix | `1a27f82` | Build 22 fix: the UFO export of a source-backed project merges the source font's glyphs (`ufoFontForExport`, at most `UFO_MAX_SOURCE` 4096) and the read-back check also passes for a font with no Unicode glyph; 43 VM checks |
| fix | `4b76310` | Build 22 fix: a source-backed project whose source bytes are not in this browser exports only the project glyphs and the flash says so; the read-back check passes through the file list |
| fix | `3bc5282` | Build 22 fix: `app.js` mark bumped to `?v=23` after the two fixes, so browsers load the fixed file |
| 23 | `bd063bb` | Direct editing, grid reference, hi-res canvas and built-in default fonts: shape anchors and whole-shape dragging (`Curve.anchorOf`, `Curve.movePoint`, Select `hitShape`), smooth-point and opposite-handle tweaks, the View › Grid reference grid (`View.gridStep`, `G`, saved `grid`), crisp device-pixel canvas drawing with pixel-density and frame-size redraw, and the built-in Hack styles (`js/builtin.js`, `js/builtin/hack-*.js`; MIT) for Load, Reference and QuickLook trials (`#defaults-dialog`, saved `ref`) |
| docs | `f64db48` | Build 23 row, the Build 23 checks and the docs for direct editing, the grid, hi-res canvas and built-in fonts |
| 24 | `744b930` | The whole Unicode range and Image to font: `js/unicode.js` (`FontCraftUnicode`: `isCode`, `label`, `rangeLabel`, `next`, `printable`, `single`, `parse`, `BLOCKS` 19 blocks), `js/imgfont.js` (`FontCraftImgFont`: `cpFromName`, `plan`, `summary`, `writable`, `sheet`), `Model.glyphName` `uniXXXX` / `uXXXXX` (`u1F600`), `LIMITS.glyphs` 4,096, `isCodepoint`; Add characters dialog (characters, codes, ranges, block chips, 19 blocks, one undo step); Image to font dialog (one picture per character or one sheet cut into rows × columns cells, plan, Replace, presets, one undo step); tests 348 (`unicode` 14, `imgfont` 7). |
| docs | `d1bed4c` | Build 24 row, the Build 24 checks and the docs for the Unicode range and Image to font |
| 25 | `7a125ee` | Image to font on the ribbon (`#imgfont-btn`, Characters group) and the start screen (`#start-imgfont`), a hint in the Picture panel; `app.js` `?v=27`; tests stay 348. |
| docs | `f449d12` | Build 25 row, the Build 25 checks and the docs for the Image to font buttons |
| 26 | `b1eb57c` | Clearer chrome: lowercase heading shows `a–z` (no uppercase transform on `.glyph-group h3`); the top badge shows the build number (`v1 · Build 26`, `#build-rev` from `loadBuild`) like the bottom bar; the pill reads `Works offline` in muted colors; `app.js` `?v=28`, CSS `?v=24`; tests stay 348. |
| docs | `PENDING` | Build 26 row, the Build 26 checks and the docs for the label, badge and pill fixes |
| fix | `8282cc1` | Build 22 fix: the UFO export read-back check parses the zip files directly (`Zip.readZip`, `UFO.parsePlist`, `UFO.parseGlif`; counts match), so a package with more than the model's 1,024 glyphs passes; `app.js` mark `?v=24`; real TTC `wqy-zenhei.ttc` (3 faces, 44,960 glyphs each) tested: dialog, import, CJK pick, TTF export (11 MB), UFO export (4,097 glyphs, 15 MB) all pass |

## Docs index

- [README.md](../README.md) — what FontCraft is, what works, how to run and check.
- [SPEC.md](SPEC.md) — product spec and the short plan for the offline font studio.
- [TTF-PLAN.md](TTF-PLAN.md) — TrueType export and font import notes, as built in Build 3.
- [HANDOFF.md](HANDOFF.md) — this file.
- [API-MAP.md](API-MAP.md) — module exports and browser storage.

## Next steps

1. **Smaller WOFF2:** transformed `glyf`/`loca` on export, and the matching
   decoder so a WOFF2 from another tool (Google Fonts and most others) can be
   imported; load the 707 KB Brotli script only at the first WOFF2 use.
2. **Library, next steps:** more library sources in `js/fontlib.js` (for
   example `xoxide101/craft-fonts` as a JSON library), a small preview of a
   library font in words before import (after the download), a search box
   for large libraries, and a remember of the last category.
3. **Shift tools, next steps:** components with a searchable picker, variable fonts (axes, sources, named instances), proof text with kerning and the Spacing tool inside it, a bigger language list (Hyperglot data), pasting SVG outlines, bending curves and moving segments; these are larger jobs. The 22 built-in languages could grow, and the Languages dialog could filter the character grid.
4. **ZFontManager tools, next steps:** palette favourites and recently used
   commands at the top when the search is empty, a specimen sheet with a
   custom line of sizes and a transparent background, a character map that
   shows which characters are missing from the project (source only) and
   filters by block, and an interface font picked from the project's own
   font; a theme file import/export (JSON) like ZFontManager, and the
   waterfall and compare views inside the specimen sheet.
5. **Font Manager tools, next steps:** more of the Categories of Font
   Manager (family kind, licence, vendor, file type) and user rules that
   override a category; the Properties tab could show the raw `name` table
   records of the source font; the language filter could mark the missing
   characters in the grid and offer Generate from the Languages dialog; a
   font collection view (folders of projects in this browser) would be the
   first step toward collections. Build 16 added the licence type, the
   extra font facts and the character map search; next could be more
   licence entries (an SPDX list), a Unicode name table for the search, and
   a click on a licence URL to open it. Build 17 added the organizer, the
   compare view and the name Copy buttons; next could be collections in the
   organizer (folders of families), a bulk action on the listed families, a
   compare lane height grip and a compare of two projects side by side.
   Build 18 added the `.ttc` / `.otc` face list, the category of the source
   font and its GSUB feature tags; next could be a manual category change,
   a feature filter over the organizer or the compare lanes, and OpenType
   CFF (`.otc`) faces in the VM check.
6. **Typestash tools, next steps:** more preview presets (a paragraph, a
   web-safe stack of sizes), a "fonts that have…" search over the character
   map, script coverage of the source font alone, generated glyphs for a
   whole script at once, saved pairings and a pairing with library fonts,
   leading, tracking and colour swatches in the Preview tester, and a compare
   of more than four fonts. Build 19 added the pairing (Suggest, Swap roles),
   the compare Rows and Overlay views with metric bars, and four more themes.
7. **FontWizard tools, next steps:** a backup of the source font bytes or a
   full project file export in the Backups dialog, a compare of a backup
   and the current project, copying more ranges (Greek, Cyrillic) and a
   check for characters without outlines.
8. **Element tools, next steps:** a live preview in the Transform dialog,
   Add extrema and Cleanup glyph over all outlined glyphs in one press, a
   problem row in Validate that picks the problem points on the canvas, and
   a way to pick the glyph to transform from inside the dialog (it is modal
   today, so pick the glyph first). Hinting and OpenType layout tables (GSUB)
   are much larger jobs and stay out for now.
9. **Spacing dialog polish:** sample presets (AV, HO, www), zoom in the
   strip, wheel nudge, undo/redo buttons inside the dialog.
10. **Auto-spacing ideas:** a per-class bearing (caps, lowercase, round vs
   straight), a "fit to the source bearings" variant, and kerning hints for
   common pairs.
11. **Later:** writing CFF/`.otf` (if needed); a cache-size
   readout and cleanup for the `sources` store; moving `craft-fonts` to a
   newer commit (edit `js/craft-fonts.js` and the catalog test); storing
   picture guides in the project file if users ask for it; colour tracing
   (not planned for one-colour glyphs).

12. **mtpFontManager tools, next steps:** real per-style Dynamic Type sizes
    (the UIKit table), custom text styles scaled from a base style
    (`DynamicFontRegistry`), a preview of the app font in a small app screen
    with a navigation bar, button, text field and text view, and a weight
    that picks the matching face of the source font automatically.

13. **yunatype QuickLook, next steps:** a search field over the list,
    double-click or a button to compare the picked fonts, a weight that
    loads the matching face of the source font when the file holds several,
    and a remembered sample text and size in localStorage if users ask.

## First steps for a new session

1. Read this page, then `README.md` and `docs/SPEC.md` as needed.
2. Run `npm test` in `apps/fontcraft` to see the starting state (306 tests).
   `AGENTS.md` has the short version of these notes.
3. Keep the repo root as the live site: `index.html` stays at the root.
4. Keep `build.json`, `VERSION` and the `?v=` marks in step.
5. Keep the page working by double-click (`file://`): classic scripts, no
   ES modules in `index.html`.
