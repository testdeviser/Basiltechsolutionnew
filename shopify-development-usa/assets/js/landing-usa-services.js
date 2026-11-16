/* USA expertise section: adapted from the supplied services filter only. */
(() => {
  const root = document.querySelector('#services.services');
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll('[data-service-filter]'));
  const cards = Array.from(root.querySelectorAll('[data-service-category]'));
  const panel = root.querySelector('#services-display');
  const counter = root.querySelector('#service-count');
  const desktop = window.matchMedia('all'); // tabs filter the cards on every screen size
  const descriptions = {
    build: 'Shopify build services',
    optimize: 'conversion & optimization services',
    market: 'marketing & advertising services'
  };
  let selected = 'build';
  const tabBar = root.querySelector('.service-tabs');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // When the tab bar is wider than the screen (phones), slide it so the chosen tab sits in the
  // middle — the neighbouring tabs come into view, which also shows that the bar scrolls.
  function revealTab(tab, smooth = true) {
    if (!tabBar || tabBar.scrollWidth <= tabBar.clientWidth + 1) return;
    const left = tab.offsetLeft - (tabBar.clientWidth - tab.offsetWidth) / 2;
    tabBar.scrollTo({ left: Math.max(0, left), behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto' });
    setTimeout(updateEdges, 450); // refresh the edge fades once the slide has finished
  }

  // Fade the edge(s) where more tabs are hidden.
  function updateEdges() {
    if (!tabBar) return;
    const max = tabBar.scrollWidth - tabBar.clientWidth;
    tabBar.classList.toggle('has-more-left', max > 1 && tabBar.scrollLeft > 2);
    tabBar.classList.toggle('has-more-right', max > 1 && tabBar.scrollLeft < max - 2);
  }
  if (tabBar) {
    tabBar.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges);
  }

  function select(category, focus = false) {
    selected = category;
    tabs.forEach(tab => {
      const active = tab.dataset.serviceFilter === category;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus({ preventScroll: true });
      if (active) revealTab(tab);
    });
    cards.forEach(card => {
      card.hidden = desktop.matches && card.dataset.serviceCategory !== category;
    });
    panel.setAttribute('aria-labelledby', 'tab-' + category);
    counter.textContent = cards.filter(card => card.dataset.serviceCategory === category).length + ' ' + descriptions[category];
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      if (desktop.matches) select(tab.dataset.serviceFilter);
    });
    tab.addEventListener('keydown', event => {
      if (!desktop.matches || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      select(tabs[next].dataset.serviceFilter, true);
    });
  });
  desktop.addEventListener('change', () => select(selected));
  select(selected);
  updateEdges();
})();
