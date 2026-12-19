/* Details open only on hover or focus (Round 10). Touch screens show them always (CSS). */
(function () {
  'use strict';
  var groups = document.querySelectorAll('.xc-group');
  if (!groups.length) return;
  Array.prototype.forEach.call(groups, function (g) {
    var cards = Array.prototype.slice.call(g.querySelectorAll('.xcard'));
    if (!cards.length) return;
    function open(c) { cards.forEach(function (x) { x.classList.toggle('is-open', x === c); }); }
    cards.forEach(function (c) {
      c.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') open(c); });
      c.addEventListener('focus', function () { open(c); });
    });
    g.addEventListener('pointerleave', function () { open(null); });
    g.addEventListener('focusout', function (e) { if (!g.contains(e.relatedTarget)) open(null); });
  });
})();
