const test = require('node:test');
const assert = require('node:assert/strict');
const Model = require('../js/model.js');
const Curve = require('../js/curve.js');

function area(nodes) {
  return Curve.flattenRing(nodes).reduce(function (sum, p, i, arr) {
    const q = arr[(i + 1) % arr.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0) / 2;
}

function maxFlattenDistance(a, b) {
  const ra = Curve.flattenRing(a, 0.05);
  const rb = Curve.flattenRing(b, 0.05);
  let worst = 0;
  for (const p of ra) {
    let best = Infinity;
    for (let i = 0; i < rb.length; i++) {
      const q = rb[i];
      const r = rb[(i + 1) % rb.length];
      const dx = r[0] - q[0];
      const dy = r[1] - q[1];
      const len = dx * dx + dy * dy;
      const t = len ? Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / len)) : 0;
      best = Math.min(best, Math.hypot(p[0] - (q[0] + dx * t), p[1] - (q[1] + dy * t)));
    }
    worst = Math.max(worst, best);
  }
  return worst;
}

test('normalize starts on an on-curve point and makes implied midpoints explicit', () => {
  const off = [
    { x: 0, y: 100, on: false },
    { x: 100, y: 100, on: true },
    { x: 100, y: 0, on: true }
  ];
  const n1 = Curve.normalize(off);
  assert.equal(n1[0].on, true);
  assert.equal(n1[0].x, 100);
  assert.equal(n1[0].y, 100);
  assert.equal(n1.length, 3);

  // Two off-curve points in a row get an on-curve midpoint between them.
  const two = [
    { x: 0, y: 0, on: true },
    { x: 100, y: 100, on: false },
    { x: 200, y: 100, on: false },
    { x: 300, y: 0, on: true }
  ];
  const n2 = Curve.normalize(two);
  assert.equal(n2.length, 5);
  assert.deepEqual(n2[2], { x: 150, y: 100, on: true });

  // Every node off-curve: the outline passes through the midpoints.
  const allOff = [
    { x: 0, y: 100, on: false },
    { x: 100, y: 100, on: false },
    { x: 100, y: 0, on: false },
    { x: 0, y: 0, on: false }
  ];
  const n3 = Curve.normalize(allOff);
  assert.ok(n3[0].on);
  assert.equal(n3.length, 8);
  assert.equal(Curve.normalize([]).length, 0);
});

test('addPoint splits a line and a curve without changing the outline', () => {
  const rect = Model.rectangleContour(0, 0, 400, 400);
  const onLine = Curve.nearestPoint(rect, 200, 400, 5);
  assert.ok(onLine);
  const split = Curve.addPoint(rect, onLine.seg, onLine.t);
  assert.equal(split.length, 5);
  const added = split[2];
  assert.ok(added.on, 'the new point is on-curve');
  assert.equal(added.x, 200);
  assert.equal(added.y, 400);
  assert.ok(Math.abs(Math.abs(area(split)) - 160000) < 1e-6, 'the square keeps its area');

  // A quadratic curve: split at t = 0.5 and check the shape is unchanged.
  const curve = Curve.normalize(Model.ellipseContour(300, 300, 200, 150));
  const flat = Curve.flattenRing(curve, 0.02);
  const target = flat[3];
  const near = Curve.nearestPoint(curve, target[0], target[1], 2);
  assert.ok(near, 'found the curve near a point on it');
  const cut = Curve.addPoint(curve, near.seg, near.t);
  assert.ok(cut.length > curve.length, 'a curve split adds nodes');
  assert.ok(maxFlattenDistance(curve, cut) < 0.6, 'the curve keeps its shape within half a unit');
  assert.ok(Math.abs(area(cut) - area(curve)) < Math.abs(area(curve)) * 0.01, 'the area is kept within 1%');
});

test('nearestPoint finds a point on the contour and misses beyond the limit', () => {
  const rect = Model.rectangleContour(0, 0, 100, 100);
  const hit = Curve.nearestPoint(rect, 50, 103, 5);
  assert.ok(hit);
  assert.ok(Math.abs(hit.y - 100) < 1e-9);
  assert.ok(Math.abs(hit.x - 50) < 2);
  assert.equal(Curve.nearestPoint(rect, 500, 500, 5), null);
});

