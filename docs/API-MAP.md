# FontCraft — API map

Last update: December 24, 2026 (Build 18).

FontCraft keeps the font project in one plain object and loads its scripts as
classic UMD-style files: in the browser each sets a `window.FontCraft*`
global; in Node `require('./js/…')` returns the same API.

| File | Browser global | Node |
| --- | --- | --- |
| `js/model.js` | `window.FontCraftModel` | `require('./js/model.js')` |
| `js/sfnt.js` | `window.FontCraftSfnt` | `require('./js/sfnt.js')` |
| `js/ttf.js` | `window.FontCraftTTF` | `require('./js/ttf.js')` |
| `js/vector.js` | `window.FontCraftVector` | `require('./js/vector.js')` |
| `js/curve.js` | `window.FontCraftCurve` | `require('./js/curve.js')` |
| `js/trace.js` | `window.FontCraftTrace` | `require('./js/trace.js')` |
| `js/vendor/craft-polyclip.js` | `window.polygonClipping` | `require('./js/vendor/craft-polyclip.js')` |
| `js/craft-fonts.js` | `window.FontCraftCatalog` | `require('./js/craft-fonts.js')` |
| `js/view.js` | `window.FontCraftView` | `require('./js/view.js')` |
| `js/woff.js` | `window.FontCraftWOFF` | `require('./js/woff.js')` |
| `js/spacing.js` | `window.FontCraftSpacing` | `require('./js/spacing.js')` |
| `js/zip.js` | `window.FontCraftZip` | `require('./js/zip.js')` |
| `js/ufo.js` | `window.FontCraftUFO` | `require('./js/ufo.js')` |
| `js/starter.js` | `window.FontCraftStarter` | `require('./js/starter.js')` |
| `js/send.js` | `window.FontCraftSend` | `require('./js/send.js')` |
| `js/fontlib.js` | `window.FontCraftLibrary` | `require('./js/fontlib.js')` |
| `js/clean.js` | `window.FontCraftClean` | `require('./js/clean.js')` |
| `js/snap.js` | `window.FontCraftSnap` | `require('./js/snap.js')` |
| `js/langs.js` | `window.FontCraftLangs` | `require('./js/langs.js')` |
| `js/classify.js` | `window.FontCraftClassify` | `require('./js/classify.js')` |
| `js/scripts.js` | `window.FontCraftScripts` | `require('./js/scripts.js')` |
| `js/backup.js` | `window.FontCraftBackup` | `require('./js/backup.js')` |
| `js/preflight.js` | `window.FontCraftPreflight` | `require('./js/preflight.js')` |
| `js/sourcecopy.js` | `window.FontCraftSourceCopy` | `require('./js/sourcecopy.js')` |
| `js/fontinfo.js` | `window.FontCraftFontInfo` | `require('./js/fontinfo.js')` |
| `js/cmfind.js` | `window.FontCraftCharmapFind` | `require('./js/cmfind.js')` |
| `js/organize.js` | `window.FontCraftOrganize` | `require('./js/organize.js')` |
| `js/compare.js` | `window.FontCraftCompare` | `require('./js/compare.js')` |
| `js/palette.js` | `window.FontCraftPalette` | `require('./js/palette.js')` |
| `js/specimen.js` | `window.FontCraftSpecimen` | `require('./js/specimen.js')` |
| `js/style.js` | `window.FontCraftStyle` | `require('./js/style.js')` |
| `js/vendor/brotli-encode.js` | `window.FontCraftBrotli`, `window.FontCraftBrotliDecode` (browser only) | — |
| `js/app.js` | the studio (no global) | — |

Script order in `index.html`: model, sfnt, ttf, vendor/craft-polyclip, vector,
curve, trace, craft-fonts, view, vendor/brotli-encode, woff, spacing, zip,
starter, send, fontlib, clean, snap, langs, palette, specimen, style,
classify, scripts, backup, preflight, sourcecopy, fontinfo, cmfind, organize, compare, app.

## `js/model.js`

### Constants

| Name | Value | Meaning |
| --- | --- | --- |
| `FORMAT` | `'fontcraft.font'` | Project file marker |
| `FORMAT_VERSION` | `1` | Shape of the project object |
| `UNITS_PER_EM` | `1000` | Default design units in one em |
| `DEFAULT_METRICS` | `{ ascender: 800, capHeight: 700, xHeight: 500, descender: -200 }` | Default metric lines (at 1000 upm) |
| `DEFAULT_ADVANCE` | `600` | Advance width of a new glyph |
| `SPACE_ADVANCE` | `300` | Advance width of space |
| `LIMITS` | `family 64`, `style 32`, `designer 80`, `licence 240`, `glyphs 4096`, `contours 128`, `nodesPerContour 2048`, `advance 16384`, `coordinate 16384`, `unitsPerEm { min: 16, max: 16384 }`, `kerningPairs 2048`, `kerningValue 2000`, `note 2000` | Hard caps on load and edit |
| `CHAR_GROUPS` | `[{ id, label, chars }]` | Rows of the Characters panel (A–Z, a–z, 0–9, punctuation) |

### Functions

| Function | Returns | What it does |
| --- | --- | --- |
| `glyphName(cp)` | string | Glyph name: `A`, `z`, `zero`…`nine`, `space`, `period`; `uniXXXX` in the rest of the BMP (`uni20AC`, `uni2701`, `uniE000`); `uXXXXX` above it (`u1F600`, `u10FFFD`); `notdef` for a bad codepoint |
| `isCodepoint(cp)` | boolean | True for an integer code point 0…0x10FFFF that is not a UTF-16 surrogate (U+D800…U+DFFF) |
| `defaultAdvance(cp)` | number | 300 for space, 600 for everything else |
| `createGlyph(cp, advance?)` | glyph | Empty glyph `{ name, cp, advance, contours: [] }` |
| `createFont({ family?, style? }?)` | font | New project with `.notdef` and the default characters |
| `glyphFor(font, cp)` | glyph or `null` | Glyph for a codepoint |
| `addGlyph(font, cp)` | glyph or `null` | Add a glyph once; returns the existing glyph if the font has it |
| `setAdvance(font, cp, advance)` | number or `null` | Set the advance width; rounds and clamps to 0…16384 |
| `glyphList(font)` | glyph[] | `.notdef` first, then by codepoint |
| `rectangleContour(x0, y0, x1, y1)` | node[] | Closed rectangle, 4 on-curve nodes, clockwise (y up), clamped |
| `ellipseContour(cx, cy, rx, ry)` | node[] | Closed ellipse: 4 on-curve points + 4 off-curve controls, clockwise |
| `glyphBounds(glyph)` | `{ xMin, yMin, xMax, yMax }` or `null` | Box around all contour nodes |
| `cleanFont(raw)` | font or `null` | Check and clamp a project; keeps a native `unitsPerEm`, clamps metrics to `min(32767, upm × 2)`, validates `designer`, `licence`, `source` |
| `serializeFont(font)` | string | Clean, then write pretty JSON |
| `parseFont(text)` | font or `null` | Read `.fontcraft.json` text |

### The project object

    {
      "format": "fontcraft.font",
      "version": 1,
      "family": "BIZ UDPGothic",
      "style": "Regular",
      "designer": "TypeBank Co., Ltd.",
      "licence": "This Font Software is licensed under the SIL Open Font License…",
      "unitsPerEm": 2048,
      "ascender": 1802,
      "capHeight": 1567,
      "xHeight": 1108,
      "descender": -246,
      "glyphs": {
        "notdef": { "name": "notdef", "cp": null, "advance": 600, "contours": [] },
        "A": { "name": "A", "cp": 65, "advance": 1556, "contours": [] }
      },
      "kerning": [],
      "meta": { "note": "" },
      "source": { "key": "ffe0a15a50ca22fd-4740f8", "file": "BIZUDPGothic-Regular.ttf", "format": "truetype", "glyphs": 13932 }
    }

`source` is `null` for a drawn font. For an imported font, `glyphs` holds the
overlay only: the glyphs the user edited or added. A contour is a closed list
of nodes `{ x, y, on }`: `on: true` on-curve, `on: false` quadratic off-curve
control. Outer contours run clockwise, holes counter-clockwise.

## `js/sfnt.js`

- `parse(bytes)` → `SfntFont`; throws `Error` with a clear message for bad
  input (too short, not a font, `.ttc`, `.woff`/`.woff2`). Build 18: `.ttc`
  collections are opened face by face with `js/collection.js` first; `parse`
  also reads the GSUB FeatureList (`opentypeFeatures`: the tags once each,
  lower case, `[]` when there is no GSUB or it is broken) and the rest of
  OS/2 (`familyClass`, `unicode` four words, `codepages` or `null`).
- `keyFor(bytes)` → short content hash string (used as the store key and the
  `source.key`).
- `cubicToQuadratics(p0x, p0y, c1x, c1y, c2x, c2y, p3x, p3y, tolerance, out?)`
  → `[{ cx, cy, x, y }, …]` quadratic pieces within the tolerance.
- `cubicError(p0x, p0y, c1x, c1y, c2x, c2y, p3x, p3y)` → error bound of the
  one-quadratic approximation.
- `CURVE_TOLERANCE` = `0.25` font units.

A `SfntFont` has: `key`, `size`, `sfntVersion`, `outline` (`'truetype'` or
`'cff'`), `tables`, `unitsPerEm`, `glyphCount`, `family`, `style`, `fullName`,
`postScriptName`, `designer`, `licence`, `version`, `copyright`,
`description`, `vendor`, `vendorUrl`, `designerUrl`, `licenceUrl`, `fsType`,
`panose`, `vendorId` (Build 16: name IDs 0, 8, 10, 11, 12 and 14, and the OS/2
table; `fsType` is null and `panose` `[]` when the font has no OS/2 table;
Build 18 adds `familyClass`, `unicode`, `codepages` and `opentypeFeatures`),
`bold`, `italic`, `ascender`, `descender`, `lineGap`, `capHeight`, `xHeight`,
bounds, `cmap`
(`{ format, codepoints }`), and the functions `codepoints()`, `gidForCp(cp)`,
`cpForGid(gid)`, `hasCp(cp)`, `glyphName(gid)`, `advance(gid)`, `lsb(gid)`,
`metrics(gid)`, `hasOutline(gid)`, `contours(gid)` (cached; `[]` when empty),
`rawGlyph(gid)`, `glyphHeader(gid)`.

