import { test, expect, type Page } from '@playwright/test';
import { stages } from '../../src/content';

async function openJourney(page: Page, reducedMotion: 'reduce' | 'no-preference' = 'reduce'): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.emulateMedia({ reducedMotion });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#scene')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('#scene-error')).toBeHidden();
  await expect(page.locator('#scene canvas')).toBeVisible();
  await expect(page.locator('.caption-logo')).toBeAttached();
  return errors;
}

test('only the large lower-left stage name overlays the animation and the next section is blank white', async ({ page }) => {
  const errors = await openJourney(page);
  const world = page.locator('.world');
  for (const stage of stages) {
    await expect(page.locator('#stage-title')).toHaveText(stage.name);
    await expect(page.locator('#scene')).toHaveAttribute('data-stage', stage.id);
    await expect(page.locator('#scene')).toHaveAttribute('data-camera-collision', '');
    await expect(world).toHaveText(stage.name, { useInnerText: true });
    const title = await page.locator('#stage-title').boundingBox();
    const bounds = await world.boundingBox();
    if (!title || !bounds) throw new Error('Missing scene/title bounds.');
    expect(title.x).toBeGreaterThanOrEqual(bounds.x);
    expect(title.x).toBeLessThan(bounds.x + bounds.width * 0.1);
    expect(title.y).toBeGreaterThan(bounds.y + bounds.height * 0.5);
    expect(title.x + title.width).toBeLessThan(bounds.x + bounds.width - 50);
    expect(title.y + title.height).toBeLessThan(bounds.y + bounds.height);
    await expect(page.locator('#stage-title')).toHaveCSS('font-weight', '800');
    await page.keyboard.press('ArrowRight');
  }
  await expect(page.locator('.blank-section')).toBeEmpty();
  await expect(page.locator('.blank-section')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('.product-library, .journey-controls, .equipment-info, .intro')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('pause button is removed while reduced motion and keyboard playback/navigation remain available', async ({ page }) => {
  const errors = await openJourney(page);
  await expect(page.locator('#play-toggle,.play-button')).toHaveCount(0);
  await expect(page.locator('#scene')).toHaveAttribute('data-elapsed', '0.00');
  await page.waitForTimeout(250);
  await expect(page.locator('#scene')).toHaveAttribute('data-elapsed', '0.00');
  await page.keyboard.press('Space');
  await expect.poll(async () => Number(await page.locator('#scene').getAttribute('data-elapsed'))).toBeGreaterThan(0.1);
  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  const paused = await page.locator('#scene').getAttribute('data-elapsed');
  await page.waitForTimeout(250);
  await expect(page.locator('#scene')).toHaveAttribute('data-elapsed', paused ?? '');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#stage-title')).toHaveText('Transmission');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#stage-title')).toHaveText('Wind generation');
  await page.keyboard.press('Space');
  await expect.poll(async () => Number(await page.locator('#scene').getAttribute('data-elapsed'))).toBeGreaterThan(0.1);
  expect(errors).toEqual([]);
});

test('autoplay advances the title with the pulse without intro copy or equipment panels', async ({ page }) => {
  const errors = await openJourney(page, 'no-preference');
  await expect(page.locator('#play-toggle,.play-button')).toHaveCount(0);
  await expect(page.locator('#stage-title')).toHaveText('Transmission', { timeout: 25_000 });
  await expect.poll(async () => Number(await page.locator('#stage-caption').evaluate((element) => getComputedStyle(element).opacity))).toBeGreaterThan(0.99);
  await expect(page.locator('#scene')).toHaveAttribute('data-stage', 'transmission');
  await expect(page.locator('#scene')).toHaveAttribute('data-camera-collision', '');
  await expect(page.locator('#scene')).toHaveAttribute('data-holding', 'false');
  await expect(page.locator('.world')).toHaveText('Transmission', { useInnerText: true });
  expect(errors).toEqual([]);
});

test('title and Power logo share a smooth timeline-locked fade across a real handoff', async ({ page }) => {
  const errors = await openJourney(page, 'no-preference');
  const frames = await page.evaluate(async () => {
    const scene = document.querySelector<HTMLElement>('#scene');
    const caption = document.querySelector<HTMLElement>('#stage-caption');
    const title = document.querySelector('#stage-title');
    const logo = document.querySelector<HTMLImageElement>('.caption-logo');
    if (!scene || !caption || !title || !logo) throw new Error('Missing caption elements.');
    const samples: { time: number; opacity: number; title: string }[] = [];
    await new Promise<void>((resolve, reject) => {
      const deadline = performance.now() + 30_000;
      const sample = (): void => {
        const time = Number(scene.dataset.elapsed);
        if (time >= 12 && time <= 14) samples.push({ time, opacity: Number(getComputedStyle(caption).opacity), title: title.textContent ?? '' });
        if (time > 14) { resolve(); return; }
        if (performance.now() > deadline) { reject(new Error('Playback did not reach the transmission handoff.')); return; }
        requestAnimationFrame(sample);
      };
      sample();
    });
    if (logo.parentElement !== caption || title.parentElement !== caption || !logo.complete || logo.naturalWidth === 0) throw new Error('Title and loaded Power logo must share the fade wrapper.');
    return samples;
  });
  expect(frames.some((frame) => frame.time < 13 && frame.opacity > 0.05 && frame.opacity < 0.95)).toBe(true);
  expect(frames.some((frame) => frame.time > 13 && frame.opacity > 0.05 && frame.opacity < 0.95)).toBe(true);
  expect(Math.min(...frames.map((frame) => frame.opacity))).toBeLessThan(0.05);
  for (const frame of frames) {
    if (frame.time < 12.9) expect(frame.title).toBe('Wind generation');
    if (frame.time > 13.1) expect(frame.title).toBe('Transmission');
  }
  expect(errors).toEqual([]);
});

test('site navigation still links to successful original pages', async ({ page, request }) => {
  const errors = await openJourney(page);
  if (await page.locator('.menu-toggle').isVisible()) {
    await page.locator('.menu-toggle').click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
  }
  const links = await page.locator('.header a, #mobile-menu a').evaluateAll((elements) =>
    [...new Set(elements.map((element) => element.getAttribute('href') ?? ''))]);
  for (const href of links) expect((await request.get(href)).status(), href).toBe(200);
  expect(links).toContain('/pes-line-sheet/');
  expect(errors).toEqual([]);
});

test('unavailable WebGL displays an explicit fallback without filling the white section', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type.startsWith('webgl') || type === 'experimental-webgl') return null;
        return Reflect.apply(original, this, [type, ...args]);
      },
    });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#scene-error')).toBeVisible();
  await expect(page.locator('#stage-title')).toBeHidden();
  await expect(page.locator('#play-toggle')).toBeDisabled();
  await expect(page.locator('#scene-error a[href="/original-home.html"]')).toBeVisible();
  await expect(page.locator('.blank-section')).toBeEmpty();
});

test('renderer download failure preserves access to the original website', async ({ page }) => {
  await page.route('**/assets/JourneyScene-*.js', (route) => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#scene-error')).toBeVisible();
  await expect(page.locator('#scene-loading')).toBeHidden();
  await expect(page.locator('#scene-error a[href="/contact/"]')).toBeVisible();
  await expect(page.locator('.blank-section')).toBeEmpty();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('static product discovery works before or without the application', async ({ page, request }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#static-heading')).toHaveText('Power for a connected world.');
    await expect(page.locator('.static-fallback a[href="/contact/"]')).toBeVisible();
    const links = await page.locator('.static-fallback a').evaluateAll((elements) => elements.map((element) => element.getAttribute('href') ?? ''));
    for (const href of links) expect((await request.get(href)).status(), href).toBe(200);
  });
});
