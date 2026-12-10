/**
 * Unified cart.js for Vardan Naturals
 * - Uses centralized prices via getPrice(name, variant) if available (prices.js)
 * - Backwards compatible with older addToCart signature and localStorage key 'vardanCart'
 * - Exposes same functions used across your site: loadCart(), renderCartPage(), addToCart(...)
 * - Auto-binds .add-to-cart-btn buttons and supports data-variant-selector & option[data-price]
 * - Safe: degrades to data-price attributes when centralized pricing is not present
 *
 * Author: ChatGPT (tailored for your project)
 * Last updated: 2025
 */

  // ===============================
  // Configuration
  // ===============================
const STORAGE_KEY = 'vardanCart'; // keep old key for compatibility
const WHATSAPP_NUMBER = '918279823226'; // change if needed

// ===============================
// Internal state
// ===============================
let cart = [];
let appliedCoupon = null; // { code, discountAmount, percent } or null

// ===============================
// Utilities
// ===============================

function showCouponError(message) {
  alert(`Coupon: ${message}`);
}

function buildLocalDate(dateStr, timePart) {
  // dateStr expected: YYYY-MM-DD
  return new Date(`${dateStr}T${timePart}`);
}

function getCouponConfig(code) {
  if (typeof COUPONS === 'undefined' || !COUPONS) return null;
  return COUPONS[code] || null;
}

function validateCouponConfig(coupon) {
  if (!coupon) return { ok: false, reason: 'This coupon code is invalid.' };
  if (!coupon.active) return { ok: false, reason: 'This coupon is not active.' };

  const now = new Date();

  if (coupon.start) {
    const startDate = buildLocalDate(coupon.start, '00:00:00');
    if (now < startDate) return { ok: false, reason: 'This coupon has not started yet.' };
  }

  if (coupon.expiry) {
    const expiryDate = buildLocalDate(coupon.expiry, '23:59:59');
    if (now > expiryDate) return { ok: false, reason: 'This coupon has expired.' };
  }

  // Only supporting percent coupons in the UI
  if (coupon.type !== 'percent' || !coupon.value || isNaN(coupon.value)) {
    return { ok: false, reason: 'This coupon is not configured correctly.' };
  }

  return { ok: true, percent: Number(coupon.value) };
}

/**
 * Parse a price expression like "₹499" or "499" to a number.
 * Returns NaN if it cannot parse.
 */
function parsePriceToNumber(priceText) {
  if (priceText === undefined || priceText === null) return NaN;
  try {
    // Remove all non-digit/decimal characters
    const cleaned = String(priceText).replace(/[^\d.]/g, '');
    return parseFloat(cleaned);
  } catch (e) {
    return NaN;
  }
}

/**
 * Format numeric price to display text (₹ integer, no decimals)
 */
function formatPriceText(n) {
  if (isNaN(n)) return '₹0';
  return `₹${Math.round(n)}`;
}

function formatAdjustmentText(amount) {
  const rounded = Math.round(Number(amount || 0));
  if (rounded === 0) return '₹0';
  return `${rounded > 0 ? '-' : '+'}₹${Math.abs(rounded)}`;
}

function createUnitAddedAt() {
  return new Date().toISOString();
}

function normalizeUnitAddedAt(item, quantity) {
  const existing = Array.isArray(item.unitAddedAt) ? item.unitAddedAt.slice(0, quantity) : [];
  const fallback = item.addedAt || createUnitAddedAt();

  while (existing.length < quantity) {
    existing.push(fallback);
  }

  return existing;
}

function getSiteConfig() {
  return window.VARDAN_SITE || {};
}

function getShippingConfig() {
  const configured = getSiteConfig().shipping || {};
  const fee = Number(configured.fee);
  const freeShippingThreshold = Number(configured.freeShippingThreshold);

  return {
    enabled: configured.enabled !== false,
    fee: Number.isFinite(fee) && fee >= 0 ? Math.round(fee) : 0,
    freeShippingThreshold: Number.isFinite(freeShippingThreshold) && freeShippingThreshold >= 0
      ? Math.round(freeShippingThreshold)
      : 0
  };
}

function calculateShipping(subtotal) {
  const config = getShippingConfig();
  const qualifyingSubtotal = Math.max(0, Number(subtotal) || 0);
  const charged = config.enabled && qualifyingSubtotal < config.freeShippingThreshold;

  return {
    fee: charged ? config.fee : 0,
    threshold: config.freeShippingThreshold,
    free: !charged
  };
}

function formatShippingText(shipping) {
  return shipping.fee > 0 ? `₹${shipping.fee}` : 'Free';
}

