const test = require('node:test');
const assert = require('node:assert/strict');
const View = require('../js/view.js');

// A 1000 upm glyph box with the 100-unit side margins and 150-unit top/bottom.
const BOX = { xMin: -100, xMax: 1100, yMin: -350, yMax: 1150 };

function close(a, b, eps) {
  assert.ok(Math.abs(a - b) <= (eps || 1e-6), a + ' != ' + b);
}

test('layout at zoom 1 (fit) centres the box with the pad on the tight side', () => {
  const lay = View.layout(BOX, 600, 500, 1, { x: 0, y: 0 }, 20);
  // Box is 1200 x 1500: the height is the tight side.
  close(lay.height, 460);
  close(lay.width, (460 * 1200) / 1500);
  close(lay.left, (600 - lay.width) / 2);
  close(lay.top, 20);
  close(lay.scale, 460 / 1500);
});

test('layout maps the origin and the baseline from the box metrics', () => {
  const lay = View.layout(BOX, 600, 500, 1, null, 20);
  close(lay.originX + BOX.xMin * lay.scale, lay.left);
  close(lay.baselineY - BOX.yMax * lay.scale, lay.top);
  // Font unit (0, 0) sits at the mapped origin and inside the paper.
  assert.ok(lay.originX > lay.left && lay.originX < lay.left + lay.width);
  assert.ok(lay.baselineY > lay.top && lay.baselineY < lay.top + lay.height);
});

test('zoom 2 doubles the scale and keeps the box centre at the canvas centre', () => {
  const a = View.layout(BOX, 600, 500, 1, { x: 0, y: 0 }, 20);
  const b = View.layout(BOX, 600, 500, 2, { x: 0, y: 0 }, 20);
  close(b.scale, a.scale * 2);
  const midX = (BOX.xMin + BOX.xMax) / 2;
  const midY = (BOX.yMin + BOX.yMax) / 2;
  close(b.originX + midX * b.scale, 300);
  close(b.baselineY - midY * b.scale, 250);
});

test('pan moves the box in font units (positive x right, positive y up)', () => {
  const a = View.layout(BOX, 600, 500, 2, { x: 0, y: 0 }, 20);
  const b = View.layout(BOX, 600, 500, 2, { x: 100, y: 50 }, 20);
  close(b.left, a.left - 100 * a.scale);
  close(b.top, a.top + 50 * a.scale);
});

test('clampZoom, zoomStep, zoomWheel and percent stay in range with round steps', () => {
  assert.equal(View.clampZoom(0.01), View.MIN_ZOOM);
  assert.equal(View.clampZoom(100), View.MAX_ZOOM);
  assert.equal(View.clampZoom('bad'), 1);
  assert.equal(View.zoomStep(1, 1), 1.25);
  assert.equal(View.zoomStep(1.25, -1), 1);
  assert.equal(View.zoomStep(View.MIN_ZOOM, -1), View.MIN_ZOOM);
  assert.equal(View.zoomStep(View.MAX_ZOOM, 1), View.MAX_ZOOM);
  assert.equal(View.zoomWheel(1, true), 1.25);
  assert.equal(View.zoomWheel(View.MAX_ZOOM, true), View.MAX_ZOOM);
  assert.equal(View.percent(1), '100%');
  assert.equal(View.percent(1.25), '125%');
  assert.equal(View.percent(0.75), '75%');
});

test('panForZoom keeps the font unit under the pointer in place', () => {
  const cssW = 600;
  const cssH = 500;
  const pad = 20;
  const zoom = 1.25;
  const startPan = { x: 40, y: -25 };
  const a = View.layout(BOX, cssW, cssH, zoom, startPan, pad);
  const nextZoom = 2;
  const nextScale = a.scale * (nextZoom / zoom);
  const px = 420;
  const py = 130;
  const ux = (px - a.originX) / a.scale;
  const uy = (a.baselineY - py) / a.scale;
  const nextPan = View.panForZoom(startPan, px, py, cssW, cssH, a.scale, nextScale);
  const b = View.layout(BOX, cssW, cssH, nextZoom, nextPan, pad);
  close(b.originX + ux * b.scale, px);
  close(b.baselineY - uy * b.scale, py);
});

test('panBy moves the paper with a drag and against a wheel scroll', () => {
  assert.deepEqual(View.panBy({ x: 0, y: 0 }, 10, 0, 2), { x: -5, y: 0 }); // drag right
  assert.deepEqual(View.panBy({ x: 0, y: 0 }, 0, 10, 2), { x: 0, y: 5 }); // drag down
  // Wheel scroll down: the paper moves up, so pan.y falls.
  assert.deepEqual(View.panBy({ x: 0, y: 0 }, 0, -30, 2), { x: 0, y: -15 });
});

// Build 23: the grid reference of the canvas (font units).
test('gridStep: a step that gives 16 to 32 rows in the em, major every 4 steps', () => {
  assert.deepEqual(View.gridStep(1000), { step: 50, major: 200 });
  assert.deepEqual(View.gridStep(2048), { step: 128, major: 512 });
  assert.deepEqual(View.gridStep(1024), { step: 64, major: 256 });
  assert.deepEqual(View.gridStep(4096), { step: 256, major: 1024 });
  assert.deepEqual(View.gridStep(600), { step: 32, major: 128 });
  assert.deepEqual(View.gridStep(1250), { step: 64, major: 256 });
  // No step in the list fits a tiny em: about em / 16.
  assert.deepEqual(View.gridStep(16), { step: 1, major: 4 });
  // A missing or bad em falls back to 1000.
  assert.deepEqual(View.gridStep(0), { step: 50, major: 200 });
  assert.deepEqual(View.gridStep(NaN), { step: 50, major: 200 });
  for (const upm of [256, 500, 1000, 1024, 2048, 4096]) {
    const g = View.gridStep(upm);
    const rows = upm / g.step;
    assert.ok(rows >= 16 && rows <= 32, upm + ' gives ' + rows + ' rows');
    assert.equal(g.major, g.step * 4);
  }
});
