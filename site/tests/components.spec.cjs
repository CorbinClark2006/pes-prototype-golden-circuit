const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('all Components entry points lead to the dedicated page, not the manufacturer directory', async ({ page }) => {
  await page.goto('/');
  for (const link of await page.locator('#pes-components a').all()) await expect(link).toHaveAttribute('href','/components/');
});

test('Components matches equipment card layout and exposes all categories across viewport sizes', async ({ page }) => {
  for (const width of [1920,1440,1280,1024,768,430,390]) {
    await page.setViewportSize({width,height:960});
    await page.goto('/components/');
    await expect(page.locator('.pes-hero-copy h1')).toHaveText('Components');
    await expect(page.locator('#components-protection .pes-product')).toHaveCount(6);
    await expect(page.locator('main > section[id] > .pes-product-group-heading h2')).toHaveText([
      'Cabling & Connectivity', 'Circuit Breakers', 'Electrical Distribution Components', 'Critical Power & Power Quality', 'Protection & Safety', 'Manufacturer Lines by Category', 'Value-Added Services',
    ]);
    await expect(page.locator('#components-connectivity .pes-product h3')).toHaveText([
      'Cabling', 'Cable Tray', 'Pin & Sleeve Plugs and Receptacles', 'Custom Cable Whips', 'Cable Cleats',
    ]);
    await expect(page.locator('#components-protection')).toContainText('Ground Fault Systems');
    await expect(page.locator('.pes-product button')).toHaveCount(0);
    await expect(page.locator('.pes-mobile-divisions a[href="/components/"]')).toHaveAttribute('aria-current','page');
    await expect(page.locator('.pes-desktop-nav > a[href="/components/"]')).toHaveAttribute('aria-current','page');
    await expect(page.locator('.pes-footer a[href="/components/"]')).toHaveText('Components');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
    const nav = page.locator(width <= 600 ? '.pes-product-jumps' : '.pes-hero-links');
    await expect(nav.getByRole('link')).toHaveCount(7);
    await nav.getByRole('link',{name:/^value-added services$/i}).click();
    await expect(page).toHaveURL(/#components-services$/);
    await expect(page.getByRole('heading', {name:'Value-Added Services',exact:true})).toBeInViewport();
  }
  await page.locator('#pes-site-query').fill('components');
  await expect(page.locator('.pes-search-results a[href="/components/"]')).toBeVisible();
});

test('Components reuses protection cards and equipment routes, and new cards have real actions', async ({ page,request }) => {
  await page.goto('/components/');
  const content=await page.locator('#components-protection .pes-product').evaluateAll(cards=>cards.map(card=>({
    title:card.querySelector('h3').textContent,
    description:card.querySelector('.pes-product-description').textContent,
    tag:card.querySelector('.pes-product-spec').textContent,
    image:card.querySelector('img').getAttribute('src'),
  })));
  const breakers=page.locator('#components-breakers .pes-product');
  await expect(breakers.locator('h3')).toHaveText(['Miniature Circuit Breakers','Molded Case Circuit Breakers','Air Circuit Breakers']);
  await expect(breakers.locator('.pes-product-image--fallback')).toHaveCount(0);
  await expect(breakers.locator('img')).toHaveCount(3);
  for (const image of await breakers.locator('img').all()) await expect(image).toHaveAttribute('src', /-breakers-unbranded\.webp$/);
  for(const action of await breakers.locator('a').all()) await expect(action).toHaveAttribute('href','/contact/');
  const products=await page.locator('.pes-product h3 a').evaluateAll(links=>links.map(link=>link.getAttribute('href')));
  expect(products).toEqual(['/equipment-packages/cable-whips/','/equipment-packages/lv-switchboards/','/equipment-packages/lv-panelboards/','/equipment-packages/rpp/','/equipment-packages/pdu/','/equipment-packages/busway/','/equipment-packages/transformers/','/equipment-packages/custom-control-panels/','/copper-bus-bar/','/equipment-packages/generator-docking-stations/','/equipment-packages/ups/']);
  await expect(page.locator('#components-power-quality .pes-product h3')).toHaveText(['Uninterruptible Power Supplies','Harmonic Filters','Surge Protection','Energy Management']);
  for (const href of products) expect((await request.get(href)).ok(),href).toBe(true);
  await expect(page.locator('#components-services h3')).toHaveText(['Kitting','Job Site Staging','Stock & Release Programs','Blanket Purchase Orders','Expedited Delivery','Vendor-Managed Inventory']);
  await expect(page.locator('.pes-component-kitting a')).toHaveAttribute('href','/contact/');
  for (const image of await page.locator('main img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  }
  await page.goto('/pes-line-sheet/');
  const source=await page.locator('#dc-protection .pes-dc__card').evaluateAll(cards=>cards.map(card=>({
    title:card.querySelector('h4').textContent,
    description:card.querySelector('.pes-dc__desc').textContent,
    tag:card.querySelector('.pes-dc__tag').textContent,
    image:card.querySelector('img').getAttribute('src'),
  })));
  expect(content).toEqual(source);
});

test('Components covers every product category on the supplied data-center product card', async ({ page }) => {
  await page.goto('/components/');
  const headings = await page.locator('main .pes-product h3').allTextContents();
  for (const name of [
    'Uninterruptible Power Supplies', 'Interlocking Systems', 'Ground Fault Systems', 'IR Windows',
    'Cabling', 'Cable Cleats', 'Protection Equipment', 'GracePorts & GraceSense',
    'LV Switchgear & Distribution', 'Busway', 'Transformers', 'Harmonic Filters',
    'Partial Discharge Testing', 'Surge Protection', 'Energy Management',
    'Pin & Sleeve Plugs and Receptacles', 'UL 891 Switchboards', 'Cable Tray',
    'Generator Docking Stations', 'Remote Power Panels', 'Power Distribution Units', 'Copper Bus Bars',
    'Custom Control Panel Solutions',
  ]) expect(headings, name).toContain(name);
});

test('manufacturer lines use the approved workbook categories and exclude red-highlighted vendors', async ({ page }) => {
  const data = require('../vendors.json');
  await page.goto('/components/');
  const groups = page.locator('#components-manufacturer-lines article');
  await expect(groups).toHaveCount(data.groups.length);
  for (const [index, group] of data.groups.entries()) {
    await expect(groups.nth(index).locator('h3')).toHaveText(group.category);
    await expect(groups.nth(index).locator('li')).toHaveText(group.brands);
  }
  const text = await page.locator('#components-manufacturer-lines').innerText();
  for (const name of data.excluded) expect(text).not.toContain(name);
});

test('replacement product photos are local, correctly mapped and sharp at their displayed size', async ({ page }) => {
  const { images } = require('../component-images.json');
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto('/components/');
    await expect(page.locator('.pes-product-image--fallback')).toHaveCount(0);
    await expect(page.locator('.pes-product img[src^="data:"]')).toHaveCount(0);
    for (const [title, photo] of Object.entries(images)) {
      const heading = title === 'LV Plugs & Receptacles' ? 'Pin & Sleeve Plugs and Receptacles' : title;
      const image = page.locator('.pes-product').filter({ has: page.getByRole('heading', { name: heading, exact: true }) }).locator('img');
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveAttribute('src', photo.image);
      await expect(image).toHaveAttribute('alt', photo.alt);
      await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
      const dimensions = await image.evaluate(async img => {
        const bitmap = await createImageBitmap(await (await fetch(img.src)).blob());
        const rect = img.getBoundingClientRect();
        const result = { width: bitmap.width, height: bitmap.height, displayedWidth: rect.width, displayedHeight: rect.height };
        bitmap.close();
        return result;
      });

      expect(dimensions.width).toBe(photo.width);
      expect(dimensions.height).toBe(photo.height);
      expect(dimensions.width, `${heading} horizontal 2x resolution`).toBeGreaterThanOrEqual(Math.floor(dimensions.displayedWidth * 2));
      expect(dimensions.height, `${heading} vertical 2x resolution`).toBeGreaterThanOrEqual(Math.floor(dimensions.displayedHeight * 2));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  }
});

test('component photos with removed marks are used on both catalog surfaces', async ({ page }) => {
  const { images } = require('../component-images.json');
  const titles = ['Protection Equipment', 'Ground Fault Systems', 'Interlocking Systems', 'Partial Discharge Testing', 'GracePorts & GraceSense', 'Cable Cleats'];
  for (const title of titles) expect(images[title].image).toMatch(/-unbranded\.webp$/);
  for (const route of ['/components/', '/pes-line-sheet/']) {
    await page.goto(route);
    for (const title of titles) {
      const card = page.locator(route === '/components/' ? '.pes-product' : '.pes-dc__card')
        .filter({ has: page.getByRole('heading', { name: title, exact: true }) });
      await expect(card.locator('img')).toHaveAttribute('src', images[title].image);
    }
  }
});