test('deletePoint removes a corner with its handles, or a control alone', () => {
  // Square with one node turned smooth: deleting the smooth node leaves a triangle.
  const rect = Model.rectangleContour(0, 0, 400, 400);
  const idx = rect.findIndex((n) => n.x === 400 && n.y === 400);
  const smooth = Curve.togglePoint(rect, idx);
  assert.equal(smooth.kind, 'smooth');
  assert.equal(smooth.nodes.filter((n) => !n.on).length, 2);
  const midSmooth = smooth.nodes.findIndex((n) => n.on && n.x === 400 && n.y === 400);
  const cut = Curve.deletePoint(smooth.nodes, midSmooth);
  assert.equal(cut.length, 3);
  assert.ok(cut.every((n) => n.on));

  // Deleting an off-curve control leaves the two anchors joined by a line.
  const e = Curve.normalize(Model.ellipseContour(300, 300, 200, 150));
  const ctrl = e.findIndex((n) => !n.on);
  const after = Curve.deletePoint(e, ctrl);
  assert.equal(after.length, e.length - 1);
  assert.equal(after.filter((n) => !n.on).length, 3, 'the other three controls stay');
  assert.ok(Curve.segments(after).some((s) => s.type === 'line'), 'a straight line joins the two anchors');
});

test('togglePoint goes corner to smooth and back', () => {
  const rect = Model.rectangleContour(0, 0, 400, 400);
  const idx = rect.findIndex((n) => n.x === 400 && n.y === 0);
  assert.equal(Curve.isSmooth(rect, idx), false);
  const s = Curve.togglePoint(rect, idx);
  assert.equal(s.kind, 'smooth');
  assert.equal(s.nodes.length, 6);
  const pos = s.nodes.findIndex((n) => n.on && n.x === 400 && n.y === 0);
  assert.equal(Curve.isSmooth(s.nodes, pos), true);
  // The handles point along the line between the neighbours (diagonal).
  const before = s.nodes[(pos - 1 + s.nodes.length) % s.nodes.length];
  const after = s.nodes[(pos + 1) % s.nodes.length];
  assert.equal(before.on, false);
  assert.equal(after.on, false);
  assert.ok(before.x > 400 && before.y > 0, 'incoming handle lies along the diagonal');
  assert.ok(after.x < 400 && after.y < 0, 'outgoing handle lies along the diagonal');
  assert.equal(Math.abs(before.x) - 400, -(Math.abs(after.x) - 400), 'the two handles mirror each other');

  const back = Curve.togglePoint(s.nodes, pos);
  assert.equal(back.kind, 'corner');
  assert.equal(back.nodes.length, 4);
  assert.ok(back.nodes.every((n) => n.on));
});

test('smoothContour passes through every anchor as a quadratic curve', () => {
  const anchors = [{ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 200 }, { x: 0, y: 200 }];
  const nodes = Curve.smoothContour(anchors);
  assert.equal(nodes.length, 8);
  assert.equal(nodes.filter((n) => n.on).length, 4);
  for (const a of anchors) {
    assert.ok(nodes.some((n) => n.on && n.x === a.x && n.y === a.y), 'anchor kept: ' + a.x + ',' + a.y);
  }
  const flat = Curve.flattenRing(nodes, 0.05);
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  // A smooth loop through four square corners rounds them out a little.
  assert.ok(Math.min(...xs) >= -30 && Math.max(...xs) <= 230, 'x in ' + Math.min(...xs) + '..' + Math.max(...xs));
  assert.ok(Math.min(...ys) >= -30 && Math.max(...ys) <= 230, 'y in ' + Math.min(...ys) + '..' + Math.max(...ys));
  assert.equal(Curve.smoothContour([{ x: 5, y: 6 }]).length, 1);
});

test('fitPolygon keeps square corners and fits a circle with few anchors', () => {
  const square = [[0, 0], [0, 400], [400, 400], [400, 0]];
  const sq = Curve.fitPolygon(square, { cornerDeg: 60 });
  assert.equal(sq.length, 4);
  assert.ok(sq.every((n) => n.on));

  const ring = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ring.push([300 + 200 * Math.cos(a), 300 + 200 * Math.sin(a)]);
  }
  // 24 points: the turn at each is 15 degrees, below the corner limit.
  const circle = Curve.fitPolygon(ring, { cornerDeg: 60 });
  assert.equal(circle.length, 48, 'every point becomes an anchor with one control');
  assert.equal(circle.filter((n) => !n.on).length, 24);
  // With a low corner limit every point is a corner.
  const poly = Curve.fitPolygon(ring, { cornerDeg: 10 });
  assert.equal(poly.length, 24);
  assert.ok(poly.every((n) => n.on));
});

