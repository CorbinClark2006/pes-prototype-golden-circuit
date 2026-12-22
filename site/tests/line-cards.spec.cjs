const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('Line Cards lists working resources without placeholder downloads', async ({ page, request }) => {
  await page.goto('/line-cards/');
  await expect(page.getByRole('heading', { name: 'Line Cards', level: 1 })).toBeVisible();
  const resources = page.locator('.pes-line-cards article');
  await expect(resources).toHaveCount(5);
  const destinations = await resources.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')));
  expect(destinations).toEqual(['/pes-line-sheet/', '/data-center/', '/copper-bus-bar/', '/equipment-packages/e-houses/', '/rmu-line-card/']);
  for (const href of destinations) expect((await request.get(href)).ok(), href).toBe(true);
  await expect(resources.locator('button, [download]')).toHaveCount(0);
  await expect(page.locator('.pes-more a[href="/line-cards/"]')).toHaveCount(1);
  await expect(page.locator('.pes-footer a[href="/line-cards/"]')).toHaveCount(1);
  await page.getByRole('link', {name: 'View E-House Solutions'}).click();
  await expect(page.getByRole('heading', {name: 'E-House Solutions', level: 1})).toBeVisible();
  await expect(page.locator('.pes-product-detail button, .pes-product-detail a[download]')).toHaveCount(0);
  await expect(page.getByRole('link', {name:'View Line Cards'})).toHaveAttribute('href','/line-cards/#e-house');
});

test('line-sheet and legacy homepage product images use the updated local assets', async ({ page }) => {
  await page.goto('/pes-line-sheet/');
  for (const [alt, src] of [
    ['Harmonic filters', '/site/assets/components/harmonic-filter.svg'],
    ['Surge protection devices', '/site/assets/components/surge-protection.svg'],
    ['Power meters and energy management devices', '/site/assets/components/energy-meter.svg'],
    ['UL891 switchboards', '/site/assets/equipment/lv-switchboards.webp'],
  ]) {
    const image = page.getByRole('img', { name: alt, exact: true });
    await expect(image).toHaveAttribute('src', src);
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  await page.goto('/original-home.html');
  for (const [alt, src] of [
    ['GIS/RMU switchgear lineup', '/site/assets/equipment/gis-rmu.webp'],
    ['UL891 switchboard lineup', '/site/assets/equipment/lv-switchboards.webp'],
    ['Custom cable whips with pin-and-sleeve connectors', '/site/assets/equipment/cable-whips.webp'],
  ]) await expect(page.getByRole('img', { name: alt, exact: true })).toHaveAttribute('src', src);
});

test('resource navigation consolidates line sheets and RMU with the line-card landing page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#pes-resources a[href="/line-cards/"]')).toHaveCount(1);
  await expect(page.locator('#pes-resources a[href="/pes-line-sheet/"], #pes-resources a[href="/rmu-line-card/"]')).toHaveCount(0);
  for (const selector of ['.pes-more', '.pes-menu nav', '.pes-footer']) {
    const region = page.locator(selector);
    await expect(region.locator('a[href="/line-cards/"]')).toHaveCount(1);
    await expect(region.locator('a[href="/pes-line-sheet/"], a[href="/rmu-line-card/"]')).toHaveCount(0);
  }
  await page.locator('#pes-resources a[href="/line-cards/"]').click();
  await expect(page.locator('#pes a[href="/pes-line-sheet/"]')).toBeVisible();
  await expect(page.locator('#rmu a[href="/rmu-line-card/"]')).toBeVisible();
});

test('datasheets page requests documentation without presenting unverified stock or lead times', async ({ page }) => {
  await page.goto('/datasheets/');
  await expect(page.getByRole('heading', { name: 'Product Datasheets', level: 1 })).toBeVisible();
  await expect(page.locator('main')).toContainText('not currently available for download');
  await expect(page.getByRole('link', { name: 'Request a datasheet' })).toHaveAttribute('href', '/contact/');
  await expect(page.getByRole('link', { name: 'Browse line cards and line sheets' })).toHaveAttribute('href', '/line-cards/');
  await expect(page.locator('main')).not.toContainText(/42 units|2-3 Days|PES-CU-001/i);
});

test('company story no longer lists commercial construction among markets served', async ({ page }) => {
  await page.goto('/company-profile/');
  const section = page.locator('.pes-profile-section').filter({ has: page.getByRole('heading', { name: 'Who we serve.' }) });
  await expect(section.locator('li')).toHaveText(['Data centers', 'Water and wastewater', 'Oil and gas', 'Telecom and communications', 'Industrial and OEM', 'Utilities']);
  await expect(page.locator('.pes-original-profile img[src$="/6-page.png"]')).toHaveCount(0);
});

test('Copper introduces PowerBar, routes to its estimator, and keeps the fabrication section', async ({ page }) => {
  await page.goto('/copper-bus-bar/');
  await expect(page.getByRole('heading',{name:'Copper Bus Bar & Fabrication Services',level:1})).toBeVisible();
  await expect(page.locator('.pes-hero-copy .pes-primary-action')).toHaveAttribute('href','https://powerbarcopper.com/');
  await expect(page.locator('.pes-hero-links').getByRole('link',{name:'Copper calculator'})).toHaveAttribute('href','https://powerbarcopper.com/#pb-estimate');
  await expect(page.locator('.pes-hero-copy button, .pes-hero-copy a[download]')).toHaveCount(0);
  await page.locator('.pes-hero-links').getByRole('link',{name:'Fabrication services'}).click();
  await expect(page).toHaveURL(/#copper-fabrication$/);
  const gallery = page.locator('.pes-bb__gallery img');
  await gallery.scrollIntoViewIfNeeded();
  const width = await gallery.evaluate(async (img) => {
    await img.decode();
    const bitmap = await createImageBitmap(await (await fetch(img.currentSrc)).blob());
    const width = bitmap.width;
    bitmap.close();
    return width;
  });
  expect(width).toBeGreaterThanOrEqual(800);
});
