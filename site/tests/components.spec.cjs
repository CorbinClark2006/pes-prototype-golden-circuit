const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('all Components entry points lead to the dedicated page, not the manufacturer directory', async ({ page }) => {
  await page.goto('/');
  for (const link of await page.locator('#pes-components a').all()) await expect(link).toHaveAttribute('href','/components/');
});

test('Components offers existing product categories and keeps Manufacturers separate', async ({ page,request }) => {
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:960});
    await page.goto('/components/');
    await expect(page.locator('.pes-hero-copy h1')).toHaveText('Components');
    await expect(page.locator('#components-protection')).toContainText('Ground fault systems');
    await expect(page.locator('#components-connectivity')).toContainText('LV plugs & receptacles');
    await expect(page.locator('#components-connectivity .pes-primary-action')).toHaveCSS('background-color','rgb(255, 255, 255)');
    await expect(page.locator('#components-connectivity .pes-primary-action')).toHaveCSS('color','rgb(0, 0, 0)');
    await expect(page.locator('.pes-mobile-divisions a[href="/components/"]')).toHaveAttribute('aria-current','page');
    await expect(page.locator('.pes-mega-title[href="/components/"]')).toHaveAttribute('aria-current','page');
    await expect(page.locator('.pes-desktop-nav > a[href="/manufacturers/"]')).not.toHaveAttribute('aria-current');
    await expect(page.locator('.pes-footer a[href="/components/"]')).toHaveText('Components');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
    }
    for (const href of ['/pes-line-sheet/#dc-protection','/pes-line-sheet/#dc-cabling','/manufacturers/']) {
      const links=page.locator(`main a[href="${href}"]`);
      await expect(links).toHaveCount(1);
      expect((await request.get(href)).ok()).toBe(true);
    }
  }
  await page.locator('#pes-site-query').fill('components');
  await expect(page.locator('.pes-search-results a[href="/components/"]')).toBeVisible();
});

test('Components page only reuses existing product names and descriptions', async ({ page }) => {
  await page.goto('/components/');
  const content=await page.locator('main :is(li,p)').allTextContents();
  await page.goto('/pes-line-sheet/');
  for (const text of content.slice(0,-1)) await expect(page.locator('#dc-protection,#dc-cabling').filter({hasText:text}).first()).toBeAttached();
});
