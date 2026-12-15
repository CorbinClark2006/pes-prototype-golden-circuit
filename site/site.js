function initializePageContent() {
  const brochure = document.querySelector('#pes-brochure-template');
  if (brochure) {
    document.querySelectorAll('.pes-dc__body').forEach((product) => {
      const preview = brochure.content.cloneNode(true);
      const button = preview.querySelector('button');
      button.setAttribute('aria-label', `Download product brochure: ${product.querySelector('h4').textContent.trim()}`);
      product.append(preview);
    });
  }
  for (const button of document.querySelectorAll('.pes-pc__btn[aria-label]')) {
    button.textContent = button.getAttribute('aria-label');
  }
  const resources = document.querySelector('body:is([data-pes-route="manufacturers"],[data-pes-route="datasheets"],[data-pes-route="new-product-introduction"]) .entry-content > .elementor');
  if (resources) {
    const intro = resources.querySelector(':scope > .elementor-element-725ce6a');
    const context = resources.querySelector(':scope > .elementor-element-738bbac');
    const heading = context?.querySelector('h2');
    if (intro && context && heading) {
      const details = document.createElement('details');
      details.className = 'pes-article-detail';
      const summary = document.createElement('summary');
      summary.append(heading);
      details.append(summary);
      if (document.body.dataset.pesRoute === 'manufacturers') details.append(intro);
      details.append(context);
      resources.append(details);
    }
  }
  const table = document.querySelector('#bus-table');
  if (table) {
    table.tabIndex = 0;
    const hint = document.createElement('p');
    hint.className = 'pes-table-hint';
    hint.id = 'pes-table-hint';
    hint.textContent = 'Scroll the table horizontally to see all dimensions, quantities and availability.';
    table.setAttribute('aria-describedby', hint.id);
    table.before(hint);
  }
  const article = document.querySelector('[data-pes-route="data-center"] .pes-dc');
  if (!article) return;
  const introduction = article.querySelector('.hero .wrap');
  if (introduction) {
    const details = document.createElement('details');
    details.className = 'pes-article-intro';
    const summary = document.createElement('summary');
    summary.textContent = 'About this article';
    details.append(summary, ...introduction.querySelectorAll('.lede,.meta'));
    introduction.append(details);
    article.dataset.pesIntroReady = 'true';
  }
  for (const section of article.querySelectorAll(':scope > section')) {
    const heading = section.querySelector('h2');
    if (!heading || section.querySelector('.chain,.cta') || section === article.querySelector(':scope > section')) continue;
    const details = document.createElement('details');
    details.className = 'pes-article-detail';
    const summary = document.createElement('summary');
    summary.append(heading);
    details.append(summary, ...section.childNodes);
    section.classList.add('pes-collapsible');
    section.append(details);
  }
  const hero = article.querySelector(':scope > .hero');
  const powerPath = [...article.querySelectorAll(':scope > section')].find((section) => section.querySelector('.chain'));
  if (hero && powerPath) {
    // Lead with the interactive power-path drawing, ahead of the stats; the original markup and copy are unchanged.
    powerPath.classList.add('pes-dc-power-path');
    hero.before(powerPath);
  }
}

initializePageContent();

