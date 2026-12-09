/**
 * Vardan Naturals - Centralized Price Configuration
 * All product prices in ONE place for easy management
 * Last Updated: 2025
 */

  // ============================================================================
  // PRODUCT PRICES DATABASE
  // ============================================================================

const PRODUCT_PRICES = {

  // ========================================
// BATH AND BODY Rituals
// ========================================

"Oudh Kesar Elixir": {
  "300ml": 599
},

"Lemon Zest": {
  "250ml": 299
},

"Lavender Bloom": {
  "250ml": 299
},

"Butter Bloom": {
  "60g": 499
},

  // ========================================
// CURATED RITUALS
// ========================================

"The Deep Relief Ritual": {
  "default": 1049
},

"The Radiance Ritual": {
  "default": 1999
},

"The Abhyanga Ritual Box": {
  "default": 2199
},

"The Glow & Nourish Ritual": {
  "default": 1249
},

"The Weekend Reset Ritual": {
  "default": 1399
},

"The Everyday Kit": {
  "default": 1149
},
    // ========================================
    // SOAPS
    // ========================================
    "Shea Butter Soap": {
      "100g": 199
    },
    "Triphala Charcoal Soap": {
      "100g": 199
    },
    "Citrus Loofah Soap": {
      "100g": 199
    },
    "Goat Milk Soap": {
      "100g": 199
    },
    "Chandan Glow Soap": {
      "100g": 199
    },
    "Aqua Bliss Soap": {
      "100g": 199
     },

    // ========================================
    // Bath Salts
    // ========================================
    "Rose Indulgence": {
      "200g": 299,
      "400g": 499
    },
    "Lavender Calm": {
      "200g": 299,
      "400g": 499
    },
    "Green Apple Fresh": {
      "200g": 299,
      "400g": 499
    },
    "Citrus Bliss": {
      "200g": 299,
      "400g": 499
    },

    // ========================================
    // BODY & HAND WASH
    // ========================================
    "Body Wash": {
      "default": 0
    },
    "Hand Wash Variant 1": {
      "default": 0
    },
    "Hand Wash Variant 2": {
      "default": 0
    },

    // ========================================
    // BODY WELLNESS OILS
    // ========================================
    "Mahanarayana Tailam": {
      "100ml": 449,
      "200ml": 799
    },
    "Dashmool Tailam": {
      "100ml": 449,
      "200ml": 799
    },
    "Abhyangam Tailam": {
      "100ml": 449,
      "200ml": 799
    },

    // ========================================
    // HAIR CARE
    // ========================================
    "Keshamrit Hair Oil": {
      "100ml": 499
    },
    "Anti-Dandruff Hair Oil": {
      "100ml": 499
    },

    // ========================================
    // SKIN CARE
    // ========================================
    "Kumkumadi Tailam": {
      "30ml": 699
    },
    "Cocoa Butter Moisturiser": {
      "100ml": 449
    },
    "Rosemary Hydrosol": {
      "100ml": 449
    },
    "Triphala Charcoal Face Wash": {
      "100ml": 499
    },
    "Aloe Vera-Neem-Tea Tree Face Wash": {
      "100ml": 499
    },
    "Aloe Vera Gel": {
      "50g": 249
    },
    "Suvarna Glow": {
      "35ml": 799
    },
    "Citrus Blast Face Wash": {
      "100ml": 499
    },

    // ========================================
    // HERBAL TEA
    // ========================================
    "Hibiscus Tea": {
      "10g": 99,
      "20g": 179
    },
    "Chamomile Tea": {
      "10g": 149,
      "20g": 259
    },
    "Lemongrass Tea": {
      "15g": 89,
      "30g": 159
    },
    "Blue Pea Tea": {
      "10g": 179,
      "20g": 299
    },

  
    // ========================================
    // WELLNESS & SPECIALTY CARE
    // ========================================
    "Belly Bliss Roll-On": {
      "10ml": 399
    },
    "Tranquil Roll-On": {
      "10ml": 399
    },
    "Crack Cream": {
      "30g": 299
    },
    "Rapid Relief Balm": {
      "30g": 299
    },
    "Rose Lip Balm": {
      "15g": 249
    },
    "Green Apple Bliss Balm": {
      "15g": 249
    },
    "Chocolate Lip Balm": {
      "15g": 249
    },
    "Citrus Bliss Wardrobe Sachet": {
      "100g": 349
    },
    "Lavender Calm Wardrobe Sachet": {
      "100g": 349
    },

    // ========================================
    // SUDHIRAM COLLECTION
    // ========================================
    "Sudhiram Moola": {
      "default": 499
    },
    "Sudhiram Rasika": {
      "default": 499
    },
    "Sudhiram Tejas": {
      "default": 499
    },
    "Sudhiram Prema": {
      "default": 499
    },
    "Sudhiram Vani": {
      "default": 499
    },
    "Sudhiram Dhrishti": {
      "default": 499
    },
    "Sudhiram Shanti": {
      "default": 499
    },
    "Solid Perfume Variant 1": {
      "default": 0
    },
    "Solid Perfume Variant 2": {
      "default": 0
    },
    "Complete 7 Chakra Roll-On Set": {
      "default": 0
    },

    // ========================================
    // WELLNESS TOOLS
    // ========================================
    "Pain Relief Ayurvedic Massage Potli": {
      "default": 299
    },
    "Kansa Wand": {
      "default": 699
    },
    "Double Sided Kansa Wand": {
      "default": 999
    }
  };

