/**
 * HUSSNAIN. (Hussnain Premium Furniture) — Store Engine & Configuration
 * Minimal Pakistani Solid-Wood & Contemporary Furniture Store
 */

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function sanitizeAssetUrl(url, fallback = 'assets/images/prod-sofa-walnut.webp') {
  if (url === null || url === undefined) return fallback;
  const trimmed = String(url).trim();
  if (!trimmed) return fallback;
  // Allow only safe relative asset paths, https://, http://, or raster data:image URIs (block javascript:, vbscript:, data:image/svg+xml)
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(trimmed)) return trimmed;
  if (/^(https?:\/\/|\/?assets\/|\.\.\/assets\/)/i.test(trimmed)) return trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  return fallback;
}

function sanitizeHttpsUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(String(url).trim());
    if (u.protocol !== 'https:') return '';
    return u.origin + u.pathname.replace(/\/+$/, '');
  } catch (e) {
    return '';
  }
}

window.escapeHtml = escapeHtml;
window.sanitizeAssetUrl = sanitizeAssetUrl;
window.sanitizeHttpsUrl = sanitizeHttpsUrl;

const HPF_CONFIG = {
  brand: {
    name: 'HUSSNAIN.',
    fullName: 'Hussnain Premium Furniture',
    tagline: 'SOLID PAKISTANI WOOD. CLEAN MODERN DESIGN.',
    email: 'info@hussnainpremiumfurniture.store',
    phone: '0312-6641104',
    displayPhone: '0312-6641104',
    address: 'Wah Cantt, Punjab, Pakistan',
    established: '2026',
    instagram: 'https://www.instagram.com/hussnainpremiumfurniture',
  },
  whatsapp: {
    number: '923126641104',
    defaultMessage: 'Hello Hussnain Premium Furniture! I would like to ask about your solid-wood furniture.',
  },
  cod: {
    label: 'Cash on Delivery (COD)',
    instructions: 'Pay cash at your door on delivery, or pay by bank transfer for custom orders.',
  },
  delivery: {
    standard: { label: 'Standard Nationwide Freight (5–7 Days)', price: 2500 },
    cost: 2500,
    freeThreshold: 75000,
  },
  currency: {
    code: 'PKR',
    symbol: 'Rs.',
  },
  // Paste your Supabase Project URL and public anon key here so orders from all customer devices sync to Admin.
  supabase: {
    url: '',
    anonKey: '',
  },
  categories: [
    {
      id: 'sofas',
      label: 'Sofas & Loungers',
      shortLabel: 'Sofas',
      icon: 'fa-couch',
      desc: 'Solid walnut and hardwood sofas with soft, breathable bouclé and linen fabric.',
      image: 'assets/images/prod-sofa-walnut.webp',
    },
    {
      id: 'dining',
      label: 'Dining Tables & Consoles',
      shortLabel: 'Dining',
      icon: 'fa-utensils',
      desc: 'Properly dried solid sheesham dining sets and travertine coffee tables made for family meals.',
      image: 'assets/images/prod-dining-sheesham.webp',
    },
    {
      id: 'chairs',
      label: 'Chairs & Stools',
      shortLabel: 'Chairs',
      icon: 'fa-chair',
      desc: 'Comfortable lounge chairs, hand-woven cane armchairs, and solid teak counter stools.',
      image: 'assets/images/hero-chair.webp',
    },
    {
      id: 'beds',
      label: 'Bedroom & Storage',
      shortLabel: 'Bedroom',
      icon: 'fa-bed',
      desc: 'Low-profile solid wood platform beds and fluted oak sideboards with soft-close doors.',
      image: 'assets/images/prod-bed-chiniot.webp',
    },
    {
      id: 'lighting',
      label: 'Lighting & Decor',
      shortLabel: 'Lighting',
      icon: 'fa-lightbulb',
      desc: 'Warm brushed brass and bentwood lamps to brighten up your living room or bedroom.',
      image: 'assets/images/prod-lamp-brass.webp',
    },
  ],
};

// Backwards-compatible alias for any page referencing RM_CONFIG
const RM_CONFIG = HPF_CONFIG;

// ── DYNAMIC STORE SETTINGS (LOADED FROM ADMIN SETTINGS) ──
try {
  const rawSettings = localStorage.getItem('hpf_store_settings') || localStorage.getItem('revmoto_store_settings') || '{}';
  const dynamicSettings = JSON.parse(rawSettings);
  if (dynamicSettings.deliveryFee !== undefined && dynamicSettings.deliveryFee !== '') {
    const fee = Number(dynamicSettings.deliveryFee);
    if (Number.isFinite(fee) && fee >= 0) {
      HPF_CONFIG.delivery.cost = fee;
      HPF_CONFIG.delivery.standard.price = fee;
    }
  }
  const rawThreshold = dynamicSettings.freeDeliveryThreshold !== undefined && dynamicSettings.freeDeliveryThreshold !== ''
    ? dynamicSettings.freeDeliveryThreshold
    : dynamicSettings.freeShippingThreshold;
  if (rawThreshold !== undefined && rawThreshold !== '') {
    const threshold = Number(rawThreshold);
    if (Number.isFinite(threshold) && threshold >= 0) {
      HPF_CONFIG.delivery.freeThreshold = threshold;
    }
  }
  if (dynamicSettings.deliveryLabel && typeof dynamicSettings.deliveryLabel === 'string') {
    HPF_CONFIG.delivery.standard.label = dynamicSettings.deliveryLabel.trim();
  }
  if (dynamicSettings.phone && typeof dynamicSettings.phone === 'string') {
    HPF_CONFIG.brand.phone = dynamicSettings.phone.trim();
    HPF_CONFIG.brand.displayPhone = dynamicSettings.phone.trim();
  }
  if (dynamicSettings.whatsapp) {
    const cleanWa = String(dynamicSettings.whatsapp).replace(/\D/g, '');
    if (cleanWa.length >= 7 && cleanWa.length <= 15) {
      HPF_CONFIG.whatsapp.number = cleanWa;
    }
  }
  if (dynamicSettings.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(dynamicSettings.email).trim())) {
    HPF_CONFIG.brand.email = String(dynamicSettings.email).trim();
  }
  if (dynamicSettings.address && typeof dynamicSettings.address === 'string') {
    HPF_CONFIG.brand.address = dynamicSettings.address.trim();
  }
  HPF_CONFIG.isStoreClosed = dynamicSettings.isStoreClosed === true || localStorage.getItem('hpf_store_closed') === 'true';
  HPF_CONFIG.closedNotice = dynamicSettings.closedNotice || localStorage.getItem('hpf_closed_notice') || 'We are currently pausing new orders for workshop scheduling. Resuming shortly!';
} catch (e) {}

