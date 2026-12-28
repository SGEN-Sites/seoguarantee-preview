// /videos: the cinema. Choosing a title opens the curtain on another film; play turns the spotlights down and runs it on the screen
import { ROOT, FX, $, $$, near } from './site.js?v=a742bd60';

const room = $('[data-room]');
if (room) {
  const scr = $('[data-screen]', room), bs = $$('.vi-r__f button', room), row = $('.vi-r__f', room), play = $('[data-play]', room), g = $('.vi-r__g', room), ctx = g.getContext('2d'); let k = 0, vid = null, tick = 0;
  const show = (i) => bs[i].scrollIntoView && row.scrollTo({ left: bs[i].offsetLeft - row.clientWidth * .3, behavior: FX ? 'smooth' : 'auto' });
  const lights = () => { clearInterval(tick); room.classList.remove('play'); if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); vid.remove(); vid = null; } };
  const go = (i) => {
    if (i === k && !vid) return; lights(); k = i; const b = bs[i], d = b.dataset, n = document.createElement('div'), im = new Image(); n.className = 'vi-r__i new'; im.alt = d.v === 'intro' ? 'James Compton beside a lake in Las Vegas' : `James Compton in the video ${d.t}`; im.width = 1280; im.height = 720;
    im.src = d.i ? `${ROOT}a/g8/intro-1920.avif` : `${ROOT}a/vt/${d.v}-1280.avif`; im.onerror = () => { im.onerror = null; im.src = `${ROOT}a/${d.i || `vt/${d.v}-640.webp`}`; }; n.append(im);
    const put = () => { if (k !== i || n.isConnected) return; const was = $$('.vi-r__i', scr); was.forEach((x) => x.classList.add('out')); if (was.length) was.at(-1).after(n); else scr.prepend(n); setTimeout(() => was.forEach((x) => x.remove()), FX ? 720 : 0); }; im.decode().then(put, put);
    bs.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); $('[data-title]', room).textContent = d.t; $('[data-sub]', room).textContent = d.g; $('[data-len]', room).textContent = d.l; play.href = `${ROOT}a/v/${d.v}.mp4`; show(i);
  };
  bs.forEach((b, i) => b.addEventListener('click', () => go(i)));
  $$('[data-step]', room).forEach((b) => b.addEventListener('click', () => go((k + +b.dataset.step + bs.length) % bs.length)));
  row.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (k + d + bs.length) % bs.length; go(n); bs[n].focus({ preventScroll: true }); });
  play.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey) return; e.preventDefault(); if (vid) return; vid = document.createElement('video'); Object.assign(vid, { controls: true, playsInline: true, src: play.href }); vid.setAttribute('aria-label', bs[k].dataset.t); scr.append(vid); room.classList.add('play'); vid.focus({ preventScroll: true }); vid.addEventListener('ended', () => { lights(); play.focus({ preventScroll: true }); }); vid.play().catch(() => {});
    // the film throws its colours on the seats
    if (FX) tick = setInterval(() => { try { ctx.save(); ctx.translate(0, 27); ctx.scale(1, -1); ctx.drawImage(vid, 0, 0, 48, 27); ctx.restore(); } catch { clearInterval(tick); } }, 160);
  });
  near(room, (on) => { if (!on && vid) vid.pause(); }, '0px');
  // drag the row of films with the mouse
  if (matchMedia('(pointer:fine)').matches) { let x0 = 0, s0 = 0, d = 0, mv = 0; row.addEventListener('pointerdown', (e) => { d = 1; mv = 0; x0 = e.clientX; s0 = row.scrollLeft; }); addEventListener('pointermove', (e) => { if (!d) return; mv = Math.max(mv, Math.abs(e.clientX - x0)); if (mv > 5) row.scrollLeft = s0 - (e.clientX - x0); }); addEventListener('pointerup', () => { d = 0; }); row.addEventListener('click', (e) => { if (mv > 6) { e.stopPropagation(); mv = 0; } }, true); row.addEventListener('dragstart', (e) => e.preventDefault()); }
}

// web design: the chosen film runs silently in the preview, with sound in the large window
const list = $('[data-list]');
if (list) {
  const bs = $$('.vi-l__c button', list), ps = $$('.vi-l__p>div', list), hl = $('.vi-l__hl', list); let k = 0, seen = false, v = null, t = 0;
  const plate = () => { hl.style.transform = `translateY(${bs[k].offsetTop}px)`; hl.style.height = bs[k].offsetHeight + 'px'; };
  const quiet = () => { clearTimeout(t); if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); v = null; } };
  const run = () => { quiet(); if (!FX || !seen || navigator.connection?.saveData) return; const i = k; t = setTimeout(() => { if (i !== k || !seen) return; v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, preload: 'auto' }); const from = 7;   // past the opening title
    v.addEventListener('loadedmetadata', () => { v.currentTime = from; }, { once: true }); v.addEventListener('ended', () => { v.currentTime = from; v.play().catch(() => {}); }); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.style.opacity = 0; v.addEventListener('timeupdate', () => { if (v && v.currentTime > from) v.style.opacity = 1; }); v.src = `${ROOT}a/v/${bs[i].dataset.v}.mp4`; ps[i].querySelector('picture').after(v); v.play().catch(() => {}); }, 900); };
  const go = (i) => { k = i; bs.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); ps.forEach((p, j) => { p.classList.toggle('on', j === i); p.inert = j !== i; }); plate(); run(); };
  bs.forEach((b, i) => { b.addEventListener('click', () => go(i)); b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (k + d + bs.length) % bs.length; go(n); bs[n].focus(); }); });
  go(0); new ResizeObserver(plate).observe(list); near($('.vi-l__p', list), (on) => { seen = on; on ? run() : quiet(); }, '0px 0px -30% 0px');
}