test('simplify reduces a dense outline and keeps a rectangle at four points', () => {
  const rect = Model.rectangleContour(0, 0, 400, 400);
  assert.equal(Curve.simplify(rect, 2).length, 4);
  // A simple ellipse is not made more complex by Simplify.
  assert.equal(Curve.simplify(Model.ellipseContour(300, 300, 200, 150), 2).length, 8);

  // A circle flattened to many line points is reduced to a smooth curve.
  const nodes = [];
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    nodes.push({ x: Math.round(300 + 200 * Math.cos(a)), y: Math.round(300 + 200 * Math.sin(a)), on: true });
  }
  const out = Curve.simplify(nodes, 2);
  assert.ok(out.length < 80, 'fewer nodes than the 96-point input: ' + out.length);
  assert.ok(out.filter((n) => n.on).length < 48, 'fewer anchors than the input: ' + out.filter((n) => n.on).length);
  const flat = Curve.flattenRing(out, 0.1);
  let minR = Infinity;
  let maxR = -Infinity;
  for (const p of flat) {
    const r = Math.hypot(p[0] - 300, p[1] - 300);
    minR = Math.min(minR, r);
    maxR = Math.max(maxR, r);
  }
  assert.ok(maxR <= 202 && minR >= 196, 'stays close to the circle: ' + minR.toFixed(1) + '..' + maxR.toFixed(1));
});

test('flip and rotate keep outer outlines clockwise and move the bounds', () => {
  const rect = Model.rectangleContour(0, 0, 400, 200);
  const fx = Curve.flipX([rect], 300);
  assert.ok(area(fx[0]) < 0, 'outer stays clockwise after a horizontal flip');
  const b = Model.glyphBounds({ contours: fx });
  assert.equal(b.xMin, 200);
  assert.equal(b.xMax, 600);

  const fy = Curve.flipY([rect], 100);
  assert.ok(area(fy[0]) < 0, 'outer stays clockwise after a vertical flip');
  const by = Model.glyphBounds({ contours: fy });
  assert.equal(by.yMin, 0);
  assert.equal(by.yMax, 200);

  const rot = Curve.rotateQuarter([rect], 1, 200, 100);
  const br = Model.glyphBounds({ contours: rot });
  assert.equal(br.xMin, 100);
  assert.equal(br.xMax, 300);
  assert.equal(br.yMin, -100);
  assert.equal(br.yMax, 300);
  assert.ok(area(rot[0]) < 0);

  const moved = Curve.translate([rect], 10, -20);
  assert.deepEqual(Model.glyphBounds({ contours: moved }), { xMin: 10, xMax: 410, yMin: -20, yMax: 180 });
});

test('countNodes counts nodes and on-curve anchors', () => {
  const e = Model.ellipseContour(0, 0, 10, 10);
  assert.deepEqual(Curve.countNodes([e]), { nodes: 8, anchors: 4 });
  assert.deepEqual(Curve.countNodes([]), { nodes: 0, anchors: 0 });
});

test('handleOf reads the angle and length of a control point from its anchor', () => {
  // on-curve anchor (100, 200), control point (300, 200), then the next anchors.
  const nodes = [
    { x: 100, y: 200, on: true },
    { x: 300, y: 200, on: false },
    { x: 400, y: 200, on: true },
    { x: 400, y: 400, on: true }
  ];
  const h = Curve.handleOf(nodes, 1);
  assert.equal(h.index, 1);
  assert.equal(h.anchorIndex, 0);
  assert.deepEqual(h.anchor, { x: 100, y: 200 });
  assert.deepEqual(h.point, { x: 300, y: 200 });
  assert.equal(h.angle, 0);
  assert.equal(h.length, 200);

  // A control point placed before the anchor (a wrapped contour) uses the
  // nearest on-curve point before it in the contour and reads its direction.
  const wrapped = [
    { x: 300, y: 100, on: false },
    { x: 100, y: 100, on: true },
    { x: 100, y: 300, on: true }
  ];
  const w = Curve.handleOf(wrapped, 0);
  assert.equal(w.anchorIndex, 2);
  assert.deepEqual(w.anchor, { x: 100, y: 300 });
  assert.equal(w.angle, 315);
  assert.ok(Math.abs(w.length - Math.hypot(200, 200)) < 1e-9);

  // On-curve points and missing nodes are not handles.
  assert.equal(Curve.handleOf(nodes, 0), null);
  assert.equal(Curve.handleOf(nodes, 9), null);
  assert.equal(Curve.handleOf(null, 0), null);
});

