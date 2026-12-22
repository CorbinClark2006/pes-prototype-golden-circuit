const { test, expect } = require('../../journey/node_modules/@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

test('complete homepage retains product facts, source order and local navigation', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.pes-division-grid > article')).toHaveCount(3);
  await expect(page.locator('#pes-home-content > section')).toHaveCount(6);
  const sections = await page.locator('#pes-home-content > section').evaluateAll((els) => els.map((el) => el.className));
  expect(sections.map((name) => name.match(/pes-(featured|network|mission|process|resources|sales)/)[1]))
    .toEqual(['featured', 'network', 'mission', 'process', 'resources', 'sales']);
  await expect(page.locator('.pes-solution h3')).toHaveText(['Copper Bus Bar', 'GIS / RMU Solutions', 'UL 891 Switchboards', 'Custom Cable Whips']);
  await expect(page.locator('#pes-featured')).toContainText('5000A / 600V');
  await expect(page.locator('#pes-featured')).toContainText('125A, with IP67/IP69K options');
  await expect(page.locator('.pes-process-steps h3')).toHaveText(['Scope review', 'Quote and validation', 'Fulfillment coordination']);
  await expect(page.locator('.pes-resource-list h3')).toHaveText(['Line Cards & Line Sheets', 'Copper Calculator', 'Manufacturer Directory']);
  await expect(page.locator('.pes-maker-logos img[loading="lazy"]')).toHaveCount(3);
  expect(await page.locator('.pes-maker-logos img').evaluateAll((els) => els.every((img) => img.alt.trim()))).toBe(true);
  await expect(page.getByRole('region', { name: 'Manufacturer partners' })).toHaveCount(1);
  // Firefox's driver crashes on evaluateAll chained from role locators; query the region by class.
  const marquee = page.locator('.pes-maker-marquee');
  await expect(marquee.locator('.pes-maker-track')).toHaveCount(2);
  await expect(marquee.locator('.pes-maker-track').first().locator('img')).toHaveCount(5);
  await expect(marquee.locator('.pes-maker-track[aria-hidden="true"] img')).toHaveCount(5);
  await expect(marquee.locator('.pes-maker-track[aria-hidden="true"] a:not([tabindex="-1"])')).toHaveCount(0);
  const alts = await marquee.locator('.pes-maker-track:not([aria-hidden]) img').evaluateAll((els) => els.map((img) => img.alt));
  expect(await marquee.locator('.pes-maker-track[aria-hidden="true"] img').evaluateAll((els) => els.every((img) => img.alt === ''))).toBe(true);
  for (const name of ['Eaton', 'BURNDY', 'Brady', 'WEG', 'WAGO']) {
    expect(alts.filter((alt) => alt.includes(name))).toHaveLength(1);
  }
  for (const name of ['ABB', '3M', 'Leviton', 'Littelfuse', 'PowerBar Copper', 'Signify', 'Ideal', 'Intermatic', 'Cree', 'Knipex', 'Cooper', 'Kingspan', 'Sprecher + Schuh']) await expect(page.locator(`#pes-network img[alt="${name}"]`)).toHaveCount(0);
  await expect(page.locator('.pes-maker-logos img')).toHaveCount(3);
  const still = await marquee.evaluate((el) => ({
    animation: getComputedStyle(el.querySelector('.pes-maker-track')).animationName,
    duplicate: getComputedStyle(el.querySelector('.pes-maker-track[aria-hidden]')).display,
    overflow: getComputedStyle(el).overflowX,
  }));
  expect(still).toEqual({ animation: 'none', duplicate: 'none', overflow: 'auto' });
  await expect(page.locator('.pes-footer a[href="/careers/"]')).toHaveCount(2);
  for (const [label, target] of [['Resources', 'pes-resources'], ['Contact', 'pes-sales'], ['Manufacturers', 'pes-network']]) {
    await page.getByRole('navigation', { name: 'Homepage navigation', exact: true }).getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(new RegExp(`#${target}$`));
    await expect(page.locator(`#${target}`)).toBeInViewport();
  }
  const external = await page.locator('#pes-home-content a[target="_blank"]:not(.pes-maker-marquee a, .pes-maker-logos a)').evaluateAll((els) => els.map((el) => ({
    href: el.href, rel: el.rel, name: el.getAttribute('aria-label') || el.textContent,
  })));
  expect(external.length).toBe(2);
  const makerLinks = await page.locator('.pes-maker-logos a, .pes-maker-track:not([aria-hidden]) a').evaluateAll((els) => els.map((el) => ({
    href: el.href, rel: el.rel, name: el.getAttribute('aria-label') || el.textContent,
  })));
  expect(makerLinks.length).toBe(8);
  external.push(...makerLinks);
  expect(external.every((link) => /^https:/.test(link.href) && link.rel.includes('noopener') && link.rel.includes('noreferrer') && /opens in a new tab/.test(link.name))).toBe(true);
  expect(errors).toEqual([]);
});

