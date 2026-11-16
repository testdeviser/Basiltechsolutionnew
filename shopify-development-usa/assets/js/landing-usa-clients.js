/* "Trusted by 250+ growing Shopify brands" logo row (all screen sizes: 6 desktop / 4 tablet / 3 phone / 2 under 360px).
   Slick slider that scrolls continuously in an infinite loop.
   Hovering stops it on the spot; moving the cursor away continues from the same point.

   Slick's own pauseOnHover only takes effect after the slide that is moving has
   finished, so this slider gets its own animation step that can pause mid-slide.
   Slick still handles the slides, cloning and looping. */
(function ($) {
	'use strict';
	if (!$ || !$.fn.slick) return;

	$(function () {
		var $slider = $('.usa-client-track');
		if (!$slider.length) return;

		var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		var hovering = false;

		$slider.slick({
			rows: 0,
			slidesToShow: 6,
			slidesToScroll: 1,
			infinite: true,
			autoplay: !reducedMotion,
			autoplaySpeed: 0,       // start the next slide straight away: no stops between logos
			speed: 7000,            // ms to move one logo (same pace as the old marquee)
			cssEase: 'linear',
			arrows: false,
			dots: false,
			pauseOnHover: false,    // handled below so it stops instantly
			pauseOnFocus: false,
			swipe: false,
			draggable: false,
			touchMove: false,
			accessibility: false,
			responsive: [            // logos visible at once on smaller screens
				{ breakpoint: 1024, settings: { slidesToShow: 4 } },
				{ breakpoint: 768, settings: { slidesToShow: 3 } },
				{ breakpoint: 360, settings: { slidesToShow: 2 } }
			]
		});

		var slick = $slider.slick('getSlick');

		function currentX(el) {
			var t = window.getComputedStyle(el).transform;
			if (!t || t === 'none') return 0;
			return new DOMMatrixReadOnly(t).m41;
		}

		// Linear move to the next slide that only advances while the cursor is off the slider.
		slick.animateSlide = function (targetLeft, callback) {
			var track = this.$slideTrack[0];
			var from = currentX(track);
			var duration = this.options.speed;
			var elapsed = 0;
			var last = null;

			track.style.transition = 'none';

			function frame(now) {
				if (last !== null && !hovering) {
					elapsed += Math.min(now - last, 50); // no jump after the tab was in the background
				}
				last = now;
				var progress = Math.min(elapsed / duration, 1);
				track.style.transform = 'translate3d(' + (from + (targetLeft - from) * progress) + 'px, 0, 0)';
				if (progress < 1) {
					window.requestAnimationFrame(frame);
				} else if (callback) {
					callback();
				}
			}
			window.requestAnimationFrame(frame);
		};

		$slider.closest('.usa-client-marquee')
			.on('mouseenter', function () { hovering = true; })
			.on('mouseleave', function () { hovering = false; });
	});
})(window.jQuery);
