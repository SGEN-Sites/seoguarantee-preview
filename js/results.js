// /results: walking along the wall, the filter, and the 17 stories
import { FX, $, $$, clamp, loop } from './site.js?v=0f19de14';
const hall = $('[data-hall]'), sec = hall.parentElement, list = $('.re-list', hall), items = $$('.re-i', list), end = items.at(-1), real = items.slice(0, -1), wide = matchMedia('(min-width:1000px) and (min-aspect-ratio:1/1)'), hd = $('.hd');
const TURN = 24 * Math.PI / 180, K = .48, PAT = { 20: 'LSSMSSLSSMSSLSSMSSMM', 3: 'LMM', 5: 'LSSMM', 9: 'LSSMSSLSS' }, SZ = { L: 1, M: .74, S: .43 };
let live = false, cur = 0, travel = 0, seen = real, group = 'all', S = 0;

// every screen gets its reflection: the very file that is on show, turned over
function mirror(from, after) { const r = document.createElement('span'), im = new Image(), src = () => { im.src = from.currentSrc; r.append(im); }; r.className = 're-r'; r.setAttribute('aria-hidden', 'true'); im.alt = ''; im.width = from.width; im.height = from.height; if (from.complete && from.currentSrc) src(); else from.addEventListener('load', src, { once: true }); after.after(r); return r; }
for (const li of real) mirror($('img', li), $('.re-s', li));

// where each screen hangs: large ones alone, small ones in pairs above each other
function hang() {
  S = hall.clientHeight; const w = hall.clientWidth, u = clamp(S / 748, .8, 1.5), W = 900 * u, B = S - 118 * u, P = Math.max(1150, w * .97), pat = (PAT[seen.length] || 'L'.repeat(seen.length)) + 'M', all = [...seen, end], gap = 96 * u;
  hall.style.setProperty('--W', W.toFixed(1)); hall.style.setProperty('--B', B.toFixed(1)); hall.style.setProperty('--P', P + 'px');
  let x = Math.max(24, w * .046), k = 0, n = 0; const h = (s) => W * s * .3458, lab = 96;
  while (k < all.length) {
    const t = pat[k], s = SZ[t], put = (li, y, z, up) => { li.dataset.x = x; li.dataset.w = W * s; for (const [a, b] of [['--x', x.toFixed(1)], ['--y', y.toFixed(1)], ['--z', z], ['--s', s]]) li.style.setProperty(a, b); li.classList.toggle('up', up); };
    if (t === 'S' && pat[k + 1] === 'S') { const y2 = B - 30 - lab - h(s); put(all[k], Math.max(118 * u, y2 - h(s) - lab - 14), 10, true); x += 34 * u; put(all[k + 1], y2, 46, false); x += W * s + gap; k += 2; }
    else { const lift = t === 'L' ? 6 : all[k] === end ? 70 : n++ % 2 ? 12 : 84; put(all[k], B - 34 - lab - h(s) - lift * u, t === 'L' ? 60 : 24, lift > 80); x += W * s + gap; k++; }
  }
  // the furthest point of the wall this screen can show
  const px = w * .38, x0 = w * .2, q = w * .85 - px, far = x0 + (q - (x0 - px)) * P / (P * Math.cos(TURN) - q * Math.sin(TURN));
  travel = Math.max(0, x - gap - far); hall.style.setProperty('--len', Math.round(x + 4600) + 'px'); sec.style.height = Math.round(S + travel * K + (travel ? 60 : 0)) + 'px';
}
const top0 = () => sec.getBoundingClientRect().top + scrollY - hd.offsetHeight;
const at = () => clamp(-(sec.getBoundingClientRect().top - hd.offsetHeight) / Math.max(1, sec.offsetHeight - S - (travel ? 60 : 0))) * travel;
// a screen that has gone by waits just outside the picture: it never swings behind the camera, and the keyboard can still walk back to it
const walk = () => { list.style.transform = `translate3d(${(-cur).toFixed(1)}px,0,0)`; for (const li of [...seen, end]) { const r = li.dataset.x - cur + +li.dataset.w, d = r < -70 ? Math.round(-70 - r) : 0; if (li._d !== d) { li._d = d; li.style.translate = d ? `${d}px 0` : ''; li.classList.toggle('by', d > 0); } } };
function mode() {
  const on = FX && wide.matches; if (on !== live) { live = on; sec.classList.toggle('live', on); if (!on) { sec.style.height = ''; list.style.transform = ''; } }
  if (live) { list.classList.add('still'); hang(); cur = at(); walk(); requestAnimationFrame(() => list.classList.remove('still')); } else flow();
}
function flow() { seen.forEach((li, i) => { li.classList.toggle('re-i--w', i % 4 === 0 || i % 4 === 3); li.classList.toggle('re-i--f', !i && seen.length % 2 === 1); }); }
loop(sec, () => { if (!live) return; const t = at(), d = t - cur; if (Math.abs(d) < .3) return; cur += d * .14; walk(); });
new ResizeObserver(() => { if (!live || hall.clientHeight !== S || +hall.dataset.w !== hall.clientWidth) { hall.dataset.w = hall.clientWidth; mode(); } }).observe(hall); wide.addEventListener('change', mode); mode();
// the keyboard walks too
list.addEventListener('focusin', (e) => { const li = e.target.closest('.re-i'); if (!live || !li || !e.target.matches(':focus-visible')) return; hall.scrollLeft = 0; const p = travel ? clamp((li.dataset.x - hall.clientWidth * .16) / travel) : 0; scrollTo({ top: top0() + p * (sec.offsetHeight - S - 60), behavior: 'smooth' }); });

