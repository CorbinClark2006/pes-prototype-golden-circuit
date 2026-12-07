const { test, expect } = require('../../journey/node_modules/@playwright/test');
const catalog = require('../equipment.json');

test('equipment catalog shows all 26 supplied products in the correct groups', async ({ page }) => {
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:960});
    await page.goto('/equipment-packages/');
    await expect(page.locator('.pes-hero-copy h1')).toHaveText('Equipment packages');
    await expect(page.locator('.pes-product')).toHaveCount(26);
    for (const group of catalog.groups) {
      const section=page.locator(`#equipment-${group.id}`);
      await expect(section.locator('h2')).toHaveText(group.title);
      await expect(section.locator('.pes-product h3')).toHaveText(catalog.equipment.filter(item=>item.group===group.id).map(item=>item.title));
      await expect(section.locator('.pes-product-description')).toHaveText(catalog.equipment.filter(item=>item.group===group.id).map(item=>item.description.split(/(?<=\.)\s+/)[0]));
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
    if(width===1440) expect(await page.locator('main').evaluate(el=>el.getBoundingClientRect().width)).toBe(1416);
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
    }
  }
});

test('every equipment detail preserves supplied copy, configurations, RFQ inputs and related products', async ({ page }) => {
  for (const item of catalog.equipment) {
    await page.goto(`/equipment-packages/${item.slug}/`);
    await expect(page.locator('main h1')).toHaveText(item.title);
    await expect(page.locator('.pes-product-detail p')).toHaveText(item.description);
    await expect(page.locator('.pes-product-requirements section').nth(0).locator('li')).toHaveText(item.configurations);
    await expect(page.locator('.pes-product-requirements section').nth(1).locator('li')).toHaveText(item.rfq);
    expect(await page.locator('.pes-product h3 a').evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(item.related.map(slug=>`/equipment-packages/${slug}/`));
    await expect(page.locator('.pes-product-detail .pes-primary-action')).toHaveAttribute('href',`mailto:sales@powerelectricsupply.com?subject=${encodeURIComponent(`Equipment inquiry: ${item.title}`)}`);
    for (const button of await page.locator('main button').all()) await expect(button).toBeDisabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  }
});

test('equipment discovery works from home, header, catalog and search', async ({ page }) => {
  await page.goto('/');
  await page.locator('#pes-equipment .pes-home-cta').click();
  await expect(page).toHaveURL(/\/equipment-packages\/$/);
  await expect(page.locator('.pes-mobile-divisions a[href="/equipment-packages/"]')).toHaveAttribute('aria-current','page');
  await page.locator('.pes-product h3 a').first().click();
  await expect(page.locator('main h1')).toHaveText('Transformers');
  await page.locator('#pes-site-query').fill('Coolant Distribution Units');
  await page.locator('.pes-search-results a[href="/equipment-packages/cdu/"]').click();
  await expect(page.locator('main h1')).toHaveText('Coolant Distribution Units');
  await page.locator('.pes-product-breadcrumb a').click();
  await expect(page).toHaveURL(/\/equipment-packages\/$/);
});

test('detail pages have one reachable quote action and preserve mobile layout', async ({ page }) => {
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:844});
    await page.goto('/equipment-packages/800vdc-sidecar/');
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('main h1')).toHaveCount(1);
    const quote=page.locator('.pes-product-detail .pes-primary-action');
    await quote.scrollIntoViewIfNeeded();
    await expect(quote).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  }
});

test('mobile category navigation stays below the returning header and reaches every group', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/equipment-packages/');
  await page.evaluate(()=>window.scrollTo(0,1400));
  await expect(page.locator('#pes-site-header')).toHaveClass(/pes-header-hidden/);
  await page.evaluate(()=>window.scrollBy(0,-20));
  await expect(page.locator('#pes-site-header')).not.toHaveClass(/pes-header-hidden/);
  await expect.poll(()=>page.evaluate(()=>{
    const header=document.querySelector('#pes-site-header').getBoundingClientRect();
    const nav=document.querySelector('.pes-product-jumps').getBoundingClientRect();
    return nav.top >= header.bottom-1;
  })).toBe(true);
  for(const group of catalog.groups) {
    await page.locator(`.pes-product-jumps a[href="#equipment-${group.id}"]`).click();
    await expect(page.locator(`#equipment-${group.id} h2`)).toBeInViewport();
    await expect.poll(()=>page.evaluate(id=>{
      const heading=document.querySelector(`#equipment-${id} h2`).getBoundingClientRect();
      const nav=document.querySelector('.pes-product-jumps').getBoundingClientRect();
      return heading.top>=nav.bottom-1;
    },group.id)).toBe(true);
  }
});
