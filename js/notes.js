/* Send your wishes, and Share your photos. Both go to a small Google script in the couple's own Google account
   (backend/wishes-and-photos.gs): each wish is emailed to them and kept in a Google Sheet, and photos land in a
   Google Drive folder. The two sections show only when settings.js has formUrl, and never in the claude.ai
   preview, which does not let a page send anything to another website. */
(function (R) {
  'use strict';
  const S = window.INVITE, url = String(S.formUrl || '').trim();
  const MAX_MB = 20, MAX_FILES = 20, TYPES = /^image\/(jpeg|png|webp|heic|heif|gif)$/i, ENDS = /\.(jpe?g|png|webp|heic|heif|gif)$/i;
  const ready = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url);
  const inClaude = /claude/i.test(location.hostname) || Boolean(window.claude);
  const preview = S.formPreview === true;   // the couple's own look: the forms work, but nothing is sent
  if (!preview && (!ready || inClaude)) return;   // both sections stay hidden
  R.$$('#wishes, #photos').forEach(sec => { sec.hidden = false; });

  // A message under a form, in the guest's language. Numbers in {n} and {all} follow the language too.
  function say(box, key, bad, nums) {
    const text = Object.entries(nums || {}).reduce((t, [k, v]) => t.replace('{' + k + '}', R.digits(v)), R.words()[key] || '');
    box.textContent = text;
    box.classList.toggle('bad', Boolean(bad));
  }

  // Sends one message to the Google script. A plain text body keeps the browser from asking the script first.
  async function post(body) {
    if (preview) return new Promise(ok => setTimeout(() => ok({ ok: true }), 650));
    const res = await fetch(url, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' });
    if (!res.ok) throw new Error('The wishes service answered ' + res.status);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'The wishes service refused it');
    return data;
  }
  const asText = file => new Promise((ok, no) => {
    const reader = new FileReader();
    reader.onload = () => ok(String(reader.result).split(',')[1] || '');
    reader.onerror = () => no(reader.error || new Error('The photo could not be read'));
    reader.readAsDataURL(file);
  });
  const typeOf = file => (TYPES.test(file.type) ? file.type.toLowerCase() : ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', gif: 'image/gif' })[(file.name.split('.').pop() || '').toLowerCase()] || '');

  // The guest writes their name once: it is copied into the other form if that one is still empty
  const names = [R.$('#wishName'), R.$('#photoName')];
  names.forEach((field, i) => field.addEventListener('change', () => { const other = names[1 - i]; if (!other.value.trim()) other.value = field.value.trim(); }));

  /* Wishes */
  const wishForm = R.$('#wishForm'), wishName = R.$('#wishName'), wishText = R.$('#wishText');
  const wishNote = R.$('.form-note', wishForm), wishBtn = R.$('button[type="submit"]', wishForm);
  wishForm.addEventListener('submit', async e => {
    e.preventDefault();
    const name = wishName.value.trim(), message = wishText.value.trim();
    if (!name) { say(wishNote, 'needName', true); wishName.focus(); return; }
    if (!message) { say(wishNote, 'needWish', true); wishText.focus(); return; }
    wishBtn.disabled = true;
    say(wishNote, 'sending');
    try {
      await post({ kind: 'wish', name: name.slice(0, 80), message: message.slice(0, 1000), website: R.$('.trap', wishForm).value });
      wishText.value = '';
      say(wishNote, 'wishDone');
    } catch (err) {
      console.error(err);
      say(wishNote, 'formError', true);
    } finally {
      wishBtn.disabled = false;
    }
  });

  /* Photos */
  const photoForm = R.$('#photoForm'), photoName = R.$('#photoName'), input = R.$('#photoFiles'), thumbs = R.$('.thumbs', photoForm);
  const photoNote = R.$('.form-note', photoForm), photoBtn = R.$('button[type="submit"]', photoForm), bar = R.$('.progress i', photoForm), count = R.$('.pick small', photoForm);
  let chosen = [], shown = [];

  function showChosen() {
    shown.forEach(u => URL.revokeObjectURL(u));
    shown = chosen.map(f => URL.createObjectURL(f));
    thumbs.textContent = '';
    shown.forEach(u => {
      const li = R.el('li'), img = new Image();
      img.alt = '';
      img.onerror = () => { img.remove(); li.classList.add('plain'); };   // some phones' photos cannot be shown here, but they still send
      img.src = u;
      li.append(img);
      thumbs.append(li);
    });
    if (chosen.length) say(count, 'photoCount', false, { n: chosen.length }); else say(count, 'photoLimit');
  }
  input.addEventListener('change', () => {
    const all = Array.from(input.files || []), photos = all.filter(f => typeOf(f) && (TYPES.test(f.type) || ENDS.test(f.name)));
    const fit = photos.filter(f => f.size <= MAX_MB * 1024 * 1024);
    chosen = fit.slice(0, MAX_FILES);
    showChosen();
    if (photos.length < all.length) say(photoNote, 'notPhoto', true);
    else if (fit.length < photos.length) say(photoNote, 'tooBig', true, { n: photos.length - fit.length });
    else if (fit.length > MAX_FILES) say(photoNote, 'tooMany', true);
    else say(photoNote, '', false);
    bar.style.width = '0';
    bar.parentElement.classList.remove('on');
  });

  photoForm.addEventListener('submit', async e => {
    e.preventDefault();
    const name = photoName.value.trim();
    if (!name) { say(photoNote, 'needName', true); photoName.focus(); return; }
    if (!chosen.length) { say(photoNote, 'needPhoto', true); input.focus(); return; }
    photoBtn.disabled = true;
    input.disabled = true;
    const list = chosen.slice(), trap = R.$('.trap', photoForm).value;
    bar.parentElement.classList.add('on');
    let sent = 0;
    for (const [i, file] of list.entries()) {
      say(photoNote, 'photoSending', false, { n: i + 1, all: list.length });
      bar.style.width = `${(i / list.length) * 100}%`;
      try {
        await post({ kind: 'photo', name: name.slice(0, 80), file: await asText(file), type: typeOf(file), filename: file.name.slice(0, 120), website: trap });
        sent += 1;
      } catch (err) {
        console.error(err);
      }
    }
    bar.style.width = '100%';
    photoBtn.disabled = false;
    input.disabled = false;
    if (!sent) { say(photoNote, 'formError', true); return; }
    if (sent < list.length) { say(photoNote, 'photoSome', true, { n: sent, all: list.length }); return; }
    say(photoNote, list.length === 1 ? 'photoOne' : 'photoDone', false, { n: sent });
    input.value = '';
    chosen = [];
    showChosen();
  });
  R.onWords(() => { if (chosen.length) say(count, 'photoCount', false, { n: chosen.length }); });
})(window.RI);
