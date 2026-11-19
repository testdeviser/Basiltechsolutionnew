/* ==========================================================================
   Basil Tech — Shopify Agency Homepage
   Vanilla JS, no dependencies. Loaded with `defer`.
   ========================================================================== */
/* ==========================================================================
   ✏️  EDIT HERE — Banner title rotating words
   --------------------------------------------------------------------------
   The banner title reads:   WE BUILD  SHOPIFY <word>  THAT SELLS.
   Each entry below is one rotating word, shown in this order and looped.

   - word  : the changing word (written normally; it is shown in CAPITALS)
   - icons : the three icons shown on the floor line under the title while
             this word is on screen. Pick any three names from this list:

             store, cart, checkout, delivery, growth,
             database, transfer, upload, seo, launch,
             code, theme, integrations, speed, tested,
             design, palette, layouts, mobile, conversion

   Add, remove or reorder entries freely. Keep each word short (about 11
   letters max, like "Experiences") so it fits on one line on small phones.
   ========================================================================== */
var HERO_WORDS = [
  { word: 'Experiences', icons: ['design', 'mobile', 'conversion'] },
  { word: 'Brands',      icons: ['palette', 'store', 'growth'] },
  { word: 'Websites',    icons: ['code', 'speed', 'launch'] }
];

/* How long each word stays on screen, in milliseconds (2200 = 2.2 seconds) */
var HERO_WORD_DELAY = 2200;

