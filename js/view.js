/* FontCraft — canvas view math (js/view.js).
 *
 * The glyph box (the viewBox built from the font metrics) is laid out on the
 * canvas. Zoom 1 is "fit": the whole box sits in the frame. A zoom above or
 * below 1 scales around the box centre. Pan is in font units; 0, 0 keeps the
 * box centred.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftView = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 8;
  const ZOOM_STEP = 0.25; // one button or key step: 25% of fit
  const WHEEL_STEP = 1.25; // one wheel notch

  function clampZoom(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 1;
    return Math.round(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, n)) * 1000) / 1000;
  }

  /* One step in (direction > 0) or out (direction < 0), 25% at a time. */
  function zoomStep(zoom, direction) {
    const step = direction >= 0 ? ZOOM_STEP : -ZOOM_STEP;
    return clampZoom(clampZoom(zoom) + step);
  }

  function zoomWheel(zoom, zoomIn) {
    return clampZoom(clampZoom(zoom) * (zoomIn ? WHEEL_STEP : 1 / WHEEL_STEP));
  }

  function percent(zoom) {
    return Math.round(clampZoom(zoom) * 100) + '%';
  }

  /* Place the glyph box on a cssW x cssH canvas.
   * Returns the draw scale, the screen position of font unit (0, 0), and the
   * paper rectangle (left, top, width, height in CSS pixels). */
  function layout(box, cssW, cssH, zoom, pan, pad) {
    const z = clampZoom(zoom);
    const px = pan && Number.isFinite(pan.x) ? pan.x : 0;
    const py = pan && Number.isFinite(pan.y) ? pan.y : 0;
    const margin = Number.isFinite(pad) ? pad : 0;
    const unitsW = Math.max(1, box.xMax - box.xMin);
    const unitsH = Math.max(1, box.yMax - box.yMin);
    const fit = Math.max(0.0001, Math.min((cssW - margin * 2) / unitsW, (cssH - margin * 2) / unitsH));
    const scale = fit * z;
    const midX = (box.xMin + box.xMax) / 2;
    const midY = (box.yMin + box.yMax) / 2;
    const originX = cssW / 2 - (midX + px) * scale;
    const baselineY = cssH / 2 + (midY + py) * scale;
    return {
      scale: scale,
      originX: originX,
      baselineY: baselineY,
      left: originX + box.xMin * scale,
      top: baselineY - box.yMax * scale,
      width: unitsW * scale,
      height: unitsH * scale
    };
  }

  /* A grid reference for a font: lines every `step` font units, with a
   * stronger line every `major` units. The step gives 16 to 32 rows in the
   * em: 50 units for 1000 upm (major 200), 128 for 2048 upm (major 512), 64
   * for 1024 upm, 256 for 4096 upm. A font with an unusual em gets a step of
   * about em / 16. Returns { step, major }. */
  const GRID_STEPS = [10, 20, 25, 32, 40, 50, 64, 100, 128, 160, 200, 250, 256, 320, 400, 500, 512, 640, 1000, 1024, 1280, 2048, 4096];

  function gridStep(unitsPerEm) {
    const upm = Number.isFinite(unitsPerEm) && unitsPerEm > 0 ? unitsPerEm : 1000;
    let step = 0;
    for (const s of GRID_STEPS) {
      const rows = upm / s;
      if (rows >= 16 && rows <= 32) step = Math.max(step, s);
    }
    if (!step) step = Math.max(1, Math.round(upm / 16));
    return { step: step, major: step * 4 };
  }

  /* New pan so the font unit under screen point (px, py) stays under the
   * pointer when the view scale changes from `scale` to `nextScale`. */
  function panForZoom(pan, px, py, cssW, cssH, scale, nextScale) {
    const from = pan || { x: 0, y: 0 };
    if (!(scale > 0) || !(nextScale > 0)) return { x: from.x, y: from.y };
    const k = 1 / scale - 1 / nextScale;
    return {
      x: from.x + (px - cssW / 2) * k,
      y: from.y - (py - cssH / 2) * k
    };
  }

  /* Pan for a drag or a wheel move given in screen pixels. A drag right moves
   * the paper right; a wheel scroll down moves the paper up. */
  function panBy(pan, dxPx, dyPx, scale) {
    const from = pan || { x: 0, y: 0 };
    if (!(scale > 0)) return { x: from.x, y: from.y };
    return { x: from.x - dxPx / scale, y: from.y + dyPx / scale };
  }

  return {
    MIN_ZOOM: MIN_ZOOM,
    MAX_ZOOM: MAX_ZOOM,
    ZOOM_STEP: ZOOM_STEP,
    WHEEL_STEP: WHEEL_STEP,
    clampZoom: clampZoom,
    zoomStep: zoomStep,
    zoomWheel: zoomWheel,
    percent: percent,
    gridStep: gridStep,
    layout: layout,
    panForZoom: panForZoom,
    panBy: panBy
  };
});
