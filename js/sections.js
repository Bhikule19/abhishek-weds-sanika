/* The sections under the first view: what they hold and how they move */
(function (R) {
  'use strict';
  const S = window.INVITE, el = R.el;
  const photo = (src, alt, cls) => { const i = new Image(); i.loading = 'lazy'; i.src = src; i.alt = alt || ''; if (cls) i.className = cls; return i; };
  const svg = (box, inner, cls) => { const d = el('div', cls); d.innerHTML = `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`; return d.firstChild; };
  const show = (node, share, then) => R.once(node, share, () => { node.classList.add('in'); if (then) then(); });
  // Numbers the children, so the styles can bring them in one after the other
  const count = nodes => nodes.forEach((n, i) => n.style.setProperty('--n', i));

  /* Fairy lights that twinkle on the palms and the gate (places measured on the photo, in % of it) */
  const LIGHTS = [[7, 47], [12, 52], [17, 58], [9, 63], [86, 45], [91, 51], [83, 56], [94, 60], [28, 60], [72, 60], [36, 55], [64, 55], [22, 66], [79, 66]];
  function lights() {
    const box = R.$('.lights');
    if (R.calm) return;
    LIGHTS.forEach(([x, y], i) => {
      const d = el('i');
      d.style.left = `calc(50% + var(--k) * ${(x / 100 - .5) * 941})`;
      d.style.bottom = `calc(var(--k) * ${(1 - y / 100) * 1672})`;
      d.style.animationDelay = `${-(i * 1.37) % 3.2}s`;
      d.style.animationDuration = `${2.6 + (i % 4) * .6}s`;
      box.append(d);
    });
  }
  // Small four-pointed sparkles on the gold. Places and sizes: % from the left, % from the top, pixels.
  function glints(box, places) {
    if (R.calm) return;
    places.forEach(([x, y, size], i) => {
      const g = el('i', 'glint');
      g.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:${(i * .83 + .6).toFixed(2)}s`;
      box.append(g);
    });
  }

  /* The month, with a heart on the 2nd */
  const HEART = '<path class="fill" d="M24 42C9 31 3 23 3 14.5 3 8 8 4 13.5 4 18 4 22 6.5 24 11 26 6.5 30 4 34.5 4 40 4 45 8 45 14.5 45 23 39 31 24 42z"/>';
  function calendar() {
    const box = R.$('#cal');
    R.onWords(w => {
      const { year, month, day } = S.month, first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(), days = new Date(Date.UTC(year, month, 0)).getUTCDate();
      const grid = el('div', 'cal-grid');
      grid.setAttribute('aria-hidden', 'true');
      w.weekdays.forEach(d => grid.append(el('span', 'wd', d)));
      Array.from({ length: first }, () => grid.append(el('span')));
      Array.from({ length: days }, (_, i) => {
        const c = el('span', i + 1 === day ? 'day the-day' : 'day');
        c.style.setProperty('--n', first + i);
        if (i + 1 === day) c.append(svg('0 0 48 46', HEART, ''));
        c.append(el('b', '', R.digits(i + 1)));
        grid.append(c);
      });
      const disc = el('div', 'disc'), head = el('p', 'cal-month', w.monthName), yr = el('span', '', w.yearName);
      disc.append(el('i'));
      head.append(' ', yr);
      box.textContent = '';
      box.append(disc, head, grid, el('p', 'cal-line', w.dateLine), el('p', 'cal-time', w.dateTime));
      const q = new URLSearchParams({ action: 'TEMPLATE', text: w.calendarTitle, dates: `${S.calendar.start}/${S.calendar.end}`, details: w.calendarDetails, location: w.calendarPlace });
      R.$('#addCal').href = 'https://calendar.google.com/calendar/render?' + q;
    });
    show(box, .3);
    R.scene(box, p => { box.style.rotate = `x ${((1 - R.ease.out(R.smooth(.02, .36, p))) * 34).toFixed(2)}deg`; });
  }

  // A photo whose edges fade into the page (the fade is part of the picture file)
  function melt(src, alt) {
    const f = el('figure', 'melt'), inner = el('div', 'melt-in');
    inner.append(photo(src, alt));
    f.append(inner);
    return f;
  }
  /* The celebrations: one card for each event. The stage stays on the screen and the cards slide sideways
     as the page scrolls down. Each card rests a while in the middle. A swipe or a dot goes to the next card. */
  // One picture for each event in settings.js, in the same order (gold: where the glints shine, x %, y %, size)
  const SHOTS = [
    { src: 'img/varat.webp', alt: 'The groom from behind on a white horse dressed in green and gold, with family in green sarees, dhol players and rose petals, heading to the lit venue gate', gold: [[40, 29, 20], [68, 40, 18], [52, 70, 16]] },
    { src: 'img/simant-pujan.webp', alt: 'The bride\'s mother pouring water from a brass kalash over the groom\'s feet in a brass plate, beside an aarti plate with a lit diya, kumkum and marigolds', gold: [[50, 50, 20], [27, 72, 16], [26, 32, 14], [82, 60, 16]] },
    { src: 'img/vivah.webp', alt: 'A green silk saree and an ivory shawl tied together in a wedding knot, with rose petals and rice', gold: [[47, 33, 24], [16, 62, 22], [60, 48, 18], [80, 30, 22]] },
    { src: 'img/bhojan.webp', alt: 'Ivory canopied food stalls and round tables on a lawn under string lights', gold: [[30, 30, 18], [70, 26, 20]] },
    { night: true, src: 'img/reception-night.webp', alt: 'Abhishek and Sanika from behind, walking under strings of warm fairy lights, she in a red silk saree with jasmine in her hair, he in a dark sherwani', gold: [[22, 22, 22], [80, 18, 26], [86, 58, 18], [14, 52, 20]] }
  ];
  // Page colour behind each card, one for each: warm ivory in the afternoon, deepening to soft peach, then the green of the evening
  const TONES = [[255, 250, 238], [254, 246, 231], [252, 241, 225], [251, 236, 219], [14, 64, 49]];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  function flashes(box) {   // camera flashes going off around the couple
    [[12, 22], [86, 16], [20, 58], [90, 52], [8, 84], [78, 82], [50, 6]].forEach(([x, y], i) => {
      const f = el('i', 'flash');
      f.style.cssText = `left:${x}%;top:${y}%;animation-delay:${(i * 1.13 + .3).toFixed(2)}s`;
      box.append(f);
    });
  }
  function events() {
    const sec = R.$('#events'), stage = R.$('.stage', sec), track = R.$('#eventList'), dots = R.$('.ev-dots', sec), thread = R.$('.ev-thread i', sec), n = SHOTS.length;
    sec.style.setProperty('--cards', n);   // the section is as long as its cards need (css/scroll.css)
    const cards = SHOTS.map(s => {
      const card = el('article', 'ev'), pic = el('figure', s.night ? 'ev-pic night' : 'ev-pic'), body = el('div', 'ev-body');
      if (s.night) flashes(pic);
      pic.append(photo(s.src, s.alt));
      glints(pic, s.gold);
      card.append(pic, body);
      track.append(card);
      return { card, body, img: R.$('img', pic) };
    });
    const go = i => R.scrollToHeld(sec, i / (n - 1));
    const dotList = cards.map((c, i) => { const b = el('button', 'dot'); b.type = 'button'; b.addEventListener('click', () => go(i)); dots.append(b); return b; });
    R.onWords(w => cards.forEach((c, i) => {
      const e = w.events[i], two = v => R.digits(String(v).padStart(2, '0'));
      c.body.textContent = '';
      c.body.append(el('p', 'num', `${two(i + 1)} / ${two(n)}`), el('p', 'kicker', e.kicker || ''), el('h3', '', e.name), el('p', 'time', e.time));
      if (e.note) c.body.append(el('p', 'note', e.note));
      dotList[i].setAttribute('aria-label', e.name);
    }));
    // Where the cards are, from the scroll: 0 = first card in the middle, n - 1 = last card
    const place = p => { const u = p * (n - 1), i = Math.min(n - 2, Math.floor(u)); return i + R.smooth(.22, .78, u - i); };
    let trackW = 0;   // measured on resize, not while drawing
    const was = {};   // what was last written
    const measure = () => { trackW = track.clientWidth; };
    window.addEventListener('resize', measure);
    R.scene(sec, p => {
      const x = place(p), lo = Math.floor(x), hi = Math.min(n - 1, lo + 1), here = Math.round(x);
      if (!trackW) measure();
      track.style.transform = `translate3d(${(-x * trackW).toFixed(1)}px, 0, 0)`;
      // The colour and the night change many styles below them, so they are only written when they change
      const tone = `rgb(${mix(TONES[lo], TONES[hi], x - lo)})`, night = R.clamp(x - (n - 2), 0, 1).toFixed(2);
      if (tone !== was.tone) { stage.style.backgroundColor = tone; was.tone = tone; }
      if (night !== was.night) { sec.style.setProperty('--night', night); was.night = night; }
      cards.forEach((c, i) => {
        const d = i - x, far = Math.min(1, Math.abs(d));
        c.img.style.transform = `translateX(${(d * 24).toFixed(2)}%) scale(${(1 - far * .1).toFixed(3)})`;
        c.body.style.opacity = (1 - Math.min(1, far * 1.5)).toFixed(3);
        c.body.style.transform = `translateX(${(d * 40).toFixed(1)}px)`;
        c.card.classList.toggle('here', i === here);
        dotList[i].classList.toggle('on', i === here);
      });
      thread.style.transform = `scaleX(${(x / (n - 1)).toFixed(4)})`;
    }, R.held);

    // A sideways swipe on the stage goes to the next or the last card
    let start = null;
    stage.addEventListener('touchstart', e => { const t = e.touches[0]; start = { x: t.clientX, y: t.clientY }; }, { passive: true });
    stage.addEventListener('touchend', e => {
      if (!start) return;
      const t = e.changedTouches[0], dx = t.clientX - start.x, dy = t.clientY - start.y;
      start = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      go(R.clamp(Math.round(place(R.held(sec))) + (dx < 0 ? 1 : -1), 0, n - 1));
    }, { passive: true });
    // When the finger stops between two cards, the nearer card glides to the middle
    let rest = 0;
    window.addEventListener('scroll', () => {
      clearTimeout(rest);
      rest = setTimeout(() => {
        const p = R.held(sec), x = place(p);
        if (p > 0 && p < 1 && Math.abs(x - Math.round(x)) > .01) go(Math.round(x));
      }, 260);
    }, { passive: true });
  }

  /* What to wear: one picture, then two columns */
  function wear() {
    const list = R.$('#wearList'), fig = R.$('#wear .melt');
    glints(R.$('.melt-in', fig), [[27, 31, 26], [48, 41, 20], [78, 22, 28], [66, 33, 18], [58, 66, 22], [35, 73, 18], [88, 55, 22]]);
    show(fig, .3);
    show(list, .3);
    R.scene(list, p => {
      const k = R.ease.out(R.smooth(.04, .38, p)), cols = R.$$('.wear-col', list);
      if (cols.length < 2) return;
      cols[0].style.transform = `translateX(${(-(1 - k) * 55).toFixed(2)}%)`;
      cols[1].style.transform = `translateX(${((1 - k) * 55).toFixed(2)}%)`;
      list.style.setProperty('--line', k.toFixed(3));
    });
    R.onWords(w => {
      list.textContent = '';
      w.wear.forEach(c => {
        const col = el('div', 'wear-col stagger'), items = el('ul');
        c.items.forEach(t => items.append(el('li', '', t)));
        col.append(el('h3', '', c.name), el('p', 'style', c.style), items);
        count(R.$$('h3, p, li', col));
        list.append(col);
      });
    });
  }

  function venue() {
    const fig = R.$('#venue .melt');
    R.$('#directions').href = S.directions;
    R.$('.melt-in', fig).append(el('span', 'sign', 'Wedding Land'));
    show(fig, .35);
    const pin = R.$('svg.pin', fig), back = k => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);   // lands with a small bounce
    R.scene(fig, p => {
      const k = R.smooth(.28, .5, p);
      pin.style.opacity = Math.min(1, k * 4).toFixed(3);
      pin.style.transform = `translateY(${(-130 * (1 - back(k))).toFixed(1)}px)`;
    });
  }

  /* The live countdown to the muhurta */
  function countdown() {
    const box = R.$('#countdown'), end = new Date(S.muhurta).getTime();
    let cells = [], timer = 0;
    const parts = () => { const s = Math.max(0, Math.floor((end - Date.now()) / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; };
    const tick = () => {
      const p = parts();
      if (p.every(v => v === 0)) { clearInterval(timer); box.textContent = ''; box.append(el('p', 'now', R.words().countDone)); R.$('.count-line').hidden = true; return; }
      p.forEach((v, i) => { const t = R.digits(i ? String(v).padStart(2, '0') : v); if (cells[i].textContent !== t) cells[i].textContent = t; });
    };
    R.onWords(w => {
      box.textContent = '';
      cells = w.countUnits.map((u, i) => { const c = el('div', i ? 'unit' : 'unit big'), n = el('b'); c.append(n, el('span', '', u)); box.append(c); return n; });
      count(Array.from(box.children));
      tick();
    });
    timer = setInterval(tick, 1000);
    show(box, .3);
    show(R.$('.count-photo'), .3);
  }

  /* The bow ties itself again at the end */
  R.tieAgain = pics => {
    const canvas = R.$('#bowAgain'), bow = R.Ribbon(canvas, pics, { at: .36, bow: .5, drop: false });
    let loose = 1;   // 1 = untied, 0 = tied
    const draw = () => bow.draw({ p: loose * .3, u: loose });
    draw();
    window.addEventListener('resize', () => { bow.resize(); draw(); });
    R.scene(canvas, p => { loose = R.calm ? 0 : 1 - R.ease.inOut(R.smooth(.12, .5, p)); draw(); });
  };

  /* Page colour follows the section in the middle of the screen; plain text blocks rise as they arrive */
  function flow() {
    const page = R.$('#page');
    R.$$('#page > section').forEach(s => R.watch(s, on => { if (on) page.dataset.tone = s.dataset.tone; }, '-48% 0px -48% 0px'));
    R.$$('#page > section').forEach(s => R.watch(s, near => s.classList.toggle('asleep', !near), '50% 0px 50% 0px'));
    R.$$('h2').forEach(n => show(n, .6));
    R.$$('.corner').forEach(n => show(n, .25));
    R.$$('.cal, .place, address, .btn, .closing, .with-love, .families, .count-line').forEach(n => { n.classList.add('rise'); show(n, .2); });
  }

  /* The first view: as the page scrolls, the camera moves in towards the lit gate and the names rise away */
  function hero() {
    const box = R.$('#top'), stage = R.$('.stage', box), cam = R.$('.cam', box), photoBox = R.$('.hero-photo', box);
    const text = R.$('.hero-text', box), fade = R.$('.hero-fade', box), glow = R.$('.gate-glow', box);
    const aim = () => { cam.style.transformOrigin = `50% ${(stage.clientHeight - photoBox.offsetHeight * .43).toFixed(1)}px`; };   // the middle of the gate
    aim();
    window.addEventListener('resize', aim);
    R.scene(box, p => {
      const k = R.ease.inOut(p);
      cam.style.transform = `scale(${(1 + k * .32).toFixed(4)})`;
      glow.style.opacity = R.smooth(.1, .8, p).toFixed(3);
      text.style.transform = `translateY(${(-p * 90).toFixed(1)}px)`;
      text.style.opacity = (1 - R.smooth(.3, .72, p)).toFixed(3);
      fade.style.transform = `scaleY(${(1 + R.smooth(.5, 1, p) * 55 / 17).toFixed(4)})`;   // 17% tall, up to 72%
    }, R.held);
  }

  R.sections = () => {
    let pool = null;
    const none = { burst() {}, shower() {} };
    lights(); hero(); calendar(); events(); wear(); venue(); countdown();
    glints(R.$('.cover-text'), [[9, 6, 22], [92, 30, 26], [4, 74, 20], [95, 88, 18]]);
    R.patrika = R.Patrika(() => pool || none);
    flow();
    R.onWords(() => requestAnimationFrame(R.redraw));
    R.usePetals = p => { pool = p; };
  };
})(window.RI);
