/* The silk cover and the sheer antarpat behind it.
   The cover parts in the middle like two silk panels; then the antarpat lifts in one long wave. */
(function (R) {
  'use strict';
  const COL = 4, ROW = 8, BORDER = 1.5;   // multiples of 4, so strips meet exactly on every screen

  function fill(img, w, h, d) {   // the silk picture, cropped to fill the screen
    const c = R.offscreen(w * d, h * d), x = c.getContext('2d'), k = Math.max(c.width / img.width, c.height / img.height);
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
    return c;
  }
  // Soft folds in the cloth: thin dark and light stripes
  function folds(w, h, d, sheer) {
    const c = R.offscreen(w * d, h * d), x = c.getContext('2d'), r = R.rng(sheer ? 4 : 9);
    if (sheer) { const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, 'rgba(255,251,240,.95)'); g.addColorStop(.6, 'rgba(253,246,230,.84)'); g.addColorStop(1, 'rgba(251,242,221,.74)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); }
    let a = -10;
    while (a < w + 10) {
      const b = (sheer ? 34 : 18) + r() * (sheer ? 52 : 30), g = x.createLinearGradient(a * d, 0, (a + b) * d, 0), dark = sheer ? .12 : .26, light = sheer ? .5 : .34;
      g.addColorStop(0, `rgba(126,98,44,${dark * (.5 + r() * .5)})`); g.addColorStop(.28, 'rgba(126,98,44,0)');
      g.addColorStop(.5, `rgba(255,255,255,${light * (.4 + r() * .6)})`); g.addColorStop(.74, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(126,98,44,${dark * .5})`);
      x.fillStyle = g; x.fillRect(a * d, 0, b * d + 1, c.height);
      a += b * (sheer ? .62 : 1);   // sheer folds lie over each other, so they look soft
    }
    return c;
  }

  R.Curtain = (canvas, pics) => {
    let S, silk, sheer, pleats;
    const build = () => { S = R.fit(canvas); silk = fill(pics.silk, S.w, S.h, S.d); sheer = folds(S.w, S.h, S.d, true); pleats = folds(S.w / 2, S.h, S.d, false); };
    build();

    // The sheer cloth, column by column. The crest of the wave travels from left to right as it lifts.
    function veil(lift, t) {
      if (lift >= 1) return;
      const x = S.x, pw = pics.border.width, bh = S.w * BORDER * pics.border.height / pw, base = S.h - bh * .72, travel = base + bh + S.h * .06;
      const live = Math.sin(Math.PI * Math.min(1, lift * 1.04)), crest = R.lerp(-.5, .35, lift), calm = .25 + .75 * Math.min(1, lift * 5);
      for (let a = 0; a < S.w; a += COL) {
        const u = (a + COL / 2) / S.w * 2 - 1, bump = Math.exp(-Math.pow((u - crest) / .8, 2));
        const hem = base - travel * lift - (bump - .3) * S.h * .17 * live - bump * 12 * (1 - live) + (Math.sin(u * 5.2 - t * 2.1) * 8 + Math.sin(u * 11 + t * 2.9) * 2.4) * calm;
        x.drawImage(sheer, a * S.d, 0, COL * S.d, sheer.height, a, hem - S.h, COL, S.h + 1);
        x.drawImage(pics.border, (a / S.w / BORDER + (1 - 1 / BORDER) / 2) * pw, 0, COL / S.w / BORDER * pw, pics.border.height, a, hem - 5, COL, bh);
      }
    }

    // One half of the cover. The bottom follows the top a little later, so it moves like cloth.
    function panel(side, open, t) {
      const x = S.x, half = S.w / 2, live = Math.sin(Math.PI * Math.min(1, open)), away = half * 1.22, deep = R.smooth(0, .3, open), edge = [];
      const inner = y => { const v = y / S.h, o = R.clamp(open * 1.1 - .1 * v, 0, 1); return half + side * (away * o) + (Math.sin(y * .011 - t * 2.6) * 7 + Math.sin(y * .027 + t * 1.9) * 2) * live; };
      for (let y = 0; y < S.h; y += ROW) edge.push([inner(y), y]);
      edge.push([inner(S.h), S.h + 2]);
      const trace = dx => { x.beginPath(); edge.forEach(([a, b]) => x.lineTo(a + dx * side, b)); };
      if (open > 0) { x.strokeStyle = 'rgba(88,64,20,.07)'; [26, 18, 11, 6].forEach(w => { x.lineWidth = w * 2 * deep; trace(0); x.stroke(); }); }   // the shadow it throws on the cloth behind
      const wide = half * R.lerp(1, .84, open);
      edge.slice(0, -1).forEach(([a, y]) => {
        const left = side < 0 ? a - wide : a, sx = side < 0 ? 0 : silk.width / 2;
        x.drawImage(silk, sx, y * S.d, silk.width / 2, (ROW + .5) * S.d, left, y, wide, ROW + .5);
        if (deep <= 0) return;
        x.globalAlpha = deep * .85;
        x.drawImage(pleats, 0, y * S.d, pleats.width, ROW * S.d, left, y, wide, ROW);
        x.globalAlpha = 1;
      });
      if (open <= 0) return;
      x.globalAlpha = R.smooth(0, .04, open);   // the gold edge comes in softly
      [['rgba(255,252,238,.16)', 34], ['rgba(255,252,238,.2)', 16], ['#9C701B', 5], ['#E9CB83', 2.6]].forEach(([colour, w]) => { x.strokeStyle = colour; x.lineWidth = w; trace(w / 2); x.stroke(); });
      x.globalAlpha = 1;
    }
    function light(open) {   // the first thin line of light between the panels
      const k = R.smooth(0, .05, open) * (1 - R.smooth(.08, .42, open));
      if (k <= 0) return;
      const x = S.x, w = 70 + open * 260, g = x.createLinearGradient(S.w / 2 - w, 0, S.w / 2 + w, 0);
      g.addColorStop(0, 'rgba(255,244,208,0)'); g.addColorStop(.5, `rgba(255,248,224,${.75 * k})`); g.addColorStop(1, 'rgba(255,244,208,0)');
      x.fillStyle = g; x.fillRect(S.w / 2 - w, 0, w * 2, S.h);
    }
    return {
      resize: build,
      // open = how far the cover has parted, lift = how far the antarpat is up (0 to 1), t = seconds
      draw(open, lift, t) {
        S.x.setTransform(1, 0, 0, 1, 0, 0);
        S.x.clearRect(0, 0, canvas.width, canvas.height);
        S.x.setTransform(S.d, 0, 0, S.d, 0, 0);
        if (open <= 0) { S.x.drawImage(silk, 0, 0, S.w, S.h); return; }
        veil(lift, t);
        if (open < 1) { panel(-1, open, t); panel(1, open, t); light(open); }
      }
    };
  };
})(window.RI);
