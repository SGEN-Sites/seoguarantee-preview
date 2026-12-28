// the terms and the privacy policy: the contents follow you. One golden plate, one open chapter
import { FX, $, $$ } from './site.js?v=a742bd60';
const R = $('[data-read]');
if (R) {
  const nav = $('.rd__n', R), hl = $('.rd__hl', R), now = $('[data-now]', R), m = $('.rd__m', R), S = $$('.rd__s', R), L = $$('[data-to]', R), C = $$('.rd__c', R); let cur = '', until = 0, raf = 0;
  R.classList.add('live');
  const put = () => { const a = $('[aria-current]', nav); if (!a) return; const y = a.getBoundingClientRect().top - nav.getBoundingClientRect().top + nav.scrollTop; hl.style.transform = `translateY(${y}px)`; hl.style.height = a.offsetHeight + 'px'; hl.classList.add('on'); };
  const follow = () => { put(); if (performance.now() < until) requestAnimationFrame(follow); };
  const go = (id) => { if (id === cur) return; cur = id; L.forEach((a) => (a.dataset.to === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); const a = $(`[data-to="${id}"]`, nav); C.forEach((c) => c.classList.toggle('cur', c.contains(a))); now.textContent = a.textContent; until = performance.now() + (FX ? 420 : 40); follow(); };
  const pick = () => { raf = 0; m.classList.toggle('top', m.offsetParent && m.getBoundingClientRect().top < parseFloat(getComputedStyle(m).top) + 1); const y = Math.min(innerHeight * .38, 226); let k = S[0]; for (const s of S) { const o = s.previousElementSibling, e = o && o.classList.contains('rd__o') ? o : s; if (e.getBoundingClientRect().top <= y) k = s; } go(k.id); };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(pick); }, { passive: true }); addEventListener('resize', () => { put(); pick(); }); pick(); new ResizeObserver(put).observe(nav);
  m.addEventListener('click', (e) => { if (e.target.closest('a')) m.open = false; }); document.addEventListener('click', (e) => { if (m.open && !m.contains(e.target)) m.open = false; }); m.addEventListener('keydown', (e) => { if (e.key === 'Escape') { m.open = false; $('summary', m).focus(); } });
}
