/* FontCraft — curve and path editing math (js/curve.js).
 *
 * Pure node-list helpers for the curve tools taken from VectorCraft
 * (storytold/vectorcraft): Add Anchor Point, Delete Anchor Point, Anchor
 * Point (convert corner/smooth), Curvature, Simplify and the reflect/rotate
 * moves. A contour is a closed list of nodes { x, y, on } in font units, as
 * the model and the TrueType writer use: on-curve points and quadratic
 * off-curve control points.
 *
 * Browser: window.FontCraftCurve.  Node: require('./js/curve.js').
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontCraftCurve = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function round(v) {
    return Math.round(v);
  }

  function copyNode(n) {
    return { x: n.x, y: n.y, on: n.on !== false };
  }

  function mid(a, b) {
    return { x: round((a.x + b.x) / 2), y: round((a.y + b.y) / 2), on: true };
  }

  function indexOfFirstOn(nodes) {
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].on) return i;
    }
    return -1;
  }

  function rotateToOn(nodes) {
    const first = indexOfFirstOn(nodes);
    if (first <= 0) return nodes;
    return nodes.slice(first).concat(nodes.slice(0, first));
  }

  /* TrueType contours may start on an off-curve point and may hold two
   * off-curve points in a row (an implied on-curve point sits between them).
   * normalize makes both explicit and starts the contour on an on-curve
   * point, so every segment is a line (on, on) or a quadratic (on, off, on).
   * The outline does not change. */
  function normalize(nodes) {
    const list = (nodes || []).filter(Boolean).map(copyNode);
    const n = list.length;
    if (n === 0) return [];
    if (indexOfFirstOn(list) < 0) {
      // Every node is off-curve: the outline passes through the midpoints.
      const out = [];
      for (let i = 0; i < n; i++) {
        out.push(list[i]);
        out.push(mid(list[i], list[(i + 1) % n]));
      }
      return rotateToOn(out);
    }
    const turned = rotateToOn(list);
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push(turned[i]);
      const next = turned[(i + 1) % n];
      if (!turned[i].on && !next.on) out.push(mid(turned[i], next));
    }
    return out;
  }

  /* Segments of a normalized contour. Each segment is
   * { from, ctrl, to, type, x0, y0, cx, cy, x1, y1 } where the indices point
   * into the node list (ctrl is null for a line). */
  function segments(nodes) {
    const nml = normalize(nodes);
    const n = nml.length;
    const out = [];
    if (n < 2) return out;
    for (let i = 0; i < n; i++) {
      if (!nml[i].on) continue;
      const j = (i + 1) % n;
      if (nml[j].on) {
        out.push({
          from: i, ctrl: null, to: j, type: 'line',
          x0: nml[i].x, y0: nml[i].y, cx: null, cy: null, x1: nml[j].x, y1: nml[j].y
        });
      } else {
        const k = (j + 1) % n;
        out.push({
          from: i, ctrl: j, to: k, type: 'quad',
          x0: nml[i].x, y0: nml[i].y, cx: nml[j].x, cy: nml[j].y, x1: nml[k].x, y1: nml[k].y
        });
      }
    }
    return out;
  }

  /* Point on a segment at parameter t (0..1). */
  function pointAt(seg, t) {
    if (seg.type === 'line') {
      return [seg.x0 + (seg.x1 - seg.x0) * t, seg.y0 + (seg.y1 - seg.y0) * t];
    }
    const u = 1 - t;
    return [
      u * u * seg.x0 + 2 * u * t * seg.cx + t * t * seg.x1,
      u * u * seg.y0 + 2 * u * t * seg.cy + t * t * seg.y1
    ];
  }

  /* Nearest point on any segment of the contour to (x, y), within maxDist
   * font units. Returns { seg, t, x, y, dist } or null (seg is the segment
   * index). */
  function nearestPoint(nodes, x, y, maxDist) {
    const nml = normalize(nodes);
    const segs = segments(nml);
    let best = null;
    for (let s = 0; s < segs.length; s++) {
      const seg = segs[s];
      if (seg.type === 'line') {
        const dx = seg.x1 - seg.x0;
        const dy = seg.y1 - seg.y0;
        const len2 = dx * dx + dy * dy;
        const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - seg.x0) * dx + (y - seg.y0) * dy) / len2)) : 0;
        const px = seg.x0 + dx * t;
        const py = seg.y0 + dy * t;
        const d = Math.hypot(px - x, py - y);
        if (!best || d < best.dist) best = { seg: s, t: t, x: px, y: py, dist: d };
        continue;
      }
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const p = pointAt(seg, t);
        const d = Math.hypot(p[0] - x, p[1] - y);
        if (!best || d < best.dist) best = { seg: s, t: t, x: p[0], y: p[1], dist: d };
      }
    }
    if (!best) return null;
    if (segs[best.seg].type === 'quad') {
      // Refine around the best sample (long curves are sampled coarsely).
      let span = 1 / 16;
      for (let round = 0; round < 4; round++) {
        const a = Math.max(0, best.t - span);
        const b = Math.min(1, best.t + span);
        for (let i = 0; i <= 10; i++) {
          const t = a + ((b - a) * i) / 10;
          const p = pointAt(segs[best.seg], t);
          const d = Math.hypot(p[0] - x, p[1] - y);
          if (d < best.dist) best = { seg: best.seg, t: t, x: p[0], y: p[1], dist: d };
        }
        span /= 4;
      }
    }
    if (best.dist > maxDist) return null;
    return best;
  }

  /* Add a point on segment segIndex at parameter t, keeping the outline
   * shape (de Casteljau split for a curve). Returns the new node list. */
  function addPoint(nodes, segIndex, t) {
    const nml = normalize(nodes);
    const segs = segments(nml);
    const seg = segs[segIndex];
    if (!seg) return nml;
    const tt = Math.max(0, Math.min(1, Number(t) || 0));
    const out = nml.map(copyNode);
    if (seg.type === 'line') {
      const x = round(seg.x0 + (seg.x1 - seg.x0) * tt);
      const y = round(seg.y0 + (seg.y1 - seg.y0) * tt);
      out.splice(seg.to, 0, { x: x, y: y, on: true });
      return normalize(out);
    }
    const u = 1 - tt;
    const q0 = [round(u * seg.x0 + tt * seg.cx), round(u * seg.y0 + tt * seg.cy)];
    const q1 = [round(u * seg.cx + tt * seg.x1), round(u * seg.cy + tt * seg.y1)];
    const m = [round(u * q0[0] + tt * q1[0]), round(u * q0[1] + tt * q1[1])];
    // Order in the list is from, ctrl, to (cyclic): replace ctrl with q0
    // and put the new on-curve point and the second control before `to`.
    out[seg.ctrl] = { x: q0[0], y: q0[1], on: false };
    const at = seg.to === 0 ? out.length : seg.to;
    out.splice(at, 0, { x: m[0], y: m[1], on: true }, { x: q1[0], y: q1[1], on: false });
    return normalize(out);
  }

  function isSmooth(nodes, index) {
    const nml = normalize(nodes);
    const n = nml.length;
    if (!n || index < 0 || index >= n || !nml[index].on) return false;
    return !nml[(index - 1 + n) % n].on && !nml[(index + 1) % n].on;
  }

  /* Delete a point. An on-curve point takes its handles with it; the two
   * on-curve points on either side then join with a straight line. A control
   * point alone leaves a straight line behind. Returns the new list (may be
   * shorter than 2 nodes; the caller drops the contour then). */
  function deletePoint(nodes, index) {
    const nml = normalize(nodes);
    const n = nml.length;
    if (index < 0 || index >= n) return nml;
    const drop = new Set([index]);
    if (nml[index].on) {
      const prev = (index - 1 + n) % n;
      const next = (index + 1) % n;
      if (!nml[prev].on) drop.add(prev);
      if (!nml[next].on) drop.add(next);
    }
    const out = nml.filter(function (_, i) { return !drop.has(i); });
    return normalize(out);
  }

  /* Toggle an on-curve point between corner and smooth (VectorCraft's
   * Anchor Point tool). A corner gets two mirrored handles along the line
   * between its neighbours; a smooth point loses its handles and becomes a
   * sharp corner. Returns { nodes, kind } with kind 'smooth' or 'corner'. */
  function togglePoint(nodes, index) {
    const nml = normalize(nodes);
    const n = nml.length;
    if (index < 0 || index >= n || !nml[index].on) return { nodes: nml, kind: 'corner' };
    const prev = (index - 1 + n) % n;
    const next = (index + 1) % n;
    const hasPrev = !nml[prev].on;
    const hasNext = !nml[next].on;
    if (hasPrev || hasNext) {
      const drop = new Set();
      if (hasPrev) drop.add(prev);
      if (hasNext) drop.add(next);
      const out = nml.filter(function (_, i) { return !drop.has(i); });
      return { nodes: normalize(out), kind: 'corner' };
    }
    if (n < 3) return { nodes: nml, kind: 'corner' };
    const A = nml[prev];
    const B = nml[index];
    const C = nml[next];
    let dx = C.x - A.x;
    let dy = C.y - A.y;
    let len = Math.hypot(dx, dy);
    if (len < 1e-6) {
      dx = C.x - B.x;
      dy = C.y - B.y;
      len = Math.hypot(dx, dy) || 1;
    }
    const ux = dx / len;
    const uy = dy / len;
    const outLen = Math.min(0.25 * len, 0.5 * Math.hypot(C.x - B.x, C.y - B.y));
    const inLen = Math.min(0.25 * len, 0.5 * Math.hypot(B.x - A.x, B.y - A.y));
    const outCtrl = { x: round(B.x + ux * outLen), y: round(B.y + uy * outLen), on: false };
    const inCtrl = { x: round(B.x - ux * inLen), y: round(B.y - uy * inLen), on: false };
    const out = nml.map(copyNode);
    out.splice(index, 0, inCtrl);
    out.splice(index + 2, 0, outCtrl);
    return { nodes: normalize(out), kind: 'smooth' };
  }

  /* Catmull-Rom tangents converted to quadratic controls: a smooth curve
   * through every anchor (the Curvature tool). Returns nodes on, off, on…
   * For one anchor the list is that single point. */
  function smoothContour(anchors) {
    const pts = (anchors || []).map(function (p) { return { x: p.x, y: p.y }; });
    const n = pts.length;
    if (n === 0) return [];
    if (n === 1) return [{ x: round(pts[0].x), y: round(pts[0].y), on: true }];
    const out = [];
    for (let i = 0; i < n; i++) {
      const A = pts[(i - 1 + n) % n];
      const B = pts[i];
      const C = pts[(i + 1) % n];
      const D = pts[(i + 2) % n];
      const b0x = B.x + (C.x - A.x) / 6;
      const b0y = B.y + (C.y - A.y) / 6;
      const b1x = C.x - (D.x - B.x) / 6;
      const b1y = C.y - (D.y - B.y) / 6;
      const qx = (3 * b0x + 3 * b1x - B.x - C.x) / 4;
      const qy = (3 * b0y + 3 * b1y - B.y - C.y) / 4;
      out.push({ x: round(B.x), y: round(B.y), on: true });
      out.push({ x: round(qx), y: round(qy), on: false });
    }
    return normalize(out);
  }

  /* Turn angle at each vertex of a closed ring, in degrees (0 = straight). */
  function turnAngles(points) {
    const n = points.length;
    const out = [];
    for (let i = 0; i < n; i++) {
      const A = points[(i - 1 + n) % n];
      const B = points[i];
      const C = points[(i + 1) % n];
      const ax = B[0] - A[0];
      const ay = B[1] - A[1];
      const bx = C[0] - B[0];
      const by = C[1] - B[1];
      const la = Math.hypot(ax, ay);
      const lb = Math.hypot(bx, by);
      if (la < 1e-9 || lb < 1e-9) { out.push(0); continue; }
      const cos = Math.max(-1, Math.min(1, (ax * bx + ay * by) / (la * lb)));
      out.push((Math.acos(cos) * 180) / Math.PI);
    }
    return out;
  }

  /* Fit a closed polygon ([[x, y], …]) as quadratic nodes: sharp turns
   * (turn >= cornerDeg) stay on-curve corners; runs of smooth points between
   * them become Catmull-Rom quadratic curves, with the corner tangents
   * pointing into the run. */
  function fitPolygon(points, options) {
    const opt = options && typeof options === 'object' ? options : {};
    const cornerDeg = Number.isFinite(opt.cornerDeg) ? opt.cornerDeg : 60;
    const ring = [];
    for (const p of points || []) {
      const q = [p[0], p[1]];
      const last = ring[ring.length - 1];
      if (last && Math.abs(last[0] - q[0]) < 1e-9 && Math.abs(last[1] - q[1]) < 1e-9) continue;
      ring.push(q);
    }
    while (ring.length > 1) {
      const a = ring[0];
      const b = ring[ring.length - 1];
      if (Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9) ring.pop();
      else break;
    }
    const n = ring.length;
    if (n < 3) return [];
    const turns = turnAngles(ring);
    const corners = [];
    for (let i = 0; i < n; i++) {
      if (turns[i] >= cornerDeg) corners.push(i);
    }
    if (!corners.length) {
      // A smooth loop: every point is an anchor of a closed smooth curve.
      return smoothContour(ring.map(function (p) { return { x: p[0], y: p[1] }; }));
    }
    const out = [];
    const pushOn = function (p) { out.push({ x: round(p[0]), y: round(p[1]), on: true }); };
    const pushOff = function (p) { out.push({ x: round(p[0]), y: round(p[1]), on: false }); };
    for (let c = 0; c < corners.length; c++) {
      const start = corners[c];
      const end = corners[(c + 1) % corners.length];
      // Anchors along this run: from `start` to `end`, wrapping round.
      const run = [];
      let i = start;
      for (;;) {
        run.push(ring[i]);
        if (i === end) break;
        i = (i + 1) % n;
      }
      const m = run.length;
      pushOn(run[0]);
      if (m === 2) continue; // a straight side
      for (let k = 0; k < m - 1; k++) {
        const P = run[k];
        const N = run[k + 1];
        const Prev = k > 0 ? run[k - 1] : P;
        const Next = k + 2 < m ? run[k + 2] : N;
        const b0x = P[0] + (N[0] - Prev[0]) / 6;
        const b0y = P[1] + (N[1] - Prev[1]) / 6;
        const b1x = N[0] - (Next[0] - P[0]) / 6;
        const b1y = N[1] - (Next[1] - P[1]) / 6;
        const qx = (3 * b0x + 3 * b1x - P[0] - N[0]) / 4;
        const qy = (3 * b0y + 3 * b1y - P[1] - N[1]) / 4;
        pushOff([qx, qy]);
        pushOn(N);
      }
    }
    return normalize(out);
  }

  /* Flatten a closed contour into a dense ring of [x, y] points. */
  function flattenRing(nodes, tolerance) {
    const tol = Number.isFinite(tolerance) ? tolerance : 0.25;
    const nml = normalize(nodes);
    const n = nml.length;
    if (n < 2) return [];
    const segs = segments(nml);
    const out = [];
    const start = nml[0];
    out.push([start.x, start.y]);
    for (const seg of segs) {
      if (seg.type === 'line') {
        out.push([seg.x1, seg.y1]);
      } else {
        const ex = seg.x0 - 2 * seg.cx + seg.x1;
        const ey = seg.y0 - 2 * seg.cy + seg.y1;
        const err = Math.hypot(ex, ey) / 4;
        const steps = Math.max(2, Math.min(64, Math.ceil(Math.sqrt(err / tol) * 2)));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const u = 1 - t;
          out.push([
            u * u * seg.x0 + 2 * u * t * seg.cx + t * t * seg.x1,
            u * u * seg.y0 + 2 * u * t * seg.cy + t * t * seg.y1
          ]);
        }
      }
    }
    if (out.length > 1) {
      const a = out[0];
      const b = out[out.length - 1];
      if (Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9) out.pop();
    }
    return out;
  }

  function pointLineDist(p, a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len < 1e-12) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    return Math.abs(dx * (a[1] - p[1]) - (a[0] - p[0]) * dy) / len;
  }

  function rdpOpen(pts, tol) {
    if (pts.length <= 2) return pts.slice();
    let maxD = -1;
    let at = 0;
    const a = pts[0];
    const b = pts[pts.length - 1];
    for (let i = 1; i < pts.length - 1; i++) {
      const d = pointLineDist(pts[i], a, b);
      if (d > maxD) { maxD = d; at = i; }
    }
    if (maxD <= tol) return [a, b];
    const left = rdpOpen(pts.slice(0, at + 1), tol);
    const right = rdpOpen(pts.slice(at), tol);
    return left.slice(0, -1).concat(right);
  }

  /* Closed-ring Ramer–Douglas–Peucker. */
  function simplifyRing(ring, tol) {
    const n = ring.length;
    if (n <= 4) return ring.slice();
    let far = 0;
    let farD = -1;
    for (let i = 1; i < n; i++) {
      const d = Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]);
      if (d > farD) { farD = d; far = i; }
    }
    if (far === 0) return ring.slice(0, 1);
    const first = rdpOpen(ring.slice(0, far + 1), tol);
    const second = rdpOpen(ring.slice(far).concat([ring[0]]), tol);
    return first.slice(0, -1).concat(second.slice(0, -1));
  }

  /* Simplify a contour: flatten, reduce the ring with closed RDP at
   * `tolerance` font units, then fit corners and curves again. */
  function simplify(nodes, tolerance) {
    const tol = Number.isFinite(tolerance) && tolerance > 0 ? tolerance : 2;
    const ring = flattenRing(nodes, Math.min(0.25, tol / 8));
    if (ring.length < 3) return normalize(nodes);
    const reduced = simplifyRing(ring, tol);
    const fitted = fitPolygon(reduced, { cornerDeg: 60 });
    const original = normalize(nodes);
    // A simple curve can come out with more nodes after a fit: keep it then.
    if (!fitted.length || fitted.length >= original.length) return original;
    return fitted;
  }

  /* Mirror round a vertical line x = axis and reverse each contour, so an
   * outer outline stays clockwise. Returns a new contour list. */
  function flipX(contours, axis) {
    return contours.map(function (nodes) {
      const out = nodes.map(function (n) {
        return { x: round(2 * axis - n.x), y: n.y, on: n.on !== false };
      });
      out.reverse();
      return normalize(out);
    });
  }

  /* Mirror round a horizontal line y = axis; outer outlines stay clockwise. */
  function flipY(contours, axis) {
    return contours.map(function (nodes) {
      const out = nodes.map(function (n) {
        return { x: n.x, y: round(2 * axis - n.y), on: n.on !== false };
      });
      out.reverse();
      return normalize(out);
    });
  }

  /* Rotate every contour a quarter turn clockwise (turns = 1) or the other
   * way (turns = 3) around (cx, cy). */
  function rotateQuarter(contours, turns, cx, cy) {
    const t = ((turns % 4) + 4) % 4;
    return contours.map(function (nodes) {
      const out = nodes.map(function (n) {
        const dx = n.x - cx;
        const dy = n.y - cy;
        let x = dx;
        let y = dy;
        if (t === 1) { x = dy; y = -dx; }
        else if (t === 2) { x = -dx; y = -dy; }
        else if (t === 3) { x = -dy; y = dx; }
        return { x: round(cx + x), y: round(cy + y), on: n.on !== false };
      });
      return normalize(out);
    });
  }

  function translate(contours, dx, dy) {
    return contours.map(function (nodes) {
      return nodes.map(function (n) {
        return { x: round(n.x + dx), y: round(n.y + dy), on: n.on !== false };
      });
    });
  }

  /* Count nodes: total and on-curve anchors. */
  function countNodes(contours) {
    let nodes = 0;
    let anchors = 0;
    for (const c of contours || []) {
      nodes += c.length;
      for (const n of c) if (n.on) anchors++;
    }
    return { nodes: nodes, anchors: anchors };
  }

  /* A handle is an off-curve control point and the on-curve anchor it
   * belongs to: the nearest on-curve point before it in the contour,
   * wrapping around. Shift's Handle panel sets the exact angle and length
   * of the picked handle. Angle is in degrees from the positive x axis,
   * counter-clockwise (0 to 360); length is in font units. Returns null
   * when the node is not an off-curve control point. */
  function handleOf(nodes, index) {
    if (!Array.isArray(nodes) || index < 0 || index >= nodes.length) return null;
    const node = nodes[index];
    if (!node || node.on) return null;
    const n = nodes.length;
    let anchorIndex = -1;
    for (let k = 1; k < n; k++) {
      const j = (index - k + n) % n;
      if (nodes[j] && nodes[j].on) { anchorIndex = j; break; }
    }
    if (anchorIndex < 0) return null;
    const a = nodes[anchorIndex];
    const dx = node.x - a.x;
    const dy = node.y - a.y;
    let angle = Math.atan2(dy, dx) * 180 / Math.PI;
    if (angle < 0) angle += 360;
    if (angle >= 360) angle = 0;
    return {
      index: index,
      anchorIndex: anchorIndex,
      anchor: { x: a.x, y: a.y },
      point: { x: node.x, y: node.y },
      angle: angle,
      length: Math.hypot(dx, dy)
    };
  }

  /* Set the angle (degrees, counter-clockwise from the positive x axis)
   * and the length (font units, more than 0) of the handle at index,
   * around its anchor. Returns a new node list, or null when the index is
   * not a handle or the numbers are not usable. Coordinates stay whole
   * font units, like the rest of the model; the caller checks the limits. */
  function moveHandle(nodes, index, angleDeg, length) {
    const h = handleOf(nodes, index);
    if (!h || !Number.isFinite(angleDeg) || !Number.isFinite(length) || length <= 0) return null;
    const rad = angleDeg * Math.PI / 180;
    const x = round(h.anchor.x + length * Math.cos(rad));
    const y = round(h.anchor.y + length * Math.sin(rad));
    const out = nodes.map(function (n, i) {
      return i === index ? { x: x, y: y, on: false } : { x: n.x, y: n.y, on: n.on !== false };
    });
    return out;
  }

  /* The anchor of one outline: the centre of its bounding box, in whole
   * font units. It is the handle that picks and drags the whole shape.
   * Returns null for an empty outline. */
  function anchorOf(nodes) {
    if (!Array.isArray(nodes) || !nodes.length) return null;
    let xMin = Infinity;
    let yMin = Infinity;
    let xMax = -Infinity;
    let yMax = -Infinity;
    for (const n of nodes) {
      if (n.x < xMin) xMin = n.x;
      if (n.x > xMax) xMax = n.x;
      if (n.y < yMin) yMin = n.y;
      if (n.y > yMax) yMax = n.y;
    }
    return { x: round((xMin + xMax) / 2), y: round((yMin + yMax) / 2) };
  }

  /* Move one point to (x, y) the way a designer expects:
   * - an on-curve point between two off-curve handles takes both handles with
   *   it, so the curve near the point keeps its shape; a corner stays alone;
   * - an off-curve handle whose own on-curve anchor (the first on-curve point
   *   before it) is smooth stays opposite its other handle: that handle turns
   *   around the anchor and keeps its length. A corner anchor leaves the other
   *   handle where it is.
   * x and y are whole font units. Returns a new node list; the caller clamps
   * the result to the font limits. */
  function movePoint(nodes, index, x, y) {
    const n = nodes ? nodes.length : 0;
    if (!n || index < 0 || index >= n) return (nodes || []).map(copyNode);
    const out = nodes.map(copyNode);
    const node = out[index];
    const nx = round(x);
    const ny = round(y);
    const dx = nx - node.x;
    const dy = ny - node.y;
    if (node.on) {
      node.x = nx;
      node.y = ny;
      if (n >= 3) {
        const prev = out[(index - 1 + n) % n];
        const next = out[(index + 1) % n];
        if (!prev.on && !next.on) {
          prev.x += dx;
          prev.y += dy;
          next.x += dx;
          next.y += dy;
        }
      }
      return out;
    }
    let owner = -1;
    for (let k = 1; k < n; k++) {
      const j = (index - k + n) % n;
      if (out[j].on) { owner = j; break; }
    }
    if (owner < 0) return out;
    const other = out[(owner - 1 + n) % n];
    if (other === node || other.on) return out;
    const a = out[owner];
    // Was the anchor smooth before this move? Then the other handle lies on
    // the same line, on the far side of the anchor.
    const oldInX = node.x - a.x;
    const oldInY = node.y - a.y;
    const outX = other.x - a.x;
    const outY = other.y - a.y;
    const oldLen = Math.hypot(oldInX, oldInY);
    const l2 = Math.hypot(outX, outY);
    if (oldLen < 1e-6 || l2 < 1e-6) return out;
    const cross = Math.abs(oldInX * outY - oldInY * outX) / (oldLen * l2);
    const dot = oldInX * outX + oldInY * outY;
    node.x = nx;
    node.y = ny;
    if (cross > 0.05 || dot >= 0) return out;
    const inX = node.x - a.x;
    const inY = node.y - a.y;
    const l1 = Math.hypot(inX, inY);
    if (l1 < 1e-6) return out;
    other.x = round(a.x - (inX / l1) * l2);
    other.y = round(a.y - (inY / l1) * l2);
    return out;
  }

  return {
    normalize: normalize,
    segments: segments,
    pointAt: pointAt,
    nearestPoint: nearestPoint,
    addPoint: addPoint,
    deletePoint: deletePoint,
    togglePoint: togglePoint,
    isSmooth: isSmooth,
    smoothContour: smoothContour,
    fitPolygon: fitPolygon,
    flattenRing: flattenRing,
    simplifyRing: simplifyRing,
    simplify: simplify,
    flipX: flipX,
    flipY: flipY,
    rotateQuarter: rotateQuarter,
    translate: translate,
    countNodes: countNodes,
    anchorOf: anchorOf,
    movePoint: movePoint,
    handleOf: handleOf,
    moveHandle: moveHandle
  };
});
