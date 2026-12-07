const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('shared header has one current destination per navigation and balanced phone controls', async ({ page }) => {
  await page.goto('/manufacturers/');
  await expect(page.locator('.pes-desktop-nav a[aria-current="page"]')).toHaveText('Manufacturers');
  await expect(page.locator('.pes-menu a[aria-current="page"]')).toHaveText('Manufacturers');
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.locator('.pes-header-layout').evaluate((header) => {
      const bounds = header.getBoundingClientRect();
      return [...header.querySelectorAll('.pes-logo,.pes-search-form,details > summary')].filter((el) => el.getBoundingClientRect().width).every((el) => {
        const box = el.getBoundingClientRect();
        return box.left >= bounds.left - 1 && box.right <= bounds.right + 1;
      });
    }), `${width}px header controls fit their own container`).toBe(true);
  }
});

test('phone products keep images separate and line-sheet descriptions use full-width copy', async ({ page }) => {
  for (const route of ['/', '/pes-line-sheet/']) {
    await page.goto(route);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const results = await page.locator(route === '/' ? '.pes-solution' : '.pes-dc__card').evaluateAll((cards) => cards.map((card) => {
        const image = card.querySelector('.pes-solution-image,.pes-dc__media').getBoundingClientRect();
        const copy = card.querySelector('h3,h4').getBoundingClientRect();
        const paragraph = card.querySelector('p:not(.pes-dc__tag)').getBoundingClientRect();
        return { separate: card.classList.contains('pes-solution') ? image.right <= copy.left : image.bottom <= copy.top, copyWidth: paragraph.width, cardWidth: card.getBoundingClientRect().width };
      }));
      expect(results.length).toBeGreaterThan(0);
      for (const result of results) {
        expect(result.separate, `${route} ${width}px image cannot overlap copy`).toBe(true);
        expect(result.copyWidth, `${route} ${width}px readable description`).toBeGreaterThanOrEqual(170);
        if (route !== '/') expect(result.copyWidth / result.cardWidth).toBeGreaterThan(.9);
      }
    }
  }
});

test('calculator setup stays compact and all three shape references stay inside their cells', async ({ page }) => {
  await page.goto('/calculator/');
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const config = page.locator('.calc-config-card');
    expect(await config.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(500);
    expect(await page.locator('.corner-reference').evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.querySelectorAll('.corner-box,.corner-shape,.corner-desc')].every((child) => {
        const bounds = child.getBoundingClientRect();
        return bounds.left >= box.left - 1 && bounds.right <= box.right + 1;
      });
    })).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
  const radii = await page.locator('.corner-shape').evaluateAll((els) => els.map((el) => getComputedStyle(el).borderTopLeftRadius));
  expect(new Set(radii).size).toBe(3);
  await expect(page.locator('#bus-table')).toHaveAttribute('tabindex', '0');
  await page.locator('#bus-table').focus();
  await expect(page.locator('#bus-table')).toBeFocused();
  await expect(page.locator('.pes-table-hint')).toContainText('Scroll the table horizontally');
});

test('contact and careers use composed desktop layouts and retain all benefit copy', async ({ page }) => {
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/contact/');
    for (const caption of await page.locator('.elementor-widget-text-editor article.card,.elementor-widget-text-editor article.media-tile').all()) {
      await expect(caption).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    }
    const form = page.locator('.entry-content .wpforms-container');
    expect(await form.evaluate((el) => el.getBoundingClientRect().top - document.querySelector('.pes-page-hero').getBoundingClientRect().bottom)).toBeLessThan(width > 680 ? 550 : 1750);
    await expect(page.locator('.elementor-element-129b744')).toContainText('Send a Request');
    await page.goto('/careers/');
    for (const copy of [
      'Hands-on with electrical distribution and switchgear.',
      'Small enough to know everyone, big enough to grow.',
      'Training, mentoring and a clear path forward.',
    ]) await expect(page.locator('.entry-content').getByText(copy, { exact: true })).toBeVisible();
    await expect(page.locator('.pes-hero-copy h1')).toHaveCSS('font-family', /PES Anton/);
    expect(await page.locator('.entry-content .wpforms-container').evaluate((el) => el.getBoundingClientRect().top - document.querySelector('.pes-page-hero').getBoundingClientRect().bottom)).toBeLessThan(width > 680 ? 400 : 1550);
  }
});