test('featured products use the updated local equipment images', async ({ page }) => {
  await page.goto('/');
  const images = page.locator('#pes-featured .pes-solution-image img');
  await expect(images).toHaveCount(4);
  await expect(images.nth(1)).toHaveAttribute('src', '/site/assets/equipment/gis-rmu.webp');
  await expect(images.nth(2)).toHaveAttribute('src', '/site/assets/equipment/lv-switchboards.webp');
  await expect(images.nth(3)).toHaveAttribute('src', '/site/assets/equipment/cable-whips.webp');
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  }
});

test('PowerBar typography, readable copy and arrow-free controls replace the editorial styling', async ({ page, request }) => {
  await page.goto('/');
  await page.locator('.pes-divisions').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const styles = await page.locator('#pes-home-content').evaluate((root) => ({
    headingFont: getComputedStyle(root.querySelector('h2')).fontFamily.replace(/["']/g, ''),
    bodyFont: getComputedStyle(root).fontFamily.replace(/["']/g, ''),
    background: getComputedStyle(root).backgroundColor,
    smallText: [...root.querySelectorAll('p, a')].filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16).map((el) => el.textContent),
    arrows: /[\u2190-\u21ff\u27f0-\u27ff]/.test(root.textContent),
    antonLoaded: document.fonts.check('32px "PES Anton"'),
    barlowLoaded: document.fonts.check('18px "PES Barlow"'),
  }));
  expect(styles).toMatchObject({
    headingFont: 'PES Anton, Impact, Arial Narrow, sans-serif',
    bodyFont: 'PES Barlow, Helvetica Neue, Arial, sans-serif',
    background: 'rgb(255, 255, 255)',
    smallText: [],
    arrows: false,
    antonLoaded: true,
    barlowLoaded: true,
  });
  for (const file of ['anton-400.woff2', 'barlow-400.woff2', 'barlow-700.woff2']) {
    expect((await request.get(`/homepage/assets/${file}`)).status()).toBe(200);
  }
});

test('all three divisions fit together immediately after the protected hero', async ({ page }) => {
  await page.goto('/');
  for (const [width, height] of [[1440, 900], [1024, 800], [768, 900], [390, 844], [320, 740]]) {
    await page.setViewportSize({ width, height });
    await page.locator('#pes-home-content').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.evaluate(() => document.fonts.ready);
    for (const id of ['pes-copper', 'pes-components', 'pes-equipment']) {
      await expect(page.locator(`#${id} h3`)).toBeInViewport({ ratio: 1 });
      await expect(page.locator(`#${id} .pes-home-cta`)).toBeInViewport({ ratio: 1 });
    }
    const sectionHeight = await page.locator('.pes-divisions').evaluate((el) => el.getBoundingClientRect().height);
    expect(sectionHeight, `${width}px divisions fit in ${height}px viewport`).toBeLessThanOrEqual(height);
  }
});

test('sales handoffs preserve exact BOM fields, phone numbers and source contacts', async ({ page }) => {
  await page.goto('/');
  const href = await page.locator('.pes-sales-bom').getAttribute('href');
  const url = new URL(href);
  expect(url.protocol).toBe('mailto:');
  expect(url.pathname).toBe('sales@powerelectricsupply.com');
  expect(url.searchParams.get('subject')).toBe('BOM for Quote');
  expect(url.searchParams.get('body')).toBe('Hi PES team,\n\nAttached is our BOM for a quote.\n\nProject name:\nRequired date:\nShip-to location:\n\nThanks,');
  await expect(page.locator('#pes-sales')).toContainText('Attach your BOM before sending.');
  await expect(page.locator('.pes-direct-contact a').first()).toHaveAttribute('href', 'tel:9726202600');
  await expect(page.locator('.pes-direct-contact a').last()).toHaveAttribute('href', 'mailto:sales@powerelectricsupply.com');
  await expect(page.locator('.pes-locations a')).toHaveText(['972-620-2600', '713-682-1086', '210-930-6700']);
  await expect(page.locator('#pes-sales')).toContainText('nationwide shipping');
  await page.getByRole('link', { name: 'Contact Sales Engineering', exact: true }).last().click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.locator('.entry-content p').filter({ hasText: '972-620-2600' }).first()).toBeVisible();
});

test('manufacturer count reflects the approved non-red active-vendor list', async ({ page }) => {
  await page.goto('/manufacturers/');
  const entries = await page.locator('.pes-mfr__item').allTextContents();
  expect(entries).toHaveLength(52);
  expect(entries).not.toContain('Big Ass Fans');
  for (const name of ['Eaton', 'Atkore', 'IEWC', 'Service Wire', 'Amphenol Network Solutions', 'WAGO']) expect(entries).toContain(name);
  for (const name of ['3M', 'Leviton', 'Littelfuse', 'ABB', 'Iboco', 'Power Bar Copper Bus Bar']) expect(entries).not.toContain(name);
  await page.goto('/');
  await expect(page.locator('.pes-network-count')).toContainText('52');
  await page.locator('#pes-site-query').fill('Big Ass Fans');
  await expect(page.locator('.pes-search-status')).toContainText('No matching pages.');
  await expect(page.locator('#pes-network')).not.toContainText('200+');
});

test('legacy calculator and form safeguards remain available without false submission', async ({ page }) => {
  await page.goto('/calculator/');
  await expect(page.getByText('You must Login', { exact: false })).toBeVisible();
  await expect(page.getByText('48 hours', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: '+ Add Row', exact: true })).toBeVisible();
  await expect(page.locator('#bus-table tbody tr')).toHaveCount(1);
  await page.getByRole('button', { name: '+ Add Row', exact: true }).click();
  await expect(page.locator('#bus-table tbody tr')).toHaveCount(2);
  await page.locator('#bus-table tbody tr').last().getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.locator('#bus-table tbody tr')).toHaveCount(1);
  const source = fs.readFileSync(path.resolve(__dirname, '../../local-preview.js'), 'utf8');
  expect(source).toContain('preventDefault');
  await expect(page.getByText('You must Login', { exact: false })).toBeVisible();
  await page.goto('/careers/');
  await expect(page.getByRole('heading', { name: 'BUILD YOUR CAREER WITH PES', exact: false })).toBeVisible();
});