/* ── Curated Pakistani Solid-Wood & Contemporary Furniture Catalog ── */
const MASTER_PRODUCTS = [
  {
    id: 'hpf-chiato-chair-01',
    name: 'Chiato Boucle Lounge Chair',
    slug: 'chiato-boucle-lounge-chair',
    inStock: true,
    category: 'chairs',
    subcategory: 'chairs',
    categoryLabel: 'Chairs & Stools',
    price: 48500,
    oldPrice: 56000,
    rating: 5.0,
    reviews: 34,
    img: 'assets/images/hero-chair.webp',
    images: [
      'assets/images/hero-chair.webp',
      'assets/images/prod-chair-cane.webp',
    ],
    dimensions: '76 cm W × 82 cm D × 74 cm H (Seat Height: 41 cm)',
    sizes: ['Ivory Boucle / Natural Sheesham', 'Warm Oat / Dark Walnut', 'Sand Linen / Smoked Oak'],
    variants: [
      { size: 'Ivory Boucle / Natural Sheesham', price: 48500, oldPrice: 56000, stock: 6 },
      { size: 'Warm Oat / Dark Walnut', price: 51500, oldPrice: 59000, stock: 5 },
      { size: 'Sand Linen / Smoked Oak', price: 53000, oldPrice: 61000, stock: 4 },
    ],
    colors: ['#f5f2eb', '#7c583c', '#3d3028'],
    stock: { 'Ivory Boucle / Natural Sheesham': 6, 'Warm Oat / Dark Walnut': 5, 'Sand Linen / Smoked Oak': 4 },
    totalStock: 15,
    tagline: 'Solid Seasoned Hardwood · Heavyweight Bouclé · Hand-Turned Legs',
    desc: 'Great for reading corners and living rooms. The Chiato Lounge Chair has a sturdy solid-wood frame made in Wah Cantt with comfortable foam cushions wrapped in soft ivory bouclé.',
    features: [
      'Properly dried solid Pakistani hardwood frame with strong interlocking joints',
      '520 GSM heavy-weave bouclé upholstery with stain-resistant finish',
      'Ergonomic reclined pitch for sustained lumbar comfort',
      'Hand-rubbed matte beeswax and natural oil wood protection',
      'Dimensions: 76 cm W × 82 cm D × 74 cm H',
    ],
    featured: true,
  },
  {
    id: 'hpf-miro-sofa-01',
    name: 'Miro 3-Seater Walnut Sofa',
    slug: 'miro-3-seater-walnut-sofa',
    inStock: true,
    category: 'sofas',
    subcategory: 'sofas',
    categoryLabel: 'Sofas & Loungers',
    price: 145000,
    oldPrice: 168000,
    rating: 4.9,
    reviews: 42,
    img: 'assets/images/prod-sofa-walnut.webp',
    images: [
      'assets/images/prod-sofa-walnut.webp',
      'assets/images/prod-table-marble.webp',
    ],
    dimensions: '218 cm W × 92 cm D × 78 cm H (Seat Depth: 60 cm)',
    sizes: ['3-Seater · Dark Walnut', '3-Seater · Natural Sheesham', 'L-Sectional · Smoked Oak'],
    variants: [
      { size: '3-Seater · Dark Walnut', price: 145000, oldPrice: 168000, stock: 4 },
      { size: '3-Seater · Natural Sheesham', price: 142000, oldPrice: 164000, stock: 3 },
      { size: 'L-Sectional · Smoked Oak', price: 195000, oldPrice: 225000, stock: 2 },
    ],
    colors: ['#5c4033', '#d6cfc4'],
    stock: { '3-Seater · Dark Walnut': 4, '3-Seater · Natural Sheesham': 3, 'L-Sectional · Smoked Oak': 2 },
    totalStock: 9,
    tagline: 'Solid Walnut Plinth · Feather-Blend Cushions · Breathable Linen',
    desc: 'A clean, modern 3-seater sofa with a sturdy solid walnut base. Built on a dried wood frame with supportive spring seating and removable linen cushion covers.',
    features: [
      'Solid Pakistani walnut plinth base with mitered corner joints',
      'High-density HR foam core topped with plush feather-down wrap',
      'Zippered removable cushion covers for effortless dry-cleaning',
      'No-sag sinuous steel spring suspension rated for 15+ years',
      'Dimensions: 218 cm W × 92 cm D × 78 cm H',
    ],
    featured: true,
  },
  {
    id: 'hpf-margalla-stool-01',
    name: 'Margalla Teak Counter Stool',
    slug: 'margalla-teak-counter-stool',
    inStock: true,
    category: 'chairs',
    subcategory: 'chairs',
    categoryLabel: 'Chairs & Stools',
    price: 22500,
    oldPrice: 27000,
    rating: 4.9,
    reviews: 28,
    img: 'assets/images/prod-stool-teak.webp',
    images: [
      'assets/images/prod-stool-teak.webp',
      'assets/images/hero-chair.webp',
    ],
    dimensions: '42 cm W × 40 cm D × 66 cm H (Counter Height)',
    sizes: ['Counter 66 cm · Natural Teak', 'Bar 76 cm · Dark Walnut', 'Counter 66 cm · Smoked Oak'],
    variants: [
      { size: 'Counter 66 cm · Natural Teak', price: 22500, oldPrice: 27000, stock: 12 },
      { size: 'Bar 76 cm · Dark Walnut', price: 24500, oldPrice: 29000, stock: 8 },
      { size: 'Counter 66 cm · Smoked Oak', price: 23500, oldPrice: 28000, stock: 10 },
    ],
    colors: ['#9c6b43', '#4e3629'],
    stock: { 'Counter 66 cm · Natural Teak': 12, 'Bar 76 cm · Dark Walnut': 8, 'Counter 66 cm · Smoked Oak': 10 },
    totalStock: 30,
    tagline: 'Saddle-Carved Seat · Brushed Brass Footrest · Solid Teak',
    desc: 'Simple, sturdy kitchen island stool inspired by the Margalla hills. Features a comfortable curved solid teak seat and a brushed brass footrest.',
    features: [
      '100% solid Burma-grade teak with rich natural grain',
      'CNC-contoured & hand-sanded saddle seat for long comfort',
      'Reinforced brushed brass footrest guard prevents scuffing',
      'Arrives fully assembled with felt floor glides installed',
      'Dimensions: 42 cm W × 40 cm D × 66 cm H',
    ],
    featured: true,
  },
  {
    id: 'hpf-chiniot-dining-01',
    name: 'Solid Sheesham Dining Set',
    slug: 'chiniot-sheesham-dining-set',
    inStock: true,
    category: 'dining',
    subcategory: 'dining',
    categoryLabel: 'Dining Tables & Consoles',
    price: 165000,
    oldPrice: 190000,
    rating: 5.0,
    reviews: 25,
    img: 'assets/images/prod-dining-sheesham.webp',
    images: [
      'assets/images/prod-dining-sheesham.webp',
      'assets/images/prod-chair-cane.webp',
    ],
    dimensions: '190 cm L × 95 cm W × 76 cm H (6-Seater Set)',
    sizes: ['6-Seater · Natural Sheesham', '8-Seater · Dark Walnut', 'Table Only (190 cm) · Smoked Oak'],
    variants: [
      { size: '6-Seater · Natural Sheesham', price: 165000, oldPrice: 190000, stock: 3 },
      { size: '8-Seater · Dark Walnut', price: 210000, oldPrice: 240000, stock: 2 },
      { size: 'Table Only (190 cm) · Smoked Oak', price: 105000, oldPrice: 122000, stock: 4 },
    ],
    colors: ['#7a4f30', '#4a3123'],
    stock: { '6-Seater · Natural Sheesham': 3, '8-Seater · Dark Walnut': 2, 'Table Only (190 cm) · Smoked Oak': 4 },
    totalStock: 9,
    tagline: 'Solid Woodwork · 38 mm Solid Plank Top · Matte Protective Finish',
    desc: 'Solid Pakistani rosewood (Sheesham) with clean modern edges. Includes a 190 cm solid-wood dining table and six comfortable chairs with a heat- and spill-resistant matte finish.',
    features: [
      'Seasoned solid Sheesham hardwood (moisture-cured under 10%)',
      '38 mm thick solid chamfered tabletop with chamfered under-edge',
      'Includes 6 matching ergonomic solid-wood dining chairs',
      'Water-resistant matte satin seal protects against tea & heat marks',
      'Dimensions: 190 cm L × 95 cm W × 76 cm H',
    ],
    featured: true,
  },
  {
    id: 'hpf-lahore-armchair-01',
    name: 'Lahore Rattan & Walnut Armchair',
    slug: 'lahore-rattan-walnut-armchair',
    inStock: true,
    category: 'chairs',
    subcategory: 'chairs',
    categoryLabel: 'Chairs & Stools',
    price: 38000,
    oldPrice: 44500,
    rating: 4.9,
    reviews: 39,
    img: 'assets/images/prod-chair-cane.webp',
    images: [
      'assets/images/prod-chair-cane.webp',
      'assets/images/hero-chair.webp',
    ],
    dimensions: '64 cm W × 68 cm D × 79 cm H (Arm Height: 61 cm)',
    sizes: ['Natural Cane / Dark Walnut', 'Natural Cane / Natural Sheesham', 'Black Cane / Smoked Oak'],
    variants: [
      { size: 'Natural Cane / Dark Walnut', price: 38000, oldPrice: 44500, stock: 8 },
      { size: 'Natural Cane / Natural Sheesham', price: 36500, oldPrice: 42500, stock: 10 },
      { size: 'Black Cane / Smoked Oak', price: 39500, oldPrice: 46000, stock: 6 },
    ],
    colors: ['#5a3e2b', '#d4b483'],
    stock: { 'Natural Cane / Dark Walnut': 8, 'Natural Cane / Natural Sheesham': 10, 'Black Cane / Smoked Oak': 6 },
    totalStock: 24,
    tagline: 'Hand-Woven Cane Webbing · Steam-Bent Arms · Breathable Comfort',
    desc: 'Inspired by classic South Asian verandah chairs. Natural woven rattan cane is set into a sturdy walnut frame, finished with a soft cotton-linen seat cushion.',
    features: [
      'Authentic hand-woven natural rattan cane backrest',
      'Steam-bent solid walnut armrests with smooth rounded profiles',
      'Removable tufted linen seat cushion with tie-down straps',
      'Lightweight yet rigid dowelled frame ideal for living or study',
      'Dimensions: 64 cm W × 68 cm D × 79 cm H',
    ],
    featured: true,
  },
  {
    id: 'hpf-khyber-bed-01',
    name: 'Khyber Low-Profile Platform Bed',
    slug: 'khyber-low-profile-platform-bed',
    inStock: true,
    category: 'beds',
    subcategory: 'beds',
    categoryLabel: 'Bedroom & Storage',
    price: 135000,
    oldPrice: 155000,
    rating: 5.0,
    reviews: 21,
    img: 'assets/images/prod-bed-chiniot.webp',
    images: [
      'assets/images/prod-bed-chiniot.webp',
      'assets/images/prod-sideboard-oak.webp',
    ],
    dimensions: 'King: 198 cm W × 214 cm L × 92 cm Headboard H',
    sizes: ['King (72×78") · Natural Sheesham', 'King (72×78") · Dark Walnut', 'Queen (60×78") · Smoked Oak'],
    variants: [
      { size: 'King (72×78") · Natural Sheesham', price: 135000, oldPrice: 155000, stock: 4 },
      { size: 'King (72×78") · Dark Walnut', price: 142000, oldPrice: 162000, stock: 3 },
      { size: 'Queen (60×78") · Smoked Oak', price: 122000, oldPrice: 140000, stock: 5 },
    ],
    colors: ['#7c5438', '#483428'],
    stock: { 'King (72×78") · Natural Sheesham': 4, 'King (72×78") · Dark Walnut': 3, 'Queen (60×78") · Smoked Oak': 5 },
    totalStock: 12,
    tagline: 'Japanese-Inspired Floating Frame · Solid Hardwood Slats · Silent Lock',
    desc: 'Clean, low-profile design for modern bedrooms. Tucked-in solid wood legs give it a floating look, while strong steel corner brackets keep it completely silent.',
    features: [
      'Solid Sheesham or Walnut frame with recessed floating leg geometry',
      'Slatted hardwood mattress platform eliminates need for box spring',
      'Angled ergonomic headboard for comfortable evening reading',
      'Silent felt-lined steel corner brackets for tool-free assembly',
      'Dimensions: 198 cm W × 214 cm L × 92 cm H (King)',
    ],
    featured: true,
  },
  {
    id: 'hpf-janus-lamp-01',
    name: 'Janus Brass & Bentwood Lamp',
    slug: 'janus-brass-bentwood-lamp',
    inStock: true,
    category: 'lighting',
    subcategory: 'lighting',
    categoryLabel: 'Lighting & Decor',
    price: 18500,
    oldPrice: 22000,
    rating: 4.8,
    reviews: 19,
    img: 'assets/images/prod-lamp-brass.webp',
    images: [
      'assets/images/prod-lamp-brass.webp',
      'assets/images/prod-table-marble.webp',
    ],
    dimensions: '32 cm Shade Ø × 48 cm H (Cord: 180 cm Braided)',
    sizes: ['Brushed Brass / Dark Walnut', 'Matte Black / Natural Sheesham', 'Brushed Brass / Smoked Oak'],
    variants: [
      { size: 'Brushed Brass / Dark Walnut', price: 18500, oldPrice: 22000, stock: 14 },
      { size: 'Matte Black / Natural Sheesham', price: 17500, oldPrice: 21000, stock: 11 },
      { size: 'Brushed Brass / Smoked Oak', price: 19500, oldPrice: 23000, stock: 9 },
    ],
    colors: ['#c5a059', '#2b211a'],
    stock: { 'Brushed Brass / Dark Walnut': 14, 'Matte Black / Natural Sheesham': 11, 'Brushed Brass / Smoked Oak': 9 },
    totalStock: 34,
    tagline: 'Spun Brass Dome · Steam-Bent Walnut Stem · 2700K Warm Glow',
    desc: 'Soft warm light for bedside tables and side consoles. Combines a brushed brass shade with a curved walnut stem and fabric cord.',
    features: [
      'Hand-spun solid brass shade casts glare-free downward light',
      'Steam-bent solid walnut neck on a weighted non-slip base',
      'Includes warm 2700K E27 LED bulb (220V Pakistan standard)',
      '180 cm braided linen cord with inline tactile rocker switch',
      'Dimensions: 32 cm Ø × 48 cm H',
    ],
    featured: false,
  },
  {
    id: 'hpf-sled-sideboard-01',
    name: 'Sled Fluted Oak Sideboard',
    slug: 'sled-fluted-oak-sideboard',
    inStock: true,
    category: 'beds',
    subcategory: 'beds',
    categoryLabel: 'Bedroom & Storage',
    price: 89000,
    oldPrice: 102000,
    rating: 4.9,
    reviews: 17,
    img: 'assets/images/prod-sideboard-oak.webp',
    images: [
      'assets/images/prod-sideboard-oak.webp',
      'assets/images/prod-dining-sheesham.webp',
    ],
    dimensions: '160 cm W × 45 cm D × 78 cm H',
    sizes: ['160 cm · Smoked Oak', '160 cm · Natural Sheesham', '190 cm · Dark Walnut'],
    variants: [
      { size: '160 cm · Smoked Oak', price: 89000, oldPrice: 102000, stock: 5 },
      { size: '160 cm · Natural Sheesham', price: 86000, oldPrice: 98000, stock: 6 },
      { size: '190 cm · Dark Walnut', price: 104000, oldPrice: 118000, stock: 3 },
    ],
    colors: ['#a88967', '#5c422f'],
    stock: { '160 cm · Smoked Oak': 5, '160 cm · Natural Sheesham': 6, '190 cm · Dark Walnut': 3 },
    totalStock: 14,
    tagline: 'Tambour Fluted Doors · Soft-Close Hinges · Adjustable Shelving',
    desc: 'Fluted wood doors hide plenty of dining or TV storage. Built with smooth soft-close hinges, solid wood legs, and rear holes for neat cables.',
    features: [
      'Vertical fluted solid-wood door fronts with concealed finger pulls',
      'Soft-close European hinges and 3 height-adjustable interior shelves',
      'Rear ventilation and cable pass-through cutouts for media setups',
      'Solid timber sled base with leveling feet for uneven floors',
      'Dimensions: 160 cm W × 45 cm D × 78 cm H',
    ],
    featured: false,
  },
  {
    id: 'hpf-travertine-table-01',
    name: 'Travertine & Walnut Coffee Table',
    slug: 'travertine-walnut-coffee-table',
    inStock: true,
    category: 'dining',
    subcategory: 'dining',
    categoryLabel: 'Dining Tables & Consoles',
    price: 54000,
    oldPrice: 62000,
    rating: 5.0,
    reviews: 23,
    img: 'assets/images/prod-table-marble.webp',
    images: [
      'assets/images/prod-table-marble.webp',
      'assets/images/prod-sofa-walnut.webp',
    ],
    dimensions: '115 cm L × 65 cm W × 38 cm H',
    sizes: ['115 cm · Honed Travertine / Dark Walnut', '115 cm · Honed Travertine / Natural Sheesham', '90 cm Round · Smoked Oak'],
    variants: [
      { size: '115 cm · Honed Travertine / Dark Walnut', price: 54000, oldPrice: 62000, stock: 7 },
      { size: '115 cm · Honed Travertine / Natural Sheesham', price: 52000, oldPrice: 60000, stock: 5 },
      { size: '90 cm Round · Smoked Oak', price: 49500, oldPrice: 57000, stock: 6 },
    ],
    colors: ['#e5dec9', '#4a3525'],
    stock: { '115 cm · Honed Travertine / Dark Walnut': 7, '115 cm · Honed Travertine / Natural Sheesham': 5, '90 cm Round · Smoked Oak': 6 },
    totalStock: 18,
    tagline: 'Honed Natural Travertine · Sculpted Walnut Legs · Sealed Stone',
    desc: 'Natural stone paired with warm Pakistani walnut. A 20 mm smooth travertine top sits on strong interlocking walnut legs, sealed to protect against cup marks.',
    features: [
      '20 mm thick honed natural travertine stone top with bullnose edge',
      'Impregnating matte stone sealer resists spills and staining',
      'Cross-braced solid walnut base for rock-solid stability',
      'Each stone slab carries unique natural veining',
      'Dimensions: 115 cm L × 65 cm W × 38 cm H',
    ],
    featured: true,
  },
  // ── Additional Sofas ──
  {
    id: 'hpf-karakoram-lshape-02',
    name: 'Karakoram L-Shape Linen Sofa',
    slug: 'karakoram-l-shape-linen-sofa',
    category: 'sofas',
    categoryLabel: 'Sofas & Loungers',
    price: 195000,
    oldPrice: 220000,
    badge: 'Bestseller',
    inStock: true,
    img: 'assets/images/prod-sofa-walnut.webp',
    gallery: ['assets/images/prod-sofa-walnut.webp'],
    sizes: ['Left Chaise (108 in)', 'Right Chaise (108 in)'],
    tagline: 'Generous corner sectional with kiln-dried Sheesham frame',
    desc: 'Built for spacious Pakistani drawing rooms, with comfortable high-density foam cushions, soft linen fabric, and solid walnut legs.',
    specs: ['Solid Sheesham inner frame', 'Removable linen cushion covers', 'Dimensions: 274 cm W × 165 cm D × 76 cm H'],
    featured: false,
  },
  {
    id: 'hpf-indus-2seater-03',
    name: 'Indus 2-Seater Loveseat',
    slug: 'indus-2-seater-loveseat',
    category: 'sofas',
    categoryLabel: 'Sofas & Loungers',
    price: 112000,
    oldPrice: null,
    badge: 'New',
    inStock: true,
    img: 'assets/images/prod-sofa-walnut.webp',
    gallery: ['assets/images/prod-sofa-walnut.webp'],
    sizes: ['Oatmeal Linen', 'Charcoal Velvet'],
    tagline: 'Compact apartment-friendly two-seater in natural walnut',
    desc: 'Compact size for modern lounges and bedrooms, made with strong wood joints and soft, plush back pillows.',
    specs: ['Kiln-dried walnut base', 'Stain-resistant performance fabric', 'Dimensions: 158 cm W × 86 cm D × 78 cm H'],
    featured: false,
  },
  {
    id: 'hpf-swat-daybed-04',
    name: 'Swat Boucle Daybed',
    slug: 'swat-boucle-daybed',
    category: 'sofas',
    categoryLabel: 'Sofas & Loungers',
    price: 98000,
    oldPrice: 115000,
    badge: '',
    inStock: true,
    img: 'assets/images/hero-chair.webp',
    gallery: ['assets/images/hero-chair.webp'],
    sizes: ['Ivory Boucle', 'Warm Sand'],
    tagline: 'Clean low daybed with soft bolster pillow',
    desc: 'A handy lounge piece for living rooms or studies, upholstered in soft bouclé fabric over a solid teak base.',
    specs: ['Solid teakwood platform', 'Includes cylindrical bolster', 'Dimensions: 195 cm L × 88 cm W × 42 cm H'],
    featured: false,
  },
  {
    id: 'hpf-lahore-chester-05',
    name: 'Lahore Minimalist 3-Seater',
    slug: 'lahore-minimalist-3-seater',
    category: 'sofas',
    categoryLabel: 'Sofas & Loungers',
    price: 158000,
    oldPrice: null,
    badge: '',
    inStock: true,
    img: 'assets/images/prod-sofa-walnut.webp',
    gallery: ['assets/images/prod-sofa-walnut.webp'],
    sizes: ['Forest Moss', 'Warm Taupe'],
    tagline: 'Clean-lined 3-seater with recessed solid oak legs',
    desc: 'Comfortable seat depth and supportive back cushions make this a great everyday sofa for modern Pakistani homes.',
    specs: ['Solid oak & Sheesham frame', 'High-density pocket-spring seat', 'Dimensions: 218 cm W × 90 cm D × 79 cm H'],
    featured: false,
  },
  // ── Additional Dining ──
  {
    id: 'hpf-margalla-round-dining-02',
    name: 'Margalla Round Sheesham Table',
    slug: 'margalla-round-sheesham-table',
    category: 'dining',
    categoryLabel: 'Dining Tables & Consoles',
    price: 118000,
    oldPrice: 135000,
    badge: 'New',
    inStock: true,
    img: 'assets/images/prod-dining-sheesham.webp',
    gallery: ['assets/images/prod-dining-sheesham.webp'],
    sizes: ['4-Seater (48 in)', '6-Seater (54 in)'],
    tagline: 'Round solid Sheesham dining table',
    desc: 'Round seating makes family meals easy and warm. Finished with hand-rubbed matte beeswax to show off the natural rosewood grain.',
    specs: ['Solid seasoned Sheesham', 'Fluted central pedestal', 'Dimensions: 122 cm Dia × 76 cm H'],
    featured: false,
  },
  {
    id: 'hpf-ravi-console-03',
    name: 'Ravi Entryway Console Table',
    slug: 'ravi-entryway-console-table',
    category: 'dining',
    categoryLabel: 'Dining Tables & Consoles',
    price: 62000,
    oldPrice: null,
    badge: '',
    inStock: true,
    img: 'assets/images/prod-sideboard-oak.webp',
    gallery: ['assets/images/prod-sideboard-oak.webp'],
    sizes: ['48 in Wide', '60 in Wide'],
    tagline: 'Slim foyer console with twin soft-close drawers',
    desc: 'Designed for hallways and behind sofas, pairing warm walnut veneer with solid brass drawer pulls.',
    specs: ['Soft-close concealed runners', 'Solid walnut legs', 'Dimensions: 122 cm W × 38 cm D × 78 cm H'],
    featured: false,
  },
  {
    id: 'hpf-chenab-extendable-04',
    name: 'Chenab 8-Seater Dining Table',
    slug: 'chenab-8-seater-dining-table',
    category: 'dining',
    categoryLabel: 'Dining Tables & Consoles',
    price: 189000,
    oldPrice: 215000,
    badge: 'Bestseller',
    inStock: true,
    img: 'assets/images/prod-dining-sheesham.webp',
    gallery: ['assets/images/prod-dining-sheesham.webp'],
    sizes: ['8-Seater (84 in)', '10-Seater (96 in)'],
    tagline: 'Grand family dining table with chamfered edge profile',
    desc: 'Handmade from thick, properly dried Sheesham wood and sealed with a heat- and spill-resistant matte finish.',
    specs: ['40 mm solid Sheesham top', 'Tapered splayed legs', 'Dimensions: 213 cm L × 100 cm W × 76 cm H'],
    featured: false,
  },
  // ── Additional Chairs & Stools ──
  {
    id: 'hpf-hunza-dining-chair-03',
    name: 'Hunza Curved Back Dining Chair',
    slug: 'hunza-curved-back-dining-chair',
    category: 'chairs',
    categoryLabel: 'Chairs & Stools',
    price: 26500,
    oldPrice: null,
    badge: '',
    inStock: true,
    img: 'assets/images/prod-chair-cane.webp',
    gallery: ['assets/images/prod-chair-cane.webp'],
    sizes: ['Natural Ash', 'Dark Walnut'],
    tagline: 'Steam-bent backrest with upholstered linen seat',
    desc: 'Curved solid wood backrest gives comfortable support for long dinners while keeping a light, clean look.',
    specs: ['Steam-bent solid wood', 'Linen-blend seat pad', 'Dimensions: 52 cm W × 54 cm D × 79 cm H'],
    featured: false,
  },
  {
    id: 'hpf-potohar-barstool-04',
    name: 'Potohar Leather & Teak Stool',
    slug: 'potohar-leather-teak-stool',
    category: 'chairs',
    categoryLabel: 'Chairs & Stools',
    price: 28000,
    oldPrice: 32000,
    badge: 'New',
    inStock: true,
    img: 'assets/images/prod-stool-teak.webp',
    gallery: ['assets/images/prod-stool-teak.webp'],
    sizes: ['Counter (26 in)', 'Bar (30 in)'],
    tagline: 'Full-grain saddle leather seat on solid teak legs',
    desc: 'Built for kitchen islands and home bars with a brushed brass footrest and hand-stitched leather saddle.',
    specs: ['Full-grain leather', 'Brass-clad footrest', 'Dimensions: 42 cm W × 40 cm D × 66 cm H'],
    featured: false,
  },
  {
    id: 'hpf-multan-ottoman-05',
    name: 'Multan Boucle Accent Ottoman',
    slug: 'multan-boucle-accent-ottoman',
    category: 'chairs',
    categoryLabel: 'Chairs & Stools',
    price: 19500,
    oldPrice: null,
    badge: '',
    inStock: true,
    img: 'assets/images/hero-chair.webp',
    gallery: ['assets/images/hero-chair.webp'],
    sizes: ['18 in Round'],
    tagline: 'Compact cylindrical footstool and extra seating',
    desc: 'Plush ivory boucle wrapped around a kiln-dried timber core with recessed walnut plinth.',
    specs: ['Kiln-dried timber core', 'Heavy-duty boucle fabric', 'Dimensions: 46 cm Dia × 42 cm H'],
    featured: false,
  },
  // ── Additional Bedroom & Storage ──
  {
    id: 'hpf-zafar-nightstand-03',
    name: 'Zafar Fluted Bedside Table',
    slug: 'zafar-fluted-bedside-table',
    category: 'beds',
    categoryLabel: 'Bedroom & Storage',
    price: 34000,
    oldPrice: null,
    badge: '',
    inStock: true,
    img: 'assets/images/prod-sideboard-oak.webp',
    gallery: ['assets/images/prod-sideboard-oak.webp'],
    sizes: ['Single Drawer', 'Two Drawers'],
    tagline: 'Fluted walnut nightstand with recessed cable pass-through',
    desc: 'Clean bedside storage with soft-close drawers and a chamfered solid wood top.',
    specs: ['Solid walnut & oak', 'Soft-close drawer glides', 'Dimensions: 52 cm W × 42 cm D × 54 cm H'],
    featured: false,
  },
  {
    id: 'hpf-ayubia-dresser-04',
    name: 'Ayubia 6-Drawer Chest',
    slug: 'ayubia-6-drawer-chest',
    category: 'beds',
    categoryLabel: 'Bedroom & Storage',
    price: 96000,
    oldPrice: 110000,
    badge: 'New',
    inStock: true,
    img: 'assets/images/prod-sideboard-oak.webp',
    gallery: ['assets/images/prod-sideboard-oak.webp'],
    sizes: ['6-Drawer (56 in)'],
    tagline: 'Wide bedroom dresser with finger-pull timber fronts',
    desc: 'Plenty of bedroom storage made from properly dried oak wood with strong, smooth-sliding drawers.',
    specs: ['Dovetail solid wood drawers', 'Matte natural oil finish', 'Dimensions: 142 cm W × 46 cm D × 82 cm H'],
    featured: false,
  },
  {
    id: 'hpf-chiniot-canopy-bed-05',
    name: 'Solid Wood Minimalist King Bed',
    slug: 'chiniot-minimalist-king-bed',
    category: 'beds',
    categoryLabel: 'Bedroom & Storage',
    price: 148000,
    oldPrice: null,
    badge: '',
    inStock: true,
    img: 'assets/images/prod-bed-chiniot.webp',
    gallery: ['assets/images/prod-bed-chiniot.webp'],
    sizes: ['King (72 × 78 in)', 'Queen (60 × 78 in)'],
    tagline: 'Floating-effect solid Sheesham frame with linen headboard',
    desc: 'Strong traditional solid woodwork paired with a clean, low-profile modern look.',
    specs: ['Heavy-duty slatted base', 'Upholstered linen headboard', 'Dimensions: 196 cm W × 214 cm L × 96 cm H'],
    featured: false,
  },
  // ── Additional Lighting & Decor ──
  {
    id: 'hpf-discus-floor-lamp-02',
    name: 'Discus Architectural Floor Lamp',
    slug: 'discus-architectural-floor-lamp',
    category: 'lighting',
    categoryLabel: 'Lighting & Decor',
    price: 32500,
    oldPrice: 38000,
    badge: 'Bestseller',
    inStock: true,
    img: 'assets/images/prod-lamp-brass.webp',
    gallery: ['assets/images/prod-lamp-brass.webp'],
    sizes: ['Matte Black / Brass'],
    tagline: 'Slender standing floor lamp with warm diffused LED halo',
    desc: 'Cast-iron weighted base with a slim brushed brass stem and warm 2700K dimmable glow.',
    specs: ['2700K warm dimmable LED', 'Foot-switch braided cord', 'Dimensions: 30 cm Base × 158 cm H'],
    featured: false,
  },
  {
    id: 'hpf-nocturne-pendant-03',
    name: 'Nocturne Bentwood Pendant',
    slug: 'nocturne-bentwood-pendant',
    category: 'lighting',
    categoryLabel: 'Lighting & Decor',
    price: 24500,
    oldPrice: null,
    badge: 'New',
    inStock: true,
    img: 'assets/images/banner-craft.webp',
    gallery: ['assets/images/banner-craft.webp'],
    sizes: ['16 in Shade', '22 in Shade'],
    tagline: 'Hand-layered walnut veneer pendant light',
    desc: 'Gives off a soft, glare-free warm glow over dining tables and kitchen islands.',
    specs: ['Steam-bent walnut veneer', 'Adjustable 1.5m linen cord', 'Dimensions: 40 cm Dia × 28 cm H'],
    featured: false,
  },
  {
    id: 'hpf-sialkot-brass-sconce-04',
    name: 'Safa Brushed Brass Wall Sconce',
    slug: 'safa-brushed-brass-wall-sconce',
    category: 'lighting',
    categoryLabel: 'Lighting & Decor',
    price: 14500,
    oldPrice: null,
    badge: '',
    inStock: true,
    img: 'assets/images/prod-lamp-brass.webp',
    gallery: ['assets/images/prod-lamp-brass.webp'],
    sizes: ['Single Sconce'],
    tagline: 'Minimalist bedside or hallway wall lamp',
    desc: 'Frosted opal glass globe paired with a solid turned brass backplate.',
    specs: ['Solid turned brass', 'Opal glass diffuser', 'Dimensions: 14 cm W × 22 cm H'],
    featured: false,
  },
  {
    id: 'hpf-travertine-bowl-05',
    name: 'Honed Travertine Centerpiece',
    slug: 'honed-travertine-centerpiece',
    category: 'lighting',
    categoryLabel: 'Lighting & Decor',
    price: 12500,
    oldPrice: null,
    badge: '',
    inStock: true,
    img: 'assets/images/prod-table-marble.webp',
    gallery: ['assets/images/prod-table-marble.webp'],
    sizes: ['12 in Dia'],
    tagline: 'Sculpted natural stone bowl for coffee & dining tables',
    desc: 'Hand-turned from a single block of natural travertine with a softly honed matte surface.',
    specs: ['100% natural travertine', 'Felt-padded base', 'Dimensions: 30 cm Dia × 9 cm H'],
    featured: false,
  },
];

