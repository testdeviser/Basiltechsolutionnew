/* Case-study details adapted from the reference landing page, scoped to USA desktop. */
(() => {
  const root = document.querySelector('#usa-work-desktop');
  const modal = document.querySelector('.usa-work-modal');
  if (!root || !modal) return;
  const desktop = matchMedia('(min-width: 1024px)');
  let opener;
  let overflow;
  root.querySelectorAll('[data-case-open]').forEach(button => {
    button.addEventListener('click', () => {
      if (!desktop.matches) return;
      opener = button;
      const template = button.parentElement.querySelector('template[data-case-detail]');
      const content = modal.querySelector('[data-usa-work-content]');
      content.replaceChildren(template.content.cloneNode(true));
      content.querySelector('h3').id = 'usa-work-modal-title';
      modal.querySelector('[data-usa-work-image]').src = button.querySelector('img').src;
      overflow = document.documentElement.style.overflow;
      modal.showModal();
      document.documentElement.style.overflow = 'hidden';
      modal.querySelector('button').focus();
    });
  });
  modal.querySelector('.usa-work-modal__close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    const rect = modal.getBoundingClientRect();
    if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
  });
  modal.addEventListener('close', () => {
    document.documentElement.style.overflow = overflow;
    opener?.focus();
  });
  modal.querySelector('[data-usa-work-contact]').addEventListener('click', event => {
    event.preventDefault();
    modal.close();
    document.querySelector('#contact').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  desktop.addEventListener('change', () => { if (!desktop.matches && modal.open) modal.close(); });
})();
