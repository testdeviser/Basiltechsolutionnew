/* Phone card sliders (Slick), used by:
   - US market section ("Built around the way US customers shop") - .us-feature-grid
   - Why choose us section - .why-grid
   Below 768px the cards become a slider with dots: two whole cards per view,
   one card per view at 480px and below. From 768px up the normal card grid is used.

   The breakpoints are handled here (not with Slick's own "responsive" option): Slick
   checks its breakpoints on a delayed resize timer, which could re-start a slider
   right after it was switched off when a screen jumps from phone to desktop size. */
(function ($) {
	'use strict';
	if (!$ || !$.fn.slick) return;

	var $grids = $('#us-market .us-feature-grid, #why .why-grid');
	if (!$grids.length) return;

	var phone = window.matchMedia('(max-width: 767px)');
	var small = window.matchMedia('(max-width: 480px)');

	function perView() { return small.matches ? 1 : 2; }

	function sync() {
		$grids.each(function () {
			var $grid = $(this);
			var on = $grid.hasClass('slick-initialized');
			if (phone.matches) {
				if (!on) {
					$grid.slick({
						rows: 0,              // use the cards themselves as slides (no wrapper divs)
						slidesToShow: perView(),
						slidesToScroll: 1,
						infinite: false,
						arrows: false,
						dots: true,
						speed: 450,
						swipeToSlide: true,
						adaptiveHeight: false
					});
				} else if ($grid.slick('slickGetOption', 'slidesToShow') !== perView()) {
					$grid.slick('slickSetOption', 'slidesToShow', perView(), true);
				}
			} else if (on) {
				$grid.slick('unslick');
			}
		});
	}

	function listen(mq) {
		if (mq.addEventListener) mq.addEventListener('change', sync);
		else mq.addListener(sync);
	}
	listen(phone);
	listen(small);

	// Safety net: check again once a resize / rotation has finished
	var timer;
	$(window).on('resize orientationchange', function () {
		clearTimeout(timer);
		timer = setTimeout(sync, 350);
	});

	sync();
})(window.jQuery);