function generateOrderId() {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('');
  const timePart = [
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0')
  ].join('');
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VN-${datePart}-${timePart}-${randomPart}`;
}

function buildOrderItems() {
  return cart.map(item => {
    const numericPrice = getCartItemUnitPrice(item);
    const quantity = Number(item.quantity || 0);
    return {
      name: item.name || '',
      variant: item.variant || 'default',
      price: numericPrice,
      priceText: item.priceText || formatPriceText(numericPrice),
      quantity,
      subtotal: Math.round(numericPrice * quantity)
    };
  });
}

function submitOrderToSheet(orderPayload) {
  const sheetUrl = getSiteConfig().orderSheetWebAppUrl;
  if (!sheetUrl) {
    console.info('Order sheet sync skipped: orderSheetWebAppUrl is not configured.');
    return Promise.resolve({ skipped: true });
  }

  return fetch(sheetUrl, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify(orderPayload)
  }).catch(error => {
    console.warn('Order sheet sync failed:', error);
    return { error };
  });
}

function normalizePhoneNumber(phone) {
  return String(phone || '').replace(/[^\d]/g, '').replace(/^91(?=\d{10}$)/, '');
}

function getBundleOffers() {
  if (typeof BUNDLE_OFFERS === 'undefined' || !Array.isArray(BUNDLE_OFFERS)) return [];
  return BUNDLE_OFFERS.filter(offer => {
    const quantity = Number(offer.quantity);
    const price = Number(offer.price);
    return offer && offer.active && offer.category && quantity > 0 && price >= 0;
  });
}

function getProductCategory(categoryKey) {
  if (typeof PRODUCT_CATEGORIES === 'undefined' || !PRODUCT_CATEGORIES) return null;
  return PRODUCT_CATEGORIES[categoryKey] || null;
}

function getCartItemUnitPrice(item) {
  const syncedPrice = safeGetPrice(item.name, item.variant);
  if (syncedPrice !== null) return syncedPrice;

  const parsedPrice = parsePriceToNumber(item.priceText || item.price);
  return isNaN(parsedPrice) ? 0 : parsedPrice;
}

function buildCartUnits(cartItems = cart) {
  const units = [];

  cartItems.forEach((item, itemIndex) => {
    const quantity = Math.max(0, Number(item.quantity || 0));
    const unitPrice = getCartItemUnitPrice(item);

    for (let unitIndex = 0; unitIndex < quantity; unitIndex++) {
      units.push({
        itemIndex,
        unitIndex,
        name: item.name || '',
        variant: item.variant || 'default',
        unitPrice,
        addedAt: item.unitAddedAt?.[unitIndex] || item.addedAt || '',
        consumed: false
      });
    }
  });

  return units.sort((a, b) => {
    const addedAtComparison = String(a.addedAt).localeCompare(String(b.addedAt));
    if (addedAtComparison !== 0) return addedAtComparison;
    if (a.itemIndex !== b.itemIndex) return a.itemIndex - b.itemIndex;
    return a.unitIndex - b.unitIndex;
  });
}

function calculateBundlePricingSummary(cartItems = cart) {
  const units = buildCartUnits(cartItems);
  const regularSubtotal = Math.round(units.reduce((sum, unit) => sum + unit.unitPrice, 0));
  const appliedBundles = [];

  getBundleOffers().forEach(offer => {
    const category = getProductCategory(offer.category);
    if (!category || !Array.isArray(category.products)) return;

    const categoryProducts = new Set(category.products);
    const eligibleUnits = units.filter(unit => !unit.consumed && categoryProducts.has(unit.name));
    const bundleQuantity = Number(offer.quantity);
    const bundlePrice = Number(offer.price);
    const bundleCount = Math.floor(eligibleUnits.length / bundleQuantity);

    for (let bundleIndex = 0; bundleIndex < bundleCount; bundleIndex++) {
      const bundleUnits = eligibleUnits.slice(
        bundleIndex * bundleQuantity,
        (bundleIndex + 1) * bundleQuantity
      );
      const regularTotal = Math.round(bundleUnits.reduce((sum, unit) => sum + unit.unitPrice, 0));

      bundleUnits.forEach(unit => {
        unit.consumed = true;
      });

      appliedBundles.push({
        id: offer.id || `${offer.category}-${bundleQuantity}-for-${bundlePrice}`,
        label: offer.label || `${category.label || offer.category}: ${bundleQuantity} for ${formatPriceText(bundlePrice)}`,
        category: offer.category,
        quantity: bundleQuantity,
        bundlePrice,
        regularTotal,
        savings: regularTotal - bundlePrice,
        items: bundleUnits.map(unit => ({
          name: unit.name,
          variant: unit.variant,
          unitPrice: unit.unitPrice
        }))
      });
    }
  });

  const bundleSavings = Math.round(appliedBundles.reduce((sum, bundle) => sum + bundle.savings, 0));
  const subtotalAfterBundles = Math.max(0, regularSubtotal - bundleSavings);

  return {
    regularSubtotal,
    bundleSavings,
    subtotalAfterBundles,
    appliedBundles
  };
}

/**
 * Safe wrapper around centralized getPrice(name, variant)
 * Expected getPrice to return numeric price or null/undefined if not found.
 */
function safeGetPrice(name, variant) {
  try {
    if (typeof getPrice === 'function') {
      const p = getPrice(name, variant);
      // Accept numbers (including 0). Treat other returns as 'not found'
      if (p === null || p === undefined || isNaN(Number(p))) return null;
      return Number(p);
    }
  } catch (err) {
    console.warn('getPrice() threw error:', err);
  }
  return null;
}

// ===============================
// Storage / Load / Save
// ===============================
function loadCart() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      cart = JSON.parse(saved) || [];
    } catch (err) {
      console.warn('Failed to parse cart from storage, resetting', err);
      cart = [];
    }
  } else {
    cart = [];
  }

  // Ensure items have expected fields (backwards compatible)
  cart = cart.map(item => ({
    name: item.name || '',
    variant: item.variant || (item.variant === '' ? '' : 'default'),
    priceText: item.priceText || item.price || item.priceText || (item.price ? formatPriceText(parsePriceToNumber(item.price)) : '₹0'),
    // also keep numeric price if present as price (legacy)
    price: (item.price && !isNaN(Number(item.price))) ? Number(item.price) : parsePriceToNumber(item.priceText || item.priceText),
    image: item.image || 'images/vardan-naturals-logo.png',
    quantity: Number(item.quantity || 1),
    addedAt: item.addedAt || createUnitAddedAt()
  })).map(item => ({
    ...item,
    unitAddedAt: normalizeUnitAddedAt(item, Number(item.quantity || 1))
  }));

  // Immediately sync prices if centralized pricing exists
  syncCartPrices();

  updateCartCount();
  return cart;
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.warn('Failed to save cart', err);
  }
  updateCartCount();
}

// ===============================
// Price Syncing
// ===============================
/**
 * Replace each item's priceText (and numeric price) with the current price from getPrice()
 * If getPrice returns null, we keep existing priceText
 */
function syncCartPrices() {
  if (typeof getPrice !== 'function') return; // nothing to do

  let updated = false;

  cart = cart.map(item => {
    const currentNumeric = safeGetPrice(item.name, item.variant);
    if (currentNumeric !== null) {
      const newPriceText = formatPriceText(currentNumeric);
      if (item.priceText !== newPriceText) {
        updated = true;
        return {
          ...item,
          priceText: newPriceText,
          price: currentNumeric
        };
      } else {
        // still ensure numeric price is set
        return { ...item, price: currentNumeric };
      }
    }
    return item;
  });

  if (updated) {
    saveCart();
    console.log('✅ Cart prices synced with centralized pricing');
  }
}

// ===============================
// Core Cart Actions
// ===============================

/**
 * Unified addToCart interface to support both:
 *  - addToCart(productName, variant, image, variantSelector)  <-- your new signature
 *  - addToCart(productName, priceText, variant, image)        <-- legacy signature
 *
 * Heuristic:
 *  - If second argument looks like a price ("₹" or digits), treat as legacy price signature.
 *  - Else treat as variant signature.
 */
function addToCart(arg1, arg2, arg3, arg4) {
  // Determine signature
  const productName = String(arg1 || '').trim();

  // Detect legacy pattern: second arg is priceText ("₹499" or numeric string)
  const looksLikePrice = (v) => {
    if (v === undefined || v === null) return false;
    const s = String(v);
    return /[₹\d]/.test(s) && /[₹]/.test(s) || /^\d+(\.\d+)?$/.test(s);
  };

  let variant = '';
  let image = '';
  let priceText = null;
  let numericPrice = null;

  if (looksLikePrice(arg2) && (typeof arg3 === 'string' || arg3 === undefined)) {
    // Legacy: addToCart(name, priceText, variant?, image?)
    priceText = String(arg2);
    variant = arg3 || '';
    image = arg4 || '';
    numericPrice = parsePriceToNumber(priceText);
  } else {
    // New: addToCart(name, variant, image, variantSelector?)
    variant = arg2 || '';
    image = arg3 || '';
    // try centralized price first
    const central = safeGetPrice(productName, variant);
    if (central !== null) {
      numericPrice = central;
      priceText = formatPriceText(central);
    } else {
      // fallback: try to read price from DOM using variantSelector (arg4) or data-price on button
      priceText = null;
      if (typeof arg4 === 'string' && arg4.length) {
        const sel = document.querySelector(arg4);
        if (sel) {
          const opt = sel.options[sel.selectedIndex];
          if (opt) {
            const optPrice = opt.getAttribute('data-price') || opt.dataset.price;
            if (optPrice) {
              priceText = optPrice;
              numericPrice = parsePriceToNumber(priceText);
            }
          }
        }
      }
    }
  }

  // If still no priceText, try centralized again with empty variant
  if (!priceText) {
    const central2 = safeGetPrice(productName, '');
    if (central2 !== null) {
      numericPrice = central2;
      priceText = formatPriceText(central2);
    }
  }

  // As final fallback, set price to 0
  if (!priceText) {
    priceText = '₹0';
    if (numericPrice === null || numericPrice === undefined || isNaN(numericPrice)) numericPrice = 0;
  }

  // Find existing item
  const existing = cart.find(it => it.name === productName && it.variant === variant);
  if (existing) {
    existing.quantity = Number(existing.quantity || 0) + 1;
    existing.priceText = priceText;
    existing.price = numericPrice;
    existing.unitAddedAt = normalizeUnitAddedAt(existing, existing.quantity - 1);
    existing.unitAddedAt.push(createUnitAddedAt());
  } else {
    const addedAt = createUnitAddedAt();
    cart.push({
      name: productName,
      variant: variant,
      priceText: priceText,
      price: numericPrice,
      image: image || 'images/vardan-naturals-logo.png',
      quantity: 1,
      addedAt,
      unitAddedAt: [addedAt]
    });
  }

  saveCart();
  showCartNotification(`✓ ${productName} added to cart!`);
}

/**
 * Remove from cart by index
 */
function removeFromCart(index) {
  if (!Number.isInteger(index) || index < 0 || index >= cart.length) return;
  if (!confirm('Remove this item from cart?')) return;
  cart.splice(index, 1);
  saveCart();
  renderCartPage();
  showCartNotification('Item removed from cart');
}

/**
 * Update quantity for an item and re-render
 */
function updateQuantity(index, change) {
  if (!Number.isInteger(index) || index < 0 || index >= cart.length) return;
  const previousQuantity = Number(cart[index].quantity || 0);
  const nextQuantity = previousQuantity + Number(change || 0);
  cart[index].quantity = nextQuantity;

  if (nextQuantity <= 0) {
    // remove
    cart.splice(index, 1);
  } else if (nextQuantity > previousQuantity) {
    cart[index].unitAddedAt = normalizeUnitAddedAt(cart[index], previousQuantity);
    while (cart[index].unitAddedAt.length < nextQuantity) {
      cart[index].unitAddedAt.push(createUnitAddedAt());
    }
  } else if (nextQuantity < previousQuantity) {
    cart[index].unitAddedAt = normalizeUnitAddedAt(cart[index], previousQuantity).slice(0, nextQuantity);
  }
  saveCart();
  renderCartPage();
}

/**
 * Clear entire cart
 */
function clearCart() {
  if (!confirm('Are you sure you want to clear your entire cart?')) return;
  cart = [];
  saveCart();
  renderCartPage();
  showCartNotification('Cart cleared');
}

// ===============================
// Totals & Display helpers
// ===============================
function calculateTotal() {
  return calculateBundlePricingSummary().subtotalAfterBundles;
}

// Apply coupon to a given subtotal (numeric)
function applyCouponToSubtotal(subtotal) {
  if (!appliedCoupon) return { discount: 0, total: subtotal };
  const discount = Math.round(subtotal * (appliedCoupon.percent / 100));
  return {
    discount,
    total: Math.max(0, subtotal - discount)
  };
}

function updateCartCount() {
  const totalItems = cart.reduce((s, i) => s + Number(i.quantity || 0), 0);
  const els = document.querySelectorAll('#navCartCount, .cart-count, #cartCount');
  els.forEach(el => { if (el) el.textContent = totalItems; });
}

// ===============================
// Render (keeps old renderCartPage API)
// ===============================
function renderCartPage() {
  // Attempt to support either ID names in your site
  const container = document.getElementById('cartItemsContainer') || document.getElementById('cartItems') || document.getElementById('cartItemsContainer');
  const subtotalEl = document.getElementById('subtotal') || document.getElementById('cartSubtotal') || document.getElementById('subtotalAmount');
  const bundleDiscountEl = document.getElementById('bundleDiscountAmount');
  const bundleDiscountRow = document.getElementById('bundleDiscountRow');
  const totalEl = document.getElementById('totalAmount') || document.getElementById('cartTotal') || document.getElementById('cartTotalAmount');
  const shippingEl = document.getElementById('shippingAmount');
  const shippingNoteEl = document.getElementById('shippingThresholdNote');

  if (!container) return;

  // Ensure prices are current
  syncCartPrices();

  if (!cart || cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-state">
        <div class="cart-empty-icon">🛍️</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything to your cart yet.</p>
        <a href="index.html#products" class="shop-now-btn">🌿 Start Shopping</a>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = '₹0';
    if (bundleDiscountEl) bundleDiscountEl.textContent = '₹0';
    if (bundleDiscountRow) bundleDiscountRow.style.display = 'none';
    if (totalEl) totalEl.textContent = '₹0';
    if (shippingEl) shippingEl.textContent = '₹0';
    if (shippingNoteEl) shippingNoteEl.textContent = '';
    // disable checkout button if present
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) checkoutBtn.disabled = true;
    updateCartCount();
    return;
  }

  // Build HTML for items
  const html = cart.map((item, i) => {
    const num = parsePriceToNumber(item.priceText || item.price) || 0;
    const itemTotal = Math.round(num * (Number(item.quantity) || 0));
    return `
      <div class="cart-item">
        <img src="${item.image || 'images/vardan-naturals-logo.png'}" alt="${escapeHtml(item.name)}" class="cart-item-image" onerror="this.src='images/vardan-naturals-logo.png'">
        <div class="cart-item-details">
          <div class="cart-item-name">${escapeHtml(item.name)}</div>
          ${item.variant && item.variant !== 'default' ? `<div class="cart-item-variant">${escapeHtml(item.variant)}</div>` : ''}
          <div class="cart-item-price">${escapeHtml(String(item.priceText || formatPriceText(num)))}</div>
          <div class="cart-item-actions">
            <div class="quantity-control">
              <button class="qty-btn" onclick="updateQuantity(${i}, -1)">−</button>
              <span class="qty-display">${Number(item.quantity)}</span>
              <button class="qty-btn" onclick="updateQuantity(${i}, 1)">+</button>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${i})" title="Remove item">🗑️</button>
          </div>
        </div>
        <div class="cart-item-total" style="font-weight:600; color:#2c5f2d; font-size:1.2rem;">
          ₹${itemTotal.toFixed(0)}
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = html;

  // Update totals
  const pricingSummary = calculateBundlePricingSummary();
  const subtotal = Math.round(pricingSummary.subtotalAfterBundles);
  const { discount, total } = applyCouponToSubtotal(subtotal);
  const shipping = calculateShipping(total);
  const finalTotal = total + shipping.fee;
  const shippingConfig = getShippingConfig();

  if (subtotalEl) subtotalEl.textContent = `₹${pricingSummary.regularSubtotal.toFixed(0)}`;
  if (bundleDiscountEl) bundleDiscountEl.textContent = formatAdjustmentText(pricingSummary.bundleSavings);
  if (bundleDiscountRow) {
    bundleDiscountRow.style.display = pricingSummary.bundleSavings !== 0 ? 'flex' : 'none';
    bundleDiscountRow.title = pricingSummary.appliedBundles.map(bundle => bundle.label).join(', ');
  }
  if (shippingEl) shippingEl.textContent = formatShippingText(shipping);
  if (shippingNoteEl) {
    if (!shippingConfig.enabled || shippingConfig.freeShippingThreshold <= 0) {
      shippingNoteEl.textContent = '';
    } else if (shipping.free) {
      shippingNoteEl.textContent = `Free delivery on orders of ₹${shipping.threshold} or more`;
    } else {
      const remaining = Math.max(0, shipping.threshold - total);
      shippingNoteEl.textContent = `Add ₹${remaining} more for free delivery`;
    }
  }
  if (totalEl) totalEl.textContent = `₹${finalTotal.toFixed(0)}`;

  const discountEl = document.getElementById('discountAmount');
  if (discountEl) discountEl.textContent = `₹${discount.toFixed(0)}`;

  // enable checkout
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) checkoutBtn.disabled = false;

  updateCartCount();
}

