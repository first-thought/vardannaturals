// Renders shared site chrome from js/site-config.js.
(function () {
  const site = window.VARDAN_SITE;
  if (!site) return;

  const isNested = window.location.pathname.includes('/products/') || window.location.pathname.includes('/guides/');
  const prefix = isNested ? '../' : '';

  function localHref(href) {
    if (/^(https?:)?\/\//.test(href) || href.startsWith('#')) return href;
    if (isNested && href.startsWith('products/')) return href.replace('products/', '');
    return `${prefix}${href}`;
  }

  function renderHeader() {
    const header = document.querySelector('header');
    if (!header) return;

    const categoryLinks = site.productCategories
      .map(category => `<a href="${localHref(category.href)}">${category.label}</a>`)
      .join('');

    header.innerHTML = `
      <nav>
        <div class="logo">
          <div class="logo-placeholder">
            <img alt="${site.brandName} Logo" class="logo-image" src="${prefix}images/vardan-naturals-logo.png">
          </div>
          <span>${site.brandName}</span>
        </div>
        <div class="site-search" data-site-search>
          <form class="site-search-form" role="search">
            <label class="sr-only" for="site-product-search">Search products</label>
            <input id="site-product-search" type="search" autocomplete="off" placeholder="Search products" aria-label="Search products">
            <button type="submit" aria-label="Search products" title="Search products"><i class="fas fa-search" aria-hidden="true"></i></button>
          </form>
          <div class="site-search-results" role="listbox" aria-label="Product search results" hidden></div>
        </div>
        <ul class="nav-links">
          <li><a href="${localHref('index.html#home')}">Home</a></li>
          <li class="dropdown">
            <a href="${localHref('products.html')}" class="dropdown-toggle">Products ▾</a>
            <div class="dropdown-content">${categoryLinks}</div>
          </li>
          <li><a href="${localHref('index.html#about')}">About</a></li>
          <li><a href="${localHref(site.guideHref || 'guides.html')}">Guides</a></li>
          <li><a href="${localHref('index.html#contact')}">Contact</a></li>
          <li><a href="${localHref('cart.html')}" class="cart-link-nav">🛒 Cart (<span id="navCartCount">0</span>)</a></li>
        </ul>
      </nav>
    `;

    setupProductSearch(header.querySelector('[data-site-search]'));
  }

  function setupProductSearch(searchRoot) {
    if (!searchRoot) return;

    const form = searchRoot.querySelector('form');
    const input = searchRoot.querySelector('input');
    const results = searchRoot.querySelector('.site-search-results');
    if (results) results.hidden = true;
    const prices = window.VardanPrices && window.VardanPrices.PRODUCT_PRICES;
    if (!form || !input || !results || !prices) return;

    const catalog = Object.keys(prices)
      .map(name => ({
        name,
        aliases: site.productSearchAliases?.[name] || [],
        href: localHref(site.productCategoryMap[name] || 'products.html'),
        type: 'Product'
      }))
      .concat((site.categorySearchAliases || []).map(category => ({
        name: category.label,
        aliases: category.terms || [],
        href: localHref(category.href),
        type: 'Category'
      })));

    function normalizeSearchText(value) {
      return String(value || '').toLowerCase().replace(/[-–—]/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    }

    function matchesSearch(product, normalizedTerm) {
      const searchableText = normalizeSearchText([product.name, ...product.aliases].join(' '));
      const tokens = normalizedTerm.split(' ').filter(Boolean);
      return tokens.length > 0 && tokens.every(token => searchableText.includes(token));
    }

    function findMatches(term) {
      const normalizedTerm = normalizeSearchText(term);
      if (!normalizedTerm) return [];
      return catalog
        .filter(product => matchesSearch(product, normalizedTerm))
        .sort((a, b) => {
          const aExact = normalizeSearchText(a.name).includes(normalizedTerm) ? 0 : 1;
          const bExact = normalizeSearchText(b.name).includes(normalizedTerm) ? 0 : 1;
          return aExact - bExact || a.type.localeCompare(b.type) || a.name.localeCompare(b.name);
        })
        .slice(0, 8);
    }

    function renderResults(matches, term) {
      if (!term.trim()) {
        results.innerHTML = '';
        results.hidden = true;
        return;
      }

      results.innerHTML = matches.length
        ? matches.map(product => `<a href="${product.href}" role="option"><i class="fas fa-leaf" aria-hidden="true"></i><span>${product.name}<small>${product.type}</small></span></a>`).join('')
        : '<p class="site-search-empty">No products found</p>';
      results.hidden = false;
    }

    input.addEventListener('input', () => renderResults(findMatches(input.value), input.value));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const match = findMatches(input.value)[0];
      if (match) window.location.href = match.href;
      else renderResults([], input.value);
    });
    document.addEventListener('click', event => {
      if (!searchRoot.contains(event.target)) results.hidden = true;
    });
  }

  function renderFooter() {
    const footer = document.querySelector('footer');
    if (!footer) return;
    footer.innerHTML = `
      <p><a href="${localHref(site.guideHref || 'guides.html')}">Wellness Guides</a></p>
      <p>© 2025 First Thought Technology. All rights reserved.</p>
      <p style="margin-top: 0.8rem; font-style: italic; opacity: 0.9;">Made with ❤️</p>
    `;
  }

  function renderConfiguredReviewLinks() {
    if (!site.googleReviewLink) return;
    document.querySelectorAll('[data-google-review-link]').forEach(link => {
      link.href = site.googleReviewLink;
    });
  }

  function renderCategoryGrid() {
    const grid = document.querySelector('[data-category-grid]');
    if (!grid) return;

    grid.innerHTML = site.productCategories
      .filter(category => category.href !== 'products.html')
      .map(category => `
        <a class="category-card" href="${localHref(category.href)}">
          <div class="category-card-inner">
            <div class="category-image ${category.className}">
              <i class="${category.icon}"></i>
            </div>
            <div class="category-content">
              <h3 class="category-title">${category.label}</h3>
              <p class="category-description">${category.description}</p>
              <span class="category-link-text">Explore Products →</span>
            </div>
          </div>
        </a>
      `)
      .join('');
  }

  function injectAppMetadata() {
    const head = document.head;
    if (!head) return;

    const entries = [
      ['link', { rel: 'manifest', href: `${prefix}manifest.webmanifest` }],
      ['link', { rel: 'icon', type: 'image/png', href: `${prefix}images/app-icon-192.png` }],
      ['link', { rel: 'apple-touch-icon', href: `${prefix}images/app-icon-192.png` }],
      ['meta', { name: 'theme-color', content: '#2c5f2d' }],
      ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
      ['meta', { name: 'apple-mobile-web-app-title', content: site.brandName }]
    ];

    entries.forEach(([tag, attrs]) => {
      const selector = tag === 'meta'
        ? `${tag}[name="${attrs.name}"]`
        : `${tag}[rel="${attrs.rel}"]`;
      if (head.querySelector(selector)) return;

      const element = document.createElement(tag);
      Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
      head.appendChild(element);
    });
  }

  function injectSeoStructuredData() {
    const pageUrl = window.location.href.split('#')[0];
    const currentTitle = document.querySelector('h1')?.textContent.trim()
      || document.title.split(' - ')[0].trim();
    const isHomePage = !isNested && /(?:^|\/)index\.html$/.test(window.location.pathname) || window.location.pathname.endsWith('/');

    const breadcrumbs = [
      { name: 'Home', item: new URL(localHref('index.html'), document.baseURI).href }
    ];
    if (!isHomePage) {
      breadcrumbs.push({ name: currentTitle, item: pageUrl });
    }

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.item
      }))
    };

    const productButtons = Array.from(document.querySelectorAll('.add-to-cart-btn[data-name]'));
    const products = [];
    const seenNames = new Set();

    productButtons.forEach(button => {
      const name = (button.dataset.name || '').trim();
      if (!name || seenNames.has(name)) return;
      seenNames.add(name);

      const item = button.closest('.product-item');
      const image = button.dataset.image || item?.querySelector('img')?.getAttribute('src');
      const description = item?.querySelector('.product-description')?.textContent.trim();
      const variant = button.dataset.variant || 'default';
      const price = window.VardanPrices?.getPrice?.(name, variant);
      const productSlug = slugify(name);
      if (item && !item.id) item.id = productSlug;
      const product = {
        '@type': 'Product',
        name,
        brand: { '@type': 'Brand', name: site.brandName },
        url: `${pageUrl}#${productSlug}`
      };

      if (description) product.description = description;
      if (image) product.image = new URL(image, document.baseURI).href;
      if (Number(price) > 0) {
        product.offers = {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: Number(price).toFixed(0),
          availability: 'https://schema.org/InStock',
          url: product.url
        };
      }
      products.push(product);
    });

    const schemas = [breadcrumbSchema];
    const siteUrl = (site.siteUrl || pageUrl).replace(/\/$/, '');

    if (!isHomePage) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${siteUrl}/#vardan-naturals`,
        name: site.brandName,
        url: `${siteUrl}/`,
        logo: `${siteUrl}/images/vardan-naturals-logo.png`,
        email: site.contactEmail,
        sameAs: [site.instagramUrl, site.googleReviewLink].filter(Boolean)
      });
    }

    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: site.brandName,
      publisher: { '@id': `${siteUrl}/#vardan-naturals` }
    });

    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: currentTitle,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#vardan-naturals` }
    });

    if (products.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: currentTitle,
        itemListElement: products.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: product
        }))
      });
    }

    schemas.forEach(schema => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });
  }

  function slugify(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectAppMetadata();
    injectSeoStructuredData();
    renderHeader();
    renderFooter();
    renderCategoryGrid();
    renderConfiguredReviewLinks();
  });
})();
