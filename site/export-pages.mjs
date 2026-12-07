import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, '_site');
const base = process.env.PAGES_BASE_PATH ?? '/';
if (!/^\/(?:[a-zA-Z0-9_-]+\/)?$/.test(base)) throw new Error('PAGES_BASE_PATH must be / or /repository-name/.');
const routes = JSON.parse(await readFile(path.join(root, 'site/routes.json'), 'utf8'));
const entries = [
  ...routes.map(({ route }) => route.endsWith('/') ? `${route.slice(1)}index.html` : route.slice(1)),
  'index.html', 'image-credits.html', 'local-preview.js',
  'journey-build', 'homepage/assets', 'homepage/divisions.css', 'homepage/transitions.js',
  'site/assets', 'site/site.css', 'site/catalog.css', 'site/header.css',
  'site/header.html', 'site/site.js', 'site/search-index.json', 'wp-content', 'wp-includes',
];
const publicRoots = [...new Set(entries.map((entry) => entry.split('/')[0]))];
const escapedRoots = publicRoots.map((entry) => entry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const rootPaths = new RegExp(`(^|["'\`(=\\s])\\/(?=(?:${escapedRoots})(?:[\\/?#"'\\x60)\\s<>]|$))`, 'gm');
const rewrite = (text) => text
  .replace(/https:\/\/mediumturquoise-dragonfly-218317\.hostingersite\.com(?=\/wp-(?:content|includes)\/)/g, base.slice(0, -1))
  .replace(/https:\\\/\\\/mediumturquoise-dragonfly-218317\.hostingersite\.com(\\\/wp-(?:content|includes)\\\/[^"'\s]*)/g, (_, asset) => `${base.slice(0, -1)}${asset.replace(/\\\//g, '/')}`)
  .replace(rootPaths, (_, prefix) => `${prefix}${base}`)
  .replace(/%3f(?=(?:ver|v)=)/gi, '?')
  .replace(/<script\b[^>]*\bsrc=["'][^"']*\/wpforms-lite\/assets\/js\/frontend\/analytics\.min\.js[^"']*["'][^>]*>\s*<\/script>/gi, '')
  .replace(/\b(href|action)=(["'])\/(?=[#?"']|$)/g, (_, attribute, quote) => `${attribute}=${quote}${base}`);

await rm(output, { recursive: true, force: true });
await mkdir(output);
let files = 0;
const written = new Map();
async function copyEntry(relative) {
  const source = path.join(root, relative);
  const target = path.join(output, relative.split('?')[0]);
  const parent = path.dirname(source);
  const entry = (await readdir(parent, { withFileTypes: true })).find((entry) => entry.name === path.basename(source));
  if (!entry) throw new Error(`Missing public asset: ${relative}`);
  if (entry.isSymbolicLink()) throw new Error(`Refusing symlink in public assets: ${relative}`);
  if (entry.isDirectory()) {
    for (const child of await readdir(source)) {
      if (child === '.DS_Store' || child === '_src') continue;
      await copyEntry(`${relative}/${child}`);
    }
    return;
  }
  if (!entry.isFile()) throw new Error(`Unsupported public asset: ${relative}`);
  await mkdir(path.dirname(target), { recursive: true });
  const content = /\.(?:html|css|js|json|svg)(?:\?|$)/i.test(relative)
    ? Buffer.from(rewrite(await readFile(source, 'utf8')))
    : await readFile(source);
  const digest = createHash('sha256').update(content).digest('hex');
  if (written.has(target)) {
    if (written.get(target) !== digest) throw new Error(`Conflicting query-version assets: ${relative}`);
    return;
  }
  await writeFile(target, content);
  written.set(target, digest);
  files++;
}
for (const entry of [...new Set(entries)]) await copyEntry(entry);
await writeFile(path.join(output, '.nojekyll'), '');
await writeFile(path.join(output, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log(`Exported ${files} public files to _site for ${base}; private data and source originals are excluded.`);
