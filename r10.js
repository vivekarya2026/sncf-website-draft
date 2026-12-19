/* Round 10 motion. Plain tokens, one engine per job.
   1 marquee engine (partners, posts)  2 Heal Enrich Empower pinned group  3 philosophy frame  4 closing card scene
   Reduced motion: nothing moves, every state is shown as laid out in CSS. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. marquee engine ---------- */
  var rows = $$('[data-marquee]');
  if (rows.length) {
    root.classList.add('mq-live');
    var lastY = window.scrollY, boost = 0, running = [];
    var prep = function () {
      rows.forEach(function (row) {
        var track = row.querySelector('.mq-track'), set = row.querySelector('.mq-set');
        $$('.mq-set[data-clone]', track).forEach(function (c) { c.remove(); });
        var w = set.getBoundingClientRect().width || 1;
        var need = Math.ceil((row.clientWidth * 1.2) / w) + 1;
        for (var i = 0; i < need; i++) {
          var c = set.cloneNode(true); c.setAttribute('data-clone', ''); c.setAttribute('aria-hidden', 'true');
          $$('iframe', c).forEach(function (f) { f.setAttribute('tabindex', '-1'); });
          $$('a,button', c).forEach(function (f) { f.setAttribute('tabindex', '-1'); });
          track.appendChild(c);
        }
        var st = row.__mq || (row.__mq = { x: 0, hover: false, vis: true });
        st.w = w; st.dir = row.getAttribute('data-dir') === '-1' ? -1 : 1; st.speed = parseFloat(row.getAttribute('data-speed')) || 50; st.track = track;
        if (st.dir === -1 && !st.started) { st.x = -w; st.started = true; }
        if (running.indexOf(row) < 0) running.push(row);
      });
    };
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.target.__mq) e.target.__mq.vis = e.isIntersecting; }); }, { rootMargin: '200px' }) : null;
    prep();
    rows.forEach(function (row) {
      var st = row.__mq;
      row.addEventListener('pointerenter', function () { st.hover = true; });
      row.addEventListener('pointerleave', function () { st.hover = false; });
      row.addEventListener('focusin', function () { st.hover = true; });
      row.addEventListener('focusout', function () { st.hover = false; });
      if (io) io.observe(row);
    });
    var cur = 1, t0 = performance.now();
    var frame = function (t) {
      var dt = Math.min(64, t - t0) / 1000; t0 = t;
      var y = window.scrollY, v = (y - lastY) / Math.max(dt, 0.001); lastY = y;
      boost += (Math.max(-5, Math.min(6, v / 380)) - boost) * Math.min(1, dt * 8);
      rows.forEach(function (row) {
        var st = row.__mq; if (!st || !st.vis) return;
        var target = (st.hover || (root.classList.contains('motion-paused') && row.closest('#top'))) ? 0 : (1 + boost) * (row.closest('#top') ? (1 - (window.sncfFlowHold || 0)) : 1);
        st.k = (st.k === undefined ? 1 : st.k); st.k += (target - st.k) * Math.min(1, dt * 6);
        st.x -= st.dir * st.k * st.speed * dt;
        while (st.x <= -st.w) st.x += st.w;
        while (st.x > 0) st.x -= st.w;
        st.track.style.transform = 'translate3d(' + st.x.toFixed(2) + 'px,0,0)';
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    var rzT; window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(prep, 200); });
    window.addEventListener('load', function () { setTimeout(prep, 300); });
  }


  /* ---------- hero film: the Foundation's own YouTube film, muted, in the centre card. One button holds the film and the photo row. ---------- */
  (function () {
    var vid = document.querySelector('.hc3-vid'), btn = document.querySelector('.motion-toggle'), hero = document.getElementById('top');
    if (!vid || !btn || !hero || window.innerWidth < 768 || (navigator.connection && navigator.connection.saveData)) return;
    var id = vid.getAttribute('data-yt'), f = null, paused = false;
    var cmd = function (fn, args) { if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: args || [] }), '*'); };
    var start = function () {
      f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&loop=1&playlist=' + id + '&controls=0&rel=0&modestbranding=1&playsinline=1&disablekb=1&iv_load_policy=3&enablejsapi=1';
      f.title = 'Film from the Sant Nirankari Charitable Foundation'; f.allow = 'autoplay; encrypted-media'; f.setAttribute('tabindex', '-1'); f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      f.addEventListener('load', function () {
        /* ask the player to report its state, so the film can loop without a playlist (a playlist adds skip buttons) */
        [0, 800, 2000].forEach(function (t) { setTimeout(function () { if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); }, t); });
        setTimeout(function () { vid.classList.add('is-on'); }, 900); btn.hidden = false;
      });
      window.addEventListener('message', function (e) {
        if (!f || e.source !== f.contentWindow) return;
        var d; try { d = JSON.parse(e.data); } catch (x) { return; }
        var ended = (d.event === 'onStateChange' && d.info === 0) || (d.event === 'infoDelivery' && d.info && d.info.playerState === 0);
        if (ended) { cmd('seekTo', [0, true]); cmd('playVideo'); }
      });
      vid.appendChild(f);
    };
    var go = function () { setTimeout(start, 500); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    btn.addEventListener('click', function () {
      paused = !paused; root.classList.toggle('motion-paused', paused);
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      btn.setAttribute('aria-label', paused ? 'Play the hero film and photo row' : 'Pause the hero film and photo row');
      cmd(paused ? 'pauseVideo' : 'playVideo');
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? (paused || cmd('playVideo')) : cmd('pauseVideo'); }, { threshold: 0.05 }).observe(hero);
  })();

  var G = window.gsap, ST = window.ScrollTrigger;
  if (!G || !ST) return;
  var mm = G.matchMedia();

  /* Pins push the page down, so they must measure in page order: hero (3), this group (2), philosophy (1). */

  /* ---------- 2. Heal, Enrich, Empower: one pinned group ---------- */
  mm.add('(min-width: 900px)', function () {
    var stack = document.getElementById('panels'); if (!stack) return;
    var cards = G.utils.toArray('.scard', stack); if (cards.length < 3) return;
    root.classList.add('stack-live');
    var h = function () { return window.innerHeight + 40; };
    G.set(cards.slice(1), { y: h });
    var tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stack, start: 'top 104px', end: function () { return '+=' + Math.round(window.innerHeight * 1.5); }, pin: true, scrub: 0.6, anticipatePin: 1, refreshPriority: 2, invalidateOnRefresh: true } });
    /* each band slides up over the one before it, which sinks back a little */
    tl.to(cards[1], { y: 0, duration: 1 }).to(cards[0], { scale: 0.95, duration: 1 }, '<').to(cards[2], { y: 0, duration: 1 }, '>').to(cards[1], { scale: 0.95, duration: 1 }, '<').to({}, { duration: 0.35 });
    ST.refresh();
    return function () { root.classList.remove('stack-live'); G.set(cards, { clearProps: 'all' }); };
  });

  /* ---------- 3. philosophy: frame opens out of the page, closes back at the end ---------- */
  mm.add('(min-width: 768px)', function () {
    var sec = document.getElementById('why-sewa'); if (!sec) return;
    var frame = sec.querySelector('.why-frame'), inner = sec.querySelector('.why-in'); if (!frame) return;
    var clip = function (k) { var a = (k * 14).toFixed(2), b = (k * 6).toFixed(2); return 'inset(' + a + '% ' + b + '% ' + a + '% ' + b + '% round ' + (k * 34).toFixed(1) + 'px)'; };
    var enterK = 1, exitK = 0;
    var apply = function () { var k = Math.max(enterK, exitK); frame.style.clipPath = clip(k); frame.style.webkitClipPath = clip(k); if (inner) inner.style.opacity = String(Math.max(0, 1 - Math.max(enterK * 1.2, exitK * 1.6))); };
    apply();
    var a = ST.create({ trigger: sec, start: 'top 95%', end: 'top top', scrub: true, onUpdate: function (s) { enterK = 1 - s.progress; apply(); } });
    var b = ST.create({ trigger: sec, start: 'top top', end: '+=120%', onUpdate: function (s) { exitK = Math.max(0, (s.progress - 0.82) / 0.18); apply(); } });
    return function () { a.kill(); b.kill(); frame.style.clipPath = ''; frame.style.webkitClipPath = ''; if (inner) inner.style.opacity = ''; };
  });

  /* ---------- 4. closing card: sticky scene, two pairs of cards arrive on scroll ---------- */
  mm.add('(min-width: 1100px)', function () {
    var track = document.querySelector('.cta2-track'); if (!track) return;
    var one = function (sel) { return track.querySelector(sel); };
    var A = [[one('.jc-lt'), -88, -72], [one('.jc-rb'), 86, 72]], B = [[one('.jc-rt'), 78, -72], [one('.jc-lb'), -84, 72]];
    root.classList.add('cta-live');
    var TIMING = { pairA: [0, 0.36], pairB: [0.36, 0.84], hold: 0.16 };
    var tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: track, start: 'top 83%', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
    A.forEach(function (c) { tl.fromTo(c[0], { autoAlpha: 0, x: c[1], y: c[2] }, { autoAlpha: 1, x: 0, y: 0, duration: TIMING.pairA[1] - TIMING.pairA[0] }, TIMING.pairA[0]); });
    B.forEach(function (c) { tl.fromTo(c[0], { autoAlpha: 0, x: c[1], y: c[2] }, { autoAlpha: 1, x: 0, y: 0, duration: TIMING.pairB[1] - TIMING.pairB[0] }, TIMING.pairB[0]); });
    tl.to({}, { duration: TIMING.hold });
    ST.refresh();
    return function () { root.classList.remove('cta-live'); G.set(track.querySelectorAll('.jc'), { clearProps: 'all' }); };
  });

  /* layout changes after app.js built its pins (marquee, pinned groups), so measure again */
  ST.refresh();
  window.addEventListener('load', function () {
    setTimeout(function () {
      ST.refresh();
      /* self check: a pin that starts before the one above it overlaps the previous section (the Heal band bug) */
      var s = ST.getAll().filter(function (t) { return t.pin; }).map(function (t) { return t.start; });
      if (s.some(function (v, i) { return i && v < s[i - 1]; })) console.warn('SNCF: pinned sections are out of page order', s);
    }, 400);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
