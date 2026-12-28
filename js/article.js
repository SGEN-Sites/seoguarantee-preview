// article.js: contents that follow the reading, sources that open where they are cited, checklists that remember. Without it everything is there to read.
import { FX, $, $$, clamp } from './site.js?v=0f19de14';
const ar = $('.ar'), key = 'ar:' + ar.dataset.ar;

// ---- where am I: the chapter in the contents, and how far through the text
const side = $('.ar-tc__l'), small = $('.ar-m'), now = $('[data-now]'), links = [side, small].map((n) => $$('li a', n)), heads = links[0].map((a) => document.getElementById(a.hash.slice(1))), end = $('.ar-sr');
let cur = -1, tick = 0, tops = [], last = 0;
const size = () => { const y = scrollY; tops = heads.map((h) => h.getBoundingClientRect().top + y); last = end.getBoundingClientRect().top + y; side.style.setProperty('--lh', side.scrollHeight + 'px'); };
const read = () => {
  tick = 0; const y = scrollY + innerHeight * .34, i = tops.reduce((a, t, k) => (t <= y ? k : a), 0), from = $('.ar-op').offsetHeight, p = clamp((scrollY - from * .6) / Math.max(1, last - from * .6 - innerHeight * .6));
  ar.style.setProperty('--rp', p.toFixed(4)); if (i === cur) return; cur = i;
  for (const l of links) l.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  now.textContent = `${i + 1} of ${heads.length}`; const a = links[0][i]; if (side.scrollHeight > side.clientHeight) side.scrollTo({ top: a.offsetTop - side.clientHeight * .4, behavior: FX ? 'smooth' : 'auto' });
};
side.addEventListener('scroll', () => side.classList.toggle('mv', side.scrollTop > 6), { passive: true });
const rd = $('.ar-rd'); let was = scrollY; addEventListener('scroll', () => { tick ||= requestAnimationFrame(read); const y = scrollY; if (Math.abs(y - was) > 6) { small.classList.toggle('by', y > was && rd.getBoundingClientRect().top < 100); was = y; } }, { passive: true }); // on phones the bar steps aside while you read on, and comes back when you turn back
new ResizeObserver(() => { size(); read(); }).observe(ar); size(); read();
small.addEventListener('click', (e) => { if (e.target.closest('li a')) small.open = false; });
document.addEventListener('click', (e) => { if (small.open && !small.contains(e.target)) small.open = false; });
small.addEventListener('toggle', () => { const a = small.open && $('[aria-current]', small); if (a) a.closest('ol').scrollTop = a.offsetTop - 160; });

// ---- the source list starts with twelve; a link to a later one opens the rest
const src = $('[data-srcs]'), more = $('[data-more]'), rows = $$('li', src);
const open = () => { src.classList.remove('cut'); more.hidden = true; };
if (rows.length > 16) { src.classList.add('cut'); more.hidden = false; more.addEventListener('click', () => { open(); const a = $('a', rows[12]); (a || src).focus({ preventScroll: true }); }); }
function goTo(id) { const li = document.getElementById(id); if (!li) return; open(); rows.forEach((r) => r.classList.toggle('on', r === li)); li.scrollIntoView({ block: 'center', behavior: FX ? 'smooth' : 'auto' }); }
if (/^#source-\d+$/.test(location.hash)) requestAnimationFrame(() => goTo(location.hash.slice(1)));

// ---- [4] shows its source right there
let po, from;
const shut = (back) => { if (!po) return; po.remove(); po = null; from.removeAttribute('aria-expanded'); if (back) from.focus({ preventScroll: true }); };
document.addEventListener('click', (e) => {
  const c = e.target.closest('.c'); if (!c) { if (po && !po.contains(e.target)) shut(); return; } if (e.ctrlKey || e.metaKey) return; e.preventDefault(); const again = from === c && po; shut(); if (again) return;
  const id = c.hash.slice(1), li = document.getElementById(id), a = $('a', li); from = c; c.setAttribute('aria-expanded', 'true');
  po = document.createElement('div'); po.className = 'ar-po'; po.setAttribute('role', 'dialog'); po.setAttribute('aria-label', c.getAttribute('aria-label')); const p = document.createElement('p'); p.textContent = $('span', li).textContent; po.append(p);
  if (a) { const o = a.cloneNode(); o.textContent = 'Open the source'; po.append(o); } const g = document.createElement('a'); g.href = '#' + id; g.textContent = 'See it in the list'; g.addEventListener('click', (x) => { x.preventDefault(); shut(); goTo(id); }); po.append(g);
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Close'); b.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'; b.addEventListener('click', () => shut(true)); po.append(b); document.body.append(po);
  const r = c.getBoundingClientRect(), w = po.offsetWidth, h = po.offsetHeight, up = r.bottom + h + 90 > innerHeight && r.top - h > 130; po.style.left = clamp(r.left + r.width / 2 - w / 2, 16, document.documentElement.clientWidth - w - 16) + 'px'; po.style.top = scrollY + (up ? r.top - h - 12 : r.bottom + 12) + 'px';
  if (FX) po.animate([{ opacity: 0, transform: `translateY(${up ? 10 : -10}px)` }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }); (a ? po.children[1] : g).focus({ preventScroll: true });
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && po) shut(true); });

// ---- checklists count, and remember on this device
let done = {}; try { done = JSON.parse(localStorage.getItem(key) || '{}'); } catch {}
for (const k of $$('[data-ck]')) {
  const box = $$('input', k), n = $('.ar-ck__n', k), say = () => { const d = box.filter((b) => b.checked).length; n.hidden = false; n.textContent = d === box.length ? `All ${d} done` : `${d} of ${box.length} done`; };
  box.forEach((b) => { b.checked = !!done[b.id]; b.addEventListener('change', () => { b.checked ? (done[b.id] = 1) : delete done[b.id]; try { localStorage.setItem(key, JSON.stringify(done)); } catch {} say(); }); }); say();
}
