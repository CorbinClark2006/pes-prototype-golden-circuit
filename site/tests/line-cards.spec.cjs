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
