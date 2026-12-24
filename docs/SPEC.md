# FontCraft — product spec and short plan

Status: concept v1.0, Build 17 (ZFontManager organize and compare tools), Build 16 (Font Manager metadata, licence and character map search tools), Build 15 (font set tools from FontWizard: project backups, preflight checks, copying characters from the source font), Build 14 (Typestash library tools: preview presets with script samples, Scripts coverage, glyph details in the character map), Build 13 (font manager utility tools from Font Manager) and Build 12 (font manager studio tools from ZFontManager), December 24, 2026.

This is the short plan for an offline browser font studio. FontCraft is a font
tool and a creation tool: you draw a typeface or open an existing `.ttf`/`.otf`
to edit in vector mode, set metrics and spacing, preview it in real words, and
export a font you can install or use in the Craft apps. The `.ttf` export and
import notes are in [TTF-PLAN.md](TTF-PLAN.md).

## 1. What it is

- **A creation tool.** Draw every glyph on a canvas, set its width, then
  export a real font file (`.ttf`, `.woff2`).
- **Offline.** No server, no account, no upload. The project stays in this
  browser. Files leave only when you export or save them.
- **For the Craft apps.** Fonts made here can go to `xoxide101/craft-fonts`,
  so PressCraft, Syncraft and the other apps can use them.
- **First goal:** one small, clean text and display face that installs and
  renders in a browser, then in PressCraft.

## 2. The base

FontCraft does **not** grow from the Syncraft board. It is closer to
**PressCraft** and **ABDCraft** (`storytold/fontcraft`): a studio with a canvas
and creation tools, plus a font tool.

From the **PressCraft** base (`xoxide101/presscraft`):

- Plain files, no build step. **Open `index.html` by double-click.** Works
  offline from the folder, needs no server.
- Studio layout: top bar, ribbon with tool groups, left library panel, centre
  desk with a canvas, right inspector, status bar.
- Light and dark themes from one set of colour tokens (`css/`), a `.json`
  project file per project, autosave in the browser, `launcher.json` for the
  Craft Hub, screenshots in `docs/`.
- Classic scripts and one test file run with Node.

From **ABDCraft** — **confirmed Dec 23, 2026:** its public repo is
**`storytold/fontcraft`** (ArtCraft's FontCraft, a cross-platform font manager
for the Craft Apps: Rust + egui, MIT OR Apache-2.0, app id
`ai.storyteller.fontcraft`). It is a desktop font manager, not a drawing
studio, and it is external to `xoxide101`. FontCraft takes these shared parts:

- **Craft Fonts store** as the export target: macOS
  `~/Library/Application Support/Craft Fonts`, Windows
  `%LOCALAPPDATA%\Craft Fonts`, Linux and the BSDs `$XDG_DATA_HOME/craft-fonts`.
- **The same outline tables it reads:** `head hhea maxp OS/2 hmtx cmap name
  post glyf loca`. Build 3 writes exactly this set, so a FontCraft `.ttf` is
  readable by the browser and by the ArtCraft app. (It also reads CFF, CFF2,
  GSUB, `kern`; colour tables COLR, sbix, CBDT; and ignores `SVG ` glyphs. It
does not list a bitmap-only font with no outlines.)
- **Font facts it shows in Info:** designer, licence, scripts and languages —
  the same facts our `name` records carry: designer (ID 9) and licence
  (ID 13) are in the model and written since Build 3.
- **Words for the same views:** Glyphs grid (search by character, code point
  or glyph name; copy character, code point, HTML entity, glyph name), Info,
  Waterfall, Tester, Compare (2–6 families, rows or columns) with **Guides**
  (baseline, x-height, cap-height), and sample text and size in the toolbar.
- **Web use:** CSS `@font-face` copy and a web font kit with CSS and files
  (`.woff2` export in Build 6).

Its code is Rust desktop code, so no code is copied. Its name FontCraft is
shared with the ArtCraft app; our repo is `xoxide101/fontcraft`.

From **VectorCraft** — **chosen by the user Dec 23, 2026** as the GeoCraft
source for image and curve tools: **`storytold/vectorcraft`** (a Rust vector
graphics app, pinned at commit `3410d10`). Build 5 takes the jobs it does for
image tracing and curve editing, as fresh JavaScript (`js/curve.js`,
`js/trace.js`, booleans in `js/vector.js`; no code copied):

- **Image Trace**, Black and White half: the six presets with the same values
  (Default, Black and White Logo, Sketched Art, Silhouettes, Line Art,
  Technical Drawing), Threshold, Paths, Corners, Noise (pixel area), Snap
  curves to lines; a picture placed as a guide and the trace written as
  vector outlines. Left out because a glyph is one colour: colour and
  grayscale tracing.
- **Curve tools:** Curve (smooth point) tool, Add anchor point, Convert
  anchor point (corner ⇄ smooth), Delete anchor point, handle lines,
  Simplify, Pathfinder booleans (Unite = Remove overlap, Subtract, Intersect,
  Exclude), Flip horizontal/vertical, Rotate 90°. Left out (no place in a
  one-colour font glyph): gradients, strokes, live shapes, OpenType features,
  variable axes.

From **FontForge** — the user gave `github.com/fontforge/fontforge` on
Dec 23, 2026 to integrate its features. FontForge is a free desktop font
editor (GPL-3.0) for Windows, macOS and Linux: it draws and edits outlines,
runs its Element menu tools (Transform, Add Extrema, Cleanup Glyph, Correct
Direction, Validate) and writes many font formats. Build 10 takes the
Element tools that fit a browser editor, as fresh JavaScript (`js/clean.js`;
no code copied) on FontCraft's own model, history and dialogs:

- **Transform** — scale, rotate, skew and move outlines (picked glyph or
  all), around the origin or the glyph centre, with an option to scale the
  advance width.
- **Add extrema** — a point where a curve reaches its top, bottom, left or
  right.
- **Cleanup glyph** — join points on one spot, straight curves become lines,
  outlines with no area go.
- **Correct direction** — outer outlines clockwise, the next outlines
  counter-clockwise, and so on.
- **Validate** — a dialog that checks the glyphs of the project against the
  TrueType rules (direction, extrema, crossing outlines, zero-length pieces)
  and fixes each glyph, or all of them, in one press.

Left out: hinting, OpenType layout tables (GSUB, small caps, superscripts),
stroke/outline/inline/shadow styles, merging and interpolating fonts, bitmap
strikes and FontForge's Python scripting. FontCraft stores whole font units,
so FontForge's “Round to Int” is always done.

From **RipperHybrid FontCraft** — the user asked on Dec 23, 2026 to integrate
its features: **`RipperHybrid/FontCraft`** (AshBorn; GPL-3.0), a font and
emoji module for rooted Android phones (Magisk, KernelSU, APatch) with a
local WebUI. That app browses the FontLib library
(`RipperHybrid/FontLib/fonts.json`: 45 fonts and 12 emoji packs, each with a
preview image and files with a URL, size and SHA-256), downloads a font and
an emoji pack, and flashes them into the system. Build 9 takes its **web
side** as fresh JavaScript (`js/fontlib.js`; no code copied):

- **Font and emoji library:** tabs **Fonts** and **Emojis** with preview
  cards (image, file, size); **Import** opens a font in the studio; an emoji
  pack is a colour font for Android and can only be downloaded.
- **Custom mirrors and repositories:** Auto (FontLib, then the mirrors of
  `fontcraft.pages.dev/mirrors.json` in priority order) or a custom JSON URL,
  saved in `fontcraft.library.v1`.
- **Download management:** progress on the card and in the dialog, **Cancel**,
  closing the dialog stops the download, a 25-second stall timer, a 15-second
  connect limit, a size check and a SHA-256 check.
- **A local file instead of the library:** **Pick a file on this computer…**
  opens the local picker (the browser's answer to the app's storage browser).

