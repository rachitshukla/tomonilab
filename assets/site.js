/* Tomoni Lab site behaviour. Plain JS, no build step. */
{
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  root.classList.add('js');

  /* ---------- Seasons (colour sets) ---------- */
  const SEASONS = {
    everyday: { name: 'Everyday: Ai and Shu', short: 'All year', a: '#165E83', b: '#EB6101' },
    haru: { name: 'Haru (spring): Wakatake and Toki', short: 'Spring', a: '#68BE8D', b: '#F4B3C2' },
    natsu: { name: 'Natsu (summer): Kon and Asagi', short: 'Summer', a: '#223A70', b: '#00A3AF' },
    aki: { name: 'Aki (autumn): Shu and Yamabuki', short: 'Autumn', a: '#EB6101', b: '#F8B500' },
    fuyu: { name: 'Fuyu (winter): Sumi and Ai', short: 'Winter', a: '#1C1C1C', b: '#165E83' }
  };
  function setSeason(key, save) {
    if (!SEASONS[key]) key = 'everyday';
    if (key === 'everyday') delete root.dataset.season; else root.dataset.season = key;
    $$('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === key)));
    $$('[data-season-name]').forEach(el => { el.textContent = SEASONS[key].name; });
    $$('[data-season-short]').forEach(el => { el.textContent = SEASONS[key].short; });
    if (save) { try { localStorage.setItem('tomoni-season', key); } catch (_) {} }
  }
  $$('.picker').forEach(p => {
    p.innerHTML = Object.entries(SEASONS).map(([k, s]) =>
      `<button type="button" data-set="${k}" style="--a:${s.a};--b:${s.b}" aria-label="${s.name}" title="${s.name}"></button>`).join('');
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-set]');
    if (b) setSeason(b.dataset.set, true);
  });
  setSeason(root.dataset.season || 'everyday');

  /* ---------- Header ---------- */
  const hdr = $('.hdr');
  const onScrollHdr = () => hdr && hdr.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScrollHdr, { passive: true }); onScrollHdr();
  const menuBtn = $('.menu-btn'), nav = $('.nav');
  if (menuBtn) menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    io.unobserve(en.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv, .steps, .seigaiha, .rules').forEach(el => io.observe(el));
  $$('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--i', i); io.observe(c); }));

  /* ---------- Steps: the trace lights each step in turn ---------- */
  const stepIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const steps = $$('.step', en.target), tr = $('.trace', en.target);
    if (tr) tr.style.setProperty('--p', 1);
    steps.forEach((s, i) => setTimeout(() => s.classList.add('lit'), reduce ? 0 : 250 + i * 420));
    stepIO.unobserve(en.target);
  }), { threshold: .35 });
  $$('.steps').forEach(s => stepIO.observe(s));

  /* ---------- Circuit seigaiha: copper-trace waves, one LED left on ---------- */
  $$('.seigaiha').forEach(band => {
    const svg = $('svg.waves', band);
    function draw() {
      const W = band.clientWidth, H = band.clientHeight;
      const r = W < 600 ? 34 : 48, rows = Math.ceil(H / (r / 2)) + 2, cols = Math.ceil(W / (2 * r)) + 2;
      let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      let out = '';
      for (let j = 0; j < rows; j++) {
        const cy = j * r / 2, off = j % 2 ? r : 0;
        for (let i = -1; i < cols; i++) {
          const cx = i * 2 * r + off;
          const arcs = [1, .72, .44].map(k => {
            const R = r * k;
            return `M${(cx - R).toFixed(1)} ${cy}A${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${(cx + R).toFixed(1)} ${cy}`;
          }).join('');
          const d = (reduce ? 0 : (j * .05 + rnd() * .5)).toFixed(2);
          out += `<path pathLength="1" d="${arcs}L${cx - r} ${cy}Z" style="--d:${d}s"/>`;
          if (rnd() < .035) out += `<circle class="led" cx="${(cx - r * .72).toFixed(1)}" cy="${(cy - 2).toFixed(1)}" r="5" style="--d:${(1.4 + rnd() * 1.5).toFixed(2)}s"/>`;
        }
      }
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = out;
    }
    const ro = new ResizeObserver(draw); ro.observe(band);
  });

  /* ---------- Rules band: stagger the dots ---------- */
  $$('.rules li').forEach((li, i) => li.style.setProperty('--i', i));

  const TB = window.TomoniBoards;

  /* ---------- Home hero: the ESP32 breathes apart and back ---------- */
  const heroScene = $('#hero-scene');
  if (heroScene && TB) {
    const ctl = TB.mount(heroScene, 'esp32', { rz: -34, pad: .9, padY: .86 });
    const label = $('#hero-state');
    if (reduce) { ctl.set(.75); if (label) label.textContent = 'Exploded view'; }
    else {
      let t0 = performance.now(), visible = true;
      new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(heroScene);
      const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
      (function loop(now) {
        if (visible) {
          const cyc = ((now - t0) / 7000) % 1;            // 7 s: hold, open, hold, close
          let v = cyc < .12 ? 0 : cyc < .42 ? ease((cyc - .12) / .3) : cyc < .72 ? 1 : cyc < 1 ? 1 - ease((cyc - .72) / .28) : 0;
          ctl.set(v);
          if (label) label.textContent = v > .9 ? 'Exploded view' : v < .05 ? 'Assembled' : 'Taking it apart';
        }
        requestAnimationFrame(loop);
      })(t0);
    }
  }

  /* ---------- Board teaser cards: hover or focus to explode ---------- */
  $$('.board-card').forEach(card => {
    const sc = $('.scene', card); if (!sc || !TB) return;
    const ctl = TB.mount(sc, sc.dataset.board, { drag: false, pad: .82, padY: .8, rz: -30 });
    let target = 0, cur = 0, raf = 0;
    const tick = () => {
      cur += (target - cur) * .12;
      if (Math.abs(target - cur) < .002) cur = target;
      ctl.set(cur);
      raf = cur === target ? 0 : requestAnimationFrame(tick);
    };
    const go = v => { target = v; if (reduce) { cur = v; ctl.set(v); return; } if (!raf) raf = requestAnimationFrame(tick); };
    card.addEventListener('pointerenter', () => go(1));
    card.addEventListener('pointerleave', () => go(0));
    card.addEventListener('focusin', () => go(1));
    card.addEventListener('focusout', () => go(0));
    // Phones have no hover: open each one as it scrolls into the middle of the screen.
    if (matchMedia('(hover: none)').matches) {
      new IntersectionObserver(e => go(e[0].isIntersecting ? 1 : 0), { rootMargin: '-35% 0px -35% 0px' }).observe(card);
    }
  });

  /* ---------- Boards page: scroll-driven exploded views ---------- */
  const sections = $$('.explode');
  if (sections.length && TB) {
    const mq = matchMedia('(max-width: 900px)');
    const items = sections.map(sec => {
      const sc = $('.scene', sec), key = sec.dataset.board;
      const ctl = TB.mount(sc, key, { rz: -36 });
      const B = ctl.board, n = B.layers.length;
      const list = $('.parts', sec);
      // List runs top layer first, to match the stack on screen.
      list.innerHTML = B.layers.map((L, i) => ({ L, i })).reverse().map(({ L, i }, k) =>
        `<li data-i="${i}" tabindex="0"><span class="n">${k + 1}</span><b>${L.name}</b><span class="spec">${L.spec}</span><span class="desc">${L.desc}</span></li>`).join('');
      const lis = $$('li', list);
      const bar = $('.progress', sec);
      const it = { sec, ctl, n, lis, bar, manual: null, mt: null };
      const pick = i => {
        it.manual = i;
        lis.forEach(li => li.classList.toggle('on', +li.dataset.i === i));
        ctl.focus(i);
      };
      lis.forEach(li => {
        li.addEventListener('mouseenter', () => pick(+li.dataset.i));
        li.addEventListener('focus', () => pick(+li.dataset.i));
        li.addEventListener('click', () => { if (it.mt === null) it.mt = 1; ctl.set(Math.max(ctl.t, 1)); pick(+li.dataset.i); });
      });
      list.addEventListener('mouseleave', () => { it.manual = null; update(); });
      $$('[data-act]', sec).forEach(b => b.addEventListener('click', () => {
        const act = b.dataset.act;
        it.mt = act === 'open' ? 1 : act === 'close' ? 0 : null;
        it.manual = null;
        animateTo(it, it.mt ?? progressT(it).t);
      }));
      return it;
    });

    function progressT(it) {
      const r = it.sec.getBoundingClientRect();
      const span = Math.max(1, r.height - innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / span));
      const e = Math.max(0, Math.min(1, (p - .04) / .4));
      const t = e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2;
      const k = p < .5 ? null : Math.min(it.n - 1, Math.floor((p - .5) / .48 * it.n));
      return { p, t, k };
    }
    function animateTo(it, v) {
      const from = it.ctl.t, t0 = performance.now(), dur = reduce ? 1 : 700;
      (function step(now) {
        const x = Math.min(1, (now - t0) / dur), e = 1 - (1 - x) ** 3;
        it.ctl.set(from + (v - from) * e);
        if (x < 1) requestAnimationFrame(step);
      })(t0);
    }
    function update() {
      items.forEach(it => {
        if (mq.matches) {
          // Phones: no long scroll. Explode when the board is on screen; tap the list to focus parts.
          if (it.bar) it.bar.style.setProperty('--p', it.ctl.t);
          return;
        }
        const { p, t, k } = progressT(it);
        if (it.mt === null) it.ctl.set(t);
        if (it.bar) it.bar.style.setProperty('--p', p.toFixed(3));
        if (it.manual === null) {
          // Highlight layers from the top down as you keep scrolling.
          const layerIdx = k === null ? null : it.n - 1 - k;
          it.lis.forEach(li => li.classList.toggle('on', +li.dataset.i === layerIdx));
          it.ctl.focus(layerIdx);
        }
      });
    }
    let ticking = false;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
    addEventListener('resize', update);
    mq.addEventListener?.('change', update);
    items.forEach(it => new IntersectionObserver(e => {
      if (!mq.matches || it.mt !== null) return;
      animateTo(it, e[0].isIntersecting ? 1 : 0);
    }, { threshold: .55 }).observe($('.scene', it.sec)));
    update();
  }

  /* ---------- Boards page: "which board?" helper ---------- */
  const helper = $('#helper');
  if (helper) {
    const NEEDS = {
      wifi: { esp32: 3, pi: 2, uno: -2 },
      first: { uno: 3, esp32: 2, pi: 0 },
      camera: { pi: 4, esp32: 1, uno: -3 },
      battery: { esp32: 3, uno: 1, pi: -2 },
      buttons: { uno: 3, esp32: 2, pi: 1 },
      voice: { pi: 4, esp32: 1, uno: -2 },
      screen: { pi: 3, esp32: 1, uno: 0 }
    };
    const PICK = {
      esp32: ['Grab an ESP32-S3.', 'It has Wi-Fi built in, sips power, and costs about $15. Drawer A, the blue ones.', 'BENCH 04 · ESP32-S3 · GPIO 2 ● LED'],
      uno: ['Grab an Arduino Uno.', 'It\'s the sturdiest board in the room. Wires push straight into the headers, and pin 13 already has an LED on it. Drawer B.', 'BENCH 07 · UNO R3 · PIN 13 ● L'],
      pi: ['Grab a Raspberry Pi 5.', 'You\'re building a small computer, not a gadget. It runs Python, talks to a camera, and can listen and speak. Ask at the front desk.', 'BENCH 02 · PI 5 · CAM0 · GPIO 17']
    };
    const out = $('#helper-out');
    const btns = $$('.need', helper);
    function run() {
      const on = btns.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.need);
      if (!on.length) {
        out.innerHTML = `<span class="c">// AI HELPER, FIRST SCREEN</span><div class="pick">What are you trying to make?</div><div class="why">Pick what your idea needs and the laptop will suggest a board. "A light that turns on when the dog's at the door" is plenty.</div><span><span class="caret"></span></span>`;
        return;
      }
      const score = { esp32: 0, uno: 0, pi: 0 };
      on.forEach(k => Object.entries(NEEDS[k]).forEach(([b, v]) => { score[b] += v; }));
      const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
      const [h, w, m] = PICK[best];
      out.innerHTML = `<span class="c">// ${on.length} need${on.length > 1 ? 's' : ''} · suggestion</span><div class="pick">${h}</div><div class="why">${w}</div><span class="y">${m}</span>`;
    }
    btns.forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); run(); }));
    run();
  }

  /* ---------- Builds page: filters ---------- */
  const fil = $('#filters');
  if (fil) {
    const cards = $$('.proj');
    const btns = $$('.filter', fil);
    btns.forEach(b => {
      const f = b.dataset.f;
      const c = f === 'all' ? cards.length : cards.filter(p => p.dataset.tags.includes(f)).length;
      b.insertAdjacentHTML('beforeend', `<span class="c">${c}</span>`);
      b.addEventListener('click', () => {
        btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        cards.forEach(p => p.classList.toggle('out', f !== 'all' && !p.dataset.tags.includes(f)));
      });
    });
  }

  /* ---------- Builds page: Blink, line by line ---------- */
  const code = $('#blink-code');
  if (code) {
    const lines = $$('.ln', code);
    const glow = $$('.glow');
    const state = $('#led-state');
    const speed = $('#speed');
    const loopLines = [8, 9, 10, 11];  // inside loop()
    let k = 0, on = false;
    function step() {
      const ln = loopLines[k];
      lines.forEach((l, i) => l.classList.toggle('run', i === ln));
      if (ln === 8) on = true;
      if (ln === 10) on = false;
      glow.forEach(g => { g.style.opacity = on ? 1 : 0; });
      if (state) state.textContent = on ? 'HIGH' : 'LOW';
      k = (k + 1) % loopLines.length;
      const ms = +(speed?.value || 500);
      setTimeout(step, ln === 9 || ln === 11 ? ms : 160);
    }
    if (reduce) { glow.forEach(g => { g.style.opacity = 1; }); } else step();
    speed?.addEventListener('input', () => { $('#speed-v').textContent = speed.value + ' ms'; $$('.ms', code).forEach(m => { m.textContent = speed.value; }); });
  }

  /* ---------- Visit page: save a bench ---------- */
  const form = $('#bench-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form);
      const name = (d.get('name') || '').toString().trim();
      if (!name) { $('#f-name').focus(); return; }
      const esc = s => s.toString().replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const done = $('#bench-done');
      done.innerHTML = `<p class="eyebrow">Bench request</p><h3>Thanks, ${esc(name.split(' ')[0])}. It worked.</h3>
        <p>${esc(d.get('night'))}, ${esc(d.get('who'))}. ${d.get('idea') ? `You want to make: “${esc(d.get('idea'))}”. ` : ''}We'll have the parts out.</p>
        <p class="mono" style="font-size:13px;color:var(--muted)">Iron's hot at 6. Shoes can stay on.</p>
        <button class="btn btn-line" type="button" id="bench-again">Change something</button>`;
      form.hidden = true; done.hidden = false;
      $('#bench-again').addEventListener('click', () => { form.hidden = false; done.hidden = true; $('#f-name').focus(); });
      done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
}
