import { readFile, writeFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../journey/node_modules/playwright/index.mjs';
import { pageHeroes, renderPageHero, renderBrochurePreview } from './page-heroes.mjs';
import { buildProductPages } from './product-pages.mjs';
import { powerBar } from './line-cards.mjs';
import { buildVendorDirectory, vendorHighlights, vendors } from './vendors.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
await buildVendorDirectory(root);
const productRoutes = await buildProductPages(root);
const excluded = new Set(['site', 'homepage', 'journey', 'journey-build', 'wp-content', 'wp-includes', 'employee_bios', '_site']);
const routes = [];
const locations = [
  { name: 'Dallas', route: '/dallas/', address: '8120 Jetstar Drive suite 150', city: 'Irving, TX 75063', phone: '972-620-2600' },
  { name: 'Houston', route: '/dallas-2/', address: '4930 Dacoma, Ste. B', city: 'Houston, TX 77092', phone: '713-682-1086' },
  { name: 'San Antonio', route: '/san-antonio/', address: '3453 N PanAm Expy #213', city: 'San Antonio, TX 78219', phone: '210-930-6700' },
];
const locationContent = (location) => `<article class="pes-location-copy"><h2>${location.name}</h2><address>${location.address}<br>${location.city}</address><a href="tel:${location.phone.replaceAll('-', '')}">${location.phone}</a><a href="mailto:sales@powerelectricsupply.com">sales@powerelectricsupply.com</a><a href="${location.route}">View location</a></article>`;
const reformatted = {
  'calculator/index.html': await readFile(path.join(root, 'site/partials/calculator.html'), 'utf8'),
  'company-profile/index.html': (await readFile(path.join(root, 'site/partials/company-profile.html'), 'utf8')).replace('{{vendorHighlights}}', vendorHighlights),
  'our-team/index.html': await readFile(path.join(root, 'site/partials/our-team.html'), 'utf8'),
  'locations/index.html': `<main class="pes-reformatted" id="pes-page-main"><h1>Locations</h1><div class="pes-location-grid">${locations.map(locationContent).join('')}</div></main>`,
};
for (const location of locations) {
  reformatted[`${location.route.slice(1)}index.html`] = `<main class="pes-reformatted" id="pes-page-main"><h1>${location.name}</h1><div class="pes-location-detail">${locationContent(location)}${location.name === 'Dallas' ? '<img src="/site/assets/dallas-facility.webp" width="512" height="280" alt="Power Electric Supply facility at Jetstar Drive" decoding="async">' : ''}</div><a href="/locations/">All locations</a></main>`;
}
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (!entry.isDirectory() || excluded.has(entry.name)) continue;
  const file = `${entry.name}/index.html`;
  try {
    await access(path.join(root, file));
    routes.push(file);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
routes.push('original-home.html');
routes.push(...productRoutes);
routes.sort();
const header = await readFile(path.join(root, 'site/header.html'), 'utf8');
const footer = (await readFile(path.join(root, 'homepage/partials/footer.html'), 'utf8'))
  .replaceAll('{{powerBarCalculator}}', powerBar.calculator)
  .replace('href="#pes-home-content"', 'href="/#pes-home-content"');
const credits = JSON.parse(await readFile(path.join(root, 'site/assets/image-credits.json'), 'utf8'));
const componentPhotos = JSON.parse(await readFile(path.join(root, 'site/component-images.json'), 'utf8'));
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const creditPage = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Image credits | Power Electric Supply</title><link rel="stylesheet" href="/homepage/divisions.css"><link rel="stylesheet" href="/site/site.css"><link rel="stylesheet" href="/site/header.css"><link rel="stylesheet" href="/site/catalog.css"><script type="module" src="/site/site.js"></script></head><body class="pes-page"><header id="pes-site-header">${header}</header><main class="pes-image-credits"><h1>Image credits</h1><p>Openly licensed industry photography is illustrative. It does not depict PES facilities, personnel or customer projects. Other product and facility photographs are retained from the original PES site.</p>${credits.images.map((image) => `<section id="${image.id}"><h2>${escape(image.title)}</h2><p>${escape(image.suggested_credit_line)}</p><p><a href="${image.source_file_page}">Original photograph and author</a> · <a href="${image.license_url}">${escape(image.license)}</a></p><p>${escape(image.modifications)} Responsive display may crop the image to its frame.</p><a href="/${image.local_files[0].path}">Download the WebP derivative under the same license</a></section>`).join('')}<section id="component-product-photography"><h2>Component product photography</h2><p>Product images are representative of their categories. Copyright remains with the respective manufacturers; no open license is granted. Images do not establish stock availability or a confirmed PES model selection.</p><ul>${Object.entries(componentPhotos.images).map(([title, photo]) => `<li>${escape(title === 'LV Plugs & Receptacles' ? 'Pin & Sleeve Plugs and Receptacles' : title)}: ${escape(photo.owner)} — <a href="${photo.source}">Product image source</a></li>`).join('')}</ul><p>Product photographs have been trimmed, cropped or resized for display without upscaling. Manufacturer logos on the three breaker photographs have been retouched.</p></section></main><section id="pes-home-content">${footer}</section></body></html>`;
await writeFile(path.join(root, 'image-credits.html'), creditPage.replace(
  'Manufacturer logos on the three breaker photographs have been retouched.',
  'Manufacturer marks on selected component photographs have been retouched or cropped. The line sheet also uses representative equipment images and original illustrations for harmonic filters, surge protection and energy meters.',
));
const markers = {
  assets: ['<!-- PES SITE ASSETS START -->', '<!-- PES SITE ASSETS END -->'],
  header: ['<!-- PES SITE HEADER START -->', '<!-- PES SITE HEADER END -->'],
  footer: ['<!-- PES SITE FOOTER START -->', '<!-- PES SITE FOOTER END -->'],
};
function removeGenerated(html) {
  for (const [start, end] of Object.values(markers)) {
    const from = html.indexOf(start);
    if (from < 0) continue;
    const to = html.indexOf(end, from);
    if (to < 0) throw new Error(`Incomplete site build marker: ${start}`);
    html = html.slice(0, from) + html.slice(to + end.length);
  }
  return html;
}
const block = (type, content) => `${markers[type][0]}${content}${markers[type][1]}`;
const assets = block('assets', '<link rel="stylesheet" href="/homepage/divisions.css"><link rel="stylesheet" href="/site/site.css"><link rel="stylesheet" href="/site/header.css"><link rel="stylesheet" href="/site/catalog.css"><script type="module" src="/site/site.js"></script>');
for (const markup of [header, footer, ...Object.values(reformatted), ...Object.keys(pageHeroes).map(renderPageHero)]) {
  for (const [, href] of markup.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
    const url = new URL(href, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    await access(path.join(root, pathname, pathname.endsWith('/') ? 'index.html' : ''));
  }
}
const publicRoutes = new Set(['equipment-packages', 'components', 'copper-bus-bar', 'calculator', 'manufacturers', 'line-cards', 'pes-line-sheet', 'data-center', 'rmu-line-card', 'contact', 'careers', 'hiring', 'locations', 'dallas', 'dallas-2', 'san-antonio', 'datasheets', 'new-product-introduction', 'account-portal', 'company-profile', 'our-team']);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
const index = [];
const inventory = [];
try {
  for (const file of routes) {
    const target = path.join(root, file);
    let html = removeGenerated(await readFile(target, 'utf8'));
    if (file === 'original-home.html') {
      html = html.replace(/with (?:\[200\+\]|\d+ listed) manufacturers and our own copper brand/, `with ${vendors.length} listed manufacturers and our own copper brand`);
      html = html.replace('alt="Cable whips with red and blue pin-and-sleeve connectors"', 'alt="Custom cable whips with pin-and-sleeve connectors"');
      const replacements = {
        'GIS/RMU switchgear lineup': '/site/assets/equipment/gis-rmu.webp',
        'UL891 switchboard lineup': '/site/assets/equipment/lv-switchboards.webp',
        'Custom cable whips with pin-and-sleeve connectors': '/site/assets/equipment/cable-whips.webp',
      };
      for (const [alt, image] of Object.entries(replacements)) {
        const tag = html.match(new RegExp(`<img\\b[^>]*\\balt="${alt}"[^>]*>`))?.[0];
        if (!tag) throw new Error(`Missing original homepage product image: ${alt}`);
        const updated = tag.replace(/\bsrc="[^"]*"/, `src="${image}"`);
        if (updated === tag && !tag.includes(`src="${image}"`)) throw new Error(`Missing image source: ${alt}`);
        html = html.replace(tag, updated);
      }
    }
    if (file === 'company-profile/index.html') {
      html = html.replace(/<img\b[^>]*\bsrc="(?:\.\.)?\/wp-content\/uploads\/2025\/05\/(?:3|6)-page\.png"[^>]*>/g, '');
    }
    const info = await page.evaluate(({ source, formatted }) => {
      const doc = new DOMParser().parseFromString(source, 'text/html');
      const content = formatted
        ? new DOMParser().parseFromString(formatted, 'text/html').querySelector('main')
        : doc.querySelector('.entry-content') ?? doc.querySelector('main');
      const copy = content?.cloneNode(true);
      copy?.querySelectorAll('script,style,template').forEach((el) => el.remove());
      const text = copy?.textContent.replace(/\s+/g, ' ').trim() ?? '';
      return {
        title: doc.title.replace(/\s*-\s*(?:PES|Power Electric Supply)$/, ''),
        text,
        headings: [...content?.querySelectorAll('h1,h2,h3') ?? []].map((el) => el.textContent.trim()),
        forms: [...doc.querySelectorAll('form')].map((el) => ({ method: el.method, action: el.getAttribute('action') })),
      };
    }, { source: html, formatted: reformatted[file] });
    const route = file === 'original-home.html' ? '/original-home.html' : `/${file.slice(0, -'index.html'.length)}`;
    inventory.push({ route, title: info.title, headings: info.headings, forms: info.forms });
    if (publicRoutes.has(file.split('/')[0])) {
      index.push({ title: info.title, url: route, text: info.text });
    }
    if (!/<body\b/.test(html) || !html.includes('</head>') || !html.includes('</body>')) {
      throw new Error(`Missing document boundaries: ${file}`);
    }
    html = html.replace(/<a\b[^>]*>/g, (tag) => {
      const match = tag.match(/\bhref=(["'])(.*?)\1/);
      if (!match) return tag;
      const href = match[2];
      if (tag.includes('data-pes-original-href="/calculator/"')) {
        return tag.replace(match[0], 'href="/calculator/"');
      }
      const destination = href === '/products/' ? '/pes-line-sheet/'
        : href === '/pesredesigned/datasheets/' ? '/datasheets/'
          : href.startsWith('/wp-login.php?redirect_to=') ? '/login/?redirect_to=%2Fcalculator%2F'
            : null;
      if (!destination) return tag;
      return tag.replace(match[0], `href="${destination}" data-pes-original-href="${href}"`);
    });
    html = html.replaceAll('<span id="pes-page-main" tabindex="-1"></span>', '');
    html = html.replace(/<body\b([^>]*)>/, (_, attributes) => {
      const attrs = /\bclass=/.test(attributes)
        ? attributes.replace(/\bclass=(["'])(.*?)\1/, (match, quote, classes) => `class=${quote}${classes.replace(/\bpes-(?:page|reformatted-page)\b/g, '').trim()} pes-page${reformatted[file] ? ' pes-reformatted-page' : ''}${quote}`)
        : `${attributes} class="pes-page"`;
      const cleanAttrs = attrs.replace(/\sdata-pes-(?:route|image-page)="[^"]*"/g, '');
      const routeName = file.replace(/\/index\.html$|\.html$/g, '');
      return `<body${cleanAttrs} data-pes-route="${routeName}"${pageHeroes[routeName] ? ' data-pes-image-page="true"' : ''}>${block('header', `<a class="pes-site-skip" href="#pes-page-main">Skip to content</a><header id="pes-site-header">${header}</header>${renderPageHero(routeName)}${routeName === 'account-portal' ? '<aside class="pes-portal-status" aria-label="Account portal availability"><strong>Account portal availability</strong><p>Sign-in and staff administration are not connected on this version of the site. For account assistance, please <a href="/contact/">contact PES</a>.</p></aside>' : ''}${routeName === 'pes-line-sheet' ? `<template id="pes-brochure-template">${renderBrochurePreview()}</template>` : ''}${pageHeroes[routeName] ? '<span id="pes-product-details" tabindex="-1"></span>' : ''}${reformatted[file] ?? ''}`)}`;
    });
    const contentMatch = html.match(/<main\b[^>]*>/);
    if (!reformatted[file] && contentMatch) {
      html = html.replace(contentMatch[0], `<span id="pes-page-main" tabindex="-1"></span>${contentMatch[0]}`);
    } else if (!reformatted[file]) {
      html = html.replace(/<div id="content"/, '<span id="pes-page-main" tabindex="-1"></span><div id="content"');
    }
    html = html.replace('</head>', `${assets}</head>`);
    html = html.replace('</body>', `${block('footer', `${file === 'pes-line-sheet/index.html' ? `<aside class="pes-product-documents" aria-label="Product documents">${renderBrochurePreview()}</aside>` : ''}<section id="pes-home-content" aria-label="Site footer">${footer}</section>`)}</body>`);
    await writeFile(target, html);
  }
  let home = removeGenerated(await readFile(path.join(root, 'index.html'), 'utf8'));
  home = home.replace('</head>', `${block('assets', '<link rel="stylesheet" href="/site/site.css"><link rel="stylesheet" href="/site/header.css"><link rel="stylesheet" href="/site/catalog.css"><script type="module" src="/site/site.js"></script>')}</head>`);
  await writeFile(path.join(root, 'index.html'), home);
  await writeFile(path.join(root, 'site/search-index.json'), JSON.stringify(index));
  await writeFile(path.join(root, 'site/routes.json'), JSON.stringify(inventory, null, 2));
  console.log(`Integrated ${routes.length} copied pages plus the existing homepage. Search indexes ${index.length} public destinations only.`);
} finally {
  await browser.close();
}
