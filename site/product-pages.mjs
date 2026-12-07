import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '../journey/node_modules/playwright/index.mjs';
import { renderBrochurePreview } from './page-heroes.mjs';

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const list = (items) => `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;
const document = (title, content) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} - PES</title></head>
<body><main class="pes-products-page">${content}</main></body></html>`;
const card = ({ title, description, image, alt, href, tag }) => `<article class="pes-product">
  ${href ? `<a class="pes-product-image" href="${href}" aria-label="${escape(title)}">` : '<div class="pes-product-image">'}<img src="${image}" alt="${escape(alt)}" loading="lazy" decoding="async" width="700" height="525">${href ? '</a>' : '</div>'}
  <div class="pes-product-copy"><h3>${href ? `<a href="${href}">${escape(title)}</a>` : escape(title)}</h3>${tag ? `<p class="pes-product-spec">${escape(tag)}</p>` : ''}<p class="pes-product-description">${escape(description)}</p>
  ${href ? `<a class="pes-product-link" href="${href}">View product details</a>` : ''}${renderBrochurePreview()}</div></article>`;

export async function buildProductPages(root) {
  const catalog = JSON.parse(await readFile(path.join(root, 'site/equipment.json'), 'utf8'));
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
    }, await readFile(path.join(root, 'pes-line-sheet/index.html'), 'utf8'));
  } finally {
    await browser.close();
  }
  const components = groups.map((group) => `<section class="pes-product-group" id="${group.id}" aria-labelledby="${group.id}-title">
    <div class="pes-product-group-heading"><h2 id="${group.id}-title">${escape(group.title)}</h2><p>${group.products.length} products</p></div>
    <div class="pes-product-grid">${group.products.map(card).join('')}</div></section>`).join('');
  await writeFile(path.join(root, 'components/index.html'), document('Components', `${components}
    <section class="pes-product-contact"><h2>Find the right component.</h2><a class="pes-primary-action" href="/contact/">Contact sales</a><a href="/manufacturers/">Browse manufacturers</a></section>`));
  await mkdir(path.join(root, 'equipment-packages'), { recursive: true });
  const equipmentCard = (item) => card({ ...item, description: item.description.split(/(?<=\.)\s+/)[0], image: `/site/assets/equipment/${item.slug}.webp`, href: `/equipment-packages/${item.slug}/` });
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
      <div><h1 id="product-title">${escape(item.title)}</h1><p>${escape(item.description)}</p><a class="pes-primary-action" href="mailto:sales@powerelectricsupply.com?subject=${encodeURIComponent(`Equipment inquiry: ${item.title}`)}">Request a quote</a>${renderBrochurePreview()}</div></section>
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
