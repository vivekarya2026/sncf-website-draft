/* SNCF Variant R3. One engine: GSAP 3.13 (ScrollTrigger, Flip, SplitText), vendored in js/.
   Start states live here, never in CSS, so no JS or reduced motion shows every final state. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasG = typeof window.gsap !== 'undefined';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = hasG ? window.gsap : null;
  if (hasG) {
    try { G.registerPlugin(window.ScrollTrigger, window.Flip, window.SplitText); } catch (e) {}
    G.defaults({ ease: 'power3.out', duration: 0.9 });
    if (window.ScrollTrigger) window.ScrollTrigger.config({ ignoreMobileResize: true });
  }

  /* ---------- text size (A+) ---------- */
  function applySize(large, store) {
    root.classList.toggle('text-lg', large);
    $$('.size-btn').forEach(function (b) { b.setAttribute('aria-pressed', large ? 'true' : 'false'); });
    if (store) { try { localStorage.setItem('sncf-text', large ? 'large' : 'normal'); } catch (e) {} }
    if (hasG && window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  applySize(root.classList.contains('text-lg'), false);
  $$('.size-btn').forEach(function (b) {
    b.addEventListener('click', function () { applySize(!root.classList.contains('text-lg'), true); });
  });

  /* ---------- language button (Hindi not built yet) ---------- */
  $$('.lang').forEach(function (b) {
    b.addEventListener('click', function () {
      var note = b.parentNode.querySelector('.lang-note');
      if (!note) return;
      note.textContent = '[Hindi version to come]';
      clearTimeout(note._t);
      note._t = setTimeout(function () { note.textContent = ''; }, 3500);
    });
  });

  /* ---------- menu panel ---------- */
  var menuBtn = $('#menu-btn'), menuPanel = $('#menu-panel'), menuClose = $('#menu-close');
  var menuOpen = false;
  function setMenu(open) {
    if (!menuPanel || open === menuOpen) return;
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    var links = $$('.menu-links li, .menu-contribute, .menu-ext, .menu-size', menuPanel);
    if (open) {
      menuPanel.hidden = false;
      document.body.style.overflow = 'hidden';
      if (hasG && !reduce) {
        G.fromTo(menuPanel, { yPercent: -100 }, { yPercent: 0, duration: 0.45 });
        G.fromTo(links, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.04, delay: 0.15, overwrite: true });
      }
      (menuClose || menuPanel).focus();
    } else {
      document.body.style.overflow = '';
      var done = function () { menuPanel.hidden = true; if (hasG) G.set(menuPanel, { clearProps: 'transform' }); };
      if (hasG && !reduce) G.to(menuPanel, { yPercent: -100, duration: 0.35, ease: 'power2.in', onComplete: done }); else done();
      menuBtn.focus();
    }
  }
  if (menuBtn && menuPanel) {
    menuBtn.addEventListener('click', function () { setMenu(!menuOpen); });
    if (menuClose) menuClose.addEventListener('click', function () { setMenu(false); });
    $$('a', menuPanel).forEach(function (a) { a.addEventListener('click', function () { if (menuOpen) { menuOpen = true; document.body.style.overflow = ''; menuPanel.hidden = true; menuOpen = false; menuBtn.setAttribute('aria-expanded', 'false'); } }); });
    document.addEventListener('keydown', function (e) {
      if (!menuOpen) return;
      if (e.key === 'Escape') setMenu(false);
      if (e.key === 'Tab') {
        var f = $$('a[href], button:not([disabled])', menuPanel).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (m) { if (m.matches && menuOpen) setMenu(false); });
  }

  /* ---------- tabs: pillars ---------- */
  var tabsEl = $('#pillar-tabs');
  var tabBtns = tabsEl ? $$('[role="tab"]', tabsEl) : [];
  var panels = tabBtns.map(function (b) { return document.getElementById(b.getAttribute('aria-controls')); });
  var tabInd = tabsEl ? $('.tab-ind', tabsEl) : null;
  var curTab = 0;
  function tabInit() {
    if (!tabBtns.length) return;
    panels.forEach(function (p, i) { if (i !== 0) p.hidden = true; });
    if (tabInd) {
      tabBtns[0].appendChild(tabInd);
      tabInd.style.cssText = 'top:0;bottom:0;left:0;width:100%;z-index:-1';
      tabBtns.forEach(function (b) { b.style.zIndex = '1'; });
    }
    tabBtns.forEach(function (b, i) {
      b.addEventListener('click', function () { selectTab(i, false); });
      b.addEventListener('keydown', function (e) {
        var n = i;
        if (e.key === 'ArrowRight') n = (i + 1) % tabBtns.length;
        else if (e.key === 'ArrowLeft') n = (i + tabBtns.length - 1) % tabBtns.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabBtns.length - 1;
        else return;
        e.preventDefault(); selectTab(n, true);
      });
    });
  }
  function selectTab(n, focus) {
    if (n === curTab) { if (focus) tabBtns[n].focus(); return; }
    var oldP = panels[curTab], newP = panels[n];
    tabBtns.forEach(function (b, i) { b.setAttribute('aria-selected', i === n ? 'true' : 'false'); b.tabIndex = i === n ? 0 : -1; });
    if (focus) tabBtns[n].focus();
    var animate = hasG && !reduce;
    if (tabInd) {
      if (animate && window.Flip) {
        var st = window.Flip.getState(tabInd);
        tabBtns[n].appendChild(tabInd);
        window.Flip.from(st, { duration: 0.5, ease: 'power3.inOut' });
      } else tabBtns[n].appendChild(tabInd);
    }
    curTab = n;
    if (!animate) { oldP.hidden = true; newP.hidden = false; return; }
    G.killTweensOf([oldP, newP]);
    G.to(oldP, { autoAlpha: 0, duration: 0.25, onComplete: function () { oldP.hidden = true; G.set(oldP, { clearProps: 'opacity,visibility' }); } });
    newP.hidden = false;
    var photo = $('.panel-photo', newP), kids = $$('.panel-text > *', newP);
    G.fromTo(newP, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, clearProps: 'opacity,visibility' });
    if (photo) G.fromTo(photo, { clipPath: 'inset(0 0 0 100% round 20px)' }, { clipPath: 'inset(0 0 0 0% round 20px)', duration: 0.7, ease: 'power3.inOut', clearProps: 'clipPath' });
    G.fromTo(kids, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, delay: 0.2, clearProps: 'transform,opacity,visibility' });
  }
  tabInit();

  /* ---------- Guiding Force ---------- */
  var gfList = $('#gf-list');
  if (gfList) {
    var rows = $$('.gf-row', gfList), imgs = $$('#gf-tile .gf-img');
    var nameEl = $('#gf-name'), metaEl = $('#gf-meta'), lineEl = $('#gf-line'), tagEl = $('#gf-tag'), capEl = $('#gf-caption');
    var gfCur = rows.reduce(function (a, r, i) { return r.classList.contains('is-active') ? i : a; }, -1);
    if (gfCur < 0) {
      var act = imgs.filter(function (i) { return i.classList.contains('is-active'); })[0];
      gfCur = act ? parseInt(act.getAttribute('data-n'), 10) - 1 : rows.length - 1;
    }
    var bar = document.createElement('span'); bar.className = 'gf-bar'; bar.setAttribute('aria-hidden', 'true');
    function gfMark() {
      rows.forEach(function (r, i) { r.classList.toggle('is-active', i === gfCur); if (i === gfCur) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
      rows[gfCur].appendChild(bar);
    }
    gfMark();
    function gfShow(i, userDriven) {
      if (i === gfCur) return;
      var r = rows[i], animate = hasG && !reduce;
      var old = imgs[gfCur], nu = imgs[i];
      if (animate && window.Flip) var st = window.Flip.getState(bar);
      gfCur = i; gfMark();
      if (animate && window.Flip) window.Flip.from(st, { duration: 0.45, ease: 'power2.inOut' });
      imgs.forEach(function (im, k) { if (im !== old && im !== nu) { if (animate) G.killTweensOf(im); im.classList.remove('is-active'); if (animate) G.set(im, { clearProps: 'opacity,visibility' }); } });
      nu.classList.add('is-active');
      if (animate) {
        G.killTweensOf([old, nu]);
        G.fromTo(nu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'power1.out', clearProps: 'opacity,visibility' });
        G.to(old, { autoAlpha: 0, duration: 0.3, ease: 'power1.out', onComplete: function () { old.classList.remove('is-active'); G.set(old, { clearProps: 'opacity,visibility' }); } });
        G.fromTo([nameEl, metaEl, lineEl].filter(Boolean), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.04, clearProps: 'transform,opacity,visibility' });
      } else old.classList.remove('is-active');
      nameEl.textContent = r.getAttribute('data-name');
      metaEl.textContent = r.getAttribute('data-meta');
      if (lineEl) lineEl.textContent = r.getAttribute('data-line');
      if (tagEl) tagEl.hidden = r.getAttribute('data-native') !== '1';
    }
    if (tagEl) tagEl.hidden = rows[gfCur].getAttribute('data-native') !== '1';
    var hoverT;
    rows.forEach(function (r, i) {
      r.addEventListener('click', function (e) { if (i !== gfCur) { e.preventDefault(); gfShow(i, true); } });
      r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; clearTimeout(hoverT); hoverT = setTimeout(function () { gfShow(i); }, 150); });
      r.addEventListener('pointerleave', function () { clearTimeout(hoverT); });
      r.addEventListener('focus', function () { gfShow(i); });
    });
  }

  /* ---------- transparency: sticky photo follows the row ---------- */
  var pfItems = $$('#proof-frame .pf-item'), proofRows = $$('#proof-list .proof-row');
  var pfCur = 0;
  function pfShow(n) {
    if (!pfItems.length || n === pfCur || !pfItems[n]) return;
    var old = pfItems[pfCur], nu = pfItems[n]; pfCur = n;
    nu.classList.add('is-active');
    if (hasG && !reduce) {
      G.killTweensOf([old, nu]);
      G.fromTo(nu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power1.out', clearProps: 'opacity,visibility' });
      G.to(old, { autoAlpha: 0, duration: 0.4, ease: 'power1.out', onComplete: function () { old.classList.remove('is-active'); G.set(old, { clearProps: 'opacity,visibility' }); } });
    } else old.classList.remove('is-active');
    pfItems.forEach(function (it) { if (it !== old && it !== nu) it.classList.remove('is-active'); });
  }
  if (pfItems.length) {
    if (!pfItems.some(function (i) { return i.classList.contains('is-active'); })) pfItems[0].classList.add('is-active');
    proofRows.forEach(function (r) {
      var n = parseInt(r.getAttribute('data-n'), 10);
      r.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') pfShow(n); });
      r.addEventListener('focus', function () { pfShow(n); });
    });
  }

  /* ---------- drag carousels ---------- */
  $$('[data-carousel]').forEach(function (car) {
    var vp = $('.drag-viewport', car), track = $('.drag-track', car);
    var prev = $('[data-prev]', car), next = $('[data-next]', car);
    if (!vp || !track) return;
    var cards = $$(':scope > li', track);
    var custom = hasG && !reduce && finePointer;
    function step() { var c = cards[1] || cards[0]; return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 24) : 400; }
    if (!custom) {
      if (prev) prev.addEventListener('click', function () { vp.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
      if (next) next.addEventListener('click', function () { vp.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
      return;
    }
    vp.classList.add('drag-js');
    var x = 0, maxX = function () { return Math.max(0, track.offsetWidth - vp.clientWidth); };
    function offsets() { return cards.map(function (c) { return Math.min(maxX(), c.offsetLeft); }); }
    function snap(v) { var o = offsets(), best = o[0] || 0; o.forEach(function (p) { if (Math.abs(p - v) < Math.abs(best - v)) best = p; }); return best; }
    function goTo(px) { x = Math.max(0, Math.min(maxX(), px)); G.to(track, { x: -x, duration: 0.7, ease: 'power3.out', overwrite: true }); }
    var down = false, sx = 0, sxx = 0, lastT = 0, lastX = 0, vel = 0, moved = 0, qx = G.quickTo(track, 'x', { duration: 0.2, ease: 'power3' });
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = 0; sx = e.clientX; sxx = x; lastT = performance.now(); lastX = e.clientX; vel = 0;
      G.killTweensOf(track); x = -(G.getProperty(track, 'x') || 0); sxx = x;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) vp.classList.add('dragging');
      var now = performance.now(), dt = now - lastT; if (dt > 0) { vel = (e.clientX - lastX) / dt; lastT = now; lastX = e.clientX; }
      var t = sxx - dx, mx = maxX();
      if (t < 0) t = t * 0.35; else if (t > mx) t = mx + (t - mx) * 0.35;
      x = t; qx(-t);
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false; vp.classList.remove('dragging');
      if (moved > 6) goTo(snap(x - vel * 300));
    });
    vp.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    function idx() { var o = offsets(), s = snap(x); return Math.max(0, o.indexOf(s)); }
    if (prev) prev.addEventListener('click', function () { var o = offsets(); goTo(o[Math.max(0, idx() - 1)]); });
    if (next) next.addEventListener('click', function () { var o = offsets(); goTo(o[Math.min(o.length - 1, idx() + 1)]); });
    track.addEventListener('focusin', function (e) {
      var li = e.target.closest ? e.target.closest('li') : null; if (!li || cards.indexOf(li) < 0) return;
      var l = li.offsetLeft, r = l + li.offsetWidth;
      if (l < x) goTo(l - 24); else if (r > x + vp.clientWidth) goTo(r - vp.clientWidth + 24);
      vp.scrollLeft = 0;
    });
    window.addEventListener('resize', function () { goTo(x); });
  });

  /* ---------- footer wordmark: both lines fitted to the same width ---------- */
  var wm = $('#wordmark');
  function fitWordmark() {
    if (!wm) return;
    var wrap = $('.wm-wrap', wm) || wm, cs = getComputedStyle(wrap);
    var w = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    $$('.wm-line', wm).forEach(function (line) {
      if (line.offsetParent === null) return;
      var inn = $('.wm-in', line); line.style.fontSize = '100px';
      var w100 = inn.getBoundingClientRect().width;
      if (w100 > 0 && w > 0) { line.style.fontSize = Math.floor(100 * w / w100 * 10) / 10 + 'px'; var w2 = inn.getBoundingClientRect().width; if (w2 > w) line.style.fontSize = Math.floor(parseFloat(line.style.fontSize) * w / w2 * 10) / 10 + 'px'; }
      line.style.lineHeight = '.92';
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWordmark); else fitWordmark();
  var rzT; window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(fitWordmark, 120); });
  window.addEventListener('load', fitWordmark);

  /* ---------- GSAP scroll effects ---------- */
  if (!hasG || !window.ScrollTrigger) return;
  var ST = window.ScrollTrigger, mm = G.matchMedia();
  var fmtIN = new Intl.NumberFormat('en-IN');
  var toTop = $('#to-top');

  /* back to top works in all motion modes */
  if (toTop) {
    ST.create({ start: 0, end: 'max', onUpdate: function (self) { toTop.classList.toggle('show', self.scroll() > innerHeight * 2 && self.scroll() < ST.maxScroll(window) - 520); } });
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var m = $('#main'); if (m) m.focus({ preventScroll: true });
    });
  }
  /* header state */
  var hdr = $('#header');
  if (hdr) {
    var hidden = false;
    ST.create({ start: 0, end: 'max', onUpdate: function (self) {
      var y = self.scroll(); hdr.classList.toggle('is-scrolled', y > 24);
      if (reduce || menuOpen) return;
      var focusIn = hdr.contains(document.activeElement) && document.activeElement !== document.body;
      var wantHide = self.direction === 1 && y > 400 && !focusIn;
      var wantShow = self.direction === -1 || y <= 400;
      if (wantHide && !hidden) { hidden = true; G.to(hdr, { yPercent: -130, duration: 0.35, ease: 'power2.out', overwrite: true }); }
      else if (wantShow && hidden) { hidden = false; G.to(hdr, { yPercent: 0, duration: 0.35, ease: 'power2.out', overwrite: true }); }
    } });
    hdr.addEventListener('focusin', function () { if (hidden) { hidden = false; G.to(hdr, { yPercent: 0, duration: 0.2, overwrite: true }); } });
  }

  mm.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 1024px)' }, function (ctx) {
    var motion = ctx.conditions.motion, desktop = ctx.conditions.desktop;
    if (!motion) return;

    /* 19 progress hairline */
    G.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    /* 1 hero intro */
    (function () {
      var hero = $('#top'); if (!hero || hero.classList.contains('hero-r2')) return;
      var card = $('.hero-card', hero), h1 = $('h1', hero), photo = $('.hero-photo', hero), par = $('.par', photo), pimg = $('.par img', photo), fc = $('.float-card', hero), bar = $('.bar');
      var rest = $$('.hero-card > *:not(h1), .hero-bottom > *', hero).filter(function (n) { return n !== $('.hero-bottom', hero); });
      G.set(par, { clipPath: desktop ? 'inset(14% 0% 0% 0%)' : 'inset(0% 0% 10% 0%)' });
      G.set(pimg, { scale: 1.12 }); G.set(fc, { autoAlpha: 0, y: 24 }); G.set(rest, { autoAlpha: 0, y: 16 }); G.set(h1, { autoAlpha: 0 }); if (bar) G.set(bar, { autoAlpha: 0, y: -20 });
      var started = false;
      function play() {
        if (started) return; started = true;
        var tl = G.timeline();
        var split;
        try { split = window.SplitText.create(h1, { type: 'lines', mask: 'lines' }); } catch (e) { split = null; }
        G.set(h1, { autoAlpha: 1 });
        if (bar) tl.to(bar, { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform,opacity,visibility' }, 0);
        if (split) tl.from(split.lines, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.08 }, 0.1);
        tl.to(rest, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, clearProps: 'transform,opacity,visibility' }, 0.5);
        tl.to(par, { clipPath: desktop ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 0%)', duration: 1.2, clearProps: 'clipPath' }, 0.1);
        tl.to(pimg, { scale: 1, duration: 1.2, clearProps: 'transform' }, 0.1);
        tl.to(fc, { autoAlpha: 1, y: 0, duration: 0.7, clearProps: 'transform,opacity,visibility' }, 1.0);
      }
      var fallback = setTimeout(play, 700);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { clearTimeout(fallback); play(); });
      setTimeout(function () { G.set([h1, fc].concat(rest), { autoAlpha: 1, y: 0 }); if (bar) G.set(bar, { autoAlpha: 1, y: 0 }); }, 4000);
    })();

    /* 3 + 4 heading line reveals and the things that ride with them */
    $$('[data-split]').forEach(function (el) {
      try {
        window.SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: function (self) {
          return G.from(self.lines, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
        } });
      } catch (e) {}
    });
    $$('.rv').forEach(function (el) {
      G.from(el, { autoAlpha: 0, y: 12, duration: 0.6, delay: 0.2, clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      var sq = $('.sq', el); if (sq) G.from(sq, { scale: 0, duration: 0.5, delay: 0.25, clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* 5 partner marquee: moved to r10.js (shared engine) */

    /* 6 + 7 hero: five photo cards, the centre one grows to full bleed while the stage is pinned */
    (function () {
      var sec = $('#top.hero-r2'); if (!sec) return;
      var stage = $('.hero-stage', sec), head = $('.hero-head', sec), cards = $$('.hc, .hero-flow', sec), slot = $('.hc3-slot', sec), c3 = $('.hc3', sec), c3img = $('.hc3-media', c3), scrim = $('.hc3-scrim', sec), st = $$('.hs', sec), flow = $('.hero-flow', sec);
      sec.classList.add('hero-live');
      var inset = function () {
        var s = stage.getBoundingClientRect(), r = slot.getBoundingClientRect();
        return 'inset(' + (r.top - s.top) + 'px ' + (s.right - r.right) + 'px ' + (s.bottom - r.bottom) + 'px ' + (r.left - s.left) + 'px round 20px)';
      };
      st.forEach(function (n) { n.style.transform = 'none'; });
      G.set($('.hc3-still', c3), { autoAlpha: 0 }); G.set(st, { xPercent: -50, yPercent: -50, autoAlpha: 0, y: 24 });
      var eb = $('.eyebrow', head), h1 = $('h1', head), rest = $$('.trust, .pill', head);
      /* intro, plays once on load */
      G.set([eb, rest], { autoAlpha: 0, y: 16 }); G.set(cards, { autoAlpha: 0, y: 60 }); G.set(c3, { autoAlpha: 0 }); G.set(h1, { autoAlpha: 0 });
      var played = false;
      function intro() {
        if (played) return; played = true;
        var sp = null; try { sp = window.SplitText.create(h1, { type: 'lines', mask: 'lines' }); } catch (e) {}
        G.set(h1, { autoAlpha: 1 });
        var tl = G.timeline();
        tl.to(eb, { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform,opacity,visibility' }, 0);
        if (sp) tl.from(sp.lines, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.08 }, 0.1);
        tl.to(rest, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, clearProps: 'transform,opacity,visibility' }, 0.55);
        tl.to(cards, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: 'power3.out' }, 0.5);
        tl.to(c3, { autoAlpha: 1, duration: 0.9 }, 0.7);
      }
      var fb = setTimeout(intro, 700);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { clearTimeout(fb); intro(); });
      setTimeout(function () { G.set([eb, h1, rest, cards, c3], { autoAlpha: 1 }); }, 4500);
      /* Scroll story. 0 to 0.28 the film card rises from the bottom into the centre while the photo row slows to a stop and dims.
         Then the card grows to full bleed as before. The row fades out. */
      var O = 0.3, hold = function () { window.sncfFlowHold = Math.min(1, this.time() / 0.16); };
      var tl2 = G.timeline({ defaults: { ease: 'none' }, onUpdate: hold, scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + innerHeight * (desktop ? 2.2 : 1.7); }, pin: stage, pinSpacing: true, refreshPriority: 3, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true } });
      tl2.fromTo(c3, { y: function () { return stage.offsetHeight; } }, { y: 0, duration: 0.28, ease: 'power2.out' }, 0)
        .fromTo(flow, { autoAlpha: 1 }, { autoAlpha: 0.3, duration: 0.2, immediateRender: false }, 0.06)
        .fromTo(c3, { clipPath: inset }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.45, immediateRender: true }, O + 0.05)
        .to(head, { y: -70, autoAlpha: 0, duration: 0.2 }, O)
        .to(flow, { autoAlpha: 0, duration: 0.25, immediateRender: false }, O + 0.05)
        .fromTo(c3img, { scale: 1.12 }, { scale: 1, duration: 0.45 }, O + 0.05)
        .to($('.hc3-still', c3), { autoAlpha: 1, duration: 0.07 }, O + 0.44)
        .to(scrim, { opacity: 1, duration: 0.08 }, O + 0.46)
        .to(st[0], { autoAlpha: 1, y: 0, duration: 0.1 }, O + 0.5)
        .to(st[0], { autoAlpha: 0, y: -24, duration: 0.08 }, O + 0.7)
        .to(st[1], { autoAlpha: 1, y: 0, duration: 0.1 }, O + 0.74)
        .to({}, { duration: 0.12 }, O + 0.88);
      return function () { sec.classList.remove('hero-live'); };
    })();

    /* 8 stat count up */
    $$('[data-count]').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10), from = parseInt(el.getAttribute('data-from') || '0', 10), suf = el.getAttribute('data-suffix') || '';
      var o = { v: from }, grouped = target !== 2010;
      el.textContent = (grouped ? fmtIN.format(from) : String(from)) + suf;
      G.to(o, { v: target, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 95%', once: true }, onUpdate: function () { var n = Math.round(o.v); el.textContent = (grouped ? fmtIN.format(n) : String(n)) + suf; }, onComplete: function () { el.textContent = (grouped ? fmtIN.format(target) : String(target)) + suf; } });
    });

    /* 9 stat cards and mini cards */
    var cardsEls = $$('.rv-card');
    if (cardsEls.length) G.from(cardsEls, { y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.08, clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: '#impact', start: 'top 70%', once: true } });

    /* 12 section photo reveals */
    $$('.reveal-photo:not(.hero-photo)').forEach(function (fig) {
      var im = $('img', fig), isSat = !!fig.closest('#guiding-force');
      G.fromTo(fig, { clipPath: 'inset(10% 10% 10% 10% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.2, clearProps: 'clipPath', scrollTrigger: { trigger: fig, start: 'top 88%', once: true } });
      if (im && !isSat) G.fromTo(im, { scale: 1.15 }, { scale: 1, duration: 1.2, clearProps: 'transform', scrollTrigger: { trigger: fig, start: 'top 88%', once: true } });
    });

    /* 13 parallax on large photos (desktop only) */
    if (desktop) $$('.parallax').forEach(function (fig) {
      var par = $('.par', fig); if (!par) return;
      var cap = function () { return Math.min(60, fig.offsetHeight * 0.05); };
      G.fromTo(par, { y: function () { return -cap(); } }, { y: function () { return cap(); }, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true } });
    });

    /* 16 why sewa: words light up while pinned */
    (function () {
      var sec = $('#why-sewa'), lit = $('.lit', sec || document); if (!sec || !lit) return;
      var sp; try { sp = window.SplitText.create(lit, { type: 'words', wordsClass: 'w' }); } catch (e) { return; }
      var tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: desktop ? '+=190%' : '+=150%', pin: true, refreshPriority: 1, scrub: 0.5, anticipatePin: 1 } });
      tl.fromTo(sp.words, { opacity: 0.55 }, { opacity: 1, stagger: 0.1, duration: 0.3 }).to({}, { duration: desktop ? 2.6 : 1.6 });
      return function () { sp.revert(); };
    })();

    /* 17 sticky photo follows the rows (desktop) */
    if (desktop) proofRows.forEach(function (r) {
      var n = parseInt(r.getAttribute('data-n'), 10);
      ST.create({ trigger: r, start: 'top center', end: 'bottom center', onToggle: function (s) { if (s.isActive) pfShow(n); } });
    });

    /* 18 footer wordmark rise */
    (function () {
      var f = $('#footer'), lines = $$('.wm-in', wm || document).filter(function (n) { return n.offsetParent !== null; });
      if (!f || !lines.length) return;
      G.from(lines, { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: { trigger: wm, start: 'top 90%', once: true } });
    })();
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitWordmark(); ST.refresh(); });
  window.addEventListener('load', function () { fitWordmark(); ST.refresh(); });
})();
