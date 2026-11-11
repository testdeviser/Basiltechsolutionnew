<?php /* Site footer.
   Shared by every main-site page: edit here once, upload this one file. */ ?>
<footer class="site-footer">
    <span class="site-footer__bar" aria-hidden="true"></span>
    <!-- Link columns become accordions below 768px (see initFooterAccordion in main.js) -->
    <div class="footer-cols">
      <div class="footer-col footer-col--acc">
        <h2 class="footer-heading"><button type="button" class="footer-acc__trigger" aria-controls="footer-shopify">Shopify<svg class="footer-acc__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></h2>
        <div class="footer-acc__panel" id="footer-shopify">
          <div class="footer-acc__inner">
            <ul class="footer-links">
              <li><a href="/shopify-plus">Shopify Plus Dev</a></li>
              <li><a href="/shopify-plus">Shopify B2B</a></li>
              <li><a href="/ecommerce-growth-marketing">Shopify Maintenance</a></li>
              <li><a href="<?= $home ?>#services">Shopify POS</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer-col footer-col--acc">
        <h2 class="footer-heading"><button type="button" class="footer-acc__trigger" aria-controls="footer-services">Services<svg class="footer-acc__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></h2>
        <div class="footer-acc__panel" id="footer-services">
          <div class="footer-acc__inner">
           <ul class="footer-links">
                <li><a href="/shopify-design">Shopify Design</a></li>
                <li><a href="/shopify-plus">Shopify Plus</a></li>
                <li><a href="/shopify-migration">Shopify Migration</a></li>
                <li><a href="/shopify-dev">Shopify Development</a></li>
                <li><a href="/ecommerce-growth-marketing">Ecommerce Growth Marketing</a></li>
                <li><a href="/shopify-apps-integrations">Apps & Integrations</a></li>
              </ul>
          </div>
        </div>
      </div>
      <div class="footer-col footer-col--acc">
        <h2 class="footer-heading"><button type="button" class="footer-acc__trigger" aria-controls="footer-industries">Industries<svg class="footer-acc__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></h2>
        <div class="footer-acc__panel" id="footer-industries">
          <div class="footer-acc__inner">
            <ul class="footer-links">
              <li><a href="/industry-fashion-apparel">Fashion &amp; Apparel</a></li>
              <li><a href="/industry-beauty-cosmetics">Beauty &amp; Cosmetics</a></li>
              <li><a href="/industry-food-beverage">Food &amp; Beverage</a></li>
              <li><a href="/industry-health-wellness">Health &amp; Wellness</a></li>
              <li><a href="/industry-home-lifestyle">Home &amp; Lifestyle</a></li>
              <li><a href="/industry-electronics">Electronics</a></li>
              <li><a href="/industries">All Industries</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer-col footer-col--acc">
        <h2 class="footer-heading"><button type="button" class="footer-acc__trigger" aria-controls="footer-office">Our office<svg class="footer-acc__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></h2>
        <div class="footer-acc__panel" id="footer-office">
          <div class="footer-acc__inner">
            <address>E-287, 4th Floor, Sector 75,<br>Industrial Area Phase 8-A,<br>Sahibzada Ajit Singh Nagar,<br>Punjab 160055, India</address>
            <h3 class="footer-heading footer-heading--spaced">Need assistance?</h3>
            <a href="/contact" class="footer-link">Submit a support request</a>
          </div>
        </div>
      </div>
      <div class="footer-col footer-col--social">
        <h2 class="footer-heading">Follow us</h2>
        <div class="socials">
          <a href="https://www.facebook.com/basiltechsolutions" class="social" aria-label="Facebook" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.54-1.5h1.66V3.63c-.29-.04-1.28-.13-2.43-.13-2.4 0-4.04 1.47-4.04 4.16V9.9H7.5V13h2.73v8z" /></svg></a>
          <a href="https://www.instagram.com/basiltechsolutions" class="social" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2.2c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85C2.42 3.92 3.93 2.42 7.15 2.27 8.42 2.21 8.8 2.2 12 2.2zm0 3.1a6.7 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4zm0 11.05a4.35 4.35 0 1 1 0-8.7 4.35 4.35 0 0 1 0 8.7zm6.96-11.32a1.56 1.56 0 1 0 0 3.13 1.56 1.56 0 0 0 0-3.13z" /></svg></a>
          <a href="https://x.com/basiltechindia" class="social" aria-label="X (Twitter)" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" /></svg></a>
          <a href="https://www.pinterest.com/basiltechsolutions" class="social" aria-label="Pinterest" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12.02 0C5.4 0 .03 5.37.03 11.99c0 5.08 3.16 9.42 7.62 11.16-.11-.95-.2-2.4.04-3.44.22-.94 1.41-5.96 1.41-5.96s-.36-.72-.36-1.78c0-1.66.97-2.91 2.17-2.91 1.02 0 1.52.77 1.52 1.69 0 1.03-.65 2.57-.99 3.99-.29 1.19.6 2.17 1.78 2.17 2.13 0 3.77-2.25 3.77-5.49 0-2.86-2.06-4.87-5.01-4.87-3.41 0-5.41 2.56-5.41 5.2 0 1.03.39 2.14.89 2.74.1.12.11.23.08.35-.09.38-.29 1.2-.33 1.36-.05.23-.17.27-.4.17-1.5-.69-2.43-2.88-2.43-4.65 0-3.78 2.75-7.25 7.92-7.25 4.16 0 7.39 2.97 7.39 6.92 0 4.14-2.61 7.46-6.23 7.46-1.21 0-2.35-.63-2.76-1.38l-.75 2.85c-.27 1.05-1 2.35-1.5 3.15 1.12.35 2.31.54 3.55.54 6.61 0 11.99-5.37 11.99-11.99C24 5.39 18.62.03 12.02 0z" /></svg></a>
          <a href="https://www.youtube.com/@basiltechsolutions" class="social" aria-label="YouTube" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z" /></svg></a>
        </div>
        <h2 class="footer-heading footer-heading--spaced">Call us today</h2>
        <a href="tel:+917087079777" class="footer-phone"><span class="footer-phone__icon" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 16.9v2.6a1.7 1.7 0 0 1-1.9 1.7 17 17 0 0 1-7.4-2.6 16.7 16.7 0 0 1-5.1-5.1A17 17 0 0 1 4.5 6a1.7 1.7 0 0 1 1.7-1.9h2.6a1.7 1.7 0 0 1 1.7 1.5c.1.9.3 1.7.6 2.5a1.7 1.7 0 0 1-.4 1.8l-1 1a13.6 13.6 0 0 0 5.1 5.1l1-1a1.7 1.7 0 0 1 1.8-.4c.8.3 1.6.5 2.5.6a1.7 1.7 0 0 1 1.4 1.7Z"/></svg></span>+91 7087079777</a>
      </div>
    </div>

    <div class="footer-mid">
      <img class="footer-mid__logo" src="/uploads/basil-logo.svg?v=1" alt="Basil Tech" loading="lazy">
      <div class="newsletter">
        <div class="newsletter__label" id="newsletter-label">Sign up for our newsletter</div>
        <form class="newsletter__form" data-newsletter-form aria-labelledby="newsletter-label" novalidate>
          <input type="email" name="email" placeholder="Enter your email" aria-label="Email address" autocomplete="email">
          <button type="submit">Subscribe</button>
       <div class="newsletter__error"></div>
        </form>
      </div>
    </div>

    <div class="footer-bottom">
      <p>&copy; <span data-year>2026</span> Basil Tech — a Shopify development agency specializing in Shopify Plus ecommerce, custom app development, migrations, API integrations and conversion optimization.</p>
      <div class="footer-legal">
        <a href="/privacy-policy">Privacy Policy</a>
        <a href="/terms-and-conditions">Terms & Conditions</a>
      </div>
    </div>
  </footer>