// Retrieve catalog categories (synced from Admin's hpf_catalog_categories)
function getStoreCategories() {
  try {
    const custom = localStorage.getItem('hpf_catalog_categories') || localStorage.getItem('hpf_custom_categories');
    if (custom) {
      const parsed = JSON.parse(custom);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(c => {
          const def = HPF_CONFIG.categories.find(d => d.id === c.id);
          const name = (c.label || (def && def.label) || c.id || '').trim();
          return {
            id: c.id,
            label: name,
            shortLabel: name,
            icon: c.icon || (def && def.icon) || 'fa-couch',
            desc: c.desc || (def && def.desc) || '',
            image: c.image || (def && def.image) || 'assets/images/prod-sofa-walnut.webp',
          };
        });
      }
    }
  } catch (e) {}
  return HPF_CONFIG.categories;
}

function getCategoryLabelById(catId, fallbackLabel) {
  const cats = getStoreCategories();
  const match = cats.find(c => c.id === catId);
  return (match && match.label) ? match.label : (fallbackLabel || catId || '');
}

window.addEventListener('storage', (e) => {
  if (e.key === 'hpf_catalog_categories' || e.key === 'hpf_custom_categories' || e.key === 'hpf_custom_products') {
    window.dispatchEvent(new CustomEvent('hpf:products-reloaded'));
  }
});