Left out because a web page cannot do it: writing fonts into the Android
system (that needs root and the module's scripts), the hybrid Font + Emoji
build queue, the GMS font cleaner, the root manager and binary settings, the
live terminal, the reboot button, the in-app update check and the debug
console. The library needs a network link; every other FontCraft tool still
works offline.

From **Syncraft**: only the repo and docs pattern. Repo root = app folder =
live site; `build.json`, `VERSION`, `?v=` marks; `docs/` with SPEC, HANDOFF
and API-MAP; tests with `npm test` (`node --test`).

From **Shift** — the user gave `github.com/shift-editor/shift` on Dec 23, 2026
to integrate its features. Shift is a cross-platform desktop font editor
(Rust, TypeScript, React, Canvas 2D, Electron; Apache-2.0/MIT after its
relicense; alpha releases 0.1.1 and 0.2.0; site `shift.graphics`). Build 11
takes the studio tools that fit FontCraft's TrueType model and a browser
page, as fresh JavaScript (`js/snap.js`, `js/langs.js`, `js/curve.js`,
`js/app.js`; no code copied):

- **Snap to metrics and points** — Select drags and Pen / Curve placement
  snap to the five metric lines and line up with other on-curve points, with
  guides, a halo on metric lines, Alt to turn it off and Ctrl / Cmd to
  suspend it.
- **Handle block** — pick a control point and set its exact angle and length.
- **Outlines block** — each outline's point count and direction, with a
  Reverse button; the first point is marked on the canvas.
- **Copy / Paste outline** — copy the outlines of one glyph and paste them
  into another; the advance width of the target stays.
- **Languages** — 22 languages with their required characters, the missing
  ones marked, and Generate for empty glyphs.
- **Appearance** — System, Light, Dark, Solarized Light, Dracula, Nord,
  Gruvbox and One Dark; the canvas follows.

Not taken from Shift in Build 11: components, variable fonts and axes, pages
and proof text, kerning in proof text, Hyperglot data (FontCraft keeps a
small built-in language list), SVG paste, bend curves, moving segments, the
recent-font launcher, and its desktop-only features (the UFO, Designspace
and Glyphs formats; text shaping; MCP and AI agents).

From **ZFontManager** — the user gave `github.com/TheHolyOneZ/ZFontManager` on
Dec 23, 2026. ZFontManager is a desktop font manager (Tauri 2, Rust, React 19;
GPL-3.0; site `zsync.eu/zfontmanager`): a font library with live previews, OS
font activation, watched folders, an online Google Fonts and Nerd Fonts
browser, tags and collections, compare and waterfall views, a deep inspector,
specimen sheet export, a command palette (`Ctrl+K`), eight themes with a custom
accent colour and interface font, and ten interface languages. Build 12 takes
the four tools that fit an offline browser editor, as fresh JavaScript
(`js/palette.js`, `js/specimen.js`, `js/style.js`, `js/app.js`; no code
copied):

- **Command palette** — `Ctrl+K` opens a search box over every menu command
  and the colour themes; commands that cannot run now are dimmed and skipped.
- **Specimen sheet** — a 1200 px PNG with the alphabet, the sample text at
  seven sizes and the font facts.
- **Character map** — every printable character of the project and its source
  font, drawn in the font, 16–96 px, click to copy.
- **Theme extras** — an accent colour (six presets, a custom colour or the
  theme default) and an interface font (default, serif, monospace) on top of
  the chosen colour theme.

Not taken from ZFontManager in Build 12: installing or activating fonts on the
computer, watched folders, the online Google Fonts / Nerd Fonts browser,
variable font axes, OpenType feature switches, tags, collections, favourites,
notes and multi-font compare (a browser page cannot install fonts or read
folders), interface languages, sounds, motion and scale settings, and the
trash and backup.

From **Font Manager** — the user gave `github.com/FontManager/font-manager`
on Dec 23, 2026. Font Manager is a GTK desktop font manager (C and Vala;
GPL-3.0; site `fontmanager.github.io`; about version 0.9.6): a font preview
and compare window (gnome-specimen style), activation of font families, a
Google Fonts catalog, font directories and substitutions, user collections,
an integrated character map with a Language Support list (the orthographies
of the font filter the map), automatic **Categories** of each font from its
properties (family kind, width, weight, slant, spacing, licence, vendor,
file type) and a Properties tab with the embedded metadata. Build 13 takes
the three parts that fit an offline browser editor, as fresh JavaScript
(`js/classify.js`, `js/app.js`; no code copied):

- **Categories** — Weight and Slant from the style name; Width (Condensed,
  Normal, Expanded) and Spacing (Monospace, Proportional) from the advances
  of the outlined characters; shown in the inspector with a note that says
  where the values come from.
- **Font properties** — a read-only dialog with three tables: this project,
  the categories and the source font (the metadata of an imported font).
- **Character map language filter** — a Language list (All characters and
  the 22 languages of FontCraft) that shows only the characters of that
  language, with how many the font has and which are missing.

Not taken from Font Manager in Build 13: installing, activating or removing
fonts on the computer, watched folders, the Google Fonts catalog, font
directories and substitutions, desktop settings, user collections, sounds,
and its preview and compare windows (FontCraft has its own Preview dialog).

From **Typestash** — the user gave `github.com/jatinkrmalik/typestash` on
Dec 23, 2026. Typestash is a self-hosted font library (Python standard
library server and a plain JavaScript page; MIT; site
`typestash.j47.in`; about version 0.3): a gallery set in each font, real
metadata from inside the files, smart filters with categories, a glyph map,
a type tester for variable fonts, preview presets and a Scripts menu
(Cyrillic, Greek, Arabic, Devanagari and more), waterfall, pairing and
compare views, favourites, collections and notes, uploads, downloads and
specimens, a duplicates and issues page, twelve themes and a command bar.
Build 14 takes the three parts that fit an offline browser editor, as fresh
JavaScript (`js/scripts.js`, `js/app.js`; no code copied):

- **Preview presets** — one-click sample texts (Pangram, Alphabet, Numbers,
  Punctuation) and a Script list with twelve writing systems; a note says
  how many characters of the sample the font has.
- **Scripts coverage** — the twelve writing systems with the base letters
  each needs, a have / total count, a bar and Complete / Partial / None, in
  the Languages dialog.
- **Glyph details** — a click in the character map copies the character and
  shows its glyph details (code point, glyph name, advance, shapes, points).

Not taken from Typestash in Build 14: the server and the font library index,
drag-and-drop fonts and `.zip` archives, uploads, favourites, collections and
notes, categories and smart filters, variable-font axes and OpenType feature
switches, pairings, a compare of up to eight fonts with metric bars,
downloads and family zips, the duplicates and issues page, its twelve
themes, the welcome tour, the surprise button, phone layouts and its
settings page.

From **FontWizard** — the user gave `github.com/karnyadavdev/FontWizard` on
Dec 24, 2026. FontWizard is a Windows desktop app (Python and Qt; MIT; about
version 6.0.0) that changes the system fonts of Windows 10 and 11 (registry
entries and WinSxS) to show a new font in the Start menu, title bars and
other apps, with a backup of the original files and a preflight check before
it changes anything. Build 15 takes the three parts that fit an offline
browser editor, as fresh JavaScript (`js/backup.js`, `js/preflight.js`,
`js/sourcecopy.js`, `js/app.js`; no code copied):

- **Backups** — File › Backups… keeps up to three copies of the project in
  this browser; Restore puts one back as one undo step, Delete removes one.
- **Preflight checks** — the Checks section of Font properties: Names,
  Designer and licence, Outlines, Kerning, Source font and Project size,
  each ok, note or warning, with a summary line. Nothing blocks a save.
- **Copy characters from the source** — the Source font block copies the
  glyphs of the source font into the project: all characters or the Latin
  range U+0020–U+2E7F of FontWizard, with an option to replace characters
  already in the project, one undo step.

Not taken from FontWizard in Build 15: changes to the system fonts of
Windows (registry, WinSxS, admin rights, restart), the style-slot weight
cards and identity transplant, the Local Fonts folder, the Fetch Fonts cloud
catalog, and the Apply Changes / Restore Original Fonts of the system fonts.

From **Font Manager** again — the user gave `github.com/FontManager/font-manager`
again on Dec 24, 2026. Build 16 takes three more parts as fresh JavaScript
(`js/fontinfo.js`, `js/cmfind.js`, `js/sfnt.js`, `js/app.js`; no code copied):

- **Licence type** — `licenceType(licence, copyright, url)` matches keywords
  in the licence text, the copyright notice and the licence URL against 13
  licences in match order (first match wins; otherwise `Unknown License`),
  as the License tab of Font Manager does. Font properties gains a Licence
  type row for the project and for the source font.
- **Extra source font facts** — `js/sfnt.js` reads name records 0 (copyright),
  8 (vendor), 10 (description), 11 (vendor URL), 12 (designer URL) and 14
  (licence URL), the OS/2 `fsType` embedding bits and the PANOSE family kind;
  the Source font table lists them (Designer URL, Vendor, Licence type,
  Licence URL, Copyright, Description, Embedding, Family kind).
- **Character map search** — the **Find** field of the character map: decimal
  (`#65`, `&#65`), hex (`U+0041`, `0x41`, `&#x41`, a bare hex code point of
  3–6 digits), a single character, or a glyph-name substring; Enter copies
  and picks the first match; the search works on top of the language filter
  and a status line says how many characters match.

Not taken from Font Manager in Build 16: installing, activating or removing
fonts on the computer, watched folders, font directories, the Google Fonts
catalog, collections, font sources, substitutions, desktop settings, the 128
orthography data files (FontCraft keeps its 22 languages), and the Unicode
character name table (search uses glyph names).

From **ZFontManager** again — the user gave `github.com/TheHolyOneZ/ZFontManager`
again on Dec 24, 2026. Build 17 takes its organizer, its compare view and its
copy-a-name action as fresh JavaScript (`js/organize.js`, `js/compare.js`,
`js/app.js`; no code copied):

- **Organize** — tags, a favorite star and a note on each font family in this
  browser (`fontcraft.organize.v1`), a list with text, tag and favorites
  filters, and Export / Import data (`fontcraft-organize.json`).
- **Compare fonts** — two to four fonts side by side with one sample text and
  size: this project, its source font and the backups, each drawn with its own
  `FontFace` and a note of how many characters of the sample it has.
- **Copy names** — the Family and PostScript name rows of Font properties copy
  the name.

Not taken from ZFontManager in Build 17: installing, activating or removing
fonts on the computer, watched folders, the online Google Fonts / Nerd Fonts
browser, variable font axes, OpenType feature switches, collections,
interface languages, sounds, motion and interface scale settings, the
first-launch tour, the trash, bulk multi-select actions and the tray.

## 3. What a font project holds

One project is one font. The model lives in `js/model.js`.

| Field | Meaning | Default |
| --- | --- | --- |
| `family`, `style` | Name shown in font menus | `Untitled font`, `Regular` |
| `designer`, `licence` | Credits and licence text (`name` IDs 9 and 13) | empty |
| `unitsPerEm` | Design units in one em (16–16384; an imported font keeps its own) | `1000` |
| `ascender`, `capHeight`, `xHeight`, `descender` | The metric lines | `800`, `700`, `500`, `−200` |
| `glyphs` | One entry per glyph, keyed by glyph name | `notdef` + A–Z, a–z, 0–9, punctuation |
| `kerning` | Pairs `{ left, right, value }` between glyph names | none |
| `source` | Link to an imported source font `{ key, file, format, glyphs }`, or `null` | `null` |

A picture placed as a trace guide is not part of the project file: it stays
in the session (`state.guides`, by codepoint) and is never part of the font.

A glyph is `{ name, cp, advance, contours }`:

- `name`: glyph name (`A`, `zero`, `period`, `space`, `uni20AC`).
- `cp`: Unicode codepoint, or `null` for `.notdef`.
- `advance`: the glyph's width in font units (space 300, others 600 at start).
- `contours`: closed outlines. Each contour is a list of nodes
  `{ x, y, on }`; `on` is an on-curve point or a quadratic off-curve control
  point (the TrueType shape). All contours are closed.

The project file is `.fontcraft.json` (readable JSON). A project saved here
opens in a later build without loss.

**Source-backed projects (Build 3).** When you import a `.ttf` or `.otf`, the
font bytes stay in this browser (IndexedDB `fontcraft` → `sources`) and the
project holds only the glyphs you edit or add, plus the `source` link. The
Edit overlay is a small file even for a 65,535-glyph font. On TTF export the
overlay merges back into the source font (raw copy of unchanged glyphs; CFF
glyphs converted to quadratic TrueType contours; edited glyphs replaced; new
glyphs appended).

## 4. The studio

- **Top bar:** logo, project name, **Works offline** pill (muted, Build 26), build badge (`v1 · Build N`, the same build number as the bottom bar).
- **Menu bar:** File (Start screen…, New font, Open…, Save, Import font…,
  Craft Fonts, Font library…, Import picture…, Export TTF, Export WOFF, Export
  WOFF2, Send to Craft Fonts…), Edit (Undo, Redo,
  Add character…, Copy outline, Paste outline, Delete picked point, Reverse
  outline, Remove overlap,
  Subtract, Intersect, Exclude, Simplify outline, Flip horizontal, Flip
  vertical, Rotate 90° clockwise, Spacing and kerning…), Element (Transform…,
  Add extrema, Cleanup glyph, Correct direction, Validate font…), View
  (Zoom in, Zoom
  out, Fit glyph, Characters tab,
  Craft Fonts tab, Find a character, Preview…, Languages…, Appearance…), Tools
  (Select, Pen, Curve,
  Add point, Convert point, Delete point, Rectangle, Ellipse, Erase), Help
  (Keyboard shortcuts, About FontCraft). Hover switches an open menu; Esc or
  a click outside closes it. Items that need history or a picked point are
  off until they can run.
- **Ribbon:** History (undo and redo arrow buttons), Characters (add,
  import picture, Languages…), Font (import font, Craft Fonts, Library…, Preview…,
  Spacing…), Draw
  (select, pen, curve, add point, convert, delete point, shape with kind,
  eraser), Element (Transform…, Add extrema, Cleanup, Direction, Validate…),
  Export (TTF, WOFF, WOFF2, Send to Craft Fonts…). The ribbon wraps onto more rows on narrow screens, and
  a group wraps its own buttons when it alone is wider than the screen.
- **Status line (under the ribbon):** the tool hint and short messages:
  imports, export result, errors.
- **Left panel — Characters tab:** rows for A–Z, a–z, 0–9 and punctuation,
  then **More in this font** (with Show more) for large fonts. A search box
  finds a character, a code point or a glyph name. A glyph without a real
  outline can show a mark. Click to pick a character. A **cell size** slider
  sets 4–10 columns. Right-click a cell for the copy menu (Character, Code
  Point, HTML Entity, Glyph Name); double-click, or Enter on a focused cell,
  copies the character.
- **Left panel — Craft Fonts tab:** the 7 files (6 families) used by the other
  Craft apps, from `xoxide101/craft-fonts` at a pinned commit, each with an
  **Import** button and a **Pick a font file…** fallback.
- **Desk — glyph canvas:** paper cell with guides for ascender, cap height,
  x-height, baseline and descender; the start line at 0; the advance width
  line; a faint cue of the picked character. The box follows the font's units
  per em and metrics. Zoom (25%–800%, 25% steps) and pan (Space+drag, middle
  drag, wheel, Shift+wheel, Ctrl+wheel at the pointer) keep every node vector
  and hit-testable; Fit (F, Ctrl+0) returns to 100% with the box centred.
  A picture guide shows dimmed behind the picked character; the trace preview
  draws as dashed lines; handle lines join each control point to its on-curve
  neighbours.
- **Right panel — Inspector:** the picked glyph (character, codepoint, name,
  advance, outline count, side bearings), **Reverse outline**, **Remove
  overlap**, **Subtract**, **Intersect**, **Exclude**, **Simplify**, **Flip
  H**, **Flip V** and **Rotate 90°**; the font (family, style, designer,
  licence, units per em, ascender, cap height, x-height, descender); a
  **Source font** block; a **Picture and Image Trace** block (import/remove
  picture, preset, Threshold, Paths, Corners, Noise, Snap curves to lines,
  live counts, Trace).
- **Bottom bar:** the picked glyph readout (character, code point, name,
  advance, shapes, points), the font summary (family, style, units per em),
  the scale controls (−, percent readout, +, Fit) and the build label.
- **Dialogs:** Keyboard shortcuts (?), About FontCraft (version and build),
  **Preview…** (Build 5): **Tester** (sample text, 8–120 pt, left/center/right,
  Guides for cap height, x-height and baseline), **Waterfall** (the sample at
  sizes 8, 9, 10, 11, 12, 14, 16, 18, 21, 24, 28, 32, 36, 48, 60, 72, 96,
  120 pt) and **Compare** (this font against its source font, side by side,
  with guides). The preview font is written from the project with
  `js/ttf.js` and loaded with `FontFace`. **Spacing…** (Build 6): a strip of
  a sample text drawn with a font written from the project; **Spacing** mode
  drags the gap after a glyph to set its advance width, **Kerning** mode
  drags the gap between two glyphs to set the pair value (0 removes it); the
  pair list has value fields and ×, and Left / Right / Value / Add pair adds
  a pair. Arrow keys move a focused handle by 10 units (Shift: 1). One drag =
  one undo step; `Ctrl+Z` / `Ctrl+Shift+Z` work inside the dialog.
  **Auto-spacing** (Build 8): **Tight** / **Normal** / **Loose** set the
  left and right side bearing of every outlined glyph to 3%, 6% or 10% of the
  em (30 / 60 / 100 at 1000 upm; the buttons show the value); **Equal sides**
  sets both side bearings of every outlined glyph to the average of all
  current side bearings; **Copy advance from the source** (shown with a source
  font) sets each project glyph's advance back to the source font advance.
  Each press is one undo step and reports in the readout and status line.
  **Send to Craft Fonts…** (Build 7): route 1 shows the Craft Fonts store
  folder for this system with **Copy store path**, **Download TTF** and
  **Download WOFF2**; route 2 downloads a ZIP package (TTF, WOFF2, `fonts.css`,
  `README.txt`) for `xoxide101/craft-fonts`. The dialog shows the package size
  and the `FontFace` check. **Font library…** (Build 9): the FontLib library
  of the FontCraft app for Android — tabs **Fonts** and **Emojis** with
  preview cards; **Import** downloads a font and opens it in the studio;
  **Download** saves an emoji pack; progress bar, percent and **Cancel** on
  the card; a source row (Auto with mirrors, or a custom JSON URL), Reload,
  **Pick a file on this computer…**, and a footer that stays in view while
  the card grid scrolls. **Transform…** (Build 10, FontForge Element ›
  Transform): six fields (Scale X %, Scale Y %, Rotate °, Skew X °, Move X,
  Move Y), **Apply to** (picked glyph or every glyph with an outline in this
  project), **Around** (baseline origin or the centre of the glyph) and
  **Scale the advance width with the glyph**; Apply or Enter in a field
  applies, the dialog stays open and reports what it did (or why not:
  nothing to apply, a number is missing, skew past ±79°, points past ±16384
  units). **Validate font…** (Build 10, FontForge Element › Validate): a
  summary (`n of N glyphs have problems.` or `No problems found in N
  glyphs.`), one row per glyph with a problem (glyph name and code point,
  the problems, **Fix**), **Fix all** and **Close**. Fix repairs direction,
  curve extremes and zero-length pieces; crossing outlines are left for
  Edit › Remove overlap or Simplify outline. Each fix is one undo step.
- **Shift-style studio tools (Build 11):** the inspector adds a **Handle**
  block (Angle ° and Length of the picked control point, with Apply) and an
  **Outlines** block (one row per outline: point count, direction, Reverse).
  Edit › Copy outline / Paste outline moves outlines between glyphs. The
  **Languages…** dialog (`#langs-dialog`, also View › Languages…) lists 22
  languages with have / total, shows the picked language's characters as
  filled or missing chips, and Generate adds the missing ones as empty
  glyphs (one undo step; stops at 1024 glyphs). View › **Appearance…**
  (`#theme-dialog`) sets the theme: System, Light, Dark, Solarized Light,
  Dracula, Nord, Gruvbox or One Dark, saved in `fontcraft.theme.v1`. Select
  drags and Pen / Curve points snap to the metric lines and other on-curve
  points with dashed guides; Alt turns snapping off, Ctrl or Cmd suspends
  it for one move.
- **Font manager studio tools (Build 12, from ZFontManager):** **View ›
Command palette…** (`#palette-dialog`, `Ctrl+K`, or the top bar **Commands**
button) lists every command and the eight themes with a ranked search;
disabled commands are dimmed and skipped; Enter runs the picked row (a
theme row calls `setTheme`). **File › Export specimen…** (`#specimen-dialog`)
draws a 1200 px specimen sheet on a canvas in a `FontFace` built from the
project: family, facts, designer and licence, the alphabet, the sample text
at 14–100 px, footer; **Sample** and **Capitals** redraw it and **Save PNG**
downloads `<family>-<style>-specimen.png`. **View › Character map…**
(`#charmap-dialog`) shows the printable characters of the project and its
source font in the project font, 16–96 px (slider), 240 at a time with
**Show more**; a click copies the character. **Appearance…** adds an
**Accent colour** (six presets, a custom colour, **Theme default**) and an
**Interface font** (Default, Serif, Monospace), saved in
`fontcraft.appearance.v1`; the overrides are inline CSS variables on
`<html>` (`--accent`, `--accent-ink`, `--accent-soft`, `--font-ui`) and the
canvas follows the accent (`theme()`).
- **Font manager utility tools (Build 13, from Font Manager):**
  `#categories-block` in the inspector (after the Font block, before the
  Source font block) shows **Weight**, **Width**, **Slant** and **Spacing**
  with a note; `js/classify.js` (`FontCraftClassify`) computes them —
  `weightOf` and `slantOf` from the style name, `advanceStats`, `widthOf`
  and `spacingOf` from the outlined characters (mean advance ÷ units per em:
  below 0.48 Condensed, above 0.78 Expanded, else Normal; advance range of
  at most 1 unit Monospace; Unknown with fewer than 2 outlined characters).
  **View › Font properties…** (`#properties-dialog`, command `properties`)
  opens a read-only dialog: **This project** (names from `Classify.names`,
  designer, licence, metrics, glyphs and characters, outlined characters /
  outlines / points, kerning pairs, project size), **Categories** (the four
  categories, mean advance, advance range, outlined characters) and
  **Source font** (`None: drawn in FontCraft`, not connected, or the
  imported font: family, style, full name, PostScript name, version,
  designer, licence, outlines, glyphs and characters, units per em, file
  size, tables). The character map gains **Language** (`#cm-lang`):
  `All characters` and the 22 languages of `Langs.LANGUAGES`; a language
  lists only `Langs.chars(lang)` in code point order, with a count such as
  `English: 52 of 52 characters in this font. Complete. Click one to copy
  it.`, `Spanish: 66 of 68 characters in this font. 2 missing. Click one to
  copy it.` or `Russian: 0 of 66 characters in this font. No characters of
  Russian are in this font yet.`, and the status line `Filtered to
  English (52 characters), like the Language Support list of Font Manager.`;
  a change of language starts **Show more** again at 240 cells.
- **Typestash library tools (Build 14, from Typestash):**
  `js/scripts.js` (`FontCraftScripts`): `SCRIPTS` (12 writing systems with
  `id`, `name`, `sample` and `chars`), `PRESETS`, `textChars`, `coverage`,
  `list`, `sample`, `textStats`, `preset`, `match`. The Preview dialog
  (`#preview-dialog`) has a presets row `#pv-presets` (`#pv-preset-btns`
  with one button per preset, `#pv-script` with the twelve scripts) and a
  note `#pv-preset-note`: when the sample text is a preset or a script
  sample, the note says `Preset: Pangram. This font has 28 of 28 characters
  of the sample. Complete.`, `Script: Cyrillic. This font has 3 of 35
  characters of the sample (32 missing).` or `Script: Kana. This font has 0
  of 12 characters of the sample; no character of it is in this font yet.`
  (counted with `Scripts.textStats` over the project and its source font);
  a typed sample hides the note and clears `#pv-script`. The Languages
  dialog has a **Scripts** block (`#lang-scripts`, filled by
  `renderScripts`): Latin, Cyrillic, Greek, Arabic, Hebrew, Devanagari,
  Bengali, Tamil, Thai, CJK, Hangul and Kana with a have / total count, a
  bar and Complete / Partial / None (`Scripts.list`); CJK, Hangul and Kana
  count the different characters of their sample text. The character map
  picks the clicked character (`charmap.picked`, accent outline,
  `aria-pressed`) and shows its details in `#cm-info`: `A · U+0041 · glyph
  A · advance 600 · 1 shape, 4 points`, `… · advance 600 · no outlines
  yet`, or `… · in the source font only (not in this project yet)`; a
  language filter keeps a pick that is still listed and clears it when it
  is not.
- **Font set tools (Build 15, from FontWizard):** `js/backup.js`
  (`FontCraftBackup`): `KEY` `fontcraft.backups.v1`, `MAX` 3, `create`,
  `clean`, `add`, `remove`, `label`. File › Backups… opens
  `#backups-dialog`: **Back up now** (`#backup-now`) saves the project text
  as a backup (`{ id, at, family, style, glyphs, chars, size, text }`, at
  most 3, newest first, a fourth drops the oldest), a row per backup in
  `#backup-list` (`.bk-row` with `Family · Style`, date and time, glyph and
  character counts and JSON size, **Restore** and **Delete**), and a note
  `#backup-note`. **Restore** replaces `state.font` inside `mutate` (one
  undo step; `Ctrl+Z` brings the current project back) and reconnects the
  source font from IndexedDB when its link changed. `js/preflight.js`
  (`FontCraftPreflight`): `GLYPH_LIMIT` 1024 and `run(font, ctx)` →
  `{ rows, counts, summary }`; the **Checks** section of `#properties-dialog`
  (`#prop-checks`, `#prop-checks-summary`) shows six rows — Names, Designer
  and licence, Outlines, Kerning, Source font, Project size — with state
  ok (`✓`), note (`·`) or warn (`!`) and a summary line such as
  `Preflight: 6 ok. All checks pass. Ready to export.` or `Preflight: 2 ok,
  2 notes, 2 warnings. Fix the warnings before export.` Nothing blocks a
  save. `js/sourcecopy.js` (`FontCraftSourceCopy`): `LATIN_START` 0x20,
  `LATIN_END` 0x2E80, `inLatin`, `plan`, `describe`. The Source font block
  shows `#copy-source-btn` (**Copy characters from the source…**) only
  when a source font is connected and linked; `#sourcecopy-dialog` offers
  **All characters** (`#sc-mode-all`) and **Latin range only**
  (`#sc-mode-latin`, U+0020–U+2E7F, the Latin set of FontWizard, Cyrillic
  and Greek below U+2E80 inside), **Replace characters that are already in
  this project** (`#sc-replace`, off by default), the plan line `#sc-plan`
  (`161 characters will be copied. Free glyph slots in this project: 1023
  of 1024.`, `159 characters will be copied (2 outside the Latin set).`,
  `Nothing to copy (161 already in this project).`) and `#sc-copy`, which
  copies the planned characters as project glyphs (advance and contours
  from the source) in one undo step. Free slots are `Model.LIMITS.glyphs`
  minus the project glyphs; Replace adds back the characters already in the
  project. Not from FontWizard: changes to the system fonts of Windows
  (registry, WinSxS, admin rights, restart), the style-slot weight cards,
  the Local Fonts folder, the Fetch Fonts cloud catalog and identity
  transplant.
- **yunatype QuickLook, a large preview of one font at a time (Build 21, from yunatype):**
  `js/quicklook.js` (`FontCraftQuickLook`; View › `QuickLook…`,
  `#quicklook-dialog`): `MIN_SIZE` 16, `MAX_SIZE` 96, `SIZE` 44,
  `MAX_SAMPLE` 120, `MAX_CHARS` 240, `SAMPLE` `Handgloves`, `PRESETS` (the
  sample presets: `handgloves`, `pangram`, `numbers`, `capitals`, `kana`),
  `KINDS` (the source names Project, Source font, Backup), `clampSize`,
  `cleanSample(text)` (one trimmed line, `SAMPLE` when empty, at most 120
  characters), `matchPreset(text)` (the preset with this text or `''`),
  `ensure(lanes, id)` (a lane in the list, else the first, else `''`),
  `step(lanes, id, dir)` (up or down the list with a wrap), `weights(lanes,
  id)` (the lanes of the same family name in lower case, in list order; the
  lane itself, or itself alone without a family), `stepWeight(lanes, id,
  dir)` (left or right through those weights with a wrap), `chars(cps, max)`
  (the printable codepoints in order without repeats, up to `max`; returns
  `{ list, total, shown }`), `charsNote(set)`, `details(lane, info)` (ten
  rows: Family, Style, From, Glyphs, Units per em, Ascender, Cap height,
  x-height, Descender, Average width; the vertical metrics in font units),
  `status(lane, size, glyphs, pos)` and `fmt(n)` (thousands with commas).
  The dialog: `#ql-sample` (sample text), `#ql-preset` (Sample text ▾),
  `#ql-size` with `#ql-size-out`; `#ql-list` with a `.ql-row` per lane (short
  name, kind); `#ql-weights` with a `.ql-w` button per weight (or a note
  when the family has one weight); `#ql-big` (the large preview, in the face
  at the size); `#ql-chars` with a `.ql-char` per character (`title` `U+…`)
  and `#ql-chars-note`; `#ql-details` (a `dl` of the rows); `#ql-status`;
  `#ql-close`. Arrow up and down in the dialog move through the fonts,
  arrow left and right through the weights; in the sample field the arrow
  keys edit the text. `renderQuickLook` makes one `FontFace`
  (`FontCraftLook<N>`) per visited lane on first use through `laneBytes`
  (the same bytes as Compare, Pair and App font; `laneBytes` also returns
  `upm`) and keeps it in a cache until the dialog closes; the dialog close
  deletes the faces. `fontLanes` also gives each lane its `family` and
  `style` for the weights. The state is in memory only. Not from yunatype:
  system font activation, folders on disk, the Inbox, drag and drop onto
  design apps, Google Fonts, automatic updates and the desktop app.
- **mtpFontManager app font, weights and text styles (Build 20, from mtpFontManager):**
  `js/appfont.js` (`FontCraftAppFont`; View › `App font…`, `#appfont-dialog`):
  `KEY` `fontcraft.appfont.v1`, `WEIGHTS` (the nine `UIFont.Weight` weights
  with the titles of mtpFontManager: `ultraLight` Ultra Light, `thin` Thin,
  `light` Light, `regular` Regular, `medium` Medium, `semibold` Semibold,
  `bold` Bold, `heavy` Heavy, `black` Black), `STYLES` (the eleven
  `UIFont.TextStyle` text styles with their point size at the Large content
  size: `largeTitle` 34, `title1` 28, `title2` 22, `title3` 20, `headline`
  17, `body` 17, `callout` 16, `subheadline` 15, `footnote` 13, `caption1`
  12, `caption2` 11; default weight `semibold` for `headline` and `regular`
  for the rest, as in mtpFontManager `applyFontToDynamicTypes`), `CATEGORIES`
  (the twelve content size categories: `xs`, `s`, `m`, `l` Large = 1, `xl`,
  `xxl`, `xxxl`, `ax-m`, `ax-l`, `ax-xl`, `ax-xxl`, `ax-xxxl`; factors 0.82
  to 2), `weightById`, `styleById`, `categoryById`, `weightName`,
  `cleanWeight(id, fallback)`, `cleanCategory`, `defaultRole`, `cleanWeights`
  (the nine weights → a font id or `''` = the app font), `cleanRoles`
  (style → weight, the default weight for a bad value), `defaults()`,
  `clean(raw)` (a saved mapping or its JSON text → `{ app, category,
  weights, roles }`), `roleOf`, `resolve(styleId, mapping)` (the font of the
  style's weight, else the app font), `used` (the font ids the styles draw
  with, once each) and `scaledSize(styleId, categoryId)` (Large size ×
  factor, whole px, at least 1). FontCraft uses one factor per content size
  for every style (UIKit has its own sizes, which mtpFontManager takes from
  it). The dialog: `#af-app` (the app font: project, source font or backup),
  `#af-category` (content size), `#af-reset` (the defaults), `#af-weights`
  with a `.af-wrow` per weight (`.af-wname`, a `.af-wsel` with `App font` and
  the lanes), `#af-styles` with a `.af-srow` per style (`.af-sname`,
  `.af-smeta` `17 px · Regular`, a `.af-sweight` select and `.af-sample`
  drawn at the scaled size in the face of the resolved font), `#af-status`
  (`App font: … · Content size: … .`), `#af-close`. `renderAppFont`
  loads one `FontFace` (`FontCraftApp<N>`) per lane in use through
  `laneBytes`, keeps the faces of lanes still in use and deletes the others;
  the faces are deleted when the dialog closes. The mapping is saved in
  `fontcraft.appfont.v1` and read at start by `loadAppFont`; a lane that is
  no longer here falls back to the project or to the app font. Not from
  mtpFontManager: iOS system font swizzling, a navigation bar and bar button
  fonts, UIKit views (labels, buttons, text fields, text views), custom text
  styles from `DynamicFontRegistry`, plist files for the font declaration,
  and the iOS app or CocoaPods package.
- **Typestash pairing, compare views and four more themes (Build 19, from Typestash):**
  `js/pairing.js` (`FontCraftPairing`; View › `Pair fonts…`, `#pair-dialog`):
  `MIN` 2, `TITLE_SIZE` 40 (20–96), `BODY_SIZE` 18 (12–32), `TITLE` and `TEXT`
  (the starting heading and two-paragraph body text), `CONTRAST` (the body
  categories that go with a heading category: serif → sans; sans → serif or
  sans; display or script → sans or serif; mono → sans; other → sans or
  serif), `cleanCat`, `others` (the lanes that can be the other part), `pick`
  (the heading and body lanes; null when missing or the same), `suggest` (a
  body lane from the contrast pool when it is not empty, else any other lane;
  `rand` picks in the pool), `swap`, `ensure` (a usable pair from saved ids),
  `clampTitleSize`, `clampBodySize`. The dialog lanes are the compare lanes:
  this project, its source font (category from `Category.classify`) and up to
  three backups. The heading lane's category is known for the source font and
  for a project or backup of the same family as the source; without one, a
  sans body lane is preferred. `renderPair` loads two `FontFace`s
  (`FontCraftPair<N>`) from the shared `laneBytes` (bytes, codepoints and
  metrics of one lane, also used by Compare) and fills `#pair-preview`:
  `#pair-kicker`, `#pair-heading-sample` (heading face, heading size) and
  `#pair-para-sample` (body face, body size, paragraphs kept); the faces are
  deleted when the dialog closes. `js/compare.js` (`FontCraftCompare`): `VIEWS`
  (`cols`, `rows`, `overlay`), `cleanView`, `word` (first word of the sample,
  16 characters, `Handgloves` when empty), `METRICS` (`xHeight`, `capHeight`,
  `ascender`, `descender`, `width`), `metricsOf({ unitsPerEm, xHeight,
  capHeight, ascender, descender, meanWidth })` (fractions of the em, 3
  decimals, positive descender), `metricMax(items)`, `metricPct(value, max)`
  (whole percent, 4 % at least for a value above 0), `metricText`. The compare
  dialog has the view buttons `#cmp-view` (`.cmp-view-btn`) and the grid
  classes `cmp-view-cols` / `cmp-view-rows` / `cmp-view-overlay`. In `cols`
  each lane has a `.cmp-metrics` list of five `.cmp-metric` rows (name, bar
  `.cmp-bar i`, value `code`). In `overlay` the `renderCompareOverlay` legend
  `.cmp-legend` has a `.cmp-chip` per lane (colours `.cmp-k0` to `.cmp-k3`,
  `aria-pressed`, a click hides or shows the layer in `compare.hidden`) and the
  `.cmp-stage` stack holds the `.cmp-layer` spans on one baseline
  (`.cmp-baseline`). The average width of a project or backup is the mean
  advance of a to z, taking the source advance for a letter the project has
  not drawn yet. Appearance adds four themes with their CSS tokens and
  swatches: `github` GitHub Light, `tokyo` Tokyo Night, `catppuccin` Catppuccin
  Mocha, `rose-pine` Rosé Pine Dawn (12 themes with the eight of Build 11);
  `DARK_THEMES` in `js/app.js` sets the soft accent of the theme editor (`1f`
  on light themes, `26` on dark). Not from Typestash: `.zip` archive drops,
  housekeeping, saved pairings, type tester leading, tracking, colour swatches
  and OpenType feature switches, more than four overlay lanes, a multi-family
  library, and its server, search and accounts.
- **tuna-fonts collection, category and feature tools (Build 18, from tuna-fonts):**
  `js/collection.js` (`FontCraftCollection`): `MAX_FACES` 256,
  `isCollection`, `label`, `read` (all faces of a `ttcf` file: index, offset,
  outline kind, family, style, fullName, postScriptName, glyphCount, table
  tags; a broken face has `error`), `extract` (one face as a plain font: new
  sorted table directory, 4-byte aligned tables, table checksums and
  `head.checkSumAdjustment`). Import font…, Open… and a dropped file that
  starts with `ttcf` open `#ttc-dialog`: `#ttc-file`, `#ttc-list` with a
  `.ttc-row` per face (`.ttc-row-name`, `.ttc-row-meta`, `aria-pressed`,
  disabled when the face has an error), `#ttc-status` (`This collection holds
  N faces. Pick one to import.`), **Import face** `#ttc-import` and
  **Cancel** `#ttc-close`; the first readable face is picked; a click picks,
  a double-click or Import face cuts the face out and imports it with the
  file name `<file> · face N`. `js/category.js` (`FontCraftCategory`):
  `CATEGORIES` (`sans` Sans serif, `serif`, `script`, `display`, `mono`
  Monospace, `other` Other scripts), `SUBS` (serif: `oldstyle`,
  `transitional`, `modern`, `slab`; sans: `grotesque`, `humanist`,
  `geometric`, `rounded`), `classify({ family, panose, familyClass,
  codepages, unicode })` → `{ id, name, sub, subName }` with the rules of
  tuna-fonts' `categoria.rs` (other scripts by name or code pages; mono by
  PANOSE proportion 9 or name; display and script by PANOSE kind, class or
  name; serif or sans by PANOSE serif style, sFamilyClass, then name; else
  display; subcategory by name, sFamilyClass subclass, then PANOSE). Font
  properties adds two rows to the Source font table: **Category** (for
  example `Serif · Old style`) and **OpenType features** (the known GSUB
  feature tags in `FontInfo.FEATURES` order with their tag, `ss01`–`ss20`
  as `Stylistic sets (…)`, other tags as they are; the row is left out when
  there are none). `js/sfnt.js` reads sFamilyClass, the four ulUnicodeRange
  words and ulCodePageRange1 (OS/2) and the GSUB FeatureList tags
  (`opentypeFeatures`). Dropping a font or a project on the window shows
  `#drop-overlay` (`.drop-box`, `Drop a font or a FontCraft project to open
  it`) and opens the first dropped file through `openAnyFile`. Not from
  tuna-fonts: installing or removing fonts, the registry and recycle bin,
  watched folders, the tray, the Google Fonts catalog, `.zip`/`.7z`/`.rar`
  archives, OpenType feature switches and examples, a manual category, the
  sidebar categories, multi-select, `.ttc` writing, interface languages,
  sounds, motion and scale settings, the tour, updates and support.
