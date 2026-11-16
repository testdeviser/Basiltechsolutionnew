/* Case-study details adapted from the reference landing page (all screen sizes). */
(() => {
  const root = document.querySelector('#usa-work-desktop');
  const modal = document.querySelector('.usa-work-modal');
  if (!root || !modal) return;
  let opener;
  let overflow = '';
  let restored = true;

  // Give the page its scroll back as soon as the popup closes (once per opening),
  // instead of relying only on the dialog's asynchronous "close" event.
  function restore() {
    if (restored) return;
    restored = true;
    document.documentElement.style.overflow = overflow || '';
    opener?.focus();
  }
  function closeModal() {
    if (modal.open) modal.close();
    restore();
  }

  root.querySelectorAll('[data-case-open]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      const template = button.parentElement.querySelector('template[data-case-detail]');
      const content = modal.querySelector('[data-usa-work-content]');
      content.replaceChildren(template.content.cloneNode(true));
      content.querySelector('h3').id = 'usa-work-modal-title';
      modal.querySelector('[data-usa-work-image]').src = button.querySelector('img').src;
      overflow = document.documentElement.style.overflow;
      modal.showModal();
      restored = false;
      document.documentElement.style.overflow = 'hidden';
      const scroller = modal.querySelector('.usa-work-modal__grid');
      if (scroller) scroller.scrollTop = 0;
      modal.querySelector('button').focus();
    });
  });
  modal.querySelector('.usa-work-modal__close').addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    const rect = modal.getBoundingClientRect();
    if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) closeModal();
  });
  modal.addEventListener('cancel', () => setTimeout(restore)); // Escape key
  modal.addEventListener('close', restore);
  modal.querySelector('[data-usa-work-contact]').addEventListener('click', event => {
    event.preventDefault();
    closeModal();
    document.querySelector('#contact').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
})();
