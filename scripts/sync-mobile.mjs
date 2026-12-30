// Run "node scripts/sync-mobile.mjs" after editing a desktop section.
// Ship the generated index.html so phones do not need four extra requests.
import { readFileSync, writeFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const index = read('index.html');
const icons = new Map();
const sections = [];
for (const id of ['about', 'services', 'founder', 'contact']) {
    const page = read(id + '.html');
    const main = page.match(/<main\b[^>]*>\n([\s\S]*?)\n    <\/main>/)?.[1];
    if (!main?.includes(`<section id="${id}">`)) throw Error('Missing section: ' + id);

    for (const [, markup, name] of page.matchAll(/(<symbol id="([^"]+)"[^>]*>.*?<\/symbol>)/g)) {
        if (main.includes('href="#' + name + '"')) icons.set(name, markup);
    }
    // A section starts one heading level below the home page title.
    sections.push(main
        .replace(`<section id="${id}">`, `<section id="${id}" class="mobile-section" tabindex="-1">`)
        .replace(/<(\/?h)([1-5])\b/g, (_, tag, level) => '<' + tag + (Number(level) + 1))
        .replace('fetchpriority="high"', 'loading="lazy"')
        .replace(/href="contact\.html#([\w-]+)"/g, 'href="#contact-form" data-area="$1"')
        .replace(/href="(about|services|founder|contact)\.html"/g, 'href="#$1"'));
}

function update(source, label, content) {
    const start = '        <!-- mobile ' + label + ' start -->';
    const end = '        <!-- mobile ' + label + ' end -->';
    const i = source.indexOf(start);
    const j = source.indexOf(end);
    if (i < 0 || j < i) throw Error('Missing mobile markers: ' + label);
    return source.slice(0, i + start.length) + '\n' + content + '\n' + source.slice(j);
}

const existing = index.split('        <!-- mobile icons start -->')[0];
const symbols = [...icons].filter(([id]) => !existing.includes('id="' + id + '"'))
    .map(([, symbol]) => '        ' + symbol);
const result = update(update(index, 'icons', symbols.join('\n')), 'sections', sections.join('\n\n'));
writeFileSync(new URL('../index.html', import.meta.url), result);
