/* The satin ribbon with its bow and pearls.
   The bow picture is cut into two loops, two tails and the knot, so it can really untie.
   A pose is { p, u, s, t }: p = how far it is pulled, u = how far the loops have slipped out,
   s = how far the two halves have slid apart (all 0 to 1), t = seconds, for the small idle movements. */
(function (R) {
  'use strict';
  const RATIO = .914, KNOT = { x: 49.3, y: 33 };
  // Outlines on img/bow.webp, in % of its width and height
  const CUT = {
    tailL: [[49, 32], [43.5, 32], [41.5, 38], [38, 44], [32.5, 51], [26, 58.5], [19.5, 66.5], [5, 95], [24, 87], [32, 102], [41, 80], [48, 55], [48, 44], [49, 40]],
    tailR: [[50, 32], [55.5, 32], [57.5, 38], [61, 44], [66.5, 51], [73, 59], [80.5, 68], [93, 95], [75, 87.5], [67, 102], [57, 78], [50.5, 55], [50.5, 44], [50, 40]],
    // the part of each tail that lies under its loop; it fades once the loop has left
    underL: [[43.5, 32], [36, 38.5], [27, 45.5], [17, 62], [13, 74], [20.5, 67], [27, 59.5], [33.5, 52], [39, 45], [42.5, 38]],
    underR: [[55.5, 32], [63, 38.5], [71.5, 45.5], [83, 63], [88, 76], [79.5, 68], [72, 60], [65.5, 52], [60, 45], [56.5, 38]],
    loopL: [[48, 23], [42, 25], [36, 14], [22, 0], [8, -2], [-2, 14], [-2, 32], [7, 40], [8, 48], [12, 56], [26, 50.5], [29, 47], [37, 40.8], [43, 35.5], [48, 36]],
    loopR: [[50, 23], [57, 24], [64, 12], [76, 0], [92, -2], [102, 14], [102, 32], [91, 39.5], [91, 48], [86, 56], [72, 50], [69.5, 46.5], [62.5, 40.5], [56.5, 35.5], [50, 36]],
    knot: [[42.2, 26], [45, 24], [54.5, 23.4], [56.8, 25], [57, 33], [56, 39.5], [53.5, 42], [45, 41.5], [43, 38.5], [42, 32]]
  };
  const ANCHOR = { tailL: [44.6, 37], tailR: [54.6, 37], underL: [44.6, 37], underR: [54.6, 37], loopL: [44.5, 32], loopR: [55, 32], knot: [49.3, 33] };
  const LEAN = { tailL: .44, tailR: -.42, underL: .44, underR: -.42 };   // how far each tail leans out when tied, in radians

  let pearl = null;
  R.pearlSprite = () => {
    if (pearl) return pearl;
    const c = R.offscreen(40, 40), x = c.getContext('2d'), g = x.createRadialGradient(14, 12, 1, 20, 20, 18);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(.35, '#FBF3E2'); g.addColorStop(.75, '#DCC9A4'); g.addColorStop(1, '#A58A5A');
    x.fillStyle = g; x.beginPath(); x.arc(20, 20, 17.5, 0, 6.3); x.fill();
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(25, 28, 6, 3.4, -.6, 0, 6.3); x.fill();
    pearl = c;
    return c;
  };

  function cutBow(img, w) {
    const h = w * RATIO;
    return Object.fromEntries(Object.entries(CUT).map(([name, line]) => {
      const c = R.offscreen(w, h), x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.beginPath();
      line.forEach(([a, b]) => x.lineTo(a / 100 * w, b / 100 * h));
      x.clip();
      x.drawImage(img, 0, 0, w, h);
      return [name, c];
    }));
  }

  // The band in the same deep green as the bow
  function deepSatin(img) {
    const c = R.offscreen(img.width, img.height), x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    const g = x.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, 'rgba(1,40,26,.52)'); g.addColorStop(.34, 'rgba(2,60,40,.2)'); g.addColorStop(.62, 'rgba(1,44,29,.4)'); g.addColorStop(1, 'rgba(0,26,17,.64)');
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    return c;
  }

  // One part of the bow, turned and stretched around the place where it leaves the knot
  function part(x, B, name, o) {
    const [ax, ay] = ANCHOR[name], w = B.w, h = w * RATIO, near = o.near === undefined ? 1 : o.near, lean = LEAN[name] || 0;
    x.save();
    x.translate((ax - KNOT.x) / 100 * w * near, (ay - KNOT.y) / 100 * h * near);
    x.rotate((o.turn || 0) + lean);
    x.scale(o.sx, o.sy);
    x.rotate(-lean);
    x.drawImage(B.parts[name], -ax / 100 * w, -ay / 100 * h, w, h);
    x.restore();
  }
  const tail = (x, B, side, q, swing) => {
    const name = side < 0 ? 'tailL' : 'tailR', pose = { turn: -LEAN[name] * .9 * q + swing, sx: R.lerp(1, .84, q), sy: R.lerp(1, 1.16, q), near: R.lerp(1, .5, q) };
    part(x, B, name, pose);
    if (q > .5) return;
    const before = x.globalAlpha;
    x.globalAlpha = before * (1 - R.smooth(.12, .5, q));
    part(x, B, side < 0 ? 'underL' : 'underR', pose);
    x.globalAlpha = before;
  };
  const loop = (x, B, side, q) => {
    if (q > .985) return;
    const k = R.lerp(1, .1, q), before = x.globalAlpha;
    x.globalAlpha = before * (1 - R.smooth(.84, .985, q));
    part(x, B, side < 0 ? 'loopL' : 'loopR', { turn: side * .5 * q, sx: k, sy: R.lerp(1, .2, q), near: R.lerp(1, .5, q) });
    x.globalAlpha = before;
  };
  const knot = (x, B, q, turn) => { const k = R.lerp(1, .9, q); part(x, B, 'knot', { turn: turn || 0, sx: k, sy: k }); };

  const swag = (x0, y0, x1, y1, sag, gap) => {
    const len = Math.hypot(x1 - x0, y1 - y0) + sag * 1.1, n = Math.max(2, Math.round(len / gap));
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [R.lerp(x0, x1, t), R.lerp(y0, y1, t) + sag * 4 * t * (1 - t)]; });
  };

  R.Ribbon = (canvas, pics, options) => {
    const o = Object.assign({ at: .53, bow: .6, drop: true, pearls: true }, options);
    const sway = { a: 0, v: 0 }, shadePad = R.offscreen(1, 1), satin = deepSatin(pics.satin);
    let S, B, G;

    const measure = () => {
      S = R.fit(canvas);
      S.x.imageSmoothingQuality = 'high';
      const w = Math.min(S.w * o.bow, S.h * (o.drop ? .36 : .8));
      B = { w, parts: cutBow(pics.bow, w * S.d) };
      G = { cx: S.w / 2, y: S.h * o.at, bh: R.clamp(S.w * .088, 26, 40), drop: Math.min(S.w * .72, S.h * .36), reach: Math.min(150, S.h * .19), rest: S.h * (o.drop ? .024 : .06) };
    };
    measure();

    const depth = q => G.rest + G.reach * (R.clamp(q.p, 0, 1.2) + .1 * q.u);
    const line = q => { const k = depth(q), idle = (1 - R.clamp(q.p * 3 + q.u * 3, 0, 1)) * 1.4; return x => G.y + k * Math.pow(1 - Math.min(1, Math.abs(x - G.cx) / (G.cx + 10)), 1.18) + Math.sin(x * .018 + q.t * 1.1) * idle; };
    const slipped = q => {   // the right loop goes first, the left one follows
      const r = R.ease.sine(R.clamp(q.u / .66, 0, 1)), l = R.ease.sine(R.clamp((q.u - .3) / .7, 0, 1)), p = R.clamp(q.p, 0, 1);
      return { l: R.lerp(.14 * p, 1, l), r: R.lerp(.22 * p, 1, r) };
    };
    const thin = d => 1 - .36 * Math.exp(-d / (G.bh * .9));   // the band narrows where it enters the knot

    // Where each half is while the two slide apart. The edge of the screen is the pivot.
    function half(side, q) {
      const ax = side < 0 ? -10 : S.w + 10, ky = line(Object.assign({}, q, { p: 1, u: 1 }))(G.cx), dx = G.cx - ax, dy = ky - G.y;
      const s = q.s, len = Math.hypot(dx, dy) * (1 - .9 * s), a = Math.atan2(dy, dx) - side * .62 * R.ease.sine(Math.min(1, s * 1.15));
      const px = ax + side * B.w * .5 * s * s;
      const swing = side * .52 * Math.sin(Math.PI * Math.min(1, s * 1.1)) * (.35 + .65 * s);
      return { x: px + Math.cos(a) * len, y: G.y + Math.sin(a) * len, ax: px, swing, turn: -side * .3 * s };
    }

    function band(points, shade) {   // satin along a list of points, piece by piece
      const x = S.x, d = S.d, end = points[points.length - 1];
      if (shade) {
        x.strokeStyle = 'rgba(58,42,12,.07)'; x.lineWidth = G.bh * .94; x.lineJoin = 'round';
        [4, 7, 10].forEach(down => { x.beginPath(); points.forEach(([a, b]) => x.lineTo(a, b + down)); x.stroke(); });
        return;
      }
      for (let i = 0; i < points.length - 1; i++) {
        const [a, b] = points[i], [a2, b2] = points[i + 1], len = Math.hypot(a2 - a, b2 - b) || .01, h = G.bh * thin(Math.hypot(end[0] - a, end[1] - b)), c = (a2 - a) / len, s = (b2 - b) / len, flip = c < 0 ? -1 : 1;
        x.setTransform(c * d, s * d, -s * d * flip, c * d * flip, a * d, b * d);
        x.drawImage(satin, (i * 8 + 40) % 480, 0, 9, satin.height, -.6, -h / 2, len + 1.5, h);
      }
      x.setTransform(d, 0, 0, d, 0, 0);
    }
    const tiedBand = (side, q) => { const y = line(q), edge = side < 0 ? -6 : S.w + 6, n = Math.ceil(Math.abs(G.cx - edge) / 5); return Array.from({ length: n + 1 }, (_, i) => { const a = R.lerp(edge, G.cx, i / n); return [a, y(a)]; }); };
    // Just after the knot opens, each half still has the shape it had when tied, then it falls free
    const freeBand = (h, side, q) => { const tied = tiedBand(side, Object.assign({}, q, { p: 1, u: 1 })), n = tied.length - 1, w = R.smooth(0, .35, q.s), mx = R.lerp(h.ax, h.x, .5), my = R.lerp(G.y, h.y, .5) - Math.abs(h.x - h.ax) * .07; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = 1 - t; return [R.lerp(tied[i][0], k * k * h.ax + 2 * k * t * mx + t * t * h.x, w), R.lerp(tied[i][1], k * k * G.y + 2 * k * t * my + t * t * h.y, w)]; }); };

    function pearls(x1, y1, side, loose) {
      const x = S.x, pic = R.pearlSprite(), r = 8.4, edge = side < 0 ? -8 : S.w + 8;
      [44, 78].forEach((sag, i) => {
        const all = swag(edge, G.y + G.bh * .3 + i * 3, x1, y1 + G.bh * .2, sag * loose, 9.2);
        x.globalAlpha = .2; x.fillStyle = '#4A3410'; x.beginPath();
        all.forEach(([a, b]) => { x.moveTo(a + 6, b + 4); x.arc(a + 2, b + 4, r * .46, 0, 6.3); });
        x.fill(); x.globalAlpha = 1;
        all.forEach(([a, b]) => x.drawImage(pic, a - r / 2, b - r / 2, r, r));
      });
    }
    function drop(a, tx, ty) {
      const x = S.x, w = G.drop * pics.drop.width / pics.drop.height;
      x.save(); x.translate(tx, ty + G.bh * .2); x.rotate(a); x.drawImage(pics.drop, -w / 2, 0, w, G.drop); x.restore();
    }
    // Draws fn twice: first as a soft shadow on the silk, then for real
    function shaded(tx, ty, fn) {
      const k = .16, w = B.w * 1.7, h = B.w * 2, x = shadePad.getContext('2d'), pw = Math.ceil(w * k), ph = Math.ceil(h * k);
      if (shadePad.width !== pw || shadePad.height !== ph) { shadePad.width = pw; shadePad.height = ph; }   // a new size only when it changes: resizing a canvas every frame is slow on phones
      else { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, pw, ph); }
      x.setTransform(k, 0, 0, k, w / 2 * k, h * .36 * k);
      fn(x);
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3A2A0C'; x.fillRect(0, 0, shadePad.width, shadePad.height); x.globalCompositeOperation = 'source-over';
      S.x.globalAlpha = .3; S.x.drawImage(shadePad, tx - w / 2 + 5, ty - h * .36 + 10, w, h); S.x.globalAlpha = 1;
      return () => { S.x.save(); S.x.translate(tx, ty); fn(S.x); S.x.restore(); };
    }
    const clear = () => { S.x.setTransform(1, 0, 0, 1, 0, 0); S.x.clearRect(0, 0, canvas.width, canvas.height); S.x.setTransform(S.d, 0, 0, S.d, 0, 0); };

    function drawTied(q) {
      const ky = line(q)(G.cx), g = slipped(q), idle = Math.sin(q.t * 1.2) * .012 * (1 - q.u), loose = 1 - R.clamp(q.p, 0, 1) * .7;
      if (o.pearls) [-1, 1].forEach(side => pearls(G.cx, ky, side, loose));
      [true, false].forEach(shade => [-1, 1].forEach(side => band(tiedBand(side, q), shade)));
      const tails = shaded(G.cx, ky, x => { tail(x, B, -1, g.l, idle + sway.a * .25); tail(x, B, 1, g.r, idle + sway.a * .25); });
      tails();
      if (o.drop) drop(sway.a + Math.sin(q.t * 1.3) * .012, G.cx, ky);
      shaded(G.cx, ky, x => { loop(x, B, 1, g.r); loop(x, B, -1, g.l); knot(x, B, (g.l + g.r) / 2); })();
    }
    function drawApart(q) {
      [-1, 1].forEach(side => {
        const h = half(side, q), line2 = freeBand(h, side, q);
        if (o.pearls) pearls(h.x, h.y, side, .3 + q.s * .5);
        band(line2, true); band(line2, false);
        shaded(h.x, h.y, x => tail(x, B, side, 1, h.swing))();
        if (side > 0 && o.drop) drop(h.swing * 1.25 + sway.a + Math.sin(q.t * 1.3) * .012, h.x, h.y);
        shaded(h.x, h.y, x => knot(x, B, 1, h.turn))();
      });
    }
    return {
      draw(pose) { const q = Object.assign({ p: 0, u: 0, s: 0, t: 0 }, pose); clear(); if (q.s >= 1) return; if (q.s > 0) drawApart(q); else drawTied(q); },
      knot: pose => ({ x: G.cx, y: line(Object.assign({ p: 0, u: 0, t: 0 }, pose))(G.cx) }),
      // Where the hanging pearls end while the bow is tied, in the canvas's pixels from its top
      dropEnd: () => line({ p: 0, u: 0, t: 0 })(G.cx) + G.bh * .2 + (o.drop ? G.drop : 0),
      resize: measure,
      nudge(v) { sway.v += v; },
      swing(dt) { sway.v += (-sway.a * 42 - sway.v * 2.4) * dt; sway.a = R.clamp(sway.a + sway.v * dt, -.6, .6); }
    };
  };
})(window.RI);