The module keeps no large state; each `SfntFont` closes over its own bytes.
Parsed glyph contours are cached on the instance (a browser session holds only
the glyphs that were looked at).

## `js/ttf.js`

- `buildTTF(font, { now?, source? })` → `Uint8Array`. `now` is a `Date` or
  epoch ms (default: now) for `head.created`/`modified`. `source` is a parsed
  `SfntFont` from the same font as `font.source`; its glyphs are merged with
  the overlay (`font.glyphs`). Tables: `OS/2`, `cmap`, `glyf`, `head`,
  `hhea`, `hmtx`, `loca`, `maxp`, `name`, `post`, plus `kern` (Build 6) and
  `GPOS` (Build 8) when the project has at least one usable kerning pair
  (12 tables with kerning). A font with no outlines at all gets a 4-byte
  zero `glyf` table (OTS refuses a zero-length `glyf`).
- `kernPairs(font, entries)` (internal): the pair list both kerning tables
  use — `[{ key, left, right, value }]` with glyph ids, sorted by pair key;
  value 0, unknown glyphs and duplicates skipped.
- `kern` (internal `buildKern(font, entries)`): version 0, one horizontal
  format 0 subtable (coverage `0x0001`), subtable header 14 bytes + 6 bytes
  per pair; pairs sorted by glyph id.
- `GPOS` (internal `buildGPOS(font, entries)`): version 1.0; ScriptList
  `DFLT` and `latn` (shared default LangSys, feature 0), FeatureList tag
  `kern`, LookupList one lookup type 2 (PairPos), flag 0, one subtable,
  valueFormat1 `0x0004` (XAdvance), valueFormat2 0. Subtable: class-based
  PairPos **format 2** when it is not larger than format 1 (left glyphs with
  the same row of values share a class, right glyphs with the same column
  share a class; layout = 16-byte header, value matrix, Coverage format 2
  ranges, ClassDef format 2 ranges — OTS reads the matrix right after the
  header and wants the class tables after it), else PairPos **format 1**
  (Coverage format 2, one PairSet per left glyph).
- `tableChecksum(bytes)`, `signedArea(nodes)`, `cleanContours(contours,
  reverseSingle)`.

## `js/vector.js`

- `removeOverlap(contours, { tolerance? })` → contour nodes (Pathfinder
  Unite). Clockwise contours are outer shapes, counter-clockwise contours
  are holes; outer shapes are united and holes subtracted with the plugin
  polygon clipper. Returns `[]` when nothing is left.
- `subtractShape(contours, index, { tolerance? })` → contour nodes, or
  `null` for a bad index or fewer than two contours. Cuts the picked contour
  (`index`) out of all the others.
- `intersectShapes(contours, { tolerance? })` → contour nodes: the area every
  contour covers.
- `excludeShapes(contours, { tolerance? })` → contour nodes: the area covered
  by an odd number of contours.
- `flattenContour(nodes, tolerance?)` → ring `[[x, y], …]`.
- `signedArea(ring)`, `ringToNodes(ring, clockwise)`, `DEFAULT_TOLERANCE`
  (`0.15` font units).

## `js/curve.js`

The curve and path tools taken from VectorCraft (`storytold/vectorcraft`).
A contour is the model's closed list of nodes `{ x, y, on }`.

- `normalize(nodes)` → a copy that starts on an on-curve point and makes
  TrueType's implied on-curve midpoints explicit, so each segment is a line
  (on, on) or one quadratic (on, off, on). The outline does not change.
- `segments(nodes)` → `[{ from, ctrl, to, type, x0, y0, cx, cy, x1, y1 }]`
  for the normalized contour (`ctrl` is `null` for a line).
- `pointAt(seg, t)` → `[x, y]` on a segment.
- `nearestPoint(nodes, x, y, maxDist)` → `{ seg, t, x, y, dist }` or `null`:
  the point on the contour nearest to `(x, y)`, within `maxDist` font units.
- `addPoint(nodes, segIndex, t)` → new nodes: splits a line or (de Casteljau)
  a quadratic at `t`; the outline keeps its shape.
- `deletePoint(nodes, index)` → new nodes. A deleted on-curve point takes
  its handles with it (the neighbours join with a line); a deleted control
  leaves a line. May return fewer than two nodes.
- `togglePoint(nodes, index)` → `{ nodes, kind }`: corner → smooth (two
  mirrored handles along the line between the neighbours), smooth → corner
  (handles removed). `kind` is `'smooth'` or `'corner'`.
- `isSmooth(nodes, index)` → true when an on-curve node has controls on both
  sides.
- `smoothContour(anchors)` → nodes on, off, on…: a closed smooth curve
  through every anchor (Catmull-Rom cubic tangents converted to quadratic
  controls), used by the Curve tool.
- `fitPolygon(points, { cornerDeg? })` → nodes: closed ring fitting (sharp
  turns stay on-curve corners, runs between them become quadratic curves).
- `flattenRing(nodes, tolerance?)` → dense ring `[[x, y], …]`;
  `simplifyRing(ring, tol)` → closed RDP.
- `simplify(nodes, tolerance?)` → flatten, closed RDP, fit again; returns the
  original normalized nodes when the fit would not reduce the node count.
- `flipX(contours, axis)`, `flipY(contours, axis)` → mirrored contours
  (each outline reversed, so outer shapes stay clockwise).
- `rotateQuarter(contours, turns, cx, cy)`, `translate(contours, dx, dy)`.
- `countNodes(contours)` → `{ nodes, anchors }`.
- `anchorOf(nodes)` → `{ x, y }`: the centre of the bounding box of one
  outline in whole font units (the shape anchor of the Select tool), or null
  for an empty outline (Build 23).
- `movePoint(nodes, index, x, y)` → a new node list (Build 23): moves one
  point as a designer expects. An on-curve point between two off-curve
  handles takes both handles with it; a corner moves alone. An off-curve
  handle whose own on-curve anchor (the first on-curve point before it) is
  smooth stays opposite its other handle: that handle turns around the anchor
  and keeps its length. A bad index gives a copy of the list.
- `handleOf(nodes, index)` → `{ index, anchorIndex, anchor, point, angle, length }`
  for an off-curve control point (the anchor is the nearest on-curve point
  before it in the contour, wrapping around; angle in degrees,
  counter-clockwise from +x, 0–360; length in font units), else null
  (Build 11).
- `moveHandle(nodes, index, angleDeg, length)` → a new node list with that
  control point at the angle and length around its anchor, whole font units;
  null when the index is not a handle, the numbers are not finite, or the
  length is 0 or less (Build 11).

## `js/trace.js`

Picture tracing, the Black and White half of VectorCraft's Image Trace
(`storytold/vectorcraft`, `crates/trace/src/params.rs`).

- `PRESETS`: the six Black and White presets with VectorCraft's values:
  `default`, `black-and-white-logo`, `sketched-art`, `silhouettes`,
  `line-art`, `technical-drawing` — `{ id, name, threshold, paths, corners,
  noise, snap }`.
- `DEFAULTS` = `{ threshold: 128, paths: 50, corners: 75, noise: 25, snap: false }`.
- `settings(options)` → clamped settings; `presetSettings(id)` → a preset's
  values.
- `buildMask(imageData, threshold, out?)` → `Uint8Array` ink mask: alpha > 127
  and luminance < threshold.
- `denoise(mask, W, H, noise)` → removes ink areas smaller than `noise`
  pixels and fills enclosed paper areas smaller than `noise` pixels.
- `edgeLoops(mask, W, H)` → boundary rings of pixel corners (ink on the
  right), outer loops and holes.
- `trace(imageData, placement, options)` → `{ contours, paths, anchors }`.
  `imageData` is `{ width, height, data }` (RGBA); `placement` is
  `{ x, y, width, height }` in font units (lower-left corner and size). The
  pixel edge is simplified with closed RDP (0.75 px at Paths 100, 1.10 px at
  50, 1.75 px at 0 — wider than VectorCraft's 0.08 / 0.33 / 0.78 because
  FontCraft fits the bare pixel staircase), fitted with
  `Curve.fitPolygon` (corners `90 − 55 × corners / 100` degrees) and, with
  Snap, straightened (2.5°, 0.5 px; near-straight curves become lines).
  Outer contours come out clockwise, holes counter-clockwise.

## `js/vendor/craft-polyclip.js`

Copy of PluginsCraft `include/craft-polyclip.js` (polygon-clipping 0.15.7,
MIT). Browser global `window.polygonClipping`; in Node it is required by
`js/vector.js`. Do not edit it here; update it from the plugin when the plugin
updates.

## `js/craft-fonts.js`

The catalog of fonts used by the other Craft apps, from `xoxide101/craft-fonts`
at a pinned commit:

- `repo` = `'xoxide101/craft-fonts'`, `commit` = full 40-character hash,
  `rawBase` = pinned `raw.githubusercontent.com` URL ending in `/`.
- `fonts`: 7 entries `{ family, style, file, bytes, scripts, licence,
  licenceFile, sha256, source, used }`.
- `urlFor(entry)`, `licenceUrlFor(entry)`, `labelFor(entry)`.

To move the catalog to a newer commit of `craft-fonts`, edit `commit`, the
`file` and content fields together (the tests check the shape, the seven
entries and that the URL base is pinned).

## `js/builtin.js`

The built-in default fonts (Build 23): real TrueType files inside the app, so
Load, Reference and QuickLook trials work without a network link. The bytes
are base64 in `js/builtin/<id>.js` (one classic script per style, loaded on
demand; they fill `globalThis.FontCraftBuiltinData[id]`). Browser global
`window.FontCraftBuiltin`; Node `require('./js/builtin.js')`.

- `SOURCE` — `{ repo: 'source-foundry/Hack', commit, url, licence: 'MIT',
  copyright: 'Copyright 2018 Source Foundry Authors' }`.
- `FONTS` — 4 entries `{ id, family, style, file, fileBase, bytes, sha256 }`:
  `hack-regular`, `hack-bold`, `hack-italic`, `hack-bolditalic` (Hack; TrueType,
  2048 upm, 1,573 to 1,655 glyphs). `file` is the data script, `fileBase` the
  source name after Load.
- `find(id)` → the entry, or null; `label(entry)` → `'Hack Regular'` ('' for
  null).
- `decode(base64)` → `Uint8Array` (works in the browser and in Node).
- `load(id)` → `Promise<Uint8Array>`: resolves from the loaded data, else a
  script tag loads `entry.file` (Node requires the data script); rejects for an
  unknown id or a script error.
