// Renders shared site chrome from js/site-config.js.
(function () {
  const site = window.VARDAN_SITE;
  if (!site) return;

  const isNested = window.location.pathname.includes('/products/');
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
          <div class="site-search-results" role="listbox" aria-label="Product search results"></div>
        </div>
        <ul class="nav-links">
          <li><a href="${localHref('index.html#home')}">Home</a></li>
          <li class="dropdown">
            <a href="${localHref('products.html')}" class="dropdown-toggle">Products ▾</a>
            <div class="dropdown-content">${categoryLinks}</div>
          </li>
          <li><a href="${localHref('index.html#about')}">About</a></li>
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
    const prices = window.VardanPrices && window.VardanPrices.PRODUCT_PRICES;
    if (!form || !input || !results || !prices) return;
    results.hidden = true;

    const catalog = Object.keys(prices)
      .map(name => ({ name, href: localHref(site.productCategoryMap[name] || 'products.html') }))
      .sort((a, b) => a.name.localeCompare(b.name));

    function findMatches(term) {
      const normalizedTerm = term.trim().toLowerCase();
      if (!normalizedTerm) return [];
      return catalog.filter(product => product.name.toLowerCase().includes(normalizedTerm)).slice(0, 6);
    }

    function renderResults(matches, term) {
      if (!term.trim()) {
        results.innerHTML = '';
        results.hidden = true;
        return;
      }

      results.innerHTML = matches.length
        ? matches.map(product => `<a href="${product.href}" role="option"><i class="fas fa-leaf" aria-hidden="true"></i><span>${product.name}</span></a>`).join('')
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

  document.addEventListener('DOMContentLoaded', () => {
    injectAppMetadata();
    renderHeader();
    renderFooter();
    renderCategoryGrid();
    renderConfiguredReviewLinks();
  });
})();
