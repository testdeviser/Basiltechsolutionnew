<?php
// Main contact form (contact sections and contact page). Fields live in enquiry-form.php.
$f = 'cf';
$formId = 'contactForm';
$formClass = 'contact-form';
$formTitle = $contactFormTitle ?? 'Start Your Shopify Growth Journey';
$rows = '4';
$submitAttr = ' data-submit-label';
$msgId = 'formMessage';
$submitLabel = $contactSubmit ?? 'Send Your Message';
include __DIR__ . '/enquiry-form.php'; ?>
