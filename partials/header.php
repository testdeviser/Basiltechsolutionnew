<?php /* Site header (desktop menu) + mobile menu.
   cur('key') marks the current page; each page lists its keys in $current.
   Shared by every main-site page: edit here once, upload this one file. */ ?>
<header class="site-header" data-header>
    <div class="site-header__inner">
      <a href="<?= $home ?>#top" class="site-header__logo">
        <img src="/uploads/basil-logo.svg?v=1" alt="Basil Tech">
        <span class="site-header__divider" aria-hidden="true"></span>
        <img class="site-header__badge" src="/uploads/shopify-platinum-partner-white.svg?v=1" alt="Shopify Platinum Partner" width="136" height="44">
      </a>
      <nav class="site-nav" aria-label="Primary">
        <a href="/case-studies"<?= cur('nav:/case-studies') ?>>Case Studies</a>
        <!-- Services mega menu (desktop only; the nav is hidden below 992px) -->
        <div class="nav-item nav-item--mega" data-mega>
          <a href="/services" class="nav-link" aria-haspopup="true" aria-controls="mega-services"<?= cur('nav:/services') ?>>Services <svg class="nav-link__chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></a>
          <div class="mega" id="mega-services">
            <div class="mega__inner">
              <div class="mega__group">
                <a class="mega-item" href="/shopify-design"<?= cur('nav:/shopify-design') ?>>
                  <svg class="mega-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>
                  <span class="mega-item__text">
                    <span class="mega-item__title">Shopify Design</span>
                    <span class="mega-item__desc">Conversion-led storefronts your team can merchandise without a developer.</span>
                  </span>
                </a>
                <a class="mega-item" href="/shopify-dev"<?= cur('nav:/shopify-dev') ?>>
                  <svg class="mega-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/></svg>
                  <span class="mega-item__text">
                    <span class="mega-item__title">Shopify Development</span>
                    <span class="mega-item__desc">Custom themes engineered for speed, built on clean, maintainable Liquid.</span>
                  </span>
                </a>
              </div>
              <div class="mega__group">
                <a class="mega-item" href="/shopify-plus"<?= cur('nav:/shopify-plus') ?>>
                  <svg class="mega-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>
                  <span class="mega-item__text">
                    <span class="mega-item__title">Shopify Plus</span>
                    <span class="mega-item__desc">Multi-store, B2B and automation for high-growth and enterprise brands.</span>
                  </span>
                </a>
                <a class="mega-item" href="/ecommerce-growth-marketing"<?= cur('nav:/ecommerce-growth-marketing') ?>>
                  <svg class="mega-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></svg>
                  <span class="mega-item__text">
                    <span class="mega-item__title">Ecommerce Growth Marketing</span>
                    <span class="mega-item__desc">SEO, Google &amp; Meta ads, email &amp; SMS and conversion optimization.</span>
                  </span>
                </a>
              </div>
              <div class="mega__group">
                <a class="mega-item" href="/shopify-migration"<?= cur('nav:/shopify-migration') ?>>
                  <svg class="mega-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M21 3l-7 7"/><path d="M8 21H3v-5"/><path d="M3 21l7-7"/></svg>
                  <span class="mega-item__text">
                    <span class="mega-item__title">Shopify Migration</span>
                    <span class="mega-item__desc">Move to Shopify with careful data migration, URL redirects and SEO safeguards.</span>
                  </span>
                </a>
                <a class="mega-item" href="/shopify-apps-integrations"<?= cur('nav:/shopify-apps-integrations') ?>>
                  <svg class="mega-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>
                  <span class="mega-item__text">
                    <span class="mega-item__title">Apps &amp; Integrations</span>
                    <span class="mega-item__desc">Custom apps and reliable connections to your ERP, CRM and tools.</span>
                  </span>
                </a>
              </div>
              <div class="mega__aside">
                <p class="mega__heading">Get started</p>
                <ul class="mega__links">
                  <li><a href="/services"<?= cur('nav:/services#2') ?>>All Services <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></a></li>
                  <li><a href="/case-studies"<?= cur('nav:/case-studies#2') ?>>Case Studies <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></a></li>
                  <li><a href="<?= $home ?>#process">Our Process <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></a></li>
                  <li><a href="/industries"<?= cur('nav:/industries') ?>>Industries <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></a></li>
                </ul>
                <a href="#contact" class="btn btn--accent btn--bold mega__cta" data-popup-open aria-haspopup="dialog" aria-controls="project-modal">Start your project <span class="btn__arrow" aria-hidden="true">&rarr;</span></a>
              </div>
            </div>
          </div>
        </div>
        <a href="/about"<?= cur('nav:/about') ?>>About Us</a>
        <!-- Industries dropdown (desktop only) -->
        <div class="nav-item nav-item--mega nav-item--drop" data-mega>
          <a href="/industries" class="nav-link" aria-haspopup="true" aria-controls="mega-industries"<?= cur('nav:/industries#2') ?>>Industries <svg class="nav-link__chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></a>
          <div class="mega drop" id="mega-industries">
            <a class="drop-item" href="/industry-fashion-apparel"<?= cur('nav:/industry-fashion-apparel') ?>>
              <svg class="drop-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.4 6.6 16 4a4 4 0 0 1-8 0L3.6 6.6a1 1 0 0 0-.5 1.2l1.2 3.5a1 1 0 0 0 1.3.6L7 11.5V20a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-8.5l1.4.4a1 1 0 0 0 1.3-.6l1.2-3.5a1 1 0 0 0-.5-1.2z"/></svg>
              <span class="drop-item__title">Fashion &amp; Apparel</span>
            </a>
            <a class="drop-item" href="/industry-beauty-cosmetics"<?= cur('nav:/industry-beauty-cosmetics') ?>>
              <svg class="drop-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>
              <span class="drop-item__title">Beauty &amp; Cosmetics</span>
            </a>
            <a class="drop-item" href="/industry-food-beverage"<?= cur('nav:/industry-food-beverage') ?>>
              <svg class="drop-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v2M10 2v2M14 2v2"/></svg>
              <span class="drop-item__title">Food &amp; Beverage</span>
            </a>
            <a class="drop-item" href="/industry-health-wellness"<?= cur('nav:/industry-health-wellness') ?>>
              <svg class="drop-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/><path d="M3.2 12h4.3l1.5-3 3 6 1.5-3h7.3"/></svg>
              <span class="drop-item__title">Health &amp; Wellness</span>
            </a>
            <a class="drop-item" href="/industry-home-lifestyle"<?= cur('nav:/industry-home-lifestyle') ?>>
              <svg class="drop-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5H6V11a2 2 0 0 0-4 0z"/><path d="M4 18v2M20 18v2"/></svg>
              <span class="drop-item__title">Home &amp; Lifestyle</span>
            </a>
            <a class="drop-item" href="/industry-electronics"<?= cur('nav:/industry-electronics') ?>>
              <svg class="drop-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
              <span class="drop-item__title">Electronics</span>
            </a>
            <a class="drop__all" href="/industries"<?= cur('nav:/industries#3') ?>>All Industries <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></a>
          </div>
        </div>
        <a href="/blog/"<?= cur('nav:/blog/') ?>>Blog</a>
      </nav>
      <span class="site-header__actions">
        <a href="https://wa.me/917087079777" class="wa-mini" aria-label="Chat on WhatsApp: +91 7087079777" title="Chat on WhatsApp">
          <span class="wa-mini__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="#FFFFFF" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.36c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.21-8.24 8.21zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/></svg></span><span class="wa-mini__label"><small>Chat on WhatsApp</small><b>+91 7087079777</b></span>
        </a>
        <a href="/contact" class="hdr-contact"<?= cur('nav:/contact') ?>>Contact Us</a>
        <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu" data-menu-toggle>
          <span class="menu-toggle__bar" aria-hidden="true"></span>
          <span class="menu-toggle__bar" aria-hidden="true"></span>
        </button>
      </span>
    </div>
  </header>

  <!-- Mobile menu (shown at ≤991px via the header toggle) -->
  <div class="mobile-menu" id="mobile-menu" data-mobile-menu>
    <nav class="mobile-menu__nav" aria-label="Mobile">
      <a href="/case-studies"<?= cur('mm:/case-studies') ?>>Case Studies <span aria-hidden="true">&rarr;</span></a>
      <div class="mm-group" data-mm-group>
        <button type="button" class="mm-group__toggle" aria-expanded="false" aria-controls="mm-services">Services <svg class="mm-group__chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="mm-group__panel" id="mm-services"><div class="mm-group__inner">
          <a class="mm-sub" href="/services"<?= cur('mm:/services') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">All Services</span><span class="mm-sub__desc">See everything we offer in one place.</span></span>
          </a>
          <a class="mm-sub" href="/shopify-design"<?= cur('mm:/shopify-design') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Shopify Design</span><span class="mm-sub__desc">Conversion-led storefronts your team can merchandise without a developer.</span></span>
          </a>
          <a class="mm-sub" href="/shopify-dev"<?= cur('mm:/shopify-dev') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Shopify Development</span><span class="mm-sub__desc">Custom themes engineered for speed, built on clean, maintainable Liquid.</span></span>
          </a>
          <a class="mm-sub" href="/shopify-plus"<?= cur('mm:/shopify-plus') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Shopify Plus</span><span class="mm-sub__desc">Multi-store, B2B and automation for high-growth and enterprise brands.</span></span>
          </a>
          <a class="mm-sub" href="/shopify-migration"<?= cur('mm:/shopify-migration') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M21 3l-7 7"/><path d="M8 21H3v-5"/><path d="M3 21l7-7"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Shopify Migration</span><span class="mm-sub__desc">Move to Shopify with careful data migration, URL redirects and SEO safeguards.</span></span>
          </a>
          <a class="mm-sub" href="/shopify-apps-integrations"<?= cur('mm:/shopify-apps-integrations') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Apps &amp; Integrations</span><span class="mm-sub__desc">Custom apps and reliable connections to your ERP, CRM and tools.</span></span>
          </a>
          <a class="mm-sub" href="/ecommerce-growth-marketing"<?= cur('mm:/ecommerce-growth-marketing') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Ecommerce Growth Marketing</span><span class="mm-sub__desc">SEO, Google &amp; Meta ads, email &amp; SMS and conversion optimization.</span></span>
          </a>
        </div></div>
      </div>
      <a href="/about"<?= cur('mm:/about') ?>>About Us <span aria-hidden="true">&rarr;</span></a>
      <div class="mm-group" data-mm-group>
        <button type="button" class="mm-group__toggle" aria-expanded="false" aria-controls="mm-industries">Industries <svg class="mm-group__chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="mm-group__panel" id="mm-industries"><div class="mm-group__inner">
          <a class="mm-sub" href="/industries"<?= cur('mm:/industries') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">All Industries</span></span>
          </a>
          <a class="mm-sub" href="/industry-fashion-apparel"<?= cur('mm:/industry-fashion-apparel') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.4 6.6 16 4a4 4 0 0 1-8 0L3.6 6.6a1 1 0 0 0-.5 1.2l1.2 3.5a1 1 0 0 0 1.3.6L7 11.5V20a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-8.5l1.4.4a1 1 0 0 0 1.3-.6l1.2-3.5a1 1 0 0 0-.5-1.2z"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Fashion &amp; Apparel</span></span>
          </a>
          <a class="mm-sub" href="/industry-beauty-cosmetics"<?= cur('mm:/industry-beauty-cosmetics') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Beauty &amp; Cosmetics</span></span>
          </a>
          <a class="mm-sub" href="/industry-food-beverage"<?= cur('mm:/industry-food-beverage') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v2M10 2v2M14 2v2"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Food &amp; Beverage</span></span>
          </a>
          <a class="mm-sub" href="/industry-health-wellness"<?= cur('mm:/industry-health-wellness') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/><path d="M3.2 12h4.3l1.5-3 3 6 1.5-3h7.3"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Health &amp; Wellness</span></span>
          </a>
          <a class="mm-sub" href="/industry-home-lifestyle"<?= cur('mm:/industry-home-lifestyle') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5H6V11a2 2 0 0 0-4 0z"/><path d="M4 18v2M20 18v2"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Home &amp; Lifestyle</span></span>
          </a>
          <a class="mm-sub" href="/industry-electronics"<?= cur('mm:/industry-electronics') ?>>
            <svg class="mm-sub__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
            <span class="mm-sub__text"><span class="mm-sub__title">Electronics</span></span>
          </a>
        </div></div>
      </div>
      <a href="/blog/"<?= cur('mm:/blog/') ?>>Blog <span aria-hidden="true">&rarr;</span></a>
    </nav>
    <div class="mobile-menu__foot">
      <a href="/contact" class="btn btn--accent mobile-menu__cta"<?= cur('mm:/contact') ?>>Contact us</a>
      <a href="mailto:hello@basiltechsolutions.com" class="mobile-menu__meta">hello@basiltechsolutions.com</a>
      <a href="tel:+917087079777" class="mobile-menu__meta">+91 7087079777</a>
    </div>
  </div>