- **ZFontManager organize and compare tools (Build 17, from ZFontManager):**
  `js/organize.js` (`FontCraftOrganize`): `KEY` `fontcraft.organize.v1`,
  `MAX_TAGS` 12, `TAG_LEN` 24, `NOTE_LEN` 1000, `FAMILY_LEN` 80, `cleanTag`,
  `tagsFrom`, `entry`, `blank`, `empty`, `clean`, `get`, `set`, `favorite`,
  `addTag`, `removeTag`, `setNote`, `merge`, `list`, `allTags`, `filter`,
  `toJSON`, `fromJSON`. View › Organize… opens `#organize-dialog`: the
  editor of this project's family (`#org-family`, **☆/★ Favorite**
  `#org-fav`, tag chips `#org-tags` with `.org-tag-x`, `#org-tag-input` +
  `#org-tag-add`, note `#org-note` saved on input, status `#org-status`),
  the list `#org-list` (`.org-row` with star, name, chips and note),
  `#org-search`, `#org-tag-filter`, `#org-fav-only`, **Export data**
  `#org-export` (`fontcraft-organize.json`) and **Import data…**
  `#org-import` (`#org-file`, merge: favorite of either, tags united, an
  imported note replaces the note when it is not empty, new families
  added). `js/compare.js` (`FontCraftCompare`): `MIN` 2, `MAX` 4,
  `MIN_SIZE` 12, `MAX_SIZE` 96, `DEFAULT_SIZE` 40, `clampSize`, `pick`,
  `enough`, `defaultPick`, `coverageNote`. View › Compare fonts… opens
  `#compare-dialog`: the lane checkboxes `#cmp-picks` (this project, the
  source font when connected, up to 3 backups), `#cmp-sample`, `#cmp-size`
  with `#cmp-size-out`, the lanes `#cmp-grid .cmp-lane` (name, sample in a
  `FontFace`, coverage note) and `#cmp-status`; fewer than 2 picks shows
  `Pick at least 2 fonts to compare (up to 4).`. Font properties adds a
  **Copy** button (`.prop-copy`) to the Family and PostScript name rows and
  the note `#prop-copy-note` (`Copied family: …`, `Copied postscript name:
  …`). Not from ZFontManager: installing or activating fonts, watched
  folders, the online catalog, variable axes, OpenType feature switches,
  collections, interface languages, sounds, motion and scale settings, the
  tour, the trash, bulk actions and the tray.