(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------
     Intro loader: "We are Shopify Agency" types in letter by letter
     (each with its own entrance), the B. mark punctuates it, then the
     mark flies into the header and the full logo wipes open.
     ------------------------------------------------------------------ */
  function initLoader() {
    var root = document.documentElement;
    var loader = $('[data-loader]');
    if (!loader) return;
    if (!root.classList.contains('is-loading')) { loader.remove(); return; }
    window.__basilLoader = true;

    var FX = ['rise', 'spin', 'flip', 'drop', 'blur', 'stretch', 'skew', 'zoom', 'turn'];
    var n = 0;
    $$('[data-split]', loader).forEach(function (word) {
      var text = word.textContent;
      word.textContent = '';
      text.split('').forEach(function (ch) {
        var span = document.createElement('span');
        span.className = 'loader__char fx-' + FX[n % FX.length];
        span.style.setProperty('--i', n++);
        span.textContent = ch;
        word.appendChild(span);
      });
    });
    loader.style.setProperty('--n', n);

    var mark = $('[data-loader-mark]', loader);
    var logo = $('.site-header__logo img');
    var holdTimer, left = false;
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

    function leave() {
      if (left) return;
      left = true;
      clearTimeout(holdTimer);
      loader.classList.add('is-leaving');

      setTimeout(function () {
        /* Fly the B mark onto the mark at the start of the header logo */
        var m = mark.getBoundingClientRect();
        var t = logo ? logo.getBoundingClientRect() : null;
        if (t && t.height) {
          var s = t.height / m.height;
          mark.style.transform = 'translate(' + (t.left - m.left) + 'px,' + (t.top - m.top) + 'px) scale(' + s + ')';
        }
        loader.classList.add('is-out', 'is-landed');
        root.classList.remove('is-loading');
        root.classList.add('is-intro');
        setTimeout(function () { loader.remove(); }, 1300);
      }, 420);
    }

    /* Start once the display font is in (capped so a slow font never stalls it) */
    var fonts = document.fonts && document.fonts.load ? document.fonts.load('1em Anton') : Promise.resolve();
    Promise.race([fonts, wait(1200)]).then(function () {
      loader.classList.add('is-active');
      var hold = 350 + n * 70 + 1250; /* last letter in + the dot + a beat */
      holdTimer = setTimeout(leave, hold);
    });
    loader.addEventListener('click', leave);
  }

  /* ------------------------------------------------------------------
     Hero: rotating service word ("Shopify Stores → Migration → …")
     ------------------------------------------------------------------ */
  function initRotator() {
    var rot = $('[data-rotator]');
    if (!rot) return;
    var words = (typeof HERO_WORDS !== 'undefined' && HERO_WORDS.length)
      ? HERO_WORDS.map(function (w) { return w.word; })
      : rot.getAttribute('data-words').split('|');
    var current = $('.hero__rotator-word', rot);
    var sweep = $('.hero__rotator-sweep', rot);
    var index = 0;
    var DELAY = (typeof HERO_WORD_DELAY !== 'undefined') ? HERO_WORD_DELAY : 2200;

    function build(word) {
      var el = document.createElement('span');
      el.className = 'hero__rotator-word';
      word.split('').forEach(function (ch, i) {
        var c = document.createElement('span');
        c.className = 'hero__rotator-char';
        c.style.setProperty('--i', i);
        c.textContent = ch;
        el.appendChild(c);
      });
      return el;
    }
    function fit() { rot.style.width = current.offsetWidth + 'px'; }

    var first = build(words[0]);
    rot.replaceChild(first, current);
    current = first;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    fit();
    window.addEventListener('resize', fit);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function next() {
      index = (index + 1) % words.length;
      var old = current;
      var incoming = build(words[index]);

      // Measure the new word off-screen so the line can glide to its width
      incoming.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0';
      rot.insertBefore(incoming, sweep);
      var width = incoming.offsetWidth;

      old.classList.remove('is-in');
      old.classList.add('is-out');
      rot.classList.remove('is-sweeping');
      void rot.offsetWidth; // restart the sweep animation
      rot.classList.add('is-sweeping');
      rot.style.width = width + 'px';

      // Swap while the bar fully covers the word
      setTimeout(function () {
        old.remove();
        incoming.style.cssText = '';
        incoming.classList.add('is-in');
        current = incoming;
        document.dispatchEvent(new CustomEvent('hero:word', { detail: { word: words[index] } }));
      }, 260);
    }

    var timer = setInterval(next, DELAY);
    document.addEventListener('visibilitychange', function () {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(next, DELAY);
    });
  }

  /* ------------------------------------------------------------------
     Hero icons: tiles drift with the pointer at different depths
     ------------------------------------------------------------------ */
  function initHeroIcons() {
    var root = $('[data-hero-icons]');
    if (!root || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var hero = root.closest('.hero'), frame = 0, x = 0, y = 0;
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        root.style.setProperty('--px', x.toFixed(3));
        root.style.setProperty('--py', y.toFixed(3));
      });
    });
    hero.addEventListener('mouseleave', function () {
      root.style.setProperty('--px', 0);
      root.style.setProperty('--py', 0);
    });
  }

  /* ------------------------------------------------------------------
     Hero journey icons: the five steps on the horizon swap to match the
     rotating title word (Stores / Migration / Development / Design)
     ------------------------------------------------------------------ */
  function initJourney() {
    var steps = $$('.hero__step');
    if (!steps.length) return;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Icon library — the names used in HERO_WORDS at the top of this file
    var ICONS = {
      store: ['Store', '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'],
      cart: ['Cart', '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>'],
      checkout: ['Checkout', '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>'],
      delivery: ['Delivery', '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'],
      growth: ['Growth', '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>'],
      database: ['Old platform data', '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>'],
      transfer: ['Transfer', '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>'],
      upload: ['Upload to Shopify', '<path d="M12 13v8"/><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="m8 17 4-4 4 4"/>'],
      seo: ['SEO protected', '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'],
      launch: ['Launch', '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>'],
      code: ['Code', '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>'],
      theme: ['Theme', '<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>'],
      integrations: ['Integrations', '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>'],
      speed: ['Speed', '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'],
      tested: ['Tested', '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'],
      design: ['Design', '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>'],
      palette: ['Brand colours', '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z"/>'],
      layouts: ['Layouts', '<rect width="18" height="7" x="3" y="3" rx="1"/><rect width="9" height="7" x="3" y="14" rx="1"/><rect width="5" height="7" x="16" y="14" rx="1"/>'],
      mobile: ['Mobile-first', '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>'],
      conversion: ['Conversion', '<path d="m9 9 5 12 1.8-5.2L21 14Z"/><path d="M7.2 2.2 8 5.1"/><path d="m5.1 8-2.9-.8"/><path d="M14 4.1 12 6"/><path d="m6 12-1.9 2"/>']
    };
    var setFor = function (word) {
      var entry = (typeof HERO_WORDS !== 'undefined' ? HERO_WORDS : []).filter(function (w) {
        return String(w.word).toLowerCase() === String(word).toLowerCase();
      })[0];
      return entry ? entry.icons.map(function (n) { return ICONS[n] || ICONS.store; }) : null;
    };
    var svg = function (paths) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
    };

    // Start with the first word's icons
    if (typeof HERO_WORDS !== 'undefined' && HERO_WORDS[0]) {
      var first = setFor(HERO_WORDS[0].word);
      if (first) steps.forEach(function (step, i) { step.innerHTML = svg(first[i][1]); step.title = first[i][0]; });
    }

    document.addEventListener('hero:word', function (e) {
      var set = setFor(e.detail.word);
      if (!set) return;
      steps.forEach(function (step, i) {
        var swap = function () { step.innerHTML = svg(set[i][1]); step.title = set[i][0]; };
        if (reduced) { swap(); return; }
        // Flip out → swap → flip in, one icon after another (left to right)
        setTimeout(function () {
          step.classList.remove('is-flip-in');
          step.classList.add('is-flip-out');
          setTimeout(function () {
            swap();
            step.classList.remove('is-flip-out');
            void step.offsetWidth;
            step.classList.add('is-flip-in');
          }, 180);
        }, i * 70);
      });
    });
  }

  /* ------------------------------------------------------------------
     About stats (desktop ≥1200px): count up from 0 once the visitor has
     scrolled to them (fully visible, above the bottom fifth of the screen)
     ------------------------------------------------------------------ */
  function initAboutStats() {
    var stats = $$('.about .stat__value');
    if (!stats.length || !('IntersectionObserver' in window)) return;
    if (!window.matchMedia('(min-width: 1200px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    stats.forEach(function (el) {
      var num = el.firstChild;                       // the text node before the +/% span
      var target = parseInt(num.textContent, 10);
      if (!target) return;
      num.textContent = '0';
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        var start = performance.now(), dur = 2200;
        (function tick(now) {
          var t = Math.min(1, (now - start) / dur);
          num.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
          if (t < 1) requestAnimationFrame(tick);
        })(start);
      }, { threshold: 1, rootMargin: '0px 0px -20% 0px' });  // fully on screen and well into view
      io.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     Why us cards (desktop ≥1200px, mouse): the glow follows the pointer
     ------------------------------------------------------------------ */
  function initWhySpotlight() {
    if (!window.matchMedia('(min-width: 1200px) and (hover: hover) and (pointer: fine)').matches) return;
    $$('.why-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ------------------------------------------------------------------
     Start-your-project pop-up: opened by [data-popup-open] (banner button).
     Closes on ×, backdrop click or Escape; keeps keyboard focus inside.
     ------------------------------------------------------------------ */
  function initProjectPopup() {
    var modal = $('[data-project-modal]');
    if (!modal) return;
    var dialog = $('.project-modal__dialog', modal);
    var root = document.documentElement;
    var lastTrigger = null, closeTimer = 0;
    var focusables = function () {
      return $$('a[href], button:not([disabled]), input, select, textarea', dialog)
        .filter(function (el) { return el.offsetParent !== null; });
    };

    function open(trigger) {
      clearTimeout(closeTimer);
      lastTrigger = trigger || null;
      modal.hidden = false;
      root.classList.add('modal-open');
      void modal.offsetWidth;                 // let the closed state paint first
      modal.classList.add('is-open');
      setTimeout(function () { var f = $('#pf-name', modal); if (f) f.focus(); }, 80);
    }
    function close() {
      modal.classList.remove('is-open');
      root.classList.remove('modal-open');
      closeTimer = setTimeout(function () { modal.hidden = true; }, 380);
      if (lastTrigger) lastTrigger.focus();
    }

    $$('[data-popup-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); open(btn); });
    });
    $$('[data-modal-close]', modal).forEach(function (el) { el.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {                  // keep focus inside the dialog
        var f = focusables(); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------
     Service page "design anatomy": numbered pins on the example product
     page ↔ explanation list. Hover/focus either side to highlight both;
     steps through the points on its own until the visitor interacts.
     ------------------------------------------------------------------ */
  /* =========================================================
     Mobile section tabs (phones only): show one callout at a time and
     light up its area on the phone; cycles until the visitor taps a tab.
     ========================================================= */
  function initMobileTabs() {
    var root = $('[data-mtabs]');
    if (!root) return;
    var tabs = $$('[data-mtab]', root), chips = $$('[data-mchip]', root), areas = $$('[data-m]', root);
    if (!tabs.length) return;
    var current = 1, timer = 0, mq = window.matchMedia('(max-width: 767px)');

    function show(n) {
      current = n;
      tabs.forEach(function (t) {
        var on = +t.getAttribute('data-mtab') === n;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', String(on));
      });
      chips.forEach(function (c) { c.classList.toggle('is-active', +c.getAttribute('data-mchip') === n); });
      areas.forEach(function (a) { a.classList.toggle('is-focus', +a.getAttribute('data-m') === n); });
      place();
    }
    // Float the active callout on the phone: inside the bottom of the gallery,
    // or just above the other areas, inset from the phone's edges.
    function place() {
      if (!mq.matches) return;
      var chip = $('[data-mchip="' + current + '"]', root), area = $('[data-m="' + current + '"]', root), phone = $('.sd-phone', root);
      if (!chip || !area || !phone) return;
      var s = root.getBoundingClientRect(), a = area.getBoundingClientRect(), ph = phone.getBoundingClientRect();
      var h = chip.offsetHeight, top = (current === 1 ? a.bottom - h - 12 : a.top - h - 10) - s.top;
      root.style.setProperty('--mt-top', Math.max(top, ph.top - s.top + 8) + 'px');
      root.style.setProperty('--mt-left', (ph.left - s.left + 16) + 'px');
      root.style.setProperty('--mt-w', (ph.width - 32) + 'px');
    }
    function stop() { clearInterval(timer); timer = 0; }
    function start() {
      if (timer || !mq.matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(function () { show(current % tabs.length + 1); }, 4000);
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { stop(); root.__tapped = true; show(+t.getAttribute('data-mtab')); });
    });
    root.classList.add('has-mtabs');
    show(1);
    window.addEventListener('resize', place);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting && !root.__tapped) start(); else stop();
      }, { threshold: 0.4 }).observe(root);
    }
  }

  /* =========================================================
     About page timeline: fills the line and lights each node once
     the timeline scrolls into view.
     ========================================================= */
  /* ------------------------------------------------------------------
     Case studies listing: industry filter pills show/hide project cards
     ------------------------------------------------------------------ */
  function initCaseFilter() {
    var bar = $('[data-case-filters]');
    var grid = $('[data-case-grid]');
    if (!bar || !grid) return;
    var buttons = $$('[data-filter]', bar);
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-filter');
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        $$('[data-industry]', grid).forEach(function (item) {
          item.hidden = key !== 'all' && item.getAttribute('data-industry') !== key;
        });
      });
    });
  }

  /* Blog listing: topic tabs + search filter the cards, update the count,
     hide the featured article while filtering, show an empty state */
  function initBlogFilter() {
    var grid = $('[data-blog-grid]');
    if (!grid) return;
    var tabs = $$('[data-blog-tab]');
    var search = $('[data-blog-search]');
    var featured = $('[data-blog-featured]');
    var count = $('[data-blog-count]');
    var noun = $('[data-blog-noun]');
    var empty = $('[data-blog-empty]');
    var reset = $('[data-blog-reset]');
    var pager = $('[data-blog-pager]');
    var items = $$('li[data-cat]', grid);
    var featuredHref = featured ? (featured.getAttribute('href') || '').replace(/^(\.\.\/|\/)+/, '') : '';
    var featuredItem = featuredHref ? items.filter(function (li) {
      var a = li.querySelector('a[href]');
      return a && a.getAttribute('href').replace(/^(\.\.\/|\/)+/, '') === featuredHref;
    })[0] : null;
    var current = 'all';
    /* Pagination: matching cards are split into pages of PER_PAGE; ?page=N keeps the page on reload / back. */
    var PER_PAGE = 9;
    var page = parseInt(new URLSearchParams(location.search).get('page'), 10) || 1;

    function apply() {
      var q = search ? search.value.trim().toLowerCase() : '';
      /* The featured article sits above the grid on the unfiltered view, so its card is left out there. */
      var showFeatured = !!featured && current === 'all' && q === '';
      var matches = items.filter(function (li) {
        if (showFeatured && li === featuredItem) return false;
        var cats = (li.getAttribute('data-cat') || '').split(/\s+/);
        var okCat = current === 'all' || cats.indexOf(current) !== -1;
        var okText = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
        return okCat && okText;
      });
      var shown = matches.length + (showFeatured && featuredItem ? 1 : 0);
      var pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
      page = Math.min(Math.max(1, page), pages);
      items.forEach(function (li) { li.hidden = true; });
      matches.slice((page - 1) * PER_PAGE, page * PER_PAGE).forEach(function (li) { li.hidden = false; });
      if (featured) featured.hidden = current !== 'all' || q !== '' || page !== 1;
      if (count) count.textContent = shown;
      if (noun) noun.textContent = shown === 1 ? 'article' : 'articles';
      if (empty) {
        empty.hidden = shown !== 0;
        // the message only exists in the page while it is shown
        var emptyText = empty.querySelector('[data-blog-empty-text]');
        if (emptyText) emptyText.textContent = shown === 0 ? 'No articles match your search yet.' : '';
      }
      renderPager(pages);
      syncUrl();
    }

    function renderPager(pages) {
      if (!pager) return;
      pager.hidden = pages < 2;
      pager.innerHTML = '';
      if (pages < 2) return;
      function btn(label, target, opts) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bl-pager__btn' + (opts.cls ? ' ' + opts.cls : '');
        b.innerHTML = label;
        if (opts.aria) b.setAttribute('aria-label', opts.aria);
        if (opts.current) { b.classList.add('is-active'); b.setAttribute('aria-current', 'page'); }
        if (opts.disabled) b.disabled = true;
        else b.addEventListener('click', function () { goTo(target); });
        pager.appendChild(b);
      }
      btn('<span aria-hidden="true">&larr;</span> Prev', page - 1, { cls: 'bl-pager__btn--step', aria: 'Previous page', disabled: page === 1 });
      for (var n = 1; n <= pages; n++) btn(String(n), n, { aria: 'Page ' + n, current: n === page });
      btn('Next <span aria-hidden="true">&rarr;</span>', page + 1, { cls: 'bl-pager__btn--step', aria: 'Next page', disabled: page === pages });
    }

    function syncUrl() {
      if (!window.history || !history.replaceState) return;
      var params = new URLSearchParams(location.search);
      if (page > 1) params.set('page', page); else params.delete('page');
      var qs = params.toString();
      history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    }

    function goTo(n) {
      page = n;
      apply();
      var list = $('#blog-list');
      if (list) list.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }

    function setTab(key) {
      current = key;
      page = 1;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-blog-tab') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { setTab(t.getAttribute('data-blog-tab')); });
    });
    if (search) search.addEventListener('input', function () { page = 1; apply(); });
    if (reset) reset.addEventListener('click', function () {
      if (search) search.value = '';
      setTab('all');
    });
    apply();
  }

  /* Read time, worked out from the article text (250 words a minute).
     Article pages: [data-read-time] counts this page's .ar-body.
     Blog listing: [data-read-time="../blog/<slug>"] loads that article and counts its .ar-body.
     The number written in the HTML stays as the fallback (e.g. when the page is opened from a folder). */
  function initReadTime() {
    var spans = $$('[data-read-time]');
    if (!spans.length) return;
    var WPM = 250;

    function minutes(el) {
      var words = (el.textContent || '').trim().split(/\s+/).length;
      return Math.max(1, Math.round(words / WPM)) + ' min read';
    }

    var cache = {};
    spans.forEach(function (span) {
      var url = span.getAttribute('data-read-time');
      if (!url) {
        var body = $('.ar-body');
        if (body) span.textContent = minutes(body);
        return;
      }
      if (!window.fetch || !window.DOMParser || location.protocol === 'file:') return;
      if (!cache[url]) {
        cache[url] = fetch(url).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          return r.text();
        }).then(function (html) {
          var body = new DOMParser().parseFromString(html, 'text/html').querySelector('.ar-body');
          if (!body) throw new Error('no article body');
          return minutes(body);
        });
      }
      cache[url].then(function (text) { span.textContent = text; }).catch(function () {});
    });
  }

  function initTimeline() {
    var items = $$('[data-timeline]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    items.forEach(function (el) { io.observe(el); });
  }


  function initAnatomy() {
    var root = $('[data-anatomy]');
    if (!root) return;
    var pins = $$('[data-pin]', root), items = $$('[data-anat-item]', root), areas = $$('[data-anat]', root);
    var count = items.length, current = 1, timer = 0;
    var pdpEl = $('[data-pdp]', root);
    var mq = window.matchMedia('(max-width: 767px)');

    function show(n) {
      current = n;
      pins.forEach(function (p) { p.classList.toggle('is-active', +p.getAttribute('data-pin') === n); });
      items.forEach(function (i) {
        var on = +i.getAttribute('data-anat-item') === n;
        i.classList.remove('is-active');
        if (on) { void i.offsetWidth; i.classList.add('is-active'); } // restart the progress bar
      });
      areas.forEach(function (a) { a.classList.toggle('is-focus', +a.getAttribute('data-anat') === n); });
      if (pdpEl) pdpEl.classList.add('has-focus');
    }
    function stop() { clearInterval(timer); timer = 0; root.classList.remove('is-playing'); }
    function start() {
      if (timer || root.classList.contains('is-before') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (mq.matches && root.__tapped) return; // on phones a tap stops auto-play for good
      root.classList.add('is-playing');
      show(current);
      timer = setInterval(function () { show(current % count + 1); }, mq.matches ? 4500 : 3200);
    }

    pins.concat(items).forEach(function (el) {
      var n = +(el.getAttribute('data-pin') || el.getAttribute('data-anat-item'));
      el.addEventListener('mouseenter', function () { stop(); show(n); });
      el.addEventListener('focus', function () { stop(); show(n); });
      el.addEventListener('click', function () { stop(); root.__tapped = true; show(n); });
    });
    root.addEventListener('mouseleave', start);

    // Before / After switch: Before shows a typical, unoptimised page
    var pdp = $('[data-pdp]', root);
    $$('[data-view]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var before = btn.getAttribute('data-view') === 'before';
        if (before === root.classList.contains('is-before')) return;
        $$('[data-view]', root).forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        });
        pdp.classList.add('is-swapping');
        setTimeout(function () {
          root.classList.toggle('is-before', before);
          pdp.classList.remove('is-swapping');
        }, 250);
        if (before) stop(); else { show(1); start(); }
      });
    });

    show(1);
    // Only auto-step while the section is on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }, { threshold: 0.3 }).observe(root);
    } else { start(); }
  }

  /* ------------------------------------------------------------------
     Header: solid, blurred background once the page has scrolled
     ------------------------------------------------------------------ */
  function initHeader() {
    var header = $('[data-header]');
    if (!header) return;
    var update = function () {
      header.classList.toggle('is-scrolled', (window.scrollY || 0) > 12);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------
     Mobile menu (≤991px): toggle, close on link tap / Escape / resize
     back to desktop, and lock page scroll while open. "Services" expands
     into a list of all services; tapping one opens its accordion card.
     ------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggles = $$('[data-menu-toggle]');
    var menu = $('[data-mobile-menu]');
    var header = $('[data-header]');
    if (!toggles.length || !menu) return;
    var toggle = toggles[0];

    function setOpen(open) {
      menu.classList.toggle('is-open', open);
      header.classList.toggle('is-menu-open', open);
      document.documentElement.classList.toggle('menu-open', open);
      toggles.forEach(function (t) {
        t.setAttribute('aria-expanded', String(open));
        if (t.classList.contains('menu-toggle')) t.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      if (open) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
    }

    setOpen(false);
    toggles.forEach(function (t) {
      t.addEventListener('click', function () {
        toggle = t;
        setOpen(!menu.classList.contains('is-open'));
      });
    });
    // Desktop dropdown: close when clicking anywhere outside it
    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('is-open') || menu.contains(e.target)) return;
      if (toggles.some(function (t) { return t.contains(e.target); })) return;
      setOpen(false);
    });
    // Release the scroll lock before jumping, otherwise the anchor scroll
    // can be swallowed while <html> is still overflow:hidden.
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var hash = a.getAttribute('href');
        var target = hash && hash.charAt(0) === '#' ? document.getElementById(hash.slice(1)) : null;
        setOpen(false);
        if (!target) return;
        e.preventDefault();
        window.requestAnimationFrame(function () {
          target.scrollIntoView();
          if (history.pushState) history.pushState(null, '', hash);
        });
      });
    });

    // Services: expandable list inside the menu
    $$('[data-mm-group]', menu).forEach(function (group) {
      var btn = $('.mm-group__toggle', group);
      btn.addEventListener('click', function () {
        var open = !group.classList.contains('is-open');
        group.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    var desktop = window.matchMedia('(min-width: 992px)');
    var onDesktop = function (e) { if (e.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onDesktop);
    else desktop.addListener(onDesktop);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
     Services mega menu (desktop). CSS opens it on hover / focus. Here:
     picking a service scrolls to Services and opens that accordion card;
     any click inside closes the panel until the pointer leaves; Escape
     closes it for keyboard users.
     ------------------------------------------------------------------ */
  function initMegaMenu() {
    $$('[data-mega]').forEach(function (item) {
      var link = $('.nav-link', item);

      function dismiss() { item.classList.add('is-dismissed'); }
      item.addEventListener('mouseleave', function () { item.classList.remove('is-dismissed'); });
      item.addEventListener('focusout', function (e) {
        if (!item.contains(e.relatedTarget)) item.classList.remove('is-dismissed');
      });

      $$('.mega a', item).forEach(function (a) {
        a.addEventListener('click', dismiss);
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && item.contains(document.activeElement)) {
          dismiss();
          link.focus();
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     Marquees: duplicate each track's items once so the -50% loop is
     seamless. Clones are hidden from assistive tech.
     ------------------------------------------------------------------ */
  function initMarquees() {
    // A track marked data-marquee-mirror is filled from the track before it, in reverse
    // order, so each card exists only once in the HTML (no duplicate crawlable text).
    $$('[data-marquee-mirror]').forEach(function (track) {
      var source = track.previousElementSibling;
      if (!source || track.children.length) return;
      Array.prototype.slice.call(source.children).reverse().forEach(function (item) {
        var copy = item.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        $$('a, button, input, [tabindex]', copy).forEach(function (el) { el.setAttribute('tabindex', '-1'); });
        track.appendChild(copy);
      });
    });
    $$('[data-marquee]').forEach(function (track) {
      var items = Array.prototype.slice.call(track.children);
      items.forEach(function (item) {
        var clone = item.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        $$('a, button, input, [tabindex]', clone).forEach(function (el) { el.setAttribute('tabindex', '-1'); });
        track.appendChild(clone);
      });
    });
  }

  /* ------------------------------------------------------------------
     Services accordion: one panel open at a time; clicking the open
     panel closes it.
     ------------------------------------------------------------------ */
  function initServices() {
    var root = $('[data-accordion]');
    if (!root) return;
    var items = $$('.acc-item', root);

    items.forEach(function (item) {
      var trigger = $('.acc-item__trigger', item);
      trigger.addEventListener('click', function () {
        var willOpen = !item.classList.contains('is-open');
        items.forEach(function (other) {
          var open = other === item && willOpen;
          other.classList.toggle('is-open', open);
          $('.acc-item__trigger', other).setAttribute('aria-expanded', String(open));
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     FAQ: category tabs filter the list; questions expand one at a time.
     Switching category collapses everything.
     ------------------------------------------------------------------ */
  function initFaq() {
    var root = $('[data-faq]');
    if (!root) return;
    var cats = $$('.faq-cat', root);
    var items = $$('.faq-item', root);

    function setOpen(target) {
      items.forEach(function (item) {
        var open = item === target;
        item.classList.toggle('is-open', open);
        $('.faq-item__trigger', item).setAttribute('aria-expanded', String(open));
      });
    }

    cats.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-cat');
        cats.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        items.forEach(function (item) {
          item.hidden = item.getAttribute('data-cat') !== cat;
        });
        setOpen(null);
      });
    });

    items.forEach(function (item) {
      $('.faq-item__trigger', item).addEventListener('click', function () {
        setOpen(item.classList.contains('is-open') ? null : item);
      });
    });
  }

  /* ------------------------------------------------------------------
     Process timeline: rings light up and connector lines fill as the
     section scrolls through the viewport. Connectors are hidden on the
     last step of each visual row.
     ------------------------------------------------------------------ */
  function initProcess() {
    var steps = $$('[data-steps] .step');
    if (!steps.length) return;
    var nodes = steps.map(function (s) { return $('[data-node]', s); });
    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight;
      var firstTop = nodes[0].getBoundingClientRect().top;
      var lastTop = nodes[nodes.length - 1].getBoundingClientRect().top;
      var startY = vh * 0.88;
      var endY = vh * 0.22;
      var rowsTall = lastTop - firstTop;
      var travelled = Math.min(1, Math.max(0, (startY - firstTop) / Math.max(1, startY - endY + rowsTall)));
      var reached = travelled * (nodes.length + 0.5);

      nodes.forEach(function (node, i) {
        var line = $('.step__line', node);
        var fill = $('.step__fill', node);
        var next = nodes[i + 1];
        var top = node.getBoundingClientRect().top;
        line.style.visibility = (!next || next.getBoundingClientRect().top !== top) ? 'hidden' : 'visible';
        fill.style.width = Math.min(100, Math.max(0, (reached - i - 0.5) * 100)) + '%';
        steps[i].classList.toggle('is-active', reached >= i + 0.5);
      });
    }

    function schedule() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe($('[data-steps]'));
    update();
  }

  /* ------------------------------------------------------------------
     Sliders: case studies (≤1199px), blog (≤991px), industries (≤575px) use
     arrows + dots; the Process row (≤1199px) is a swipe-only row with a
     right-edge fade. Slick-style
     behaviour without jQuery:
     the track is a CSS scroll-snap row (native touch swipe); this adds
     prev/next arrows, dots, mouse drag and arrow-key support. Slides per
     view are set in CSS at each breakpoint.
     ------------------------------------------------------------------ */
  function initSliders() {
    $$('[data-slider]').forEach(function (root) {
      var track = $('[data-slider-track]', root);
      var slides = Array.prototype.slice.call(track.children);
      var prev = $('[data-slider-prev]', root);
      var next = $('[data-slider-next]', root);
      var dotsWrap = $('[data-slider-dots]', root);
      var dots = [];
      var ticking = false;

      // Distance from one slide to the next (slide width + any CSS gap).
      function step() {
        return (slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : slides[0].offsetWidth) || 1;
      }
      function isActive() { return track.scrollWidth > track.clientWidth + 1; }
      function perView() { return Math.max(1, Math.round((track.clientWidth + step() - slides[0].offsetWidth) / step())); }
      function pageCount() { return slides.length - perView() + 1; }
      function current() { return Math.round(track.scrollLeft / step()); }

      function goTo(index) {
        var i = Math.max(0, Math.min(index, pageCount() - 1));
        track.scrollTo({ left: i * step(), behavior: 'smooth' });
      }

      function buildDots() {
        if (!dotsWrap) return; // controls are optional (e.g. the Process row has none)
        var count = isActive() ? pageCount() : 0;
        if (dots.length === count) return;
        dotsWrap.innerHTML = '';
        dots = [];
        for (var i = 0; i < count; i++) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'slider-dot';
          dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
          dot.addEventListener('click', goTo.bind(null, i));
          dotsWrap.appendChild(dot);
          dots.push(dot);
        }
      }

      function update() {
        ticking = false;
        buildDots();
        var i = current();
        dots.forEach(function (d, n) {
          d.classList.toggle('is-active', n === i);
          d.setAttribute('aria-current', n === i ? 'true' : 'false');
        });
        // Only focusable (for arrow keys) while it is actually a slider.
        if (isActive()) track.setAttribute('tabindex', '0'); else track.removeAttribute('tabindex');
        var atStart = track.scrollLeft <= 1;
        var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
        // Lets CSS drop edge fades once there is nothing more to scroll to.
        root.classList.toggle('is-at-start', atStart);
        root.classList.toggle('is-at-end', atEnd);
        if (prev) prev.disabled = atStart;
        if (next) next.disabled = atEnd;
      }

      function schedule() {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      }

      if (prev) prev.addEventListener('click', function () { goTo(current() - 1); });
      if (next) next.addEventListener('click', function () { goTo(current() + 1); });

      track.addEventListener('keydown', function (e) {
        if (!isActive()) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current() - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current() + 1); }
      });

      // Mouse drag (touch and trackpads already scroll natively).
      var startX = 0, startScroll = 0, dragging = false, moved = false;
      track.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !isActive()) return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startScroll = track.scrollLeft;
        track.classList.add('is-dragging');
      });
      track.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX;
        // Capture the pointer only once it is really a drag: capturing on press would send a
        // plain click to the track instead of the link under the mouse.
        if (!moved && Math.abs(dx) > 4) {
          moved = true;
          try { track.setPointerCapture(e.pointerId); } catch (err) { /* pointer already released */ }
        }
        if (moved) track.scrollLeft = startScroll - dx;
      });
      function endDrag() {
        if (!dragging) return;
        dragging = false;
        track.classList.remove('is-dragging');
        goTo(current());
      }
      // Stop the browser's native link/image drag from hijacking the swipe.
      track.addEventListener('dragstart', function (e) { e.preventDefault(); });
      track.addEventListener('pointerup', endDrag);
      track.addEventListener('pointercancel', endDrag);
      // Don't treat the end of a drag as a click on something inside a slide.
      track.addEventListener('click', function (e) {
        if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
      }, true);

      track.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(track);

      update();
    });
  }

  /* ------------------------------------------------------------------
     Footer accordion (≤767px): the link columns collapse behind their
     headings. Above that the triggers are disabled, so they read as
     plain headings and every panel stays open.
     ------------------------------------------------------------------ */
  function initFooterAccordion() {
    var triggers = $$('.footer-acc__trigger');
    if (!triggers.length) return;
    var mobile = window.matchMedia('(max-width: 767px)');

    function apply() {
      triggers.forEach(function (btn) {
        var col = btn.closest('.footer-col');
        if (mobile.matches) {
          btn.disabled = false;
          btn.setAttribute('aria-expanded', String(col.classList.contains('is-open')));
        } else {
          btn.disabled = true;
          btn.removeAttribute('aria-expanded');
        }
      });
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var col = btn.closest('.footer-col');
        var open = !col.classList.contains('is-open');
        col.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });

    if (mobile.addEventListener) mobile.addEventListener('change', apply);
    else mobile.addListener(apply);
    apply();
  }

  /* ------------------------------------------------------------------
     Contact launcher (all devices): one button opens WhatsApp / Call /
     Email. Closes on the ✕, Escape, an outside click/tap or picking an
     option.
     ------------------------------------------------------------------ */
  function initFabDial() {
    var root = $('[data-fab-dial]');
    if (!root) return;
    var toggle = $('[data-fab-toggle]', root);

    function setOpen(open) {
      root.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close contact options' : 'Contact us');
    }

    toggle.addEventListener('click', function () { setOpen(!root.classList.contains('is-open')); });

    $$('.fab-dial__option', root).forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('click', function (e) {
      if (root.classList.contains('is-open') && !root.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
     Blog article: highlight the "On this page" link for the section in view
     ------------------------------------------------------------------ */
  function initArticleToc() {
    // The article has one table of contents in its markup; the mobile dropdown gets a copy of it
    var mobileList = $('[data-toc-mobile]');
    var deskList = $('[data-toc] .ar-toc__list');
    if (mobileList && deskList && !mobileList.children.length) {
      Array.prototype.forEach.call(deskList.children, function (li) {
        var copy = li.cloneNode(true);
        copy.querySelectorAll('[data-toc-link]').forEach(function (a) { a.removeAttribute('data-toc-link'); });
        mobileList.appendChild(copy);
      });
    }
    $$('.ar-toc-mobile a').forEach(function (a) { a.addEventListener('click', function () { a.closest('details').open = false; }); });
    var links = $$('[data-toc] [data-toc-link]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var heads = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    function setActive(id) {
      links.forEach(function (a) { a.classList.toggle('is-active', a === byId[id]); });
      // keep the highlighted item visible inside the scrolling list (the title above it stays fixed)
      var a = byId[id], list = a && a.closest('.ar-toc__list'), li = a && a.parentElement;
      if (list && (li.offsetTop < list.scrollTop || li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight)) list.scrollTop = li.offsetTop - list.clientHeight / 3;
    }
    var io = new IntersectionObserver(function () {
      var current = heads[0];
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < 140) current = h; });
      if (current) setActive(current.id);
    }, { rootMargin: '-120px 0px -60% 0px', threshold: [0, 1] });
    heads.forEach(function (h) { io.observe(h); });
    window.addEventListener('scroll', function () {
      var current = heads[0];
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < 140) current = h; });
      if (current) setActive(current.id);
    }, { passive: true });

  }

  /* ------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------ */
  function initYear() {
    var el = $('[data-year]');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  initLoader();
  initHeader();
  initRotator();
  initJourney();
  initHeroIcons();
  initAboutStats();
  initWhySpotlight();
  initMobileMenu();
  initMegaMenu();
  initMarquees();
  initServices();
  initFaq();
  initProcess();
  initSliders();
  initFooterAccordion();
  initFabDial();
  initProjectPopup();
  initAnatomy();
  initTimeline();
  initCaseFilter();
  initBlogFilter();
  initReadTime();
  initArticleToc();
  initMobileTabs();
  initYear();
})();
