(() => {
    'use strict';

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

    // Every page must open at its own address on phones: search engines crawl
    // with a phone layout and cannot index a page that redirects elsewhere.
    // Following a link from one still leads into the scrolling home page.
    if (!home) {
        document.addEventListener('click', event => {
            if (!compact.matches || event.defaultPrevented || event.button ||
                event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
            const link = event.target.closest('a');
            const [file, hash] = (link?.getAttribute('href') || '').split('#');
            if (!pages.has(file)) return;
            event.preventDefault();
            location.href = 'index.html' + (hash ? '#' + hash : pages.get(file));
        });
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

    // Native disclosure keeps navigation usable before scripts load.
    const menu = document.getElementById('mobile-menu');
    const toggle = menu.querySelector('summary');
    function closeMenu() {
        menu.open = false;
    }
    function closeOutside(event) {
        if (menu.open && !menu.contains(event.target)) closeMenu();
    }
    menu.addEventListener('click', event => {
        if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', event => {
        if (menu.open && event.key === 'Escape') {
            closeMenu();
            toggle.focus();
        }
    });
    onLayoutChange(closeMenu);
    window.addEventListener('hashchange', closeMenu);
    window.addEventListener('pagehide', closeMenu);
    document.getElementById('header-bar').classList.add('menu-ready');

    const topLink = document.querySelector('.scrolltop');
    function updateTopLink() {
        topLink.hidden = window.scrollY < Math.min(300, window.innerHeight * 0.75);
    }
    window.addEventListener('scroll', updateTopLink, { passive: true });
    window.addEventListener('resize', updateTopLink);
    window.addEventListener('pageshow', updateTopLink);
    updateTopLink();
})();
