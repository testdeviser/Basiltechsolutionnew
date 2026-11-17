/* One inquiry dialog shared by every USA service card (all screen sizes). */
(() => {
  const section = document.querySelector('#services.services');
  const dialog = document.querySelector('#usa-inquiry-dialog');
  if (!section || !dialog) return;
  const desktop = matchMedia('all'); // popup opens on desktop, tablet and phone
  const form = dialog.querySelector('form');
  const need = form.elements.service;
  form.elements.page_url.defaultValue = window.location.href;
  const cards = Array.from(section.querySelectorAll('.service'));
  let opener;
  let originalOverflow;

  function open(trigger) {
    if (!desktop.matches || dialog.open) return;
    opener = trigger;
    const card = trigger.closest('.service');
    const prefill = card?.querySelector('[data-prefill]')?.dataset.prefill;
    need.value = prefill || '';
    originalOverflow = document.documentElement.style.overflow;
    dialog.showModal();
    restored = false;
    document.documentElement.style.overflow = 'hidden';
    form.elements.name.focus();
  }
  section.addEventListener('click', event => {
    if (!desktop.matches || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const card = event.target.closest('.service');
    if (!card) return;
    event.preventDefault();
    open(event.target.closest('a') || card);
  });
  // Every "#contact" button/link on the page (header, hero, Why, menu, case popup…) opens
  // this popup instead of scrolling down to the contact section.
  // custom.js rewrites "#contact" into a full URL (…/page/#contact), so match by hash + path.
  document.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hash !== '#contact' || link.pathname !== window.location.pathname || dialog.contains(link)) return;
    event.preventDefault();
    document.querySelector('.usa-work-modal[open]')?.close(); // case-study popup, if open
    open(link);
  });
  section.addEventListener('keydown', event => {
    if (!desktop.matches || !event.target.matches('.service') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    open(event.target);
  });
  const sync = () => {
    cards.forEach(card => {
      if (desktop.matches) {
        card.tabIndex = 0;
        card.setAttribute('aria-haspopup', 'dialog');
      } else {
        card.removeAttribute('tabindex');
        card.removeAttribute('aria-haspopup');
      }
    });
    if (!desktop.matches && dialog.open) dialog.close();
  };
  desktop.addEventListener('change', sync);
  sync();

  // Give the page its scroll back as soon as the popup closes (runs once per opening),
  // instead of relying only on the dialog's asynchronous "close" event.
  let restored = true;
  function restore() {
    if (restored) return;
    restored = true;
    document.documentElement.style.overflow = originalOverflow || '';
    opener?.focus();
  }
  function closeDialog() {
    if (dialog.open) dialog.close();
    restore();
  }
  dialog.querySelector('.usa-inquiry__close').addEventListener('click', closeDialog);
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) closeDialog();
  });
  dialog.addEventListener('cancel', () => setTimeout(restore)); // Escape key
  dialog.addEventListener('close', restore);
  // Submission and validation are handled by the shared assets/js/custom.js.
})();
