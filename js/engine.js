"use strict";

/* Isometric illustration engine.
   Entities sit on a tile grid (x, y = footprint center, z = px up). Every object is
   assembled from rounded prisms with cream faces and a dark ink outline, plus details
   drawn on face planes via affine matrices. Packets travel along axis-aligned links. */

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const S = 34;
  const K = 0.866;

  const P = (x, y, z) => [(x - y) * K * S, (x + y) * 0.5 * S - (z || 0)];
  const f1 = (n) => Math.round(n * 10) / 10;

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v === undefined || v === null) continue;
      if (k === "text") n.textContent = v; else n.setAttribute(k, v);
    }
    if (parent) parent.appendChild(n);
    return n;
  }

  // Polygon with softly rounded corners (quadratic joins).
  function rpath(pts, r) {
    const n = pts.length;
    let d = "";
    const toward = (a, b, len) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, k = Math.min(len, L / 2) / L;
      return [a[0] + dx * k, a[1] + dy * k];
    };
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n], cur = pts[i], next = pts[(i + 1) % n];
      const a = toward(cur, prev, r), b = toward(cur, next, r);
      d += (i ? "L" : "M") + f1(a[0]) + "," + f1(a[1]) + " Q" + f1(cur[0]) + "," + f1(cur[1]) + " " + f1(b[0]) + "," + f1(b[1]) + " ";
    }
    return d + "Z";
  }

  /* ---------- palettes (CSS variables so dark mode can swap them) ---------- */

  const PAL = {
    cream: ["var(--cr-t)", "var(--cr-l)", "var(--cr-r)"],
    charcoal: ["var(--ch-t)", "var(--ch-l)", "var(--ch-r)"],
    steel: ["var(--st-t)", "var(--st-l)", "var(--st-r)"],
    sky: ["var(--sk-t)", "var(--sk-l)", "var(--sk-r)"],
    gold: ["var(--gd-t)", "var(--gd-l)", "var(--gd-r)"],
    sage: ["var(--sg-t)", "var(--sg-l)", "var(--sg-r)"],
    lav: ["var(--lv-t)", "var(--lv-l)", "var(--lv-r)"],
    rose: ["var(--rs-t)", "var(--rs-l)", "var(--rs-r)"],
    grey: ["var(--gy-t)", "var(--gy-l)", "var(--gy-r)"],
  };

  const PERSON = {
    teal: ["#5fb3ab", "#2f8e86"], lav: ["#cfc2e6", "#a491c9"], red: ["#ee8b80", "#cf4f44"],
    gold: ["#f4cd7c", "#d9a13a"], blue: ["#9fb6dc", "#6e86b4"], grey: ["#cdc7bd", "#a39c91"],
  };

  /* ---------- primitives ---------- */

  // Rounded box: center (cx, cy), half sizes, z range. Returns the three face point lists.
  function prism(g, cx, cy, hw, hd, z0, z1, pal, r) {
    const x0 = cx - hw, x1 = cx + hw, y0 = cy - hd, y1 = cy + hd;
    const L = [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)];
    const R = [P(x1, y1, z0), P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1)];
    const T = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)];
    const rr = r === undefined ? 2.5 : r;
    // silhouette first (thick ink), then faces
    const sil = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y1, z1)];
    el("path", { d: rpath(sil, rr), class: "sil" }, g);
    el("path", { d: rpath(L, rr), style: "fill:" + pal[1], class: "fc" }, g);
    el("path", { d: rpath(R, rr), style: "fill:" + pal[2], class: "fc" }, g);
    el("path", { d: rpath(T, rr), style: "fill:" + pal[0], class: "fc" }, g);
    return { L, R, T, x0, x1, y0, y1 };
  }

  // Group drawn on the left face plane (y = y1); local u→ along +x in px, v→ down.
  function leftFace(g, x0, y1, ztop) {
    const o = P(x0, y1, ztop);
    return el("g", { transform: `matrix(${K} 0.5 0 1 ${f1(o[0])} ${f1(o[1])})` }, g);
  }

  // Group on the right face plane (x = x1); local u→ from y1 toward y0.
  function rightFace(g, x1, y1, ztop) {
    const o = P(x1, y1, ztop);
    return el("g", { transform: `matrix(${K} -0.5 0 1 ${f1(o[0])} ${f1(o[1])})` }, g);
  }

  function floorShadow(g, cx, cy, hw, hd) {
    const c = P(cx + 0.12, cy + 0.12);
    el("ellipse", { cx: c[0], cy: c[1] + 2, rx: (hw + hd) * K * S * 0.95 + 6, ry: (hw + hd) * 0.5 * S * 0.95 + 4, class: "shade" }, g);
  }

  /* ---------- objects ---------- */

  const DRAW = {
    person(g, e) {
      const c = PERSON[e.color || "teal"];
      const F = P(e.x, e.y);
      el("ellipse", { cx: F[0] + 2, cy: F[1] + 3, rx: 22, ry: 11, class: "shade" }, g);
      el("path", { d: `M${F[0] - 19},${F[1]} v5 a19,9.5 0 0 0 38,0 v-5`, class: "base" }, g);
      el("ellipse", { cx: F[0], cy: F[1], rx: 19, ry: 9.5, class: "base" }, g);
      el("path", {
        d: `M${F[0] - 13},${F[1] - 2} C${F[0] - 14},${F[1] - 30} ${F[0] - 9},${F[1] - 40} ${F[0]},${F[1] - 40} C${F[0] + 9},${F[1] - 40} ${F[0] + 14},${F[1] - 30} ${F[0] + 13},${F[1] - 2} C${F[0] + 6},${F[1] + 3} ${F[0] - 6},${F[1] + 3} ${F[0] - 13},${F[1] - 2} Z`,
        style: "fill:" + c[1], class: "fc ink",
      }, g);
      el("path", { d: `M${F[0] - 5},${F[1] - 38} C${F[0] - 9},${F[1] - 30} ${F[0] - 9},${F[1] - 14} ${F[0] - 7},${F[1] - 3}`, class: "hi" }, g);
      el("path", { d: `M${F[0] - 12},${F[1] - 30} q-6,10 -3,20`, class: "arm", style: "stroke:" + c[1] }, g);
      el("path", { d: `M${F[0] + 12},${F[1] - 30} q6,10 3,20`, class: "arm", style: "stroke:" + c[1] }, g);
      el("circle", { cx: F[0], cy: F[1] - 52, r: 11, style: "fill:" + c[0], class: "fc ink" }, g);
      el("circle", { cx: F[0] - 3.5, cy: F[1] - 55.5, r: 3.2, class: "hi-dot" }, g);
      if (e.hood) {
        el("path", { d: `M${F[0] - 13},${F[1] - 46} C${F[0] - 15},${F[1] - 70} ${F[0] + 15},${F[1] - 70} ${F[0] + 13},${F[1] - 46} L${F[0] + 8},${F[1] - 44} C${F[0] + 7},${F[1] - 58} ${F[0] - 7},${F[1] - 58} ${F[0] - 8},${F[1] - 44} Z`, style: "fill:#2b2824", class: "fc ink" }, g);
        el("rect", { x: F[0] - 7, y: F[1] - 55, width: 14, height: 4, rx: 2, style: "fill:#2b2824" }, g);
      }
      return { top: [F[0], F[1] - 64], foot: F, h: 64 };
    },

    server(g, e) {
      const n = e.n || 3, hw = 0.58, hd = 0.58, unit = 17;
      floorShadow(g, e.x, e.y, hw, hd);
      let last;
      for (let i = 0; i < n; i++) {
        const z0 = i * (unit + 1.5);
        last = prism(g, e.x, e.y, hw, hd, z0, z0 + unit, PAL.charcoal, 2.5);
        const lf = leftFace(g, last.x0, last.y1, z0 + unit);
        el("rect", { x: 6, y: 5, width: 2 * hw * S - 26, height: 2.2, rx: 1, class: "slot" }, lf);
        el("rect", { x: 6, y: 10, width: 2 * hw * S - 26, height: 2.2, rx: 1, class: "slot" }, lf);
        for (let k = 0; k < 2; k++) el("circle", { cx: 2 * hw * S - 14 + k * 6, cy: 8.5, r: 2, class: k ? "led led-amber" : "led" }, lf);
      }
      if (e.accent) {
        const T = last.T;
        el("path", { d: rpath(T, 2.5), style: "fill:" + e.accent, class: "fc" }, g);
      }
      return { top: P(e.x, e.y, n * (unit + 1.5)), foot: P(e.x, e.y + hd), h: n * 18.5 };
    },

    laptop(g, e) {
      const hw = 0.7, hd = 0.48;
      floorShadow(g, e.x, e.y, hw, hd);
      const x0 = e.x - hw, x1 = e.x + hw, y0 = e.y - hd;
      // screen panel stands on the back edge, facing the viewer's left side
      const H = 46;
      const scr = [P(x0, y0 + 0.1, 5), P(x1, y0 + 0.1, 5), P(x1, y0 - 0.05, H), P(x0, y0 - 0.05, H)];
      el("path", { d: rpath(scr, 3), style: "fill:var(--cr-l)", class: "fc" }, g);
      const inset = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const a = inset(scr[0], scr[2], 0.1), b = inset(scr[1], scr[3], 0.1), c = inset(scr[2], scr[0], 0.12), d = inset(scr[3], scr[1], 0.12);
      el("path", { d: rpath([a, b, c, d], 2), style: "fill:" + (e.screen || "var(--screen)"), class: "fc thin" }, g);
      const lf = el("g", { transform: `matrix(${K} 0.5 0 1 ${f1(d[0])} ${f1(d[1])})` }, g);
      const wpx = Math.hypot(c[0] - d[0], c[1] - d[1]) / 1;
      [0, 1, 2].forEach((i) => el("rect", { x: 5, y: 7 + i * 7, width: (wpx - 12) * [0.8, 0.55, 0.68][i], height: 2.6, rx: 1.3, class: "scr-line" }, lf));
      prism(g, e.x, e.y + 0.02, hw, hd, 0, 5, PAL.cream, 2);
      return { top: P(x0 + hw, y0, H), foot: P(e.x, e.y + hd), h: H };
    },

    phone(g, e) {
      const hw = 0.3, hd = 0.16, H = 56;
      floorShadow(g, e.x, e.y, hw, hd);
      const b = prism(g, e.x, e.y, hw, hd, 0, H, PAL.cream, 3);
      const lf = leftFace(g, b.x0, b.y1, H);
      const w = 2 * hw * S;
      el("rect", { x: 3, y: 5, width: w - 6, height: H - 12, rx: 3, style: "fill:var(--screen)" }, lf);
      el("rect", { x: 5.5, y: 10, width: w * 0.45, height: 6, rx: 3, class: "bubble" }, lf);
      el("rect", { x: w * 0.38, y: 20, width: w * 0.45, height: 6, rx: 3, class: "bubble b2" }, lf);
      el("rect", { x: 5.5, y: 30, width: w * 0.5, height: 6, rx: 3, class: "bubble" }, lf);
      return { top: P(e.x, e.y, H), foot: P(e.x, e.y + hd), h: H };
    },

    vault(g, e) {
      const hw = 0.72, hd = 0.62, H = 58;
      floorShadow(g, e.x, e.y, hw, hd);
      const b = prism(g, e.x, e.y, hw, hd, 0, H, e.pal ? PAL[e.pal] : PAL.steel, 4);
      const lf = leftFace(g, b.x0, b.y1, H);
      const w = 2 * hw * S, cx = w / 2, cy = H / 2;
      el("circle", { cx, cy, r: 19, class: "door" }, lf);
      el("circle", { cx, cy, r: 13, class: "door-in" }, lf);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        el("line", { x1: cx, y1: cy, x2: cx + Math.cos(a) * 11, y2: cy + Math.sin(a) * 11, class: "spoke" }, lf);
      }
      el("circle", { cx, cy, r: 3.6, class: "dial" }, lf);
      el("rect", { x: w - 9, y: cy - 9, width: 4, height: 18, rx: 2, class: "hinge" }, lf);
      const rf = rightFace(g, b.x1, b.y1, H);
      el("rect", { x: 8, y: 10, width: 2 * hd * S - 16, height: 5, rx: 2.5, class: "slot" }, rf);
      return { top: P(e.x, e.y, H), foot: P(e.x, e.y + hd), h: H };
    },

    router(g, e) {
      const hw = 0.95, hd = 0.68, H = 20;
      floorShadow(g, e.x, e.y, hw, hd);
      // antennas behind the body
      [[e.x - hw + 0.25, e.y - hd + 0.12], [e.x + hw - 0.25, e.y - hd + 0.12]].forEach((p) => {
        const a = P(p[0], p[1], H - 2), b = P(p[0], p[1], H + 36);
        el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: "antenna" }, g);
        el("circle", { cx: b[0], cy: b[1], r: 4, class: "fc ink", style: "fill:var(--gd-l)" }, g);
      });
      const b = prism(g, e.x, e.y, hw, hd, 0, H, e.pal ? PAL[e.pal] : PAL.gold, 4);
      const lf = leftFace(g, b.x0, b.y1, H);
      for (let i = 0; i < 5; i++) el("circle", { cx: 12 + i * 9, cy: H / 2, r: 2.4, class: i === 4 ? "led led-amber" : "led" }, lf);
      // vents on top
      for (let i = 0; i < 4; i++) {
        const a = P(e.x - 0.5 + i * 0.3, e.y - 0.35, H), c = P(e.x - 0.5 + i * 0.3, e.y + 0.35, H);
        el("line", { x1: a[0], y1: a[1], x2: c[0], y2: c[1], class: "vent" }, g);
      }
      return { top: P(e.x, e.y, H + 30), foot: P(e.x, e.y + hd), h: H + 34 };
    },

    monitor(g, e) {
      const hw = 0.66, hd = 0.3;
      floorShadow(g, e.x, e.y, 0.4, 0.3);
      prism(g, e.x, e.y, 0.32, 0.22, 0, 4, PAL.cream, 2);
      prism(g, e.x, e.y, 0.06, 0.06, 4, 18, PAL.cream, 1);
      const b = prism(g, e.x, e.y, hw, 0.07, 18, 62, PAL.cream, 3);
      const lf = leftFace(g, b.x0, b.y1, 62);
      const w = 2 * hw * S;
      el("rect", { x: 4, y: 4, width: w - 8, height: 36, rx: 2.5, style: "fill:var(--screen)" }, lf);
      el("polyline", { points: `9,32 ${w * 0.3},24 ${w * 0.48},28 ${w * 0.66},15 ${w - 10},18`, class: "chart" }, lf);
      el("rect", { x: 9, y: 9, width: w * 0.35, height: 2.6, rx: 1.3, class: "scr-line" }, lf);
      return { top: P(e.x, e.y, 62), foot: P(e.x, e.y + hd), h: 62 };
    },

    bank(g, e) {
      const hw = 0.95, hd = 0.75, H = 44;
      floorShadow(g, e.x, e.y, hw, hd);
      prism(g, e.x, e.y, hw + 0.12, hd + 0.12, 0, 6, PAL.cream, 2);
      const b = prism(g, e.x, e.y, hw, hd, 6, H, PAL.cream, 2);
      const lf = leftFace(g, b.x0, b.y1, H);
      const w = 2 * hw * S;
      for (let i = 0; i < 5; i++) el("rect", { x: 7 + i * (w - 18) / 4, y: 5, width: 4.5, height: H - 15, rx: 1, class: "column" }, lf);
      const e2 = 0.16, yc = e.y, R = 30;
      const xa = e.x - hw - e2, xb = e.x + hw + e2, ya = e.y - hd - e2, yb = e.y + hd + e2;
      const roofL = [P(xa, yb, H), P(xb, yb, H), P(xb - 0.45, yc, H + R), P(xa + 0.45, yc, H + R)];
      const roofR = [P(xb, yb, H), P(xb, ya, H), P(xb - 0.45, yc, H + R)];
      el("path", { d: rpath(roofL, 2), style: "fill:var(--rf-l)", class: "fc" }, g);
      el("path", { d: rpath(roofR, 2), style: "fill:var(--rf-r)", class: "fc" }, g);
      const tip = P(xb - 0.45, yc, H + R);
      el("circle", { cx: tip[0], cy: tip[1] - 3, r: 3.5, style: "fill:var(--gd-l)", class: "fc ink" }, g);
      return { top: P(e.x, e.y, H + R), foot: P(e.x, e.y + hd + 0.12), h: H + R };
    },

    tower(g, e) {
      const hw = 0.6, hd = 0.6, H = e.h || 104;
      floorShadow(g, e.x, e.y, hw, hd);
      const b = prism(g, e.x, e.y, hw, hd, 0, H, PAL[e.pal || "sky"], 2.5);
      const lf = leftFace(g, b.x0, b.y1, H), rf = rightFace(g, b.x1, b.y1, H);
      const w = 2 * hw * S;
      for (let r = 0; r < Math.floor((H - 14) / 13); r++) for (let c = 0; c < 3; c++) {
        const on = (r * 3 + c) % 4 !== 1;
        el("rect", { x: 6 + c * (w - 12) / 3, y: 7 + r * 13, width: (w - 12) / 3 - 4, height: 7, rx: 1, class: on ? "win on" : "win" }, lf);
        el("rect", { x: 6 + c * (w - 12) / 3, y: 7 + r * 13, width: (w - 12) / 3 - 4, height: 7, rx: 1, class: (r + c) % 3 ? "win on" : "win" }, rf);
      }
      return { top: P(e.x, e.y, H), foot: P(e.x, e.y + hd), h: H };
    },

    doc(g, e) {
      const hw = 0.5, hd = 0.06, H = 50;
      floorShadow(g, e.x, e.y, hw, 0.2);
      const b = prism(g, e.x, e.y, hw, hd, 0, H, PAL[e.pal || "cream"], 2);
      const lf = leftFace(g, b.x0, b.y1, H);
      const w = 2 * hw * S;
      el("path", { d: `M${w - 12},0 L${w},12 L${w - 12},12 Z`, class: "fold" }, lf);
      [0, 1, 2, 3].forEach((i) => el("rect", { x: 7, y: 16 + i * 7, width: (w - 16) * [0.9, 0.7, 0.85, 0.5][i], height: 2.4, rx: 1.2, class: "doc-line" }, lf));
      if (e.stamp) el("circle", { cx: w - 13, cy: H - 12, r: 6.5, class: "stamp" }, lf);
      return { top: P(e.x, e.y, H), foot: P(e.x, e.y + 0.2), h: H };
    },

    block(g, e) {
      const hw = 0.75, hd = 0.75, H = e.h || 48;
      floorShadow(g, e.x, e.y, hw, hd);
      const b = prism(g, e.x, e.y, hw, hd, 0, H, PAL[e.pal || "cream"], 4);
      if (e.letter) {
        const lf = leftFace(g, b.x0, b.y1, H);
        el("text", { x: hw * S, y: Math.min(H - 6, H / 2 + 11), "text-anchor": "middle", class: "big-letter", text: e.letter }, lf);
      }
      return { top: P(e.x, e.y, H), foot: P(e.x, e.y + hd), h: H };
    },
  };

  const FOOT = {
    person: [0.42, 0.42], server: [0.58, 0.58], laptop: [0.7, 0.5], phone: [0.32, 0.2], vault: [0.72, 0.62],
    router: [0.95, 0.68], monitor: [0.66, 0.3], bank: [1.07, 0.87], tower: [0.6, 0.6], doc: [0.5, 0.2], block: [0.75, 0.75],
  };
  const HEIGHT = { person: 64, server: 60, laptop: 46, phone: 56, vault: 58, router: 56, monitor: 62, bank: 74, tower: 104, doc: 50, block: 48 };

  /* ---------- icons (24-unit stroke glyphs) ---------- */

  const ICON = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13v1M15 13v1"/><circle cx="12" cy="3" r="1"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bank: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>',
    chat: '<path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4a8 8 0 1 1 16-4z"/>',
    router: '<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 13V8M17 13V8M7 16.5h.01M11 16.5h.01"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11.5 3.3 3.3 0 0 0 7 18z"/>',
    chart: '<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.01"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.2h8.5A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
    skull: '<path d="M12 3a8 8 0 0 0-5 14.2V20h10v-2.8A8 8 0 0 0 12 3z"/><circle cx="9" cy="11.5" r="1.6"/><circle cx="15" cy="11.5" r="1.6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  };

  function iconSvg(name, size) {
    return `<svg class="i" width="${size || 16}" height="${size || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ""}</svg>`;
  }

  function iconAt(parent, name, x, y, size, cls) {
    const g = el("g", { transform: `translate(${f1(x - size / 2)} ${f1(y - size / 2)}) scale(${size / 24})`, class: "ico " + (cls || "") }, parent);
    g.innerHTML = ICON[name] || "";
    return g;
  }

  /* ---------- chips ---------- */

  const CW = 7.4; // JetBrains Mono width at 12px
  function textW(s, size) {
    let w = 0;
    for (const ch of String(s)) w += /[\u0E00-\u0E7F]/.test(ch) ? (/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(ch) ? 0 : size * 0.56) : size * 0.6;
    return w;
  }

  function chip(parent, x, y, text, opts) {
    opts = opts || {};
    const size = opts.size || 12;
    const g = el("g", { class: "chip chip--" + (opts.tone || "paper") }, parent);
    const icoW = opts.icon ? 18 : 0;
    const tw = textW(text, size);
    const sw = opts.sub ? textW(opts.sub, 10) : 0;
    const w = Math.max(tw + icoW, sw) + 18;
    const h = opts.sub ? 34 : 22;
    el("rect", { x: x - w / 2 - 3, y: y - 3, width: w + 6, height: h + 6, rx: 9, class: "chip-halo" }, g);
    el("rect", { x: x - w / 2, y: y, width: w, height: h, rx: 7, class: "chip-bg" }, g);
    if (opts.icon) iconAt(g, opts.icon, x - w / 2 + 9 + 7, y + 11, 13, "chip-ico");
    el("text", { x: x - w / 2 + 9 + icoW, y: y + 15, class: "chip-text", style: `font-size:${size}px`, text: text }, g);
    if (opts.sub) el("text", { x: x, y: y + 28, "text-anchor": "middle", class: "chip-sub", text: opts.sub }, g);
    return g;
  }

  /* ---------- links ---------- */

  const foot = (e) => FOOT[e.type] || [0.5, 0.5];

  function route(a, b) {
    const A = [a.x, a.y], B = [b.x, b.y];
    const fa = foot(a), fb = foot(b), m = 0.22;
    let pts;
    if (Math.abs(A[1] - B[1]) < 0.01) {
      const s = Math.sign(B[0] - A[0]) || 1;
      pts = [[A[0] + s * (fa[0] + m), A[1]], [B[0] - s * (fb[0] + m), B[1]]];
    } else if (Math.abs(A[0] - B[0]) < 0.01) {
      const s = Math.sign(B[1] - A[1]) || 1;
      pts = [[A[0], A[1] + s * (fa[1] + m)], [B[0], B[1] - s * (fb[1] + m)]];
    } else {
      const sx = Math.sign(B[0] - A[0]), sy = Math.sign(B[1] - A[1]);
      pts = [[A[0] + sx * (fa[0] + m), A[1]], [B[0], A[1]], [B[0], B[1] - sy * (fb[1] + m)]];
    }
    return pts.map((p) => P(p[0], p[1], 0));
  }

  function polyLen(ps) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < ps.length; i++) { const l = Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]); seg.push(l); total += l; }
    return { seg, total };
  }

  function along(ps, L, t) {
    let d = t * L.total;
    for (let i = 0; i < L.seg.length; i++) {
      if (d <= L.seg[i] || i === L.seg.length - 1) {
        const k = L.seg[i] ? Math.min(1, d / L.seg[i]) : 0;
        return [ps[i][0] + (ps[i + 1][0] - ps[i][0]) * k, ps[i][1] + (ps[i + 1][1] - ps[i][1]) * k];
      }
      d -= L.seg[i];
    }
    return ps[ps.length - 1];
  }

  /* ---------- packets ---------- */

  const KINDS = {
    req: { label: "request", fill: "#fbf6ea" },
    plain: { label: "readable secret", fill: "#ffffff" },
    sealed: { label: "encrypted", fill: "#bfe3a8" },
    key: { label: "key", fill: "#f6cd82" },
    leak: { label: "stolen", fill: "#f4a59c" },
    log: { label: "log entry", fill: "#d9cdf0" },
    resp: { label: "response", fill: "#cfe1f6" },
  };

  function packetShape(parent, kind) {
    const g = el("g", { class: "pkt" }, parent);
    const f = (KINDS[kind] || KINDS.req).fill;
    el("circle", { r: 12, class: "pk-halo" }, g);
    if (kind === "key") {
      el("circle", { cx: -4, cy: 0, r: 5, fill: f, class: "pk" }, g);
      el("path", { d: "M1,0 H10 M7,0 V3.5 M9.5,0 V2.5", class: "pk-line", "stroke-width": 2.2 }, g);
      el("circle", { cx: -4, cy: 0, r: 1.6, class: "pk-dot" }, g);
      return g;
    }
    if (kind === "sealed" || kind === "log") {
      el("path", { d: rpath([[-7, -9], [4, -9], [8, -5], [8, 9], [-7, 9]], 1.6), fill: f, class: "pk" }, g);
      if (kind === "sealed") {
        el("rect", { x: -3.5, y: -0.5, width: 7, height: 5.5, rx: 1, class: "pk-dot" }, g);
        el("path", { d: "M-2,-0.5 V-2.5 A2,2 0 0 1 2,-2.5 V-0.5", class: "pk-line" }, g);
      } else {
        el("path", { d: "M-4,-3 H5 M-4,1 H5 M-4,5 H2", class: "pk-line" }, g);
      }
      return g;
    }
    el("rect", { x: -9, y: -6.5, width: 18, height: 13, rx: 2, fill: f, class: "pk" }, g);
    el("path", { d: "M-9,-5.5 L0,1.2 L9,-5.5", class: "pk-line" }, g);
    if (kind === "leak") el("path", { d: "M0,-11 V-16", class: "pk-line pk-warn" }, g);
    return g;
  }

  function legendGlyph(kind) {
    const svg = el("svg", { width: 22, height: 18, viewBox: "-11 -10 22 20" });
    packetShape(svg, kind);
    return svg.outerHTML;
  }

  /* ---------- stage ---------- */

  class Stage {
    constructor(host) {
      this.host = host;
      this.svg = el("svg", { class: "stage-svg", preserveAspectRatio: "xMidYMid meet", role: "img" });
      const defs = el("defs", {}, this.svg);
      const pat = el("pattern", { id: "iso-grid", width: 2 * K * S, height: S, patternUnits: "userSpaceOnUse" }, defs);
      el("path", { d: `M0,${S / 2} L${K * S},0 L${2 * K * S},${S / 2} L${K * S},${S} Z`, class: "grid-line" }, pat);
      const fade = el("radialGradient", { id: "grid-fade" }, defs);
      el("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": "1" }, fade);
      el("stop", { offset: "1", "stop-color": "#fff", "stop-opacity": "0" }, fade);
      const mask = el("mask", { id: "grid-mask" }, defs);
      this.maskRect = el("rect", { x: -2000, y: -2000, width: 4000, height: 4000, fill: "url(#grid-fade)" }, mask);
      const ar = el("marker", { id: "arr", viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0,1 L9,5 L0,9 z", class: "arrow-head" }, ar);
      this.grid = el("rect", { x: -2000, y: -2000, width: 4000, height: 4000, fill: "url(#iso-grid)", mask: "url(#grid-mask)" }, this.svg);
      this.L = {};
      ["floor", "links", "ents", "packets", "over"].forEach((n) => { this.L[n] = el("g", { class: "layer-" + n }, this.svg); });
      host.appendChild(this.svg);
      this.flows = [];
      this.packets = [];
      this.paused = false;
      this.prevIds = new Set();
      this.last = performance.now();
      const loop = (t) => { this.tick(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }

    fitLesson(lesson) {
      let bx = [Infinity, Infinity, -Infinity, -Infinity];
      const add = (p) => { bx = [Math.min(bx[0], p[0]), Math.min(bx[1], p[1]), Math.max(bx[2], p[0]), Math.max(bx[3], p[1])]; };
      lesson.steps.forEach((s) => {
        Object.values(s.scene.entities || {}).forEach((e) => {
          const [hw, hd] = FOOT[e.type] || [0.5, 0.5];
          const H = (HEIGHT[e.type] || 50) + 38;
          add(P(e.x - hw, e.y - hd, H)); add(P(e.x + hw, e.y + hd, 0)); add(P(e.x - hw, e.y + hd, 0)); add(P(e.x + hw, e.y - hd, H));
          const f = P(e.x, e.y + hd); add([f[0] - 70, f[1] + 50]); add([f[0] + 70, f[1] + 50]);
        });
        (s.scene.zones || []).forEach((z) => { add(P(z.x, z.y)); add(P(z.x + z.w, z.y + z.d)); add(P(z.x, z.y + z.d)); add(P(z.x + z.w, z.y)); });
      });
      const pad = 30;
      const vb = [bx[0] - pad, bx[1] - pad, bx[2] - bx[0] + 2 * pad, bx[3] - bx[1] + 2 * pad + 40];
      this.svg.setAttribute("viewBox", vb.map(f1).join(" "));
      this.maskRect.setAttribute("x", vb[0] - vb[2] * 0.25);
      this.maskRect.setAttribute("y", vb[1] - vb[3] * 0.25);
      this.maskRect.setAttribute("width", vb[2] * 1.5);
      this.maskRect.setAttribute("height", vb[3] * 1.5);
    }

    render(scene) {
      Object.values(this.L).forEach((g) => { g.textContent = ""; });
      this.packets = [];
      const ents = scene.entities || {};

      (scene.zones || []).forEach((z) => {
        const pts = [P(z.x, z.y), P(z.x + z.w, z.y), P(z.x + z.w, z.y + z.d), P(z.x, z.y + z.d)];
        el("path", { d: rpath(pts, 10), class: "zone zone--" + (z.c || "sand") }, this.L.floor);
        // caption floats above the zone's far corner, clear of every object
        const a = P(z.x + z.w / 2, z.y + z.d, 0);
        const zw = textW(z.label || "", 10.5) + 22;
        const zg = el("g", { class: "zone-cap" }, this.L.floor);
        el("rect", { x: a[0] - zw / 2, y: a[1] + 12, width: zw, height: 20, rx: 10, class: "zone-pill zone-pill--" + (z.c || "sand") }, zg);
        el("text", { x: a[0], y: a[1] + 26, "text-anchor": "middle", class: "zone-label", text: z.label || "" }, zg);
      });

      Object.values(ents).forEach((e) => {
        if (!e.state || e.state === "revoked") return;
        const [hw, hd] = FOOT[e.type] || [0.5, 0.5];
        const c = P(e.x, e.y);
        const r = (hw + hd) * K * S + 14;
        el("ellipse", { cx: c[0], cy: c[1], rx: r, ry: r / 2, class: "ring ring-" + e.state }, this.L.floor);
      });

      (scene.links || []).forEach((l) => {
        const a = ents[l.from], b = ents[l.to];
        if (!a || !b) return;
        const ps = route(a, b);
        const cls = "link" + (l.dash ? " link--dash" : "") + (l.cut ? " link--cut" : "") + (l.bad ? " link--bad" : "");
        const g = el("g", { class: cls }, this.L.links);
        el("polyline", { points: ps.map((p) => f1(p[0]) + "," + f1(p[1])).join(" "), class: "link-line", "marker-end": l.noArrow || l.dash ? null : "url(#arr)", "marker-start": l.both ? "url(#arr)" : null }, g);
        el("circle", { cx: f1(ps[0][0]), cy: f1(ps[0][1]), r: 3, class: "link-node" }, g);
        if (l.label) {
          const m = along(ps, polyLen(ps), l.at === undefined ? 0.5 : l.at);
          chip(this.L.over, m[0], m[1] - 34, l.label, { tone: l.tone || "line", size: 11, icon: l.icon }).classList.add("chip--note");
        }
      });

      const order = Object.entries(ents).sort((A, B) => (A[1].x + A[1].y) - (B[1].x + B[1].y));
      const next = new Set();
      order.forEach(([id, e]) => {
        next.add(id);
        const isNew = !this.prevIds.has(id);
        const g = el("g", { class: "ent" + (isNew ? " enter" : "") + (e.state ? " is-" + e.state : "") }, this.L.ents);
        const info = (DRAW[e.type] || DRAW.block)(g, e);
        if (e.state === "pwned") g.classList.add("tinted");
        const over = el("g", { class: "ent-over" + (isNew ? " enter" : "") + (e.state === "revoked" ? " is-revoked" : "") }, this.L.over);
        if (e.label) chip(over, info.foot[0], info.foot[1] + 24, e.label, { icon: e.icon, tone: e.state === "pwned" ? "red" : "paper", sub: e.sub });
        if (e.note) chip(over, info.top[0], info.top[1] - 34, e.note, { tone: e.noteTone || (e.state === "pwned" ? "red" : "gold"), icon: e.noteIcon, size: 11 }).classList.add("chip--note");
        if (e.state === "pwned" || e.state === "revoked" || e.state === "ok") {
          const bx = info.top[0] + 22, by = info.top[1] - (e.note ? 46 : 12);
          const bg = el("g", { class: "badge badge-" + e.state }, over);
          el("circle", { cx: bx, cy: by, r: 10 }, bg);
          iconAt(bg, e.state === "pwned" ? "skull" : e.state === "ok" ? "check" : "lock", bx, by, 12, "badge-ico");
        }
      });
      this.prevIds = next;
      this.declutter();

      this.flows = (scene.flows || []).map((f) => {
        const path = [];
        for (let i = 1; i < f.route.length; i++) {
          const a = ents[f.route[i - 1]], b = ents[f.route[i]];
          if (!a || !b) continue;
          const seg = route(a, b);
          if (path.length) {
            // walk through the middle entity: connect previous end to this start
            path.push(seg[0]);
          }
          path.push(...seg);
        }
        const rate = f.rate || 0.6;
        return { ps: path, L: polyLen(path), kind: f.kind || "req", back: f.back, rate, acc: (1 / rate) * 0.7 };
      }).filter((f) => f.ps.length > 1);
    }

    // Push overlapping chips apart (greedy, downward), so labels never stack.
    declutter() {
      const chips = Array.from(this.L.over.querySelectorAll(".chip"));
      const boxes = chips.map((c) => { try { return c.getBBox(); } catch (e) { return null; } });
      // object bodies are obstacles too (shrunk a little so chips may tuck under bases)
      const placed = Array.from(this.L.ents.querySelectorAll(".ent")).map((g) => {
        try { const b = g.getBBox(); return { x: b.x + 6, y: b.y + 4, width: b.width - 12, height: b.height - 16 }; } catch (e) { return null; }
      }).filter(Boolean).concat(Array.from(this.L.floor.querySelectorAll(".zone-cap")).map((g) => { try { return g.getBBox(); } catch (e) { return null; } }).filter(Boolean));
      chips.forEach((c, i) => {
        const b = boxes[i];
        if (!b || !b.width) return;
        const up = c.classList.contains("chip--note");
        const hitAt = (dy) => placed.find((p) => b.x < p.x + p.width + 4 && b.x + b.width + 4 > p.x && b.y + dy < p.y + p.height + 3 && b.y + dy + b.height + 3 > p.y);
        let dy = 0;
        for (let k = 0; k < 14; k++) {
          const hit = hitAt(dy);
          if (!hit) break;
          dy = up ? hit.y - b.height - 5 - b.y : hit.y + hit.height + 4 - b.y;
        }
        if (dy) c.setAttribute("transform", `translate(0 ${f1(dy)})`);
        placed.push({ x: b.x, y: b.y + dy, width: b.width, height: b.height });
      });
    }

    replay() {
      this.packets.forEach((p) => p.g.remove());
      this.packets = [];
      this.flows.forEach((f) => { f.acc = 1 / f.rate; });
    }

    tick(now) {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      if (this.paused) return;
      const speed = 120;
      this.flows.forEach((f) => {
        f.acc += dt;
        if (f.acc >= 1 / f.rate) {
          f.acc = 0;
          this.packets.push({ f, t: 0, dir: 1, g: packetShape(this.L.packets, f.kind) });
        }
      });
      this.packets = this.packets.filter((p) => {
        p.t += (dt * speed) / Math.max(1, p.f.L.total);
        if (p.t >= 1) {
          p.g.remove();
          if (p.dir === 1 && p.f.back) { p.dir = -1; p.t = 0; p.g = packetShape(this.L.packets, p.f.back); }
          else return false;
        }
        const m = along(p.f.ps, p.f.L, p.dir === 1 ? p.t : 1 - p.t);
        p.g.setAttribute("transform", `translate(${f1(m[0])} ${f1(m[1] - 9)})`);
        return true;
      });
    }
  }

  window.Iso = { Stage, KINDS, iconSvg, legendGlyph };
})();