// ============================================================================
// GLOBAL SALE CONFIGURATION (Holi sale - 10% off sitewide)
// ============================================================================

const GLOBAL_SALE = {
  enabled: false, // Turn Holi sale on/off
  percent: 10,
  name: 'Holi Sale',
  description: '10% off sitewide + free gift with every order'
};

// ============================================================================
// PRODUCT CATEGORY GROUPS (used by cart bundle offers)
// ============================================================================

const PRODUCT_CATEGORIES = {
  soaps: {
    label: 'Artisan Soaps',
    products: [
      'Shea Butter Soap',
      'Triphala Charcoal Soap',
      'Citrus Loofah Soap',
      'Goat Milk Soap',
      'Chandan Glow Soap',
      'Aqua Bliss Soap'
    ]
  }
};

// ============================================================================
// BUNDLE OFFER CONFIGURATION
// ============================================================================

const BUNDLE_OFFERS = [
  {
    id: 'soaps-5-for-799',
    active: true,
    category: 'soaps',
    quantity: 5,
    price: 799,
    label: 'Buy any 5 soaps for ₹799',
    href: 'products/soaps.html'
  }
];

// ============================================================================
// COUPON CONFIGURATION
// ============================================================================

// Define all coupons in one place
// start/expiry should be ISO date strings (YYYY-MM-DD) in local time
const COUPONS = {
  // Example: 10% off, valid till 31 March 2026
  NITIKA15: {
    type: 'percent',
    value: 15,
    expiry: '2026-07-07',
    start: '2026-06-06',
    active: false,
    description: '15% off on your order'
  },
  SUPERWOMAN15: {
    type: 'percent',
    value: 15,
    start: '2026-04-01',
    expiry: '2026-12-31',
    active: false,
    description: '15% off on your order on account of International Women\'s Day'
  },
  SHUBH10: {
    type: 'percent',
    value: 10,
    start: '2026-10-11',
    expiry: '2026-10-21',
    active: false,
    description: '10% off on your order for Navratri'
  },
  VNFF10: {
    type: 'percent',
    value: 10,
    expiry: '2029-12-31',
    active: true,
    description: '10% off for friends and family'
  }
};

// ============================================================================
// SALE CONFIGURATION (used by price loader & badges)
// ============================================================================

const SALE_CONFIG = {
  enabled: GLOBAL_SALE.enabled,
  saleProducts: {}
};

// Build sale prices dynamically for all products when a global sale is active
if (GLOBAL_SALE.enabled) {
  Object.entries(PRODUCT_PRICES).forEach(([productName, variants]) => {
    SALE_CONFIG.saleProducts[productName] = {};
    Object.entries(variants).forEach(([variant, basePrice]) => {
      const discounted = Math.round(basePrice * (1 - GLOBAL_SALE.percent / 100));
      SALE_CONFIG.saleProducts[productName][variant] = discounted;
    });
  });
}

// ============================================================================
// LOW STOCK CONFIGURATION
// ============================================================================

const LOW_STOCK_CONFIG = {
  enabled: false,  // Set to true to show low stock badges
  lowStockProducts: {
    // Add products that are running low in stock
    // You can specify by variant or use "all" for all variants
    "Triphala Charcoal Soap": {
      "100g": true   // This variant is low in stock
    },
    "Lavender Calm": {
      "all": true  // All variants are low in stock
    },
    "Keshamrit Hair Oil": {
      "100ml": true
    },
    "Rose Lip Balm": {
      "15g": true
    }
  }
};

/**
 * Check if a product variant is low in stock
 * @param {string} productName - Name of the product
 * @param {string} variant - Variant (e.g., "100g", "10ml")
 * @returns {boolean} - True if product is low in stock
 */
