/* USA landing page header: menu button for tablets and phones (below 992px).
   Opens/closes the link drop-down; closes on link click, Escape, outside click
   or when the screen gets wide enough to show the links in the header. */
(function () {
	'use strict';

	var header = document.querySelector('.header');
	if (!header) return;
	var toggle = header.querySelector('.menu-toggle');
	var nav = header.querySelector('#primary-nav');
	if (!toggle || !nav) return;

	var wide = window.matchMedia('(min-width: 992px)');

	function setOpen(open) {
		header.classList.toggle('is-menu-open', open);
		toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
	}

	toggle.addEventListener('click', function () {
		setOpen(!header.classList.contains('is-menu-open'));
	});

	nav.addEventListener('click', function (event) {
		if (event.target.closest('a')) setOpen(false);
	});

	document.addEventListener('keydown', function (event) {
		if (event.key === 'Escape' && header.classList.contains('is-menu-open')) {
			setOpen(false);
			toggle.focus();
		}
	});

	document.addEventListener('click', function (event) {
		if (header.classList.contains('is-menu-open') && !header.contains(event.target)) setOpen(false);
	});

	wide.addEventListener('change', function () {
		if (wide.matches) setOpen(false);
	});

	// Logo (and any other "#top" link): scroll to the very top of the page.
	// The #top id sits on the sticky header, which is always "in view", so the
	// browser's own jump to #top does nothing once the page has been scrolled.
	var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	document.addEventListener('click', function (event) {
		// The shared custom.js rewrites "#top" into a full URL (…/page/#top), so match by target.
		var link = event.target.closest('a[href]');
		if (!link || link.hash !== '#top' || link.pathname !== window.location.pathname) return;
		if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		setOpen(false);
		window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
		if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
	});
})();
