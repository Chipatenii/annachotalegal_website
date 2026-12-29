(() => {
    'use strict';

    const body = document.body;
    // Keep bookmarks from the old single-page site working.
    if (document.getElementById('home')) {
        const destinations = new Map([
            ['#about', 'about.html'],
            ['#services', 'services.html'],
            ['#founder', 'founder.html'],
            ['#contact', 'contact.html'],
            ['#contact-form', 'contact.html#contact-form']
        ]);
        function followBookmark() {
            const destination = destinations.get(location.hash);
            if (destination) location.replace(destination);
        }
        followBookmark();
        window.addEventListener('hashchange', followBookmark);
    }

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
    function updateTopLink() {
        topLink.hidden = window.scrollY < Math.min(300, window.innerHeight * 0.75);
    }
    window.addEventListener('scroll', updateTopLink, { passive: true });
    window.addEventListener('resize', updateTopLink);
    window.addEventListener('pageshow', updateTopLink);
    updateTopLink();
})();