// ---- the filter: the ones that stay close ranks
function filter(g) {
  if (g === group) return; group = g; $$('.re-f button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === g)); const show = real.filter((li) => g === 'all' || li.dataset.g === g), gone = real.filter((li) => !show.includes(li));
  $('[data-count]').textContent = `${show.length} clients shown`;
  const set = () => { seen = show; for (const li of real) { const off = !show.includes(li); li.hidden = !live && off; li.inert = off; li.classList.toggle('off', live && off); if (!off) li.classList.remove('gone'); } };
  if (live) {
    const was = new Map(items.map((li) => [li, (+li.dataset.x || 0) - cur])); for (const li of items) { li.style.transition = 'none'; li.style.setProperty('--x', was.get(li)); } const from = [...items].map((li) => li.style.getPropertyValue('--x'));
    cur = 0; walk(); list.offsetWidth; for (const li of items) li.style.transition = ''; set(); hang(); if (scrollY > top0()) scrollTo({ top: top0(), behavior: 'instant' }); gone.forEach((li, i) => { li.style.setProperty('--x', from[items.indexOf(li)]); }); setTimeout(() => { if (group === g) gone.forEach((li) => li.classList.add('gone')); }, 700);
  } else if (FX && document.startViewTransition) { real.forEach((li) => (li.style.viewTransitionName = 're-' + li.dataset.k)); const t = document.startViewTransition(() => { set(); flow(); }); t.finished.finally(() => real.forEach((li) => (li.style.viewTransitionName = ''))); }
  else { set(); flow(); }
}
$('.re-f').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) filter(b.dataset.f); });
$('.re-f').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const b = $$('.re-f button'), i = b.indexOf(document.activeElement); b[(i + d + b.length) % b.length].focus(); e.preventDefault(); });

