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
  // Phones (below 768px): the cards become a swipe row with dots — same as the
  // /shopify-development/ page (landing.js initSnapSlider). Inactive when all cards fit.
  (() => {
    const slider = root.querySelector('[data-usa-snap]');
    const track = slider && slider.querySelector('[data-usa-snap-track]');
    const dotsWrap = slider && slider.querySelector('[data-usa-snap-dots]');
    if (!track || !dotsWrap) return;
    const items = Array.from(track.children);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let dots = [];
    const active = () => track.scrollWidth > track.clientWidth + 1;
    const current = () => {
      let best = 0, bestDist = Infinity;
      items.forEach((item, i) => {
        const d = Math.abs(item.offsetLeft - track.offsetLeft - track.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    };
    const goTo = k => {
      k = Math.max(0, Math.min(items.length - 1, k));
      track.scrollTo({ left: items[k].offsetLeft - track.offsetLeft, behavior: reduce.matches ? 'auto' : 'smooth' });
    };
    const build = () => {
      const n = active() ? items.length : 0;
      if (dots.length === n) return;
      dotsWrap.replaceChildren();
      dots = [];
      for (let i = 0; i < n; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Go to case study ' + (i + 1));
        b.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(b);
        dots.push(b);
      }
    };
    const update = () => {
      build();
      const c = current();
      dots.forEach((d, k) => d.classList.toggle('is-active', k === c));
    };
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // Mouse drag where the row scrolls (touch already swipes natively); a drag never opens a card.
    let downX = null, startLeft = 0, startIdx = 0, moved = false;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !active()) return;
      downX = e.clientX; startLeft = track.scrollLeft; startIdx = current(); moved = false;
    });
    window.addEventListener('pointermove', e => {
      if (downX === null) return;
      const dx = e.clientX - downX;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; track.classList.add('is-dragging'); }
      track.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', e => {
      if (downX === null) return;
      const dx = e.clientX - downX;
      downX = null;
      track.classList.remove('is-dragging');
      if (moved) goTo(Math.abs(dx) > 40 ? startIdx + (dx < 0 ? 1 : -1) : startIdx);
    });
    track.addEventListener('click', e => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
    track.addEventListener('dragstart', e => e.preventDefault());
    update();
  })();

  // "Book Free Consultation": close this popup; landing-usa-inquiry.js then opens the
  // contact popup (it handles every "#contact" link on the page).
  modal.querySelector('[data-usa-work-contact]').addEventListener('click', event => {
    event.preventDefault();
    closeModal();
  });
})();
