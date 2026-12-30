(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CATS = Object.fromEntries('beauty fashion food ai hotels property cars motion events story photo'.split(' ').map(c => [c, 1]));
  const films = JSON.parse($('#films').textContent);

  // menu
  const pill = $('.pill'), burger = $('.burger');
  const menu = o => { pill.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.onclick = () => menu(!pill.classList.contains('open'));
  $$('.pill nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && menu(false));

  // videos load just before they are needed and play only on screen
  const load = v => { if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); } };
  const seen = new Set(), dlg = $('#player');
  const sync = v => { if (seen.has(v) && !dlg.open && !document.hidden && !still) { load(v); v.play().catch(() => {}); } else v.pause(); };
  const vids = $$('main video');
  const play = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); sync(e.target); }), { threshold: .3 });
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !still) { e.target.preload = 'auto'; load(e.target); near.unobserve(e.target); } }), { rootMargin: '70% 0px' });
  vids.forEach(v => { play.observe(v); near.observe(v); });
  document.addEventListener('visibilitychange', () => vids.forEach(sync));

  // light around the vertical films: the film itself, 48 pixels wide and blurred
  const glow = $$('.film, .stick').map(s => [$('canvas', s), $('video', s)]).filter(x => x[0]);
  const paint = (c, src, w, h) => { const x = c.getContext('2d'), k = Math.max(48 / w, 27 / h); x.drawImage(src, (48 - w * k) / 2, (27 - h * k) / 2, w * k, h * k); };
  glow.forEach(([c, v]) => { const i = new Image(); i.onload = () => paint(c, i, i.width, i.height); i.src = v.poster; });
  if (!still) setInterval(() => glow.forEach(([c, v]) => { if (seen.has(v) && !v.paused && v.readyState > 1) paint(c, v, v.videoWidth, v.videoHeight); }), 90);

  // player with sound
  const pv = $('video', dlg);
  const open = id => {
    const f = films[id] || { t: 'Showreel', d: '', r: '' };
    dlg.classList.toggle('w', !!f.w);
    $('h3', dlg).textContent = f.t; $('p', dlg).textContent = f.d; $('small', dlg).textContent = f.r;
    pv.poster = 'media/b/' + id + '.jpg'; pv.src = id === 'showreel' ? 'showreel.mp4' : 'media/' + id + '.mp4';
    dlg.showModal(); document.documentElement.style.overflow = 'hidden'; vids.forEach(sync); pv.play().catch(() => {});
  };
  $$('[data-play]').forEach(b => b.addEventListener('click', () => open(b.dataset.play)));
  $('.x', dlg).onclick = () => dlg.close();
  dlg.addEventListener('click', e => e.target === dlg && dlg.close());
  dlg.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); document.documentElement.style.overflow = ''; vids.forEach(sync); });

  // showreel opens with the scroll
  const reel = $('.reel');
  if (reel) {
    const st = $('.stick', reel), draw = () => {
      const r = reel.getBoundingClientRect(), W = innerWidth, H = st.clientHeight, small = W < 821;
      let p = still ? 1 : Math.min(1, Math.max(0, -r.top / ((r.height - H) * .8))); p = p * p * (3 - 2 * p);
      const a = small ? 120 : 210, b = small ? 44 : 68, w = small ? W : Math.min(W, H * 9 / 16);
      st.style.setProperty('--p', p.toFixed(4)); st.style.setProperty('--w', a + (w - a) * p + 'px'); st.style.setProperty('--h', b + (H - b) * p + 'px');
    };
    addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true }); addEventListener('resize', draw); draw();
  }

  // numbers count up once
  const fmt = n => n.toLocaleString(document.documentElement.lang === 'fr' ? 'fr-FR' : 'en-US');
  if (!still) {
    const c = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; c.unobserve(e.target);
      const b = e.target, n = +b.dataset.n, t0 = performance.now();
      const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1500)); b.textContent = b.dataset.p + fmt(Math.round(n * (1 - (1 - k) ** 3))) + b.dataset.u; k < 1 && requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    $$('.nums b').forEach(b => c.observe(b));
  }

  // snap from film to film only while inside the films
  const strip = $('.films');
  if (strip && !still) new IntersectionObserver(es => { document.documentElement.style.scrollSnapType = es[0].isIntersecting ? 'y proximity' : ''; }, { rootMargin: '-50% 0px -50% 0px' }).observe(strip);

  // filters
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.grid li').forEach(li => { li.hidden = !!b.dataset.c && li.dataset.c !== b.dataset.c; });
    const top = $('.filters').offsetTop; if (scrollY > top) scrollTo({ top, behavior: 'instant' });
  }));
  // links already sent by email point to #beauty, #food...
  const want = location.hash.slice(1), hit = $('.filters button[data-c="' + CSS.escape(want) + '"]');
  if (want && hit) hit.click();
  else if (want && !document.getElementById(want) && Object.keys(CATS).includes(want)) location.replace($('.all .red').getAttribute('href') + '#' + want);
})();
