/* The photo booth (section #booth), on Abhishek's picture of a green and gold booth (img/photo-booth.webp).
   A tap on the booth counts down 3, 2, 1 on its screen, flashes three times (ring light, the inside of the booth
   and the whole page) and shows each photo on the screen. Then the strip slides out of the slot at the slot's size,
   lifts out and flies forward to full size under the booth, where the photos develop and a light sweeps over it.
   A new tap clears the strip and prints the next one. Photos come from settings.js (booth); the section hides
   itself when there are none. */
(function (R) {
  'use strict';
  const S = window.INVITE, sec = R.$('#booth');
  const PHOTOS = (Array.isArray(S.booth) ? S.booth : []).filter(p => p && typeof p.src === 'string' && p.src.trim());
  if (!sec) return;
  if (!PHOTOS.length) { sec.hidden = true; return; }

  // The slot on the booth picture, in parts of the picture's width and height
  const SLOT = { x: .8154, y: .556, w: .0875 };
  // The empty strip (img/photo-strip.webp, 611 x 1948) and its three grey windows: left, top, width, height in %
  const PAPER = 'img/photo-strip.webp';
  const WINDOWS = [[6.9, 3.95, 86.1, 22.45], [6.7, 29.1, 86.25, 21.75], [6.7, 53.28, 86.25, 21.9]];
  const TILTS = [-1.6, 1.3, -1.1, 1.8];   // each strip comes to rest at a slightly different angle
  const TIME = R.calm ? { count: 0, shot: 450, emerge: 0, fly: 0 } : { count: 520, shot: 720, emerge: 1500, fly: 1150 };

  const booth = R.$('.booth', sec), run = R.$('.strip-run', sec), note = R.$('.booth-note', sec);
  const screen = R.$('.booth-screen', sec), ring = R.$('.booth-ring', sec), door = R.$('.booth-door', sec), slot = R.$('.booth-slot', sec);
  const glare = R.el('div', 'booth-glare fix');   // the camera flash over the whole page
  glare.setAttribute('aria-hidden', 'true');
  document.body.append(glare);

  // What the booth's screen can show: a camera to tap, the countdown, the photo just taken, printing, done
  screen.innerHTML = `<span class="scr scr-idle"><svg viewBox="0 0 24 24"><path d="M3.5 8.2h3.6l1.7-2.4h6.4l1.7 2.4h3.6v10.4h-17z"/><circle cx="12" cy="13.2" r="3.5"/></svg></span>
<span class="scr scr-count"><svg viewBox="0 0 40 40"><circle class="track" cx="20" cy="20" r="17"/><circle class="arc" cx="20" cy="20" r="17"/></svg><b></b></span>
<span class="scr scr-shot"><img alt=""></span>
<span class="scr scr-print"><svg viewBox="0 0 24 24"><path d="M7 9V4h10v5M6 17H4v-7h16v7h-2M7 14h10v6H7z"/></svg><i><i></i></i></span>
<span class="scr scr-done"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>`;
  const digit = R.$('.scr-count b', screen), arc = R.$('.scr-count .arc', screen), shotImg = R.$('.scr-shot img', screen), bar = R.$('.scr-print i i', screen);
  const view = name => { screen.dataset.view = name; };

  let strip = null, busy = false, turn = 0, noteKey = 'boothHint', idleTimer = 0;
  const say = key => { noteKey = key; R.fill(note, R.words()[key] || ''); };
  const two = n => R.digits(String(n).padStart(2, '0'));
  const pop = (el, peak, ms) => el.animate([{ opacity: 0 }, { opacity: peak, offset: .1 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' });
  const ready = img => (img.decode ? img.decode().catch(() => null) : Promise.resolve());
  const easeOut = t => 1 - Math.pow(1 - t, 4);

  // The logo, both names and the date at the foot of the strip, in the page's language
  function foot(box) {
    const w = R.words(), { year, month, day } = S.month;
    box.textContent = '';
    box.append(R.el('i', 'strip-logo'), R.el('b', '', `${w.groom} ${w.and} ${w.bride}`), R.el('span', '', `${two(day)} · ${two(month)} · ${R.digits(year)}`));
  }

  // The next three photos, in the order of settings.js
  function pick() {
    const n = PHOTOS.length, start = turn % n;
    turn += 3;
    return [0, 1, 2].map(i => PHOTOS[(start + i) % n]);
  }

  function makeStrip(set) {
    const s = R.el('div', 'strip');
    s.style.visibility = 'hidden';   // stays out of sight until it comes out of the slot
    const paper = new Image();
    paper.className = 'strip-paper';
    paper.alt = '';
    paper.src = PAPER;
    s.append(paper);
    set.forEach((p, i) => {
      const [x, y, w, h] = WINDOWS[i], img = new Image();
      img.className = 'strip-photo pale';
      img.alt = p.alt || '';
      img.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
      img.onerror = () => img.classList.add('lost');   // a photo that does not load leaves its window grey
      img.src = p.src;
      s.append(img);
    });
    const f = R.el('div', 'strip-foot');
    foot(f);
    s.append(f);
    return s;
  }

  // The slot, measured from the strip's resting place: how far to move the strip and how small to make it
  function fromSlot(s) {
    const b = booth.getBoundingClientRect(), r = run.getBoundingClientRect(), W = s.offsetWidth, H = s.offsetHeight;
    const k = (b.width * SLOT.w * .88) / W;
    return { k, h: H * k, dx: b.left + b.width * SLOT.x - (r.left + W / 2), dy: b.top + b.height * SLOT.y - (r.top + H / 2) };
  }

  // Moves the page so the whole strip can be seen once it lands, without passing its top
  function follow(s) {
    const top = run.getBoundingClientRect().top;
    const by = Math.min(top + s.offsetHeight + note.offsetHeight + 90 - window.innerHeight, top - 16);
    if (by > 8) window.scrollBy({ top: by, behavior: R.calm ? 'auto' : 'smooth' });
  }

  // The strip slides out of the slot at the slot's size. Only the part below the slot can be seen.
  async function emerge(s, g) {
    slot.classList.add('on');
    bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: TIME.emerge, easing: 'ease-in-out', fill: 'forwards' });
    await R.animate(TIME.emerge, p => {
      s.style.visibility = '';
      s.style.clipPath = `inset(${((1 - p) * 100).toFixed(2)}% 0 0 0)`;
      s.style.transform = `translate(${g.dx.toFixed(1)}px, ${(g.dy + g.h * (p - .5)).toFixed(1)}px) scale(${g.k.toFixed(4)})`;
    }, R.ease.sine);
    s.style.clipPath = '';
    slot.classList.remove('on');
  }

  // Then it lifts out of the slot and flies forward to its place, turning towards the guest as it grows
  async function fly(s, g, tilt) {
    s.classList.add('flying');
    R.$$('.strip-photo', s).forEach(img => img.classList.remove('pale'));
    await R.animate(TIME.fly, t => {
      const e = easeOut(t), k = R.lerp(g.k, 1, e), lift = Math.sin(Math.PI * Math.min(1, t * 1.4)) * 26;
      const turnY = (1 - e) * -28, rot = tilt * e - Math.sin(Math.PI * e) * 5;
      s.style.transform = `translate(${(g.dx * (1 - e)).toFixed(1)}px, ${((g.dy + g.h / 2) * (1 - e) - lift).toFixed(1)}px) perspective(900px) rotateY(${turnY.toFixed(2)}deg) rotate(${rot.toFixed(2)}deg) scale(${k.toFixed(4)})`;
    }, t => t);
    s.style.transform = `rotate(${tilt}deg)`;
    s.classList.remove('flying');
    s.classList.add('landed');
  }

  // Without motion: the strip simply fades in at its place
  async function appear(s, tilt) {
    R.$$('.strip-photo', s).forEach(img => img.classList.remove('pale'));
    s.style.transform = `rotate(${tilt}deg)`;
    s.style.visibility = '';
    await s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }).finished.catch(() => null);
  }

  // The old strip slips away before the next one prints
  async function clear(s) {
    if (TIME.fly) {
      await s.animate([{ opacity: 1 }, { opacity: 0, transform: `${s.style.transform} translateY(28px) scale(.96)` }],
        { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => null);
    }
    s.remove();
  }

  async function count(n) {
    view('count');
    digit.textContent = R.digits(n);
    arc.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 106.8 }], { duration: TIME.count, easing: 'linear' });
    digit.animate([{ transform: 'scale(1.35)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .35 }, { opacity: 1 }], { duration: TIME.count, easing: 'ease-out' });
    await R.wait(TIME.count);
  }

  async function shoot(photo) {
    pop(ring, 1, 560);
    pop(door, .8, 620);
    if (!R.calm) pop(glare, .92, 480);
    shotImg.src = photo.src;
    view('shot');
    shotImg.animate([{ filter: 'brightness(3.2)' }, { filter: 'brightness(1)' }], { duration: 520, easing: 'ease-out' });
    await R.wait(TIME.shot);
  }

  async function take() {
    if (busy) return;
    busy = true;
    clearTimeout(idleTimer);
    sec.classList.add('busy');
    booth.setAttribute('aria-disabled', 'true');
    try {
      say('boothSmile');
      if (strip) { const old = strip; strip = null; await clear(old); }
      const set = pick(), tilt = TILTS[(turn / 3 - 1) % TILTS.length], s = makeStrip(set);
      run.append(s);
      const loaded = Promise.all(R.$$('img', s).map(ready));
      run.style.height = `${s.offsetHeight}px`;   // makes room under the booth; the page below moves down
      if (TIME.count) for (const n of [3, 2, 1]) await count(n);
      for (const photo of set) await shoot(photo);
      view('print');
      await loaded;
      if (TIME.fly) {
        const g = fromSlot(s);
        await emerge(s, g);
        follow(s);
        await fly(s, g, tilt);
      } else {
        follow(s);
        await appear(s, tilt);
      }
      strip = s;
      view('done');
      say('boothReady');
      idleTimer = setTimeout(() => { if (!busy) view('idle'); }, 1800);
    } catch (err) {
      console.error('Photo booth:', err);
      view('idle');
      say('boothError');
    } finally {
      busy = false;
      sec.classList.remove('busy');
      booth.removeAttribute('aria-disabled');
    }
  }

  view('idle');
  booth.addEventListener('click', take);
  window.addEventListener('resize', () => { if (strip) run.style.height = `${strip.offsetHeight}px`; });
  R.onWords(() => {
    if (strip) foot(R.$('.strip-foot', strip));
    say(noteKey);
  });
  R.$$('.booth-line, .booth-wrap', sec).forEach(n => { n.classList.add('rise'); R.once(n, .15, () => n.classList.add('in')); });
})(window.RI);
