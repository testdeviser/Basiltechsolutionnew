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
})();
