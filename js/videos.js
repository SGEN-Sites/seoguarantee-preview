// /videos: the screening room. The chosen cover hangs on the rendered screen and lights the hall; Play runs the real video there, and the light follows the film
import { ROOT, FX, PHONE, $, $$, clamp, loop } from './site.js?v=0f19de14';
const R = $('[data-screening]'), scr = $('.vi-r__s', R), box = $('[data-cover]', R), play = $('[data-play]', R), T = $$('.vi-r__t button', R), L = T.map((b) => { const [slug, title, len, group] = b.dataset.v.split('|'); return { slug, title, len, group }; });
const glow = $('.vi-r__g', R).getContext('2d'), floor = $('.vi-r__f', R).getContext('2d'), tiny = document.createElement('canvas').getContext('2d'); tiny.canvas.width = 14; tiny.canvas.height = 8;
let cur = 0, vid = null, tok = 0;
// the picture is reduced to a few points of light, then thrown large on the wall and upside down on the seats
function light(src) {
  try { tiny.imageSmoothingQuality = 'high'; tiny.drawImage(src, 0, 0, 14, 8); } catch { return; }
  for (const g of [glow, floor]) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }
  glow.clearRect(0, 0, 96, 54); glow.drawImage(tiny.canvas, 8, 4, 80, 46);
  floor.save(); floor.clearRect(0, 0, 96, 30); floor.translate(0, 30); floor.scale(1, -1); floor.drawImage(tiny.canvas, 0, 3, 14, 5, 0, 0, 96, 30); floor.restore();
}
const pictureOf = (slug, title) => { const p = document.createElement('picture'); p.innerHTML = `<source type="image/avif" srcset="${ROOT}a/thumbs/${slug}-640.avif 640w, ${ROOT}a/thumbs/${slug}-1280.avif 1280w" sizes="${PHONE.matches ? '94vw' : 'max(53vw, 93vh)'}"><img alt="" src="${ROOT}a/thumbs/${slug}-640.webp" decoding="async">`; $('img', p).alt = 'Cover of the video ' + title; return p; };
async function choose(k, keep) {
  k = (k + L.length) % L.length; const v = L[k], t = ++tok, was = vid; cur = k;
  T.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); $('[data-title]', R).textContent = v.title; $('[data-sub]', R).textContent = `${v.group}, ${k + 1} of ${L.length}`; $('[data-len]', R).textContent = v.len; play.href = `${ROOT}a/v/${v.slug}.mp4`; play.setAttribute('aria-label', `Play ${v.title}, ${v.len}`);
  if (was) { if (keep) return start(); stop(); }
  const p = pictureOf(v.slug, v.title), im = $('img', p); if (FX) p.style.opacity = 0; box.append(p); await im.decode().catch(() => {}); if (t !== tok) { p.remove(); return; }
  light(im); const old = [...box.children].filter((c) => c !== p); p.style.opacity = '';
  if (FX) p.animate([{ opacity: 0, transform: 'scale(1.045)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.then(() => old.forEach((o) => o.remove()), () => {}); else old.forEach((o) => o.remove());
}
function stop() { if (!vid) return; vid.pause(); vid.removeAttribute('src'); vid.load(); vid.remove(); vid = null; R.classList.remove('play'); play.hidden = false; }
function start() {
  const v = L[cur];
  // a very small screen would make a very small film: use the shared window there
  if (scr.getBoundingClientRect().width < 290) { stop(); const a = document.createElement('a'); a.href = play.href; a.dataset.video = v.slug; a.dataset.title = v.title; document.body.append(a); a.click(); a.remove(); return; }
  if (!vid) { vid = document.createElement('video'); vid.controls = true; vid.playsInline = true; vid.preload = 'auto'; vid.addEventListener('ended', () => { const k = cur; stop(); choose(k); play.focus({ preventScroll: true }); }); scr.append(vid); }
  vid.setAttribute('aria-label', v.title); vid.poster = `${ROOT}a/thumbs/${v.slug}-640.webp`; vid.src = `${ROOT}a/v/${v.slug}.mp4`; R.classList.add('play'); play.hidden = true; vid.play().catch(() => {}); vid.focus({ preventScroll: true });
}
play.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); start(); });
$$('[data-go]', R).forEach((b) => b.addEventListener('click', () => choose(cur + +b.dataset.go, true)));
T.forEach((b, i) => b.addEventListener('click', () => choose(i, true)));
$('.vi-r__n', R).addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); choose(cur + d, true); if (T.includes(document.activeElement)) T[cur].focus(); });
// swipe on the screen
let sx = null, sy = 0; scr.addEventListener('touchstart', (e) => { if (vid) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
scr.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); choose(cur + (dx < 0 ? 1 : -1)); } });
// first light, then the light of the running film ten times a second
{ const im = $('img', box), go = () => light(im); im.complete && im.naturalWidth ? go() : im.addEventListener('load', go, { once: true }); }
let last = 0; loop(R, (t) => { if (vid && !vid.paused && vid.readyState > 1 && t - last > 90) { last = t; light(vid); } });
// leaving the room pauses the film; a video in the shared window does too
new IntersectionObserver((es) => { if (vid && !es[es.length - 1].isIntersecting && document.pictureInPictureElement !== vid) vid.pause(); }).observe(R);
document.addEventListener('click', (e) => { if (vid && e.target.closest('[data-video]')) vid.pause(); }, true);
