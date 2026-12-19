/* Round 23: phone motion. Runs only at 767px and below, so desktop code paths are not touched.
   Four moments mirror desktop: stacked pillar cards, philosophy frame, closing cards, social swipe. */
(function () {
  'use strict';
  var narrow = window.matchMedia('(max-width: 767px)');
  if (!narrow.matches) return;
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* social posts: swipe, with a hint. Done before the marquee engine measures, and also when it measures again. */
  $$('#voices [data-marquee]').forEach(function (row) {
    row.setAttribute('data-speed', '0.0001'); if (row.__mq) row.__mq.speed = 0.0001;
    if (!document.querySelector('.m-hint')) {
      var h = document.createElement('p'); h.className = 'm-hint';
      h.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M3 10h13M12 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Swipe to see more posts';
      var wrap = row.closest('.vo-rail'); if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(h, wrap);
    }
  });

  if (reduce) return;
  var G = window.gsap, ST = window.ScrollTrigger; if (!G || !ST) return;
  G.registerPlugin(ST);

  /* 1. pillar cards: the one underneath settles back as the next slides over it */
  var cards = $$('.pillars .scard, .stack .scard');
  cards.forEach(function (c, i) {
    var next = cards[i + 1]; if (!next) return;
    var topPx = 80 + (i + 1) * 14;
    G.to(c, { scale: 0.94, ease: 'none', scrollTrigger: { trigger: next, start: 'top 90%', end: 'top ' + topPx + 'px', scrub: true } });
  });

  /* 2. philosophy: the frame opens out of the page, the words light up, then it closes while the text stays */
  var sec = document.getElementById('why-sewa');
  var frame = sec && sec.querySelector('.why-frame'), inner = sec && sec.querySelector('.why-in');
  if (sec && frame) {
    var clip = function (k) { var a = (k * 5).toFixed(2), b = (k * 5).toFixed(2); return 'inset(' + a + '% ' + b + '% ' + a + '% ' + b + '% round ' + (k * 26).toFixed(1) + 'px)'; };
    var enterK = 1, exitK = 0;
    var apply = function () { var k = Math.max(enterK, exitK); frame.style.clipPath = clip(k); frame.style.webkitClipPath = clip(k); if (inner) inner.style.opacity = String(Math.max(0, 1 - enterK * 1.2)); };
    apply();
    ST.create({ trigger: sec, start: 'top 95%', end: 'top top', scrub: true, onUpdate: function (s) { enterK = 1 - s.progress; apply(); } });
    ST.create({ trigger: sec, start: 'top top', end: '+=150%', onUpdate: function (s) { exitK = Math.max(0, (s.progress - 0.7) / 0.3); apply(); } });
  }

  /* 3. closing card: people cards arrive in pairs as you reach them */
  var chips = $$('.cta2 .jc');
  if (chips.length) {
    G.set(chips, { autoAlpha: 0, y: 34 });
    ST.batch(chips, { start: 'top 92%', once: true, onEnter: function (b) { G.to(b, { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out', stagger: 0.14 }); } });
    setTimeout(function () { chips.forEach(function (c) { if (G.getProperty(c, 'opacity') < 0.01 && ST.isInViewport && ST.isInViewport(c)) G.to(c, { autoAlpha: 1, y: 0, duration: 0.5 }); }); }, 5000);
  }

  var refresh = function () { ST.refresh(); };
  window.addEventListener('load', function () { setTimeout(refresh, 500); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
})();
