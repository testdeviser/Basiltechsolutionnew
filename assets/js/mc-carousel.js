/* ==========================================================================
   Step carousel (Ecommerce Growth Marketing page)
   - [data-mc-carousel] holds a [data-mc-track] list; it moves one item at a
     time and loops by appending a hidden copy of every item.
   - Optional: data-autoplay="ms", [data-mc-prev] / [data-mc-next] buttons and
     a [data-mc-dots] container. Autoplay pauses on hover, on keyboard focus,
     while the tab is hidden, and is off for reduced-motion users.
   ========================================================================== */
(function () {
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function init(root) {
        var track = root.querySelector('[data-mc-track]');
        if (!track) return;
        var items = Array.prototype.slice.call(track.children);
        var count = items.length;
        if (count < 2) return;

        // Copies for a seamless loop (hidden from screen readers and the tab order)
        items.forEach(function (item) {
            var copy = item.cloneNode(true);
            copy.setAttribute('aria-hidden', 'true');
            copy.querySelectorAll('a, button').forEach(function (el) { el.tabIndex = -1; });
            track.appendChild(copy);
        });

        var index = 0;
        var delay = parseInt(root.getAttribute('data-autoplay'), 10) || 0;
        var timer = null;
        var paused = false;
        var dotsBox = root.querySelector('[data-mc-dots]');
        var dots = [];
        // data-visible="2": the first N items in view get .is-in-view (the rest are dimmed in CSS)
        var maxVisible = parseInt(root.getAttribute('data-visible'), 10) || 0;
        // how many whole cards fit between the carousel's left edge and the window edge
        // (the viewport bleeds right): 1 on phones, up to maxVisible
        function visibleCount() {
            var size = stepSize();
            var gap = size - track.children[0].offsetWidth;
            var avail = document.documentElement.clientWidth - root.getBoundingClientRect().left;
            var fit = Math.floor((avail + gap + 2) / size);
            return Math.max(1, Math.min(maxVisible, fit));
        }

        function stepSize() {
            return track.children[1].offsetLeft - track.children[0].offsetLeft;
        }

        function render(instant) {
            if (instant) track.style.transition = 'none';
            track.style.transform = 'translate3d(' + (-index * stepSize()) + 'px, 0, 0)';
            if (instant) { void track.offsetWidth; track.style.transition = ''; }
            if (maxVisible) {
                var visible = visibleCount();
                // centre the dots under the cards in view
                var ctrl = root.querySelector('.mc-carousel__controls');
                if (ctrl) {
                    var sz = stepSize();
                    ctrl.style.width = (visible * sz - (sz - track.children[0].offsetWidth)) + 'px';
                }
                Array.prototype.forEach.call(track.children, function (el, i) {
                    el.classList.toggle('is-in-view', i >= index && i < index + visible);
                });
            }
            var active = index % count;
            dots.forEach(function (dot, i) {
                dot.classList.toggle('is-active', i === active);
                dot.setAttribute('aria-current', i === active ? 'true' : 'false');
            });
        }

        function next() {
            if (index >= count) { index -= count; render(true); }
            index += 1;
            render();
        }

        function prev() {
            if (index <= 0) { index += count; render(true); }
            index -= 1;
            render();
        }

        // After sliding onto the copies, jump back to the matching original
        track.addEventListener('transitionend', function (e) {
            if (e.target === track && index >= count) { index -= count; render(true); }
        });

        if (dotsBox) {
            for (var i = 0; i < count; i++) {
                var dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'slider-dot';
                dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
                dot.addEventListener('click', (function (n) {
                    return function () { index = n; render(); restart(); };
                })(i));
                dotsBox.appendChild(dot);
                dots.push(dot);
            }
        }

        var prevBtn = root.querySelector('[data-mc-prev]');
        var nextBtn = root.querySelector('[data-mc-next]');
        if (prevBtn) prevBtn.addEventListener('click', function () { prev(); restart(); });
        if (nextBtn) nextBtn.addEventListener('click', function () { next(); restart(); });

        function stop() { if (timer) { clearInterval(timer); timer = null; } }
        function start() {
            stop();
            if (delay && !reduceMotion && !paused && !document.hidden) timer = setInterval(next, delay);
        }
        function restart() { start(); }

        root.addEventListener('mouseenter', function () { paused = true; stop(); });
        root.addEventListener('mouseleave', function () { paused = false; start(); });
        root.addEventListener('focusin', function () { paused = true; stop(); });
        root.addEventListener('focusout', function (e) {
            if (!root.contains(e.relatedTarget)) { paused = false; start(); }
        });
        document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

        /* Drag (mouse) and swipe (touch/pen): the track follows the pointer,
           then moves one item for a short drag or several for a long one.
           A real drag cancels the click, so cards don't open by accident. */
        var drag = null;
        var suppressClick = false;
        // Links and images are natively draggable (drag-the-URL); that would cancel our drag
        track.querySelectorAll('a, img').forEach(function (el) { el.setAttribute('draggable', 'false'); });
        track.addEventListener('dragstart', function (e) { e.preventDefault(); });

        function currentX() { return -index * stepSize(); }

        track.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            suppressClick = false;
            if (e.pointerType === 'mouse') e.preventDefault(); // no text selection / native link drag
            // keep originals on both sides of the pointer so the loop never runs out
            if (index >= count) index -= count;
            if (index === 0) index = count;
            render(true);
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, moved: false, base: currentX() };
            stop();
        });

        track.addEventListener('pointermove', function (e) {
            if (!drag || e.pointerId !== drag.id) return;
            var dx = e.clientX - drag.x;
            var dy = e.clientY - drag.y;
            if (!drag.moved) {
                if (Math.abs(dx) < 6) return;
                if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // vertical scroll wins
                drag.moved = true;
                track.setPointerCapture(e.pointerId);
                track.classList.add('is-dragging');
            }
            drag.dx = dx;
            track.style.transition = 'none';
            track.style.transform = 'translate3d(' + (drag.base + dx) + 'px, 0, 0)';
        });

        function endDrag(e) {
            if (!drag || e.pointerId !== drag.id) return;
            var d = drag;
            drag = null;
            track.classList.remove('is-dragging');
            track.style.transition = '';
            if (d.moved) {
                suppressClick = true;
                var size = stepSize();
                var moveBy = Math.round(-d.dx / size);
                if (moveBy === 0 && Math.abs(d.dx) > size * 0.15) moveBy = d.dx < 0 ? 1 : -1;
                index = Math.max(0, Math.min(track.children.length - 1, index + moveBy));
            }
            render();
            if (!paused) start();
        }
        track.addEventListener('pointerup', endDrag);
        track.addEventListener('pointercancel', endDrag);

        track.addEventListener('click', function (e) {
            if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; }
        }, true);

        var resizeTimer;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () { render(true); }, 120);
        });

        render(true);
        start();
    }

    document.querySelectorAll('[data-mc-carousel]').forEach(init);
})();
