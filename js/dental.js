// industry pages: the arch. Choosing a tooth lights it and brings its words into the middle; by mouse, touch, swipe, arrow keys or the two buttons.
import { FX, PHONE, $, $$, clamp } from './site.js?v=0f19de14';
for (const A of $$('[data-arch]')) {
  const rail = $('.de-ar__v', A), tabs = $$('[role=tab]', A), pans = $$('[role=tabpanel]', A), lit = $$('.de-lit', A), now = $('[data-now]', A), N = tabs.length; let cur = 0, touched = false, moving = 0;
  const glow = (i) => lit.forEach((l, k) => l.classList.toggle('on', k === i));
  const centre = (i) => { const t = tabs[i], b = t.parentNode; return b.offsetLeft + t.offsetLeft + t.offsetWidth / 2 - rail.clientWidth / 2; };
  function pick(i, { focus = false, slide = true } = {}) {
    i = (i + N) % N; cur = i; glow(i); pans.forEach((p, k) => p.classList.toggle('on', k === i)); now.textContent = i + 1;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); if (focus) tabs[i].focus({ preventScroll: true });
    if (slide && PHONE.matches) { moving = performance.now() + 700; rail.scrollTo({ left: centre(i), behavior: FX ? 'smooth' : 'auto' }); }
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => { touched = true; pick(i); }));
  $('[role=tablist]', A).addEventListener('keydown', (e) => { const k = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: N - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); touched = true; pick(k, { focus: true }); });
  $$('[data-go]', A).forEach((b) => b.addEventListener('click', () => { touched = true; pick(cur + +b.dataset.go); }));
  // a swipe along the row chooses the tooth that comes to rest in the middle
  let raf = 0; rail.addEventListener('scroll', () => { if (!PHONE.matches || raf || performance.now() < moving) return; raf = requestAnimationFrame(() => { raf = 0; const w = tabs[0].offsetWidth, i = clamp(Math.round((rail.scrollLeft - centre(0)) / w), 0, N - 1); if (i !== cur) { touched = true; pick(i, { slide: false }); } }); }, { passive: true });
  rail.addEventListener('pointerdown', () => { moving = 0; touched = true; }, { passive: true });
  PHONE.addEventListener('change', () => { rail.scrollLeft = PHONE.matches ? centre(cur) : 0; });
  // on arrival the light runs once around the arch and settles on the first tooth
  if (FX && !PHONE.matches) { const o = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; o.disconnect(); if (touched) return; let i = 0; const run = () => { if (touched) return; if (i < N) { glow(i++); setTimeout(run, 85); } else glow(cur); }; run(); }, { threshold: .55 }); o.observe(A); }
}