function getCatalogProducts() {
  const applyLiveCatLabel = (list) => list.map(p => ({
    ...p,
    categoryLabel: getCategoryLabelById(p.category, p.categoryLabel),
  }));
  try {
    const ver = localStorage.getItem('hpf_catalog_version');
    const custom = localStorage.getItem('hpf_custom_products') || localStorage.getItem('revmoto_custom_products');
    if (custom && ver === 'v2') {
      const parsed = JSON.parse(custom);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return applyLiveCatLabel(parsed.map(p => {
          const master = MASTER_PRODUCTS.find(m => m.id === p.id);
          const { badge, ...rest } = p;
          return {
            ...rest,
            inStock: p.inStock !== false,
            rating: p.rating || (master && master.rating) || 5.0,
            reviews: p.reviews || (master && master.reviews) || 24,
            slug: p.slug || (master && master.slug) || (p.name ? p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'product'),
          };
        }));
      }
    }
  } catch (e) {}
  return applyLiveCatLabel(MASTER_PRODUCTS.map(m => {
    const { badge, ...rest } = m;
    return { ...rest, inStock: m.inStock !== false };
  }));
}

function getProductById(id) {
  const list = (typeof STORE_PRODUCTS !== 'undefined' && STORE_PRODUCTS.length)
    ? STORE_PRODUCTS
    : getCatalogProducts();
  return list.find(p => String(p.id) === String(id)) || null;
}

