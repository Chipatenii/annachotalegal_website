(() => {
    'use strict';

    const body = document.body;
    // Match the mobile layout in style.css, including landscape phones.
    const compact = window.matchMedia('(max-width: 56rem), (max-height: 30rem) and (pointer: coarse)');
    function onLayoutChange(callback) {
        if (compact.addEventListener) compact.addEventListener('change', callback);
        else compact.addListener(callback);
    }
    const home = document.getElementById('home');
    const pages = new Map([
        ['index.html', '#home'],
        ['about.html', '#about'],
        ['services.html', '#services'],
        ['founder.html', '#founder'],
        ['contact.html', '#contact']
    ]);

    // A shared desktop URL should land at the same place in the scrolling page.
    if (!home) {
        const section = pages.get(location.pathname.split('/').pop());
        function openMobilePage() {
            if (!compact.matches || !section) return;
            // Never discard a message in progress when a desktop window narrows.
            if ([...document.querySelectorAll('#contact-form [required]')].some(field => field.value)) return;
            const hash = location.hash;
            const target = (section === '#services' && hash === '#practice') ||
                (section === '#contact' && hash && hash !== '#top' && hash !== '#content');
            location.replace('index.html' + (target ? hash : section));
        }
        openMobilePage();
        onLayoutChange(openMobilePage);
    } else {
        const navigation = [...document.querySelectorAll('nav a')];
        const links = [...document.links]
            .filter(link => pages.has(link.getAttribute('href')))
            .map(link => [link, link.getAttribute('href')]);
        const sections = [...pages.values()].map(hash => document.querySelector(hash));
        const header = document.getElementById('header-bar');
        let active;

        function highlightSection() {
            if (!compact.matches) return;
            const edge = Math.max(0, header.getBoundingClientRect().bottom) + 40;
            let current = home;
            for (const section of sections) {
                if (section.getBoundingClientRect().top <= edge) current = section;
            }
            if (current === active) return;
            active = current;
            navigation.forEach(link => {
                if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        }

        function updateLinks() {
            active = null;
            for (const [link, file] of links) {
                link.setAttribute('href', compact.matches ? pages.get(file) : file);
            }
            navigation.forEach(link => {
                if (link.getAttribute('href') === 'index.html') link.setAttribute('aria-current', 'page');
                else link.removeAttribute('aria-current');
            });
            highlightSection();
        }

        // Retain links from both the original one-page site and mobile shares.
        function followBookmark() {
            if (compact.matches) return;
            const hash = location.hash;
            for (const [file, anchor] of pages) {
                if (hash === anchor && file !== 'index.html') return location.replace(file);
            }
            if (hash === '#practice') return location.replace('services.html#practice');
            const isArea = [...document.querySelectorAll('[data-area]')].some(a => '#' + a.dataset.area === hash);
            if (hash === '#contact-form' || isArea) location.replace('contact.html' + hash);
        }

        updateLinks();
        followBookmark();
        onLayoutChange(updateLinks);
        window.addEventListener('hashchange', followBookmark);
        window.addEventListener('scroll', highlightSection, { passive: true });
        window.addEventListener('pageshow', highlightSection);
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