- **Font Manager metadata, licence and character map search tools (Build
  16, from Font Manager):** `js/fontinfo.js` (`FontCraftFontInfo`):
  `LICENCES` (13 ordered entries `{ id, name, url, words }`),
  `UNKNOWN` (`Unknown License`), `FAMILY_KINDS` (`Any`, `No Fit`, `Text and
  Display`, `Script`, `Decorative`, `Pictorial`), `firstUrl(text)`,
  `licenceType(licence, copyright, url)` → null (all three empty) or
  `{ id, name, url }`, `embedding(fsType)` → `Installable embedding`,
  `Restricted license embedding`, `Preview & print embedding` or `Editable
  embedding`, with `; no subsetting` (preview and editable levels) and
  `; bitmap embedding only` when those bits are set (the least restrictive
  bit wins), and `familyKind(panose)` → the name of the first PANOSE byte.
  `js/sfnt.js` reads name IDs 0, 8, 10, 11, 12 and 14, and the OS/2 table:
  `fsType` (offset 8), `panose` (10 bytes at offset 32) and `vendorId`
  (`achVendID`, 4 characters at offset 58); `SfntFont` gains `copyright`,
  `description`, `vendor`, `vendorUrl`, `designerUrl`, `licenceUrl`, `fsType`,
  `panose` and `vendorId`. The Project table of `#properties-dialog` adds a
  **Licence type** row (after Licence); the Source font table lists Designer
  URL, Vendor, Licence type, Licence URL, Copyright and Description when
  present, Outlines, Embedding and `Family kind` (`Text and Display (PANOSE
  2 0 0 0 0 0 0 0 0 0)`, always when the font has PANOSE data), Glyphs, Units
  per em, File size and Tables. `js/cmfind.js` (`FontCraftCharmapFind`):
  `parse(raw)` → `{ text, kind: 'empty' | 'code' | 'character' | 'name' |
  'none', cp, name }`, `matches(cp, parsed, nameOf)`, `filter(cps, raw,
  nameOf)` → `{ parsed, cps }`, `status(raw, count, where)` →
  `Search "0410": 1 character.`, `Search "uni04" in Russian: 32 characters.`
  or `No character matches "zzz".`. The Character map has the **Find** field
  `#cm-search` in `.cm-controls` and the status line `#cm-status` under the
  grid; Enter copies and picks the first match; search applies on top of the
  language list and `#cm-count` keeps the language counts (the grid uses the
  found list; the count keeps the language pool). Not from Font Manager:
  installing, activating or removing fonts, watched folders, the Google Fonts
  catalog, collections, sources, substitutions, desktop settings, the
  orthography data files and the Unicode name table.
