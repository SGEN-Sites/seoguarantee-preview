// /our-team: one studio, one lamp. Whoever is chosen steps forward into the light; on a phone the line is swiped and the person in the middle is lit
import { FX, PHONE, $, $$, near, tabs } from './site.js?v=a742bd60';

const h = $('[data-line]');
if (h) {
  const ul = $('.tm-h__l', h), li = $$('li', ul), bs = $$('.tm-h__n button', h), cap = $('[data-cap]', h), hl = document.createElement('span'), order = bs.slice(1).map((b) => +b.dataset.p);
  hl.className = 'tm-h__hl'; hl.setAttribute('aria-hidden', 'true'); $('.tm-h__n', h).prepend(hl);
  let k = -1, tour = 0, hand = false;
  const plate = () => { const b = bs.find((x) => +x.dataset.p === k); if (!b.offsetWidth) return; hl.style.cssText = `width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`; };
  const place = () => { if (PHONE.matches || k < 0) return; const r = li[k], x = r.offsetLeft + r.offsetWidth / 2, w = h.clientWidth, half = $('.tm-h__c', h).offsetWidth / 2 + 18; h.style.setProperty('--cx', Math.min(w - half, Math.max(half, x)) + 'px'); h.style.setProperty('--sx', x - w / 2 + 'px'); };
  const go = (i, quiet) => {
    k = i; h.classList.toggle('has', i >= 0); li.forEach((x, j) => { x.classList.toggle('on', j === i); x.classList.toggle('lt', i >= 0 && j < i); x.classList.toggle('rt', i >= 0 && j > i); }); bs.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.p === i));
    if (i >= 0) { cap.setAttribute('aria-live', quiet ? 'off' : 'polite'); $('b', cap).textContent = li[i].dataset.n; $('span', cap).textContent = li[i].dataset.r; } plate(); place();
  };
  const stop = () => { hand = true; clearInterval(tour); };
  bs.forEach((b) => b.addEventListener('click', () => { stop(); go(+b.dataset.p); }));
  if (matchMedia('(hover:hover)').matches) li.forEach((x, i) => { let t = 0; x.addEventListener('pointerenter', () => { t = setTimeout(() => { if (PHONE.matches) return; stop(); go(i); }, 90); }); x.addEventListener('pointerleave', () => clearTimeout(t)); });
  // phone: the person in the middle of the row
  const mid = () => { const c = ul.scrollLeft + ul.clientWidth / 2; let b = 0, d = 1e9; li.forEach((x, i) => { const e = Math.abs(x.offsetLeft + x.offsetWidth / 2 - c); if (e < d) { d = e; b = i; } }); return b; };
  const center = (i, smooth) => ul.scrollTo({ left: li[i].offsetLeft + li[i].offsetWidth / 2 - ul.clientWidth / 2, behavior: smooth && FX ? 'smooth' : 'auto' });
  let raf = 0; ul.addEventListener('scroll', () => { if (!PHONE.matches) return; raf ||= requestAnimationFrame(() => { raf = 0; const m = mid(); if (m !== k) go(m); }); }, { passive: true });
  li.forEach((x, i) => x.addEventListener('click', () => { stop(); PHONE.matches ? center(i, true) : go(i); }));
  // quick taps add up: each one counts from the person the row is already on its way to
  let to = -1, tt = 0; const there = () => { clearTimeout(tt); to = -1; }; ul.addEventListener('scrollend', there); ul.addEventListener('pointerdown', there, { passive: true });
  $$('[data-step]', h).forEach((b) => b.addEventListener('click', () => { to = ((to < 0 ? k : to) + +b.dataset.step + li.length) % li.length; clearTimeout(tt); tt = setTimeout(there, 1600); center(to, true); }));
  const mode = () => { clearInterval(tour); if (PHONE.matches) { center(5); go(5, true); } else go(-1); }; mode(); PHONE.addEventListener('change', mode); new ResizeObserver(() => { plate(); place(); }).observe(h); addEventListener('load', plate);
  // on a computer the lamp introduces everybody once, in the order of the names, until somebody takes over
  if (FX) near(h, (on) => { clearInterval(tour); if (!on || hand || PHONE.matches) return; let n = -1; tour = setInterval(() => { if (hand) return clearInterval(tour); n++; if (n >= order.length) { clearInterval(tour); hand = true; return go(-1); } go(order[n], true); }, 2300); }, '-20% 0px');
}

// who looks after what: the right people light up
const who = $('[data-who]');
if (who) {
  const g = $('.tm-p__g', who), it = $$('li', g), bs = $$('.seg button', who), say = $('.tm-p__w', who), all = say.textContent, txt = say.dataset.say.split('|');
  tabs(who); who.addEventListener('tab', (e) => { const key = bs[e.detail].dataset.k; g.classList.toggle('sel', !!key); it.forEach((l) => l.classList.toggle('on', !!key && l.dataset.k === key)); say.textContent = key ? txt[e.detail] : all; });
  g.addEventListener('click', (e) => { const l = e.target.closest('li'); if (!l || matchMedia('(hover:hover)').matches) return; const on = l.classList.contains('on') && !g.classList.contains('sel'); if (!g.classList.contains('sel')) it.forEach((x) => x.classList.toggle('on', x === l && !on)); });
}
