/* USA expertise section: adapted from the supplied services filter only. */
(() => {
  const root = document.querySelector('#services.services');
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll('[data-service-filter]'));
  const cards = Array.from(root.querySelectorAll('[data-service-category]'));
  const panel = root.querySelector('#services-display');
  const counter = root.querySelector('#service-count');
  const desktop = window.matchMedia('(min-width: 1024px)');
  const descriptions = {
    build: 'Shopify build services',
    optimize: 'conversion & optimization services',
    market: 'marketing & advertising services'
  };
  let selected = 'build';

  function select(category, focus = false) {
    selected = category;
    tabs.forEach(tab => {
      const active = tab.dataset.serviceFilter === category;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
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
})();
