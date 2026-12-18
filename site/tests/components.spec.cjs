const { test, expect } = require('../../journey/node_modules/@playwright/test');

test('all Components entry points lead to the dedicated page, not the manufacturer directory', async ({ page }) => {
  await page.goto('/');
  for (const link of await page.locator('#pes-components a').all()) await expect(link).toHaveAttribute('href','/components/');
});

test('Components matches equipment card layout and exposes all five categories across viewport sizes', async ({ page }) => {
  for (const width of [1920,1440,1280,1024,768,430,390]) {
    await page.setViewportSize({width,height:960});
    await page.goto('/components/');
    await expect(page.locator('.pes-hero-copy h1')).toHaveText('Components');
    await expect(page.locator('#components-protection .pes-product')).toHaveCount(6);
    await expect(page.locator('main > section[id] > .pes-product-group-heading h2')).toHaveText([
      'Cabling & Connectivity', 'Circuit Breakers', 'Electrical Distribution Components', 'Protection & Safety', 'Value-Added Services',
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
    await expect(nav.getByRole('link')).toHaveCount(5);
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
  for(const action of await breakers.locator('a').all()) await expect(action).toHaveAttribute('href','/contact/');
  const products=await page.locator('.pes-product h3 a').evaluateAll(links=>links.map(link=>link.getAttribute('href')));
  expect(products).toEqual(['/equipment-packages/cable-whips/','/equipment-packages/lv-switchboards/','/equipment-packages/lv-panelboards/','/equipment-packages/rpp/','/equipment-packages/pdu/','/equipment-packages/busway/','/copper-bus-bar/','/equipment-packages/generator-docking-stations/']);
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
