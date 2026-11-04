<?php /* Floating contact button (WhatsApp / Call / Email).
   Shared by every main-site page: edit here once, upload this one file. */ ?>
<div class="fab-stack fab-dial" data-fab-dial>
    <div class="fab-dial__options" id="fab-options">
      <a href="https://wa.me/917087079777" class="fab-dial__option" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">
        <span class="fab-dial__label" aria-hidden="true">Chat on WhatsApp</span>
        <span class="fab fab--wa"><span class="fab__stripes" aria-hidden="true"></span><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.36c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.21-8.24 8.21zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/></svg></span>
      </a>
      <a href="tel:+917087079777" class="fab-dial__option" aria-label="Call us" title="Call us">
        <span class="fab-dial__label" aria-hidden="true">Call +91 7087079777</span>
        <span class="fab fab--call"><span class="fab__stripes" aria-hidden="true"></span><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg></span>
      </a>
      <a href="mailto:hello@basiltechsolutions.com" class="fab-dial__option" aria-label="Email us" title="Email us">
        <span class="fab-dial__label" aria-hidden="true">Email our team</span>
        <span class="fab fab--mail"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.2-8 4.8-8-4.8V6l8 4.8L20 6v2.2z"/></svg></span>
      </a>
    </div>
    <div class="fab-dial__main">
      <!-- Cursive title that appears above the button every few seconds (edit the text freely) -->
      <span class="fab-dial__title" aria-hidden="true">
        <span class="fab-dial__title-text">Let's talk Shopify!</span>
        <svg class="fab-dial__title-arrow" width="34" height="26" viewBox="0 0 34 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3c9 1 18 6 23 17"/><path d="M19 17.5 26.5 21l1.5-8"/></svg>
      </span>
      <button type="button" class="fab-dial__toggle" data-fab-toggle aria-expanded="false" aria-controls="fab-options" aria-label="Contact us">
        <span class="fab__stripes" aria-hidden="true"></span>
        <span class="fab-dial__badge" aria-hidden="true"></span>
        <svg class="fab-dial__icon fab-dial__icon--chat" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.55L3 21l1.5-5.1A8.5 8.5 0 1 1 21 12Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>
        <svg class="fab-dial__icon fab-dial__icon--close" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>
  </div>