let STORE_PRODUCTS = getCatalogProducts();

function reloadStoreProducts() {
  STORE_PRODUCTS = getCatalogProducts();
  if (typeof window.renderHomeProducts === 'function') window.renderHomeProducts();
  if (typeof window.renderShopProducts === 'function') window.renderShopProducts();
  if (typeof window.renderProduct === 'function') window.renderProduct();
  window.dispatchEvent(new CustomEvent('hpf:products-reloaded', { detail: STORE_PRODUCTS }));
  window.dispatchEvent(new CustomEvent('rev:products-reloaded', { detail: STORE_PRODUCTS }));
}

function handleProductsUpdatedEvent(e) {
  if (Array.isArray(e.detail)) {
    STORE_PRODUCTS = e.detail.map(p => ({
      ...p,
      inStock: p.inStock !== false,
      slug: p.slug || (p.name ? p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'product'),
    }));
  } else {
    STORE_PRODUCTS = getCatalogProducts();
  }
  if (typeof window.renderHomeProducts === 'function') window.renderHomeProducts();
  if (typeof window.renderShopProducts === 'function') window.renderShopProducts();
  if (typeof window.renderProduct === 'function') window.renderProduct();
}

window.addEventListener('hpf_products_updated', handleProductsUpdatedEvent);
window.addEventListener('revmoto_products_updated', handleProductsUpdatedEvent);

window.addEventListener('storage', (e) => {
  if (e.key === 'hpf_custom_products' || e.key === 'revmoto_custom_products') {
    reloadStoreProducts();
  }
  if (e.key === 'hpf_cart' || e.key === 'hpf_wishlist') {
    updateBadges();
    renderCartDrawer();
  }
});

/* ── Supabase Config, Promo Codes & Stock Helpers ── */
const HPF_PROMO_CODES = {
  HUSSNAIN10: 10,
  WELCOME10: 10,
};

function getSupabaseConfig() {
  const cfgUrl = (HPF_CONFIG.supabase && HPF_CONFIG.supabase.url) ? sanitizeHttpsUrl(HPF_CONFIG.supabase.url) : '';
  const cfgKey = (HPF_CONFIG.supabase && HPF_CONFIG.supabase.anonKey) ? String(HPF_CONFIG.supabase.anonKey).trim() : '';
  if (cfgUrl && cfgKey) return { url: cfgUrl, anonKey: cfgKey };
  try {
    const lsUrl = sanitizeHttpsUrl(localStorage.getItem('hpf_supabase_url') || localStorage.getItem('rm_supabase_url') || '');
    const lsKey = (localStorage.getItem('hpf_supabase_anon_key') || localStorage.getItem('rm_supabase_anon_key') || '').trim();
    if (lsUrl && lsKey) return { url: lsUrl, anonKey: lsKey };
  } catch (e) {}
  return { url: '', anonKey: '' };
}

function getAppliedPromo() {
  try {
    const code = (localStorage.getItem('hpf_promo_code') || '').trim().toUpperCase();
    if (code && HPF_PROMO_CODES[code]) {
      return { code, percent: HPF_PROMO_CODES[code] };
    }
  } catch (e) {}
  return { code: '', percent: 0 };
}

function setAppliedPromo(code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized || !HPF_PROMO_CODES[normalized]) return { code: '', percent: 0 };
  try {
    localStorage.setItem('hpf_promo_code', normalized);
  } catch (e) {}
  return { code: normalized, percent: HPF_PROMO_CODES[normalized] };
}

