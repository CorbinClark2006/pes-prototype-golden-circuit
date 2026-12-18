import { readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { powerBar } from '../site/line-cards.mjs';
import { vendors, vendorData, vendorHighlights, renderVendorLogos } from '../site/vendors.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFile(path.join(root, file), 'utf8');
let markup = await read('homepage/partials/divisions.html');
for (const [marker, file] of [
  ['COPPER DIVISION', 'copper'],
  ['COMPONENTS DIVISION', 'components'],
  ['EQUIPMENT DIVISION', 'equipment'],
]) {
  const token = `<!-- ${marker} -->`;
  if (!markup.includes(token)) throw new Error(`Missing component slot: ${marker}`);
  const component = await read(`homepage/partials/${file}.html`);
  markup = markup.replace(token, () => component);
}
const navigation = await read('homepage/partials/navigation.html');
const continuation = await Promise.all(['featured', 'network', 'mission', 'process', 'resources', 'sales', 'footer'].map((name) => read(`homepage/partials/${name}.html`)));
const manufacturerCount = vendors.length;
for (const [marker, content] of [['HOMEPAGE NAVIGATION', navigation], ['HOMEPAGE CONTINUATION', continuation.join('\n')]]) {
  const token = `<!-- ${marker} -->`;
  if (!markup.includes(token)) throw new Error(`Missing component slot: ${marker}`);
  markup = markup.replace(token, () => content.replaceAll('{{manufacturerCount}}', String(manufacturerCount)).replaceAll('{{powerBarCalculator}}', powerBar.calculator)
    .replaceAll('{{vendorHighlights}}', vendorHighlights)
    .replaceAll('{{featuredVendorLogos}}', renderVendorLogos(vendorData.featured, false, true))
    .replaceAll('{{vendorMarquee}}', renderVendorLogos(vendorData.marquee))
    .replaceAll('{{vendorMarqueeDuplicate}}', renderVendorLogos(vendorData.marquee, true)));
}
for (const match of markup.matchAll(/\bhref="#([^"]+)"/g)) {
  if (!markup.includes(`id="${match[1]}"`)) throw new Error(`Missing homepage anchor: ${match[1]}`);
}

for (const match of markup.matchAll(/\b(?:href|src)="(\/[^"]+)"/g)) {
  const url = new URL(match[1], 'http://localhost');
  const local = path.join(root, decodeURIComponent(url.pathname));
  const file = url.pathname.endsWith('/') ? path.join(local, 'index.html') : local;
  await access(file);
  if (url.hash) {
    const target = await readFile(file, 'utf8');
    if (!target.includes(`id="${url.hash.slice(1)}"`)) throw new Error(`Missing route anchor: ${match[1]}`);
  }
}
const file = path.join(root, 'index.html');
let html = await readFile(file, 'utf8');
const start = '<!-- PES HOMEPAGE START -->';
const end = '<!-- PES HOMEPAGE END -->';
if (!html.includes(start) || !html.includes(end)) throw new Error('Missing isolated homepage mount markers.');
html = html.slice(0, html.indexOf(start)) + `${start}\n${markup.trim()}\n    ${end}` + html.slice(html.indexOf(end) + end.length);
await writeFile(file, html);
console.log('Built complete isolated homepage; local destinations and images exist.');