// Small helper to avoid XSS in inserted innerHTML segments (product names)
function escapeHtml(str) {
  if (!str && str !== 0) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ===============================
// Checkout (WhatsApp) - uses stored canonical prices (synced)
// ===============================
async function checkoutWhatsApp() {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }

  const addressLine1El = document.getElementById('addressLine1Input');
  const addressLine2El = document.getElementById('addressLine2Input');
  const cityEl = document.getElementById('cityInput');
  const pincodeEl = document.getElementById('pincodeInput');
  const stateEl = document.getElementById('stateInput');
  const customerPhoneEl = document.getElementById('customerPhoneInput');
  const firstNameEl = document.getElementById('firstNameInput');
  const lastNameEl = document.getElementById('lastNameInput');

  const firstName = firstNameEl ? (firstNameEl.value || '').trim() : '';
  const lastName = lastNameEl ? (lastNameEl.value || '').trim() : '';
  const addressLine1 = addressLine1El ? (addressLine1El.value || '').trim() : '';
  const addressLine2 = addressLine2El ? (addressLine2El.value || '').trim() : '';
  const city = cityEl ? (cityEl.value || '').trim() : '';
  const pincode = pincodeEl ? (pincodeEl.value || '').trim() : '';
  const state = stateEl ? (stateEl.value || '').trim() : '';
  const customerPhone = normalizePhoneNumber(customerPhoneEl ? customerPhoneEl.value : '');

  if (!firstName) {
    alert('Please enter your First name.');
    firstNameEl?.focus();
    return;
  }

  if (!lastName) {
    alert('Please enter your Last name.');
    lastNameEl?.focus();
    return;
  }

  if (!/^[6-9]\d{9}$/.test(customerPhone)) {
    alert('Please enter a valid 10-digit mobile number.');
    customerPhoneEl?.focus();
    return;
  }

  if (!addressLine1) {
    alert('Please enter Address line 1.');
    addressLine1El?.focus();
    return;
  }

  if (!city) {
    alert('Please enter City.');
    cityEl?.focus();
    return;
  }

  if (!/^\d{6}$/.test(pincode)) {
    alert('Please enter a valid 6-digit Pincode.');
    pincodeEl?.focus();
    return;
  }

  if (!state) {
    alert('Please select State.');
    stateEl?.focus();
    return;
  }

  const addressParts = [addressLine1];
  if (addressLine2) addressParts.push(addressLine2);
  addressParts.push(`${city}, ${state} - ${pincode}`);
  const address = addressParts.join('\n');

  // Sync prices again before sending
  if (typeof syncCartPrices === "function") {
    syncCartPrices();
  }

  const phoneNumber = getSiteConfig().whatsappNumber || WHATSAPP_NUMBER;

  let message = `🛒 *New Order from Vardan Naturals Website*\n\n`;
  message += `*Customer Details*\n`;
  message += `Name: ${firstName} ${lastName}\n`;
  message += `Phone: ${customerPhone}\n`;
  message += `Address:\n${address}\n\n`;

  cart.forEach((item, index) => {
    const numericPrice = getCartItemUnitPrice(item);
    const subtotal = (numericPrice * item.quantity).toFixed(0);

    message += `${index + 1}. *${item.name}*\n`;

    if (item.variant) {
      message += `   Variant: ${item.variant}\n`;
    }

    message += `   Price: ${item.priceText}\n`;
    message += `   Quantity: ${item.quantity}\n`;
    message += `   Subtotal: ₹${subtotal}\n\n`;
  });

  const pricingSummary = calculateBundlePricingSummary();
  const roundedSubtotal = Math.round(pricingSummary.subtotalAfterBundles);
  const { discount, total: finalTotal } = applyCouponToSubtotal(roundedSubtotal);
  const shipping = calculateShipping(finalTotal);
  const orderTotal = finalTotal + shipping.fee;
  const orderId = generateOrderId();
  const orderItems = buildOrderItems();
  const orderPayload = {
    orderId,
    status: 'WhatsApp checkout started',
    createdAt: new Date().toISOString(),
    source: 'website',
    customerFirstName: firstName,
    customerLastName: lastName,
    customerPhone,
    items: orderItems,
    regularSubtotal: pricingSummary.regularSubtotal,
    bundleSavings: pricingSummary.bundleSavings,
    bundleOffers: pricingSummary.appliedBundles,
    subtotal: roundedSubtotal,
    discount,
    shippingFee: shipping.fee,
    shippingThreshold: shipping.threshold,
    total: Math.round(orderTotal),
    couponCode: appliedCoupon?.code || '',
    address: {
      line1: addressLine1,
      line2: addressLine2,
      city,
      state,
      pincode,
      formatted: address
    }
  };

  submitOrderToSheet(orderPayload);

  message += `───────────────\n`;
  message += `Order ID: *${orderId}*\n`;
  message += `Subtotal: ₹${pricingSummary.regularSubtotal.toFixed(0)}\n`;
  if (pricingSummary.appliedBundles.length > 0) {
    pricingSummary.appliedBundles.forEach(bundle => {
      message += `Bundle Offer (${bundle.label}): ${formatAdjustmentText(bundle.savings)}\n`;
    });
    message += `Subtotal after bundles: ₹${roundedSubtotal.toFixed(0)}\n`;
  }
  if (appliedCoupon && discount > 0) {
    message += `Coupon (${appliedCoupon.code}): -₹${discount.toFixed(0)}\n`;
  }
  message += `Shipping: ${formatShippingText(shipping)}\n`;
  message += `*Total Amount: ₹${orderTotal.toFixed(0)}*\n\n`;
  message += `Please confirm availability and payment details. Thank you! 🙏`;

  const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  window.open(whatsappURL, '_blank');

  setTimeout(() => {
    if (confirm('Order sent! Would you like to clear your cart?')) {
      clearCart();
    }
  }, 1500);
}

