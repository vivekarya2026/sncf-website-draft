(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var nav = $('#header');
  if (!nav) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var root = document.documentElement;
  var items = $$('.nav-link[data-panel]', nav), panels = $$('.np', nav), shell = $('.nav-shell', nav), scrim = $('.nav-scrim');
  var closeT, current = null;
  panels.forEach(function (p) { p.inert = true; });

  function setImg(p, i) {
    var imgs = $$('.np-fig img', p), cap = $('figcaption', p);
    imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
    if (imgs[i] && cap) cap.textContent = imgs[i].getAttribute('data-cap') || '';
  }
  function show(key) {
    if (window.innerWidth <= 1099) return;
    clearTimeout(closeT); current = key;
    items.forEach(function (b) { b.setAttribute('aria-expanded', b.getAttribute('data-panel') === key ? 'true' : 'false'); });
    panels.forEach(function (p) {
      var on = p.getAttribute('data-panel') === key;
      p.classList.toggle('on', on); p.setAttribute('aria-hidden', on ? 'false' : 'true'); p.inert = !on;
      if (on) {
        setImg(p, 0);
        if (window.gsap && !reduce) gsap.fromTo($$('.np-links a', p), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease: 'power3.out', overwrite: true });
      }
    });
    nav.classList.add('open'); root.classList.add('nav-open');
  }
  function closeNow() {
    current = null; nav.classList.remove('open'); root.classList.remove('nav-open');
    panels.forEach(function (p) { p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); p.inert = true; });
    items.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  function hide() { closeT = setTimeout(closeNow, 160); }

  items.forEach(function (b) {
    var key = b.getAttribute('data-panel');
    b.addEventListener('mouseenter', function () { if (!coarse) show(key); });
    b.addEventListener('focus', function () { show(key); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { var a = $('.np[data-panel="' + key + '"] a', nav); if (a) { e.preventDefault(); show(key); a.focus(); } }
    });
    if (coarse) b.addEventListener('click', function (e) { if (current !== key) { e.preventDefault(); show(key); } });
  });
  /* plain links close any open panel */
  $$('.nav-plain', nav).forEach(function (a) { a.addEventListener('mouseenter', hide); });
  /* photo follows the link under the pointer or focus */
  panels.forEach(function (p) {
    $$('.np-links a', p).forEach(function (a, i) {
      a.addEventListener('mouseenter', function () { setImg(p, i); });
      a.addEventListener('focus', function () { setImg(p, i); });
    });
  });
  shell.addEventListener('mouseleave', hide);
  shell.addEventListener('mouseenter', function () { clearTimeout(closeT); });
  shell.addEventListener('focusin', function () { clearTimeout(closeT); });
  shell.addEventListener('focusout', function (e) { if (!shell.contains(e.relatedTarget)) hide(); });
  if (scrim) scrim.addEventListener('click', closeNow);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      var f = current && $('.nav-link[data-panel="' + current + '"]', nav);
      closeNow(); if (f) f.focus({ preventScroll: true });
    }
  });
  window.addEventListener('scroll', function () { if (nav.classList.contains('open')) closeNow(); }, { passive: true });
  window.addEventListener('resize', function () { if (window.innerWidth <= 1099) closeNow(); });
})();