function clearAppliedPromo() {
  try {
    localStorage.removeItem('hpf_promo_code');
  } catch (e) {}
}

function getDeliveryFee(subtotal = 0) {
  const threshold = (HPF_CONFIG.delivery && HPF_CONFIG.delivery.freeThreshold !== undefined)
    ? Number(HPF_CONFIG.delivery.freeThreshold)
    : 75000;
  // threshold === 0 means free delivery is disabled in Admin Settings
  if (Number.isFinite(threshold) && threshold > 0 && Number(subtotal) >= threshold) return 0;
  const cost = (HPF_CONFIG.delivery && HPF_CONFIG.delivery.cost !== undefined)
    ? Number(HPF_CONFIG.delivery.cost)
    : 2500;
  return Number.isFinite(cost) && cost >= 0 ? cost : 2500;
}

function getProductVariantStock(product, size) {
  if (!product || product.inStock === false) return 0;
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    const matched = product.variants.find(v => v && v.size === size);
    if (matched && matched.stock !== undefined && matched.stock !== null && !Number.isNaN(Number(matched.stock))) {
      return Math.max(0, Math.floor(Number(matched.stock)));
    }
  }
  if (product.stock && typeof product.stock === 'object' && size && product.stock[size] !== undefined && !Number.isNaN(Number(product.stock[size]))) {
    return Math.max(0, Math.floor(Number(product.stock[size])));
  }
  if (product.totalStock !== undefined && product.totalStock !== null && !Number.isNaN(Number(product.totalStock))) {
    return Math.max(0, Math.floor(Number(product.totalStock)));
  }
  return 20;
}