- **Start screen (Build 7):** opens on the first visit (no saved project in
  this browser) and from File › Start screen…. Cards for a **blank font** and
  the starter sets **Caps first** (A–Z + space), **Lowercase** (a–z + space)
  and **Numbers** (0–9, + - = . , : / + space), plus **Open a project or
  font file…**, **Import from Craft Fonts…**, **Browse the font library…**
  and a short first-steps list. A
  starter set makes a project with only those glyphs (plus `.notdef`);
  `+ Character` adds more. Replacing a changed project asks first.

## 5. Tools

Built in Builds 2–10 (marked ✓); the rest come in later builds.

1. ✓ **Select / move:** click a point and drag it; Delete removes it.
2. ✓ **Pen:** click adds an on-curve point; drag pulls an off-curve handle
   after that point; click the first point (or Enter) closes the contour;
   Esc drops the shape being drawn.
3. ✓ **Shape:** rectangle and ellipse, dragged on the canvas.
4. ✓ **Eraser:** click a point to remove it, or click inside a shape to
   remove the whole contour.
5. ✓ **Import fonts (Build 3; `.woff`/`.woff2` in Build 8):** `.ttf` and
   `.otf` (TrueType `glyf` and CFF), plus `.woff` and `.woff2` web fonts
   (unpacked to plain tables first: zlib for WOFF, the vendored Brotli
   decoder for WOFF2; a WOFF2 that uses the WOFF2 transforms for `glyf`,
   `loca`, `hmtx` or another table is refused with a clear note).
   Everything opens in vector mode: TrueType nodes stay exact; CFF cubics
   become quadratic vector nodes within 0.25 font unit. Imported glyphs use
   the same tools as drawn glyphs, layer by layer on the source font.
