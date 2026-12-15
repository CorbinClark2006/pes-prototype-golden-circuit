const { test, expect } = require('../../journey/node_modules/@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

test('persistent search and logo-only navigation fit desktop, tablet and narrow phones', async ({ page }) => {
  await page.goto('/copper-bus-bar/');
  for (const width of [1920,1440,1024,768,390,320]) {
    await page.setViewportSize({ width, height: 900 });
    const header = page.locator('#pes-site-header');
    await expect(header).toHaveCSS('height', width <= 680 ? '136px' : width <= 1100 ? '104px' : '144px');
    await expect(header).toHaveCSS('border-top-color', 'rgb(212, 175, 55)');
    await expect(header).toHaveCSS('border-top-width', '8px');
    await expect(header.locator('.pes-logo')).toHaveText('');
    await expect(header.locator('input[type="search"]')).toBeVisible();
    expect(await header.evaluate((el) => {
      const controls = [...el.querySelectorAll('.pes-logo,.pes-search-form,.pes-menu > summary')].filter((e) => e.getBoundingClientRect().width);
      return controls.every((e, index) => {
        const box = e.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth && controls.slice(index + 1).every((other) => {
          const next = other.getBoundingClientRect();
          return box.right <= next.left || next.right <= box.left || box.bottom <= next.top || next.bottom <= box.top;
        });
      });
    })).toBe(true);
    if(width<=680) {
      expect(await header.locator('input').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(220);
      expect(await header.locator('.pes-search-form').evaluate(el=>el.getBoundingClientRect().top)).toBeGreaterThan(await header.locator('.pes-logo').evaluate(el=>el.getBoundingClientRect().bottom));
    } else if(width>1100) {
      const space=await header.evaluate(el=>{
        const search=el.querySelector('.pes-search-form').getBoundingClientRect();
        const nav=el.querySelector('.pes-desktop-nav').getBoundingClientRect();
        return {top:search.top-el.getBoundingClientRect().top,gap:nav.top-search.bottom};
      });
      expect(space.top).toBeGreaterThanOrEqual(24);
      expect(space.gap).toBeGreaterThanOrEqual(16);
    }
    await header.locator('input[type="search"]').fill('bus bar');
    await expect(page.locator('.pes-search-results a[href="/copper-bus-bar/"]')).toBeVisible();
    await page.locator('.pes-search-close').click();
    await expect(page.locator('#pes-search-panel')).toBeHidden();
    await expect(page.locator('#pes-site-query')).toBeFocused();
  }
});

test('primary divisions link directly and More supports pointer and keyboard interaction', async ({ page }) => {
  await page.setViewportSize({ width:1440,height:960 });
  await page.goto('/equipment-packages/e-houses/');
  const nav = page.getByRole('navigation', {name:'Main navigation'});
  const primary = nav.locator(':scope > a');
  await expect(primary).toHaveText(['Copper','Components','Equipment Packages'], {ignoreCase:true});
  for (const [i, href] of ['/copper-bus-bar/','/components/','/equipment-packages/'].entries()) {
    await expect(primary.nth(i)).toHaveAttribute('href', href);
  }
  const more = nav.locator('.pes-more');
  const summary = more.locator('summary');
  await summary.hover();
  await expect(more).toHaveAttribute('open','');
  for (const name of ['Manufacturers','Data Center','Services & Support','Resources','Contact sales','Locations','PES line sheet','Datasheets']) {
    await expect(more.getByRole('link',{name,exact:true})).toBeVisible();
  }
  await page.locator('#pes-site-query').hover();
  await expect(more).not.toHaveAttribute('open','');
  await summary.focus();
  await summary.press('Enter');
  await expect(more).toHaveAttribute('open','');
  await more.getByRole('link',{name:'Manufacturers',exact:true}).focus();
  await page.keyboard.press('Escape');
  await expect(more).not.toHaveAttribute('open','');
  await expect(summary).toBeFocused();
});

test('More and mobile navigation preserve About Us links, current page and focus', async ({ page }) => {
  await page.setViewportSize({ width:1101,height:900 });
  await page.goto('/our-team/');
  const about = page.locator('.pes-more');
  await about.locator('summary').hover();
  await expect(about).toHaveAttribute('open','');
  const panel = await about.locator('.pes-mega-panel').boundingBox();
  expect(panel.x + panel.width).toBeLessThanOrEqual(1101);
  for (const [name,href] of [['Our Story','/company-profile/'],['Our Team','/our-team/'],['Careers','/careers/']]) {
    await expect(about.getByRole('link',{name,exact:true})).toHaveAttribute('href',href);
  }
  await expect(about.getByRole('link',{name:'Our Team',exact:true})).toHaveAttribute('aria-current','page');
  await page.locator('#pes-site-query').hover();
  await expect(about).not.toHaveAttribute('open','');
  await about.locator('summary').focus();
  await about.locator('summary').press('Enter');
  await expect(about).toHaveAttribute('open','');
  await about.getByRole('link',{name:'Careers',exact:true}).focus();
  await page.keyboard.press('Escape');
  await expect(about).not.toHaveAttribute('open','');
  await expect(about.locator('summary')).toBeFocused();
  await page.setViewportSize({ width:390,height:844 });
  await page.locator('.pes-menu > summary').click();
  await expect(page.locator('.pes-mobile-divisions a')).toHaveText(['Copper','Components','Equipment Packages'], {ignoreCase:true});
  const mobile = page.locator('.pes-mobile-about');
  await expect(mobile).toContainText('About Us');
  for (const name of ['Our Story','Our Team','Careers']) await expect(mobile.getByRole('link',{name,exact:true})).toBeVisible();
});

test('our team page is a finished placeholder with readable contact actions', async ({ page }) => {
  await page.goto('/our-team/');
  await expect(page.getByRole('heading',{level:1,name:'Our Team'})).toBeVisible();
  const soon = page.getByRole('heading',{name:'Team profiles coming soon.'});
  await expect(soon).toBeVisible();
  await expect(soon).toHaveCSS('color','rgb(255, 255, 255)');
  await expect(page.locator('.pes-team-actions a[href="tel:9726202600"]')).toBeVisible();
});

test('More text aligns with primary division links when closed and open', async ({ page }) => {
  for (const route of ['/','/pes-line-sheet/']) {
    for (const width of [1920,1440,1280,1101]) {
      await page.setViewportSize({width,height:960});
      await page.goto(route);
      await expect(page.locator('#pes-site-header')).toHaveClass(/pes-scroll-header/);
      await page.evaluate(()=>document.fonts.ready);
      for (const open of [false,true]) {
        await page.locator('.pes-more').evaluate((el,open)=>{el.open=open;},open);
        const tops=await page.locator('.pes-desktop-nav').evaluate(nav=>
          [...nav.querySelectorAll(':scope > a, :scope > .pes-more > summary')].map(el=>{
            const range=document.createRange();
            range.selectNode(el.firstChild);
            return range.getBoundingClientRect().top;
          }));
        expect(Math.max(...tops)-Math.min(...tops),`${route} ${width}px open=${open}`).toBeLessThanOrEqual(1);
      }
    }
  }
});

test('image-led page heroes load, preserve accessible details and resolve every navigation target', async ({ page,request }) => {
  for (const route of ['copper-bus-bar','manufacturers','pes-line-sheet','rmu-line-card','data-center','company-profile','contact','careers','locations']) {
    await page.goto(`/${route}/`,{waitUntil:'domcontentloaded'});
    const hero = page.locator('.pes-page-hero');
    await expect(hero.getByRole('heading',{level:1})).toBeVisible();
    const image = hero.locator('img');
    await expect.poll(()=>image.evaluate(async(el)=>{
      const source=new Image();
      source.src=el.currentSrc;
      await source.decode();
      return source.naturalWidth>=800;
    })).toBe(true);
    for (const link of await hero.locator('a').all()) {
      const href = await link.getAttribute('href');
      if(href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1);
      else if(href.startsWith('/')) expect((await request.get(href)).ok(),href).toBe(true);
    }
    for(const width of [1440,768,390,320]) {
      await page.setViewportSize({width,height:900});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),`${route} ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test('open photography has visible provenance and redistributable licensed derivatives',async({page,request})=>{
  const registry=JSON.parse(await fs.readFile(path.join(__dirname,'../assets/image-credits.json'),'utf8'));
  await page.goto('/image-credits.html');
  for(const image of registry.images){
    const credit=page.locator(`#${image.id}`);
    await expect(credit).toContainText(image.suggested_credit_line);
    await expect(credit.locator(`a[href="${image.license_url}"]`)).toBeVisible();
    for(const file of image.local_files) expect((await request.get(`/${file.path}`)).ok()).toBe(true);
  }
  await page.goto('/data-center/');
  await expect(page.locator('.pes-hero-visual figcaption')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Image credit');
  await expect(page.locator('.pes-footer a[href="/image-credits.html"]')).toHaveCount(1);
  await expect(page.locator('#datacenter-unbranded-racks')).toHaveCount(0);
  await page.goto('/image-credits.html#datacenter-unbranded-racks');
  await expect(page.locator('#datacenter-unbranded-racks')).toBeInViewport();
});

test('header hides on down-scroll, reveals on a small up-scroll and keeps engaged controls visible',async({page})=>{
  for(const route of ['/pes-line-sheet/','/']){
    for(const width of [1440,390,320]){
      await page.setViewportSize({width,height:900});
      await page.goto(route);
      const header=page.locator('#pes-site-header');
      await expect(header).toHaveClass(/pes-scroll-header/);
      await page.evaluate(()=>scrollTo(0,1200));
      await expect(header).toHaveClass(/pes-header-hidden/);
      await expect.poll(()=>header.evaluate(e=>e.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
      await page.evaluate(()=>scrollBy(0,-12));
      await expect(header).not.toHaveClass(/pes-header-hidden/);
      await expect.poll(()=>header.evaluate(e=>e.getBoundingClientRect().top)).toBe(0);
      await header.locator('#pes-site-query').fill('copper');
      await expect(page.locator('.pes-search-results a[href="/copper-bus-bar/"]')).toBeInViewport();
      await page.evaluate(()=>scrollBy(0,100));
      await expect(header).not.toHaveClass(/pes-header-hidden/);
      await page.locator('#pes-site-query').press('Escape');
      await page.locator('#pes-site-query').evaluate(e=>e.blur());
      await page.evaluate(()=>scrollBy(0,100));
      await expect(header).toHaveClass(/pes-header-hidden/);
      await page.locator('#pes-site-query').focus();
      await expect(header).not.toHaveClass(/pes-header-hidden/);
      if(route==='/') await expect(header).toHaveCSS('height',width<=680?'136px':'144px');
    }
  }
});

test('narrow-phone introductions expose useful content and directory names stay whole',async({page})=>{
  await page.setViewportSize({width:320,height:740});
  for(const [route,selector]of [['pes-line-sheet','.pes-dc__group-head'],['data-center','.pes-dc .pes-dc-power-path']]){
    await page.goto(`/${route}/`);
    const first=page.locator(selector).first();
    expect(await first.evaluate(e=>e.getBoundingClientRect().top),`${route} useful content begins in the first viewport`).toBeLessThan(740);
    if(route==='pes-line-sheet') await expect(first.getByRole('heading')).toBeInViewport({ratio:1});
  }
  await page.goto('/manufacturers/');
  expect(await page.locator('.pes-mfr__grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(1);
  for(const name of ['Acme Transformer','Architectural Area Lighting']){
    const entry=page.locator('.pes-mfr__item').filter({hasText:name}).first();
    await expect(entry).toHaveCSS('overflow-wrap','normal');
    expect(await entry.evaluate(e=>{
      const range=document.createRange();range.selectNodeContents(e);
      return range.getClientRects().length;
    })).toBe(1);
  }
});

test('retained line-sheet equipment artwork is never enlarged above its real source size',async({page})=>{
  await page.goto('/pes-line-sheet/');
  for(const width of [1440,390,320]){
    await page.setViewportSize({width,height:960});
    for(const image of await page.locator('.pes-dc__media img').all()){
      await image.scrollIntoViewIfNeeded();
      const dimensions=await image.evaluate(async e=>{
        await e.decode();
        const bounds=e.getBoundingClientRect();
        return {width:bounds.width,height:bounds.height,nativeWidth:e.naturalWidth,nativeHeight:e.naturalHeight};
      });
      expect(dimensions.width).toBeLessThanOrEqual(dimensions.nativeWidth+1);
      expect(dimensions.height).toBeLessThanOrEqual(dimensions.nativeHeight+1);
    }
  }
});
