const { test, expect } = require('../../journey/node_modules/@playwright/test');
const routes = require('../routes.json');

test('all copied-page text has readable contrast including expanded details and disabled brochure controls', async ({ page }) => {
  test.setTimeout(180_000);
  for (const width of [1440,320]) {
    await page.setViewportSize({ width, height: 960 });
    for (const { route } of routes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.locator('.pes-article-detail,.pes-article-intro').evaluateAll((els) => els.forEach((el) => { el.open = true; }));
      const failures = await page.evaluate(() => {
        const rgb = (value) => value.match(/[\d.]+/g).map(Number);
        const luminance = (color) => color.slice(0,3).map((value) => {
          const n = value / 255;
          return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
        }).reduce((sum,value,index) => sum + value * [.2126,.7152,.0722][index],0);
        return [...document.querySelectorAll('.entry-content *, .pes-reformatted *, .pes-hero-copy *, .pes-product-documents *')]
          .filter((el) => [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()) && el.getClientRects().length && !el.closest('script,style'))
          .flatMap((el) => {
            let background = [255,255,255];
            for (let node = el; node; node = node.parentElement) {
              const color = rgb(getComputedStyle(node).backgroundColor);
              if (color.length === 3 || color[3] === 1) {
                background = color;
                break;
              }
            }
            const foreground = rgb(getComputedStyle(el).color);
            const values = [luminance(foreground),luminance(background)].sort((a,b) => a-b);
            const ratio = (values[1] + .05) / (values[0] + .05);
            return ratio < 4.5 ? [{ text: el.textContent.trim().slice(0,100), color: foreground, background, ratio }] : [];
          });
      });
      expect(failures, `${route} at ${width}px: actual text/background contrast`).toEqual([]);
    }
  }
});

test('colored section backgrounds reach both viewport edges without widening their content', async ({ page }) => {
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({ width, height: 960 });
    for (const [route,selector,color] of [
      ['/copper-bus-bar/','.pes-bb__fab',[0,0,0]],
      ['/copper-bus-bar/','.pes-bb__cta',[212,175,55]],
      ['/data-center/','.pes-dc .cta',[212,175,55]],
      ['/pes-line-sheet/','.pes-dc__group:nth-of-type(3)',[0,0,0]],
      ['/pes-line-sheet/','.pes-dc__cta',[212,175,55]],
      ['/rmu-line-card/','.pes-rmu .ftr',[212,175,55]],
      ['/company-profile/','.pes-profile-section:nth-of-type(even)',[0,0,0]],
    ]) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const band = page.locator(selector).first();
      await band.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      const y = await band.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return Math.floor(Math.min(innerHeight - 1,Math.max(0,(box.top + box.bottom)/2)));
      });
      const screenshot = (await page.screenshot()).toString('base64');
      const pixels = await page.evaluate(async ({ screenshot,y }) => {
        const image = new Image();
        image.src = `data:image/png;base64,${screenshot}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d');
        context.drawImage(image,0,0);
        const scale = canvas.width / innerWidth;
        return [0,canvas.width - 1].map((x) => [...context.getImageData(x,Math.floor(y*scale),1,1).data].slice(0,3));
      }, { screenshot,y });
      expect(pixels, `${route} ${selector} ${width}px left/right rendered pixels`).toEqual([color,color]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      expect(await band.evaluate((el) => el.getBoundingClientRect().width)).toBeLessThan(width);
    }
  }
});

test('brochure controls retain their design without handoff notes or fake downloads', async ({ page }) => {
  for (const route of ['/copper-bus-bar/','/rmu-line-card/','/pes-line-sheet/']) {
    await page.goto(route);
    const buttons = page.locator('.pes-brochure-preview button');
    expect(await buttons.count()).toBeGreaterThan(0);
    if (route === '/pes-line-sheet/') {
      await expect(page.locator('.pes-dc__card .pes-brochure-preview')).toHaveCount(await page.locator('.pes-dc__card').count());
    }
    let download = false;
    page.once('download', () => { download = true; });
    const before = page.url();
    for (const button of await buttons.all()) {
      await expect(button).toBeDisabled();
      await expect(button).not.toHaveAttribute('aria-describedby');
      await expect(button.locator('..').locator('small')).toHaveCount(0);
      await button.evaluate((el) => el.click());
    }
    expect(page.url()).toBe(before);
    expect(download).toBe(false);
  }
});

test('all pages omit visitor-facing development and preview notices', async ({ page }) => {
  for (const route of ['/',...routes.map(({route})=>route)]) {
    await page.goto(route,{waitUntil:'domcontentloaded'});
    await expect(page.locator('#pes-site-header')).toHaveClass(/pes-scroll-header/);
    await expect(page.locator('body')).not.toContainText(/preview only|PDF not connected|static preview|cannot be submitted here|requires the original site's server/i);
  }
});

test('header preserves open mobile navigation during scrolling and respects reduced motion', async ({ page }) => {
  await page.setViewportSize({ width:390,height:844 });
  await page.goto('/copper-bus-bar/');
  const header = page.locator('#pes-site-header');
  await header.locator('.pes-menu > summary').click();
  await page.evaluate(() => scrollTo(0,900));
  await expect(header).not.toHaveClass(/pes-header-hidden/);
  await expect(page.locator('#pes-mobile-navigation')).toBeInViewport();
  await page.keyboard.press('Escape');
  await header.locator('summary').filter({ hasText:'Menu' }).evaluate((el) => el.blur());
  await page.evaluate(() => scrollBy(0,100));
  await expect(header).toHaveClass(/pes-header-hidden/);
  await page.evaluate(() => scrollTo(0,0));
  await expect(header).not.toHaveClass(/pes-header-hidden/);
  await expect(header).toHaveCSS('transition-duration','0s');
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await expect(header).toHaveCSS('transition-duration','0.22s');
  await page.evaluate(() => scrollTo(0,900));
  await expect.poll(() => header.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
  await page.evaluate(() => scrollBy(0,-12));
  await expect.poll(() => header.evaluate((el) => el.getBoundingClientRect().top)).toBe(0);
});