- `loadSync(id)` → `Uint8Array` now (Node requires the data script; throws for
  an unknown id or missing data).

## `js/unicode.js`

The whole Unicode range (Build 24): code points, codes, ranges and block
chips for the Add characters dialog. Browser global `window.FontCraftUnicode`;
Node `require('./js/unicode.js')`. No dependencies.

- Constants: `MAX` = 0x10FFFF; `RANGE_MAX` = 20000 (the most code points one
  range token may name); `BLOCKS` = 19 `{ id, name, from, to }` blocks in
  code order (Arrows 2190, Math operators 2200, Misc technical 2300, Box
  drawing 2500, Block elements 2580, Geometric shapes 25A0, Misc symbols
  2600, Dingbats 2700–27BF, Braille patterns 2800, Misc symbols and arrows
  2B00, Private use E000–F8FF, Playing cards 1F0A0, Symbols and pictographs
  1F300, Emoticons 1F600, Transport and map 1F680, Geometric shapes extended
  1F780, Supplemental symbols 1F900, Symbols extended-A 1FA70, Legacy
  computing 1FB00).
- `isCode(cp)` → true for an integer 0…0x10FFFF that is not a surrogate.
- `label(cp)` → `'U+2701'`, `'U+1F600'` (4 digits minimum, uppercase hex);
  `rangeLabel(from, to)` → `'U+2701–U+27BF'` (en dash), or the single label
  when `from === to`.
- `next(cp)` → the next valid code point over the surrogate gap (U+D7FF →
  U+E000); `null` after U+10FFFF or for a bad code.
- `printable(cp)` → the character when it shows in a text field (`A`, `✁`,
  `😀`); `''` for space, controls (C0, DEL, C1), U+00A0 and U+00AD.
- `single(text)` → one code point or `null`. Accepts a single literal
  character; `uniXXXX` (case-insensitive); `uXXXX[XX]`; `U+hex`, `0xhex`,
  `&#xhex;`, `#xhex` (1 to 6 hex digits); `#decimal`, `&#decimal;`; and a
  bare 3 to 6 digit hex code (`2701`, `1F600`, `0041`). Surrogates and codes
  above U+10FFFF give `null`.
- `count(from, to)` → how many valid code points lie in the range.
- `parse(text)` → `{ cps, bad }`: tokens separated by spaces, commas or
  semicolons; each token is one code (`single`), a range (`A-Z`,
  `U+2700-U+27BF`, `U+2700–U+27BF`, `U+2700—U+27BF`, `U+2700..U+27BF`, ends
  in either order, up to `RANGE_MAX` code points), or a run of literal
  symbols or emoji (`✁✂❤`). `cps` is sorted and unique; `bad` lists the
  tokens not understood (words with ASCII letters or digits, unknown codes,
  surrogates, ranges above `RANGE_MAX`).

## `js/imgfont.js`

Pictures to glyphs (Build 24): the rules of the Image to font dialog.
Browser global `window.FontCraftImgFont`; Node `require('./js/imgfont.js')`;
uses `js/unicode.js`.

- Constants: `EXT` (`.png .jpg .jpeg .webp .gif .svg .bmp`), `MAX_ROWS` 64,
  `MAX_COLS` 64.
- `isImage(name)` → the name ends in a picture extension; `stemOf(name)` →
  the file name without folder and extension.
- `cpFromName(name)` → the code point a picture file name stands for, or
  `null`: `X.png` (one character: `A`, `✁`, `😀`), four to six hex digits
  (`2701.png`, `0041.png`, `1F600.png`), `U+2701.png`, `0x2701.png`,
  `uni2701.png`, `u1F600.png` (prefixes case-insensitive). Names like
  `home.png`, `AB.png`, `123.png`, `1.png` is `1` (one character) and
  invalid codes give `null`.
- `plan(entries, opts)` → one row `{ key, cp, state }` per entry
  `{ key, cp }`. `opts` = `{ hasGlyph(cp), hasOutline(cp), replace, free }`.
  States: `add` (new glyph; uses one free slot), `fill` (the glyph is in the
  font, empty), `replace` (it has outlines and `replace` is on), `skip` (it
  has outlines and `replace` is off), `dup` (same character as an earlier
  entry), `nopick` (no valid code point), `full` (no free slot left).
- `summary(rows)` → `{ total, add, fill, replace, skip, dup, nopick, full,
  writes }` with `writes = add + fill + replace`; `writable(state)` → true
  for `add`, `fill`, `replace`.
- `sheet(rows, cols, start)` → `{ rows, cols, cells }`, `cells` =
  `[{ row, col, cp }]`, row by row from the top left, cell *i* gets the
  *i*-th code point from `start` over the surrogate gap (`null` past
  U+10FFFF); rows and columns are kept in 1…64.

## `js/view.js`

The canvas view math used by the studio: the glyph box is laid out on the
cartesian canvas, zoom 1 is "fit" (the whole box in the frame), pan is in font
units (0, 0 = centred).

- Constants: `MIN_ZOOM` = 0.25, `MAX_ZOOM` = 8, `ZOOM_STEP` = 0.25 (one button
  or key step), `WHEEL_STEP` = 1.25 (one wheel notch).
- `clampZoom(value)` → zoom in range, rounded to 3 decimals (`1` for a
  non-number).
- `zoomStep(zoom, direction)` → one 25% step in (`direction >= 0`) or out.
- `zoomWheel(zoom, zoomIn)` → one wheel step ×1.25 or ÷1.25.
- `percent(zoom)` → `'125%'` text for the bottom bar.
- `gridStep(unitsPerEm)` → `{ step, major }` (Build 23): the grid reference of
  the canvas, a step that gives 16 to 32 rows in the em (50 for 1000 upm,
  128 for 2048, 64 for 1024, 256 for 4096; about em / 16 for an unusual em or
  a bad value) and `major` = 4 steps.
- `layout(box, cssW, cssH, zoom, pan, pad)` → `{ scale, originX,
  baselineY, left, top, width, height }`: the draw scale, the screen position
  of font unit (0, 0), and the paper rectangle in CSS pixels.
- `panForZoom(pan, px, py, cssW, cssH, scale, nextScale)` → pan that keeps
  the font unit under the pointer `(px, py)` in place (Ctrl+wheel).
- `panBy(pan, dxPx, dyPx, scale)` → pan for a drag or wheel move in screen
  pixels (drag right moves the paper right; wheel down moves the paper up).

## `js/woff.js`

Web font containers around the TrueType bytes from `js/ttf.js` (Build 6).

- `buildWOFF(font, options)` → `Promise<Uint8Array>`: WOFF 1.0. 44-byte
  header, 20-byte table directory in tag order, each table compressed with
  zlib via `CompressionStream('deflate')` (a table that does not get smaller
  is stored as it is), blocks padded to 4 bytes. `totalSfntSize` = the TTF
  size.
- `buildWOFF2(font, options)` → `Promise<Uint8Array>`: WOFF2. 48-byte header,
  table directory with the 63 known tags (`KNOWN_TAGS`, index 63 = custom tag
  follows), UIntBase128 `origLength`, null transforms (`glyf`/`loca` version
  3, others version 0), one Brotli stream holding every table in directory
  order with no padding; the file is padded to 4 bytes after the stream
  (OTS checks `Round4(offset + length)`).
- `readSfnt(bytes)` → `{ flavor, tables: [{ tag, data, checksum }] }`.
- `toSfnt(bytes, options)` → `Promise<{ sfnt: Uint8Array, format: 'woff' | 'woff2' }>`
  (Build 8): unpacks a web font to plain sfnt bytes for `js/sfnt.js` —
  tables in tag order, 4-byte aligned, checksums and `head.checkSumAdjustment`
  recomputed (a FontCraft WOFF or WOFF2 unpacks to its exact TTF bytes).
  Throws for short files, other data, WOFF tables outside the file or with
  the wrong inflated size, and WOFF2 files with a transformed table (the
  message names the table).
- `unpackWOFF(bytes, options)` → `Promise<Uint8Array>`: WOFF 1.0 → sfnt.
  Each block with `compLength < origLength` is inflated (`DecompressionStream('deflate')`
  in the page; `zlib.inflateSync` first in Node); stored blocks are copied.
- `unpackWOFF2(bytes, options)` → `Promise<Uint8Array>`: WOFF2 → sfnt. Reads
  the table directory (flags, tag, UIntBase128 lengths) and decodes the one
  Brotli stream with `window.FontCraftBrotliDecode` (or `options.brotliDecompress`),
  then cuts it into tables in directory order. Null transforms only: for
  `glyf`/`loca` version 3, for every other table version 0; any other
  transform version throws `This WOFF2 file uses the transformed <tag>
  table...`.
- `options` for `toSfnt`: `{ inflate?, brotliDecompress? }` — `inflate` is
  `async (bytes) => Uint8Array`, `brotliDecompress` is `(bytes) => Uint8Array`
  (default `window.FontCraftBrotliDecode`; Node tests pass zlib or load the
  vendor script with `vm`).
- `options` for the writers: `{ source?, now?, sfnt?, deflate?, brotli? }`. `sfnt` lets the
  app build the TTF once and pass the same bytes to both writers. `deflate`
  is `async (bytes) => Uint8Array`; `brotli` is `(bytes, { quality }) =>
  Uint8Array` (default `window.FontCraftBrotli`; Node tests pass zlib).
  Without a Brotli encoder `buildWOFF2` throws `WOFF2 needs the Brotli
  encoder (js/vendor/brotli-encode.js).`

## `js/spacing.js`

Spacing and kerning math over the font object (Build 6; auto-spacing in
Build 8).

- `kernFor(font, leftName, rightName)` → the pair value, or `0`.
- `setKern(font, leftName, rightName, value)` → the stored value or `null`.
  Adds or changes the pair `{ left, right, value }`; `0` removes it. Values
  round and clamp to ±2000 (`MAX_VALUE`); at most 2048 pairs (`MAX_PAIRS`).
  `null` when a glyph is missing or the list is full.
- `layout(font, cps)` → `{ items, width }`: one item `{ cp, name, x, advance,
  kern }` per codepoint the font has (`x` = pen position in font units,
  `kern` = kerning between this glyph and the next), `width` = pen position
  after the last advance.
- `textCps(text)` → codepoints of a sample string.
- `sideBearings(glyph)` → `{ lsb, rsb, width }` from the outline bounds and
  the advance, or `null` when the glyph has no outline.
