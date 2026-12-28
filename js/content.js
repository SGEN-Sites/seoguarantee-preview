// /services/content-writing: one page gets rewritten, edit by edit; the sheets on the desk come forward
import { FX, $, $$, loop } from './site.js?v=0f19de14';

const sheets = $$('.co-sh');
for (const b of sheets) b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; sheets.forEach((x) => x.setAttribute('aria-pressed', String(x === b && on))); });

const S = $('[data-co]');
if (S && FX) {
  const paper = $('.co-pp', S), rows = $$('.co-r', S), pen = $('.co-pen', S), say = $('.co-wn', S), [back, play, next] = $$('.co-c', S), txt = $('span', play), N = rows.length, CUT = 70, INS = 66;
  // every word becomes its own piece, so it can be struck or written on its own
  const words = rows.map((r) => ['del', 'ins'].map((q) => { const e = $(q, r), t = e.textContent.split(' '); e.textContent = ''; return t.map((x, i) => { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i); s.textContent = x; if (i) e.append(' '); e.append(s); return s; }); }));
  const why = rows.map((r) => $('.co-rn', r).textContent), STEPS = ['cut', 'new', 'why'];
  let at = 0, auto = true, busy = false, wait = 1, last = 0, tm = 0;
  S.classList.add('live');

  const spot = (w, end, y = .6) => `translate(${w.offsetLeft + (end ? w.offsetWidth : 0)}px,${w.offsetTop + w.offsetHeight * y}px) rotate(${end ? 33 : 35}deg)`;
  const rest = () => { const n = $('.co-rn', rows[N - 1]).offsetLeft; return `translate(${n ? n - parseFloat(getComputedStyle(pen).width) - 30 : paper.clientWidth * .47}px,${paper.clientHeight - 26}px) rotate(-7deg)`; };
  const move = (frames, ms, easing = 'linear') => { const from = getComputedStyle(pen).transform; pen.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel()); pen.animate([{ transform: from === 'none' ? rest() : from }, ...frames], { duration: ms, fill: 'forwards', easing }); };
  const follow = (ws, per, y) => { const n = ws.length, k = []; ws.forEach((w, i) => k.push({ transform: spot(w, 0, y), offset: Math.max(.02, i / n) }, { transform: spot(w, 1, y), offset: (i + .8) / n })); k.push({ transform: spot(ws[n - 1], 1, y), offset: 1 }); move(k, n * per); };

  const tell = (user) => {
    say.setAttribute('aria-live', user ? 'polite' : 'off'); say.textContent = at ? `Edit ${at} of ${N}` : `The page as it was`;
    if (at) { const s = document.createElement('span'); s.textContent = `. ${why[at - 1]}`; say.append(s); } else { const s = document.createElement('span'); s.textContent = ': it could belong to anyone.'; say.append(s); }
    back.disabled = !at; next.disabled = at === N; txt.textContent = at === N && !busy ? 'Replay' : auto ? 'Pause' : 'Play';
  };
  const settle = (r, on) => { r.classList.add('now'); STEPS.forEach((c) => r.classList.toggle(c, on)); };
  const stop = () => { clearTimeout(tm); if (busy) { settle(rows[at - 1], true); busy = false; } };
  const later = (ms, fn) => { tm = setTimeout(fn, ms); };
  function edit(user) {
    stop(); if (at === N) return; const r = rows[at], [old, neu] = words[at]; at++; busy = true; r.classList.remove('now', ...STEPS); void r.offsetWidth;
    move([{ transform: spot(old[0], 0, .58) }], 260, 'cubic-bezier(.3,.7,.3,1)'); tell(user);
    later(260, () => { r.classList.add('cut'); follow(old, CUT, .58);
      later(old.length * CUT + 240, () => { r.classList.add('new'); follow(neu, INS, .82);
        later(neu.length * INS + 120, () => { r.classList.add('why'); busy = false; wait = 1.7; if (at === N) { auto = false; move([{ transform: rest() }], 700, 'cubic-bezier(.3,.7,.3,1)'); } tell(user); }); }); });
  }
  const jump = (n) => { stop(); at = n; rows.forEach((r, i) => settle(r, i < n)); };
  const step = (d) => { auto = false; if (d > 0) return edit(true); if (!at) return; jump(at - 1); move([{ transform: spot(words[at][0][0], 0, .58) }], 300, 'cubic-bezier(.3,.7,.3,1)'); tell(true); };
  back.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
  play.addEventListener('click', () => { if (at === N && !busy) { jump(0); auto = true; wait = .5; } else { auto = !auto; wait = .2; } tell(true); });
  $('.co-wc', S).addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  rows.forEach((r, i) => r.addEventListener('click', () => { if (getSelection()?.toString()) return; auto = false; jump(i); edit(true); }));

  requestAnimationFrame(() => move([{ transform: rest() }], 1)); tell();
  // plays by itself only while the sheet is in view, and stops for good when the visitor takes over
  loop(paper, (now) => { const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (!auto || busy) return; const b = paper.getBoundingClientRect(); if (b.top < innerHeight * .62 && b.bottom > innerHeight * .4) { wait -= dt; if (wait <= 0) edit(); } });
}
