// 3D cards (/cards/) and invitations (/invite/).
// Everything a person types travels inside the link itself, after the # sign.
// Browsers never send that part to a server, so nothing is stored anywhere.

const $ = id => document.getElementById(id);
const page = document.body.dataset.page;

// ---------- the link ----------
const enc = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch (e) { return null; } };
const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
const httpsUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x : null; } catch (e) { return null; } };
const here = location.origin + location.pathname;

function toast(t) {
  const el = $('toast'); el.textContent = t; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2600);
}
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); }
  catch (e) { toast('Could not copy. Press and hold the link to copy it.'); }
}
const waShare = text => 'https://wa.me/?text=' + encodeURIComponent(text);

// A draft of what the maker typed stays in this browser only, so a refresh does not lose it.
const draft = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

// ---------- the film ----------
// once: plays one time and offers "Play again". loop: plays for ever.
function film(src, poster, mode, alt) {
  const v = $('vid'), again = $('again'), box = $('film');
  box.classList.remove('lit'); again.hidden = true;
  v.loop = mode === 'loop'; v.poster = poster; v.setAttribute('aria-label', alt);
  if (v.getAttribute('src') !== src) v.src = src;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  v.controls = calm;
  v.ontimeupdate = () => { if (v.currentTime > 3.2) box.classList.add('lit'); };
  v.onended = () => { again.hidden = false; box.classList.add('lit'); };
  again.onclick = () => { again.hidden = true; box.classList.remove('lit'); v.currentTime = 0; v.play().catch(() => {}); };
  if (calm) box.classList.add('lit'); else { v.currentTime = 0; v.play().catch(() => { box.classList.add('lit'); v.controls = true; }); }
}

// =====================================================================
// /cards/ : pick a card, write a few words, send the link
// =====================================================================
const CARDS = {
  christmas: { name: 'Christmas', src: '/assets/cards/christmas.mp4', poster: '/assets/cards/christmas-poster.webp', mode: 'loop',
    alt: 'A snow globe with a sunny beach inside. Snow falls on a sandman and a surfing Santa.', msg: 'Merry Christmas! Wishing you sun, sand and a little bit of snow.' },
  birthday: { name: 'Birthday', src: '/assets/cards/hooray.mp4', poster: '/assets/cards/hooray-poster.webp', mode: 'once',
    alt: 'A tiny crew builds a cake that spells HOORAY. A crane lowers a candle onto it and the flame lights.', msg: 'Happy birthday! Another year in the making, and you turned out great.' },
  thankyou: { name: 'Thank you', src: '/assets/cards/thankyou.mp4', poster: '/assets/cards/thankyou-poster.webp', mode: 'once',
    alt: 'A paper card opens into a pop-up sea with a lighthouse, and its lamp lights up.', msg: 'Thank you for everything. You kept the light on for me.' }
};

function cardsPage() {
  const F = ['cTo', 'cMsg', 'cFrom'];
  let card = 'christmas';
  const hash = location.hash.startsWith('#c=') ? dec(location.hash.slice(3)) : null;
  const viewing = Array.isArray(hash) && CARDS[hash[0]];

  function show(c, to, msg, from) {
    const k = CARDS[c];
    film(k.src, k.poster, k.mode, k.alt);
    $('nTo').textContent = to ? 'Dear ' + to + ',' : ''; $('nTo').hidden = !to;
    $('nMsg').textContent = msg || k.msg;
    $('nFrom').textContent = from ? 'From ' + from : ''; $('nFrom').hidden = !from;
  }
  if (viewing) {
    document.body.classList.add('viewing');
    const [c, to, msg, from] = [hash[0], str(hash[1], 60), str(hash[2], 600), str(hash[3], 60)];
    $('title').textContent = to ? 'A card for ' + to : 'A card for you';
    $('lede').textContent = from ? from + ' made this for you.' : 'Someone made this for you.';
    document.title = 'A card for you · FontHabibi';
    show(c, to, msg, from);
    return;
  }

  const link = () => here + '#c=' + enc([card, $('cTo').value.trim(), $('cMsg').value.trim(), $('cFrom').value.trim()]);
  let lastCard = '';
  function draw() {
    const k = CARDS[card];
    document.querySelectorAll('[data-card]').forEach(b => b.setAttribute('aria-pressed', b.dataset.card === card));
    if (lastCard !== card) { film(k.src, k.poster, k.mode, k.alt); lastCard = card; }
    const to = $('cTo').value.trim(), from = $('cFrom').value.trim();
    $('nTo').textContent = to ? 'Dear ' + to + ',' : ''; $('nTo').hidden = !to;
    $('nMsg').textContent = $('cMsg').value.trim() || k.msg;
    $('nFrom').textContent = from ? 'From ' + from : ''; $('nFrom').hidden = !from;
    const l = link();
    $('cLink').textContent = l; $('cOpen').href = l;
    $('cWa').href = waShare((to ? to + ', ' : '') + 'I made you a card: ' + l);
    draft.set('fh-card', { card, v: F.map(i => $(i).value) });
  }
  const d = draft.get('fh-card');
  if (d && CARDS[d.card] && Array.isArray(d.v)) { card = d.card; F.forEach((i, n) => { $(i).value = str(d.v[n], 600); }); }
  document.querySelectorAll('[data-card]').forEach(b => b.addEventListener('click', () => {
    const old = CARDS[card].msg; card = b.dataset.card;
    if (!$('cMsg').value.trim() || $('cMsg').value.trim() === old) $('cMsg').value = '';
    draw();
  }));
  addEventListener('input', draw);
  $('cCopy').addEventListener('click', () => copy(link(), 'Link copied. Paste it in a message.'));
  draw();
}

