/* ==========================================================================
   Forms
   - Contact form (#contactForm) and the "Start your project" pop-up (#popupForm)
     post to handlers/mail.php, which replies with plain text.
   - Footer newsletter ([data-newsletter-form]) posts to handlers/newsletter.php,
     which replies with JSON { status, message }.
   Each part checks the form exists first, so pages without a contact form
   (the case studies) still get a working pop-up and newsletter.
   ========================================================================== */
(function () {

    var SUCCESS_COLOR = '#1c7f0d';
    var ERROR_COLOR = '#d93025';

    var patterns = {
        // Letters in any language, spaces, apostrophes, hyphens and dots (e.g. O'Brien, José, Anne-Marie)
        name: /^[\p{L}\s'.-]+$/u,
        email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        // Digits with optional +, spaces, dashes, dots or brackets (length is checked in validPhone)
        phone: /^\+?[\d\s().-]+$/,
        // A domain with optional http(s):// and path, e.g. mystore.com or https://shop.example.co.in/home
        website: /^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i
    };

    // Fields that may be left empty (they are still checked when something is typed)
    var OPTIONAL = ['company', 'website'];

    /* Phone (same rules as handlers/mail.php). The country code comes from the
       picker next to the box (India by default):
       - India (+91): 10-digit mobile starting 6-9, shown as 98565-12919
       - other countries: 6 to 14 digits */
    function phoneCode(field) {
        var sel = field.form && field.form.elements.country;
        return sel ? sel.value : '+91';
    }

    /* Forms with data-phone-format="us" (the USA landing page) show +1 numbers in
       US domestic format, (212) 555-0123: exactly 10 digits, area code and
       exchange starting 2-9 (North American numbering plan). */
    function usFormat(field) {
        return phoneCode(field) === '+1' && !!field.form && field.form.getAttribute('data-phone-format') === 'us';
    }
    var US_PLACEHOLDER = '(212) 555-0123';

    function validPhone(value, code, us) {
        var digits = value.replace(/\D/g, '');
        if (us) return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits);
        if (code === '+91') return /^[6-9]\d{9}$/.test(digits);
        return digits.length >= 6 && digits.length <= 14;
    }

    /* While typing: keep digits only (spaces too for other countries).
       Pasting a number that starts with + (e.g. +44 7911 123456) picks that
       country and keeps the rest. India: a leading 0 or 91 is dropped, stops at
       10 digits, hyphen after 5. Others: up to 14 digits.
       The cursor stays after the same digit, so editing mid-number works. */
    function tidyPhoneInput(field) {
        var sel = field.form && field.form.elements.country;
        var v = field.value;
        var caret = field.selectionStart == null ? v.length : field.selectionStart;
        var digitsBefore = v.slice(0, caret).replace(/\D/g, '').length;
        var digits = v.replace(/\D/g, '');

        if (sel && v.trim().charAt(0) === '+') {
            // Typed or pasted with a country code: once the digits after + match a
            // code in the list, pick that country and keep the rest in the box.
            // Until then (e.g. "+4" could still become +44 or +49) keep "+digits".
            var exact = null, pending = false;
            Array.prototype.forEach.call(sel.options, function (o) {
                var c = o.value.replace(/\D/g, '');
                if (digits.indexOf(c) === 0 && (!exact || c.length > exact.value.length - 1)) exact = o;
                if (c.length > digits.length && c.indexOf(digits) === 0) pending = true;
            });
            if (!exact || (pending && digits.length <= exact.value.length - 1 && digits.length < 4 && !/\s/.test(v.slice(1 + digits.length)))) {
                var keep = '+' + digits.slice(0, 15);
                if (keep !== field.value) field.value = keep;
                return;
            }
            var cut = exact.value.length - 1;
            if (sel.value !== exact.value) {
                sel.value = exact.value;
                sel.dispatchEvent(new Event('change', { bubbles: true }));
            }
            digits = digits.slice(cut); digitsBefore = Math.max(0, digitsBefore - cut);
            v = v.replace(/^\s*\+\s*/, '').replace(new RegExp('^' + exact.value.slice(1).split('').join('\\s*')), '');
        }

        var out;
        if (usFormat(field)) {
            // A leading 1 (country code typed as 1 555...) is dropped; no area code starts with 1
            var ones = digits.match(/^1*/)[0].length;
            digits = digits.slice(ones); digitsBefore = Math.max(0, digitsBefore - ones);
            digits = digits.slice(0, 10);
            // Punctuation only appears once the next digit is typed, so Backspace always removes a digit
            out = digits.length > 6 ? '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6)
                : digits.length > 3 ? '(' + digits.slice(0, 3) + ') ' + digits.slice(3)
                : digits.length ? '(' + digits : '';
        } else if (phoneCode(field) === '+91') {
            var zeros = digits.match(/^0*/)[0].length;
            digits = digits.slice(zeros); digitsBefore = Math.max(0, digitsBefore - zeros);
            if (digits.length > 10 && digits.indexOf('91') === 0) { digits = digits.slice(2); digitsBefore = Math.max(0, digitsBefore - 2); }
            digits = digits.slice(0, 10);
            out = digits.length > 5 ? digits.slice(0, 5) + '-' + digits.slice(5) : digits;
        } else {
            out = '';
            var count = 0, rest = v.replace(/[^\d ]/g, '');
            for (var i = 0; i < rest.length && count < 14; i++) {
                var c = rest.charAt(i);
                if (c === ' ') { if (out && out.slice(-1) !== ' ') out += ' '; continue; }
                out += c; count++;
            }
            digits = out.replace(/\D/g, '');
        }

        if (out === field.value) return;
        field.value = out;
        digitsBefore = Math.min(digitsBefore, digits.length);
        var pos = 0, seen = 0;
        while (pos < out.length && seen < digitsBefore) {
            if (/\d/.test(out.charAt(pos))) seen++;
            pos++;
        }
        try { field.setSelectionRange(pos, pos); } catch (e) {}
    }

    /* Country picker: closed it shows flag + code only; open, the country names too.
       Changing country re-checks the number and updates the example placeholder. */
    function initCountryPicker(form) {
        var sel = form.elements.country;
        var phone = form.elements.phone;
        if (!sel || !phone) return;
        var labels = Array.prototype.map.call(sel.options, function (o) { return o.text; });
        var compact = function () {
            Array.prototype.forEach.call(sel.options, function (o, i) {
                o.text = o.selected ? labels[i].split(' ').slice(0, 2).join(' ') : labels[i];
            });
        };
        var full = function () { Array.prototype.forEach.call(sel.options, function (o, i) { o.text = labels[i]; }); };
        sel.addEventListener('mousedown', full);
        sel.addEventListener('focus', full);
        sel.addEventListener('blur', compact);
        sel.addEventListener('change', function () {
            compact();
            phone.placeholder = usFormat(phone) ? US_PLACEHOLDER : 'Your phone number';
            if (phone.value) { tidyPhoneInput(phone); validateField(phone); }
        });
        form.addEventListener('reset', function () {
            setTimeout(function () { compact(); phone.placeholder = usFormat(phone) ? US_PLACEHOLDER : 'Your phone number'; }, 0);
        });
        compact();
        if (usFormat(phone)) phone.placeholder = US_PLACEHOLDER;
    }

    function errorFor(field) {
        // The phone box sits inside .phone-field with the country picker
        var box = field.parentElement && field.parentElement.classList.contains('phone-field') ? field.parentElement : field;
        var next = box.nextElementSibling;
        return next && next.classList.contains('field-error') ? next : null;
    }

    function showError(field, text) {
        var error = errorFor(field);
        field.setAttribute('aria-invalid', text ? 'true' : 'false');
        if (!error) return;
        error.textContent = text;
        error.style.display = text ? 'block' : 'none';
    }

    function validateField(field) {
        var value = field.value.trim();

        if (value === '' && OPTIONAL.indexOf(field.name) !== -1) {
            showError(field, '');
            return true;
        }

        if (value === '') {
            showError(field, 'This field is required.');
            return false;
        }

        if (field.name === 'name' && !patterns.name.test(value)) {
            showError(field, 'Name should contain letters only.');
            return false;
        }

        if (field.name === 'email' && !patterns.email.test(value)) {
            showError(field, 'Please enter a valid email address.');
            return false;
        }

        if (field.name === 'phone' && !(patterns.phone.test(value) && validPhone(value, phoneCode(field), usFormat(field)))) {
            showError(field, value.charAt(0) === '+' ? 'Pick your country code from the list.'
                : usFormat(field) ? 'Enter a 10-digit US phone number, e.g. (212) 555-0123.'
                : phoneCode(field) === '+91' ? 'Enter a 10-digit mobile number.' : 'Enter a valid phone number.');
            return false;
        }

        if (field.name === 'website' && !patterns.website.test(value)) {
            showError(field, 'Please enter a valid website address, e.g. yourstore.com');
            return false;
        }

        showError(field, '');
        return true;
    }

    function showMessage(box, text, ok) {
        if (!box) return;
        box.textContent = text;
        box.style.display = 'block';
        box.style.color = ok ? SUCCESS_COLOR : ERROR_COLOR;
        box.setAttribute('role', ok ? 'status' : 'alert');
    }

    function hideMessage(box) {
        if (!box) return;
        box.textContent = '';
        box.style.display = 'none';
    }

    /* Thank-you pop-up shown after a successful send (built once, reused by every form) */
    var thanks = null;

    function buildThanks() {
        var wrap = document.createElement('div');
        wrap.className = 'ty-modal';
        wrap.hidden = true;
        wrap.innerHTML =
            '<div class="ty-modal__backdrop" data-ty-close></div>' +
            '<div class="ty-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="ty-title" aria-describedby="ty-text">' +
                '<button type="button" class="ty-modal__x" data-ty-close aria-label="Close">' +
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
                '</button>' +
                '<span class="ty-modal__icon" aria-hidden="true">' +
                    '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path class="ty-modal__tick" d="M5 12.5l4.5 4.5L19 7.5"/></svg>' +
                '</span>' +
                '<h2 class="ty-modal__title" id="ty-title"></h2>' +
                '<p class="ty-modal__text" id="ty-text"></p>' +
            '</div>';
        document.body.appendChild(wrap);

        var lastFocus = null;
        var closeTimer;

        function close() {
            wrap.classList.remove('is-open');
            document.documentElement.classList.remove('ty-open');
            closeTimer = setTimeout(function () { wrap.hidden = true; }, 320);
            if (lastFocus && lastFocus.focus) lastFocus.focus();
        }

        wrap.querySelectorAll('[data-ty-close]').forEach(function (el) {
            el.addEventListener('click', close);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !wrap.hidden) close();
        });

        return {
            open: function (title, text) {
                clearTimeout(closeTimer);
                lastFocus = document.activeElement;
                wrap.querySelector('.ty-modal__title').textContent = title;
                wrap.querySelector('.ty-modal__text').textContent = text;
                wrap.hidden = false;
                document.documentElement.classList.add('ty-open');
                void wrap.offsetWidth;          // paint the closed state first so it animates in
                wrap.classList.add('is-open');
                setTimeout(function () { wrap.querySelector('.ty-modal__x').focus(); }, 60);
            }
        };
    }

    function showThanks(title, text) {
        if (!thanks) thanks = buildThanks();
        thanks.open(title, text);
    }

    /* Contact form + pop-up form -> handlers/mail.php */
    /* Chip groups (e.g. "When would you like to start?"): one radio must be picked */
    function validateGroup(group) {
        var ok = !!group.querySelector('input:checked');
        var error = group.querySelector('.field-error');
        group.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (error) {
            error.textContent = ok ? '' : 'Please choose when you would like to start.';
            error.style.display = ok ? 'none' : 'block';
        }
        return ok;
    }

    /* Budget slider (₹30K to ₹3L+), sent in the hidden "budget" field. The track
       is split in three equal parts, matching the marks: ₹30K–1.5L, ₹1.5L–3L,
       then the last third is ₹3L+. Amounts move in ₹10,000 steps and are sent
       as e.g. "₹1,20,000" or "₹3,00,000+". Same as the Google Ads landing page. */
    function initBudgetSlider(form) {
        var range = form.querySelector('[data-budget-range]');
        if (!range) return;
        var shown = form.querySelector('[data-budget-value]');
        var hint = form.querySelector('[data-budget-hint]');
        var hidden = form.elements.budget;
        var third = 100 / 3;
        var amountAt = function (pos) {
            if (pos > 2 * third) return null; // ₹3L+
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
            hidden.value = text;
            shown.textContent = text;
            hint.textContent = hintFor(a);
            range.setAttribute('aria-valuetext', text);
        };
        range.addEventListener('input', paint);
        range.addEventListener('change', paint);
        form.addEventListener('reset', function () { setTimeout(paint, 0); });
        paint();
    }

    function initEnquiryForm(form, messageBox) {
        if (!form) return;

        var button = form.querySelector('button[type="submit"]');
        var buttonText = button ? button.textContent : 'Send Your Message';
        var fields = form.querySelectorAll('.field');
        initCountryPicker(form);
        var groups = form.querySelectorAll('[data-group]');
        initBudgetSlider(form);
        groups.forEach(function (group) {
            group.addEventListener('change', function () { validateGroup(group); });
        });
        form.addEventListener('reset', function () {
            groups.forEach(function (group) {
                group.removeAttribute('aria-invalid');
                var error = group.querySelector('.field-error');
                if (error) { error.textContent = ''; error.style.display = 'none'; }
            });
        });

        fields.forEach(function (field) {
            if (field.name === 'phone') {
                // Filter as they type; only clear an error mid-typing, show it on leaving the field
                field.addEventListener('input', function () {
                    tidyPhoneInput(field);
                    if (field.getAttribute('aria-invalid') === 'true') validateField(field);
                });
                field.addEventListener('blur', function () { if (field.value.trim()) validateField(field); });
                field.addEventListener('change', function () { tidyPhoneInput(field); validateField(field); });
                return;
            }
            field.addEventListener('input', function () { validateField(field); });
            field.addEventListener('change', function () { validateField(field); });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            hideMessage(messageBox);

            var valid = true;
            var firstInvalid = null;

            fields.forEach(function (field) {
                if (!validateField(field)) {
                    valid = false;
                    if (!firstInvalid) firstInvalid = field;
                }
            });
            groups.forEach(function (group) {
                if (!validateGroup(group)) {
                    valid = false;
                    // jump to whichever problem comes first on screen
                    if (!firstInvalid || (group.compareDocumentPosition(firstInvalid) & Node.DOCUMENT_POSITION_FOLLOWING)) {
                        firstInvalid = group.querySelector('input');
                    }
                }
            });

            if (!valid) {
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            button.disabled = true;
            button.textContent = 'Sending...';

            fetch(form.getAttribute('action') || '/handlers/mail.php', {
                method: 'POST',
                body: new FormData(form)
            })
            .then(function (response) {
                return response.text().then(function (text) {
                    return { ok: response.ok, text: text.trim() };
                });
            })
            .then(function (result) {
                var sent = result.ok && result.text.indexOf('Message sent successfully') !== -1;

                if (sent) {
                    // Forms with data-thank-you="url" (e.g. the USA landing page) go to their own
                    // thank-you page; the first name is handed over in sessionStorage, never the URL.
                    var thanksUrl = form.getAttribute('data-thank-you');
                    if (thanksUrl) {
                        try {
                            var fullName = form.elements.name ? form.elements.name.value.trim() : '';
                            sessionStorage.setItem('basilThanksName', fullName.split(/\s+/)[0].slice(0, 40));
                        } catch (err) { /* storage blocked: page still works without the name */ }
                        window.location.href = thanksUrl;
                        return;
                    }

                    form.reset();
                    fields.forEach(function (field) { showError(field, ''); });

                    // Inside the "Start your project" pop-up: close it first, then show the thank-you
                    var projectModal = form.closest('[data-project-modal]');
                    var closeBtn = projectModal && projectModal.querySelector('.project-modal__close');
                    var delay = 0;
                    if (closeBtn) { closeBtn.click(); delay = 380; }

                    setTimeout(function () {
                        showThanks('Thank you!', form.getAttribute('data-thanks-text') || 'Your message has been sent. Our team will review your details and get back to you shortly.');
                    }, delay);
                } else {
                    // Server-side validation messages are short plain text; anything else gets a generic message
                    var text = result.text && result.text.length < 160 && result.text.indexOf('<') === -1
                        ? result.text
                        : 'Unable to send your message. Please try again later.';
                    showMessage(messageBox, text, false);
                }
            })
            .catch(function (error) {
                console.error(error);
                showMessage(messageBox, 'Something went wrong. Please try again.', false);
            })
            .then(function () {
                button.disabled = false;
                button.textContent = buttonText;
            });
        });
    }

    /* Footer newsletter -> handlers/newsletter.php */
    function initNewsletter(form) {
        var emailInput = form.querySelector('input[name="email"]');
        var button = form.querySelector('button[type="submit"]');
        var error = form.querySelector('.newsletter__error');
        var buttonText = button ? button.textContent : 'Subscribe';

        if (!emailInput || !button || !error) return;

        function show(text, ok) {
            error.textContent = text;
            error.style.display = text ? 'block' : 'none';
            error.style.color = ok ? SUCCESS_COLOR : '#ff3b30';
            error.setAttribute('role', ok ? 'status' : 'alert');
        }

        function validateEmail() {
            var value = emailInput.value.trim();

            if (value === '') {
                show('This field is required.', false);
                return false;
            }

            if (!patterns.email.test(value)) {
                show('Please enter a valid email address.', false);
                return false;
            }

            show('', true);
            return true;
        }

        emailInput.addEventListener('input', validateEmail);

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            if (!validateEmail()) {
                emailInput.focus();
                return;
            }

            button.disabled = true;
            button.textContent = 'Sending...';

            fetch('/handlers/newsletter.php', {
                method: 'POST',
                body: new FormData(form)
            })
            .then(function (response) {
                return response.json();
            })
            .then(function (result) {
                if (result.status === 'success') {
                    show('', true);
                    emailInput.value = '';
                    showThanks('You’re subscribed!', 'Thank you for subscribing. You’ll get our latest Shopify insights straight to your inbox.');
                } else {
                    show(result.message || 'Unable to subscribe right now. Please try again later.', false);
                }
            })
            .catch(function () {
                show('Something went wrong. Please try again.', false);
            })
            .then(function () {
                button.disabled = false;
                button.textContent = buttonText;
            });
        });
    }

    initEnquiryForm(document.getElementById('contactForm'), document.getElementById('formMessage'));
    initEnquiryForm(document.getElementById('popupForm'), document.getElementById('popupFormMessage'));
    document.querySelectorAll('[data-newsletter-form]').forEach(initNewsletter);

})();
