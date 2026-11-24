<?php /* "Start your project" pop-up (form: enquiry-form.php).
   Shared by every main-site page: edit here once, upload this one file. */ ?>
<div class="project-modal" id="project-modal" role="dialog" aria-modal="true" aria-labelledby="pm-title" hidden data-project-modal>
  <div class="project-modal__backdrop" data-modal-close></div>
  <div class="project-modal__dialog">
    <button type="button" class="project-modal__close" data-modal-close aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>

    <aside class="project-modal__side">
      <span class="project-modal__eyebrow"><span class="dot"></span>Let&rsquo;s build together</span>
      <h2 id="pm-title" class="project-modal__title">Start your <em>Shopify project.</em></h2>
      <p class="project-modal__lead">Share your goals, current store URL and what you want to build or improve. We&rsquo;ll review the details and discuss the next steps.</p>
      <ul class="project-modal__points">
        <li>250+ Shopify stores delivered</li>
        <li>Strategy, design &amp; development in one team</li>
        <li>SEO-conscious Shopify migrations</li>
      </ul>
      <div class="project-modal__contact">
        <a href="mailto:hello@basiltechsolutions.com">hello@basiltechsolutions.com</a>
        <a href="tel:+917087079777">+91 7087079777</a>
      </div>
    </aside>

    <?php
$f = 'pf';
$formId = 'popupForm';
$formClass = 'contact-form project-modal__form';
$formTitle = 'Tell us about your project';
$rows = '3';
$submitAttr = '';
$msgId = 'popupFormMessage';
$submitLabel = 'Send Your Message';
include __DIR__ . '/enquiry-form.php'; ?>
  </div>
</div>
