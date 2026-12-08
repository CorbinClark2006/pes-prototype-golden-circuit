const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('three divisions immediately follow the unchanged-size journey', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('aria-busy', 'false');
  const bounds = await page.evaluate(() => {
    const hero = document.querySelector('#experience').getBoundingClientRect();
    const content = document.querySelector('#pes-home-content').getBoundingClientRect();
    const world = document.querySelector('.world').getBoundingClientRect();
    const header = document.querySelector('#pes-site-header').getBoundingClientRect();
    const originalHeaderHeight = innerWidth <= 680 ? 70 : 86;
    return { heroHeight: hero.height, nextTop: content.top, heroBottom: hero.bottom, viewport: innerHeight, extra: header.height - originalHeaderHeight, worldHeight: world.height, originalHeaderHeight };
  });
  expect(bounds.heroHeight).toBe(bounds.viewport + bounds.extra);
  expect(bounds.worldHeight).toBe(bounds.viewport - bounds.originalHeaderHeight);
  expect(bounds.nextTop).toBe(bounds.heroBottom);
  await expect(page.getByRole('heading', { name: 'What powers your project?' })).toHaveCount(0);
  await expect(page.locator('.pes-division-grid > article')).toHaveCount(3);
  await expect(page.locator('.pes-division h3')).toHaveText(['Copper', 'Components', 'Equipment Packages']);
  await expect(page.locator('#pes-copper .pes-home-cta')).toHaveAttribute('href', '/copper-bus-bar/');
  await expect(page.locator('#pes-components .pes-home-cta')).toHaveAttribute('href', '/components/');
  await expect(page.locator('#pes-equipment .pes-home-cta')).toHaveAttribute('href', '/equipment-packages/');
  expect(errors).toEqual([]);
});

test('all division destinations and deep links exist, including the calculator', async ({ page, request }) => {
  await page.goto('/');
  const links = await page.locator('#pes-home-content a').evaluateAll((anchors) => [...new Set(anchors.map((a) => a.getAttribute('href')))]);
  expect(links).toContain('/calculator/');
  for (const href of links) {
    const url = new URL(href, 'http://127.0.0.1:8000/');
    if (url.origin !== 'http://127.0.0.1:8000') continue;
    const response = await request.get(url.pathname);
    expect(response.status(), href).toBe(200);
    if (url.hash) expect(await response.text(), href).toContain(`id="${url.hash.slice(1)}"`);
  }
});

test('all three division links, keyboard focus and destination clicks work', async ({ page }) => {
  await page.goto('/');
  for (const [id, route] of [['pes-copper', '/copper-bus-bar/'], ['pes-components', '/components/']]) {
    await page.locator(`#${id} .pes-home-cta`).click();
    expect(new URL(page.url()).pathname).toBe(route);
    await page.goto('/');
  }
  const primary = page.locator('#pes-equipment .pes-home-cta');
  await page.keyboard.press('Tab');
  await primary.focus();
  await expect(primary).toBeFocused();
  await expect(primary).toHaveCSS('outline-style', 'solid');
  await primary.press('Enter');
  await expect(page).toHaveURL(/\/equipment-packages\/$/);
  await expect(page.getByRole('heading', { name: 'Equipment packages', exact: true })).toBeVisible();
});

test('responsive content is readable and original images load without layout overflow', async ({ page }) => {
  await page.goto('/');
  for (const width of [1920, 1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    await page.locator('#pes-home-content').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    for (const image of await page.locator('#pes-home-content img:not(.pes-maker-track img)').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
    await expect.poll(() => page.locator('.pes-maker-track img').evaluateAll((els) => els.every((img) => img.complete && img.naturalWidth > 0))).toBe(true);
    const result = await page.locator('#pes-home-content').evaluate((root) => {
      // Phone carousels may place later cards off-screen, but only inside a scroller that itself fits.
      const scroller = (el) => {
        for (let node = el.parentElement; node && node !== root; node = node.parentElement) {
          if (/auto|scroll/.test(getComputedStyle(node).overflowX) || node.classList.contains('pes-maker-marquee')) return node;
        }
        return null;
      };
      const outsideViewport = (el) => {
        const bounds = el.getBoundingClientRect();
        return bounds.width > 0 && (bounds.left < -1 || bounds.right > innerWidth + 1);
      };
      const outside = [...root.querySelectorAll('h2, h3, p, a, img')].map((el) => scroller(el) || el)
        .filter(outsideViewport)
        .map((el) => el.tagName + ':' + (el.textContent || el.getAttribute('alt') || el.getAttribute('aria-label') || el.className).slice(0, 60));
      return { overflow: document.documentElement.scrollWidth > innerWidth, outside };
    });
    expect(result, `Viewport ${width}px`).toEqual({ overflow: false, outside: [] });
  }
});

test('below-fold browsing suspends and restores the protected journey without changing controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const scene = page.locator('#scene');
  await expect(scene).toHaveAttribute('aria-busy', 'false');
  await expect.poll(async () => Number(await scene.getAttribute('data-elapsed'))).toBeGreaterThan(.1);
  await page.locator('#pes-equipment').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(300);
  const paused = await scene.getAttribute('data-elapsed');
  await page.waitForTimeout(400);
  await expect(scene).toHaveAttribute('data-elapsed', paused);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(async () => Number(await scene.getAttribute('data-elapsed'))).toBeGreaterThan(Number(paused));
  await expect(page.locator('#play-toggle,.play-button')).toHaveCount(0);
  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  const keyboardPaused = await scene.getAttribute('data-elapsed');
  await page.waitForTimeout(250);
  await expect(scene).toHaveAttribute('data-elapsed', keyboardPaused);
  await expect(scene).toHaveAttribute('data-camera-collision', '');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all three divisions, imagery and destinations remain available', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#pes-home-content')).toBeVisible();
    await expect(page.locator('.pes-division-grid > article')).toHaveCount(3);
    await page.locator('#pes-copper .pes-home-cta').click();
    await expect(page).toHaveURL(/\/copper-bus-bar\/$/);
  });
});
