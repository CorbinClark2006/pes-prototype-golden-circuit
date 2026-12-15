const { test, expect } = require('../../journey/node_modules/@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const routes = require('../routes.json');
const baseline = require('../content-baseline.json');
const root = path.resolve(__dirname, '../..');
const digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('all 42 original pages retain exact content, links, images, form attributes and original scripts', async ({ page }) => {
  for (const [file, expected] of Object.entries(baseline)) {
    let html = await fs.readFile(path.join(root, file), 'utf8');
    if (file === 'logout/index.html') {
      expect(html).toContain('<p>Continue browsing Power Electric Supply.</p>');
      html = html.replace('Continue browsing Power Electric Supply.', 'Account sessions are not available in this static preview, so there is no session to log out of.');
    }
    const actual = await page.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, 'text/html');
      const content = doc.querySelector('.entry-content') ?? doc.querySelector('main');
      const attrs = (el) => [el.tagName, ...el.getAttributeNames().sort().filter((name) => !['class', 'style', 'data-pes-original-href'].includes(name)).map((name) => [name, name === 'href' ? el.getAttribute('data-pes-original-href') ?? el.getAttribute(name) : el.getAttribute(name)])];
      return {
        title: doc.title,
        text: content?.textContent.replace(/\s+/g, ' ').trim(),
        links: [...content?.querySelectorAll('a') ?? []].map(attrs),
        fields: [...content?.querySelectorAll('input,select,textarea,form,button') ?? []].map(attrs),
        scripts: [...doc.querySelectorAll('script')].filter((el) => el.getAttribute('src') !== '/site/site.js').map((el) => el.outerHTML),
        images: [...content?.querySelectorAll('img') ?? []].map(attrs),
      };
    }, html);
    for (const [name, value] of Object.entries(actual)) expect(digest(value), `${file}: preserved ${name}`).toBe(expected[name]);
  }
});

