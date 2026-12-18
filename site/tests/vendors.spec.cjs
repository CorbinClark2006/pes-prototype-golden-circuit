const { test, expect } = require('../../journey/node_modules/@playwright/test');
const data = require('../vendors.json');
const names = data.groups.flatMap(group => group.brands);
const excluded = ['Major Custom Cable', 'Sprecher + Schuh', 'ABB', 'Littelfuse', 'LS Electric', 'NOARK', 'Wieland (Farmer’s Copper)'];

test('directory contains exactly the 52 non-red active brands, with workbook categories', async ({ page }) => {
  expect(data.excluded).toEqual(excluded);
  expect(names).toHaveLength(52);
  expect(new Set(names).size).toBe(52);
  for (const width of [1920, 1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto('/manufacturers/');
    const entries = page.locator('.pes-mfr__item');
    expect(await entries.allTextContents()).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
    const actual = await entries.evaluateAll(items => items.map(item => ({
      name: item.textContent, category: item.dataset.category,
    })));
    for (const { category, brands } of data.groups) {
      expect(actual.filter(item => item.category === category).map(item => item.name).sort()).toEqual([...brands].sort());
    }
    for (const name of excluded) expect(await entries.allTextContents()).not.toContain(name);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  }
  await page.locator('#mfrFilter').fill('SaGiNaW');
  await expect(page.locator('.pes-mfr__item:visible')).toHaveText(['Saginaw Control & Engineering']);
  await page.locator('#mfrFilter').fill('Littelfuse');
  await expect(page.locator('.pes-mfr__item:visible')).toHaveCount(0);
  await expect(page.locator('.pes-mfr__empty')).toBeVisible();
  await page.locator('#mfrFilter').clear();
  await expect(page.locator('.pes-mfr__item:visible')).toHaveCount(52);
});

test('homepage logos and company profile promote only approved active vendors', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.pes-network-count')).toHaveText('52 listed manufacturers.');
  await expect(page.locator('.pes-maker-logos img[loading="lazy"]')).toHaveCount(data.featured.length);
  expect(await page.locator('.pes-maker-logos img').evaluateAll(imgs => imgs.map(img => img.alt))).toEqual(data.featured);
  expect(await page.locator('.pes-maker-track:not([aria-hidden]) img').evaluateAll(imgs => imgs.map(img => img.alt))).toEqual(data.marquee);
  for (const name of [...data.featured, ...data.marquee, ...data.highlights]) expect(names).toContain(name);
  await expect(page.locator('.pes-maker-names')).toHaveText(data.highlights.join(' · '));
  for (const name of [...excluded, 'Signify', 'PowerBar', '3M', 'Leviton']) await expect(page.locator('#pes-network')).not.toContainText(name);
  await page.goto('/company-profile/');
  await expect(page.locator('.pes-profile-brands')).toHaveText(data.highlights.join(' · '));
  await expect(page.locator('img[src$="/3-page.png"]')).toHaveCount(0);
});

test('search includes new active names and excludes red-highlighted vendors', async ({ page, request }) => {
  const index = await (await request.get('/site/search-index.json')).json();
  const directory = index.find(item => item.url === '/manufacturers/');
  for (const name of names) expect(directory.text).toContain(name);
  for (const name of excluded) {
    const word = new RegExp(`(^|[^a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`, 'i');
    expect(index.filter(item => word.test(item.text)).map(item => item.url), name).toEqual([]);
  }
  await page.goto('/');
  await page.locator('#pes-site-query').fill('Amphenol Network Solutions');
  await expect(page.locator('.pes-search-results a[href="/manufacturers/"]')).toBeVisible();
  await page.locator('#pes-site-query').fill('Littelfuse');
  await expect(page.locator('.pes-search-status')).toContainText('No matching pages.');
});
