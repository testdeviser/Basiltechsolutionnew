/* Same two-second count-up and easing as shopify-development/assets/js/landing.js. */
(() => {
  const desktop = matchMedia('all'); // count-up now runs on every screen size (the strip shows on all devices)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window)) return;
  let initialized = false;

  function init() {
    if (initialized || !desktop.matches || reduceMotion.matches) return;
    initialized = true;
    document.querySelectorAll('.usa-stats__list dd').forEach(el => {
      const node = el.firstChild;
      if (!node || node.nodeType !== Node.TEXT_NODE) return;
      const text = node.textContent.trim();
      const target = parseFloat(text);
      if (!target) return;
      const decimals = (text.split('.')[1] || '').length;
      node.textContent = (0).toFixed(decimals);
      const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting || !desktop.matches) return;
        observer.disconnect();
        const start = performance.now();
        function tick(now) {
          const progress = Math.min(1, (now - start) / 2000);
          if (reduceMotion.matches || !desktop.matches) {
            node.textContent = text;
            return;
          }
          node.textContent = (target * (1 - Math.pow(1 - progress, 3))).toFixed(decimals);
          if (progress < 1) requestAnimationFrame(tick);
          else node.textContent = text;
        }
        requestAnimationFrame(tick);
      }, { threshold: 0.6 });
      observer.observe(el);
    });
  }
  desktop.addEventListener('change', init);
  reduceMotion.addEventListener('change', init);
  init();
})();
