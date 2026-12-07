const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('all Components entry points lead to the dedicated page, not the manufacturer directory', async ({ page }) => {
  await page.goto('/');
  for (const link of await page.locator('#pes-components a').all()) await expect(link).toHaveAttribute('href','/components/');
});

test('Components displays ten individual products and keeps Manufacturers separate', async ({ page,request }) => {
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:960});
    await page.goto('/components/');
    await expect(page.locator('.pes-hero-copy h1')).toHaveText('Components');
    await expect(page.locator('#components-protection .pes-product')).toHaveCount(6);
    await expect(page.locator('#components-connectivity .pes-product')).toHaveCount(4);
    await expect(page.locator('#components-protection')).toContainText('Ground Fault Systems');
    await expect(page.locator('#components-connectivity')).toContainText('LV Plugs & Receptacles');
    await expect(page.locator('.pes-product button')).toHaveCount(10);
    for (const button of await page.locator('.pes-product button').all()) await expect(button).toBeDisabled();
    await expect(page.locator('.pes-mobile-divisions a[href="/components/"]')).toHaveAttribute('aria-current','page');
    await expect(page.locator('.pes-mega-title[href="/components/"]')).toHaveAttribute('aria-current','page');
    await expect(page.locator('.pes-desktop-nav > a[href="/manufacturers/"]')).not.toHaveAttribute('aria-current');
    await expect(page.locator('.pes-footer a[href="/components/"]')).toHaveText('Components');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
    }
    for (const href of ['/contact/','/manufacturers/']) {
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
  const content=await page.locator('.pes-product').evaluateAll(cards=>cards.map(card=>({
    title:card.querySelector('h3').textContent,
    description:card.querySelector('.pes-product-description').textContent,
    tag:card.querySelector('.pes-product-spec').textContent,
    image:card.querySelector('img').getAttribute('src'),
  })));
  await page.goto('/pes-line-sheet/');
  const source=await page.locator('#dc-protection .pes-dc__card,#dc-cabling .pes-dc__card').evaluateAll(cards=>cards.map(card=>({
    title:card.querySelector('h4').textContent,
    description:card.querySelector('.pes-dc__desc').textContent,
    tag:card.querySelector('.pes-dc__tag').textContent,
    image:card.querySelector('img').getAttribute('src'),
  })));
  expect(content).toEqual(source);
});
