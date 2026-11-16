/* Review slider copied from the reference landing page (all screen sizes). */
(() => {
  var desktop = matchMedia('all'); // slider, dots, auto-advance and swipe on every screen size
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.from((root || document).querySelectorAll(selector)); };
  function initSlider() {
    var root = document.querySelector('#usa-reviews-desktop [data-lp-slider]');
    if (!root) return;
    var track = $('[data-lp-track]', root);
    var slides = $$('.lp-review', track);
    var dotsWrap = $('[data-lp-dots]', root);
    var index = 0, timer = null, dots = [];

    function perView() { return parseInt(getComputedStyle(root).getPropertyValue('--per-view'), 10) || 1; }
    function pages() { return Math.max(1, slides.length - perView() + 1); }
    function step() { return slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : slides[0].offsetWidth; }

    function buildDots() {
      var n = pages();
      if (dots.length === n) return;
      dotsWrap.innerHTML = '';
      dots = [];
      for (var i = 0; i < n; i++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Go to review ' + (i + 1));
        b.addEventListener('click', go.bind(null, i, true));
        dotsWrap.appendChild(b);
        dots.push(b);
      }
    }
    function go(i, user) {
      buildDots();
      var n = pages();
      index = (i + n) % n;
      track.style.transform = 'translateX(' + (-index * step()) + 'px)';
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === index); });
      if (user) restart();
    }
    function restart() {
      clearInterval(timer);
      if (desktop.matches && !reduceMotion && !document.hidden) timer = setInterval(function () { go(index + 1); }, 5000);
    }

    // Arrows are optional (the compact strip uses dots only)
    var prev = $('[data-lp-prev]', root), next = $('[data-lp-next]', root);
    if (prev) prev.addEventListener('click', function () { go(index - 1, true); });
    if (next) next.addEventListener('click', function () { go(index + 1, true); });
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', restart);

    // Swipe / drag (touch + mouse): the track follows the finger, then snaps like slick
    var startX = null, startY = 0, dragX = 0, dragging = false, pid = null;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      startX = e.clientX; startY = e.clientY; dragX = 0; dragging = false; pid = e.pointerId;
      clearInterval(timer);
    });
    track.addEventListener('pointermove', function (e) {
      if (startX === null || e.pointerId !== pid) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (!dragging) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        dragging = true;
        track.classList.add('is-dragging');
        try { track.setPointerCapture(pid); } catch (err) {}
      }
      e.preventDefault();
      dragX = dx;
      var n = pages();
      // Resist at the ends
      if ((index === 0 && dx > 0) || (index === n - 1 && dx < 0)) dragX = dx / 3;
      track.style.transform = 'translateX(' + (-index * step() + dragX) + 'px)';
    });
    function endDrag() {
      if (startX === null) return;
      var dx = dragX, wasDragging = dragging;
      startX = null; dragging = false; pid = null;
      track.classList.remove('is-dragging');
      if (!wasDragging) { restart(); return; }
      var n = pages(), target = index;
      if (Math.abs(dx) > Math.min(60, step() * 0.15)) target = index + (dx < 0 ? 1 : -1);
      go(Math.max(0, Math.min(n - 1, target)), true);
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });

    window.addEventListener('resize', function () { go(Math.min(index, pages() - 1)); });
    go(0);
    restart();
    desktop.addEventListener('change', function () { if (desktop.matches) { go(index); restart(); } else clearInterval(timer); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else restart(); });
    root.addEventListener('focusin', function () { clearInterval(timer); });
    root.addEventListener('focusout', function (event) { if (!root.contains(event.relatedTarget)) restart(); });
  }


  var ready = false;
  function init() { if (desktop.matches && !ready) { ready = true; initSlider(); } }
  desktop.addEventListener('change', init);
  init();
})();