test('technical article disclosures preserve every paragraph and heading and work by keyboard', async ({ page, request }) => {
  const html = await (await request.get('/data-center/')).text();
  await page.goto('/data-center/');
  const expected = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, 'text/html');
    return [...doc.querySelectorAll('.pes-dc p,.pes-dc h1,.pes-dc h2,.pes-dc h3')].map((el) => el.textContent.trim()).sort();
  }, html);
  expect(await page.locator('.pes-dc p,.pes-dc h1,.pes-dc h2,.pes-dc h3').evaluateAll((els) => els.map((el) => el.textContent.trim()).sort())).toEqual(expected);
  const disclosures = page.locator('.pes-article-detail');
  await expect(disclosures).toHaveCount(7);
  for (const disclosure of await disclosures.all()) {
    await expect(disclosure).not.toHaveAttribute('open', '');
    const summary = disclosure.locator('summary');
    await summary.focus();
    await summary.press('Enter');
    await expect(disclosure).toHaveAttribute('open', '');
    await expect(disclosure.locator('.wrap')).toBeVisible();
    await summary.press('Enter');
    await expect(disclosure).not.toHaveAttribute('open', '');
  }
});

test('technical content stays fully accessible without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/data-center/');
    await expect(page.getByRole('heading', { name: 'Why voltage matters: the current math' })).toBeVisible();
    await expect(page.locator('.pes-dc button.step').first()).toBeVisible();
    await page.goto('/manufacturers/');
    await expect(page.locator('.pes-mfr__item')).toHaveCount(185);
  } finally {
    await context.close();
  }
});

test('source accent text, form labels and gold callouts keep readable contrast', async ({ page }) => {
  for (const [route, selector, foreground, background] of [
    ['/contact/', '.wpforms-field-sublabel', 'rgb(0, 0, 0)', 'rgb(255, 255, 255)'],
    ['/copper-bus-bar/', '.pes-bb__cta-text', 'rgb(0, 0, 0)', 'rgb(212, 175, 55)'],
    ['/pes-line-sheet/', '.pes-dc__cta-text', 'rgb(0, 0, 0)', 'rgb(212, 175, 55)'],
    ['/data-center/', '.pes-hero-copy p', 'rgb(0, 0, 0)', 'rgb(212, 175, 55)'],
    ['/register/', '.um-field-checkbox-option', 'rgb(0, 0, 0)', 'rgb(255, 255, 255)'],
  ]) {
    await page.goto(route);
    await expect(page.locator(selector).first()).toHaveCSS('color', foreground);
    const colors = await page.locator(selector).first().evaluate((el) => {
      let node = el;
      while (node && getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)') node = node.parentElement;
      return { foreground: getComputedStyle(el).color, background: getComputedStyle(node).backgroundColor };
    });
    expect(colors.background, `${route} actual surface`).toBe(background);
    const ratio = await page.evaluate(({ foreground, background }) => {
      const luminance = (value) => value.match(/\d+/g).slice(0, 3).map((channel) => {
        const n = Number(channel) / 255;
        return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
      }).reduce((sum, channel, index) => sum + channel * [.2126, .7152, .0722][index], 0);
      const values = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
      return (values[1] + .05) / (values[0] + .05);
    }, colors);
    expect(ratio, `${route} normal-text contrast`).toBeGreaterThanOrEqual(4.5);
  }
});

test('resource pages keep their page names visible above the catalog', async ({ page }) => {
  for (const [route, name] of [['/datasheets/', 'DATASHEETS'], ['/new-product-introduction/', 'NPI TRACKER']]) {
    await page.goto(route);
    const heading = page.locator('.elementor-element-725ce6a .elementor-widget-heading').first().getByRole('heading');
    await expect(heading).toHaveText(name);
    await expect(heading).toBeVisible();
    await expect(heading).toHaveCSS('font-family', /PES Anton/);
    await expect(page.locator('.pes-article-detail')).toHaveCount(1);
    await page.locator('.pes-article-detail > summary').click();
    await expect(page.locator('.pes-article-detail')).toHaveAttribute('open', '');
  }
});

test('retained homepage carousels use clear text controls without losing scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/original-home.html');
  const track = page.locator('.pes-pc__track');
  const next = page.locator('.pes-pc__btn[aria-label="Next"]');
  await expect(next).toHaveText('Next');
  await expect(page.locator('.pes-pc__btn[aria-label="Previous"]')).toHaveText('Previous');
  await next.click();
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});
