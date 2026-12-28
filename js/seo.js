// /services/seo: the pull-out stack, the sinking results, the steps that fill, the corner and the panels. Without this file everything is a plain, complete page.
import { FX, PHONE, $, $$, clamp, near } from './site.js?v=0f19de14';
const HD = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hd')) || 72;

// ---- the pull-out stack: scrolling moves through the six plates on wide screens; elsewhere it moves by itself until touched
{
  const box = $('.so-plan'), pin = $('.so-plan__pin'), stack = $('.so-stack'), pl = $$('.so-stack>.so-pl'), mir = $$('.so-pl--m'), tabs = $$('[role=tab]', stack), txt = $$('.so-txt', box), n = pl.length;
  const big = matchMedia('(min-width:1000px) and (min-height:560px)'); const LIFT = [1.6, 2.3, 3, 3.75, 4.5, 2.2]; let cur = 0, on = false, touched = false, t = 0;
  const go = (i, focus) => {
    if (i === cur && !focus) return; cur = i;
    pl.forEach((p, j) => { p.classList.toggle('on', j === i); p.style.setProperty('--dy', j <= i ? -LIFT[i] : 0); }); mir.forEach((m) => { const j = +m.dataset.m; m.classList.toggle('on', j === i); m.style.setProperty('--dy', j <= i ? -LIFT[i] : 0); });
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; }); txt.forEach((x, j) => x.classList.toggle('on', j === i)); if (focus) tabs[i].focus({ preventScroll: true });
  };
  const pinned = () => box.classList.contains('pin'), len = () => box.offsetHeight - pin.offsetHeight;
  const pick = (i, focus) => { touched = true; clearInterval(t); if (pinned()) { const y = box.getBoundingClientRect().top + scrollY - HD() + len() * ((i + .5) / n); go(i, focus); hold = performance.now() + 900; scrollTo({ top: y, behavior: 'smooth' }); } else go(i, focus); };
  let hold = 0, raf = 0;
  const read = () => { raf = 0; if (!pinned()) return; const p = clamp((HD() - box.getBoundingClientRect().top) / Math.max(1, len())); stack.style.setProperty('--ry', (-36 + p * 11).toFixed(2) + 'deg'); if (performance.now() > hold) go(Math.min(n - 1, Math.floor(p * n))); };
  const mode = () => { box.classList.toggle('pin', FX && big.matches); if (!pinned()) stack.style.removeProperty('--ry'); read(); };
  if (FX) { addEventListener('scroll', () => { raf ||= requestAnimationFrame(read); }, { passive: true }); addEventListener('scrollend', () => { hold = 0; read(); }); big.addEventListener('change', mode); mode(); new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting; }, { threshold: .55 }).observe($('.so-stage')); t = setInterval(() => { if (on && !touched && !pinned() && !document.hidden) go((cur + 1) % n); }, 4600); }
  pl.forEach((p, i) => p.addEventListener('click', () => pick(i)));
  stack.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], i = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : d ? (cur + d + n) % n : -1; if (i < 0) return; e.preventDefault(); pick(i, true); });
  stack.addEventListener('focusin', () => { if (stack.matches(':has(:focus-visible)')) touched = true; });
  // a sideways swipe on the text or the stack moves on
  let sx = 0, sy = 0; const area = $('.so-plan__g'); area.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true }); area.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (!pinned() && Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) pick((cur + (dx < 0 ? 1 : -1) + n) % n); }, { passive: true });
}

// ---- the results sink through the floor as you pass
if (FX) {
  const el = $('.so-prob'), up = $('.so-prob__p img'), dn = $('.so-floor img'); let raf = 0, vis = false;
  const read = () => { raf = 0; const r = el.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height)), y = (p - .5) * (PHONE.matches ? 9 : 13); up.style.transform = `translate3d(0,${y.toFixed(2)}%,0)`; dn.style.transform = `translate3d(0,${(-y).toFixed(2)}%,0) scaleY(-1)`; };
  near(el, (v) => { vis = v; if (v) read(); }, '10% 0px'); addEventListener('scroll', () => { if (vis) raf ||= requestAnimationFrame(read); }, { passive: true });
  // the gap is marked first, then the gold plates close it, smallest first
  const f = $('[data-fill]'); new IntersectionObserver((e, o) => { if (e[e.length - 1].isIntersecting) { o.disconnect(); setTimeout(() => f.classList.add('full'), 750); } }, { threshold: PHONE.matches ? .3 : .55 }).observe(f);
  const see = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); see.unobserve(e.target); } }, { rootMargin: '0px 0px -14% 0px' }); [$('.so-cor'), ...$$('[data-pan]')].forEach((x) => see.observe(x));
}
