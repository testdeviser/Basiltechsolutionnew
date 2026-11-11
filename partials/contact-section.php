<?php /* Contact section near the bottom of most pages (form: contact-form.php).
   Shared by every main-site page: edit here once, upload this one file.
   A page can set $contactTitle / $contactLead / $contactSubmit before including this
   file to change the wording (e.g. ecommerce-growth-marketing.html); others get the defaults. */
$contactTitle = $contactTitle ?? 'Let’s Talk About <em>Your Shopify Project.</em>';
$contactLead = $contactLead ?? 'Share your goals, current store URL and what you want to build or improve. We’ll review the details and discuss the next steps.'; ?>
<section id="contact" class="light-section contact" aria-labelledby="contact-title">
      <div class="contact-grid">
        <div class="contact__intro sticky-col" data-reveal>
          <div class="eyebrow eyebrow--ink eyebrow--tight">Contact</div>
          <h2 id="contact-title" class="title title--ink"><?= $contactTitle ?></h2>
          <p><?= $contactLead ?></p>
        </div>

        <?php include __DIR__ . '/contact-form.php'; ?>

        <div class="contact__details sticky-col" data-reveal>
          <div>
            <h3>Chat to sales</h3>
            <p>Speak to our senior Shopify team.</p>
            <a href="mailto:hello@basiltechsolutions.com" class="contact__link">hello@basiltechsolutions.com</a>
          </div>
          <div>
            <h3>Contact</h3>
            <p>Remote-first, working with brands worldwide.</p>
            <a href="mailto:hello@basiltechsolutions.com" class="contact__link">hello@basiltechsolutions.com</a>
          </div>
          <div>
            <h3>Call us</h3>
            <p>Mon&ndash;Fri from 9am to 6pm.</p>
            <a href="tel:+917087079777" class="contact__phone"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2F49B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.5 16.9v2.6a1.7 1.7 0 0 1-1.9 1.7 17 17 0 0 1-7.4-2.6 16.7 16.7 0 0 1-5.1-5.1A17 17 0 0 1 4.5 6a1.7 1.7 0 0 1 1.7-1.9h2.6a1.7 1.7 0 0 1 1.7 1.5c.1.9.3 1.7.6 2.5a1.7 1.7 0 0 1-.4 1.8l-1 1a13.6 13.6 0 0 0 5.1 5.1l1-1a1.7 1.7 0 0 1 1.8-.4c.8.3 1.6.5 2.5.6a1.7 1.7 0 0 1 1.4 1.7Z"/></svg>+91 7087079777</a>
          </div>
        </div>
      </div>
    </section>