test('homepage styles cannot change scene computed styles or geometry (shared header is intentionally redesigned)', async ({ page }) => {
  await page.goto('/?experience=3d');
  await expect(page.locator('#scene')).toHaveAttribute('aria-busy', 'false');
  const result = await page.evaluate(() => {
    const root = document.querySelector('#experience');
    const elements = [root, ...root.querySelectorAll('.world, .world *')];
    const sheet = [...document.styleSheets].find((item) => item.href?.endsWith('/homepage/divisions.css'));
    if (!sheet) throw new Error('Missing isolated homepage stylesheet');
    const snapshot = () => elements.map((el) => ({
      bounds: el.getBoundingClientRect().toJSON(),
      styles: [null, '::before', '::after'].map((pseudo) => {
        const style = getComputedStyle(el, pseudo);
        return Object.fromEntries([...style].map((property) => [property, style.getPropertyValue(property)]));
      }),
    }));
    const enabled = snapshot();
    sheet.disabled = true;
    const disabled = snapshot();
    sheet.disabled = false;
    return { count: elements.length, unchanged: JSON.stringify(enabled) === JSON.stringify(disabled) };
  });
  expect(result.count).toBeGreaterThan(10);
  expect(result.unchanged).toBe(true);
});

test('manufacturer marquee loops seamlessly right to left and pauses for hover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Manufacturer partners' })).toHaveCount(1);
  // Firefox's driver crashes on evaluateAll chained from role locators; query the region by class.
  const marquee = page.locator('.pes-maker-marquee');
  await marquee.scrollIntoViewIfNeeded();
  const track = marquee.locator('.pes-maker-track').first();
  await expect.poll(() => track.evaluate((el) => el.querySelectorAll('img').length === [...el.querySelectorAll('img')].filter((img) => img.complete && img.naturalWidth > 0).length)).toBe(true);
  const motion = await track.evaluate((el) => ({ name: getComputedStyle(el).animationName, gap: el.nextElementSibling.getBoundingClientRect().left - el.getBoundingClientRect().left - el.getBoundingClientRect().width }));
  expect(motion.name).toBe('pes-maker-scroll');
  expect(Math.abs(motion.gap)).toBeLessThan(1);
  const x = () => track.evaluate((el) => el.getBoundingClientRect().left);
  const start = await x();
  await expect.poll(x).toBeLessThan(start - 2);
  await marquee.hover();
  await expect.poll(() => track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
  await page.mouse.move(0, 0);
});
