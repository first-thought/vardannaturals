// Central site configuration used by layout, category navigation, and checkout.
window.VARDAN_SITE = {
  brandName: 'Vardan Naturals',
  tagline: 'from nature, with care',
  siteUrl: 'https://vardannaturals.in',
  instagramUrl: 'https://instagram.com/vardannaturals',
  contactEmail: 'vardannaturals@gmail.com',
  guideHref: 'guides.html',
  whatsappNumber: '918077775729',
  shipping: {
    enabled: true,
    fee: 99,
    freeShippingThreshold: 799
  },
  googleReviewLink: 'https://g.page/r/CQTfhKiy3_qdEAE/review',
  // Paste the deployed Google Apps Script Web App URL here to enable sheet logging.
  orderSheetWebAppUrl: 'https://script.google.com/macros/s/AKfycbzMxkwSxYnWwF_tYS7T3rUF1ByKDjOYR6nN2F1zdVi8Sghi8FtGZ2a4gjr50ZRU-2o1/exec',
  navItems: [
    { label: 'Home', href: 'index.html#home' },
    { label: 'About', href: 'index.html#about' },
    { label: 'Contact', href: 'index.html#contact' },
    { label: 'Cart', href: 'cart.html', cart: true }
  ],
  productCategories: [
    {
      label: 'All Categories',
      href: 'products.html',
      description: 'Browse the full Vardan Naturals collection',
      icon: 'fas fa-border-all',
      className: 'all-products'
    },
    {
      label: 'Curated Combos',
      href: 'products/combos.html',
      description: 'Curated bundles, gift sets and special-value self-care pairings',
      icon: 'fas fa-gift',
      className: 'combos'
    },
    {
      label: 'Sudhiram Collection',
      href: 'products/sudhiram.html',
      description: 'Aromatic chakra roll-ons for mindful fragrance rituals',
      icon: 'fas fa-om',
      className: 'sudhiram'
    },
    {
      label: 'Bath & Body Rituals',
      href: 'products/body-hand-wash.html',
      description: 'Body wash, hand wash and nourishing body-care essentials',
      icon: 'fas fa-pump-soap',
      className: 'body-hand-wash'
    },
    {
      label: 'Body Wellness Oils',
      href: 'products/body-wellness-oils.html',
      description: 'Ayurvedic massage oils for joint pain and muscle stiffness',
      icon: 'fas fa-spa',
      className: 'pain-relief'
    },
    {
      label: 'Hair Care Excellence',
      href: 'products/hair-care.html',
      description: 'Natural hair oils for healthy, shiny, and strong hair',
      icon: 'fas fa-wind',
      className: 'hair-care'
    },
    {
      label: 'Face & Skin Care',
      href: 'products/skin-care.html',
      description: 'Face oils, serums, scrubs, cleansers and moisturising care',
      icon: 'fas fa-star',
      className: 'skin-care'
    },
    {
      label: 'Artisan Soaps',
      href: 'products/soaps.html',
      description: 'Handcrafted soaps with natural ingredients',
      icon: 'fas fa-hand-sparkles',
      className: 'soaps'
    },
    {
      label: 'Bath Salts',
      href: 'products/bath-salts.html',
      description: 'Therapeutic bath salts for relaxation and skin nourishment',
      icon: 'fas fa-bath',
      className: 'bath-salts'
    },
    {
      label: 'Everyday Wellness Care',
      href: 'products/wellness.html',
      description: 'Roll-ons, balms, lip care, foot care and aromatic sachets',
      icon: 'fas fa-heart',
      className: 'wellness'
    },
    {
      label: 'Herbal Tea Collection',
      href: 'products/herbal-tea.html',
      description: 'Wellness teas for digestion, immunity, and relaxation',
      icon: 'fas fa-mug-hot',
      className: 'herbal-tea'
    },
    {
      label: 'Wellness Tools',
      href: 'products/tools.html',
      description: 'Traditional wellness tools for Ayurvedic practices',
      icon: 'fas fa-toolbox',
      className: 'tools'
    }
  ],
  // Keep product discovery in one place so a new product only needs one category mapping.
  productCategoryMap: {
    'Oudh Kesar Elixir': 'products/body-hand-wash.html',
    'Lemon Zest': 'products/body-hand-wash.html',
    'Lavender Bloom': 'products/body-hand-wash.html',
    'Butter Bloom': 'products/body-hand-wash.html',
    'The Deep Relief Ritual': 'products/combos.html',
    'The Radiance Ritual': 'products/combos.html',
    'The Abhyanga Ritual Box': 'products/combos.html',
    'The Glow & Nourish Ritual': 'products/combos.html',
    'The Weekend Reset Ritual': 'products/combos.html',
    'The Everyday Kit': 'products/combos.html',
    'Shea Butter Soap': 'products/soaps.html',
    'Triphala Charcoal Soap': 'products/soaps.html',
    'Citrus Loofah Soap': 'products/soaps.html',
    'Goat Milk Soap': 'products/soaps.html',
    'Chandan Glow Soap': 'products/soaps.html',
    'Aqua Bliss Soap': 'products/soaps.html',
    'Rose Indulgence': 'products/bath-salts.html',
    'Lavender Calm': 'products/bath-salts.html',
    'Green Apple Fresh': 'products/bath-salts.html',
    'Citrus Bliss': 'products/bath-salts.html',
    'Mahanarayana Tailam': 'products/body-wellness-oils.html',
    'Dashmool Tailam': 'products/body-wellness-oils.html',
    'Abhyangam Tailam': 'products/body-wellness-oils.html',
    'Keshamrit Hair Oil': 'products/hair-care.html',
    'Anti-Dandruff Hair Oil': 'products/hair-care.html',
    'Kumkumadi Tailam': 'products/skin-care.html',
    'Cocoa Butter Moisturiser': 'products/skin-care.html',
    'Suvarna Glow': 'products/skin-care.html',
    'Face Serum': 'products/skin-care.html',
    'Face Scrub': 'products/skin-care.html',
    'Rosemary Hydrosol': 'products/skin-care.html',
    'Triphala Charcoal Face Wash': 'products/skin-care.html',
    'Aloe Vera-Neem-Tea Tree Face Wash': 'products/skin-care.html',
    'Citrus Blast Face Wash': 'products/skin-care.html',
    'Aloe Vera Gel': 'products/skin-care.html',
    'Belly Bliss Roll-On': 'products/wellness.html',
    'Tranquil Roll-On': 'products/wellness.html',
    'Crack Cream': 'products/wellness.html',
    'Rapid Relief Balm': 'products/wellness.html',
    'Rose Lip Balm': 'products/wellness.html',
    'Green Apple Bliss Balm': 'products/wellness.html',
    'Chocolate Lip Balm': 'products/wellness.html',
    'Foot Butter': 'products/wellness.html',
    'Citrus Bliss Wardrobe Sachet': 'products/wellness.html',
    'Lavender Calm Wardrobe Sachet': 'products/wellness.html',
    'Sudhiram Moola': 'products/sudhiram.html',
    'Sudhiram Rasika': 'products/sudhiram.html',
    'Sudhiram Tejas': 'products/sudhiram.html',
    'Sudhiram Prema': 'products/sudhiram.html',
    'Sudhiram Vani': 'products/sudhiram.html',
    'Sudhiram Dhrishti': 'products/sudhiram.html',
    'Sudhiram Shanti': 'products/sudhiram.html',
    'Solid Perfume Variant 1': 'products/sudhiram.html',
    'Solid Perfume Variant 2': 'products/sudhiram.html',
    'Complete 7 Chakra Roll-On Set': 'products/sudhiram.html',
    'Hibiscus Tea': 'products/herbal-tea.html',
    'Chamomile Tea': 'products/herbal-tea.html',
    'Lemongrass Tea': 'products/herbal-tea.html',
    'Blue Pea Tea': 'products/herbal-tea.html',
    'Pain Relief Ayurvedic Massage Potli': 'products/tools.html',
    'Kansa Wand': 'products/tools.html',
    'Double Sided Kansa Wand': 'products/tools.html'
  },
  productSearchAliases: {
    'Butter Bloom': ['body butter', 'body moisturiser', 'body moisturizer', 'dry skin body care'],
    'Oudh Kesar Elixir': ['body wash', 'ayurvedic body wash', 'natural body cleanser'],
    'Lemon Zest': ['hand wash', 'lemon hand wash'],
    'Lavender Bloom': ['hand wash', 'lavender hand wash'],
    'Cocoa Butter Moisturiser': ['face moisturiser', 'face moisturizer', 'skin moisturizer', 'skin moisturiser'],
    'Suvarna Glow': ['face serum', 'facial serum', 'glow serum', 'serum for face'],
    'Citrus Blast Face Wash': ['face wash', 'facial cleanser', 'face cleanser', 'natural face cleanser'],
    'Triphala Charcoal Face Wash': ['charcoal face wash', 'charcoal cleanser'],
    'Aloe Vera-Neem-Tea Tree Face Wash': ['neem face wash', 'tea tree face wash', 'herbal face wash'],
    'Face Scrub': ['facial scrub', 'face exfoliator', 'skin scrub'],
    'Rose Lip Balm': ['lip balm', 'natural lip balm'],
    'Chocolate Lip Balm': ['chocolate lip balm', 'lip balm'],
    'Foot Butter': ['foot cream', 'foot moisturiser', 'foot moisturizer', 'dry feet care'],
    'Sudhiram Moola': ['root chakra', 'chakra roll on', 'chakra roll-on'],
    'Complete 7 Chakra Roll-On Set': ['seven chakra set', '7 chakra set', 'chakra gift set'],
    'Solid Perfume Variant 1': ['solid perfume', 'pocket perfume'],
    'Solid Perfume Variant 2': ['solid perfume', 'pocket perfume']
  },
  categorySearchAliases: [
    { label: 'Bath & Body Rituals', href: 'products/body-hand-wash.html', terms: ['bath', 'body care', 'body butter', 'body wash', 'hand wash'] },
    { label: 'Face & Skin Care', href: 'products/skin-care.html', terms: ['face', 'facial', 'skin care', 'skincare', 'serum', 'scrub', 'cleanser', 'moisturizer', 'moisturiser'] },
    { label: 'Artisan Soaps', href: 'products/soaps.html', terms: ['soap', 'soaps', 'natural soap', 'handmade soap'] },
    { label: 'Body Wellness Oils', href: 'products/body-wellness-oils.html', terms: ['massage oil', 'body oil', 'ayurvedic oil', 'joint pain oil'] },
    { label: 'Hair Care Excellence', href: 'products/hair-care.html', terms: ['hair', 'hair oil', 'hair fall', 'dandruff', 'scalp'] },
    { label: 'Everyday Wellness Care', href: 'products/wellness.html', terms: ['balm', 'lip balm', 'foot care', 'foot butter', 'roll on', 'roll-on', 'sachet'] },
    { label: 'Sudhiram Collection', href: 'products/sudhiram.html', terms: ['chakra', 'chakra roll on', 'solid perfume', 'perfume'] },
    { label: 'Curated Combos', href: 'products/combos.html', terms: ['combo', 'combos', 'gift set', 'gift', 'bundle'] },
    { label: 'Bath Salts', href: 'products/bath-salts.html', terms: ['bath salt', 'epsom salt', 'himalayan salt'] },
    { label: 'Herbal Tea Collection', href: 'products/herbal-tea.html', terms: ['tea', 'herbal tea', 'chamomile', 'hibiscus', 'lemongrass'] },
    { label: 'Wellness Tools', href: 'products/tools.html', terms: ['kansa', 'massage tool', 'massage potli', 'wellness tool'] }
  ]
};
