import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../journey/node_modules/playwright/index.mjs';

const root = path.resolve(fileURLToPath(new URL('../_site/', import.meta.url)));
const base = process.env.PAGES_BASE_PATH ?? '/';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const server = process.env.PAGES_URL ? undefined : createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (!url.pathname.startsWith(base)) throw new Error('Outside deployment prefix');
    let relative = decodeURIComponent(url.pathname.slice(base.length));
    if (!relative || relative.endsWith('/')) relative += 'index.html';
    const file = path.resolve(root, relative);
    if (!file.startsWith(`${root}${path.sep}`)) throw new Error('Outside public directory');
    const data = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream' });
    response.end(data);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});
if (server) await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = process.env.PAGES_URL ?? `http://127.0.0.1:${server.address().port}${base}`;
const destination = new URL(url);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' });
  const errors = new Set();
  const missing = new Set();
  const backend = new Set();
  page.on('pageerror', (error) => errors.add(`${page.url()}: ${error.message}`));
  page.on('response', (response) => {
    if (response.url().startsWith(destination.origin) && response.status() >= 400) {
      if (new URL(response.url()).pathname === '/wp-admin/admin-ajax.php') backend.add(response.status());
      else missing.add(`${response.status()} ${response.url()}`);
    }
  });
  const routes = JSON.parse(await readFile(new URL('./routes.json', import.meta.url), 'utf8'));
  for (const { route } of [{ route: '/' }, ...routes, { route: '/image-credits.html' }]) {
    await page.goto(new URL(route.slice(1), url).href, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#pes-site-header.pes-scroll-header');
    if (route === '/') {
      await expect2dHome(page);
      await page.goto(new URL('?experience=3d', url).href, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.querySelector('#scene')?.getAttribute('aria-busy') === 'false');
      assert.equal(await page.locator('#scene canvas').count(), 1);
      assert.equal(await page.locator('#scene canvas').evaluate((canvas) => canvas.style.touchAction), 'pan-y');
    }
    const bad = await page.locator('a[href^="/"]').evaluateAll((anchors, prefix) =>
      anchors.map((anchor) => anchor.getAttribute('href')).filter((href) => !href.startsWith(prefix)), destination.pathname);
    assert.deepEqual(bad, [], `${route}: links outside project prefix`);
  }
  await page.goto(new URL('manufacturers/', url).href);
  await page.locator('#pes-site-query').fill('copper');
  await page.waitForSelector('.pes-search-results a');
  await page.locator('.pes-search-results a').first().click();
  assert.ok(page.url().startsWith(url), 'Search result must stay within the project');
  if (errors.size || missing.size) console.error(JSON.stringify({ errors: [...errors].slice(0, 15), missing: [...missing].slice(0, 30) }, null, 2));
  assert.deepEqual([...errors].slice(0, 15), [], `${errors.size} uncaught browser errors`);
  assert.deepEqual([...missing].slice(0, 15), [], `${missing.size} missing local assets`);
  console.log(`Verified ${routes.length + 2} documents, 2D homepage, retained 3D experience, search and project-prefix navigation at ${url}; no uncaught errors or missing local assets.`);
  if (backend.size) console.log('Expected static-host limit: the retained WordPress AJAX endpoint is unavailable; live account/pricing services require the production backend.');
} finally {
  await browser.close();
  server?.close();
}

async function expect2dHome(page) {
  await page.waitForSelector('#experience-2d');
  assert.equal(await page.locator('#experience-2d h1').innerText(), 'FROM PLANT\nTO PLUG®');
  assert.equal(await page.locator('.pes-animatic-subtitle').innerText(), 'Mission Critical Electrical Distributor');
  assert.equal(await page.locator('.pes-animatic-btn--primary').getAttribute('href'), `${destination.pathname}data-center/`);
  assert.equal(await page.locator('.pes-animatic-btn--secondary').getAttribute('href'), '#pes-network');
  assert.equal(await page.locator('#pes-network').count(), 1);
  assert.equal(await page.locator('.pes-mission-audiences a').last().getAttribute('href'), `${destination.pathname}equipment-packages/e-houses/`);
  const video = page.locator('.pes-animatic-film video');
  assert.equal(await video.locator('source').count(), 2);
  assert.ok(await video.evaluate(el => el.muted && el.loop && el.hasAttribute('playsinline') && el.paused && !el.autoplay));
  await page.waitForFunction(() => { const img = document.querySelector('.pes-animatic-poster'); return img?.complete && img.naturalWidth === 1920; });
  const assets = await video.evaluate(el => [el.poster, ...Array.from(el.querySelectorAll('source'), source => source.src)]);
  for (const asset of assets) {
    assert.ok(new URL(asset).pathname.startsWith(destination.pathname), 'Film asset must use project prefix');
    const response = await page.request.get(asset);
    assert.equal(response.status(), 200, asset);
    assert.ok((await response.body()).length > 1000, 'Exported film asset must not be empty');
  }
  assert.equal(await page.locator('#experience-2d').evaluate((hero) => getComputedStyle(hero).touchAction), 'pan-y');
  assert.equal(await page.locator('#scene canvas').count(), 0);
}