// ---- the stories: the article itself moves into the window and back
const home = $('.re-stories'), order = real.map((li) => li.dataset.k).filter((k) => document.getElementById(k)), linkOf = (k) => $(`.re-i[data-k="${k}"] .re-a`); let dlg, now = null, busy = false;
const ic = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>', nameOf = (k) => $('h3', document.getElementById(k)).textContent;
function make() {
  dlg = document.createElement('dialog'); dlg.className = 're-dlg'; dlg.innerHTML = `<button class="re-x" type="button" aria-label="Close this story"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="re-nav"><button type="button" data-p>${ic}<span></span></button><button type="button" data-n><span></span>${ic}</button></div>`; $('main').append(dlg);
  $('.re-x', dlg).onclick = () => dlg.close(); $('[data-p]', dlg).onclick = () => step(-1); $('[data-n]', dlg).onclick = () => step(1);
  addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && dlg.open) step(d); });
  dlg.addEventListener('click', (e) => { const a = e.target.closest('a[href="#start"]'); if (a) { e.preventDefault(); now = null; dlg.close(); const s = document.getElementById('start'); s.scrollIntoView({ behavior: FX ? 'smooth' : 'auto' }); $('input', s).focus({ preventScroll: true }); } });
  dlg.addEventListener('close', () => { const k = now; put(null); document.documentElement.style.overflow = ''; history.replaceState(null, '', location.pathname + location.search); list.classList.remove('pick'); $$('.re-i.on').forEach((x) => x.classList.remove('on')); if (k) linkOf(k)?.focus({ preventScroll: true }); });
}
function put(k) { const old = $('.re-st', dlg); if (old) home.append(old); now = k; if (!k) return; const a = document.getElementById(k); if (!$('.re-r', a)) mirror($('img', a), $('.re-st__s', a).lastElementChild); $$('img', a).forEach((i) => (i.loading = 'eager')); dlg.prepend(a); a.scrollTop = 0; $('.re-st__b', a).scrollTop = 0; dlg.setAttribute('aria-labelledby', 'h-' + k); const i = order.indexOf(k), n = order.length; $('[data-p] span', dlg).textContent = nameOf(order[(i - 1 + n) % n]); $('[data-n] span', dlg).textContent = nameOf(order[(i + 1) % n]); $('[data-p]', dlg).setAttribute('aria-label', 'Previous client: ' + $('[data-p] span', dlg).textContent); $('[data-n]', dlg).setAttribute('aria-label', 'Next client: ' + $('[data-n] span', dlg).textContent); }
function step(d) { const k = order[(order.indexOf(now) + d + order.length) % order.length]; put(k); history.replaceState(null, '', '#' + k); $('h3', dlg).focus({ preventScroll: true }); }
function open(k, push) { if (!order.includes(k)) return; if (!dlg) make(); put(k); if (push) history.pushState(null, '', '#' + k); document.documentElement.style.overflow = 'hidden'; if (!dlg.open) dlg.showModal(); $('h3', dlg).focus({ preventScroll: true }); }
list.addEventListener('click', (e) => {
  const a = e.target.closest('.re-a'), li = a?.parentElement; if (!a || li === end || e.ctrlKey || e.metaKey || e.shiftKey) return; const k = li.dataset.k, page = !order.includes(k); if (page && !live) return; e.preventDefault(); if (busy) return;
  const go = () => { busy = false; if (page) location.href = a.href; else open(k, true); }; if (!live) return go(); busy = true; list.classList.add('pick'); li.classList.add('on'); setTimeout(go, 430);
});
const byHash = () => { const k = decodeURIComponent(location.hash.slice(1)); if (order.includes(k)) open(k); else if (dlg?.open) dlg.close(); };
addEventListener('popstate', byHash); addEventListener('hashchange', byHash); addEventListener('pageshow', () => { busy = false; list.classList.remove('pick'); $$('.re-i.on').forEach((x) => x.classList.remove('on')); }); byHash();
// a story opened by its address keeps the focus: the browser would hand it back to the page after loading
addEventListener('load', () => setTimeout(() => { if (dlg?.open && !dlg.contains(document.activeElement)) $('h3', dlg).focus({ preventScroll: true }); }, 80));