// =====================================================================
// /invite/ : an invitation guests can open, save and answer
// =====================================================================
const SAMPLE = { n: 'Asha & Leo', l: 'are getting married', d: '2027-03-13', t: '16:00', p: 'The Orchard House', a: '12 Garden Lane, Riverside', o: 'Dinner and dancing after the ceremony.', w: '', m: '', f: '' };
const FIELDS = { n: ['iNames', 40], l: ['iLine', 60], d: ['iDate', 10], t: ['iTime', 5], p: ['iPlace', 60], a: ['iAddr', 90], o: ['iNote', 140], w: ['iWa', 20], m: ['iMail', 80], f: ['iForm', 300] };

function invitePage() {
  const hash = location.hash.startsWith('#i=') ? dec(location.hash.slice(3)) : null;
  const viewing = hash && typeof hash === 'object' && !Array.isArray(hash);
  let v = {};
  const clean = o => { const r = {}; for (const k in FIELDS) r[k] = str(o[k], FIELDS[k][1]).trim(); return r; };
  const pad = x => String(x).padStart(2, '0');

  function fit() {   // the names always fit across the card
    const nm = $('nm'), w = $('film').clientWidth; if (!w) return;
    nm.style.fontSize = ''; const need = nm.scrollWidth / (w * .8);
    if (need > 1) nm.style.fontSize = (13 / need) + 'cqw';
  }
  function draw() {
    $('nm').textContent = v.n; fit();
    $('oNames').textContent = v.n || 'Your names'; $('oLine').textContent = v.l;
    let day = null, when = 'Date to come', timed = /^\d\d:\d\d$/.test(v.t);
    if (/^\d{4}-\d\d-\d\d$/.test(v.d)) {
      const [y, m, d] = v.d.split('-').map(Number); day = new Date(y, m - 1, d);
      when = day.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      if (timed) { const [h, mi] = v.t.split(':').map(Number); when += ', ' + new Date(y, m - 1, d, h, mi).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); }
    }
    const where = [v.p, v.a].filter(Boolean).join(', ');
    $('oWhen').textContent = when; $('oWhere').textContent = where || 'Place to come';
    $('oNote').textContent = v.o; $('oNote').hidden = $('oNoteT').hidden = !v.o;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const left = day ? Math.round((day - today) / 864e5) : null;
    $('oCount').hidden = left === null || left < 0;
    if (left !== null) $('oCount').textContent = left > 1 ? left + ' days to go' : left === 1 ? 'Tomorrow' : 'Today';
    const title = [v.n, v.l].filter(Boolean).join(/^[a-z]/.test(v.l) ? ' ' : '. ');

    // calendar: Google by link, everything else by a small .ics file made here in the browser
    $('cal').hidden = !day; $('ics').hidden = !day;
    if (day) {
      const ds = v.d.replace(/-/g, ''); let s, e;
      if (timed) { const [h, mi] = v.t.split(':').map(Number), end = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h + 4, mi);
        s = ds + 'T' + pad(h) + pad(mi) + '00'; e = '' + end.getFullYear() + pad(end.getMonth() + 1) + pad(end.getDate()) + 'T' + pad(end.getHours()) + pad(end.getMinutes()) + '00'; }
      else { const end = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1); s = ds; e = '' + end.getFullYear() + pad(end.getMonth() + 1) + pad(end.getDate()); }
      $('cal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: title, dates: s + '/' + e, location: where, details: v.o });
      const esc = t => t.replace(/[\\;,]/g, c => '\\' + c).replace(/\r?\n/g, '\\n'), dv = timed ? '' : ';VALUE=DATE';
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FontHabibi//Invitation//EN', 'BEGIN:VEVENT', 'UID:' + enc([title, s]).slice(0, 40) + '@fonthabibi',
        'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART' + dv + ':' + s, 'DTEND' + dv + ':' + e, 'SUMMARY:' + esc(title), 'LOCATION:' + esc(where), 'DESCRIPTION:' + esc(v.o), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      $('ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    }
    $('map').hidden = !where; $('map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(where);

    // the reply: one tidy line, sent straight to the host
    const who = $('gName').value.trim() || 'A guest', c = +$('gCount').value;
    const rs = $('rYes').checked ? 'y' : $('rNo').checked ? 'n' : 'm';
    const say = (rs === 'y' ? 'Yes, ' + (c > 1 ? c + ' of us' : 'I') + ' will be there.' : rs === 'n' ? "Sorry, I can't make it." : 'Not sure yet' + (c > 1 ? ', it would be ' + c + ' of us.' : '.')) + ' From ' + who + '. (' + title + ', ' + when + ')';
    $('oSay').textContent = say;
    const num = v.w.replace(/\D/g, '');
    $('rWa').href = 'https://wa.me/' + (num.length >= 7 ? num : '') + '?text=' + encodeURIComponent(say);
    const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.m) ? v.m : '';
    $('rMail').hidden = !mail;
    if (mail) { $('rMail').href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Reply: ' + title) + '&body=' + encodeURIComponent(say); $('rMail').textContent = 'Email ' + mail; }
    const form = httpsUrl(v.f); $('rForm').hidden = !form;
    if (form) { $('rForm').href = form.href; $('rForm').textContent = "Fill in the host's form (" + form.hostname + ')'; }

    if (!viewing) {
      const l = here + '#i=' + enc(Object.fromEntries(Object.entries(v).filter(e => e[1])));
      $('iLink').textContent = l; $('iOpen').href = l;
      $('iShare').href = waShare(title + '. You are invited: ' + l);
      draw.link = l; draft.set('fh-invite', v);
    }
  }

  film('/assets/cards/invitation-blank.mp4', '/assets/cards/invitation-blank.webp', 'once', 'A teal card opens into a paper garden with a flower arch, rows of chairs and sky lanterns. The lights come on.');
  $('rCopy').addEventListener('click', () => copy($('oSay').textContent, 'Reply copied. Paste it in a message to the host.'));
  $('reply').addEventListener('submit', e => e.preventDefault());
  addEventListener('resize', fit); document.fonts?.ready.then(fit);

  if (viewing) {
    document.body.classList.add('viewing'); v = clean(hash);
    $('title').textContent = "You're invited"; $('lede').textContent = 'Save the date, find the place and tell the host if you can come.';
    document.title = (v.n ? v.n + ': ' : '') + "you're invited · FontHabibi";
    ['gName', 'gCount', 'rYes', 'rNo', 'rMaybe'].forEach(i => $(i).addEventListener('input', draw)); $('gCount').addEventListener('change', draw);
    draw(); return;
  }
  const d = draft.get('fh-invite'); v = clean(d && typeof d === 'object' ? { ...d } : SAMPLE);
  for (const k in FIELDS) $(FIELDS[k][0]).value = v[k];
  addEventListener('input', () => { for (const k in FIELDS) v[k] = $(FIELDS[k][0]).value.trim().slice(0, FIELDS[k][1]); draw(); });
  addEventListener('change', draw);
  $('iCopy').addEventListener('click', () => copy(draw.link, 'Invitation link copied. Send it to your guests.'));
  $('iFresh').addEventListener('click', () => { for (const k in FIELDS) { $(FIELDS[k][0]).value = ''; v[k] = ''; } draw(); $('iNames').focus(); });
  draw();
}

if (page === 'cards') cardsPage();
if (page === 'invite') invitePage();
// A different link pasted into the same tab should show the new card
addEventListener('hashchange', () => location.reload());
