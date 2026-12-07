const { test, expect } = require('../../journey/node_modules/@playwright/test');

test.use({ deviceScaleFactor: 2 });

test('image frames use high-density source pixels without cropping equipment', async ({ page }) => {
  await page.goto('/');
  for (const width of [1440, 1024, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    for (const image of await page.locator('#pes-featured img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
      const result = await image.evaluate(async (img) => {
        const source = new Image();
        source.src = img.currentSrc;
        await source.decode();
        const box = img.getBoundingClientRect();
        const fit = getComputedStyle(img).objectFit;
        const scale = fit === 'cover'
          ? Math.max(box.width / source.naturalWidth, box.height / source.naturalHeight)
          : Math.min(box.width / source.naturalWidth, box.height / source.naturalHeight);
        const frame = img.closest('.pes-solution-image').getBoundingClientRect();
        return { density: 1 / scale, fit, photo: img.closest('.pes-solution-photo') !== null, ratio: frame.width / frame.height };
      });
      expect(result.density, `2x source density at ${width}px`).toBeGreaterThanOrEqual(2);
      expect(result.fit).toBe(result.photo ? 'cover' : 'contain');
      expect(result.ratio).toBeCloseTo(4 / 3, 1);
    }
  }
});

test('entrances run once, finish visible and never hide keyboard targets', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const product = page.locator('.pes-solution').first();
  await product.scrollIntoViewIfNeeded();
  await expect.poll(() => product.evaluate((el) => el.getAnimations().length)).toBeGreaterThan(0);
  await expect(product).not.toHaveClass(/pes-enter/);
  await expect(product).toHaveCSS('opacity', '1');
  await page.locator('.pes-footer').scrollIntoViewIfNeeded();
  await product.scrollIntoViewIfNeeded();
  await expect.poll(() => product.evaluate((el) => el.getAnimations().length)).toBe(0);
  const resource = page.locator('.pes-resource-list > a').first();
  await resource.focus();
  await expect(resource).toBeFocused();
  await expect(resource).not.toHaveClass(/pes-enter/);
  await expect(resource).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#pes-home-content .pes-enter')).toHaveCount(0);
});

test('reduced motion and unavailable animation observer leave all content visible', async ({ page }) => {
  await page.addInitScript(() => { delete window.IntersectionObserver; });
  await page.goto('/');
  await page.locator('#pes-featured').scrollIntoViewIfNeeded();
  await expect(page.locator('#pes-home-content .pes-enter')).toHaveCount(0);
  for (const product of await page.locator('.pes-solution').all()) {
    await expect(product).toHaveCSS('opacity', '1');
  }
  await expect(page.locator('#pes-home-content')).toHaveAttribute('aria-label', 'PES products and services');
});
