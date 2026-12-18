import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const vendorData = JSON.parse(await readFile(new URL('./vendors.json', import.meta.url), 'utf8'));
export const vendors = vendorData.groups.flatMap(({ category, brands }) => brands.map((name) => ({ name, category, website: vendorData.websites[name] })))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));
const approved = new Set(vendors.map(({ name }) => name));
if (!approved.size || approved.size !== vendors.length || vendorData.excluded.some((name) => approved.has(name))) {
  throw new Error('Vendor list must be nonempty, unique and exclude red-highlighted entries.');
}
for (const name of [...vendorData.featured, ...vendorData.marquee, ...vendorData.highlights, ...Object.keys(vendorData.websites), ...Object.keys(vendorData.logos)]) {
  if (!approved.has(name)) throw new Error(`Unapproved vendor display: ${name}`);
}
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const vendorHighlights = vendorData.highlights.join(' · ');
export function renderVendorLogos(names, duplicate = false, featured = false) {
  return names.map((name) => {
    const logo = vendorData.logos[name];
    const website = vendorData.websites[name];
    if (!logo || !website) throw new Error(`Missing logo or website for displayed vendor: ${name}`);
    const link = `<a href="${website}" target="_blank" rel="noopener noreferrer"${duplicate ? ' tabindex="-1"' : ` aria-label="${escape(name)} official website (opens in a new tab)"`}><img src="${logo.src}" width="${logo.width}" height="${logo.height}" style="--w: ${logo.width}" loading="${featured ? 'lazy' : 'eager'}"${featured ? '' : ' fetchpriority="low"'} decoding="async" alt="${duplicate ? '' : escape(name)}"></a>`;
    return featured ? link : `<li>${link}</li>`;
  }).join('\n');
}
export async function buildVendorDirectory(root) {
  const file = path.join(root, 'manufacturers/index.html');
  let html = await readFile(file, 'utf8');
  const grid = /(<div class="pes-mfr__grid" id="mfrBody">)[\s\S]*?(<\/div>\s*<script>)/;
  if (!grid.test(html)) throw new Error('Missing manufacturer directory grid.');
  const entries = vendors.map(({ name, category, website }) => {
    const attributes = `class="pes-mfr__item" data-name="${escape(name.toLowerCase())}" data-category="${escape(category)}"`;
    return website
      ? `<a ${attributes} href="${website}" target="_blank" rel="noopener noreferrer">${escape(name)}</a>`
      : `<div ${attributes}>${escape(name)}</div>`;
  }).join('\n    ');
  html = html.replace(grid, (_match, start, end) => `${start}\n    ${entries}\n  ${end}`);
  const description = `${vendors.length} active manufacturers and brands for electrical distribution, controls, connectivity, wire and cable. Browse the Power Electric Supply manufacturer directory.`;
  html = html.replace(/(<meta\b[^>]*(?:name="description"|(?:name|property)="(?:twitter|og):description")[^>]*content=")[^"]*/g, (_match, start) => `${start}${description}`);
  await writeFile(file, html);
}
