(() => {
    'use strict';

    const form = document.getElementById('contact-form');
    if (!form) return;

    // Practice links carry only a predefined category in the URL fragment.
    const areas = new Map([
        ['contract-breach', 'Contract & Breach'],
        ['conveyancing', 'Conveyancing'],
        ['family-law', 'Family Law'],
        ['corporate-law', 'Corporate Law'],
        ['commercial-law', 'Commercial Law'],
        ['immigration-law', 'Immigration Law'],
        ['employment-law', 'Employment Law'],
        ['constitutional-law', 'Constitutional Law'],
        ['tort-negligence', 'Tort & Negligence'],
        ['investment-mining-licences', 'Investment & Mining Licences'],
        ['criminal-law', 'Criminal Law']
    ]);
    const subject = form.elements.namedItem('subject');
    let suggestion = '';
    subject.addEventListener('input', () => { suggestion = ''; });

    function suggestSubject(area) {
        if (!subject.value.trim() || subject.value === suggestion) {
            suggestion = area;
            subject.value = area;
            subject.setCustomValidity('');
        }
    }

    document.querySelectorAll('.practice-link[data-area]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
            const area = areas.get(link.dataset.area);
            if (area) suggestSubject(area);
        });
    });

    function selectArea() {
        const area = areas.get(location.hash.slice(1));
        if (!area || !form.getClientRects().length) return;
        suggestSubject(area);
        form.focus({ preventScroll: true });
        if (form.closest('.mobile-section') || window.matchMedia('(max-width: 46rem)').matches) {
            form.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
    }
    selectArea();
    window.addEventListener('hashchange', selectArea);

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