/* ── Cart & Wishlist Storage ── */
function getCart() {
  try {
    const raw = localStorage.getItem('hpf_cart') || localStorage.getItem('revmoto_luxury_cart');
    const cart = JSON.parse(raw) || [];
    if (!Array.isArray(cart)) return [];
    const clean = [];
    cart.forEach(item => {
      if (!item || typeof item !== 'object' || item.id === undefined || item.id === null) return;
      if (!item.cartItemId || /["'`\\]/.test(item.cartItemId)) {
        const safeSize = String(item.size || 'standard').replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'std';
        item.cartItemId = `${item.id}-${safeSize}`;
      }
      item.qty = Math.max(1, Math.floor(Number(item.qty) || 1));
      item.price = Math.max(0, Number(item.price) || 0);
      clean.push(item);
    });
    return clean;
  } catch (e) {
    return [];
  }
}

function reconcileCart(options = {}) {
  const cart = getCart();
  if (cart.length === 0) return [];
  let changed = false;
  const removedNames = [];
  const validCart = [];

  cart.forEach(item => {
    const product = getProductById(item.id);
    if (!product || product.inStock === false) {
      changed = true;
      removedNames.push(item.name || 'Unavailable item');
      return;
    }
    const maxStock = getProductVariantStock(product, item.size);
    if (maxStock <= 0) {
      changed = true;
      removedNames.push(item.name || product.name);
      return;
    }
    let livePrice = Number(product.price) || 0;
    if (Array.isArray(product.variants) && product.variants.length > 0) {
      const matched = product.variants.find(v => v && v.size === item.size);
      if (matched && matched.price !== undefined && matched.price !== null) {
        livePrice = Number(matched.price) || livePrice;
      }
    }
    const clampedQty = Math.max(1, Math.min(maxStock, Math.floor(Number(item.qty) || 1)));
    if (item.price !== livePrice || item.qty !== clampedQty || item.name !== product.name || item.img !== product.img) {
      changed = true;
    }
    validCart.push({
      ...item,
      name: product.name,
      img: product.img || item.img,
      price: livePrice,
      qty: clampedQty,
    });
  });

  if (changed) {
    saveCart(validCart);
    if (options.notify && removedNames.length > 0 && typeof showToast === 'function') {
      showToast(`Removed unavailable item(s) from bag: ${removedNames.join(', ')}`, 'warning');
    }
  }
  return validCart;
}

function saveCart(cart) {
  try {
    localStorage.setItem('hpf_cart', JSON.stringify(Array.isArray(cart) ? cart : []));
  } catch (e) {
    console.error('Failed to save cart (storage quota or blocked):', e);
    if (typeof showToast === 'function') {
      showToast('Browser storage is full — unable to save cart changes.', 'warning');
    }
  }
  updateBadges();
  renderCartDrawer();
  window.dispatchEvent(new CustomEvent('hpf:cart-updated', { detail: cart }));
  window.dispatchEvent(new CustomEvent('rev:cart-updated', { detail: cart }));
}

function getWishlist() {
  try {
    const raw = localStorage.getItem('hpf_wishlist') || localStorage.getItem('revmoto_luxury_wishlist');
    const list = JSON.parse(raw) || [];
    return Array.isArray(list) ? list.filter(i => i && typeof i === 'object' && i.id !== undefined) : [];
  } catch (e) {
    return [];
  }
}

function saveWishlist(list) {
  try {
    localStorage.setItem('hpf_wishlist', JSON.stringify(Array.isArray(list) ? list : []));
  } catch (e) {
    console.error('Failed to save wishlist (storage quota or blocked):', e);
    if (typeof showToast === 'function') {
      showToast('Browser storage is full — unable to save wishlist.', 'warning');
    }
  }
  updateBadges();
  window.dispatchEvent(new CustomEvent('hpf:wishlist-updated', { detail: list }));
  window.dispatchEvent(new CustomEvent('rev:wishlist-updated', { detail: list }));
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
}

function getCartSubtotal() {
  return getCart().reduce((sum, item) => sum + (Number(item.price || 0) * (Number(item.qty) || 1)), 0);
}

function isWishlisted(id) {
  return getWishlist().some(item => String(item.id) === String(id));
}

function isInWishlist(id) {
  return isWishlisted(id);
}

function formatPrice(val) {
  return `${HPF_CONFIG.currency.symbol} ${Number(val || 0).toLocaleString('en-PK')}`;
}

function formatPKR(val) {
  return formatPrice(val);
}

/* ── Cart Operations ── */
function animateFlyToCart(triggerEl, imgSrc) {
  try {
    const cartBtn = document.getElementById('navCartBtn') || document.getElementById('floatingCartDock');
    if (!cartBtn) return;

    const endRect = cartBtn.getBoundingClientRect();
    if (!endRect.width && !endRect.height) return;

    const el = (triggerEl && typeof triggerEl.closest === 'function') ? triggerEl : null;
    const card = el ? el.closest('.product-card, .auros-product-card, .pdp-gallery-main, .pdp-section, .qv-modal, .qv-modal-card') : null;
    const sourceImg = card ? card.querySelector('img') : null;
    const rawRect = (el && el.getBoundingClientRect().width)
      ? el.getBoundingClientRect()
      : (sourceImg && sourceImg.getBoundingClientRect().width ? sourceImg.getBoundingClientRect() : null);

    const startX = rawRect
      ? (rawRect.left + rawRect.width / 2 - 28)
      : (window.innerWidth / 2 - 28);
    const startY = rawRect
      ? (rawRect.top + rawRect.height / 2 - 28)
      : (window.innerHeight * 0.55 - 28);
    const endX = endRect.left + endRect.width / 2 - 28;
    const endY = endRect.top + endRect.height / 2 - 28;

    const flyer = document.createElement('div');
    Object.assign(flyer.style, {
      position: 'fixed',
      left: `${startX}px`,
      top: `${startY}px`,
      width: '56px',
      height: '56px',
      borderRadius: '50%',
      overflow: 'hidden',
      background: '#ffffff',
      boxShadow: '0 12px 28px rgba(17, 17, 17, 0.28)',
      border: '2.5px solid #ffffff',
      zIndex: '9999999',
      pointerEvents: 'none',
      willChange: 'transform, opacity',
      transform: 'translate3d(0, 0, 0) scale(1)',
      opacity: '1',
      transition: 'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.62s ease'
    });

    const img = document.createElement('img');
    img.src = imgSrc || (sourceImg ? sourceImg.src : 'assets/images/prod-sofa-walnut.webp');
    img.alt = '';
    Object.assign(img.style, {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      display: 'block'
    });
    flyer.appendChild(img);
    document.body.appendChild(flyer);

    // Force layout reflow so mobile Chrome/Safari always animates the transition
    void flyer.offsetWidth;

    requestAnimationFrame(() => {
      const dx = endX - startX;
      const dy = endY - startY;
      flyer.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.3)`;
      flyer.style.opacity = '0.2';
    });

    setTimeout(() => {
      flyer.remove();
      cartBtn.style.transition = 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
      cartBtn.style.transform = 'scale(1.22)';
      setTimeout(() => { cartBtn.style.transform = 'scale(1)'; }, 210);
    }, 640);
  } catch (e) {}
}

function addToCart(productOrId, optionsOrQty = {}, variantArg = null) {
  const product = (typeof productOrId === 'string' || typeof productOrId === 'number')
    ? getProductById(productOrId)
    : productOrId;

  if (!product) return false;
  if (product.inStock === false) {
    if (typeof showToast === 'function') {
      showToast(`"${product.name}" is currently out of stock.`, 'info');
    }
    return false;
  }

  let options = {};
  if (typeof optionsOrQty === 'number') {
    options = { qty: optionsOrQty };
    if (variantArg) {
      if (typeof variantArg === 'string') options.size = variantArg;
      else if (typeof variantArg === 'object') Object.assign(options, variantArg);
    }
  } else if (optionsOrQty && typeof optionsOrQty === 'object') {
    options = optionsOrQty;
  }

  try {
    const evtTarget = options.sourceEl || ((typeof window !== 'undefined' && window.event && window.event.target) ? window.event.target : null);
    animateFlyToCart(evtTarget, product.img);
  } catch (e) {}

  const cart = getCart();
  const selectedSize = options.size || (product.sizes ? product.sizes[0] : 'Standard');
  const safeSizeSlug = String(selectedSize).replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'std';
  const qty = Math.max(1, Math.min(99, Math.floor(Number(options.qty) || 1)));
  const maxStock = getProductVariantStock(product, selectedSize);
  if (maxStock <= 0) {
    if (typeof showToast === 'function') {
      showToast(`"${product.name}" (${selectedSize}) is currently out of stock.`, 'info');
    }
    return false;
  }
  const cartItemId = `${product.id}-${safeSizeSlug}`;

  let itemPrice = Number(product.price) || 0;
  if (options.price !== undefined && options.price !== null && !Number.isNaN(Number(options.price))) {
    itemPrice = Number(options.price);
  } else if (product.variants && product.variants.length > 0) {
    const matched = product.variants.find(v => v.size === selectedSize);
    if (matched && matched.price) {
      itemPrice = Number(matched.price);
    }
  }

  const existing = cart.find(i => i.cartItemId === cartItemId);
  if (existing) {
    if (existing.qty >= maxStock) {
      if (typeof showToast === 'function') {
        showToast(`Only ${maxStock} available for this option.`, 'warning');
      }
      return false;
    }
    existing.qty = Math.min(maxStock, existing.qty + qty);
    existing.price = itemPrice;
  } else {
    cart.push({
      cartItemId,
      id: product.id,
      name: product.name,
      price: itemPrice,
      img: product.img,
      category: product.category,
      size: selectedSize,
      qty: Math.min(maxStock, qty),
    });
  }

  saveCart(cart);

  if (options.forceOpenDrawer === true) {
    setTimeout(openCartDrawer, 450);
  }
  return true;
}

function removeFromCartIndex(index) {
  const cart = getCart();
  const idx = Number(index);
  if (idx >= 0 && idx < cart.length) {
    cart.splice(idx, 1);
    saveCart(cart);
  }
}

function updateCartQtyByIndex(index, delta) {
  const cart = getCart();
  const idx = Number(index);
  if (idx >= 0 && idx < cart.length) {
    const item = cart[idx];
    const nextQty = (Number(item.qty) || 1) + Number(delta);
    if (nextQty <= 0) {
      cart.splice(idx, 1);
      saveCart(cart);
      return;
    }
    if (Number(delta) > 0) {
      const product = getProductById(item.id);
      const maxStock = product ? getProductVariantStock(product, item.size) : 20;
      if (maxStock <= 0) {
        if (typeof showToast === 'function') showToast(`"${item.name}" is no longer in stock.`, 'warning');
        return;
      }
      if (nextQty > maxStock) {
        item.qty = maxStock;
        saveCart(cart);
        if (typeof showToast === 'function') showToast(`Maximum available stock (${maxStock}) reached.`, 'warning');
        return;
      }
    }
    item.qty = nextQty;
    saveCart(cart);
  }
}

function updateCartQty(cartItemId, delta) {
  const currentCart = getCart();
  if (typeof cartItemId === 'number' || (/^\d+$/.test(String(cartItemId)) && Number(cartItemId) < currentCart.length)) {
    return updateCartQtyByIndex(Number(cartItemId), delta);
  }
  const idx = currentCart.findIndex(i => i.cartItemId === cartItemId || String(i.id) === String(cartItemId));
  if (idx === -1) return;
  return updateCartQtyByIndex(idx, delta);
}

function removeFromCart(cartItemId) {
  const currentCart = getCart();
  if (typeof cartItemId === 'number' || (/^\d+$/.test(String(cartItemId)) && Number(cartItemId) < currentCart.length)) {
    return removeFromCartIndex(Number(cartItemId));
  }
  const cart = currentCart.filter(i => i.cartItemId !== cartItemId && String(i.id) !== String(cartItemId));
  saveCart(cart);
}

function toggleWishlist(productOrId) {
  const product = (typeof productOrId === 'string' || typeof productOrId === 'number')
    ? getProductById(productOrId)
    : productOrId;
  if (!product) return false;

  let list = getWishlist();
  const exists = list.some(i => String(i.id) === String(product.id));
  if (exists) {
    list = list.filter(i => String(i.id) !== String(product.id));
    saveWishlist(list);
    showToast('Removed from saved pieces', 'info');
    return false;
  } else {
    list.push({
      id: product.id,
      name: product.name,
      price: product.price,
      img: product.img,
      category: product.category,
    });
    saveWishlist(list);
    showToast('Saved to wishlist!', 'love');
    return true;
  }
}

/* ── Fly-to-Cart Animation ── */
function animateFlyToFloatingCart(sourceElement, imgSrc) {
  const targetDock = document.getElementById('floatingCartDock') || document.getElementById('navCartBtn');
  if (!targetDock || !sourceElement) return;

  const startRect = sourceElement.getBoundingClientRect();
  const endRect = targetDock.getBoundingClientRect();

  const flyer = document.createElement('div');
  flyer.className = 'cart-flyer';
  flyer.innerHTML = `<img src="${escapeHtml(sanitizeAssetUrl(imgSrc, 'assets/images/hero-chair.webp'))}" alt="Flying to bag" onerror="this.onerror=null;this.src='assets/images/hero-chair.webp'">`;

  flyer.style.top = `${startRect.top + startRect.height / 2 - 28}px`;
  flyer.style.left = `${startRect.left + startRect.width / 2 - 28}px`;
  document.body.appendChild(flyer);

  requestAnimationFrame(() => {
    flyer.style.transform = `translate(${endRect.left - startRect.left}px, ${endRect.top - startRect.top}px) scale(0.2) rotate(360deg)`;
    flyer.style.opacity = '0';
  });

  setTimeout(() => {
    flyer.remove();
    targetDock.classList.add('cart-pulse');
    setTimeout(() => targetDock.classList.remove('cart-pulse'), 600);
  }, 750);
}

/* ── Toast Notification System ── */
function showToast(message, type = 'info') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: 'fa-check-circle',
    love: 'fa-heart',
    info: 'fa-info-circle',
    warning: 'fa-exclamation-triangle',
    error: 'fa-circle-exclamation',
  };

  const toast = document.createElement('div');
  toast.className = `toast-item toast-${escapeHtml(type)}`;
  toast.innerHTML = `
    <div class="toast-icon"><i class="fas ${icons[type] || 'fa-info-circle'}"></i></div>
    <div class="toast-text">${escapeHtml(message)}</div>
    <button class="toast-close" onclick="this.parentElement.remove()" aria-label="Close"><i class="fas fa-times"></i></button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-fadeout');
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

/* ── Dynamic Badge & Floating Dock Sync ── */
function updateBadges() {
  const cCount = getCartCount();
  const subtotal = getCartSubtotal();
  const wCount = getWishlist().length;

  const dockBadge = document.getElementById('floatingCartBadge');
  const dockSubtotal = document.getElementById('floatingCartSubtotal');

  if (dockBadge) dockBadge.textContent = cCount;
  if (dockSubtotal) dockSubtotal.textContent = formatPrice(subtotal);

  document.querySelectorAll('.cart-count-pill').forEach(b => {
    b.textContent = cCount;
    if (cCount > 0) {
      b.style.display = 'flex';
      b.setAttribute('data-count', String(cCount));
    } else {
      b.style.display = 'none';
      b.setAttribute('data-count', '0');
    }
  });

  document.querySelectorAll('.wish-count-pill').forEach(b => {
    b.textContent = wCount;
  });
}

window.updateCartBadge = updateBadges;

/* ── Modern Cart Drawer ── */
function openCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartDrawerOverlay');
  if (drawer && overlay) {
    reconcileCart({ notify: true });
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.classList.add('modal-open');
    renderCartDrawer();
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartDrawerOverlay');
  if (drawer && overlay) {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.classList.remove('modal-open');
  }
}

function renderCartDrawer() {
  const body = document.getElementById('cartDrawerBody');
  const foot = document.getElementById('cartDrawerFoot');
  if (!body) return;

  const cart = getCart();
  const subtotal = getCartSubtotal();

  if (cart.length === 0) {
    body.innerHTML = `
      <div style="text-align: center; padding: 60px 20px;">
        <div style="width: 72px; height: 72px; border-radius: 50%; background: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; color: var(--text-muted);">
          <i class="fas fa-shopping-bag"></i>
        </div>
        <h3 style="font-size: 1.25rem; margin-bottom: 8px; color: var(--text-pure);">Your Shopping Bag is Empty</h3>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 24px;">Browse our solid-wood sofas, dining tables, and chairs.</p>
        <a href="shop.html" class="btn btn-primary btn-sm" onclick="closeCartDrawer()">
          Shop Furniture <i class="fas fa-arrow-right"></i>
        </a>
      </div>
    `;
    if (foot) foot.style.display = 'none';
    return;
  }

  if (foot) foot.style.display = 'block';

  const freeThreshold = (HPF_CONFIG.delivery && HPF_CONFIG.delivery.freeThreshold !== undefined)
    ? Number(HPF_CONFIG.delivery.freeThreshold)
    : 75000;
  let deliveryBannerHtml = '';
  if (Number.isFinite(freeThreshold) && freeThreshold > 0) {
    const remaining = Math.max(0, freeThreshold - subtotal);
    const progressPct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));
    deliveryBannerHtml = `
      <div class="drawer-delivery-banner">
        <div class="drawer-delivery-text ${remaining === 0 ? 'is-unlocked' : ''}">
          <i class="fas ${remaining === 0 ? 'fa-check-circle' : 'fa-truck'}" aria-hidden="true"></i>
          <span>${remaining === 0
            ? '<strong>Free Delivery</strong> unlocked'
            : `Add <strong>${formatPrice(remaining)}</strong> more for <strong>Free Delivery</strong>`
          }</span>
        </div>
        <div class="drawer-delivery-track" aria-hidden="true">
          <div class="drawer-delivery-fill" style="width: ${progressPct}%;"></div>
        </div>
      </div>
    `;
  }

  const itemsHtml = cart.map((item, index) => `
    <div class="drawer-item-row">
      <a href="product.html?id=${encodeURIComponent(item.id)}" class="drawer-item-thumb">
        <img src="${escapeHtml(sanitizeAssetUrl(item.img || item.image, 'assets/images/hero-chair.webp'))}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/images/hero-chair.webp'">
      </a>
      <div style="display: flex; flex-direction: column;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
          <a href="product.html?id=${encodeURIComponent(item.id)}" class="drawer-item-name">${escapeHtml(item.name)}</a>
          <button type="button" onclick="removeFromCartIndex(${index})" style="background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 2px 4px; font-size: 0.78rem; transition: color 0.2s;" onmouseover="this.style.color='#dc2626'" onmouseout="this.style.color='var(--text-muted)'" aria-label="Remove item" title="Remove item">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="drawer-item-meta">${escapeHtml(item.size || 'Standard Size')}</div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto;">
          <div class="drawer-qty-stepper">
            <button type="button" class="drawer-qty-btn" onclick="updateCartQtyByIndex(${index}, -1)" aria-label="Decrease quantity"><i class="fas fa-minus"></i></button>
            <span class="drawer-qty-val">${Number(item.qty) || 1}</span>
            <button type="button" class="drawer-qty-btn" onclick="updateCartQtyByIndex(${index}, 1)" aria-label="Increase quantity"><i class="fas fa-plus"></i></button>
          </div>
          <div class="drawer-item-price">${formatPrice(Number(item.price || 0) * (Number(item.qty) || 1))}</div>
        </div>
      </div>
    </div>
  `).join('');

  body.innerHTML = deliveryBannerHtml + `<div class="drawer-items-list">${itemsHtml}</div>`;

  const subtotalEl = document.getElementById('drawerSubtotalVal');
  if (subtotalEl) {
    subtotalEl.textContent = formatPrice(subtotal);
  }
}

/* ── Modern Search Overlay ── */
function openSearchModal() {
  const modal = document.getElementById('searchModal');
  const overlay = document.getElementById('searchModalOverlay');
  const input = document.getElementById('searchModalInput');
  if (modal && overlay) {
    modal.classList.add('open');
    overlay.classList.add('open');
    document.body.classList.add('modal-open');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 150);
      renderSearchResults('');
    }
  }
}