- `bearingPresets(unitsPerEm)` → `[{ id: 'tight' | 'normal' | 'loose', label,
  value }]` with 3%, 6% and 10% of the em (30 / 60 / 100 at 1000 upm; bad em
  → 1000).
- `applyBearings(font, left, right)` → `{ glyphs, left, right }`. For every
  glyph with an outline (not space, `.notdef` or any plain glyph): move the
  nodes so the left side bearing is `left`, set the advance to
  `left + width + right` (0..16384; negatives clamp to 0). Changes `font` in
  place; idempotent.
- `equalSpacing(font)` → `{ glyphs, value }`: one equal-spacing pass —
  `value` = rounded average of all lsb/rsb values of the outlined glyphs,
  then both side bearings of each outlined glyph are set to `value`.
- `copySourceAdvances(font, source)` → `{ glyphs, changed }`: sets each
  project glyph's advance to `source.advance(source.gidForCp(cp))` when the
  source has that codepoint (`source`: a parsed SfntFont or an object with
  `hasCp`, `gidForCp`, `advance`). `changed` counts glyphs whose advance
  differed.

## `js/zip.js`

A small ZIP writer for the Craft Fonts package (Build 7).

- `crc32(bytes)` → unsigned 32-bit CRC-32 (IEEE, polynomial `0xEDB88320`).
- `buildZip(files, options)` → `Uint8Array`. `files` is `[{ name, data }]`:
  `name` is a relative path with `/` separators, `data` a string (UTF-8) or
  bytes. `options.now` (Date or epoch ms) sets the DOS time stamp (default:
  now). Entries are stored (method 0, no compression), names are UTF-8 (flag
  bit 11), sizes and CRCs sit in the local headers (no data descriptor), and
  the file ends with the central directory and the 22-byte end record. No
  Zip64, no extra fields, no archive comment.
- `readZip(bytes)` → `{ names, files }` (Build 22): reads a zip through its
  central directory. Stored (method 0) and deflate (method 8) entries are
  read; folder entries are skipped; the CRC-32 of every entry is checked.
  Throws an Error for a file that is not a zip, a Zip64 or encrypted
  archive, another compression method, an entry over 64 MB, a bad size or a
  bad CRC (the message names the entry).
- `inflateRaw(bytes, limit)` → `Uint8Array` (Build 22): raw DEFLATE
  decompression (RFC 1951: stored, fixed and dynamic Huffman blocks), after
  the method of zlib's puff.c; throws when the stream is bad or the output
  is more than `limit` bytes.

## `js/starter.js`

Starter sets for the start screen (Build 7). Needs `js/model.js`.

- `SETS`: `[{ id, name, note, cps }]` — `caps` (A–Z, space; 27), `lowercase`
  (a–z, space; 27), `numbers` (0–9, `+ - = . , : /`, space; 18). `cps` is
  the Unicode code point list in display order.
- `find(id)` → the set or `null`.
- `glyphCount(set)` → number of code points in the set (0 for a missing set).
- `fontFor(id, options)` → a new font from `Model.createFont` that holds only
  the set's glyphs plus `.notdef` (empty outlines, default advances);
  `options.family` sets the family name (default `Untitled font`); an unknown
  id gives the plain blank font.

## `js/send.js`

Text for the **Send to Craft Fonts** dialog (Build 7): the store paths and
`README.txt` are plain text, `packageBase` repeats the export file name rule
(`cleanName` in `js/app.js`) so the package files have the same names as the
exports.

- `STORES` = `{ mac: '~/Library/Application Support/Craft Fonts', win:
  '%LOCALAPPDATA%\\Craft Fonts', linux: '$XDG_DATA_HOME/craft-fonts' }`.
- `platformFrom(text)` → `'mac'`, `'win'` or `'linux'` from a platform or
  user agent string (anything else is `linux`).
- `storePath(platform)`, `storeNote(platform)` → the folder text and a short
  line about it.
- `packageBase(font)` → family and style in lower case with hyphens
  (`Untitled font` Regular → `untitled-font`; `Bold` adds `-bold`).
- `cssFor(font, options)` → `fonts.css` text: comment line + one `@font-face`
  rule (`font-family`, `font-style`, `font-weight` 400 or 700 for Bold, `src`
  with the TTF and WOFF2 `url(…) format(…)` entries, TTF first). `options`:
  `{ ttf?, woff2? }` booleans (both true by default). Quotes and backslashes
  in the family are escaped.
- `readmeFor(font, info)` → `README.txt` text: file list with sizes, font
  facts (`glyphs`, `pairs`, `check`), the three store paths and the
  `xoxide101/craft-fonts` steps. `info`: `{ version?, build?, date?, ttf?,
  woff2?, glyphs?, pairs?, check? }`; `woff2: null` leaves the WOFF2 out.
- `filesFor(font, bytes, info)` → `[{ name, data }]` for `FontCraftZip.buildZip`:
  a folder `packageBase(font)/` with `<base>.ttf`, `<base>.woff2` (when
  `bytes.woff2` is given), `fonts.css` and `README.txt`. `bytes`: `{ ttf,
  woff2 }`.

## `js/vendor/brotli-encode.js`

Brotli encoder and decoder for WOFF2, browser only (Build 6; decoder
exported in Build 8). Bundle of npm `brotli` 1.3.3 (`compress.js`,
`build/encode.js`, `build/mem.js`, `dec/*`, `base64-js`; (c) 2015 Devon
Govett; MIT), built with bun into one classic script (about 707 KB). Sets
`window.FontCraftBrotli(bytes, { quality })` → `Uint8Array` (encoder) and
`window.FontCraftBrotliDecode(bytes)` → `Uint8Array` (decoder;
`BrotliDecompressBuffer` from the `dec/*` code the bundle already held).
Three patches in the bundle: `build/encode.js` ends with `module.exports=b;`
(its browser branch does not export the module object), `shim.mjs` defines
`globalThis.Browser.T(url, onload)` which unpacks `build/mem.js` (a
Brotli-compressed memory image) with the package's own decoder, and the last
line adds `globalThis.FontCraftBrotliDecode=fe.default;` (the decoder module
is already loaded there as `fe`). Do not edit it by hand otherwise; rebuild
from the package if it ever moves. Node tests load it with
`vm.runInThisContext` to test encoder and decoder together.

## `js/fontlib.js`

The FontLib library of the FontCraft app for Android (RipperHybrid/FontCraft;
Build 9): one JSON file lists fonts and emoji packs, each with a preview
image and files (URL, size, SHA-256). Browser global
`window.FontCraftLibrary`; Node `require('./js/fontlib.js')`.

- `DEFAULT_URL` (`https://raw.githubusercontent.com/RipperHybrid/FontLib/Master/fonts.json`),
  `DEFAULT_REPO` (`RipperHybrid/FontLib`), `MIRRORS_URL`
  (`https://fontcraft.pages.dev/mirrors.json`), `CATEGORIES` (`['Fonts', 'Emoji']`),
  `STALL_MS` 25000, `CONNECT_MS` 15000, `JSON_MS` 15000, `MIRRORS_MS` 8000.
- `parse(data)` → `{ Fonts: [item], Emoji: [item] }`; `item = { id, name,
  category, preview, files: [{ filename, url, bytes, sha256 }] }`. A file
  needs an http(s) URL; a preview must be http(s); items are sorted by name;
  a SHA-256 that is not 64 hex digits becomes `''`; `bytes` is 0 when
  unknown. `totalBytes(item)`.
- `mirrorList(data)` → `[{ url, repo, priority }]`, lowest priority first,
  bad entries skipped.
- `prefsFrom(raw)`, `prefsTo(prefs)` → `{ source: 'auto' | 'custom', url }`;
  `customUrl(text)` (a full http(s) URL or `''`); `hostOf(url)`;
  `sizeText(bytes)` (`642 KB`, `9.3 MB`).
- `sha256Hex(bytes, subtle?)` → lowercase hex, or `null` when Web Crypto is
  not there (the SHA-256 check is then skipped, not failed).
- `fetchJson(url, { fetchImpl?, timeoutMs? })` → the parsed JSON; errors carry
  `.code` `'url' | 'network' | 'timeout' | 'http' | 'json'`.
- `loadLibrary(prefs, { fetchImpl?, timeoutMs?, mirrorsMs? })` → `{ data, url,
  repo, tried }`. Auto: `DEFAULT_URL`, then the mirrors in priority order;
  a custom URL is used alone. Errors have `.code = 'library'` and a sentence
  in `.message`.
- `download(url, { expectedBytes?, sha256?, onProgress(got, total, pct),
  signal?, fetchImpl?, stallMs?, connectMs?, subtle? })` → `Uint8Array`.
  Reads the body stream (`getReader`) with progress (`pct` null when the size
  is unknown); stops with `.code` `'cancelled'` (signal), `'stalled'` (no
  data for 25 s), `'timeout'` (no answer in 15 s), `'http'`, `'size'`,
  `'sha'`, `'url'` or `'network'`.
- `errorText(err)` → short reason for the dialog.

## `js/clean.js`

The outline checks and fixes of the FontForge Element menu (Build 10):
Correct Direction, Add Extrema, Cleanup Glyph, Transform and Validate, on
FontCraft's TrueType contours (quadratic off-curve nodes, whole font units).
Browser global `window.FontCraftClean`; Node `require('./js/clean.js')`.

- Constants: `COORD_LIMIT` (16384), `PROBLEM_ORDER` (`['direction',
  'extremes', 'intersect', 'zero']`), `PROBLEM_LABEL` (text per code),
  `FIXABLE` (`['zero', 'direction', 'extremes']`).
- `signedArea(points)` (shoelace; negative = clockwise with y up) and
  `directionOf(contour)` → `'cw' | 'ccw' | 'none'`.
- `correctDirection(contours)` → `{ contours, changed }`. Nesting depth by
  point-in-outline tests; outermost outlines clockwise, the next
  counter-clockwise, the next clockwise again. Reverses the node order of a
  contour that is wrong; the input is not changed.
- `addExtrema(contour)` → `{ nodes, added }`; `addExtremaTo(contours)` →
  `{ contours, added }`. Splits a quadratic at an interior turn of x or y
  (t in (0.01, 0.99), at least 0.5 units past both ends) with de Casteljau;
  points are rounded. A contour with nothing to add comes back unchanged
  (so implied on-curve points stay implied).
- `cleanup(contours)` → `{ contours, removed }`. Joins on-curve points on
  the same spot, turns a quadratic whose control point lies on the chord
  (within 0.5 units) into a line, drops outlines with no area.
