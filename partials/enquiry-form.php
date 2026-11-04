<?php /* Enquiry form fields, shared by the contact form and the pop-up.
   Settings ($f, $formId, ...) come from contact-form.php / popup.php.
   Shared by every main-site page: edit here once, upload this one file. */ ?>
<form class="<?= $formClass ?>" action="/handlers/mail.php" method="POST" id="<?= $formId ?>" novalidate>
          <div class="contact-form__head">
            <span class="contact-form__icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="2.5" y="13" width="4.5" height="6.5" rx="2"/><rect x="17" y="13" width="4.5" height="6.5" rx="2"/></svg></span>
            <h3 class="contact-form__title"><?= $formTitle ?></h3>
          </div>
          <div class="field-row">
            <div class="field-col">
              <label class="field-label" for="<?= $f ?>-name">Full Name <span class="field-req" aria-hidden="true">*</span></label>
              <input class="field" id="<?= $f ?>-name" name="name" type="text" placeholder="Your full name" autocomplete="name" aria-required="true">
              <div class="field-error"></div>
            </div>
            <div class="field-col">
              <label class="field-label" for="<?= $f ?>-email">Business Email <span class="field-req" aria-hidden="true">*</span></label>
              <input class="field" id="<?= $f ?>-email" name="email" type="email" placeholder="name@company.com" autocomplete="email" aria-required="true">
              <div class="field-error"></div>
            </div>
          </div>
          <div class="field-row">
            <div class="field-col">
              <label class="field-label" for="<?= $f ?>-company">Company / Brand Name</label>
              <input class="field" id="<?= $f ?>-company" name="company" type="text" placeholder="Your brand name" autocomplete="organization">
              <div class="field-error"></div>
            </div>
            <div class="field-col">
              <label class="field-label" for="<?= $f ?>-phone">Phone / WhatsApp <span class="field-req" aria-hidden="true">*</span></label>
              <div class="phone-field">
                <label class="visually-hidden" for="<?= $f ?>-country">Country code</label>
                <select class="phone-field__code" id="<?= $f ?>-country" name="country" autocomplete="tel-country-code">
                  <option value="+91" data-country="IN" selected>🇮🇳 +91 India</option>
                  <option value="+1" data-country="US">🇺🇸 +1 United States</option>
                  <option value="+44" data-country="GB">🇬🇧 +44 United Kingdom</option>
                  <option value="+1" data-country="CA">🇨🇦 +1 Canada</option>
                  <option value="+61" data-country="AU">🇦🇺 +61 Australia</option>
                  <option value="+971" data-country="AE">🇦🇪 +971 United Arab Emirates</option>
                  <option value="+966" data-country="SA">🇸🇦 +966 Saudi Arabia</option>
                  <option value="+974" data-country="QA">🇶🇦 +974 Qatar</option>
                  <option value="+65" data-country="SG">🇸🇬 +65 Singapore</option>
                  <option value="+64" data-country="NZ">🇳🇿 +64 New Zealand</option>
                  <option value="+353" data-country="IE">🇮🇪 +353 Ireland</option>
                  <option value="+49" data-country="DE">🇩🇪 +49 Germany</option>
                  <option value="+33" data-country="FR">🇫🇷 +33 France</option>
                  <option value="+31" data-country="NL">🇳🇱 +31 Netherlands</option>
                  <option value="+27" data-country="ZA">🇿🇦 +27 South Africa</option>
                </select>
                <input class="field" id="<?= $f ?>-phone" name="phone" type="tel" placeholder="98565-12919" maxlength="20" inputmode="tel" autocomplete="tel-national" aria-required="true">
              </div>
              <div class="field-error"></div>
            </div>
          </div>
          <div class="field-col">
            <label class="field-label" for="<?= $f ?>-service">What Shopify Service Do You Need? <span class="field-req" aria-hidden="true">*</span></label>
            <select class="field" id="<?= $f ?>-service" name="service" aria-required="true">
              <option value="">Select a Shopify service</option>
              <option>Shopify Store Design / Redesign</option>
              <option>Shopify Development / Custom Theme</option>
              <option>Shopify Plus / B2B Development</option>
              <option>Migration to Shopify</option>
              <option>Custom Shopify Apps &amp; Integrations</option>
              <option>Shopify SEO Services</option>
              <option>Google Ads &amp; Meta Ads Management</option>
              <option>Shopify Digital Marketing</option>
              <option>CRO &amp; Ongoing Shopify Support</option>
              <option>Multiple Services / Need Guidance</option>
            </select>
            <div class="field-error"></div>
          </div>
          <div class="field-row">
            <div class="field-col">
              <label class="field-label" for="<?= $f ?>-industry">Industry <span class="field-req" aria-hidden="true">*</span></label>
              <select class="field" id="<?= $f ?>-industry" name="industry" aria-required="true">
                <option value="">Select your industry</option>
                <option>Fashion &amp; Apparel</option>
                <option>Beauty &amp; Cosmetics</option>
                <option>Health &amp; Wellness</option>
                <option>Food &amp; Beverage</option>
                <option>Home &amp; Lifestyle</option>
                <option>Electronics</option>
                <option>Jewellery &amp; Accessories</option>
                <option>Other</option>
              </select>
              <div class="field-error"></div>
            </div>
            <div class="field-col">
              <label class="field-label" for="<?= $f ?>-website">Website / Shopify Store URL</label>
              <input class="field" id="<?= $f ?>-website" name="website" type="text" placeholder="yourstore.com" inputmode="url" autocomplete="url">
              <div class="field-error"></div>
            </div>
            </div>
          <div class="field-row">
            <div class="field-col">
              <label class="field-label" for="<?= $f ?>-budget">Estimated Project Budget <span class="field-req" aria-hidden="true">*</span></label>
              <select class="field" id="<?= $f ?>-budget" name="budget" aria-required="true">
                <option value="">Select budget</option>
                <option>₹30,000–₹80,000</option>
                <option>₹80,000–₹1.5 Lakh</option>
                <option>₹1.5 Lakh–₹3 Lakh</option>
                <option>₹3 Lakh+</option>
                <option>Not sure yet</option>
              </select>
              <div class="field-error"></div>
            </div>
            <div class="field-col">
              <label class="field-label" for="<?= $f ?>-timeline">When Would You Like to Start? <span class="field-req" aria-hidden="true">*</span></label>
              <select class="field" id="<?= $f ?>-timeline" name="timeline" aria-required="true">
                <option value="">Select timeline</option>
                <option>As soon as possible</option>
                <option>Within 2–4 weeks</option>
                <option>Within 1–3 months</option>
                <option>After 3 months</option>
                <option>Just exploring</option>
              </select>
              <div class="field-error"></div>
            </div>
          </div>
          <div class="field-col">
            <label class="field-label" for="<?= $f ?>-message">Tell Us About Your Project <span class="field-req" aria-hidden="true">*</span></label>
            <textarea class="field" id="<?= $f ?>-message" name="message" rows="<?= $rows ?>" aria-required="true"
              placeholder="What would you like to build, improve, or solve? Share your goals, challenges and any important features."></textarea>
            <div class="field-error"></div>
          </div>
          <button type="submit" class="contact-form__submit"<?= $submitAttr ?>>Send Your Message</button>
      <div id="<?= $msgId ?>" style="display:none;"></div>
        </form>
