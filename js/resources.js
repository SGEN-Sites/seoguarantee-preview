// resources.js: the reading room. Topics and search re-sort the 36 pieces; covers glide to their new places. Without it all 36 are there, in the same layout.
import { FX, PHONE, $, $$ } from './site.js?v=0f19de14';
const rs = $('[data-rs]'), form = $('.rs-q', rs), q = $('#rs-q'), say = $('.rs-n', rs), reset = $('button[type=reset]', form), words = $$('.rs-t a', rs), none = $('.rs-e', rs), room = $('.rs-r', rs);
const RG = ',1,2,12,13,23,123,232,1232,1323,12313,12323,123123'.split(','), RA = ',1,2,3,4,32,24,34,242,342,343,2342,3423,3424,23432,34242,34234,234242,342342,342343,2342342,3423423,3423424,23423432,34234242'.split(',');
const low = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9$%]+/g, ' ').trim();
const lists = $$('.rs-l', rs).map((el) => ({ el, g: el.dataset.g === '1', all: $$('.rs-i', el).map((li, n) => ({ li, n, t: li.dataset.t, name: low($('h3', li).textContent), topic: low($('.m b', li).textContent), sum: low($('.s', li).textContent), key: low(li.dataset.k) })) }));
const size = (w, p, g) => `(max-width:760px) ${w === 1 || (w === 2 && !p) ? 104 : 42}vw, (max-width:1000px) ${g ? [0, 92, 58, 47][w] : [0, 47, 60, 31, 48][w]}vw, ${g ? [0, 60, 54, 47][w] : [0, 47, 37, 31, 36][w]}vw`;
let topic = '', query = '';
const starts = (hay, w) => (' ' + hay).includes(' ' + w);
const score = (p, ws) => { let s = 0; for (const w of ws) { const one = w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w, v = starts(p.name, one) ? 8 : starts(p.topic, one) ? 5 : starts(p.key, one) ? 3 : starts(p.sum, one) ? 2 : 0; if (!v) return 0; s += v; } return s; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function place({ el, g, all }) {
  const ws = low(query).split(' ').filter(Boolean), hit = all.map((p) => [p, topic ? +(p.t === topic) : ws.length ? score(p, ws) : query ? 0 : 1]).filter((x) => x[1]).sort((a, b) => b[1] - a[1] || a[0].n - b[0].n).map((x) => x[0]), pat = (g ? RG : RA)[hit.length], at = []; let f = 0;
  for (const c of pat) { const w = +c; for (let p = 0; p < w; p++) at.push([w, p, f % 2]); f += w === 1; }
  all.forEach((p) => { p.li.hidden = !hit.includes(p); });
  hit.forEach((p, i) => { const [w, k, m] = at[i]; p.li.dataset.w = w; p.li.dataset.p = k; p.li.dataset.f = m; $('source', p.li).sizes = size(w, k, g); });
  el.append(...hit.map((p) => p.li)); return hit.length;
}
/** the state is applied at once; what you see travels there */
function sort({ move = true, top = true } = {}) {
  const live = move && FX, items = lists.flatMap((l) => l.all.map((p) => p.li)), H = innerHeight, seen = (r) => r.width && r.bottom > -H * .4 && r.top < H * 1.4;
  const was = live ? new Map([...items, ...words].map((e) => [e, (e.classList.contains('rs-i') ? $('picture', e) : e).getBoundingClientRect()])) : null, base = live ? rs.getBoundingClientRect() : null, box = live ? new Map(items.map((e) => [e, e.getBoundingClientRect()])) : null, fs = live ? new Map(words.map((e) => [e, parseFloat(getComputedStyle(e).fontSize)])) : null;
  const before = live ? items.filter((e) => !e.hidden && seen(was.get(e))) : [];
  words.forEach((a) => (a.dataset.topic === topic && !query ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  rs.classList.toggle('on', !!topic); rs.classList.toggle('q', !!query);
  const [g, r] = lists.map(place), n = g + r, w = topic ? $('span', words.find((a) => a.dataset.topic === topic)).textContent : '';
  rs.classList.toggle('zero', !n); rs.classList.toggle('no', !r); none.hidden = !!n; $('q', none).textContent = query; reset.hidden = !topic && !query;
  const what = [g && plural(g, 'guide'), r && plural(r, 'article')].filter(Boolean).join(' and '); say.textContent = !n ? 'No matches' : topic ? `${w}: ${what}` : query ? `${what} found` : `${n} guides and articles`;
  if (top) { const y = scrollY + rs.getBoundingClientRect().top - document.querySelector('.hd').offsetHeight; if (Math.abs(scrollY - y) > 2 && (topic || query || scrollY > y)) scrollTo({ top: y, behavior: 'instant' }); }
  if (!live) return;
  const E = 'cubic-bezier(.2,.8,.2,1)', now = rs.getBoundingClientRect(); let k = 0;
  // the ones that leave fade where they were
  for (const li of before.filter((e) => e.hidden || !n).slice(0, 12)) { const b = box.get(li), c = li.cloneNode(true); c.hidden = false; c.className += ' rs-x'; c.setAttribute('aria-hidden', 'true'); c.inert = true; c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); Object.assign(c.style, { left: b.left - now.left + 'px', top: b.top - now.top + 'px', width: b.width + 'px' }); const host = document.createElement('div'); host.className = li.closest('section').className.replace('has-stairs', ''); Object.assign(host.style, { position: 'absolute', inset: '0 0 auto', height: 0, padding: 0, background: 'none', overflow: 'visible', pointerEvents: 'none' }); host.append(c); rs.append(host); c.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 160, easing: 'linear', fill: 'forwards' }).finished.finally(() => host.remove()); }
  for (const li of items) {
    if (li.hidden) continue; const p = $('picture', li), b = p.getBoundingClientRect(), a = was.get(li), x = $('.x', li); if (!seen(b) && !seen(a)) continue;
    if (a.width) { const s = a.width / b.width, dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(s - 1) < .01) continue; const far = Math.abs(dy) > H * 1.2 ? Math.sign(dy) * H * 1.2 : dy; p.animate([{ transformOrigin: '0 0', transform: `translate(${dx}px,${far}px) scale(${s})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 520, easing: E }); x.animate([{ opacity: 0, transform: `translate(${dx * .25}px,${far * .25}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: E }); }
    else li.animate([{ opacity: 0, transform: 'translateY(46px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: Math.min(k++, 6) * 34, easing: E, fill: 'backwards' });
  }
  for (const a of words) { const b = a.getBoundingClientRect(), o = was.get(a); if (!b.width || !o.width) continue; const s = fs.get(a) / parseFloat(getComputedStyle(a).fontSize); a.animate([{ transform: `translate(${o.left - b.left}px,${o.top + o.height / 2 - b.top - b.height / 2}px) scale(${s})` }, { transform: 'none' }], { duration: 480, easing: E }); }
}
const known = (h) => (h.startsWith('#topic-') && words.some((a) => a.dataset.topic === h.slice(7)) ? h.slice(7) : '');
function go(t, o) { topic = t; query = ''; q.value = ''; sort(o); }
for (const a of words) a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const t = a.dataset.topic; if (t === topic && !query) return; history.pushState(null, '', t ? '#topic-' + t : '#library'); go(t); });
q.addEventListener('input', () => { const v = q.value.trim(); if (v === query) return; if (topic) { topic = ''; history.replaceState(null, '', '#library'); } query = v; sort(); });
rs.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !(q.value || topic)) return; e.preventDefault(); if (q.value) return form.reset(); history.pushState(null, '', '#library'); go(''); words[0].focus({ preventScroll: true }); });
form.addEventListener('submit', (e) => { e.preventDefault(); q.blur(); });
form.addEventListener('reset', () => setTimeout(() => { if (location.hash !== '#library') history.pushState(null, '', '#library'); go(''); q.focus({ preventScroll: true }); }));
none.addEventListener('click', (e) => { const b = e.target.closest('[data-try]'); if (b) { q.value = b.dataset.try; query = q.value; sort(); q.focus({ preventScroll: true }); } });
const down = () => scrollTo({ top: scrollY + rs.getBoundingClientRect().top - document.querySelector('.hd').offsetHeight, behavior: 'instant' });
for (const ev of ['popstate', 'hashchange']) addEventListener(ev, () => { const t = known(location.hash); if (t === topic && !query) return; go(t); if (t) for (const ms of [0, 60]) setTimeout(down, ms); }); // the browser scrolls to the word itself, the room should stand still
if (known(location.hash)) {
  go(known(location.hash), { move: false, top: false }); const nav = performance.getEntriesByType('navigation')[0];
  if (!nav || nav.type === 'navigate') { const at = () => { down(); if (document.activeElement.matches('.rs-t a')) document.activeElement.blur(); }; at(); addEventListener('load', () => setTimeout(at), { once: true }); }
}
