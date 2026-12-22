import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '../journey/node_modules/playwright/index.mjs';
import { renderBrochurePreview } from './page-heroes.mjs';
import { breakerProducts, componentGroups, componentServices } from './components.mjs';
import { lineCards, lineCardDownload, validateLineCards } from './line-cards.mjs';
import { vendorData } from './vendors.mjs';

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const list = (items) => `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;
const document = (title, content) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} - PES</title></head>
<body><main class="pes-products-page">${content}</main></body></html>`;
const card = ({ title, description, image, alt, imageWidth = 700, imageHeight = 525, photo = false, href, tag, action, brochure = true, textOnly = false }) => `<article class="pes-product${textOnly ? ' pes-product--text-only' : ''}">
${image ? `${href ? `<a class="pes-product-image" href="${href}" aria-label="${escape(title)}">` : '<div class="pes-product-image">'}<img src="${image}" alt="${escape(alt)}" loading="lazy" decoding="async" width="${imageWidth}" height="${imageHeight}"${photo ? ` style="--pes-product-photo-height: ${Math.min(240, Math.floor(imageHeight / 2))}px"` : ''}>${href ? '</a>' : '</div>'}` : textOnly ? '' : '<div class="pes-product-image pes-product-image--fallback" aria-hidden="true"><span>Power Electric Supply</span></div>'}
  <div class="pes-product-copy"><h3>${href ? `<a href="${href}">${escape(title)}</a>` : escape(title)}</h3>${tag ? `<p class="pes-product-spec">${escape(tag)}</p>` : ''}<p class="pes-product-description">${escape(description)}</p>
  ${action ? `<a class="pes-product-link" href="${action.href}" aria-label="${escape(`${action.label}: ${title}`)}">${escape(action.label)}</a>` : href ? `<a class="pes-product-link" href="${href}">View product details</a>` : ''}${brochure ? renderBrochurePreview() : ''}</div></article>`;

