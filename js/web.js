// web design: the page in six sheets, the wired button, the big screen
import { FX, PHONE, ROOT, $, $$, clamp, near, loop } from './site.js?v=0f19de14';
const mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);

// ---- numbers on one floor: the camera walks past them as you scroll
{ const s = $('[data-prob]'), n = s ? $$('.we-num', s) : [], far = [-15, -20, -26]; let cur = null;
  if (FX && s) loop(s, () => { const r = s.getBoundingClientRect(), t = clamp((innerHeight - r.top) / (innerHeight + r.height)); if (cur !== null && Math.abs(t - cur) < .0004) return; cur = cur === null ? t : mix(cur, t, .12); n.forEach((e, i) => { const c = e.parentElement.className, k = /--b/.test(c) ? 0 : /--c/.test(c) ? 1 : 2; e.style.setProperty('--ry', (PHONE.matches ? mix(9, 22, cur) : k === 2 ? mix(4, 20, cur) : mix(-24, -6, cur) + (k ? -4 : 0)).toFixed(2)); }); });
  else n.forEach((e) => e.style.setProperty('--ry', /--a/.test(e.parentElement.className) ? 12 : -14)); }

// ---- the page, taken apart
const stage = $('[data-stage]');
if (stage) {
  const model = $('[data-model]', stage), sheets = $$('.we-sheet', stage), rods = $$('.we-rod', stage), pull = $('[data-pull]'), names = $$('.we-names button'), exs = $$('.we-ex');
  let ry = -36, rx = -7, tr = -36, tx = -7, gap = FX ? 7 : 78, tg = 78, act = 0, out = false, touched = false, sway = 0, vel = 0, last = '', opened = !FX;
  const e = sheets.map(() => 0), dim = sheets.map(() => 1); let sh = -46;
  names.forEach((b, i) => b.setAttribute('aria-pressed', !i));
  // the chosen sheet swings out as the page turns, so the whole model slides back until the sheet stays on the stage
  const slide = () => { if (!out) return -46; const x = Math.sin(ry * Math.PI / 180) * (2.5 * gap + (PHONE.matches ? 60 : 110)), l = PHONE.matches ? (x < 0 ? 95 : 40) : x < 0 ? 178 : 130; return x < -l ? -l - x : x > l ? l - x : 0; };
  const pose = () => {
    const front = 2.5 * gap + (PHONE.matches ? 60 : 110), D = 5 * gap;
    model.style.transform = `translateX(${sh.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${(ry + sway).toFixed(2)}deg)`;
    sheets.forEach((s, i) => { const t = ease(e[i]), side = Math.sin(Math.PI * t) * (ry < 0 ? -1 : 1) * (i === 5 ? 0 : 150); s.style.transform = `translate3d(${side.toFixed(1)}px,${(-24 * t).toFixed(1)}px,${mix((i - 2.5) * gap, front, t).toFixed(1)}px) rotateY(${(-(ry + sway) * .8 * t).toFixed(2)}deg)`; s.style.opacity = dim[i].toFixed(3); });
    rods.forEach((r, i) => { r.style.transform = `translate3d(${i % 2 ? 209 : -209}px,${i < 2 ? -268 : 268}px,0) rotateY(90deg) scaleX(${(D / 390).toFixed(3)})`; });
  };
  const choose = (i, by) => { act = i; if (by) out = true; if (by && tg < 34) { tg = 70; pull.value = 70; } names.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); exs.forEach((x, k) => x.classList.toggle('on', k === i)); sheets.forEach((s, k) => s.classList.toggle('on', out && k === i)); if (!FX) settle(); };
  const settle = () => { gap = tg; ry = tr; rx = tx; sh = slide(); e.forEach((_, i) => { e[i] = out && i === act && gap > 14 ? 1 : 0; dim[i] = target(i); }); pose(); };
  const target = (i) => (tg < 14 ? (i === 3 || i === 5 ? 0 : 1) : !out || i === act ? 1 : .55);
  // markup and speed are the parts nobody sees on a finished page, so they fade when it closes
  const tick = (t) => {
    if (!opened) { tg = pull.value * 1; opened = true; }
    sway = touched ? sway * .95 : Math.sin(t / 2600) * 5; if (Math.abs(vel) > .02) { tr = clamp(tr + vel, -72, 72); vel *= .93; }
    ry = mix(ry, tr, .16); rx = mix(rx, tx, .16); gap = mix(gap, tg, .075); sh = mix(sh, slide(), .1);
    e.forEach((v, i) => { const to = out && i === act && tg > 14 ? 1 : 0; e[i] = Math.abs(to - v) < .002 ? to : v + clamp((to - v) * .13, -.045, .045); dim[i] = mix(dim[i], target(i), .12); });
    const k = [ry, rx, gap, sway, sh, ...e, ...dim].map((v) => v.toFixed(2)).join(); if (k !== last) { last = k; pose(); }
  };
  choose(0); pose(); if (FX) loop(stage, tick); else settle();
  pull.addEventListener('input', () => { touched = true; tg = pull.value * 1; if (!FX) settle(); });
  names.forEach((b, i) => { b.addEventListener('click', () => { touched = true; choose(i, 1); }); b.addEventListener('keydown', (ev) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!d) return; ev.preventDefault(); const n = (i + d + 6) % 6; names[n].focus(); touched = true; choose(n, 1); }); });
  // turn it with a finger, a mouse or the arrow keys
  stage.tabIndex = 0; stage.setAttribute('role', 'slider'); stage.setAttribute('aria-label', 'Turn the page. Illustration'); stage.setAttribute('aria-valuemin', -72); stage.setAttribute('aria-valuemax', 72);
  const say = () => { stage.setAttribute('aria-valuenow', Math.round(tr)); stage.setAttribute('aria-valuetext', `${Math.abs(Math.round(tr))} degrees ${tr < 0 ? 'left' : 'right'}`); }; say();
  let px = 0, py = 0, down = false, moved = 0;
  stage.addEventListener('pointerdown', (ev) => { down = true; moved = 0; px = ev.clientX; py = ev.clientY; vel = 0; });
  addEventListener('pointermove', (ev) => { if (!down) return; const dx = ev.clientX - px, dy = ev.clientY - py; px = ev.clientX; py = ev.clientY; moved += Math.abs(dx) + Math.abs(dy); if (moved > 5 && !stage.dataset.cap) { stage.dataset.cap = 1; touched = true; try { stage.setPointerCapture(ev.pointerId); } catch {} } vel = dx * .34; tr = clamp(tr + vel, -72, 72); if (ev.pointerType === 'mouse') tx = clamp(tx - dy * .12, -24, 8); if (!FX) settle(); });
  const up = () => { if (!down) return; down = false; delete stage.dataset.cap; if (!FX) vel = 0; say(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  stage.addEventListener('click', (ev) => { if (moved > 6) return; const s = ev.target.closest('.we-sheet'); if (s) { touched = true; choose(+s.dataset.sheet, 1); } });
  stage.addEventListener('keydown', (ev) => { const d = { ArrowLeft: -9, ArrowRight: 9, Home: -72 - tr, End: 72 - tr }[ev.key]; if (!d) return; ev.preventDefault(); touched = true; vel = 0; tr = clamp(tr + d, -72, 72); say(); if (!FX) settle(); });
}

// ---- one button, three systems
{ const d = $('[data-desk]'), k = d && $('[data-key]', d), n = $('[data-desk-n]'); let tm = 0, seen = false;
  const press = (self) => { clearTimeout(tm); d.classList.remove('sent'); k.classList.add('dn'); void d.offsetWidth; tm = setTimeout(() => { k.classList.remove('dn'); d.classList.add('sent'); if (!self) n.textContent = 'One press: in your CRM, in your email and in your POS. Nothing is retyped by hand. Illustration.'; }, 130); };
  if (k) { k.addEventListener('click', () => { seen = true; press(); }); if (FX) { const o = near(d, (on) => { if (on && !seen) { seen = true; o.disconnect(); setTimeout(() => press(1), 700); } }, '-30% 0px'); } } }

// ---- the big screen: the next homepage pushes the last one up
{ const box = $('[data-show]');
  if (box) {
    const list = $$('.we-list button', box), caps = $$('.we-cap', box), scr = [$('[data-scr]', box), $('[data-ref]', box)]; let cur = 0, busy = 0, auto = 0, on = false, hands = false;
    const src = (i) => `${ROOT}a/screens/${list[i].dataset.s}-1360.webp`, get = (i) => new Promise((ok) => { const m = new Image(); m.onload = m.onerror = ok; m.src = src(i); });
    const show = async (i, back) => {
      if (i === cur) return; const my = ++busy; cur = i; list.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); caps.forEach((c, k) => c.classList.toggle('on', k === i)); await get(i); if (my !== busy) return;
      for (const s of scr) { $$('span:not(.on)', s).forEach((x) => x.remove()); const old = $('.on', s), nw = document.createElement('span'), im = new Image(1868, 646); im.src = src(i); im.alt = s === scr[0] ? `The ${list[i].textContent} homepage` : ''; nw.append(im); if (back) nw.className = 'up'; s.append(nw); void nw.offsetWidth; if (FX) { nw.classList.add('mv'); old.classList.add('mv'); } old.classList.remove('on'); if (!back) old.classList.add('up'); nw.classList.remove('up'); nw.classList.add('on'); }
      get((i + 1) % list.length);
    };
    list.forEach((b, i) => { b.addEventListener('click', () => { hands = true; show(i, i < cur); }); b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); hands = true; const n = (i + d + list.length) % list.length; list[n].focus(); show(n, d < 0); }); });
    if (FX) { near(box, (v) => { on = v; if (v) get(1); }, '-20% 0px'); box.addEventListener('pointerdown', () => { hands = true; }); setInterval(() => { if (on && !hands && !document.hidden && ++auto) show((cur + 1) % list.length); }, 3800); }
  } }