// ===============================
// Notifications (single implementation)
// ===============================
function showCartNotification(message) {
  // Remove existing notification if any
  const existing = document.querySelector('.cart-notification');
  if (existing) existing.remove();

  const n = document.createElement('div');
  n.className = 'cart-notification';
  n.textContent = message;
  n.style.cssText = `
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    background: #2c5f2d;
    color: white;
    padding: 1rem 1.6rem;
    border-radius: 50px;
    box-shadow: 0 6px 24px rgba(44,95,45,0.4);
    z-index: 10000;
    animation: slideInRight 0.32s ease;
  `;
  document.body.appendChild(n);

  setTimeout(() => {
    n.style.animation = 'slideOutRight 0.28s ease';
    setTimeout(() => n.remove(), 280);
  }, 2800);
}

// Insert notification animations styles if not present
(function ensureNotificationAnimations() {
  if (document.getElementById('cart-animations')) return;
  const style = document.createElement('style');
  style.id = 'cart-animations';
  style.textContent = `
    @keyframes slideInRight {
      from { transform: translateX(100%); opacity: 0; }
      to   { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
      from { transform: translateX(0); opacity: 1; }
      to   { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

// ===============================
// Add-to-cart bindings & helpers (supports data-* attributes and migration)
// ===============================

/**
 * Handle click for .add-to-cart-btn (reads data-* attributes)
 * Supported attributes:
 * - data-name
 * - data-price (display price text)
 * - data-variant
 * - data-image
 * - data-qty
 * - data-variant-selector (CSS selector for <select>)
 * - data-qty-selector (CSS selector for quantity input)
 */
function handleAddToCartClick(e) {
  const btn = e.currentTarget || e.target || this;
  if (!btn) return;

  // read attributes (prefer dataset)
  let name = (btn.dataset.name || btn.getAttribute('data-name') || '').trim();
  let priceText = (btn.dataset.price || btn.getAttribute('data-price') || '').trim();
  let variant = (btn.dataset.variant || btn.getAttribute('data-variant') || '').trim();
  const image = (btn.dataset.image || btn.getAttribute('data-image') || '').trim();

  // quantity support
  let qty = parseInt(btn.dataset.qty || btn.getAttribute('data-qty') || '1', 10) || 1;
  if (btn.dataset.qtySelector) {
    const qEl = document.querySelector(btn.dataset.qtySelector);
    if (qEl) {
      const parsed = parseInt(qEl.value || qEl.getAttribute('value') || '1', 10);
      if (!isNaN(parsed) && parsed > 0) qty = parsed;
    }
  }

  // variant selector support
  if (btn.dataset.variantSelector) {
    console.log('🔍 Has variant selector:', btn.dataset.variantSelector);
    const sel = document.querySelector(btn.dataset.variantSelector);
    if (sel) {
      const selectedOption = sel.options[sel.selectedIndex];
      const optVal = selectedOption ? (selectedOption.value || selectedOption.text) : '';
      variant = optVal || variant;
      // prefer option[data-price] if present
      const optPrice = selectedOption ? selectedOption.getAttribute('data-price') : null;
      if (optPrice) priceText = optPrice;
    }
  }

  if (!name) {
    console.warn('add-to-cart-btn missing data-name', btn);
    return;
  }

  // If priceText is present and looks like a price, use legacy signature (name, priceText, variant, image)
  for (let i = 0; i < qty; i++) {
    if (priceText) {
      addToCart(name, priceText, variant, image);
    } else {
      addToCart(name, variant, image, btn.dataset.variantSelector || null);
    }
  }
}

/**
 * Attach handlers to .add-to-cart-btn buttons (idempotent)
 */
function initGenericAddToCart(root = document) {
  const buttons = root.querySelectorAll('.add-to-cart-btn');
  buttons.forEach(btn => {
    if (!btn.dataset.bound) {
      btn.addEventListener('click', handleAddToCartClick);
      btn.dataset.bound = 'true';
    }
  });
}

/**
 * Migrate inline onclick="addToCart(...)" to data-* to avoid breaking older markup.
 * This is conservative; if it can't parse it leaves element unchanged.
 */
function migrateInlineAddToCart(root = document) {
  const nodes = root.querySelectorAll('[onclick]');
  const regex = /addToCart\s*\(\s*(['"])(.*?)\1\s*,\s*(['"])(.*?)\3\s*(?:,\s*(['"])(.*?)\5\s*(?:,\s*(['"])(.*?)\7\s*)?)?\)/;

  nodes.forEach(node => {
    const val = node.getAttribute('onclick');
    if (!val) return;
    const m = val.match(regex);
    if (!m) return;
    const productName = m[2] || '';
    const priceText = m[4] || '';
    const variant = m[6] || '';
    const image = m[8] || '';

    try {
      node.dataset.name = productName;
      if (priceText) node.dataset.price = priceText;
      if (variant) node.dataset.variant = variant;
      if (image) node.dataset.image = image;
      // remove onclick to prevent double-run
      node.removeAttribute('onclick');
    } catch (err) {
      console.warn('Failed migrating onclick to data-*', err);
    }
  });
}

// ===============================
// Misc helpers
// ===============================
function setupOutsideClickClose() {
  document.addEventListener('click', function (e) {
    const cartSidebar = document.getElementById('cartSidebar');
    const cartIcon = document.querySelector('.cart-icon-container');
    if (!cartSidebar || !cartIcon) return;
    if (cartSidebar.classList.contains('open') && !cartSidebar.contains(e.target) && !cartIcon.contains(e.target)) {
      cartSidebar.classList.remove('open');
    }
  });
}

// ===============================
// Initialization
// ===============================
function initCartSystem() {
  loadCart();
  // Try to restore coupon from localStorage if present
  try {
    const stored = localStorage.getItem('vardanCoupon');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Basic shape check
      if (parsed && parsed.code) {
        const coupon = getCouponConfig(String(parsed.code).trim().toUpperCase());
        const validation = validateCouponConfig(coupon);
        if (validation.ok) {
          appliedCoupon = { code: parsed.code, percent: validation.percent };
        } else {
          localStorage.removeItem('vardanCoupon');
          appliedCoupon = null;
        }
      }
    }
  } catch (e) {
    console.warn('Failed to restore coupon from storage', e);
  }

  // Wire coupon input to enable/disable Apply button
  const couponInput = document.getElementById('couponCodeInput');
  const couponBtn = document.getElementById('couponApplyBtn');
  if (couponInput && couponBtn) {
    // If we restored a coupon, pre-fill the code
    if (appliedCoupon && appliedCoupon.code) {
      couponInput.value = appliedCoupon.code;
    }

    const updateCouponButtonState = () => {
      const hasValue = (couponInput.value || '').trim().length > 0;
      couponBtn.disabled = !hasValue;
      couponBtn.classList.toggle('disabled', !hasValue);
    };

    couponInput.addEventListener('input', updateCouponButtonState);
    updateCouponButtonState();
  }
  migrateInlineAddToCart(document);
  initGenericAddToCart(document);
  setupOutsideClickClose();

  // Render cart if the cart page is present
  if (document.getElementById('cartItems') || document.getElementById('cartItemsContainer')) {
    renderCartPage();
  }
}

// Auto init on DOMContentLoaded (cart.html already does loadCart(); renderCartPage(); but this is safe)
document.addEventListener('DOMContentLoaded', initCartSystem);

// ===============================
// Debug / Export
// ===============================
window.cartDebug = {
  viewCart: () => console.table(cart),
  syncPrices: syncCartPrices,
  calculateBundlePricingSummary,
  calculateShipping,
  getShippingConfig,
  clearCart,
  getCart: () => cart,
  saveCart
};

// Also expose functions to global scope so inline handlers (onclick) keep working
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.clearCart = clearCart;
window.loadCart = loadCart;
window.renderCartPage = renderCartPage;
window.checkoutWhatsApp = checkoutWhatsApp;
window.updateCartCount = updateCartCount;

// ===============================
// Coupon API (global for inline handlers)
// ===============================

function applyCoupon() {
  const input = document.getElementById('couponCodeInput');
  if (!input) {
    return;
  }

  const rawCode = (input.value || '').trim().toUpperCase();
  if (!rawCode) {
    return;
  }

  const coupon = getCouponConfig(rawCode);
  const validation = validateCouponConfig(coupon);
  if (!validation.ok) {
    showCouponError(validation.reason);
    appliedCoupon = null;
    try { localStorage.removeItem('vardanCoupon'); } catch (e) { /* ignore */ }
    renderCartPage();
    return;
  }

  appliedCoupon = { code: rawCode, percent: validation.percent };

  try {
    localStorage.setItem('vardanCoupon', JSON.stringify(appliedCoupon));
  } catch (e) {
    console.warn('Failed to persist coupon', e);
  }

  showCartNotification(`Coupon ${rawCode} applied successfully.`);
  renderCartPage();
}

console.log('🛒 Unified cart.js loaded — centralized price support enabled if prices.js provides getPrice()');
