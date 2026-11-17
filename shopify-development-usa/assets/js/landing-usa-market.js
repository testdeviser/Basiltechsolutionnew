/* Phone card sliders (Slick), used by:
   - US market section ("Built around the way US customers shop") - .us-feature-grid
   - Why choose us section - .why-grid
   Below 768px the cards become a slider with dots: two whole cards per view,
   one card per view at 480px and below. From 768px up the normal card grid is used. */
(function ($) {
	'use strict';
	if (!$ || !$.fn.slick) return;

	var $grids = $('#us-market .us-feature-grid, #why .why-grid');
	if (!$grids.length) return;

	var phone = window.matchMedia('(max-width: 767px)');

	function sync() {
		$grids.each(function () {
			var $grid = $(this);
			var on = $grid.hasClass('slick-initialized');
			if (phone.matches && !on) {
				$grid.slick({
					rows: 0,              // use the cards themselves as slides (no wrapper divs)
					slidesToShow: 2,      // 481px-767px: two cards per view
					slidesToScroll: 1,
					responsive: [
						{ breakpoint: 481, settings: { slidesToShow: 1 } }   // 480px and below: one card
					],
					infinite: false,
					arrows: false,
					dots: true,
					speed: 450,
					swipeToSlide: true,
					adaptiveHeight: false
				});
			} else if (!phone.matches && on) {
				$grid.slick('unslick');
			}
		});
	}

	if (phone.addEventListener) phone.addEventListener('change', sync);
	else phone.addListener(sync);
	sync();
})(window.jQuery);