export async function buildProductPages(root) {
  const catalog = JSON.parse(await readFile(path.join(root, 'site/equipment.json'), 'utf8'));
  const photos = JSON.parse(await readFile(path.join(root, 'site/component-images.json'), 'utf8'));
  let lineSheet = await readFile(path.join(root, 'pes-line-sheet/index.html'), 'utf8');
  const originalLineSheet = lineSheet;
  const withPhoto = (product) => {
    const photo = photos.images[product.title];
    if (!photo) throw new Error(`Missing component product photograph: ${product.title}`);
    return { ...product, image: photo.image, alt: photo.alt, imageWidth: photo.width, imageHeight: photo.height, photo: true };
  };
  await validateLineCards(root);
  const equipmentProduct = (item) => ({ ...item, description: item.description.split(/(?<=\.)\s+/)[0], image: `/site/assets/equipment/${item.slug}.webp`, href: `/equipment-packages/${item.slug}/` });
  const crossList = (slug, overrides = {}) => {
    const item = catalog.equipment.find((candidate) => candidate.slug === slug);
    if (!item) throw new Error(`Unknown cross-listed equipment: ${slug}`);
    return { ...equipmentProduct(item), ...overrides, brochure: false };
  };
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  let groups;
  try {
    const page = await browser.newPage();
    groups = await page.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, 'text/html');
      return ['dc-protection', 'dc-cabling'].map((id, index) => {
        const group = doc.getElementById(id);
        if (!group) throw new Error(`Missing component source group: ${id}`);
        const products = [...group.querySelectorAll('.pes-dc__card')].map((card) => ({
          title: card.querySelector('h4').textContent.trim(),
          description: card.querySelector('.pes-dc__desc').textContent.trim(),
          image: card.querySelector('img').getAttribute('src'),
          alt: card.querySelector('img').getAttribute('alt') || card.querySelector('h4').textContent.trim(),
          tag: card.querySelector('.pes-dc__tag')?.textContent.trim(),
        }));
        if (products.length !== (index ? 4 : 6)) throw new Error(`Unexpected component source product count: ${id}`);
        return { id: index ? 'components-connectivity' : 'components-protection', title: group.querySelector('h3').textContent.trim(), products };
      });
    }, lineSheet);
  } finally {
    await browser.close();
  }
  for (const group of groups) {
    group.products = group.products.map((product) => {
      const updated = withPhoto(product);
      lineSheet = lineSheet.replaceAll(product.image, updated.image).replaceAll(`alt="${escape(product.alt)}"`, `alt="${escape(updated.alt)}"`);
      return updated;
    });
  }
  const lineSheetImages = {
    'UL891 switchboards': '/site/assets/equipment/lv-switchboards.webp',
    'Low-voltage switchgear and distribution equipment': '/site/assets/equipment/lv-switchboards.webp',
    'Dry-type and substation transformers': '/site/assets/equipment/transformers.webp',
    'Remote power panel': '/site/assets/equipment/rpp.webp',
    'Power distribution unit': '/site/assets/equipment/pdu.webp',
    'Busway sections': '/site/assets/equipment/busway.webp',
    'Generator docking station': '/site/assets/equipment/generator-docking-stations.webp',
    'Precision copper bus bar': '/homepage/assets/plated-copper-1600.webp',
    'Uninterruptible power supplies': '/site/assets/equipment/ups.webp',
    'Harmonic filters': '/site/assets/components/harmonic-filter.svg',
    'Surge protection devices': '/site/assets/components/surge-protection.svg',
    'Power meters and energy management devices': '/site/assets/components/energy-meter.svg',
  };
  for (const [alt, image] of Object.entries(lineSheetImages)) {
    const tag = lineSheet.match(new RegExp(`<img\\b[^>]*\\balt="${escape(alt)}"[^>]*>`))?.[0];
    if (!tag) throw new Error(`Missing line-sheet product image: ${alt}`);
    const updated = tag.replace(/\bsrc="[^"]*"/, `src="${image}"`);
    if (updated === tag && !tag.includes(`src="${image}"`)) throw new Error(`Missing image source: ${alt}`);
    lineSheet = lineSheet.replace(tag, updated);
  }
  if (lineSheet !== originalLineSheet) await writeFile(path.join(root, 'pes-line-sheet/index.html'), lineSheet);
  const sales = { href: '/contact/', label: 'Ask sales' };
  const originals = (id) => groups.find((group) => group.id === id).products;
  const connectivity = originals('components-connectivity');
  const named = (title) => {
    const product = connectivity.find((item) => item.title === title);
    if (!product) throw new Error(`Missing connectivity product: ${title}`);
    return product;
  };
  const plugs = named('LV Plugs & Receptacles');
  const componentProducts = {
    'components-connectivity': [
      named('Cabling'), named('Cable Tray'),
      { ...plugs, title: 'Pin & Sleeve Plugs and Receptacles', description: `Low-voltage pin and sleeve connections for industrial power applications. ${plugs.description}` },
      crossList('cable-whips', { title: 'Custom Cable Whips', alt: 'Custom cable whips with pin-and-sleeve connectors', imageWidth: 700, imageHeight: 700 }),
      named('Cable Cleats'),
      ...connectivity.filter((item) => !['Cabling', 'Cable Tray', 'LV Plugs & Receptacles', 'Cable Cleats'].includes(item.title)),
    ],
    'components-breakers': breakerProducts.map(withPhoto),
    'components-distribution': [
      crossList('lv-switchboards', { title: 'UL 891 Switchboards', alt: 'UL 891 electrical switchboard lineup' }),
      { title: 'LV Switchgear & Distribution', description: 'Low-voltage switchgear, switchboards, breakers and power distribution equipment.', textOnly: true },
      ...['lv-panelboards', 'rpp', 'pdu', 'busway', 'transformers', 'custom-control-panels'].map((slug) => crossList(slug)),
      { title: 'Copper Bus Bars', description: 'Bare, plated or custom-fabricated copper bus bars for equipment and power distribution.', image: '/homepage/assets/plated-copper-1600.webp', alt: 'Plated copper bus bar components', href: '/copper-bus-bar/' },
      crossList('generator-docking-stations'),
    ],
    'components-power-quality': [
      crossList('ups', { title: 'Uninterruptible Power Supplies' }),
      { title: 'Harmonic Filters', description: 'Harmonic and load-side voltage filtering for VFDs, data center fan arrays and chillers.', textOnly: true },
      { title: 'Surge Protection', description: 'Protection from lightning and transients across AC/DC power, data lines, PoE and telecom/RF.', textOnly: true },
      { title: 'Energy Management', description: 'Power meters, power quality monitoring and energy billing platforms.', textOnly: true },
    ],
    'components-protection': originals('components-protection'),
  };
  const services = `<div class="pes-component-services">${componentServices.map(([title, copy], i) => `<article${i === 0 ? ' class="pes-component-kitting"' : ''}><h3>${escape(title)}</h3><p>${escape(copy)}</p>${i === 0 ? '<a class="pes-primary-action" href="/contact/">Talk to sales about services</a>' : ''}</article>`).join('')}</div>`;
  const manufacturerLines = `<div class="pes-component-lines">${vendorData.groups.map(({ category, brands }) => `<article><h3>${escape(category)}</h3>${list(brands)}</article>`).join('')}</div><p><a href="/manufacturers/">Browse the full manufacturer directory</a></p>`;
  const components = componentGroups.map((group) => `<section class="pes-product-group" id="${group.id}" aria-labelledby="${group.id}-title" tabindex="-1">
    <div class="pes-product-group-heading"><div><h2 id="${group.id}-title">${escape(group.title)}</h2><p>${escape(group.description)}</p></div></div>
    ${group.id === 'components-services' ? services : group.id === 'components-manufacturer-lines' ? manufacturerLines : `<div class="pes-product-grid">${componentProducts[group.id].map((product) => card({ ...product, action: product.href ? undefined : sales, brochure: false })).join('')}</div>`}</section>`).join('');
  const componentJump = `<nav class="pes-product-jumps" aria-label="Component categories">${componentGroups.map(({ id, short }) => `<a href="#${id}">${escape(short)}</a>`).join('')}</nav>`;
  await writeFile(path.join(root, 'components/index.html'), document('Components', `${componentJump}${components}
    <section class="pes-product-contact"><h2>Find the right component.</h2><a class="pes-primary-action" href="/contact/">Contact sales</a><a href="/manufacturers/">Browse manufacturers</a></section>`));
  await mkdir(path.join(root, 'line-cards'), { recursive: true });
  await writeFile(path.join(root, 'line-cards/index.html'), document('Line Cards', `<section class="pes-product-group pes-line-cards" aria-labelledby="line-cards-title">
    <div class="pes-product-group-heading"><div><h1 id="line-cards-title">Line Cards</h1><p>Browse PES line sheets and product resources by category.</p></div></div>
    <div class="pes-resource-list">${lineCards.map(({ id, title, downloadTitle, description, page, pdf, preview }) => `<article id="${id}" tabindex="-1">
      ${preview ? `<img src="${preview}" alt="${escape(downloadTitle ?? title)} cover" loading="lazy" decoding="async">\n      ` : ''}<h2>${escape(pdf ? downloadTitle ?? title : title)}</h2><p>${escape(description)}</p>
      <div class="pes-line-card-actions"><a class="pes-product-link" href="${page}">${escape(`View ${title}`)}</a>${lineCardDownload(id)}</div></article>`).join('')}</div>
    <section class="pes-product-contact"><h2>Need technical documentation?</h2><a class="pes-primary-action" href="/contact/">Contact sales</a><a href="/datasheets/">Browse datasheets</a></section></section>`));
  await writeFile(path.join(root, 'datasheets/index.html'), document('Datasheets', `<section class="pes-product-group pes-line-cards" aria-labelledby="datasheets-title">
    <div class="pes-product-group-heading"><div><h1 id="datasheets-title">Product Datasheets</h1><p>Product datasheets are not currently available for download here. Contact our team for specifications, installation information or the correct documentation for your application.</p></div></div>
    <div class="pes-line-card-actions"><a class="pes-primary-action" href="/contact/">Request a datasheet</a><a href="/line-cards/">Browse line cards and line sheets</a></div>
    <p>Call <a href="tel:9726202600">972-620-2600</a> or email <a href="mailto:sales@powerelectricsupply.com">sales@powerelectricsupply.com</a>.</p></section>`));
  await mkdir(path.join(root, 'equipment-packages'), { recursive: true });
  const equipmentCard = (item) => card(equipmentProduct(item));
  const equipment = catalog.groups.map((group) => `<section class="pes-product-group" id="equipment-${group.id}" aria-labelledby="equipment-${group.id}-title">
    <div class="pes-product-group-heading"><div><h2 id="equipment-${group.id}-title">${escape(group.title)}</h2><p>${escape(group.description)}</p></div></div>
    <div class="pes-product-grid">${catalog.equipment.filter((item) => item.group === group.id).map(equipmentCard).join('')}</div></section>`).join('');
  const categoryNav = `<nav class="pes-product-jumps" aria-label="Equipment categories">${catalog.groups.map((group, index) => `<a href="#equipment-${group.id}">${['Distribution', 'Modular power', 'Backup power', 'Cooling'][index]}</a>`).join('')}</nav>`;
  await writeFile(path.join(root, 'equipment-packages/index.html'), document('Equipment packages', categoryNav + equipment));
  for (const item of catalog.equipment) {
    const directory = path.join(root, 'equipment-packages', item.slug);
    await mkdir(directory, { recursive: true });
    const body = `<nav class="pes-product-breadcrumb" aria-label="Breadcrumb"><a href="/equipment-packages/">Equipment packages</a><span>${escape(item.title)}</span></nav>
      <section class="pes-product-detail" aria-labelledby="product-title"><figure><img src="/site/assets/equipment/${item.slug}.webp" width="700" height="525" alt="${escape(item.alt)}" fetchpriority="high"><figcaption>Representative equipment configuration.</figcaption></figure>
      <div><h1 id="product-title">${escape(item.title)}</h1><p>${escape(item.description)}</p><a class="pes-primary-action" href="mailto:sales@powerelectricsupply.com?subject=${encodeURIComponent(`Equipment inquiry: ${item.title}`)}">Request a quote</a>${item.slug === 'e-houses' ? `<div class="pes-line-card-actions">${lineCardDownload('e-house')}<a href="/line-cards/#e-house">View Line Cards</a></div>` : renderBrochurePreview()}</div></section>
      <div class="pes-product-requirements"><section><h2>Configurations</h2>${list(item.configurations)}</section><section><h2>What to include in your RFQ</h2>${list(item.rfq)}</section></div>
      <section class="pes-product-group" aria-labelledby="related-products-title"><div class="pes-product-group-heading"><h2 id="related-products-title">Related equipment</h2></div><div class="pes-product-grid">${item.related.map((slug) => {
        const related = catalog.equipment.find((candidate) => candidate.slug === slug);
        if (!related) throw new Error(`Missing related equipment: ${slug}`);
        return equipmentCard(related);
      }).join('')}</div></section>`;
    await writeFile(path.join(directory, 'index.html'), document(item.title, body));
  }
  return catalog.equipment.map((item) => `equipment-packages/${item.slug}/index.html`);
}
