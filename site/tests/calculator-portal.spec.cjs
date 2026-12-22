const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('calculator links stay on PES and accurately explain availability', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('.pes-more a', { hasText: 'Copper calculator' })).toHaveAttribute('href', '/calculator/');
    await expect(page.locator('.pes-mobile-links a', { hasText: 'Copper calculator' })).toHaveAttribute('href', '/calculator/');
    await expect(page.locator('#pes-resources a', { hasText: 'Copper Calculator' })).toHaveAttribute('href', '/calculator/');
    await expect(page.locator('.pes-footer a', { hasText: 'Copper Calculator' })).toHaveAttribute('href', '/calculator/');
    await page.goto('/calculator/');
    await expect(page.getByRole('heading', { name: 'Copper Bus Bar Calculator', level: 1 })).toBeVisible();
    await expect(page.locator('.pes-calculator-status')).toContainText('Stock, pricing and downloadable quotes are not available');
    await expect(page.locator('.pes-calculator-status a[href="/contact/"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  }
});

test('PowerBar information stays on PES and only its visit button leaves the site', async ({ page }) => {
  await page.goto('/copper-bus-bar/');
  await expect(page.getByRole('heading', { name: 'Copper Bus Bar & Fabrication Services', level: 1 })).toBeVisible();
  await expect(page.locator('.pes-hero-copy .pes-primary-action')).toHaveAttribute('href', 'https://powerbarcopper.com/');
  await expect(page.locator('.pes-hero-links a', { hasText: 'Copper calculator' })).toHaveAttribute('href', '/calculator/');
  await expect(page.locator('#copper-fabrication')).toBeAttached();
});

test('account portal identifies the backend limitation without exposing admin tools', async ({ page }) => {
  await page.goto('/account-portal/');
  await expect(page.locator('.pes-portal-status')).toContainText('Sign-in and staff administration are not connected');
  await expect(page.locator('.pes-portal-status a')).toHaveAttribute('href', '/contact/');
  await expect(page.locator('#pes-site-header a[href="/price-management/"], #pes-site-header a[href="/stocks/"], #pes-site-header a[href="/pending-approvals/"]')).toHaveCount(0);
});