- `matrix(opts)` → `{ a, b, c, d, e, f }` for `x' = a*x + c*y + e`,
  `y' = b*x + d*y + f`. `opts`: `scaleX`, `scaleY`, `rotate` (degrees,
  positive = counter-clockwise), `skewX` (degrees), `moveX`, `moveY`,
  `originX`, `originY`. Order: scale, skew, rotate, move; the origin stays
  put.
- `applyMatrix(contours, m, limit?)` → `{ contours, overflow, mirrored }`.
  Rounds to whole units; a mirror (determinant below 0) reverses each
  outline so outer outlines stay clockwise; `overflow` is true when a point
  lands outside `limit` (default `COORD_LIMIT`).
- `validateGlyph(glyph)` → problem codes in `PROBLEM_ORDER` for a glyph with
  an outline (empty glyphs have none): `direction`, `extremes`,
  `intersect` (outline crosses itself or another outline), `zero`.
- `validateFont(font)` → `{ total, problems: [{ name, cp, problems }] }`,
  code point order, notdef first; reads `font.glyphs` only.
- `fixGlyph(glyph, problems?)` → `{ contours, fixed, removed, changed,
  added }`. Fixes the fixable codes in the order zero-length pieces,
  direction, extrema (with a last cleanup); `intersect` is left for a hand
  fix.

## `js/snap.js`

Snap rules for point drags and Pen / Curve placement (Build 11, from Shift's
Snap to metrics and points). Browser global `window.FontCraftSnap`; Node
`require('./js/snap.js')`.

- `SNAP_PX` = 6: snap radius on screen, CSS pixels.
- `metricLines(font)` → `[{ name, value }]` for Ascender, Cap height,
  x-height, Baseline (0) and Descender (defaults 800 / 700 / 500 / 0 / −200).
- `pxToUnits(px, scale)` → font units for screen pixels at a canvas scale
  (a scale of 0 or less falls back to 1).
- `metricAt(y, metrics)` → the name of the metric line at y, or null (the
  soft halo on the canvas).
- `snapPoint(x, y, { metrics, points, threshold })` → `{ x, y, guideX, guideY }`.
  y snaps to a metric line or to the y of another on-curve point; x snaps to
  the x of another on-curve point; a metric wins a tie with a point. A guide
  is null or `{ value, name }` (name null for a point).

## `js/langs.js`

