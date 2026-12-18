const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('2D data-center power-path animation introduces the homepage and preserves the 3D experience', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /From Plant\s+to Plug®/i })).toBeVisible();
  await expect(page.locator('#pes-animatic-title sup')).toHaveText('®');
  await expect(page.locator('.pes-animatic-kicker')).not.toContainText('DATA CENTER POWER PATH');
  await expect(page.getByText('Mission Critical Electrical Distributor')).toBeVisible();
  const video = page.locator('.pes-animatic-film video');
  await expect(video).toHaveAttribute('loop', '');
  await expect(video).toHaveAttribute('muted', '');
  await expect(video).toHaveAttribute('playsinline', '');
  await expect(video.locator('source')).toHaveCount(2);
  await expect(video).toHaveAttribute('poster', /pes-datacenter-build-poster.jpg$/);
  await expect.poll(() => page.locator('.pes-animatic-poster').evaluate(img => img.complete && img.naturalWidth === 1920)).toBe(true);
  await expect(video).toBeHidden();
  expect(await video.evaluate(el => el.paused && !el.autoplay)).toBe(true);
  await expect(page.locator('#scene')).toBeHidden();
  await expect(page.locator('#scene')).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('#experience-2d')).toBeVisible();
  const bounds = await page.evaluate(() => {
    const hero = document.querySelector('#experience-2d').getBoundingClientRect();
    const content = document.querySelector('#pes-home-content').getBoundingClientRect();
    const header = document.querySelector('#pes-site-header').getBoundingClientRect();
    return { heroHeight: hero.height, nextTop: content.top, heroBottom: hero.bottom, headerHeight: header.height };
  });
  expect(bounds.nextTop).toBe(bounds.heroBottom);
  expect(bounds.headerHeight).toBeGreaterThan(0);
  await expect(page.locator('.pes-division-grid > article')).toHaveCount(3);
  await expect(page.locator('.pes-division h3')).toHaveText(['Copper', 'Components', 'Equipment Packages']);
  await expect(page.locator('#pes-copper .pes-home-cta')).toHaveAttribute('href', '/copper-bus-bar/');
  await expect(page.locator('#pes-components .pes-home-cta')).toHaveAttribute('href', '/components/');
  await expect(page.locator('#pes-equipment .pes-home-cta')).toHaveAttribute('href', '/equipment-packages/');
  expect(errors).toEqual([]);
});

test('the 2D film plays a real seamless video when motion is enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const video = page.locator('.pes-animatic-film video');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('autoplay', '');
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(.1);
  const start = await video.evaluate(el => el.currentTime);
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(start + .15);
  expect(await video.evaluate(el => el.muted && el.loop && el.hasAttribute('playsinline') && Math.abs(el.duration - 18) < .1)).toBe(true);
  expect(await video.evaluate(el => el.playbackRate)).toBe(1.25);
  expect(await video.evaluate(el => el.defaultPlaybackRate)).toBe(1.25);
  expect(await video.evaluate(el => el.duration / el.playbackRate)).toBeCloseTo(14.4, 1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(video).toBeHidden();
  await expect(page.locator('.pes-animatic-poster')).toBeVisible();
  await expect.poll(() => video.evaluate(el => el.paused)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(video).toBeVisible();
  await expect.poll(() => video.evaluate(el => !el.paused && el.playbackRate === 1.25)).toBe(true);
});

test('hero manufacturers link lands below the sticky header and the mission links use existing routes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', {name:'Explore Data Center Solutions', exact:true})).toHaveAttribute('href', '/data-center/');
  const manufacturers = page.getByRole('link', {name:'Our Manufacturers', exact:true});
  await manufacturers.click();
  await expect(page).toHaveURL(/#pes-network$/);
  await expect.poll(() => page.locator('#pes-network').evaluate(section => Math.abs(
    section.getBoundingClientRect().top - document.querySelector('#pes-site-header').getBoundingClientRect().bottom - 12
  ))).toBeLessThan(3);
  await expect(page.locator('#pes-network').getByRole('link', {name:'Manufacturer Directory'})).toHaveAttribute('href', '/manufacturers/');
  await expect(page.locator('#pes-mission-heading')).toHaveText(/Built for\s+mission critical\./i);
  await expect(page.locator('.pes-mission-audiences a')).toHaveText(['For OEMs','For Data Centers','For Electrical Modular Solutions']);
  await expect(page.getByRole('link', {name:'For Electrical Modular Solutions'})).toHaveAttribute('href', '/equipment-packages/e-houses/');
});

test('all division destinations and deep links exist, including the calculator', async ({ page, request }) => {
  await page.goto('/');
  const links = await page.locator('#pes-home-content a').evaluateAll((anchors) => [...new Set(anchors.map((a) => a.getAttribute('href')))]);
  expect(links).toContain('https://powerbarcopper.com/#pb-estimate');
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

test('mobile scrolling works when a gesture starts over the 2D animation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const animation = page.locator('#experience-2d');
  await expect(animation).toHaveCSS('touch-action', 'pan-y');
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(844);
  if (page.context().browser()?.browserType().name() === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    await cdp.send('Input.synthesizeScrollGesture', {
      x: 190,
      y: 450,
      yDistance: -560,
      xDistance: 0,
      gestureSourceType: 'touch',
    });
  } else {
    await page.evaluate(() => window.scrollTo(0, 560));
  }
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(page.locator('#pes-home-content')).toBeAttached();
});

test('the legacy 3D experience remains available when explicitly selected', async ({ page }) => {
  await page.goto('/?experience=3d');
  await expect(page.locator('#experience-2d')).toBeHidden();
  await expect(page.locator('.world')).toBeVisible();
  await expect(page.locator('#scene')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('#scene canvas')).toBeVisible();
  await expect(page.locator('#scene canvas')).toHaveCSS('touch-action', 'pan-y');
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
