import { test, expect, type Page } from '@playwright/test';
import { stages } from '../../src/content';
import { loopStart, loopStartStage, playbackSpeed, stageStarts } from '../../src/scene/timeline';

async function openJourney(page: Page, reducedMotion: 'reduce' | 'no-preference' = 'reduce'): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.emulateMedia({ reducedMotion });
  await page.goto('/?experience=3d', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#scene')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('#scene-error')).toBeHidden();
  await expect(page.locator('#scene canvas')).toBeVisible();
  await expect(page.locator('.caption-logo')).toBeAttached();
  return errors;
}

const loopStages = stages.slice(loopStartStage);

async function expectHeadline(page: Page): Promise<void> {
  const title = page.locator('#stage-title');
  await expect(title).toHaveText('From Plant to Plug');
  const [box, logo, world, viewport] = await Promise.all([
    title.boundingBox(), page.locator('.caption-logo').boundingBox(), page.locator('.world').boundingBox(),
    page.evaluate(() => ({ width: innerWidth, height: innerHeight })),
  ]);
  if (!box || !logo || !world) throw new Error('Missing headline, logo or scene bounds.');
  expect(box.x).toBeGreaterThanOrEqual(world.x + 16);
  expect(box.x).toBeLessThan(world.x + 100);
  expect(box.x + box.width).toBeLessThanOrEqual(world.x + world.width - 16);
  expect(box.y).toBeGreaterThan(world.y + world.height * 0.4);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  // The logo artwork has transparent side padding, so its box is shifted left to align the visible mark with the text.
  expect(Math.abs(logo.x + logo.width * 0.13 - box.x)).toBeLessThan(6);
  expect(logo.y + logo.height).toBeLessThanOrEqual(box.y);
}

test('the fixed From Plant to Plug headline stays bottom-left while the loop runs transformer to rack', async ({ page }) => {
  const errors = await openJourney(page);
  const world = page.locator('.world');
  for (const stage of [...loopStages, loopStages[0]]) {
    await expect(page.locator('#scene')).toHaveAttribute('data-stage', stage.id);
    await expect(page.locator('#scene')).toHaveAttribute('data-camera-collision', '');
    await expect(world).toHaveText('From Plant to Plug', { useInnerText: true, ignoreCase: true });
    await expectHeadline(page);
    await page.keyboard.press('ArrowRight');
  }
  await expect(page.locator('#stage-title')).toHaveCSS('text-transform', 'uppercase');
  await expect(page.locator('.blank-section')).toBeEmpty();
  await expect(page.locator('.product-library, .journey-controls, .equipment-info, .intro')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('reduced motion opens on the transformer and keyboard playback/navigation stay inside the loop', async ({ page }) => {
  const errors = await openJourney(page);
  const start = loopStart.toFixed(2);
  await expect(page.locator('#play-toggle,.play-button')).toHaveCount(0);
  await expect(page.locator('#scene')).toHaveAttribute('data-stage', 'transformation');
  await expect(page.locator('#scene')).toHaveAttribute('data-elapsed', start);
  await page.waitForTimeout(250);
  await expect(page.locator('#scene')).toHaveAttribute('data-elapsed', start);
  await page.keyboard.press('Space');
  await expect.poll(async () => Number(await page.locator('#scene').getAttribute('data-elapsed'))).toBeGreaterThan(loopStart + 0.1);
  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  const paused = await page.locator('#scene').getAttribute('data-elapsed');
  await page.waitForTimeout(250);
  await expect(page.locator('#scene')).toHaveAttribute('data-elapsed', paused ?? '');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#scene')).toHaveAttribute('data-stage', 'low-voltage');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#scene')).toHaveAttribute('data-stage', 'transformation');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#scene')).toHaveAttribute('data-elapsed', start);
  expect(errors).toEqual([]);
});

test('legacy 3D canvas allows vertical pan and remains in a scrollable page on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openJourney(page);
  const canvas = page.locator('#scene canvas');
  await expect(canvas).toHaveCSS('touch-action', 'pan-y');
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(844);
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test('autoplay starts at the transformer and advances at 2.25x without changing the headline', async ({ page }) => {
  const errors = await openJourney(page, 'no-preference');
  await expect(page.locator('#play-toggle,.play-button')).toHaveCount(0);
  await expect.poll(async () => Number(await page.locator('#stage-caption').evaluate((element) => getComputedStyle(element).opacity))).toBeGreaterThan(0.99);
  const first = Number(await page.locator('#scene').getAttribute('data-elapsed'));
  expect(first).toBeGreaterThanOrEqual(loopStart);
  const started = Date.now();
  await expect(page.locator('#scene')).toHaveAttribute('data-stage', 'low-voltage', { timeout: 15_000 });
  expect(Date.now() - started).toBeLessThan(stages[loopStartStage].duration * 1000 / playbackSpeed + 2500);
  await expect(page.locator('#scene')).toHaveAttribute('data-camera-collision', '');
  await expect(page.locator('#scene')).toHaveAttribute('data-holding', 'false');
  await expectHeadline(page);
  expect(errors).toEqual([]);
});

test('headline and Power logo stay fully visible across a real stage handoff', async ({ page }) => {
  const errors = await openJourney(page, 'no-preference');
  const handoff = stageStarts[loopStartStage + 1];
  const frames = await page.evaluate(async ([from, to]) => {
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
        if (time >= from && time <= to) samples.push({ time, opacity: Number(getComputedStyle(caption).opacity), title: title.textContent ?? '' });
        if (time > to) { resolve(); return; }
        if (performance.now() > deadline) { reject(new Error('Playback did not reach the first loop handoff.')); return; }
        requestAnimationFrame(sample);
      };
      sample();
    });
    if (logo.parentElement !== caption || title.parentElement !== caption || !logo.complete || logo.naturalWidth === 0) throw new Error('Headline and loaded Power logo must share one wrapper.');
    return samples;
  }, [handoff - 1, handoff + 1]);
  expect(frames.length).toBeGreaterThan(5);
  for (const frame of frames) {
    expect(frame.opacity).toBe(1);
    expect(frame.title).toBe('From Plant to Plug');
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
  await page.goto('/?experience=3d', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#scene-error')).toBeVisible();
  await expect(page.locator('#stage-title')).toBeHidden();
  await expect(page.locator('#play-toggle')).toHaveCount(0);
  await expect(page.locator('#scene-error a[href="/original-home.html"]')).toBeVisible();
  await expect(page.locator('.blank-section')).toBeEmpty();
});

test('renderer download failure preserves access to the original website', async ({ page }) => {
  await page.route('**/assets/JourneyScene-*.js', (route) => route.abort());
  await page.goto('/?experience=3d', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#scene-error')).toBeVisible();
  await expect(page.locator('#scene-loading')).toBeHidden();
  await expect(page.locator('#scene-error a[href="/contact/"]')).toBeVisible();
  await expect(page.locator('.blank-section')).toBeEmpty();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('static product discovery works before or without the application', async ({ page, request }) => {
    await page.goto('/?experience=3d', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#static-heading')).toHaveText('Power for a connected world.');
    await expect(page.locator('.static-fallback a[href="/contact/"]')).toBeVisible();
    const links = await page.locator('.static-fallback a').evaluateAll((elements) => elements.map((element) => element.getAttribute('href') ?? ''));
    for (const href of links) expect((await request.get(href)).status(), href).toBe(200);
  });
});
