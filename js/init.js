(() => {
    'use strict';

    const body = document.body;
    const theme = document.getElementById('theme-toggle');
    function applyTheme(light) {
        body.classList.toggle('light-theme', light);
        theme.setAttribute('aria-pressed', String(light));
    }

    try {
        applyTheme(localStorage.getItem('theme') === 'light');
    } catch {
        // Storage can be unavailable in private browsing.
    }
    theme.hidden = false;
    theme.addEventListener('click', () => {
        const light = !body.classList.contains('light-theme');
        applyTheme(light);
        try {
            localStorage.setItem('theme', light ? 'light' : 'dark');
        } catch {
            // Keep the selection for this page view.
        }
    });

    const drawer = document.getElementById('mobile-menu');
    const opener = document.querySelector('.nav-button');
    const compact = window.matchMedia('(max-width: 56rem)');

    // Older browsers and visitors without JS retain the inline navigation.
    if (typeof drawer.showModal === 'function') {
        drawer.hidden = false;
        opener.hidden = false;
        body.classList.add('has-drawer');

        function closeMenu() {
            if (drawer.open) drawer.close();
            body.classList.remove('menu-open');
            opener.setAttribute('aria-expanded', 'false');
        }

        opener.addEventListener('click', () => {
            drawer.showModal();
            drawer.scrollTop = 0;
            body.classList.add('menu-open');
            opener.setAttribute('aria-expanded', 'true');
        });
        drawer.addEventListener('cancel', event => {
            event.preventDefault();
            closeMenu();
        });
        drawer.addEventListener('click', event => {
            const outside = event.clientX < drawer.getBoundingClientRect().left;
            if ((event.target === drawer && outside) || event.target.closest('a, .exit-mobile')) closeMenu();
        });
        window.addEventListener('resize', () => {
            if (!compact.matches && drawer.open) closeMenu();
        });
        window.addEventListener('hashchange', closeMenu);
    }

    const topLink = document.querySelector('.scrolltop');
    const header = document.getElementById('header-bar');
    const sections = [...document.querySelectorAll('main > section[id]')];
    const links = document.querySelectorAll('nav a[href^="#"]');
    let active;
    let queued = false;

    function updateNavigation() {
        queued = false;
        const edge = Math.max(0, header.getBoundingClientRect().bottom) + 40;
        const current = sections.filter(section => section.getBoundingClientRect().top <= edge).pop();
        topLink.hidden = window.scrollY < window.innerHeight * 0.75;
        if (!current || current.id === active) return;
        active = current.id;
        links.forEach(link => {
            if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }

    function scheduleUpdate() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(updateNavigation);
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
    updateNavigation();
})();