function closeSearchModal() {
  const modal = document.getElementById('searchModal');
  const overlay = document.getElementById('searchModalOverlay');
  if (modal && overlay) {
    modal.classList.remove('open');
    overlay.classList.remove('open');
    document.body.classList.remove('modal-open');
  }
}

function renderSearchResults(query) {
  const resContainer = document.getElementById('searchResultsContainer');
  if (!resContainer) return;

  const q = (query || '').trim().toLowerCase();

  if (!q) {
    resContainer.innerHTML = `
      <div style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700; margin-bottom: 12px; letter-spacing: 0.08em;">Browse Categories</div>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <a href="shop.html?cat=sofas" class="btn btn-glass btn-sm" onclick="closeSearchModal()"><i class="fas fa-couch"></i> Sofas &amp; Loungers</a>
        <a href="shop.html?cat=dining" class="btn btn-glass btn-sm" onclick="closeSearchModal()"><i class="fas fa-utensils"></i> Dining &amp; Consoles</a>
        <a href="shop.html?cat=chairs" class="btn btn-glass btn-sm" onclick="closeSearchModal()"><i class="fas fa-chair"></i> Chairs &amp; Stools</a>
        <a href="shop.html?cat=beds" class="btn btn-glass btn-sm" onclick="closeSearchModal()"><i class="fas fa-bed"></i> Bedroom &amp; Storage</a>
        <a href="shop.html?cat=lighting" class="btn btn-glass btn-sm" onclick="closeSearchModal()"><i class="fas fa-lightbulb"></i> Lighting &amp; Decor</a>
      </div>
    `;
    return;
  }

  const matches = STORE_PRODUCTS.filter(p =>
    (p.name || '').toLowerCase().includes(q) ||
    (p.desc || '').toLowerCase().includes(q) ||
    (p.category || '').toLowerCase().includes(q) ||
    (p.categoryLabel || '').toLowerCase().includes(q)
  );

  if (matches.length === 0) {
    resContainer.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: var(--text-muted);">
        <i class="fas fa-search" style="font-size: 2.2rem; margin-bottom: 12px; display: block;"></i>
        <h4>No furniture matching "${escapeHtml(query)}"</h4>
        <p style="font-size: 0.88rem; margin-top: 6px;">Try searching for sofa, sheesham, walnut, chair, bed, or lamp.</p>
      </div>
    `;
    return;
  }

  resContainer.innerHTML = matches.map(p => `
    <a href="product.html?id=${encodeURIComponent(p.id)}" class="glass-card" style="display: flex; align-items: center; gap: 16px; padding: 12px 18px; margin-bottom: 8px;" onclick="closeSearchModal()">
      <img src="${escapeHtml(sanitizeAssetUrl(p.img))}" alt="${escapeHtml(p.name)}" style="width: 52px; height: 52px; border-radius: var(--radius-sm); object-fit: cover;" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/images/hero-chair.webp'">
      <div style="flex: 1;">
        <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">${escapeHtml(p.categoryLabel)}</div>
        <div style="font-family: var(--font-display); font-weight: 700; font-size: 0.95rem; color: var(--text-pure);">${escapeHtml(p.name)}</div>
        <div style="font-family: var(--font-display); font-weight: 800; color: var(--text-pure); font-size: 0.9rem;">${formatPrice(p.price)}</div>
      </div>
      <i class="fas fa-chevron-right text-muted"></i>
    </a>
  `).join('');
}

/* ── Secondary Hover Image Helper ── */
function getProductSecondaryImage(product) {
  if (!product) return '';
  const imgs = Array.isArray(product.images) && product.images.length > 1
    ? product.images
    : (Array.isArray(product.gallery) && product.gallery.length > 1 ? product.gallery : []);
  const alt = imgs.find(src => src && src !== product.img);
  if (alt) return alt;
  const cat = String(product.category || '').toLowerCase();
  if (cat.includes('sofa')) return 'assets/images/hero-chair.webp';
  if (cat.includes('chair')) return 'assets/images/prod-chair-cane.webp';
  if (cat.includes('dining')) return 'assets/images/prod-table-marble.webp';
  if (cat.includes('bed')) return 'assets/images/prod-sideboard-oak.webp';
  return 'assets/images/banner-craft.webp';
}

/* ── Auto-migrate legacy cached .png asset paths to optimized .webp ── */
(function migrateCachedPngAssetsToWebp() {
  try {
    const LEGACY_PNG_RE = /(assets\/images\/(?:banner-craft|hero-chair|prod-bed-chiniot|prod-chair-cane|prod-dining-sheesham|prod-lamp-brass|prod-sideboard-oak|prod-sofa-walnut|prod-stool-teak|prod-table-marble))\.png/gi;
    ['hpf_custom_products', 'hpf_catalog_products', 'hpf_catalog_categories', 'hpf_cart', 'hpf_wishlist', 'hpf_orders'].forEach((key) => {
      const raw = localStorage.getItem(key);
      if (raw) {
        const replaced = raw.replace(LEGACY_PNG_RE, '$1.webp');
        if (replaced !== raw) localStorage.setItem(key, replaced);
      }
    });
  } catch (e) {}
})();

/* ── DOM Init ── */
document.addEventListener('DOMContentLoaded', () => {
  updateBadges();

  document.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if ((e.key === '/' || (e.ctrlKey && e.key.toLowerCase() === 'k')) &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) {
      e.preventDefault();
      openSearchModal();
    }
    if (e.key === 'Escape') {
      closeSearchModal();
      closeCartDrawer();
    }
  });

  const searchInput = document.getElementById('searchModalInput');
  if (searchInput) {
    let searchDebounceTimer = null;
    searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => renderSearchResults(val), 120);
    });
  }
});