6. ✓ **Reverse outline (Build 3):** reverse the picked contour, or the only
   contour; TTF export also fixes a lone counter-clockwise outline.
7. ✓ **Remove overlap (Build 3):** the plugin polygon clipper (PluginsCraft
   `include/craft-polyclip.js`, polygon-clipping 0.15.7, MIT, vendored in
   `js/vendor/`) unions overlapping shapes and cuts holes; curves flatten only
   for the clip at 0.15 unit and the result is vector nodes again.
8. ✓ **Import a picture and Image Trace (Build 5, from VectorCraft):** load
   a PNG/JPG/WebP/GIF/SVG/BMP drawing as a dimmed guide behind the picked
   character (fitted from the baseline to the cap height across the advance
   width; a guide only, session only). Image Trace turns the black and white
   shape into vector outlines: six presets with VectorCraft's values
   (Default, Black and White Logo, Sketched Art, Silhouettes, Line Art,
   Technical Drawing), Threshold 0–255, Paths 0–100, Corners 0–100, Noise
   1–100 px, Snap curves to lines, live preview and counts. Trace replaces the
   character's outlines as one undo step; outer shapes clockwise, holes
   counter-clockwise. White is left out: a glyph is one colour, so colour and
   grayscale trace are not offered.
9. ✓ **Curve and point tools (Build 5, from VectorCraft):** Curve (`C`) places
   smooth points through clicks; Add point (`+`) splits a line or curve
   without a shape change; Delete point (`−`) removes a point (a corner takes
   its handles); Convert (`Shift+C`) switches an on-curve point between corner
   and smooth (mirrored handles); handle lines are drawn. **Simplify** removes
   extra points without adding nodes; **Flip H / Flip V** and **Rotate 90°**
   move the outline; outer contours stay clockwise.
10. ✓ **Pathfinder booleans (Build 5):** Subtract, Intersect, Exclude and
    Remove overlap (Unite) with the plugin polygon clipper; curves flatten
    only for the clip at 0.15 unit. Subtract cuts the picked contour, or the
    last one, out of the others.
11. ✓ **Glyph copy (Build 5, from ABDCraft):** Character, Code Point, HTML
    Entity (ABDCraft's named references, else `&#x…;`), Glyph Name. ABDCraft's
    named HTML entities are taken as a list.
12. **Metrics:** advance width, family, designer and licence edit now; sliders
    that move the metric lines for the whole font come later.
13. ✓ **Spacing and kerning (Build 6):** a strip of glyphs to set advances
    by eye and pairs by dragging the gap between two glyphs; a pair list
    with value fields, remove and add. Pairs are saved in the project
    (`kerning`) and written to the font as a `kern` table.
14. ✓ **Undo / redo:** one step per action (120 steps). Export never touches
    the project.
15. ✓ **Zoom and pan (Build 4):** 25%–800% in 25% steps from the bottom bar,
    the View menu or `Ctrl+=` / `Ctrl+−`; `F` / `Ctrl+0`, the percent readout
    or Fit returns to 100%; `Ctrl+wheel` zooms at the pointer; wheel and
    `Shift+wheel` pan; `Space`+drag or middle drag pans. Zoom is saved with
    the UI marks; pan resets on a new character.
16. ✓ **Keyboard shortcuts (Build 4):** Help › Keyboard shortcuts (`?`) lists
    every key.
17. ✓ **Start screen and starter sets (Build 7):** blank font, or a starter
    set of characters (Caps first, Lowercase, Numbers) to begin with.
18. ✓ **Send to Craft Fonts (Build 7):** the Craft Fonts store path for this
    system with a copy button, the font files as downloads, and a ZIP package
    (TTF, WOFF2, `fonts.css`, `README.txt`) for `xoxide101/craft-fonts`.
19. ✓ **OpenType `GPOS` kerning (Build 8):** an OpenType `kern` feature
    (PairPos, XAdvance; pair classes via format 2 when smaller, else format
    1) next to the legacy `kern` table.
20. ✓ **Auto-spacing help (Build 8):** side-bearing presets (tight, normal,
    loose), an equal-spacing pass, and "copy advance from the source font".
21. ✓ **Import `.woff` and `.woff2` (Build 8):** WOFF 1.0 and plain-table
    WOFF2 open like `.ttf`; transformed WOFF2 files are refused with a
    message that names the table.
22. ✓ **Font and emoji library (Build 9, from RipperHybrid FontCraft):**
    tabs Fonts and Emojis with preview cards from FontLib; Import opens a
    font in vector mode; an emoji pack downloads as a file. Pick a file on
    the computer as the offline way in.
23. ✓ **Library sources and downloads (Build 9):** Auto source (FontLib,
    then mirrors in priority order) or a custom JSON URL, saved in this
    browser; streamed progress on the card, Cancel, closing the dialog to
    stop, a 25 s stall timer, a 15 s connect limit, size and SHA-256 checks.
24. ✓ **Transform (Build 10, from FontForge):** scale, rotate, skew and move
    the outlines of the picked glyph or of all outlined glyphs in the
    project, around the baseline origin or the glyph centre; whole units;
    a mirror keeps the winding; the advance width scales with the X scale
    when asked; a result past ±16384 units is refused.
25. ✓ **Outline checks and fixes (Build 10, from FontForge):** Add extrema,
    Cleanup glyph, Correct direction, and Validate font with a problem list,
    per-glyph Fix and Fix all (direction, curve extremes, zero-length
    pieces; crossing outlines are named for a hand fix).
26. ✓ **Snap, Handle and Outlines (Build 11, from Shift):** snapping to the
    metric lines and other on-curve points with guides and a halo; the Handle
    block for the angle and length of a picked control point; the Outlines
    block with direction and per-outline Reverse; Copy / Paste outline
    between glyphs.
27. ✓ **Languages and Appearance (Build 11, from Shift):** 22 languages with
    required characters, missing chips and Generate (empty glyphs, one undo
    step); eight colour themes (System, Light, Dark, Solarized Light,
    Dracula, Nord, Gruvbox, One Dark) for the app and the canvas.
28. ✓ **Command palette, specimen sheet, character map and theme extras
    (Build 12, from ZFontManager):** `Ctrl+K` palette over every command and
    theme with disabled commands skipped; a specimen sheet PNG (`Export
    specimen…`); a character map drawn in the font with click-to-copy and a
    size slider; an accent colour and interface font on top of the theme.
29. ✓ **Font categories, Font properties dialog and character map language
    filter (Build 13, from Font Manager):** the inspector shows Weight,
    Width, Slant and Spacing with a note; View › Font properties… shows the
    project, the categories and the source font metadata; the character map
    filters by the 22 languages of FontCraft and counts the characters the
    font has and misses.
30. ✓ **Preview presets, Scripts coverage and glyph details (Build 14, from
    Typestash):** preset buttons and a Script list in Preview with a note of
    how much of the sample the font has; twelve scripts with counts, bars
    and Complete / Partial / None in the Languages dialog; a click in the
    character map copies the character and shows its glyph details.
31. ✓ **Project backups, preflight checks and copying characters from the
    source (Build 15, from FontWizard):** File › Backups… keeps up to three
    copies of the project in this browser, restores one as a single undo
    step and deletes one; the Checks section of Font properties lists six
    checks with ok / note / warn states and a summary; the Source font
    block copies the source glyphs into the project (all or the Latin range
    U+0020–U+2E7F, with a replace option) in one undo step.
32. ✓ **Licence type, extra source font facts and character map search
    (Build 16, from Font Manager):** Font properties names the licence type
    of the project and the source font; the Source font table lists Designer
    URL, Vendor, Licence URL, Copyright, Description, Embedding (OS/2
    `fsType`) and Family kind (PANOSE) from the font file; the Character map
    has a Find field for a character, a code point in decimal or hex, or a
    glyph name, with a status line and Enter to copy and pick the first
    match.
33. ✓ **Organize, compare fonts and copy names (Build 17, from ZFontManager):**
    tags, a favorite star and notes on each family in this browser, with
    search, tag and favorites filters and Export / Import data; a compare
    view of two to four fonts (this project, its source font, backups) with
    one sample text, a size slider and a coverage note per lane; Copy
    buttons for the Family and PostScript names in Font properties.
34. ✓ **Font collections, category and GSUB features (Build 18, from tuna-fonts):**
    `.ttc` / `.otc` collections open a face list to import one face (Import
    face, double-click, Cancel; broken faces disabled, clear messages for bad
    files); Font properties names the source font's category (`Serif · Old
    style`) and its OpenType features from GSUB (`Small caps (smcp), …`);
    dropping a font or a project on the window opens it.
35. ✓ **Pairing, compare views, metrics and four more themes (Build 19, from Typestash):**
    View › Pair fonts… sets a heading font with a body font from the compare
    lanes, with heading and body text, sizes, Suggest for a contrasting
    category and Swap roles; the compare dialog has Side by side, Rows and
    Overlay views and metric bars (x-height, cap height, ascender, descender,
    average width as fractions of the em); Appearance lists 12 themes with
    GitHub Light, Tokyo Night, Catppuccin Mocha and Rosé Pine Dawn.
36. ✓ **App font, weights and text styles (Build 20, from mtpFontManager):**
    View › App font… sets the font for the whole app, a font for each of the
    nine weights (Ultra Light to Black; no font falls back to the app font),
    a weight for each of the eleven text styles (Headline Semibold and the
    rest Regular at start), and shows every style at its size for the twelve
    Dynamic Type content sizes (Extra Small to Accessibility Extra Extra
    Extra Large).
37. ✓ **yunatype QuickLook (Build 21, from yunatype):** View › QuickLook…
    shows one font large, with sample text and presets, a size slider, the
    weights of its family, the character set with codes and its details;
    ↑↓ moves through the fonts (this project, its source font and
    backups) and ←→ through the weights.

38. ✓ **UFO packages (Build 22, from FontForge):** ribbon **UFO** and
    File › Export UFO (.zip) write a UFO 3 package (`<family>.ufo.zip`):
    `metainfo.plist`, `fontinfo.plist`, `layercontents.plist`, `lib.plist`,
    `glyphs/contents.plist`, one `glyphs/<name>.glif` per glyph and
    `kerning.plist`, all under `<family>.ufo/` in a stored zip; for a
    source-backed project the package gets the source font's glyphs too (the
    project glyphs and the source glyphs the project does not change, up to
    4,096). File ›
    Open… reads a UFO zip (stored or deflate, UFO 1 to 3, root or `.ufo/`
    folder) as the project: code points, outlines (cubic `curve` segments
    become two quadratic segments) and kerning; glyphs without a Unicode
    value and components are skipped and counted.

39. ✓ **Direct editing, grid, hi-res canvas and built-in fonts (Build 23):** in
    Select, a click picks a point or a shape (its inside or the diamond anchor
    at the centre of its bounding box); a picked shape shows an accent wash,
    a dashed outline and a `picked` Outlines row, and dragging its anchor or
    inside moves every point of it in one undo step. A smooth on-curve point
    takes both handles with it when dragged; a handle of a smooth point turns
    its opposite handle around the anchor and keeps that handle's length;
    corners move alone. View › Grid reference (`G`) shows a faint font-unit
    grid behind the outlines: `View.gridStep` gives 16 to 32 rows in the em
    (50 units for 1000 upm, 128 for 2048) and a strong line every 4 steps;
    the setting is saved (`grid`). The canvas backing store is CSS size ×
    devicePixelRatio (up to 3×), 1 px lines snap to whole device pixels and
    the canvas redraws on a pixel density or frame size change. File ›
    Default fonts… lists the built-in Hack styles (Regular, Bold, Italic,
    Bold Italic; TrueType, 2048 upm; MIT; `source-foundry/Hack` at `a737c12`;
    bytes in `js/builtin/`, loaded on demand, no network link): **Load**
    imports one as an editable project, **Reference** draws a faint ghost of
    the picked character behind the canvas (saved as `ref`), and **Try**
    opens QuickLook on the font; QuickLook lists the built-in fonts too.

40. ✓ **The whole Unicode range and Image to font (Build 24):** fonts are
    Unicode: any code point from U+0000 to U+10FFFF works, in every plane.
    `js/unicode.js` reads a character, `U+2701`, `0x2701`, `2701`, `uni2701`,
    `u1F600`, `#9985`, `&#x2701;`, and lists and ranges (`U+2701–U+2703`,
    `U+2700-U+27BF`, `U+2700..U+27BF`, a range up to 20,000 code points);
    `BLOCKS` lists 19 symbol blocks (Arrows to Legacy computing, Dingbats,
    Emoticons, Private use and more) as chips. Edit › Add characters… (and
    **+ Character**) adds the new code points as empty glyphs in one undo
    step, up to 4,096 glyphs (`Model.LIMITS.glyphs`), and reports what it
    could not read, what is already in the font and the free slots. Glyph
    names are `uniXXXX` in the BMP and `uXXXXX` above it (`u1F600`); an old
    `uni1F600` project loads as `u1F600`. TrueType writes a format 12 `cmap`
    when a code point is above U+FFFF; UFO writes `<unicode hex="1F600"/>`
    and `u1F600.glif`. File › Image to font… (`js/imgfont.js`,
    `#imgfont-dialog`) turns pictures into glyph outlines through
    `Trace.trace` with the Image Trace placement and preset: one picture for
    each character (the character from the file name — a single character,
    `2701.png`, `U+2701.png`, `0x2701.png`, `uni2701.png`, `u1F600.png` — or
    typed in the row) or one sheet cut into rows × columns cells (1 to 64
    each) from a first character, row by row, over the surrogate gap. The
    plan states each picture (new, empty glyph filled, replaced when Replace
    is on, kept, same character twice, no character, font full); Convert
    traces every writable picture, writes the glyphs in one undo step, picks
    the first and flashes what was made and left out.
    Build 25: the same dialog opens from an **Image to font…** button in the
    Characters ribbon group (next to Import picture…), from the start screen's
    button row, and from File › Image to font…; the Picture and Image Trace
    panel names it.