test('moveHandle sets a handle by angle and length around its anchor', () => {
  const nodes = [
    { x: 100, y: 200, on: true },
    { x: 300, y: 200, on: false },
    { x: 400, y: 200, on: true },
    { x: 400, y: 400, on: true }
  ];
  const up = Curve.moveHandle(nodes, 1, 90, 100);
  assert.deepEqual(up[1], { x: 100, y: 300, on: false });
  assert.deepEqual(up[0], { x: 100, y: 200, on: true });
  assert.equal(up.length, 4);
  // The input list is not changed.
  assert.deepEqual(nodes[1], { x: 300, y: 200, on: false });

  // 45 degrees, length 100: 100 + 70.7 -> 171, 200 + 70.7 -> 271.
  const diag = Curve.moveHandle(nodes, 1, 45, 100);
  assert.deepEqual(diag[1], { x: 171, y: 271, on: false });
  const back = Curve.handleOf(diag, 1);
  assert.ok(Math.abs(back.angle - 45) < 1.2);
  assert.ok(Math.abs(back.length - 100) < 1.2);

  // 180 degrees points left; the result is normalized back for drawing.
  const left = Curve.moveHandle(nodes, 1, 180, 50);
  assert.deepEqual(left[1], { x: 50, y: 200, on: false });
  assert.equal(Curve.handleOf(left, 1).angle, 180);

  // Bad input is refused.
  assert.equal(Curve.moveHandle(nodes, 0, 45, 100), null);
  assert.equal(Curve.moveHandle(nodes, 1, 45, 0), null);
  assert.equal(Curve.moveHandle(nodes, 1, NaN, 100), null);
  assert.equal(Curve.moveHandle(nodes, 1, 45, Infinity), null);
});

// Build 23: shape anchors and designer-style point moves.
test('anchorOf: the centre of the bounding box of an outline', () => {
  assert.deepEqual(Curve.anchorOf([{ x: 100, y: 0, on: true }, { x: 500, y: 0, on: true }, { x: 300, y: 700, on: true }]), { x: 300, y: 350 });
  assert.deepEqual(Curve.anchorOf([{ x: -50, y: -10, on: false }, { x: 10, y: 40, on: true }]), { x: -20, y: 15 });
  assert.deepEqual(Curve.anchorOf([{ x: 20, y: 30, on: true }]), { x: 20, y: 30 });
  assert.equal(Curve.anchorOf([]), null);
  assert.equal(Curve.anchorOf(null), null);
});

test('movePoint: a smooth on-curve point takes both handles along', () => {
  const nodes = [
    { x: 100, y: 0, on: true },
    { x: 200, y: 50, on: false },
    { x: 300, y: 0, on: true },
    { x: 200, y: -50, on: false }
  ];
  const out = Curve.movePoint(nodes, 2, 320, 10);
  assert.deepEqual(out[2], { x: 320, y: 10, on: true });
  assert.deepEqual(out[1], { x: 220, y: 60, on: false });
  assert.deepEqual(out[3], { x: 220, y: -40, on: false });
  assert.deepEqual(nodes[2], { x: 300, y: 0, on: true }); // the input is not changed
  // A corner (one neighbour on-curve) moves alone.
  const corner = [
    { x: 0, y: 0, on: true },
    { x: 100, y: 0, on: false },
    { x: 200, y: 0, on: true },
    { x: 200, y: 200, on: true }
  ];
  const moved = Curve.movePoint(corner, 2, 230, 30);
  assert.deepEqual(moved[2], { x: 230, y: 30, on: true });
  assert.deepEqual(moved[1], { x: 100, y: 0, on: false });
  // Bad index: a copy of the list.
  const copy = Curve.movePoint(nodes, 9, 0, 0);
  assert.deepEqual(copy, nodes);
  assert.notEqual(copy, nodes);
});

test('movePoint: a handle keeps its smooth anchor smooth (opposite handle turns)', () => {
  // P (index 0) is smooth: the handle before it (300, 0) and after it (500, 0)
  // lie on one line, opposite sides.
  const nodes = [
    { x: 400, y: 0, on: true },
    { x: 500, y: 0, on: false },
    { x: 600, y: 100, on: true },
    { x: 400, y: 300, on: false },
    { x: 200, y: 100, on: true },
    { x: 300, y: 0, on: false }
  ];
  // Drag the outgoing handle up: the incoming handle turns to stay opposite,
  // with its length (100) kept.
  const out = Curve.movePoint(nodes, 1, 520, 40);
  assert.deepEqual(out[1], { x: 520, y: 40, on: false });
  const h = out[5];
  const dx = h.x - 400;
  const dy = h.y - 0;
  assert.ok(Math.abs(Math.hypot(dx, dy) - 100) < 1.5, 'length ' + Math.hypot(dx, dy));
  // Cross product with the dragged handle is near zero and the dot is negative.
  const cross = 120 * dy - 40 * dx;
  assert.ok(Math.abs(cross) / (Math.hypot(120, 40) * Math.hypot(dx, dy)) < 0.01);
  assert.ok(120 * dx + 40 * dy < 0);
  // Other nodes stay where they are.
  assert.deepEqual(out[0], nodes[0]);
  assert.deepEqual(out[2], nodes[2]);

  // A corner anchor keeps its other handle in place.
  const corner = nodes.map((n, i) => i === 5 ? { x: 300, y: 80, on: false } : n);
  const kept = Curve.movePoint(corner, 1, 520, 40);
  assert.deepEqual(kept[1], { x: 520, y: 40, on: false });
  assert.deepEqual(kept[5], { x: 300, y: 80, on: false });
});