function initializeHeader(header) {
  const menu = header.querySelector('.pes-menu');
  const more = header.querySelector('.pes-more');
  const disclosures = [menu, more];
  const search = header.querySelector('.pes-catalog-search');
  const panel = header.querySelector('#pes-search-panel');
  const input = header.querySelector('input[type="search"]');
  header.classList.add('pes-scroll-header');
  let lastScroll = Math.max(0, window.scrollY);
  let direction = 0;
  let distance = 0;
  let scrollPending = false;
  const revealHeader = () => {
    header.classList.remove('pes-header-hidden');
    distance = 0;
  };
  header.addEventListener('focusin', revealHeader);
  const updateScroll = () => {
    scrollPending = false;
    const scroll = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
    const delta = scroll - lastScroll;
    lastScroll = scroll;
    const network = location.hash === '#pes-network' && document.getElementById('pes-network');
    const nearNetwork = network && Math.abs(network.getBoundingClientRect().top - header.offsetHeight - 12) < 24;
    const engaged = disclosures.some((item) => item.open) || !panel.hidden || header.contains(document.activeElement) || nearNetwork;
    if (scroll <= header.offsetHeight || engaged) {
      revealHeader();
      return;
    }
    if (!delta) return;
    const nextDirection = Math.sign(delta);
    distance = nextDirection === direction ? distance + Math.abs(delta) : Math.abs(delta);
    direction = nextDirection;
    if (distance >= (direction > 0 ? 16 : 6)) {
      header.classList.toggle('pes-header-hidden', direction > 0);
    }
  };
  window.addEventListener('scroll', () => {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(updateScroll);
  }, { passive: true });
  const compact = window.matchMedia('(max-width: 680px)');
  const setPlaceholder = () => { input.placeholder = compact.matches ? 'Search' : 'Search products, manufacturers and pages'; };
  compact.addEventListener('change', setPlaceholder);
  setPlaceholder();
  const status = header.querySelector('.pes-search-status');
  const results = header.querySelector('.pes-search-results');
  let index;
  let request;
  let revision = 0;
  const closeSearch = () => {
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  };
  const openSearch = () => {
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    for (const item of disclosures) item.open = false;
  };
  for (const details of disclosures) {
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      for (const other of disclosures) if (other !== details) other.open = false;
      closeSearch();
    });
  }
  let hoverPreview = false;
  more.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || more.open) return;
    hoverPreview = true;
    more.open = true;
  });
  more.querySelector('summary').addEventListener('click', (event) => {
    if (hoverPreview && more.open && event.detail > 0) event.preventDefault();
    hoverPreview = false;
  });
  more.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && !more.contains(document.activeElement)) {
      more.open = false;
      hoverPreview = false;
    }
  });
  more.addEventListener('focusout', (event) => {
    if (!more.contains(event.relatedTarget)) more.open = false;
  });
  const mobileLayout = window.matchMedia('(max-width: 1100px)');
  mobileLayout.addEventListener('change', () => {
    for (const item of disclosures) item.open = false;
  });
  header.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    const open = disclosures.find((item) => item.open) ?? null;
    if (open) {
      open.open = false;
      open.querySelector('summary').focus();
    } else if (!panel.hidden) {
      closeSearch();
      input.focus();
    }
  });
  header.querySelector('.pes-search-close').addEventListener('click', () => {
    closeSearch();
    input.focus();
  });
  document.addEventListener('click', (event) => {
    if (!more.contains(event.target)) more.open = false;
    if (!header.contains(event.target)) {
      menu.open = false;
      closeSearch();
    } else if (!search.contains(event.target)) {
      closeSearch();
    }
  });
  for (const nav of header.querySelectorAll('nav')) {
    nav.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (link?.hash && link.pathname === location.pathname) {
        for (const item of disclosures) item.open = false;
      }
    });
    const matches = [...nav.querySelectorAll('a')].filter((link) => link.pathname === location.pathname && !link.hash);
    matches.at(-1)?.setAttribute('aria-current', 'page');
  }
  const runSearch = async () => {
    openSearch();
    const current = ++revision;
    const normalize = (value) => value.toLocaleLowerCase().replace(/\bbus[\s-]+bar/g, 'busbar');
    const query = normalize(input.value.trim());
    results.replaceChildren();
    if (!query) {
      status.textContent = 'Enter a product, manufacturer or page name.';
      return;
    }
    status.textContent = 'Searching…';
    try {
      if (!index) {
        request ??= fetch('/site/search-index.json').then(async (response) => {
          if (!response.ok) throw new Error(`Search index HTTP ${response.status}`);
          const data = await response.json();
          if (!Array.isArray(data) || !data.every((page) => typeof page.title === 'string' && typeof page.text === 'string' && typeof page.url === 'string' && page.url.startsWith('/'))) {
            throw new Error('Invalid search index');
          }
          return data;
        });
        index = await request;
      }
    } catch (error) {
      request = undefined;
      console.error('PES site search could not load its page index.', error);
      if (current === revision) status.textContent = 'Search is unavailable. Use the navigation or contact PES for assistance.';
      return;
    }
    if (current !== revision) return;
    const terms = query.split(/\s+/);
    const matches = index.filter((page) => terms.every((term) => normalize(`${page.title} ${page.text}`).includes(term)))
      .sort((a, b) => Number(b.title.toLocaleLowerCase().includes(query)) - Number(a.title.toLocaleLowerCase().includes(query)));
    status.textContent = matches.length ? `${matches.length} matching ${matches.length === 1 ? 'page' : 'pages'}.` : 'No matching pages. Try another term or contact PES.';
    for (const match of matches) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = match.url;
      link.textContent = match.title;
      item.append(link);
      results.append(item);
    }
  };
  header.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    void runSearch();
  });
  input.addEventListener('input', () => { void runSearch(); });
  input.addEventListener('click', () => {
    if (input.value.trim()) openSearch();
  });
}

const existing = document.querySelector('#pes-site-header');
if (existing) {
  void initializeHeader(existing);
} else if (document.querySelector('#app')) {
  const install = async () => {
    const original = document.querySelector('#app .header');
    if (!original || original.dataset.pesSiteHeader) return false;
    original.dataset.pesSiteHeader = 'loading';
    try {
      const response = await fetch('/site/header.html');
      if (!response.ok) throw new Error(`Header HTTP ${response.status}`);
      const markup = await response.text();
      const header = document.createElement('div');
      header.id = 'pes-site-header';
      header.innerHTML = markup;
      document.querySelector('#app .mobile-menu')?.remove();
      header.querySelector('#pes-mobile-navigation').id = 'mobile-menu';
      original.replaceChildren(header);
      original.classList.add('pes-integrated-header');
      original.dataset.pesSiteHeader = 'ready';
      void initializeHeader(header);
    } catch (error) {
      original.dataset.pesSiteHeader = 'failed';
      console.error('PES shared header could not load; original navigation retained.', error);
      const notice = document.createElement('span');
      notice.setAttribute('role', 'status');
      notice.textContent = 'Updated navigation unavailable. Original links remain available.';
      original.append(notice);
    }
    return true;
  };
  const observer = new MutationObserver(() => {
    if (document.querySelector('#app .header')) {
      observer.disconnect();
      void install();
    }
  });
  observer.observe(document.querySelector('#app'), { childList: true, subtree: true });
  if (document.querySelector('#app .header')) {
    observer.disconnect();
    void install();
  }
}
