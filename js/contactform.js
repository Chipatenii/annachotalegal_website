(() => {
    'use strict';

    const form = document.getElementById('contact-form');
    if (!form) return;

    // Only replace suggestions. A visitor's own subject belongs to their draft.
    const subject = form.elements.namedItem('subject');
    let suggestion = '';
    subject.addEventListener('input', () => { suggestion = ''; });
    document.querySelectorAll('.practice-link').forEach(link => {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            if (subject.value.trim() && subject.value !== suggestion) return;
            suggestion = link.querySelector('h3').textContent;
            subject.value = suggestion;
            subject.setCustomValidity('');
            document.getElementById('output-contact').textContent = '';
        });
    });

    if (!window.fetch || !window.AbortController) return;

    const submit = form.querySelector('[type="submit"]');
    const output = document.getElementById('output-contact');

    function report(message, state) {
        output.dataset.state = state;
        output.textContent = message;
        // Reveal feedback below the button without moving someone editing a field.
        if (message && state !== 'pending' && !form.contains(document.activeElement)
            && submit.getBoundingClientRect().bottom > 0
            && submit.getBoundingClientRect().top < window.innerHeight) {
            output.scrollIntoView({ block: 'nearest' });
        }
    }

    form.addEventListener('input', event => {
        event.target.setCustomValidity('');
        if (!submit.disabled) report('', '');
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;

        for (const field of form.querySelectorAll('[required]')) {
            if (!field.value.trim()) {
                field.setCustomValidity('Please complete this field.');
                field.reportValidity();
                return;
            }
        }

        const data = new FormData(form);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        submit.disabled = true;
        form.setAttribute('aria-busy', 'true');
        report('Sending your message…', 'pending');

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: data,
                signal: controller.signal
            });
            const result = await response.json();
            if (!response.ok || result.success !== true) {
                report(response.status === 422 && result.message ? result.message :
                    'We could not send your message. Please try again or call +260 760 253 990.', 'error');
                return;
            }

            // Keep any edits made while the request was in flight.
            const unchanged = [...data].every(([key, value]) => form.elements.namedItem(key).value === value);
            if (unchanged) form.reset();
            report(unchanged ? 'Thank you. Your message has been submitted.' :
                'Your original message was submitted. Your latest edits are still here.', 'success');
        } catch {
            report('We could not confirm submission. Your draft is still here. Please check your connection or call +260 760 253 990.', 'error');
        } finally {
            clearTimeout(timer);
            submit.disabled = false;
            form.removeAttribute('aria-busy');
        }
    });
})();