function isLowStock(productName, variant = null) {
  if (!LOW_STOCK_CONFIG.enabled) return false;
  if (!LOW_STOCK_CONFIG.lowStockProducts[productName]) return false;

  const productStock = LOW_STOCK_CONFIG.lowStockProducts[productName];

  // Check if all variants are marked low
  if (productStock.all === true) return true;

  // Check specific variant
  if (variant && productStock[variant] === true) return true;

  // If no variant specified, check if any variant is low
  if (!variant) {
    return Object.values(productStock).some(val => val === true);
  }

  return false;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get price for a specific product and variant
 * @param {string} productName - Name of the product
 * @param {string} variant - Variant (e.g., "100g", "10ml")
 * @returns {number|null} - Price as number or null if not found
 */
function getPrice(productName, variant = null) {
  // Check if product exists
  if (!PRODUCT_PRICES[productName]) {
    console.warn(`Product not found: ${productName}`);
    return null;
  }

  const product = PRODUCT_PRICES[productName];

  // Check for sale price first if sales are enabled
  if (SALE_CONFIG.enabled && SALE_CONFIG.saleProducts[productName]) {
    const saleProduct = SALE_CONFIG.saleProducts[productName];
    if (variant && saleProduct[variant]) {
      return saleProduct[variant];
    }
  }

  // Get regular price
  if (variant) {
    if (product[variant] !== undefined) {
      return product[variant];
    } else {
      console.warn(`Variant not found: ${productName} - ${variant}`);
      return null;
    }
  }

  // If no variant specified, return first available variant price
  const firstVariant = Object.keys(product)[0];
  return product[firstVariant];
}

/**
 * Get formatted price with currency symbol
 * @param {string} productName - Name of the product
 * @param {string} variant - Variant (e.g., "100g", "10ml")
 * @returns {string|null} - Formatted price (e.g., "₹249") or null
 */
function getFormattedPrice(productName, variant = null) {
  const price = getPrice(productName, variant);
  return price !== null ? `₹${price}` : null;
}

/**
 * Get all variants and prices for a product
 * @param {string} productName - Name of the product
 * @returns {object|null} - Object with variants as keys and prices as values
 */
function getProductVariants(productName) {
  if (!PRODUCT_PRICES[productName]) {
    console.warn(`Product not found: ${productName}`);
    return null;
  }

  // ALWAYS return regular prices - sale logic is handled elsewhere
  return PRODUCT_PRICES[productName];
}

/**
 * Format price display for products with multiple variants
 * @param {string} productName - Name of the product
 * @returns {string} - Formatted display (e.g., "₹249 (100g) | ₹170 (55g)")
 */
function formatPriceDisplay(productName) {
  const variants = getProductVariants(productName);
  if (!variants) return '';

  const entries = Object.entries(variants);

  if (entries.length === 1) {
    const [variant, price] = entries[0];
    // Handle 'default' variant specially
    if (variant === 'default') {
      return `₹${price}`;
    }
    return `₹${price} (${variant})`;
  }

  return entries.map(([variant, price]) => `₹${price} (${variant})`).join(' | ');
}

/**
 * Check if a product is on sale
 * @param {string} productName - Name of the product
 * @returns {boolean} - True if product is on sale
 */
function isOnSale(productName) {
  return SALE_CONFIG.enabled &&
    SALE_CONFIG.saleProducts.hasOwnProperty(productName);
}

/**
 * Get sale discount percentage
 * @param {string} productName - Name of the product
 * @param {string} variant - Variant
 * @returns {number|null} - Discount percentage or null
 */
function getSaleDiscount(productName, variant) {
  if (!isOnSale(productName)) return null;

  const regularPrice = PRODUCT_PRICES[productName]?.[variant];
  const salePrice = SALE_CONFIG.saleProducts[productName]?.[variant];

  if (!regularPrice || !salePrice) return null;

  const discount = ((regularPrice - salePrice) / regularPrice) * 100;
  return Math.round(discount);
}

/**
 * Get all products (for admin/management purposes)
 * @returns {object} - All products with prices
 */
function getAllProducts() {
  return PRODUCT_PRICES;
}

/**
 * Search products by name (fuzzy search)
 * @param {string} searchTerm - Search term
 * @returns {array} - Array of matching product names
 */
function searchProducts(searchTerm) {
  const term = searchTerm.toLowerCase();
  return Object.keys(PRODUCT_PRICES).filter(name =>
    name.toLowerCase().includes(term)
  );
}

// ============================================================================
// EXPORT FOR USE (Browser global)
// ============================================================================

// Make functions available globally
window.VardanPrices = {
  getPrice,
  getFormattedPrice,
  getProductVariants,
  formatPriceDisplay,
  isOnSale,
  getSaleDiscount,
  getAllProducts,
  searchProducts,
  // Direct access to config (read-only in production)
  PRODUCT_PRICES,
  PRODUCT_CATEGORIES,
  BUNDLE_OFFERS,
  SALE_CONFIG,
  GLOBAL_SALE
};


// Also keep functions in global scope for backward compatibility
window.getPrice = getPrice;
window.getFormattedPrice = getFormattedPrice;
window.getProductVariants = getProductVariants;
window.formatPriceDisplay = formatPriceDisplay;

// ============================================================================
// CONSOLE INFO (for developers)
// ============================================================================

console.log('💰 Vardan Naturals Price System Loaded');
console.log(`📦 Total Products: ${Object.keys(PRODUCT_PRICES).length}`);
console.log('🔧 Use VardanPrices.getPrice(productName, variant) to get prices');
if (SALE_CONFIG.enabled) {
  console.log('🎉 SALE MODE ACTIVE');
}
