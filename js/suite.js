// /services/suite: the switch between six rented boxes and one house, and the service bands that open.
import { FX, $, $$, loop } from './site.js?v=0f19de14';
const st = $('.su-st');
if (st) {
  const sec = $('.su-one'), tx = $$('.su-tx>div', sec), sw = document.createElement('button'); let one = true, used = false, px = 0, x = 0;
  sw.type = 'button'; sw.className = 'su-sw wrap'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', 'One house instead of six vendors'); sw.innerHTML = '<span>Six vendors</span><i></i><span>One house</span>';
  const set = (v) => { one = v; st.classList.toggle('one', v); sec.classList.toggle('one', v); sw.setAttribute('aria-checked', String(v)); tx.forEach((t, i) => { const on = i === +v; t.classList.toggle('is', on); t.inert = !on; }); };
  $('.su-tx', sec).before(sw); sec.classList.add('on'); tx.forEach((t) => { const h = $('h3', t); h.innerHTML = `<span class="vh">${h.innerHTML}</span>`; }); set(!FX); requestAnimationFrame(() => requestAnimationFrame(() => st.classList.add('mv')));
  sw.addEventListener('click', () => { used = true; set(!one); }); st.addEventListener('click', () => { used = true; set(!one); });
  if (FX) {
    // the first time the stage is fully in view, the boxes dock by themselves, once
    const io = new IntersectionObserver(([e]) => { st.classList.toggle('go', e.isIntersecting); if (e.intersectionRatio > .7 && !used) { used = true; setTimeout(() => !one && sw.getAttribute('aria-checked') === 'false' && set(true), 1300); } }, { threshold: [0, .72] }); io.observe(st);
    if (matchMedia('(hover:hover)').matches) { sec.addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - .5; }, { passive: true }); loop(st, () => { if (Math.abs(px - x) > .002) { x += (px - x) * .07; st.style.setProperty('--mx', x.toFixed(4)); } }); }
  }
}
// bands: one open per group. Only transforms move: every band has its full height and the next one lies on top of it
$$('.su-bs').forEach((ul) => {
  const li = $$('.su-bd', ul), bt = li.map((e, i) => { const h = $('h4', e), b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${h.innerHTML}</span><i></i>`; h.replaceChildren(b); b.addEventListener('click', () => open(i)); return b; });
  const open = (k) => li.forEach((e, i) => { const on = i === k; e.classList.toggle('is', on); e.style.setProperty('--dn', i > k ? 1 : 0); bt[i].setAttribute('aria-expanded', String(on)); $('.su-bd__t', e).inert = !on; });
  ul.classList.add('on'); open(0); if (FX) requestAnimationFrame(() => requestAnimationFrame(() => ul.classList.add('mv')));
});
