// /seo-audit: the row beside the light is the one that is lit. The light itself is CSS (sticky), so the page reads the same without this file
import { $, $$, near } from './site.js?v=0f19de14';
const S = $('[data-scan]');
if (S) {
  const li = $$('.au-l li', S), x = $$('.au-x', S), bar = $('.au-p__b i', S); let raf = 0;
  const pick = () => { raf = 0; const y = bar.getBoundingClientRect().top; li.forEach((l, i) => { const r = x[i].getBoundingClientRect(); l.classList.toggle('on', y >= r.top && y < r.bottom); }); }, go = () => { raf ||= requestAnimationFrame(pick); };
  near(S, (on) => { removeEventListener('scroll', go); if (on) { addEventListener('scroll', go, { passive: true }); go(); } }, '0px');
}