41. ✓ **Clearer chrome (Build 26):** the character list headings show the labels as written — `A–Z`, `a–z`, `0–9`, `Punctuation`, `More in this font (N)` — with no uppercase transform, so the lowercase group no longer reads `A–Z`. The top-right badge shows the build number (`FontCraft v1 · Build 26`) like the bottom bar and the About dialog, not the revision. The top-right pill reads **Works offline** (it means the app needs no internet link) and uses muted text on the panel color with a thin border, not the accent pink.

## 6. Export

- **UFO package (Build 22, built):** `js/ufo.js` writes the plists and
  GLIF format 2 files of UFO 3 and zips them stored (the folder at the root
  of the zip); closed contours use `line`, `qcurve` and `offcurve` points and
  no `move` point. A source-backed project exports the whole font: the
  project glyphs and then each source glyph the project has no glyph for (at
  most 4,096 from the source). Reading accepts stored and deflate zips (`js/zip.js`
  `readZip` and `inflateRaw`, RFC 1951), UFO 1 to 3 and a `.ufo/` folder
  around the files. A component or a glyph without a Unicode value is not
  imported; a cubic GLIF segment is split at its middle into two quadratic
  segments. Not built: layers, hinting, components, SFD, SVG, BDF, CFF and
  Multiple Master export.
- **`.ttf` (Build 3, built):** TrueType file written in the page. Tables:
  `head`, `hhea`, `maxp`, `OS/2`, `hmtx`, `cmap` (format 4 and/or format 12),
  `loca`, `glyf`, `name` (including designer and licence), `post`, and `kern`
  (Build 6) when the project has kerning pairs. Quadratic contours map
  straight from the model; unchanged source-font glyphs are copied raw; CFF
  source glyphs are converted to quadratic contours. The notes are in
  [TTF-PLAN.md](TTF-PLAN.md).
- **`kern` table (Build 6, built):** version 0, one horizontal format 0
  subtable; pairs sorted by glyph id; pairs with the value 0 and pairs whose
glyphs are not in the font are skipped. No table when there are no pairs.
- **`GPOS` table (Build 8, built):** version 1.0; ScriptList with `DFLT`
  and `latn` (default LangSys), FeatureList with one `kern` feature,
  LookupList with one lookup type 2 (PairPos), valueFormat1 = XAdvance
  (0x0004), valueFormat2 = 0. The subtable is class-based **PairPos format
  2** (left glyphs with the same row of values share a class, right glyphs
  with the same column share a class; header, value matrix, then coverage and
  ClassDef format 2 ranges) when it is not larger than format 1 (pairs), and
  **PairPos format 1** otherwise. The same pairs are written to `kern` and
  `GPOS`; both are 12-table exports with kerning.
- **Check:** load the bytes with the browser's `FontFace` API (`face.load()`).
  The status line shows `Font check: pass` or the failure. A font that cannot
  load is not done. TTF, WOFF and WOFF2 all go through this check.
- **`.woff` (Build 6, built):** the same tables in a WOFF 1.0 container;
  zlib per table through `CompressionStream('deflate')` (a table that does
  not get smaller is stored as it is).
- **`.woff2` (Build 6, built):** WOFF2 container with the 63 known tags,
  UIntBase128 lengths, null transforms (`glyf` and `loca` version 3, others
  version 0) and one Brotli stream of all tables, padded to 4 bytes. The
  Brotli encoder is `js/vendor/brotli-encode.js` (npm `brotli` 1.3.3, MIT,
  about 707 KB; one classic script, no network). This closes open question 3.
- **Export text:** the status line names the Craft Fonts store as the place
  for the Craft apps: "Craft Fonts" on macOS and Windows, "craft-fonts" under
  `XDG_DATA_HOME` on Linux.
- **Font package for the Craft apps (Build 7, built):** **Send to Craft
  Fonts…** writes `<family>.zip` with one folder holding `<family>.ttf`,
  `<family>.woff2`, `fonts.css` (a `@font-face` rule with the TTF and WOFF2
  sources) and `README.txt` (files, sizes, the three store paths and where to
  put them), and shows the Craft Fonts store path with a copy button. The
  page cannot write into the store folder or push to GitHub; the user uploads
  the ZIP to `xoxide101/craft-fonts` or copies the files into the store.

## 7. Rules

- No glyph, contour or value changes without the user's action.
- One action = one undo step.
- Export and save never change the project.
- The project stays in this browser unless the user exports or saves it.
- `index.html` must keep working offline by double-click.
- Keep `build.json`, `VERSION` and the `?v=` marks in step.

## 8. Build plan (short)