Language coverage (Build 11, from Shift's Languages section). Browser global
`window.FontCraftLangs`; Node `require('./js/langs.js')`.

- `LANGUAGES` — 22 entries `{ code, name, chars }`: English, Spanish, French,
  German, Portuguese, Italian, Dutch, Polish, Czech, Slovak, Turkish, Swedish,
  Norwegian, Danish, Finnish, Icelandic, Romanian, Hungarian, Croatian,
  Russian, Ukrainian, Greek. Latin languages hold A–Z, a–z plus their extra
  letters; Russian holds 66 characters and Ukrainian 74 (the Cyrillic
  alphabet with Ё ё and Її Іі Єє Ґґ); Greek holds 67 (Α–Ω, α–ω with final
  sigma, and the tonos vowels).
- `language(code)` → entry or null.
- `chars(lang)` → sorted unique code points (takes a code or an entry).
- `coverage(present, lang)` → `{ total, have, missing, list }`: `present` is
  an array or Set of code points; `have` and `missing` are sorted code point
  lists; `list` is `[{ cp, have }]` in code point order.

## `js/classify.js`

Font categories and names (Build 13, from Font Manager's Categories and
Properties). Browser global `window.FontCraftClassify`; Node
`require('./js/classify.js')`.

- `CONDENSED` 0.48, `EXPANDED` 0.78: ratio limits for Width (mean advance ÷
  units per em).
- `WEIGHT_NAMES`: the weight name for each value `100`…`900` (`Thin` … `Black`).
- `weightOf(style)` → `{ name, value }`. Words in the style name come first
  (`thin`/`hairline` 100, `extralight` 200, `light` 300, `regular` 400,
  `medium` 500, `semibold`/`demibold` 600, `bold` 700, `extrabold` 800,
  `black`/`heavy` 900; longer words win, so `extralight` is not `light`),
  then a number 100–900 (for example `700` or `w600`); otherwise Regular 400.
- `slantOf(style)` → `'Italic'`, `'Oblique'` or `'Upright'`.
- `advanceStats(font)` → `{ count, avgAdvance, minAdvance, maxAdvance, ratio }`
  over the glyphs with an integer code point ≥ 33 (not `.notdef`, controls
  or space), at least one non-empty contour and an advance > 0. `ratio` is
  `avgAdvance / font.unitsPerEm`.
- `spacingOf(font, stats?)` → `'Monospace'` when at least 2 outlined
  characters have a range (`max − min`) of at most 1 unit, `'Proportional'`
  otherwise, `'Unknown'` with fewer than 2 outlined characters.
- `widthOf(font, stats?)` → `'Condensed'` when `ratio < CONDENSED`,
  `'Expanded'` when `ratio > EXPANDED`, `'Normal'` otherwise; `'Unknown'`
  with fewer than 2 outlined characters.
- `classify(font)` → `{ weight, weightValue, width, slant, spacing, stats }`.
- `names(font)` → `{ fullName, postScriptName }`. `fullName` is the family
  plus the style unless the style is Regular (or has no letters);
  `postScriptName` is `Family-Style` with letters, digits and dashes only
  (the rest dropped, 63 characters at most); `Untitledfont-Regular` when
  both parts are empty.

## `js/scripts.js`

Script coverage and preview presets (Build 14, from Typestash's Scripts menu
and preview presets). Browser global `window.FontCraftScripts`; Node
`require('./js/scripts.js')`.

- `SCRIPTS` — twelve writing systems in the Scripts order, each
  `{ id, name, sample, chars }`: `latin` (52: A–Z, a–z), `cyrillic` (66:
  А–Я, а–я, Ё, ё), `greek` (49: Α–Ω without the unassigned U+03A2, α–ω,
  final sigma ς), `arabic` (28 letters), `hebrew` (27: U+05D0–U+05EA with
  the final forms), `devanagari` (53: U+0905–U+0939), `bengali` (53:
  U+0985–U+09B9), `tamil` (53: U+0B85–U+0BB9), `thai` (46: U+0E01–U+0E2E),
  `cjk` (8), `hangul` (11) and `kana` (12). For `cjk`, `hangul` and `kana`
  `chars` is the different non-space characters of the sample text; every
  script also has a `sample` sentence in its script.
- `PRESETS` — `[{ id, label, text }]`: `pangram`, `alphabet`, `numbers`,
  `punctuation`.
- `textChars(text)` → the different non-space code points of a text, in
  first-seen order.
- `coverage(present, script)` → `{ id, name, total, have, missing, state }`:
  `present` is an array or Set of code points; `script` is a script object
  or an id; `have` and `missing` are code point arrays in script order;
  `state` is `'None'` (nothing), `'Complete'` (all) or `'Partial'`; null
  for an unknown script.
- `list(present)` → one coverage row for each script, in `SCRIPTS` order.
- `sample(id)` → the sample text of a script; `''` for an unknown id.
- `textStats(present, text)` → `{ total, have, missing }` numbers: the
  different non-space characters of `text` and how many are in `present`.
- `preset(id)` → the preset object or null.
- `match(text)` → `{ kind: 'preset' | 'script', id, label }` when `text` is
  exactly a preset text or a script sample; null otherwise.

## `js/backup.js`

Project backups (Build 15, from FontWizard's backup and restore). Browser
global `window.FontCraftBackup`; Node `require('./js/backup.js')`.

- `KEY` `'fontcraft.backups.v1'`, `MAX` 3 (the newest backups kept).
- `create(text, info, at, id)` → entry `{ id, at, family, style, glyphs,
  chars, size, text }`: `size` is the length of `text` in characters, `at`
  an ISO date-time; `info` = `{ family, style, glyphs, chars }`; null when
  `text`, `at` or `id` is empty. `id` defaults to a short made-up id.
- `clean(raw)` → a clean list from a JSON text, array or null: valid entries
  only, newest first by `at`, at most `MAX`.
- `add(list, entry)` → new list with `entry` first, capped at `MAX` (a
  fourth backup drops the oldest); the input list is not changed. A null
  `entry` returns a clean copy.
- `remove(list, id)` → new list without that backup.
- `label(entry)` → `Family · Style` (fallbacks `Untitled font` and
  `Regular`).

## `js/preflight.js`

Preflight checks (Build 15, from FontWizard's `checks.py`). Browser global
`window.FontCraftPreflight`; Node `require('./js/preflight.js')`.

- `GLYPH_LIMIT` 1024 (the most glyphs one project holds, as
  `Model.LIMITS.glyphs`).
- `run(font, ctx)` → `{ rows, counts, summary }`. `ctx` = `{ chars,
  outlined, projectGlyphs, limit, source }`: `chars` the characters of the
  project and its source font, `outlined` how many of them have outlines,
  `projectGlyphs` the project glyphs (default: the glyphs of `font`),
  `limit` the glyph limit (default 1024), `source` null, `{ state:
  'connected', file, glyphs }` or `{ state: 'off', file, glyphs }`. `rows`
  are six `{ id, label, state, text }` in this order: `names` (Names; warn
  when the family is empty or `Untitled font`), `credit` (Designer and
  licence; ok with both, else note), `outlines` (Outlines; warn when
  `outlined` is 0, else ok `N of M characters have outlines.`), `kerning`
  (Kerning; ok with pairs, else note `No kerning pairs yet.`), `source`
  (Source font; ok without a source, ok `Connected: <file>, N glyphs. Its
  characters count and merge on export.` when connected, warn when a link
  exists but the bytes are not connected or `state` is `off`), `size`
  (Project size; ok `N glyphs in the project (limit 1024).`, note from 80%
  of the limit). `state` is `'ok'`, `'note'` or `'warn'`; `counts` = `{ ok,
  note, warn }`; `summary` = `Preflight: 6 ok. All checks pass. Ready to
  export.`, `Preflight: 5 ok, 1 note. Ready to export; the note is
  optional.` or `Preflight: 2 ok, 2 notes, 2 warnings. Fix the warnings
  before export.`

## `js/sourcecopy.js`

Copying characters from the source font (Build 15, from FontWizard's glyph
transplant). Browser global `window.FontCraftSourceCopy`; Node
`require('./js/sourcecopy.js')`.

- `LATIN_START` 0x20, `LATIN_END` 0x2E80 (FontWizard's Latin set: U+0020 up
  to U+2E7F; Cyrillic and Greek below U+2E80 count as inside).
- `inLatin(cp)` → true for a code point in that range.
- `plan(cps, existing, opts)` → `{ cps, copy, skipped, outside, invalid,
  full, extra }`. `cps` are the source code points, `existing` the code
  points already in the project (array or Set); `opts` = `{ mode: 'all' |
  'latin', replace, limit }`. `cps` is every usable candidate in code point
  order; `copy` is what fits under `limit` (existing characters when
  `replace` is true, else only the new ones); `skipped` are the characters
  already in the project (not replaced), `outside` those outside the Latin
  set in `latin` mode, `invalid` controls and surrogates; `full` is true
  when `limit` cut the list and `extra` is the rest.
- `describe(plan)` → one sentence, e.g. `161 characters will be copied.`,
  `159 characters will be copied (2 outside the Latin set).`, `Nothing to
  copy (161 already in this project).` or `3 characters will be copied (1
  already in this project; 2 left in the source font because the project is
  full).`

## `js/fontinfo.js`

Font info facts (Build 16, from Font Manager's License and Properties tabs).
Browser global `window.FontCraftFontInfo`; Node
`require('./js/fontinfo.js')`.

- `LICENCES` — 13 known licences in match order: `{ id, name, url, words }`:
  `ofl` (SIL Open Font License 1.1), `gpl-font` (GPL with font exception),
  `lgpl` (GNU Lesser General Public License), `gpl` (GNU General Public
  License), `apache` (Apache License 2.0), `mit` (MIT License), `cc-by-sa`
  (Creative Commons Attribution ShareAlike), `cc-by` (Creative Commons
  Attribution), `cc0` (Creative Commons Zero (CC0)), `ufl` (Ubuntu Font
  License 1.0), `bitstream` (Bitstream Vera License), `public-domain` (Public
  Domain), `freeware` (Freeware). `words` are matched as whole words, in any
  case.
- `UNKNOWN` — `{ id: 'unknown', name: 'Unknown License', url: '' }`.
- `FAMILY_KINDS` — `['Any', 'No Fit', 'Text and Display', 'Script',
  'Decorative', 'Pictorial']`.
- `firstUrl(text)` → the first `http(s)://` URL of a text, without trailing
  punctuation, or `''`.
- `licenceType(licence, copyright, url)` → `null` when all three are empty;
  otherwise the first licence whose word matches any of the three, with its
  `url`; or `UNKNOWN` with the URL found in the text when none matches.
- `embedding(fsType)` → `''` for null or empty; else `Installable embedding`
  (bit 0, or no restriction bit), `Editable embedding` (8), `Preview & print
  embedding` (4) or `Restricted license embedding` (2) — the least
  restrictive bit wins — plus `; no subsetting` (bit 0x100, preview and
  editable levels only) and `; bitmap embedding only` (bit 0x200).
- `familyKind(panose)` → the name of `panose[0]` or `''`.
- Build 18 (from tuna-fonts' feature list): `FEATURES` — the 12 OpenType
  features in order: `{ id, name, tags }` (`smcp`, `c2sc`, `onum`, `lnum`,
  `tnum`, `pnum`, `liga`, `dlig`, `swsh`, `salt`, `frac`, `zero`);
  `featureSummary(tags)` → one line with the known features in that order as
  `Name (tag)`, `ss01`–`ss20` as `Stylistic set (ss01)` or `Stylistic sets
  (ss01, ss02)` (sorted), then any other tag as it is; `''` for no tag.

## `js/cmfind.js`

Character map search (Build 16, from Font Manager's character map search bar).
Browser global `window.FontCraftCharmapFind`; Node
`require('./js/cmfind.js')`.

- `parse(raw)` → `{ text, kind, cp, name }`; `kind` is `'empty'` (nothing
  typed), `'code'` (`#65`, `&#65` decimal; `U+0041`, `0x41`, `&#x41` hex; a
  bare hex code point of 3–6 digits such as `0410`), `'character'` (one
  character, its code point in `cp`), `'name'` (a glyph-name substring in
  `name`, in lower case) or `'none'` (a code point prefix with no number).
- `matches(cp, parsed, nameOf)` → true when `cp` matches the parsed search;
  `nameOf(cp)` gives the glyph name of a character (the app passes
  `Model.glyphName`).
- `filter(cps, raw, nameOf)` → `{ parsed, cps }`; the code points that match,
  in their order; an empty search returns a copy of the list, `'none'` an
  empty list.
- `status(raw, count, where)` → `''` for an empty search, otherwise
  `Search "uni04": 32 characters.`, `Search "U+0041": 1 character.`,
  `Search "uni04" in Russian: 32 characters.` or
  `No character matches "zzz".` (`where` is the language name).

## `js/organize.js`

Family organizer (Build 17, from ZFontManager's tags, favorites, notes and
library data export). Browser global `window.FontCraftOrganize`; Node
`require('./js/organize.js')`.

- `KEY` `'fontcraft.organize.v1'`, `MAX_TAGS` 12, `TAG_LEN` 24, `NOTE_LEN`
  1000, `FAMILY_LEN` 80.
- `cleanTag(v)` → one tag: spaces squeezed, trimmed, at most `TAG_LEN`.
- `tagsFrom(input)` → tag list from an array or text split on commas: cleaned,
  no doubles in any case, at most `MAX_TAGS`.
- `entry(raw)`, `blank()` → `{ favorite, tags, note, at }` (`at` in
  milliseconds, 0 when not known); `empty(raw)` → true when it carries no
  favorite, no tags and an empty note.
- `clean(raw)` → map of family → entry from an object or its JSON text; bad
  values dropped, empty families left out.
- `get(map, family)` → the entry of one family or a blank one; `set(map,
  family, raw, at)` → new map (entry removed when empty); `favorite(map,
  family, on, at)`, `addTag(map, family, tag, at)`, `removeTag(map, family,
  tag, at)`, `setNote(map, family, note, at)` → new maps.
- `merge(map, imported)` → new map: the favorite of either wins, tags unite,
  an imported note replaces the note when it is not empty, the later `at` is
  kept.
- `list(map)` → `[{ family, favorite, tags, note, at }]` sorted by family;
  `allTags(map)` → every tag once, sorted.
- `filter(map, opts)` → the rows that pass `opts = { query, tag, favorites }`
  (query: part of the family name, a tag or the note; `tag`: a tag on the
  family; `favorites`: starred families only).
- `toJSON(map)` → text of an organizer file `{ app: 'fontcraft', kind:
  'organize', version: 1, families: [...] }`; `fromJSON(raw)` → map, throws
  `Not a FontCraft organizer file.` or `This organizer file version is not
  supported.`

## `js/compare.js`

Compare fonts side by side (Build 17, from ZFontManager's compare view).
Browser global `window.FontCraftCompare`; Node `require('./js/compare.js')`.

- `MIN` 2, `MAX` 4, `MIN_SIZE` 12, `MAX_SIZE` 96, `DEFAULT_SIZE` 40.
- `clampSize(value)` → whole px from 12 to 96; `DEFAULT_SIZE` for a value
  that is not a number (and for null, undefined, `''`, booleans).
- `pick(lanes, ids)` → the lanes whose `id` is in `ids` (array or Set), in
  lane order, at most `MAX`.
- `enough(ids)` → true for 2 to 4 ids.
- `defaultPick(lanes)` → the ids of the first `MIN` lanes (this project, then
  the source font or the newest backup).
- `coverageNote(have, total)` → `''` when the sample has no characters,
  `All 6 characters of the sample are in this font.`, `This font has 3 of 35
  characters of the sample (32 missing).` or `None of the 5 characters of
  the sample are in this font.` (singular for one character).
- Build 19 (from Typestash's compare views and `metrics_of`): `VIEWS` (`'cols'`,
  `'rows'`, `'overlay'`), `cleanView(view)` → a view id, `'cols'` for anything
  else; `word(text)` → the first word of the sample, up to 16 characters,
  `'Handgloves'` when there is none; `METRICS` (list of `{ id, name }`:
  `xHeight`, `capHeight`, `ascender`, `descender`, `width`);
  `metricsOf({ unitsPerEm, xHeight, capHeight, ascender, descender, meanWidth })`
  → fractions of the em rounded to 3 decimals, descender positive (a unitsPerEm
  that is not positive counts as 1000); `metricMax(items)` → the largest value
  of each metric across `{ metrics }` items; `metricPct(value, max)` → bar
  width 0–100 (at least 4 for a value above 0); `metricText(value)` → 3
  decimals or `—`.

## `js/pairing.js`

Pair a heading font with a body font (Build 19, from Typestash's Pairing
section). Browser global `window.FontCraftPairing`; Node
`require('./js/pairing.js')`.

- `MIN` 2; `MIN_TITLE_SIZE` 20, `MAX_TITLE_SIZE` 96, `TITLE_SIZE` 40;
  `MIN_BODY_SIZE` 12, `MAX_BODY_SIZE` 32, `BODY_SIZE` 18; `TITLE`, `TEXT`
  (the starting heading and two-paragraph body text).
- `CONTRAST` — body categories that go with a heading category: `serif` →
  `['sans']`; `sans` → `['serif', 'sans']`; `display`, `script`, `other` →
  `['sans', 'serif']`; `mono` → `['sans']`.
- `cleanCat(cat)` → a `CONTRAST` key in lower case, else `''`.
- `others(lanes, headingId)` → the lanes except the heading lane, in order.
- `pick(lanes, headingId, bodyId)` → `{ heading, body }` lanes; `null` when
  one is missing or when both are the same lane.
- `suggest(lanes, headingId, rand)` → id of a body lane: the other lanes whose
  category is in `CONTRAST[heading.cat]` (or `['sans']` when the heading has no
  known category); when that pool is empty, every other lane. `rand` is a
  number source (Math.random by default). `''` when there is no other lane.
- `swap(headingId, bodyId)` → `{ heading: bodyId, body: headingId }`.
- `ensure(lanes, headingId, bodyId, rand)` → a usable `{ heading, body }`: a
  heading that is not a lane falls back to the first lane; a body that is
  missing, the heading or not a lane is suggested. `''` for both when there
  are no lanes.
- `clampTitleSize(value)` → 20–96 px, 40 for a non-number; `clampBodySize(value)`
  → 12–32 px, 18 for a non-number.

## `js/ufo.js`

UFO (Unified Font Object) packages (Build 22, from FontForge; the format is
the UFO 3 specification at unifiedfontobject.org, GLIF format 2). Browser
global `window.FontCraftUFO`; Node `require('./js/ufo.js')` (it takes
`js/zip.js` and `js/model.js`).

- `FORMAT_VERSION` 3, `CREATOR` `'org.xoxide101.fontcraft'`, `COORD` 16384.
- `xmlEscape(text)`; `plist(value)` → XML plist text (dict keys sorted);
  `parsePlist(text)` → the value (dict, array, string, integer, real,
  true, false); throws for a bad plist.
- `contourPoints(contour)` → GLIF points `{ x, y, type }` of a closed
  contour: `line`, `qcurve` or `offcurve`, starting at an on-curve point (or
  all `offcurve` when there is none); never `move`. `contourNodes(points)` →
  model nodes from GLIF points (the reverse, with cubic `curve` converted).
  `cubicNodes(p0, c1, c2, p3)` → two quadratic segments `[off, on, off, on]`
  (split at the middle, control = (3 (c1 + c2) − p0 − p3) / 4).
- `glif(glyph)` → GLIF format 2 text (advance, unicode hex, outline
  contours). `parseGlif(text)` → `{ name, advance, unicodes, contours,
  components }`; throws for text without a `<glyph>` element.
- `fileName(name, used)` → safe `.glif` file name (`_2`, `_3` on a clash;
  `used` holds lower-case names already taken and is updated).
- `toFiles(font, { folder })` → `{ path: text }`: `metainfo.plist`,
  `fontinfo.plist`, `layercontents.plist` (`public.default` → `glyphs`),
  `lib.plist` (`public.glyphOrder`), `glyphs/contents.plist`,
  `glyphs/<name>.glif`, and `kerning.plist` when the font has kerning pairs;
  every path starts with `folder/` when `folder` is given.
- `zipOf(font, options)` → `Uint8Array`, a stored zip of `toFiles`.
- `fromFiles(files)` → `{ font, stats, formatVersion, creator }` from a UFO
  file set (paths with or without a `.ufo/` folder; text or bytes). `font` is
  a clean model font: glyph names by `Model.glyphName(cp)` from the first
  Unicode value, advance from the GLIF, contours, and kerning pairs by glyph
  name; `notdef` is always kept. `stats`: `files`, `glyphs`, `noUnicode`,
  `components`, `unreadable`, `skipped`. Throws an Error with a reason when
  there is no `metainfo.plist`, the format version is above 3, a plist is
  bad, or no glyph has a Unicode value.
- `fromZip(bytes)` → `fromFiles` of `FontCraftZip.readZip(bytes)`.
- `looksLikeUFO(names)` → true when a zip file list has a `metainfo.plist`.

## `js/quicklook.js`

QuickLook, a large preview of one font at a time (Build 21, from yunatype;
closed source, the README and i18n texts are read). Browser global
`window.FontCraftQuickLook`; Node `require('./js/quicklook.js')`.

- `MIN_SIZE` 16, `MAX_SIZE` 96, `SIZE` 44 (px); `MAX_SAMPLE` 120,
  `MAX_CHARS` 240 (characters); `SAMPLE` `'Handgloves'`.
- `PRESETS` — `{ id, name, text }`: `handgloves`, `pangram`, `numbers`,
  `capitals`, `kana`.
- `KINDS` — the source names of a lane kind: `{ project: 'This project',
  source: 'Source font', backup: 'Backup', builtin: 'Default font (built in)' }`
  (`builtin` is the Build 23 kind of the built-in default font lanes).
- `clampSize(value)` → whole px from 16 to 96, 44 for a bad value.
- `cleanSample(text)` → one trimmed line of at most 120 characters;
  `SAMPLE` when empty.
- `matchPreset(text)` → the id of the preset with this text, or `''`.
- `ensure(lanes, id)` → `id` when it is a lane, else the first lane id, else
  `''`.
- `step(lanes, id, dir)` → the next lane id up (`dir` < 0) or down, with a
  wrap; the first lane for an unknown id; `''` without lanes.
- `weights(lanes, id)` → the lanes with the same family name (trimmed, lower
  case), in list order; the lane itself when it has no family name; `[]` for
  an unknown id.
- `stepWeight(lanes, id, dir)` → the next weight left or right within
  `weights`, with a wrap; `''` for an unknown id.
- `chars(cps, max)` → the printable codepoints from a Set or an array, in
  order without repeats, at most `max` (240): `{ list, total, shown }`.
- `charsNote(set)` → `'No characters.'`, `'63 characters.'` or
  `'Showing 240 of 13,320 characters.'`.
- `details(lane, info)` → ten `{ label, value }` rows: Family, Style, From,
  Glyphs, Units per em, Ascender, Cap height, x-height, Descender (with a
  minus sign) and Average width, from `info = { upm, glyphs, metrics }` with
  the metrics of `Compare.metricsOf`.
- `status(lane, size, glyphs, pos)` → `'QuickLook: B21 Sans Regular ·
  44 px · 63 glyphs · font 1 of 3.'` (`pos = { index, count }`).
- `fmt(n)` → a whole number with thousands commas.

## `js/appfont.js`

App font, weights and text styles (Build 20, from mtpFontManager's
`FontManager`, `AppFont` and Dynamic Types). Browser global
`window.FontCraftAppFont`; Node `require('./js/appfont.js')`.

- `KEY` `fontcraft.appfont.v1`, `DEFAULT_APP` `'project'`, `DEFAULT_CATEGORY`
  `'l'`.
- `WEIGHTS` — the nine weights `{ id, name }`: `ultraLight` Ultra Light,
  `thin` Thin, `light` Light, `regular` Regular, `medium` Medium, `semibold`
  Semibold, `bold` Bold, `heavy` Heavy, `black` Black.
- `STYLES` — the eleven text styles `{ id, name, size, weight, sample }`
  (Large sizes 34, 28, 22, 20, 17, 17, 16, 15, 13, 12, 11; default weight
  `semibold` for `headline`, `regular` for the rest).
- `CATEGORIES` — the twelve content sizes `{ id, name, scale }`: `xs`, `s`,
  `m`, `l` (scale 1), `xl`, `xxl`, `xxxl`, `ax-m`, `ax-l`, `ax-xl`, `ax-xxl`,
  `ax-xxxl` (factors 0.82 to 2).
- `weightById(id)`, `styleById(id)`, `categoryById(id)` → the entry or `null`;
  `weightName(id)` → the title or `''`.
- `cleanWeight(id, fallback)` → a weight id, else `fallback` when it is a
  weight, else `'regular'`; `cleanCategory(id)` → a category id, else `'l'`;
  `defaultRole(styleId)` → the default weight of the style.
- `cleanWeights(raw)` → all nine weights → a trimmed font id or `''`;
  `cleanRoles(raw)` → all eleven styles → a weight id (the default weight for
  a bad value).
- `defaults()` → `{ app: 'project', category: 'l', weights, roles }`;
  `clean(raw)` → a usable mapping from an object or JSON text (`app` is a
  non-empty string or `'project'`).
- `roleOf(styleId, roles)` → the weight id of the style; `resolve(styleId,
  mapping)` → the font id: the font of the style's weight, else `mapping.app`,
  else `''`; `used(mapping)` → the font ids the styles draw with, once each,
  in style order.
- `scaledSize(styleId, categoryId)` → `round(size × scale)`, at least 1 px;
  `0` for an unknown style; an unknown category counts as Large.

## `js/category.js`

Category of a font file (Build 18, from tuna-fonts' `categoria.rs`). Browser
global `window.FontCraftCategory`; Node `require('./js/category.js')`.

- `CATEGORIES` — `{ sans: 'Sans serif', serif: 'Serif', script: 'Script',
  display: 'Display', mono: 'Monospace', other: 'Other scripts' }`.
- `SUBS` — `{ serif: { oldstyle: 'Old style', transitional: 'Transitional',
  modern: 'Modern (Didone)', slab: 'Slab serif' }, sans: { grotesque:
  'Grotesque', humanist: 'Humanist', geometric: 'Geometric', rounded:
  'Rounded' } }`.
- `classify({ family, panose, familyClass, codepages, unicode })` →
  `{ id, name, sub, subName }`. Other scripts first (a name of another
  script or a word `jp`, `kr`, `hk`, `cn`, `cjk`, `yu`, or no Latin code page
  and Unicode Latin clear); then monospace (PANOSE kind 2 with proportion 9,
  or a name with `mono`, `code`, `courier`, `typewriter`, `terminal`,
  `fixedsys`, `consol`); display (PANOSE kind 5, class 12, dingbat names);
  script (PANOSE kind 3, class 10, script names); display (PANOSE kind 4,
  class 9); serif or sans by PANOSE serif style 2–10 / 11–15, then
  sFamilyClass 1–5 and 7 / 8, then the name; else display. The subcategory
  only for serif and sans: the name first, then the sFamilyClass subclass
  (sans only when the class is 8), then PANOSE (square serifs, high
  contrast, 14 humanist, 15 rounded); `sub` and `subName` are `''` otherwise.
  Missing or odd facts fall back to `display`.

## `js/collection.js`

Font collections, `.ttc` and `.otc` (Build 18, from tuna-fonts' collection
reader). Browser global `window.FontCraftCollection`; Node
`require('./js/collection.js')`.

- `MAX_FACES` 256.
- `isCollection(bytes)` → true when the bytes start with `ttcf`.
- `read(bytes)` → `{ version, faces }`: one face per entry of the collection
  header with `index`, `offset`, `sfnt`, `outline` (`'truetype'` or `'cff'`),
  `family`, `style`, `fullName`, `postScriptName`, `glyphCount` and `tables`
  (sorted tags); a face that cannot be read has `error` instead. Throws for a
  file that is not a collection, an unknown version, no fonts, more than
  `MAX_FACES`, or a list that runs outside the file.
- `extract(bytes, index)` → `Uint8Array` of that face as a plain font: new
  sorted table directory, tables in a row and 4-byte aligned, table checksums
  and `head.checkSumAdjustment` set again. Throws for a missing index or a
  face with an error.
- `label(face)` → `Family · Style` or `Face N`.

## `js/palette.js`

Command palette rules (Build 12, from ZFontManager's command palette). Browser
global `window.FontCraftPalette`; Node `require('./js/palette.js')`.

- `build(menus, themes)` → `[{ cmd, label, menu, keys, hint, need }]`: one
  entry for each menu item with a `cmd` (separators skipped) and one per theme
  as `theme:<id>`, labelled `Theme: <name>` in menu `Appearance`.
- `filter(items, query)` → new array. An empty query returns a copy of the
  list. Every word of the query must match, case-insensitive, against the
  label, menu, hint or shortcut. Score per word: 5 exact label, 4 label start,
  3 start of a word in the label, 2 inside the label, 1 in the menu, hint or
  shortcut. Higher totals come first; equal scores keep the list order.
- `step(list, active, delta)` → next index moving by +1 or -1 with wrap,
  skipping entries with `disabled: true`; `active` may be -1 (nothing picked
  yet); -1 when no entry can be picked.

## `js/specimen.js`

Specimen sheet layout (Build 12, from ZFontManager's Export specimen).
Browser global `window.FontCraftSpecimen`; Node
`require('./js/specimen.js')`. No DOM and no canvas: the app draws the rows on
a canvas and saves the PNG.

- `WIDTH` 1200, `MARGIN` 72, `SIZES` `[14, 20, 28, 38, 52, 72, 100]`,
  `DEFAULT_SAMPLE` `'Handgloves'`, `MAX_SAMPLE` 60.
- `cleanSample(text, caps)` → single spaces, fallback `Handgloves`, capitals
  when `caps`, at most 60 characters.
- `fileName(family, style)` → `<family>-<style>-specimen.png` in lower case
  with dashes; `Regular` is left out; `font-specimen.png` when empty.
- `alphaGroups(cps)` → `{ upper, lower, digits, punct, extra }`: A–Z, a–z,
  0–9, the punctuation and symbols of PUNCT that the font has (in PUNCT
  order), then the other printable characters (>= U+00A0) in code point order
  (up to 120). `cps` is an array or a Set.
- `wrap(text, px, face, weight, maxW, measure)` → lines; breaks at spaces and
  between characters when a word is wider than a line.
- `sheet(info)` → `{ width, height, name, rows, rules, sample, sizes }`.
  `info` = `{ family, style, designer, licence, unitsPerEm, glyphCount, cps,
  sample, caps, measure }`; `measure(text, px, face, weight)` gives widths in
  pixels (`'font'` = the font shown, `'ui'` = labels); without it widths are
  estimated. A row is `{ kind, text, x, y, px, face, weight, color }`
  (baseline `y` from the top; `color` is `'fg'` or `'muted'`); kinds: `title`,
  `meta`, `credit`, `alphabet`, `size`, `sample`, `footer`. A rule is
  `{ x, y, w }`.

## `js/style.js`

Appearance helpers (Build 12, from ZFontManager's theme editor). Browser
global `window.FontCraftStyle`; Node `require('./js/style.js')`.

- `ACCENTS` — six accent presets: `#c2185b`, `#2563eb`, `#15803d`, `#b45309`,
  `#7c3aed`, `#0f766e`.
- `UI_FONTS` — `[{ id, name, stack }]`: `default` (empty stack, the stylesheet
  default), `serif` (Georgia, Times New Roman, serif), `mono` (ui-monospace,
  SFMono-Regular, Menlo, Consolas, monospace).
- `cleanHex(value)` → `'#rrggbb'` lower case from `#abc`, `abc`, `#AABBCC`;
  null for anything else.
- `luminance(hex)` → relative luminance 0..1 (0 for a bad value).
- `contrastInk(hex)` → `'#161412'` on an accent with luminance above 0.45,
  else `'#ffffff'`.
- `soft(hex, dark)` → the accent with alpha `26` (dark theme) or `1f` (light
  theme); null for a bad value.
- `appearanceFrom(raw)` → `{ accent: null | '#rrggbb', font: 'default' |
  'serif' | 'mono' }`; bad values fall back to null and `'default'`.
- `fontStack(id)` → the CSS font stack of an interface font; `''` for default
  or an unknown id.

## `js/app.js` and browser storage

The studio keeps its state inside its own closure (no public bridge yet).
Keys and stores:

| Where | What |
| --- | --- |
| localStorage `fontcraft.project.v1` | The open project (`serializeFont` text; overlay only for imported fonts) |
| localStorage `fontcraft.ui.v1` | `{ picked, tool, shape, tab, zoom, gridCols, trace }` (`trace` = `{ preset, threshold, paths, corners, noise, snap, preview }`) |
| localStorage `fontcraft.library.v1` | Library source: `{ source: 'auto' | 'custom', url }` (Build 9) |
| localStorage `fontcraft.theme.v1` | Colour theme id: `system` (default) or `light`, `dark`, `solarized`, `dracula`, `nord`, `gruvbox`, `one-dark` (Build 11) |
| localStorage `fontcraft.appearance.v1` | Accent colour and interface font: `{ accent: null | '#rrggbb', font: 'default' | 'serif' | 'mono' }` (Build 12) |
| IndexedDB `fontcraft` → object store `sources` | `key → Uint8Array` of each imported source font |

Every storage call is wrapped in try/catch. On start the app loads the saved
project and reconnects `font.source` from IndexedDB by key; if the bytes are
missing (another browser, cleared data) the overlay still opens and the
Source font block explains how to reconnect. Picture guides (`state.guides`,
keyed by codepoint) and the trace preview are kept for the session only and
are not saved.

`fontcraft.ui.v1` is unchanged by Builds 6–14: the spacing sample, mode and
open state, and the Send package stay in memory (`spacing`, `sendBuild` in
`js/app.js`); the kerning pairs live in the project (`font.kerning`).
Auto-spacing changes only the project (node positions and advances, one undo
step each). Imported `.woff`/`.woff2` sources are stored unpacked as sfnt
bytes under the sfnt key. The loaded library list, the open category and the
running download stay in memory (`library` in `js/app.js`); a font imported
from the library is stored as its sfnt bytes like a local file. Build 10
adds no key: the Transform fields and the Validate list live in their
dialogs and follow the project (each command and each Fix is one `mutate`
step). Build 11 adds `fontcraft.theme.v1` (the Appearance theme; System is
saved as `system` and follows `prefers-color-scheme`). The Copy outline
clipboard (`state.clipboard`), the picked language (`langPicked`), the snap
guides and the open theme or language dialog stay in memory. Build 12 adds
`fontcraft.appearance.v1` (the accent colour override, `null` for the theme
accent, and the interface font id). The accent overrides are inline CSS
variables on `<html>` set by `applyAppearance` from `applyTheme`; the canvas
reads `--accent` through `theme()`. The palette rows (`palette`), the specimen
sheet (`specimen`: sheet name, ready mark and note) and the character map
(`charmap`: shown count and size) stay in memory. The specimen and character
map build a `FontFace` from the project with `TTF.buildTTF` (families
`FontCraftSpecimen<N>` and `FontCraftCharMap<N>`, the shared counter
`projectFace`), added to `document.fonts` and deleted when the dialog closes.
The start screen opens when `fontcraft.project.v1` is missing on load and
adds no key of its own. Build 13 adds no key: `updateCategories` recomputes
the categories on each change, `openProperties` fills the three tables of
`#properties-dialog` when it opens, and the character map state (`charmap`)
gains `lang`, the picked language of `#cm-lang` (`''` = all characters).
`renderCharmap` lists `Langs.chars(lang)` and counts with `Langs.coverage`
(`have.length` of `total`, `missing.length` missing). Build 14 adds no key:
`renderPreviewPreset` fills `#pv-preset-note` from `Scripts.match` and
`Scripts.textStats` when the sample text is a preset or a script sample;
`renderScripts` fills `#lang-scripts` from `Scripts.list`; `charmap.picked`
(the clicked character, shown with `sel` and `aria-pressed`) and `#cm-info`
(`charmapInfoText`: code point, glyph name, advance, shapes and points)
stay in memory. Build 15 adds `fontcraft.backups.v1` (`FontCraftBackup.KEY`):
an array of `{ id, at, family, style, glyphs, chars, size, text }`, newest
first, at most 3; `loadBackups` reads it at start and every change writes it
back. The preflight report is computed in `openProperties` and the source
copy plan in `renderSourceCopy`; neither adds a key. Build 16 adds no key:
`charmap.query` (the Find text of the character map), `charmap.found` (the
matching code points) and `charmap.parsed` stay in memory; the licence type,
embedding and family kind are computed from the project and the source font
when Font properties opens. Build 17 adds `fontcraft.organize.v1`
(`FontCraftOrganize.KEY`): a map of family → `{ favorite, tags, note, at }`;
`loadOrganize` reads it at start and every change in the Organize dialog
writes it back. The organizer filters (`org`), the compare lanes
(`compare.lanes`, `compare.picked`, `compare.items`, `compare.key`) and the
compare fonts (`FontCraftCompare<N>` `FontFace`s, deleted when the dialog
closes or the lanes change) stay in memory. Build 18 adds no key: the
collection bytes, face list and pick (`collection`) and the drop depth stay in
memory; an imported face is stored as a source font under its own key in
IndexedDB, like any imported font. Build 19 adds no key: the pair state and
its `FontCraftPair<N>` `FontFace`s, and the compare view and hidden overlay
layers (`compare.view`, `compare.hidden`), stay in memory. Build 20 adds
`fontcraft.appfont.v1` (`FontCraftAppFont.KEY`) for the app font mapping;
the `FontCraftApp<N>` `FontFace`s stay in memory. Build 21 adds no key:
the QuickLook font, sample text and size, and the `FontCraftLook<N>`
`FontFace`s, stay in memory.

Build 23 adds no key: `grid` (the grid reference on/off) and `ref` (the
reference font id) ride in `fontcraft.ui.v1`. Build 24 adds no key either:
the Add characters dialog state (`chars`), the Image to font lists, sheet
picture, plan and busy flag (`imgfont`) stay in memory; added characters and
converted glyphs are ordinary project glyphs (up to `Model.LIMITS.glyphs`
4,096).
Build 25 adds no module and no key: `#imgfont-btn` (Characters ribbon group)
and `#start-imgfont` (start screen) call the same `openImgFont` (the start
screen closes first).
Build 26 changes no key either: `loadBuild` writes ` · Build <build>` into
`#build-rev` (the static fallback in `index.html` is ` · Build 26`), matching
`#status-build`; the `.pill` element reads `Works offline`; `.glyph-group h3`
loses its uppercase transform.
