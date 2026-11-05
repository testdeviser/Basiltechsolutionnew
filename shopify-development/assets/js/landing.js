/* ==========================================================================
   Basil Tech — Google Ads landing page (shopify-development/index.html)
   Version 2.3 — no dependencies.
   1. Header: border on scroll (consultation button is always shown)
   2. Reviews slider (autoplay, arrows, dots, swipe)
   3. Case study pop-up
   4. Consultation form -> /handlers/landing-consultation.php, then the thank-you page
   5. Thank-you page (shopify-development/thank-you.html)
   ========================================================================== */
(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Header ---------- */
  function initHeader() {
    var header = $('[data-lp-header]');
    var cta = $('[data-lp-header-cta]');
    var formCard = $('[data-lp-form-card]');
    if (!header) return;
    function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    // Floating buttons step aside at the very end of the page so they never cover the copyright line
    var pageEnd = $('.lp-footer__bottom');
    if (pageEnd && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        document.documentElement.classList.toggle('lp-at-end', entries[0].isIntersecting);
      }).observe(pageEnd);
    }

    // Sticky form button: only while the banner form is out of view
    var fab = $('[data-lp-fab]');
    if (fab && formCard && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        fab.classList.toggle('is-visible', !entries[0].isIntersecting);
      }, { threshold: 0.15 }).observe(formCard);
    } else if (fab) {
      fab.classList.add('is-visible');
    }
    if (cta && formCard && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        cta.classList.toggle('is-visible', !entries[0].isIntersecting);
      }, { rootMargin: '-84px 0px 0px 0px' }).observe(formCard);
    } else if (cta) {
      cta.classList.add('is-visible');
    }
  }

  /* ---------- 2. Reviews slider ---------- */
  function initSlider() {
    var root = $('[data-lp-slider]');
    if (!root) return;
    var track = $('[data-lp-track]', root);
    var slides = $$('.lp-review', track);
    var dotsWrap = $('[data-lp-dots]', root);
    var index = 0, timer = null, dots = [];

    function perView() { return parseInt(getComputedStyle(root).getPropertyValue('--per-view'), 10) || 1; }
    function pages() { return Math.max(1, slides.length - perView() + 1); }
    function step() { return slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : slides[0].offsetWidth; }

    function buildDots() {
      var n = pages();
      if (dots.length === n) return;
      dotsWrap.innerHTML = '';
      dots = [];
      for (var i = 0; i < n; i++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Go to review ' + (i + 1));
        b.addEventListener('click', go.bind(null, i, true));
        dotsWrap.appendChild(b);
        dots.push(b);
      }
    }
    function go(i, user) {
      buildDots();
      var n = pages();
      index = (i + n) % n;
      track.style.transform = 'translateX(' + (-index * step()) + 'px)';
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === index); });
      if (user) restart();
    }
    function restart() {
      clearInterval(timer);
      if (!reduceMotion) timer = setInterval(function () { go(index + 1); }, 5000);
    }

    // Arrows are optional (the compact strip uses dots only)
    var prev = $('[data-lp-prev]', root), next = $('[data-lp-next]', root);
    if (prev) prev.addEventListener('click', function () { go(index - 1, true); });
    if (next) next.addEventListener('click', function () { go(index + 1, true); });
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', restart);

    // Swipe / drag (touch + mouse): the track follows the finger, then snaps like slick
    var startX = null, startY = 0, dragX = 0, dragging = false, pid = null;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      startX = e.clientX; startY = e.clientY; dragX = 0; dragging = false; pid = e.pointerId;
      clearInterval(timer);
    });
    track.addEventListener('pointermove', function (e) {
      if (startX === null || e.pointerId !== pid) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (!dragging) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        dragging = true;
        track.classList.add('is-dragging');
        try { track.setPointerCapture(pid); } catch (err) {}
      }
      e.preventDefault();
      dragX = dx;
      var n = pages();
      // Resist at the ends
      if ((index === 0 && dx > 0) || (index === n - 1 && dx < 0)) dragX = dx / 3;
      track.style.transform = 'translateX(' + (-index * step() + dragX) + 'px)';
    });
    function endDrag() {
      if (startX === null) return;
      var dx = dragX, wasDragging = dragging;
      startX = null; dragging = false; pid = null;
      track.classList.remove('is-dragging');
      if (!wasDragging) { restart(); return; }
      var n = pages(), target = index;
      if (Math.abs(dx) > Math.min(60, step() * 0.15)) target = index + (dx < 0 ? 1 : -1);
      go(Math.max(0, Math.min(n - 1, target)), true);
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });

    window.addEventListener('resize', function () { go(Math.min(index, pages() - 1)); });
    go(0);
    restart();
  }

  /* ---------- 2b. Swipe sliders on phones — case studies and industries (CSS scroll-snap + dots, optional arrows) ---------- */
  function initSnapSlider() {
    $$('[data-lp-snap]').forEach(function (root) {
      var track = $('[data-lp-snap-track]', root);
      var dotsWrap = $('[data-lp-snap-dots]', root);
      if (!track || !dotsWrap) return;
      var items = Array.prototype.slice.call(track.children);
      var dots = [];
      var label = root.getAttribute('data-lp-snap-label') || 'case study';
      var prev = $('[data-lp-snap-prev]', root), next = $('[data-lp-snap-next]', root);
      function goTo(k) {
        k = Math.max(0, Math.min(items.length - 1, k));
        track.scrollTo({ left: items[k].offsetLeft - track.offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (prev) prev.addEventListener('click', function () { goTo(current() - 1); });
      if (next) next.addEventListener('click', function () { goTo(current() + 1); });

      function active() { return track.scrollWidth > track.clientWidth + 1; }
      function current() {
        var x = track.scrollLeft, best = 0, bestDist = Infinity;
        items.forEach(function (it, i) {
          var d = Math.abs(it.offsetLeft - track.offsetLeft - x);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        return best;
      }
      function build() {
        var n = active() ? items.length : 0;
        if (dots.length === n) return;
        dotsWrap.innerHTML = '';
        dots = [];
        for (var i = 0; i < n; i++) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'Go to ' + label + ' ' + (i + 1));
          b.addEventListener('click', goTo.bind(null, i));
          dotsWrap.appendChild(b);
          dots.push(b);
        }
      }
      function update() {
        build();
        var c = current();
        dots.forEach(function (d, k) { d.classList.toggle('is-active', k === c); });
        if (prev) prev.disabled = c === 0;
        if (next) next.disabled = c === items.length - 1;
      }
      track.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);

      // Mouse drag (touch already swipes natively); a drag never opens a card
      var downX = null, startLeft = 0, startIdx = 0, moved = false;
      track.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !active()) return;
        downX = e.clientX; startLeft = track.scrollLeft; startIdx = current(); moved = false;
      });
      window.addEventListener('pointermove', function (e) {
        if (downX === null) return;
        var dx = e.clientX - downX;
        if (!moved && Math.abs(dx) < 6) return;
        if (!moved) { moved = true; track.classList.add('is-dragging'); }
        track.scrollLeft = startLeft - dx;
      });
      window.addEventListener('pointerup', function (e) {
        if (downX === null) return;
        var dx = e.clientX - downX;
        downX = null;
        track.classList.remove('is-dragging');
        if (!moved) return;
        goTo(Math.abs(dx) > 40 ? startIdx + (dx < 0 ? 1 : -1) : startIdx);
      });
      track.addEventListener('click', function (e) {
        if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
      }, true);
      track.addEventListener('dragstart', function (e) { e.preventDefault(); });
      update();
    });
  }

  /* ---------- 2c. Count-up numbers (stats stripe + About), same feel as the main site ---------- */
  function initCountUp() {
    var nums = $$('.lp-stats__list dd, .lp-about__stats dd');
    if (!nums.length || !('IntersectionObserver' in window) || reduceMotion) return;
    nums.forEach(function (el) {
      var node = el.firstChild;                    // the text before the +, % or star span
      if (!node || node.nodeType !== 3) return;
      var text = node.textContent.trim();
      var target = parseFloat(text);
      if (!target) return;
      var decimals = (text.split('.')[1] || '').length;
      node.textContent = (0).toFixed(decimals);
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        var start = performance.now(), dur = 2000;
        (function tick(now) {
          var t = Math.min(1, (now - start) / dur);
          node.textContent = (target * (1 - Math.pow(1 - t, 3))).toFixed(decimals);
          if (t < 1) requestAnimationFrame(tick); else node.textContent = text;
        })(start);
      }, { threshold: 0.6 });
      io.observe(el);
    });
  }

  /* ---------- 2d. Featured work on phones: accordion — title, number and label always visible,
     the description opens on tap (whole card is tappable); one open at a time, all closed at first ---------- */
  function initResultsToggle() {
    var wrap = $('[data-lp-results]');
    if (!wrap) return;
    var cards = $$('.lp-result', wrap);
    var mq = window.matchMedia('(max-width: 767px)');
    function setOpen(card, open) {
      card.classList.toggle('is-open', open);
      var b = $('.lp-result__toggle', card);
      if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    cards.forEach(function (card) {
      setOpen(card, false);
      card.addEventListener('click', function (e) {
        if (!mq.matches) return;
        if (e.target.closest('.lp-result__more')) return;   // taps inside the open text don't close it
        var opening = !card.classList.contains('is-open');
        cards.forEach(function (c) { setOpen(c, false); });
        if (opening) setOpen(card, true);
      });
    });
  }

  /* ---------- 2e. Process on phones: swipe row; the right-edge fade goes once the end is reached ---------- */
  function initStepsSlider() {
    var root = $('[data-lp-steps-slider]');
    var track = $('[data-lp-steps]');
    if (!root || !track) return;
    function update() {
      root.classList.toggle('is-at-end', track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
    }
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Shared pop-up open/close ---------- */
  function makeDialog(root, closeSel) {
    var lastFocus = null, timer;
    function close() {
      root.classList.remove('is-open');
      document.documentElement.classList.remove('lp-locked');
      timer = setTimeout(function () { root.hidden = true; }, 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function open() {
      clearTimeout(timer);
      lastFocus = document.activeElement;
      root.hidden = false;
      document.documentElement.classList.add('lp-locked');
      void root.offsetWidth; // paint the closed state first so it animates in
      root.classList.add('is-open');
      var x = $('.lp-modal__x', root);
      setTimeout(function () { if (x) x.focus(); }, 60);
    }
    $$(closeSel, root).forEach(function (el) { el.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !root.hidden) close(); });
    return { open: open, close: close };
  }

  /* ---------- 3. Case study pop-up ---------- */
  function initCases() {
    var modal = $('[data-lp-modal]');
    if (!modal) return;
    var dialog = makeDialog(modal, '[data-lp-modal-close]');
    var content = $('[data-lp-modal-content]', modal);
    var img = $('[data-lp-modal-img]', modal);

    $$('[data-case-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.parentElement;
        var tpl = $('template[data-case-detail]', item);
        var cardImg = $('img', btn);
        content.innerHTML = '';
        content.appendChild(tpl.content.cloneNode(true));
        img.src = cardImg.getAttribute('src');
        dialog.open();
      });
    });

    // "Book Free Consultation" inside the pop-up: close it, then go to the form
    $('[data-lp-modal-cta]', modal).addEventListener('click', function (e) {
      e.preventDefault();
      dialog.close();
      setTimeout(goToForm, 320);
    });
  }

  function goToForm() {
    var card = $('#consult');
    if (!card) return;
    card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    var first = $('#lp-name');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, reduceMotion ? 0 : 600);
  }

  // Every "Book Free Consultation" link scrolls to the form and focuses the first field
  function initConsultLinks() {
    $$('a[href="#consult"]').forEach(function (a) {
      if (a.hasAttribute('data-lp-modal-cta')) return;
      a.addEventListener('click', function (e) { e.preventDefault(); goToForm(); });
    });
  }

  /* ---------- 4b. Phones: labels hidden, placeholders say what each field is ---------- */
  var phoneMQ = window.matchMedia('(max-width: 767px)');
  function initMobilePlaceholders() {
    var els = $$('#lpForm [data-ph-mobile]');
    if (!els.length) return;
    els.forEach(function (el) {
      if (el.tagName === 'OPTION') el.setAttribute('data-ph-desktop', el.textContent);
      else el.setAttribute('data-ph-desktop', el.getAttribute('placeholder') || '');
    });
    function apply() {
      var mobile = phoneMQ.matches;
      els.forEach(function (el) {
        var text = el.getAttribute(mobile ? 'data-ph-mobile' : 'data-ph-desktop');
        if (el.tagName === 'OPTION') el.textContent = text; else el.setAttribute('placeholder', text);
      });
    }
    apply();
    if (phoneMQ.addEventListener) phoneMQ.addEventListener('change', apply); else phoneMQ.addListener(apply);
  }

  /* ---------- 4. Consultation form ---------- */
  function initForm() {
    var form = $('#lpForm');
    if (!form) return;
    var status = $('.lp-form__status', form);
    var button = $('.lp-form__submit', form);
    var buttonHTML = button.innerHTML;

    var rules = {
      name: function (v) { return !v ? 'Please enter your name.' : (/^[\p{L}\s'.-]+$/u.test(v) ? '' : 'Name should contain letters only.'); },
      email: function (v) { return !v ? 'Please enter your email.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.'); },
      // India (+91): 10-digit mobile. Other countries: 6-14 digits.
      phone: function (v) {
        if (!v) return 'Please enter your phone number.';
        var digits = v.replace(/[\s().-]/g, '');
        var code = form.elements.country ? form.elements.country.value : '+91';
        if (!/^\d+$/.test(digits)) return 'Please enter digits only.';
        if (code === '+91') return /^[6-9]\d{9}$/.test(digits) ? '' : 'Please enter a valid 10-digit mobile number.';
        return digits.length >= 6 && digits.length <= 14 ? '' : 'Please enter a valid phone number.';
      },
      // Optional; checked only when something is typed
      website: function (v) { return !v || /^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i.test(v) ? '' : 'Enter a valid website, e.g. store.com'; },
      service: function (v) { return v ? '' : 'Please select a service.'; },
      budget: function (v) { return v ? '' : 'Please select your budget.'; },
      timeline: function (v) { return v ? '' : 'Please select when you would like to start.'; },
      message: function (v) { return v ? '' : 'Please tell us a little about your project.'; }
    };

    /* Chip groups (e.g. the start-date chips) live in a [data-group] box;
       ordinary fields in .lp-field. check() takes a field name. */
    function groupOf(name) { return form.querySelector('[data-group="' + name + '"]'); }
    function check(name) {
      if (typeof name !== 'string') name = name.name;
      var rule = rules[name];
      if (!rule) return true;
      var el = form.elements[name];
      var msg = rule(String((el && el.value) || '').trim());
      var group = groupOf(name);
      var box = group || el.closest('.lp-field');
      var err = box.querySelector('.lp-field__error');
      if (err) err.textContent = msg;
      (group || el).setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }
    function isInvalid(name) { return (groupOf(name) || form.elements[name]).getAttribute('aria-invalid') === 'true'; }

    Object.keys(rules).forEach(function (name) {
      if (groupOf(name)) {
        form.addEventListener('change', function (e) { if (e.target.name === name) check(name); });
        return;
      }
      var f = form.elements[name];
      f.addEventListener('change', function () { check(name); });
      f.addEventListener('input', function () { if (isInvalid(name)) check(name); });
    });

    /* Budget slider (₹30K to ₹3L+), sent in the hidden "budget" field. The track
       is split in three equal parts, matching the marks: ₹30K–1.5L, ₹1.5L–3L,
       then the last third is ₹3L+. Amounts move in ₹10,000 steps and are sent
       as e.g. "₹1,20,000" or "₹3,00,000+". */
    var range = $('[data-budget-range]', form);
    if (range) {
      var shown = $('[data-budget-value]', form);
      var hint = $('[data-budget-hint]', form);
      var hidden = form.elements.budget;
      var amountAt = function (pos) {
        var third = 100 / 3;
        if (pos > 2 * third) return null; // last third: ₹3L+
        var a = pos <= third ? 30000 + (pos / third) * 120000 : 150000 + ((pos - third) / third) * 150000;
        return Math.round(a / 10000) * 10000;
      };
      var hintFor = function (a) {
        if (a === null) return 'Shopify Plus or large project';
        if (a < 80000) return 'Starter or quick fixes';
        if (a < 150000) return 'Custom theme or redesign';
        return 'Advanced build or migration';
      };
      var paint = function () {
        var pos = +range.value;
        var a = amountAt(pos);
        var text = a === null ? '₹3,00,000+' : '₹' + a.toLocaleString('en-IN');
        range.style.setProperty('--pct', pos + '%');
        hidden.value = text; shown.textContent = text; hint.textContent = hintFor(a);
        range.setAttribute('aria-valuetext', text);
      };
      range.addEventListener('input', paint);
      range.addEventListener('change', paint);
      paint();
    }

    /* Phone box while typing (same idea as the main site's forms):
       India (+91): digits only, a leading 0 or pasted 91 is dropped, stops at
       10 digits and shows as 98565-12919. Other countries: digits and spaces,
       up to 14 digits. The cursor stays after the same digit. */
    var phoneInput = form.elements.phone;
    function tidyPhone() {
      var v = phoneInput.value;
      var caret = phoneInput.selectionStart == null ? v.length : phoneInput.selectionStart;
      var before = v.slice(0, caret).replace(/\D/g, '').length;
      var digits = v.replace(/\D/g, '');
      var out;
      if (!form.elements.country || form.elements.country.value === '+91') {
        var zeros = digits.match(/^0*/)[0].length;
        digits = digits.slice(zeros); before = Math.max(0, before - zeros);
        if (digits.length > 10 && digits.indexOf('91') === 0) { digits = digits.slice(2); before = Math.max(0, before - 2); }
        digits = digits.slice(0, 10);
        out = digits.length > 5 ? digits.slice(0, 5) + '-' + digits.slice(5) : digits;
      } else {
        out = ''; var count = 0, rest = v.replace(/[^\d ]/g, '');
        for (var i = 0; i < rest.length && count < 14; i++) {
          var c = rest.charAt(i);
          if (c === ' ') { if (out && out.slice(-1) !== ' ') out += ' '; continue; }
          out += c; count++;
        }
        digits = out.replace(/\D/g, '');
      }
      if (out === v) return;
      phoneInput.value = out;
      before = Math.min(before, digits.length);
      var pos = 0, seen = 0;
      while (pos < out.length && seen < before) { if (/\d/.test(out.charAt(pos))) seen++; pos++; }
      try { phoneInput.setSelectionRange(pos, pos); } catch (err) {}
    }
    phoneInput.addEventListener('input', tidyPhone);

    var country = form.elements.country;
    if (country) {
      // Closed dropdown shows flag + code only; the open list shows the country names too
      var labels = Array.prototype.map.call(country.options, function (o) { return o.text; });
      var compact = function () {
        Array.prototype.forEach.call(country.options, function (o, i) {
          o.text = o.selected ? labels[i].split(' ').slice(0, 2).join(' ') : labels[i];
        });
      };
      var full = function () { Array.prototype.forEach.call(country.options, function (o, i) { o.text = labels[i]; }); };
      country.addEventListener('mousedown', full);
      country.addEventListener('focus', full);
      country.addEventListener('change', function () {
        compact();
        var p = form.elements.phone;
        var india = country.value === '+91';
        var desk = india ? '98565-12919' : 'Phone number';
        var mob = india ? '98565-12919 *' : 'Phone number *';
        p.setAttribute('data-ph-desktop', desk);
        p.setAttribute('data-ph-mobile', mob);
        p.placeholder = phoneMQ.matches ? mob : desk;
        if (p.value) { tidyPhone(); check('phone'); }
      });
      country.addEventListener('blur', compact);
      compact();
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.hidden = true;
      var firstBad = null;
      // Check in on-screen order, so the first problem shown is the one we jump to
      var boxOf = function (n) { return groupOf(n) || form.elements[n]; };
      Object.keys(rules).sort(function (a, b) {
        return boxOf(a).compareDocumentPosition(boxOf(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      }).forEach(function (name) {
        if (!check(name) && !firstBad) firstBad = name;
      });
      if (firstBad) {
        var g = groupOf(firstBad);
        var target = g ? g.querySelector('input') : form.elements[firstBad];
        if (g) g.scrollIntoView({ block: 'center', behavior: 'smooth' });
        target.focus({ preventScroll: !!g });
        return;
      }

      // /handlers/landing-consultation.php reads every field separately
      var data = new FormData(form);
      data.set('phone', form.elements.phone.value.replace(/[\s().-]/g, ''));
      data.append('page_url', window.location.href); // keeps gclid / utm_* tags from the ad click

      button.disabled = true;
      button.textContent = 'Sending...';

      fetch(form.getAttribute('action'), { method: 'POST', body: data })
        .then(function (r) { return r.text().then(function (t) { return { ok: r.ok, text: t.trim() }; }); })
        .then(function (res) {
          if (res.ok && res.text.indexOf('Message sent successfully') !== -1) {
            // Hand the name + number to the thank-you page via sessionStorage (never in the URL)
            try {
              sessionStorage.setItem('lp_lead', JSON.stringify({
                name: form.elements.name.value.trim().split(/\s+/)[0],
                phone: form.elements.country.value + ' ' + form.elements.phone.value.trim()
              }));
            } catch (err) {}
            window.location.href = 'thank-you';
            return;
          } else {
            status.textContent = res.text && res.text.length < 160 && res.text.indexOf('<') === -1
              ? res.text : 'Unable to send your request. Please try again later.';
            status.hidden = false;
          }
        })
        .catch(function () {
          status.textContent = 'Something went wrong. Please try again.';
          status.hidden = false;
        })
        .then(function () {
          button.disabled = false;
          button.innerHTML = buttonHTML;
        });
    });
  }

  /* ---------- 5. Thank-you page ---------- */
  function initThankYou() {
    if (!document.body.hasAttribute('data-lp-thank-you')) return;
    var lead = null;
    try { lead = JSON.parse(sessionStorage.getItem('lp_lead') || 'null'); } catch (err) {}
    if (lead) {
      var nameEl = $('[data-lp-ty-name]');
      if (nameEl && lead.name) nameEl.textContent = ', ' + lead.name;
      var phoneWrap = $('[data-lp-ty-phone-wrap]');
      if (phoneWrap && lead.phone) {
        $('[data-lp-ty-phone]').textContent = lead.phone;
        phoneWrap.hidden = false;
      }
      // Google Ads / GTM: count the conversion once per real submission (not on refresh)
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'lp_thank_you' });
      try { sessionStorage.removeItem('lp_lead'); sessionStorage.setItem('lp_lead_shown', JSON.stringify(lead)); } catch (err) {}
    } else {
      // Refresh of the thank-you page: show the details again, without a second conversion
      try { lead = JSON.parse(sessionStorage.getItem('lp_lead_shown') || 'null'); } catch (err) {}
      if (lead) {
        if (lead.name) $('[data-lp-ty-name]').textContent = ', ' + lead.name;
        if (lead.phone) { $('[data-lp-ty-phone]').textContent = lead.phone; $('[data-lp-ty-phone-wrap]').hidden = false; }
      }
    }
  }

  // These never measure the page, so they can run straight away
  initForm();
  initThankYou();
  initConsultLinks();
  initMobilePlaceholders();
  var y = $('[data-lp-year]');
  if (y) y.textContent = new Date().getFullYear();

  // Sliders, header and counters measure the layout. Measuring before landing.css has
  // arrived makes Firefox paint the page unstyled for a moment, so wait for the stylesheet
  // (the <link> sets window.lpCssReady from its onload / onerror).
  function initLayout() {
    initHeader();
    initSlider();
    initSnapSlider();
    initCountUp();
    initResultsToggle();
    initStepsSlider();
    initCases();
  }
  var css = document.getElementById('lp-css');
  if (!css || window.lpCssReady) {
    initLayout();
  } else {
    var started = false;
    var start = function () { if (!started) { started = true; initLayout(); } };
    css.addEventListener('load', start);
    css.addEventListener('error', start);
    window.addEventListener('load', start); // safety net
  }
})();
