// /our-team: the introductions. A gold edge carries the next face in; the walk goes down the list by itself until somebody takes over
import { FX, PHONE, $, $$, near } from './site.js?v=0f19de14';
const root = $('[data-roll]'), F = $$('.tm-o__f', root), B = $$('.tm-o__l button', root), cap = $('.tm-o__n', root), list = $('.tm-o__l', root);
let cur = 0, z = 1, timer = 0, auto = FX, seen = false, tok = 0;
async function show(k) {
  if (k === cur) return; const t = ++tok, im = $('img', F[k]); im.loading = 'eager'; if (!im.complete) { await im.decode().catch(() => {}); if (t !== tok) return; }
  const d = k > cur ? 1 : -1, n = F[k], o = F[cur], m = $('.tm-o__m', n); cur = k;
  B.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); cap.innerHTML = `<b>${$('.n', B[k]).innerHTML}</b><span>${$('.r', B[k]).innerHTML}</span>`; F.forEach((f, i) => (i === k ? f.removeAttribute('aria-hidden') : f.setAttribute('aria-hidden', 'true')));
  n.style.zIndex = ++z; n.classList.add('on', 'mv'); const done = () => { n.classList.remove('mv'); if (cur === k) F.forEach((f) => f !== n && f.classList.remove('on')); };
  if (!FX) return done();
  const e = { duration: 560, easing: 'cubic-bezier(.3,.75,.2,1)' };
  $('.tm-o__m', o).animate([{ transform: 'none' }, { transform: `translateX(${-d * 12}%) scale(1.03)` }], e);
  n.animate([{ transform: `translateX(${d * 100}%)` }, { transform: 'none' }], e); m.animate([{ transform: `translateX(${-d * 74}%) scale(1.06)` }, { transform: 'none' }], e).finished.then(done, () => {});
}
const step = () => { clearTimeout(timer); if (auto && seen) timer = setTimeout(() => { if (!document.hidden) show((cur + 1) % F.length); step(); }, 2300); };
const stop = () => { auto = false; clearTimeout(timer); };
let hv = 0;
B.forEach((b, i) => {
  b.addEventListener('click', () => { stop(); show(i); });
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { stop(); show(i); } });
  b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; stop(); clearTimeout(hv); hv = setTimeout(() => show(i), 70); });
});
list.addEventListener('pointerleave', () => clearTimeout(hv));
list.addEventListener('keydown', (e) => { const i = B.indexOf(document.activeElement), n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: B.length - 1 }[e.key]; if (i < 0 || n === undefined) return; e.preventDefault(); B[(n + B.length) % B.length].focus(); });
near(root, (v) => { seen = v; v ? step() : clearTimeout(timer); }, '-12% 0px');
// ten steps come up one after another
if (FX) { const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('up'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.tm-p__g li').forEach((l) => o.observe(l)); }
