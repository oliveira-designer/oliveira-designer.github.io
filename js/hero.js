/* Hero (home): counters + light mouse parallax. transform/opacity only. */
(function () {
  var h = document.getElementById('hero-e');
  if (!h) return;
  var nums = document.getElementById('hero-e-nums');
  var ph = document.getElementById('hero-e-photo');
  var word = h.querySelector('.hero-e__word');
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function count() {
    var els = nums.querySelectorAll('[data-to]');
    els.forEach(function (e) { e.textContent = (e.dataset.pre || '') + (rm ? e.dataset.to : 0) + (e.dataset.suf || ''); });
    if (rm) return;
    var t0 = performance.now(), dur = 1600;
    (function f() {
      var p = Math.min((performance.now() - t0) / dur, 1), k = 1 - Math.pow(1 - p, 3);
      els.forEach(function (e) { e.textContent = (e.dataset.pre || '') + Math.round(+e.dataset.to * k) + (e.dataset.suf || ''); });
      if (p < 1) requestAnimationFrame(f);
    })();
  }
  nums.addEventListener('animationstart', function (e) { if (e.target === nums) count(); });
  if (rm) count();

  if (!rm && matchMedia('(hover:hover)').matches && innerWidth > 820) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    h.addEventListener('mousemove', function (e) {
      var r = h.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
      if (!raf) raf = requestAnimationFrame(tick);
    });
    function tick() {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      word.style.transform = 'translate3d(' + (cx * -24) + 'px,' + (cy * -10) + 'px,0)';
      ph.style.transform = 'translateX(-50%) translate3d(' + (cx * 14) + 'px,' + (cy * 6) + 'px,0)';
      raf = (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) ? requestAnimationFrame(tick) : 0;
    }
  }
})();