| Build | What it adds | Done when |
| --- | --- | --- |
| **1** | Repo, docs, plan, font model, studio shell | Live site shows Build 1; 15 tests pass |
| **2** | Canvas drawing: pen, nodes, shapes, eraser; pick/move; undo/redo; autosave; Save/Open `.fontcraft.json` | A glyph outline can be drawn, saved and reopened |
| **3** | `.ttf` export with `FontFace` check; TTF/OTF import with source-backed vector editing; Craft Fonts catalog (7 files of `craft-fonts`); designer and licence; Reverse outline; Remove overlap with the plugin clipper | A real font imports, edits on the canvas and exports to a `.ttf` that passes the browser's `FontFace` load |
| **4** | Desktop chrome: menu bar (File, Edit, View, Tools, Help), ribbon undo/redo arrows, status line under the ribbon, bottom bar with glyph readout and scale (zoom, Fit), canvas zoom and pan, shortcuts and About dialogs | The studio has the usual menu, ribbon, status line and zoom controls; a real glyph zooms and pans on the canvas |
| **5** | Image and curve tools from VectorCraft: picture guide, Image Trace (6 presets, Threshold, Paths, Corners, Noise, Snap, live preview), Curve tool, Add / Convert / Delete point, handle lines, Simplify, Pathfinder (Subtract, Intersect, Exclude, Unite), Flip H/V, Rotate 90°. Glyph tools from ABDCraft: cell size, cell copy menu, Preview dialog (Tester, Waterfall, Compare, Guides) | A picture traces to glyph outlines; points can be added, converted and deleted; shapes subtract, intersect and exclude; a glyph copies as character, code point, HTML entity or name; the Preview dialog shows the font in Tester, Waterfall and Compare |
| **6** | `.woff` and `.woff2` export; spacing and kerning tools (`kern` table); the Craft Fonts store named in the export text | Spacing and kerning can be set by dragging in the sample strip; a `.woff` and a `.woff2` export pass the browser's `FontFace` load with kerning pairs in the file |
| **7** | Start screen and starter sets; Send to Craft Fonts (store path + ZIP package); `AGENTS.md` | A new user sees a start screen, can begin from a starter set, and can send the font to the Craft Fonts store or download a package for `craft-fonts` |
| **8** | OpenType `GPOS` kerning with pair classes next to `kern`; auto-spacing help (side-bearing presets, equal sides, copy advance from the source); import of `.woff` and `.woff2` | A font with kerning exports a `GPOS` `kern` feature that fontTools and OTS read with the same values as `kern`; the Spacing dialog sets side bearings in one press; a `.woff` and a plain-table `.woff2` import with all glyphs |
| **9** | Font and emoji library from the FontCraft app for Android (RipperHybrid/FontCraft): FontLib fonts and emoji packs with previews, import and download with progress and cancel, mirrors, a custom library URL, a local file pick | The library dialog lists the 45 FontLib fonts and 12 emoji packs with previews; Import opens a font in the studio; a download shows progress and stops on Cancel; a custom URL and the Auto fallback both load |
| **10** | Element tools from FontForge: Transform (scale, rotate, skew, move; picked glyph or all; origin or centre; advance scaling), Add extrema, Cleanup glyph, Correct direction, Validate font with Fix and Fix all | A test project with a missing extreme, a repeated point with the wrong direction and a bowtie lists the right problems; Add extrema adds the top point and keeps the shape; Fix and Fix all clear the fixable problems, one undo step each; Transform gives the stated coordinates and advance width; the dialogs fit at 600×900 |
| **11** | Shift-style studio tools from Shift: Snap to metrics and points with guides, Handle block (angle and length), Outlines list with direction and Reverse, Copy / Paste outline, Languages coverage with Generate, Appearance themes (System, Light, Dark, Solarized Light, Dracula, Nord, Gruvbox, One Dark) | A test project passes the snap, handle, outline, clipboard, language and theme checks in the VM; the page still opens offline; 168 tests pass |
| **12** | Font manager studio tools from ZFontManager (`TheHolyOneZ/ZFontManager`): command palette (`Ctrl+K`, ranked filter, disabled commands skipped), specimen sheet PNG export (alphabet, sizes, sample text, facts), character map in the project font with click-to-copy and a size slider, accent colour and interface font on top of the theme | A test project passes the palette, specimen PNG, character map and appearance checks in the VM; the page still opens offline; 184 tests pass |
| **13** | Font manager utility tools from Font Manager (`FontManager/font-manager`): automatic Categories (Weight, Width, Slant, Spacing) in the inspector, read-only Font properties dialog (project, categories, source font), character map language filter (22 languages with have / total counts) | A test project passes the Categories, Properties and character map language checks in the VM; the page still opens offline; 192 tests pass |
| **14** | Typestash library tools from Typestash (`jatinkrmalik/typestash`): preview presets (Pangram, Alphabet, Numbers, Punctuation) with a Script list and a have / total note, the Scripts coverage list in the Languages dialog (12 writing systems, Complete / Partial / None), glyph details in the character map | A test project passes the preview preset, Scripts and glyph detail checks in the VM; the page still opens offline; 200 tests pass |
| **15** | Font set tools from FontWizard (`karnyadavdev/FontWizard`): project Backups (3 kept in this browser, restore as one undo step, delete), preflight Checks in Font properties (Names, Designer and licence, Outlines, Kerning, Source font, Project size, with a summary), and Copy characters from the source font (all or the Latin range U+0020–U+2E7F, replace option, one undo step) | A test project and a source TTF pass the backup, preflight and source copy checks in the VM; the page still opens offline; 218 tests pass |
| **16** | Font Manager metadata, licence and character map search tools from Font Manager (`FontManager/font-manager`): licence type of the project and the source font in Font properties, extra source font facts from the font file (name records, OS/2 fsType embedding bits, PANOSE family kind), and the Find field of the character map (decimal and hex code points, single character, glyph name; Enter copies and picks; works with the language filter) | A test project and a source TTF with extra records pass the licence, source fact and character map search checks in the VM; the page still opens offline; 235 tests pass |
| **17** | ZFontManager organize and compare tools from ZFontManager (`TheHolyOneZ/ZFontManager`): tags, favorite star and notes on each family with Export / Import data (`fontcraft.organize.v1`, `fontcraft-organize.json`); a compare view of two to four fonts (project, source font, backups) with sample text, size slider and coverage note per lane; Copy buttons for the Family and PostScript names in Font properties | A test project, source TTF and 3 backups pass the organizer, compare and name copy checks in the VM; the page still opens offline; 251 tests pass |

| 18 | Font collection, category and feature tools from tuna-fonts (`atunfrito/tuna-fonts`): `.ttc` / `.otc` collections opened face by face (face list, Import face, broken faces disabled), the automatic category and the OpenType feature tags (GSUB) of the source font in Font properties, and dropping a font or a project on the window to open it | A test collection (`.ttc`), broken and empty collections, dropped files and a source face pass the collection, category, feature and drop checks in the VM; the page still opens offline; 271 tests pass |
| 19 | Typestash pairing and compare views (`jatinkrmalik/typestash`): heading and body font pairing with Suggest and Swap roles (`js/pairing.js`, `#pair-dialog`), compare Rows and Overlay views with metric bars (`js/compare.js`), and four more themes (GitHub Light, Tokyo Night, Catppuccin Mocha, Rosé Pine Dawn) | A pairing preview with your own text, the three compare views and the 12 themes pass the VM checks; 285 tests pass |
| 20 | mtpFontManager app font, weights and text styles (`MostafaTaghipour/mtpFontManager`): View › App font… sets one font for the whole app, a font for each of the nine weights, a weight for each of the eleven text styles, and the twelve Dynamic Type content sizes (`js/appfont.js`, `#appfont-dialog`, `fontcraft.appfont.v1`) | The app font dialog passes the VM checks at 1280×800 and 600×900; 295 tests pass |
| 21 | yunatype QuickLook (`yunatype/yunatype`): View › QuickLook… shows one font large, with sample text and presets, the weights of the family, the character set and details (`js/quicklook.js`, `#quicklook-dialog`) | The QuickLook dialog passes the VM checks at 1280×800 and 600×900; 306 tests pass |
| **22** (this build) | UFO (Unified Font Object) packages from FontForge (`fontforge/fontforge`, Edit Many Formats: UFO; UFO 3 specification): export as `.ufo.zip` with read-back check, import of stored and deflate UFO zips (UFO 1 to 3), cubic to quadratic curves, `Zip.readZip` and `Zip.inflateRaw` (`js/ufo.js`, `js/zip.js`) | The export, deflate import and round trip pass the VM checks at 1280×800 and 600×900 and offline; the page still opens offline; 319 tests pass |

## 9. Open questions

1. **ABDCraft:** closed — it is `storytold/fontcraft`; see §2. Still open:
   should FontCraft also manage and preview installed fonts like that app (item
   4), or only create new ones?
2. **Outlines:** import reads TrueType and CFF (cubics become quadratic
   nodes within 0.25 unit); export writes TrueType only. Writing CFF/`.otf`
   stays open — add it only if a later build needs it.
3. **WOFF2:** closed in Build 6 — npm `brotli` 1.3.3 (MIT, JavaScript port) is
   vendored as `js/vendor/brotli-encode.js`, about 707 KB in one classic
   script. Build 8 uses the decoder in the same bundle for `.woff2` import.
   **Open:** reading `.woff2` files that use the WOFF2 transforms (transformed
   `glyf`/`loca`, `hmtx`), which most other tools write, and writing
   transformed `glyf`/`loca` for smaller exports. Both wait for a later build;
   for now FontCraft opens its own plain-table WOFF2 files and asks for `.ttf`
   otherwise.
4. **Font library:** closed in part in Build 9 — FontCraft now has a reading
   side: the FontLib library of the FontCraft app for Android (fonts and emoji
   packs, previews, downloads, mirrors, a custom source). It does not install
   fonts into the operating system, and it cannot edit a colour emoji font.
   More library sources (for example `xoxide101/craft-fonts` as a JSON
   library) can be added by a custom URL or a new entry in `js/fontlib.js`.
5. **Craft apps:** closed in Build 7 — the page cannot write to the store
   folder or push to GitHub, so **Send to Craft Fonts…** does both routes: it
   shows the Craft Fonts store path (with a copy button and the font files as
   downloads) and writes a ZIP package (TTF, WOFF2, `fonts.css`, `README.txt`)
   that the user uploads to `xoxide101/craft-fonts`.
6. **Images to trace:** closed in Build 5 — the picture stays for the session
   only and is never saved in the project file (embed it later only if users
   ask for it).
7. **Contour direction:** closed in Build 3 for a lone outline (reversed on
   export), extended in Build 10 — **Element › Correct direction** and
   **Validate font…** fix outer outlines and holes in the project, and
   Reverse outline changes one outline by hand. **Font store growth:**
   imported source fonts stay in IndexedDB (`fontcraft` → `sources`); add a
   cache-size readout and cleanup in a later build.