for (const viewport of [{ width: 1440, height: 960 }, { width: 768, height: 960 }, { width: 390, height: 844 }, { width: 320, height: 740 }]) {
  test(`every copied route has shared navigation, footer, readable type and no overflow at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize(viewport);
    for (const { route } of routes) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response.status(), route).toBe(200);
      await expect(page.locator('#pes-site-header')).toBeVisible();
      await expect(page.locator('.pes-footer')).toHaveCount(1);
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), { message: route }).toBeLessThanOrEqual(1);
      const primary = page.locator('.pes-reformatted h1:visible,.entry-content h1:visible,.entry-title:visible,body > main h1:visible');
      const heading = await primary.count() ? primary.first() : page.locator('.entry-content h2:visible').first();
      if (await heading.count()) await expect(heading).toHaveCSS('font-family', /PES Anton/);
      if (await heading.count()) expect(await heading.evaluate((el) => getComputedStyle(el).color), `${route}: readable heading color`).not.toBe('rgb(255, 255, 255)');
      await expect(page.locator('#pes-page-main'), route).toHaveCount(1);
      await expect(page.locator('#pes-site-header .pes-logo')).toHaveAttribute('href', '/');
    }
  });
}

test('shared search returns real source pages, supports keyboard close and reports empty results', async ({ page }) => {
  await page.goto('/manufacturers/');
  const input = page.locator('#pes-site-query');
  await input.focus();
  await expect(input).toBeFocused();
  await input.fill('busbar');
  await expect(page.locator('.pes-search-results a[href="/copper-bus-bar/"]')).toBeVisible();
  await input.fill('zzzz-no-such-pes-product');
  await expect(page.locator('.pes-search-status')).toHaveText('No matching pages. Try another term or contact PES.');
  await input.press('Escape');
  await expect(page.locator('#pes-search-panel')).toBeHidden();
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(input).toBeFocused();
});

test('search network failure is explicit and retry succeeds', async ({ page }) => {
  await page.route('**/site/search-index.json', (route) => route.fulfill({ status: 503, body: 'Unavailable' }));
  await page.goto('/contact/');
  await page.locator('#pes-site-query').fill('copper');
  await expect(page.locator('.pes-search-status')).toContainText('Search is unavailable');
  await page.unroute('**/site/search-index.json');
  await page.locator('#pes-site-query').fill('copper bar');
  await expect(page.locator('.pes-search-results a[href="/copper-bus-bar/"]')).toBeVisible();
});

test('mobile menu and resources work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, baseURL });
  const page = await context.newPage();
  await page.goto('/contact/');
  await page.locator('.pes-menu > summary').click();
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
  await expect(page.locator('#pes-mobile-navigation').getByRole('link',{name:'Copper calculator'})).toHaveAttribute('href','https://powerbarcopper.com/#pb-estimate');
  await page.locator('#pes-mobile-navigation').getByRole('link',{name:'Line Cards'}).click();
  await expect(page.getByRole('heading',{name:'Line Cards',level:1})).toBeVisible();
  await expect(page.locator('.pes-footer')).toBeVisible();
  await context.close();
});

test('manufacturer filtering and calculator rows remain functional', async ({ page }) => {
  await page.goto('/manufacturers/');
  await page.locator('.pes-mfr__toolbar input').fill('Eaton');
  await expect(page.locator('.pes-mfr__item:visible')).toHaveCount(2);
  await page.locator('.pes-mfr__toolbar input').fill('zzzzzzz');
  await expect(page.locator('.pes-mfr__empty')).toBeVisible();
  await page.goto('/calculator/');
  await page.getByRole('button', { name: '+ Add Row', exact: true }).click();
  await expect(page.locator('#bus-table tbody tr')).toHaveCount(2);
  await page.getByRole('button', { name: 'Remove', exact: true }).last().click();
  await expect(page.locator('#bus-table tbody tr')).toHaveCount(1);
  await expect(page.locator('.login-warning')).toContainText('Login');
});

test('forms open without handoff notices and report failed submission without sending data', async ({ page }) => {
  for (const { route, forms } of routes.filter((route) => route.forms.some((form) => form.method === 'post'))) {
    await page.goto(route);
    const form = page.locator('form[method="post"]').filter({ hasNot: page.locator('#pes-site-query') }).first();
    await expect(form.locator('[data-local-preview-notice], [role="status"]')).toHaveCount(0);
    let submitted = false;
    const listener = (request) => { if (request.method() === 'POST') submitted = true; };
    page.on('request', listener);
    await form.evaluate((el) => el.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    await expect(form.locator('[role="status"]')).toContainText('Your request could not be sent.');
    await expect(form.locator('[role="status"]')).not.toContainText(/preview|static|original site/i);
    expect(submitted, `${route}: ${forms.length} preserved forms`).toBe(false);
    page.off('request', listener);
  }
});

test('phone fields reserve room for the original country selector', async ({ page }) => {
  for (const route of ['/contact/', '/careers/']) {
    await page.goto(route);
    await expect(page.locator('.iti input[type="tel"]')).toHaveCSS('padding-left', '64px');
    await expect(page.locator('.iti button.iti__selected-country')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  }
});

test('shared homepage header changes no scene styles or viewport dimensions', async ({ page }) => {
  await page.goto('/?experience=3d');
  await expect(page.locator('#app .header')).toHaveAttribute('data-pes-site-header', 'ready');
  await expect(page.locator('#scene')).toHaveAttribute('aria-busy', 'false');
  const result = await page.evaluate(() => {
    const world = document.querySelector('.world');
    // Removing integration CSS must not reveal the inactive 2D section inside the legacy scene.
    document.querySelector('#experience-2d').hidden = true;
    // The headline deliberately uses the header offset so it stays above the fold; it is checked separately below.
    const elements = [world, ...world.querySelectorAll('*')].filter((el) => !el.closest('.stage-caption'));
    const snapshot = () => elements.map((el) => ({
      bounds: (() => {
        const bounds = el.getBoundingClientRect();
        return { x: bounds.x, y: el.getClientRects().length ? bounds.y - world.getBoundingClientRect().top : 0, width: bounds.width, height: bounds.height };
      })(),
      styles: [null, '::before', '::after'].map((pseudo) => {
        const style = getComputedStyle(el, pseudo);
        return Object.fromEntries([...style].filter((name) => !['--pes-header-extra','--pes-home-header-height'].includes(name)).map((name) => [name, style.getPropertyValue(name)]));
      }),
    }));
    const sheets = [...document.styleSheets].filter((sheet) => ['/site/site.css','/site/header.css','/site/catalog.css'].some((path) => sheet.href?.endsWith(path)));
    const before = snapshot();
    sheets.forEach((sheet) => { sheet.disabled = true; });
    const after = snapshot();
    sheets.forEach((sheet) => { sheet.disabled = false; });
    return JSON.stringify(before) === JSON.stringify(after);
  });
  expect(result).toBe(true);
  const headline = await page.locator('#stage-caption').boundingBox();
  const viewport = page.viewportSize();
  expect(headline.y + headline.height).toBeLessThanOrEqual(viewport.height);
  expect(headline.x + headline.width).toBeLessThanOrEqual(viewport.width);
});

test('image-only location content is readable text using the verified original addresses', async ({ page }) => {
  await page.goto('/locations/');
  for (const [route, city, address, phone] of [
    ['/dallas/', 'Dallas', '8120 Jetstar Drive suite 150', '972-620-2600'],
    ['/dallas-2/', 'Houston', '4930 Dacoma, Ste. B', '713-682-1086'],
    ['/san-antonio/', 'San Antonio', '3453 N PanAm Expy #213', '210-930-6700'],
  ]) {
    await expect(page.locator('.pes-location-grid')).toContainText(address);
    await page.goto(route);
    await expect(page.locator('.pes-reformatted h1')).toHaveText(city);
    await expect(page.locator('.pes-reformatted address')).toContainText(address);
    await expect(page.locator('.pes-reformatted a').filter({ hasText: phone })).toBeVisible();
    await page.goto('/locations/');
  }
});

test('company profile preserves all original slide topics and exposes the original artwork', async ({ page }) => {
  await page.goto('/company-profile/');
  for (const topic of [
    'Plant to plug.', 'Who we are.', 'What we offer.',
    'Why choose us?', 'Our product lines and services.', 'Who we serve.',
    'Meister Supply Company acquisition.', 'Our locations.', "We're here to shock the system.", "Where we're headed.",
  ]) await expect(page.locator('.pes-reformatted').getByRole('heading', { name: topic, exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Where innovation meets power.', exact: true })).toBeVisible();
  await expect(page.locator('.pes-reformatted')).toContainText('21+ years');
  await expect(page.locator('.pes-reformatted')).toContainText('100+ yrs team experience');
  await page.locator('.pes-original-profile > summary').click();
  await expect(page.locator('.pes-original-gallery img')).toHaveCount(10);
  for (const img of await page.locator('.pes-original-gallery img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
});

test('legacy copied links resolve to existing equivalent destinations without losing their source references', async ({ page, request }) => {
  for (const [route, target] of [
    ['/calculator/', '/login/?redirect_to=%2Fcalculator%2F'],
    ['/data-center/', '/pes-line-sheet/'],
    ['/new-product-introduction/', '/datasheets/'],
  ]) {
    await page.goto(route);
    const links = page.locator(`.entry-content a[href="${target}"]`);
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) await expect(link).toHaveAttribute('data-pes-original-href', /.+/);
    expect((await request.get(target)).status()).toBe(200);
  }
});

test('data-center power-path controls retain readable labels, selection and their original explanations', async ({ page }) => {
  await page.goto('/data-center/');
  const steps = page.locator('.pes-dc button.step');
  expect(await steps.count()).toBeGreaterThan(0);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    for (const step of await steps.all()) {
      await expect(step.locator('.lbl')).toHaveCSS('color', 'rgb(0, 0, 0)');
      expect(await step.evaluate((el) => {
        const bounds = el.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(el.querySelector('.lbl'));
        return [...range.getClientRects()].every((rect) => rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1);
      }), `contained step label at ${width}px`).toBe(true);
      await step.click();
      await expect(step).toHaveClass(/active/);
      await expect(step).toHaveCSS('background-color', 'rgb(212, 175, 55)');
      await expect(page.locator('.pes-dc .panel.show')).toHaveCount(1);
      await expect(page.locator('.pes-dc .panel.show')).toBeVisible();
    }
  }
});
