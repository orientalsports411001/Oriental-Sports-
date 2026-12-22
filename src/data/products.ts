import { Product, SportCategory } from '../types';
import { supabase } from '../lib/supabase';
import { GYM_PRODUCTS } from './gymProducts';
import { EXERCISE_BIKES } from './exerciseBikes';
import { TABLES_PRODUCTS } from './tablesProducts';
import { COUGAR_PRODUCTS } from './cougarProducts';
import customProductsData from './customProducts.json';

const CORE_PRODUCTS: Product[] = [
  // ==========================================================================
  // 1. CRICKET — SG KASHMIR WILLOW BATS (EXCEL INVENTORY)
  // ==========================================================================
  {
    id: 'prod-crick-sg-scorer',
    slug: 'sg-scorer-classic-cricket-bat',
    name: 'SG Scorer Classic Cricket Bat',
    category: 'cricket',
    categoryName: 'Cricket',
    subcategory: 'cricket-bats',
    subcategoryName: 'Cricket Bats',
    productType: 'bat',
    brand: 'SG',
    price: 2899,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Multi Color',
    rating: 4.8,
    reviewsCount: 32,
    badge: 'BESTSELLER',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/sg-scorer-classic.webp',
      '/images/products/oriental-sports/sg-scorer-classic.jpg',
      '/images/products/cricket_bat_willow.webp',
    ],
    description: 'Natural wood Kashmir Willow cricket bat featuring traditional profile, balanced pickup, and imported cane handle. Calibrated for leather and tennis cricket match play.',
    features: [
      'Crafted from selected natural Kashmir Willow wood',
      'Traditional profile with thick contoured edges for solid stroke play',
      'Sarawak cane handle for enhanced shock absorption',
      'Multi-color branded SG grip and chevron handle wrap',
    ],
    specs: {
      'Brand': 'SG',
      'Model': 'Scorer Classic',
      'Material': 'Natural Wood (Kashmir Willow)',
      'Quantity': '1 piece (1 Nos)',
      'Color': 'Multi Color',
      'Handle Type': 'Sarawak Cane Handle',
      'Blade': 'Natural Wood Kashmir Willow',
    },
    variants: [
      { id: 'v-sg-scorer-3', name: 'Size 3', price: 2899, inStock: true },
      { id: 'v-sg-scorer-4', name: 'Size 4', price: 2899, inStock: true },
      { id: 'v-sg-scorer-5', name: 'Size 5', price: 2999, inStock: true },
      { id: 'v-sg-scorer-6', name: 'Size 6', price: 2999, inStock: true },
      { id: 'v-sg-scorer-f', name: 'Size F (Full Size)', price: 3499, inStock: true },
    ],
    sizes: ['Size 3', 'Size 4', 'Size 5', 'Size 6', 'Size F'],
    seoTitle: 'SG Scorer Classic Cricket Bat | Oriental Sports Pune',
    seoDescription: 'Buy authentic SG Scorer Classic Natural Wood Cricket Bat across Size 3, 4, 5, 6, and Full Size at Oriental Sports Camp Pune.',
  },
  {
    id: 'prod-crick-sg-profile',
    slug: 'sg-profile-classic-cricket-bat',
    name: 'SG Profile Classic Cricket Bat',
    category: 'cricket',
    categoryName: 'Cricket',
    subcategory: 'cricket-bats',
    subcategoryName: 'Cricket Bats',
    productType: 'bat',
    brand: 'SG',
    price: 4299,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Multi Color',
    rating: 4.9,
    reviewsCount: 26,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/sg-profile-classic.webp',
      '/images/products/oriental-sports/sg-profile-classic.jpg',
      '/images/products/cricket_bat_willow.webp',
    ],
    description: 'Natural wood cricket bat crafted from premium Kashmir willow with classic profile, pronounced bow, and massive edges engineered for powerful boundary hitting.',
    features: [
      'High-grade natural wood Kashmir Willow blade',
      'Classic mid-to-low sweet spot optimized for subcontinental pitches',
      'Short cane handle with ergonomic rubber grip',
      'Tested and balance-checked at Oriental Sports workshop',
    ],
    specs: {
      'Brand': 'SG',
      'Model': 'Profile Classic',
      'Material': 'Natural Wood (Kashmir Willow)',
      'Quantity': '1 piece (1 Nos)',
      'Color': 'Multi Color',
      'Handle': 'Cane Handle',
    },
    variants: [
      { id: 'v-sg-profile-std', name: 'Standard (Full Size)', price: 4299, inStock: true },
      { id: 'v-sg-profile-4', name: 'Size 4', price: 3499, inStock: true },
      { id: 'v-sg-profile-5', name: 'Size 5', price: 3699, inStock: true },
      { id: 'v-sg-profile-6', name: 'Size 6', price: 3699, inStock: true },
    ],
    sizes: ['Standard', 'Size 4', 'Size 5', 'Size 6'],
    seoTitle: 'SG Profile Classic Cricket Bat | Oriental Sports Pune',
    seoDescription: 'SG Profile Classic Natural Wood Cricket Bat available at Oriental Sports Pune. Explore Standard and junior sizes with verified pricing.',
  },
  {
    id: 'prod-crick-sg-boundary',
    slug: 'sg-boundary-xtreme-cricket-bat',
    name: 'SG Boundary Xtreme Cricket Bat',
    category: 'cricket',
    categoryName: 'Cricket',
    subcategory: 'cricket-bats',
    subcategoryName: 'Cricket Bats',
    productType: 'bat',
    brand: 'SG',
    price: 5899,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Multi Color',
    rating: 4.9,
    reviewsCount: 19,
    badge: 'ORIENTAL EXCLUSIVE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/sg-boundary-xtreme.webp',
      '/images/products/oriental-sports/sg-boundary-xtreme.jpg',
      '/images/products/cricket_bat_willow.webp',
    ],
    description: 'Natural wood Kashmir willow cricket bat designed for aggressive boundary hitting with substantial wood behind the impact zone and lightweight pickup.',
    features: [
      'Top-tier selected Natural Kashmir Willow cleft',
      'Full profile back swell for maximum rebound velocity',
      'Round multi-piece cane handle',
      'Size F Men’s full size match configuration',
    ],
    specs: {
      'Brand': 'SG',
      'Model': 'Boundary Xtreme No-F',
      'Material': 'Natural Wood (Kashmir Willow)',
      'Quantity': '1 piece (1 Nos)',
      'Color': 'Multi Color',
      'Size': 'Size F (Full / Senior)',
    },
    variants: [
      { id: 'v-sg-boundary-f', name: 'Size F (Full Size)', price: 5899, inStock: true },
    ],
    sizes: ['Size F'],
    seoTitle: 'SG Boundary Xtreme Full Size Cricket Bat | Oriental Sports',
    seoDescription: 'SG Boundary Xtreme Size F Cricket Bat at Oriental Sports Camp Pune. Power hitting Kashmir Willow engineered for tournament play.',
  },
  {
    id: 'prod-crick-sg-sierra',
    slug: 'sg-sierra-plus-cricket-bat',
    name: 'SG Sierra Plus Cricket Bat',
    category: 'cricket',
    categoryName: 'Cricket',
    subcategory: 'cricket-bats',
    subcategoryName: 'Cricket Bats',
    productType: 'bat',
    brand: 'SG',
    price: 2999,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Multi Color',
    rating: 4.8,
    reviewsCount: 41,
    badge: 'BESTSELLER',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/sg-sierra-plus.webp',
      '/images/products/oriental-sports/sg-sierra-plus.jpg',
      '/images/products/cricket_bat_willow.webp',
    ],
    description: 'Natural wood cricket bat with dynamic pickup, thick edges, and curved blade surface tuned for quick hand speed and stroke precision.',
    features: [
      'Natural wood Kashmir Willow construction',
      'Available across full size range from Junior Size 3 to Senior Size F',
      'Imported cane handle with vibration-dampening grip',
    ],
    specs: {
      'Brand': 'SG',
      'Model': 'Sierra Plus',
      'Material': 'Natural Wood (Kashmir Willow)',
      'Quantity': '1 piece (1 Nos)',
      'Color': 'Multi Color',
    },
    variants: [
      { id: 'v-sg-sierra-3', name: 'Size 3', price: 2999, inStock: true },
      { id: 'v-sg-sierra-4', name: 'Size 4', price: 2999, inStock: true },
      { id: 'v-sg-sierra-5', name: 'Size 5', price: 2999, inStock: true },
      { id: 'v-sg-sierra-6', name: 'Size 6', price: 2999, inStock: true },
      { id: 'v-sg-sierra-f', name: 'Size F (Full Size)', price: 3399, inStock: true },
    ],
    sizes: ['Size 3', 'Size 4', 'Size 5', 'Size 6', 'Size F'],
    seoTitle: 'SG Sierra Plus Cricket Bat | Oriental Sports Pune',
    seoDescription: 'SG Sierra Plus Kashmir Willow Cricket Bat available in Sizes 3, 4, 5, 6, and F at Oriental Sports Camp Pune.',
  },
  {
    id: 'prod-crick-sg-savage',
    slug: 'sg-savage-plus-cricket-bat',
    name: 'SG Savage Plus Cricket Bat',
    category: 'cricket',
    categoryName: 'Cricket',
    subcategory: 'cricket-bats',
    subcategoryName: 'Cricket Bats',
    productType: 'bat',
    brand: 'SG',
    price: 5299,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Multi Color',
    rating: 4.9,
    reviewsCount: 22,
    badge: 'MATCH GRADE',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/sg-savage-plus.webp',
      '/images/products/oriental-sports/sg-savage-plus.jpg',
      '/images/products/cricket_bat_willow.webp',
    ],
    description: 'Natural wood Kashmir willow cricket bat engineered with broad spine and contoured edges for heavy-duty stroke play in competitive formats.',
    features: [
      'Selected Natural Kashmir Willow cleft',
      'Pronounced spine and extended sweet spot',
      'Short cane handle with high traction grip',
    ],
    specs: {
      'Brand': 'SG',
      'Model': 'Savage Plus',
      'Material': 'Natural Wood (Kashmir Willow)',
      'Quantity': '1 piece (1 Nos)',
      'Color': 'Multi Color',
    },
    variants: [
      { id: 'v-sg-savage-std', name: 'Standard (Full Size)', price: 5299, inStock: true },
      { id: 'v-sg-savage-4', name: 'Size 4', price: 3699, inStock: true },
      { id: 'v-sg-savage-5', name: 'Size 5', price: 4099, inStock: true },
      { id: 'v-sg-savage-6', name: 'Size 6', price: 4099, inStock: true },
    ],
    sizes: ['Standard', 'Size 4', 'Size 5', 'Size 6'],
    seoTitle: 'SG Savage Plus Cricket Bat | Oriental Sports Pune',
    seoDescription: 'SG Savage Plus Natural Wood Cricket Bat with verified sizing and pricing at Oriental Sports Pune.',
  },
  {
    id: 'prod-crick-01',
    slug: 'pune-heritage-english-willow-cricket-bat',
    name: 'Camp Heritage Grade 1 English Willow Cricket Bat',
    category: 'cricket',
    categoryName: 'Cricket',
    subcategory: 'cricket-bats',
    subcategoryName: 'Cricket Bats',
    productType: 'bat',
    brand: 'Oriental Heritage',
    price: 18499,
    originalPrice: 21000,
    rating: 5.0,
    reviewsCount: 24,
    badge: 'ORIENTAL EXCLUSIVE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/cricket_bat_willow.webp',
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80',
    ],
    description: 'Handcrafted unbleached Grade 1 English Willow pressed with a mid-to-low sweet spot tuned for Maharashtra turf wickets.',
    features: [
      'Top tier Grade 1 English Willow with 8–11 straight clean grains',
      'Massive 39–41mm contoured edges with minimal concaving',
      'Duckbill profile for exceptionally light pickup balance',
      'Multi-piece imported Sarawak cane handle',
    ],
    specs: {
      'Willow Grade': 'Grade 1 English Willow',
      'Edge Thickness': '40 mm',
      'Quantity': '1 piece',
    },
  },

  // ==========================================================================
  // 2. FOOTBALL — BALLS, STOCKINGS, SHOES (EXCEL INVENTORY)
  // ==========================================================================
  {
    id: 'prod-fb-01',
    slug: 'nivia-football-black-white',
    name: 'Nivia Football (Black / White)',
    category: 'football',
    categoryName: 'Football',
    subcategory: 'footballs',
    subcategoryName: 'Footballs',
    productType: 'ball',
    brand: 'Nivia',
    price: 1249,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Black & White',
    rating: 4.8,
    reviewsCount: 37,
    badge: 'BESTSELLER',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/nivia-football-black-white.webp',
      '/images/products/oriental-sports/nivia-football-black-white.jpg',
    ],
    description: 'Classic 32-panel black and white football designed for all-surface durability, true flight path, and high abrasion resistance on Indian grounds.',
    features: [
      'Official 32-panel geometric construction',
      'Multi-layer polyester backing for shape retention',
      'Air-lock butyl bladder for extended pressure maintenance',
      'Suitable for grass, turf, and hard ground surfaces',
    ],
    specs: {
      'Brand': 'Nivia',
      'Color': 'Black & White',
      'Quantity': '1 piece (1 Nos)',
      'Construction': '32 Panel Multi-Layer',
    },
    seoTitle: 'Nivia Black & White Football | Oriental Sports Pune',
    seoDescription: 'Buy original Nivia Black and White Football at Oriental Sports Pune. ₹1,249 verified retail price.',
  },
  {
    id: 'prod-fb-02',
    slug: 'nivia-shining-star-football',
    name: 'Nivia Shining Star Football',
    category: 'football',
    categoryName: 'Football',
    subcategory: 'footballs',
    subcategoryName: 'Footballs',
    productType: 'ball',
    brand: 'Nivia',
    price: 1619,
    currency: 'INR',
    quantityUnit: '1 piece',
    rating: 4.9,
    reviewsCount: 29,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/nivia-shining-star-football.webp',
      '/images/products/oriental-sports/nivia-shining-star-football.jpg',
    ],
    description: 'High-visibility match football engineered with durable polyurethane outer casing for turf and natural grass tournament play.',
    features: [
      'High-gloss scuff-resistant polyurethane cover',
      'Hand-stitched panels with reinforced bonded seams',
      'Zero-wing latex bladder for lively bounce and true flight',
    ],
    specs: {
      'Brand': 'Nivia',
      'Model': 'Shining Star',
      'Quantity': '1 piece (1 Nos)',
      'Seam Type': 'Hand Stitched',
    },
    seoTitle: 'Nivia Shining Star Football | Oriental Sports Pune',
    seoDescription: 'Nivia Shining Star Football at Oriental Sports Camp Pune. Official match grade football at ₹1,619.',
  },
  {
    id: 'prod-fb-03',
    slug: 'nivia-dominator-football',
    name: 'Nivia Dominator Football',
    category: 'football',
    categoryName: 'Football',
    subcategory: 'footballs',
    subcategoryName: 'Footballs',
    productType: 'ball',
    brand: 'Nivia',
    price: 1839,
    currency: 'INR',
    quantityUnit: '1 piece',
    rating: 4.9,
    reviewsCount: 31,
    badge: 'MATCH GRADE',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/nivia-dominator-football.webp',
      '/images/products/oriental-sports/nivia-dominator-football.jpg',
    ],
    description: 'Tournament grade match football with reinforced bladder for optimal bounce retention and shape stability under high-velocity impacts.',
    features: [
      'Microfiber textured outer casing for enhanced boot grip',
      'Reinforced core bladder maintaining precise air retention',
      'FIFA-standard weight and rebound balance',
    ],
    specs: {
      'Brand': 'Nivia',
      'Model': 'Dominator',
      'Quantity': '1 piece (1 Nos)',
      'Grade': 'Match Grade Tournament Ball',
    },
    seoTitle: 'Nivia Dominator Football | Oriental Sports Pune',
    seoDescription: 'Nivia Dominator Match Football at ₹1,839. Available at Oriental Sports MG Road Camp, Pune.',
  },
  {
    id: 'prod-fb-04',
    slug: 'cosco-milano-football',
    name: 'Cosco Milano Football',
    category: 'football',
    categoryName: 'Football',
    subcategory: 'footballs',
    subcategoryName: 'Footballs',
    productType: 'ball',
    brand: 'Cosco',
    price: 1240,
    currency: 'INR',
    quantityUnit: '1 piece',
    rating: 4.7,
    reviewsCount: 18,
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/cosco-milano-football.webp',
      '/images/products/oriental-sports/cosco-milano-football.jpg',
    ],
    description: 'Synthetic leather training and match football built for consistent touch, durability, and weather resistance.',
    features: [
      'Premium synthetic leather construction',
      'Hand-stitched 32 panel design',
      'Excellent shape retention on all outdoor surfaces',
    ],
    specs: {
      'Brand': 'Cosco',
      'Model': 'Milano',
      'Quantity': '1 piece (1 Nos)',
      'Outer Material': 'Synthetic Leather',
    },
    seoTitle: 'Cosco Milano Football | Oriental Sports Pune',
    seoDescription: 'Cosco Milano Football available at Oriental Sports Pune for ₹1,240.',
  },
  {
    id: 'prod-fb-05',
    slug: 'cosco-super-star-football',
    name: 'Cosco Super Star Football',
    category: 'football',
    categoryName: 'Football',
    subcategory: 'footballs',
    subcategoryName: 'Footballs',
    productType: 'ball',
    brand: 'Cosco',
    price: 1300,
    currency: 'INR',
    quantityUnit: '1 piece',
    rating: 4.7,
    reviewsCount: 23,
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/cosco-super-star-football.webp',
      '/images/products/oriental-sports/cosco-super-star-football.jpg',
    ],
    description: 'Durable hand-stitched construction with high-tensile backing for club play, school tournaments, and training sessions.',
    features: [
      'Hand-stitched robust outer skin',
      'High-tensile multi-ply lamination',
      'Balanced weight for accurate passing and shooting',
    ],
    specs: {
      'Brand': 'Cosco',
      'Model': 'Super Star',
      'Quantity': '1 piece (1 Nos)',
      'Grade': 'Training & Club Play',
    },
    seoTitle: 'Cosco Super Star Football | Oriental Sports Pune',
    seoDescription: 'Cosco Super Star Football at ₹1,300. Authentic sports gear from Oriental Sports Pune.',
  },
  {
    id: 'prod-fb-06',
    slug: 'nivia-stockings-encounter',
    name: 'Nivia Stockings Encounter',
    category: 'football',
    categoryName: 'Football',
    subcategory: 'football-stockings',
    subcategoryName: 'Football Stockings',
    productType: 'stockings',
    brand: 'Nivia',
    price: 175,
    currency: 'INR',
    quantityUnit: '1 piece',
    rating: 4.8,
    reviewsCount: 45,
    badge: 'BESTSELLER',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/nivia-stockings-encounter.webp',
      '/images/products/oriental-sports/nivia-stockings-encounter.jpg',
    ],
    description: 'Ergonomic athletic stockings with ribbed ankle and arch compression support for secure fit over shin guards.',
    features: [
      'Sweat-wicking stretch knit fabric',
      'Ribbed elastic cuffs keep stockings locked in place',
      'Reinforced heel and toe for high wear durability',
    ],
    specs: {
      'Brand': 'Nivia',
      'Model': 'Encounter',
      'Product Type': 'Football Stockings',
      'Quantity': '1 piece (1 Nos)',
    },
    seoTitle: 'Nivia Encounter Football Stockings | Oriental Sports Pune',
    seoDescription: 'Buy Nivia Encounter Football Stockings at Oriental Sports Camp Pune for ₹175.',
  },
  {
    id: 'prod-fb-07',
    slug: 'nivia-carbonat-8-0-pro-football-shoes',
    name: 'Nivia Carbonat 8.0 Pro Football Shoes',
    category: 'football',
    categoryName: 'Football',
    subcategory: 'football-shoes',
    subcategoryName: 'Football Shoes',
    productType: 'shoes',
    brand: 'Nivia',
    price: 1129,
    currency: 'INR',
    quantityUnit: '1 piece',
    rating: 4.8,
    reviewsCount: 38,
    badge: 'BESTSELLER',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/nivia-carbonat-8-0-pro-shoes.webp',
      '/images/products/oriental-sports/nivia-carbonat-8-0-pro-shoes.jpg',
    ],
    description: 'Lightweight synthetic upper with molded multi-stud configuration for explosive traction on artificial turf and firm ground pitches.',
    features: [
      'Durable textured synthetic leather upper for ball control',
      'Direct-injected TPU outsole with multi-ground stud placement',
      'Die-cut EVA sockliner for cushioned footbed',
    ],
    specs: {
      'Brand': 'Nivia',
      'Model': 'Carbonat 8.0 Pro',
      'Quantity': '1 piece (1 Nos)',
      'Sole Material': 'Molded TPU Studs',
      'Upper': 'Synthetic Leather',
    },
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    seoTitle: 'Nivia Carbonat 8.0 Pro Football Shoes | Oriental Sports Pune',
    seoDescription: 'Nivia Carbonat 8.0 Pro Football Shoes at ₹1,129. Multi-ground studs at Oriental Sports Pune.',
  },
  {
    id: 'prod-fb-08',
    slug: 'nivia-encounter-football-shoes',
    name: 'Nivia Encounter Football Shoes',
    category: 'football',
    categoryName: 'Football',
    subcategory: 'football-shoes',
    subcategoryName: 'Football Shoes',
    productType: 'shoes',
    brand: 'Nivia',
    price: 1199,
    currency: 'INR',
    quantityUnit: '1 piece',
    rating: 4.7,
    reviewsCount: 27,
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/nivia-encounter-football-shoes.webp',
      '/images/products/oriental-sports/nivia-encounter-football-shoes.jpg',
    ],
    description: 'Padded collar and reinforced toe box football boots offering stability, comfort, and traction during fast directional changes.',
    features: [
      'Reinforced synthetic upper with contrast styling',
      'Ergonomic lacing for customizable snug fit',
      'High traction round studs for grass and mud grounds',
    ],
    specs: {
      'Brand': 'Nivia',
      'Model': 'Encounter Football Shoes',
      'Quantity': '1 piece (1 Nos)',
      'Outsole': 'Firm Ground Cleats',
    },
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    seoTitle: 'Nivia Encounter Football Shoes | Oriental Sports Pune',
    seoDescription: 'Nivia Encounter Football Shoes at ₹1,199. Available at Oriental Sports MG Road Camp, Pune.',
  },

  // ==========================================================================
  // 3. BADMINTON — YONEX RACKETS (EXCEL INVENTORY)
  // ==========================================================================
  {
    id: 'prod-bad-01',
    slug: 'yonex-astrox-99-pro-badminton-racket',
    name: 'Yonex Astrox 99 Pro Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 16999,
    originalPrice: 19500,
    rating: 5.0,
    reviewsCount: 46,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/badminton_racquet_carbon.webp',
      '/images/products/oriental-sports/yonex-astrox-43i.webp',
    ],
    description: 'Flagship offensive badminton racket engineered with high-modulus Namd graphite and Rotational Generator System for steep, powerful smashes.',
    features: [
      'Rotational Generator System counterbalances weight for rapid consecutive smashes',
      'Namd revolutionary graphite flexes and snaps back instantly',
      'Energy Boost Cap Plus maximizes shaft performance with torsional stability',
      'Isometric square head frame enlarges the sweet spot by 7%',
    ],
    specs: {
      'Frame': 'HM Graphite + Namd + Tungsten',
      'Shaft': 'HM Graphite + Namd',
      'Weight': '4U (Avg. 83g)',
      'Grip Size': 'G5',
      'Tension': '20–28 lbs',
      'Balance': 'Head Heavy',
    },
    seoTitle: 'Yonex Astrox 99 Pro Badminton Racket | Oriental Sports Pune',
    seoDescription: 'Buy authentic Yonex Astrox 99 Pro Badminton Racket at ₹16,999 from Oriental Sports Camp, Pune.',
  },
  {
    id: 'prod-badm-gr303i',
    slug: 'yonex-gr-303i-badminton-racket',
    name: 'Yonex GR 303I Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 1049,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 4.8,
    reviewsCount: 52,
    badge: 'BESTSELLER',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-gr-303i.webp',
      '/images/products/oriental-sports/yonex-gr-303i.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Aluminum frame badminton racket with steel shaft designed for beginners and recreational club players seeking durability and easy handling.',
    features: [
      'Durable aluminum head with steel shaft construction',
      'Isometric head shape for enlarged sweet spot',
      'Pre-strung with Yonex factory string',
      'Includes full head cover',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'GR 303I',
      'Quantity': '1 racket (1 Nos)',
      'Frame': 'Aluminum',
      'Shaft': 'Steel',
    },
    seoTitle: 'Yonex GR 303I Badminton Racket | Oriental Sports Pune',
    seoDescription: 'Buy Yonex GR 303I Badminton Racket for ₹1,049 at Oriental Sports Camp Pune.',
  },
  {
    id: 'prod-badm-zr100',
    slug: 'yonex-zr-100-badminton-racket',
    name: 'Yonex ZR 100 Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 1049,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 4.7,
    reviewsCount: 39,
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-zr-100.webp',
      '/images/products/oriental-sports/yonex-zr-100.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Reliable entry-level aluminum frame badminton racquet built for consistent recreational play and training sessions.',
    features: [
      'Sturdy isometric frame design',
      'Pre-strung with durable synthetic string',
      'Lightweight frame balance for smooth swings',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'ZR 100',
      'Quantity': '1 racket (1 Nos)',
      'Frame Material': 'Aluminum',
    },
    seoTitle: 'Yonex ZR 100 Badminton Racket | Oriental Sports Pune',
    seoDescription: 'Yonex ZR 100 Badminton Racket at ₹1,049. Original Yonex gear from Oriental Sports Pune.',
  },
  {
    id: 'prod-badm-nf8000i',
    slug: 'yonex-nanoflare-8000i-badminton-racket',
    name: 'Yonex Nanoflare 8000I Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 1650,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 4.9,
    reviewsCount: 44,
    badge: 'BESTSELLER',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-nanoflare-8000i.webp',
      '/images/products/oriental-sports/yonex-nanoflare-8000i.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Head-light graphite composite racket engineered for high aerodynamic swing speed, fast defensive recovery, and rapid counter-attacks.',
    features: [
      'Nanoflare aerodynamic Sonic Flare System frame',
      'Head-light balance for lightning racquet maneuverability',
      'Full graphite construction with slim shaft',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Nanoflare 8000I',
      'Quantity': '1 racket (1 Nos)',
      'Frame': 'Graphite / Sonic Flare System',
      'Balance': 'Head Light',
    },
    seoTitle: 'Yonex Nanoflare 8000I Badminton Racket | Oriental Sports Pune',
    seoDescription: 'Yonex Nanoflare 8000I Badminton Racket at ₹1,650. Fast speed and lightweight pickup at Oriental Sports Camp Pune.',
  },
  {
    id: 'prod-badm-attack9',
    slug: 'yonex-attack-9-badminton-racket',
    name: 'Yonex Attack 9 Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 2690,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 4.8,
    reviewsCount: 31,
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-attack-9.webp',
      '/images/products/oriental-sports/yonex-attack-9.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Powerful offensive racquet designed with head-heavy bias for smashing velocity and deep baseline clears.',
    features: [
      'High modulus graphite frame and shaft',
      'Head-heavy balance tuned for steep attack angles',
      'Supports high stringing tensions up to 30 lbs',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Attack 9',
      'Quantity': '1 racket (1 Nos)',
      'Material': 'High Modulus Graphite',
      'Balance': 'Head Heavy',
    },
    seoTitle: 'Yonex Attack 9 Badminton Racket | Oriental Sports Pune',
    seoDescription: 'Yonex Attack 9 Badminton Racket at ₹2,690. Smash power and graphite frame at Oriental Sports Pune.',
  },
  {
    id: 'prod-badm-nfspeed7',
    slug: 'yonex-nanoflare-speed-7-badminton-racket',
    name: 'Yonex Nanoflare Speed 7 Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 2690,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 4.9,
    reviewsCount: 28,
    badge: 'MATCH GRADE',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-nanoflare-speed-7.webp',
      '/images/products/oriental-sports/yonex-nanoflare-speed-7.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Aero-frame speed racquet engineered for fast doubles intercepts, net kills, and crisp repulsion power.',
    features: [
      'Aero Profile frame reduces air drag by up to 11%',
      'Ultra PEF vibration-damping carbon shaft',
      'Isometric expanded sweet spot technology',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Nanoflare Speed 7',
      'Quantity': '1 racket (1 Nos)',
      'Balance': 'Head Light',
    },
    seoTitle: 'Yonex Nanoflare Speed 7 Badminton Racket | Oriental Sports',
    seoDescription: 'Yonex Nanoflare Speed 7 Badminton Racket at ₹2,690. Fast doubles speed at Oriental Sports Pune.',
  },
  {
    id: 'prod-badm-voltric35i',
    slug: 'yonex-voltric-35i-badminton-racket',
    name: 'Yonex Voltric 35I Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 3600,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 4.9,
    reviewsCount: 36,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-voltric-35i.webp',
      '/images/products/oriental-sports/yonex-voltric-35i.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Tri-Voltage System racquet combining devastating smash power with swift racquet handling for intermediate and advanced players.',
    features: [
      'Yonex Tri-Voltage System delivers explosive smash weight with fast maneuverability',
      'Tungsten-infused grommet strips at frame 2 and 10 o’clock',
      'Full graphite isometric head',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Voltric 35I',
      'Quantity': '1 racket (1 Nos)',
      'Technology': 'Tri-Voltage System',
      'Balance': 'Head Heavy Power',
    },
    seoTitle: 'Yonex Voltric 35I Badminton Racket | Oriental Sports Pune',
    seoDescription: 'Yonex Voltric 35I Badminton Racket with Tri-Voltage System at ₹3,600. Oriental Sports Camp Pune.',
  },
  {
    id: 'prod-badm-astrox43i',
    slug: 'yonex-astrox-43i-badminton-racket',
    name: 'Yonex Astrox 43I Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 2690,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 4.8,
    reviewsCount: 42,
    badge: 'BESTSELLER',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-astrox-43i.webp',
      '/images/products/oriental-sports/yonex-astrox-43i.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Rotational Generator System racquet that counterbalances weight distribution across grip, T-joint, and frame top for steep attack angles.',
    features: [
      'Rotational Generator System for smooth transition between consecutive smashes',
      'Namd revolutionary graphite flexes and snaps back instantly',
      'Energy Boost Cap Plus maximizes shaft performance',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Astrox 43I',
      'Quantity': '1 racket (1 Nos)',
      'Technology': 'Rotational Generator System',
      'Balance': 'Head Heavy',
    },
    seoTitle: 'Yonex Astrox 43I Badminton Racket | Oriental Sports Pune',
    seoDescription: 'Yonex Astrox 43I Badminton Racket at ₹2,690. Rotational Generator System at Oriental Sports Pune.',
  },
  {
    id: 'prod-badm-arcsaber7play',
    slug: 'yonex-arcsaber-7-play-badminton-racket',
    name: 'Yonex Arcsaber 7 Play Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 5390,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 5.0,
    reviewsCount: 49,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-arcsaber-7-play.webp',
      '/images/products/oriental-sports/yonex-arcsaber-7-play.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Decisive shuttlecock hold and pinpoint control frame. Engineered with enhanced frame flexibility for ultimate shot accuracy and touch.',
    features: [
      'Enhanced Arcsaber frame structure holds the shuttle on the string bed longer',
      'Isometric extended sweet spot with Slim Shaft design',
      'Even balance tuned for precision singles and doubles play',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Arcsaber 7 Play',
      'Quantity': '1 racket (1 Nos)',
      'Balance': 'Even Balance Control',
      'Material': 'High Modulus Carbon Graphite',
    },
    seoTitle: 'Yonex Arcsaber 7 Play Badminton Racket | Oriental Sports',
    seoDescription: 'Yonex Arcsaber 7 Play Badminton Racket at ₹5,390. Match grade shuttle hold and control at Oriental Sports Pune.',
  },
  {
    id: 'prod-badm-mp29',
    slug: 'yonex-muscle-power-29-badminton-racket',
    name: 'Yonex Muscle Power 29 Badminton Racket',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'badminton-rackets',
    subcategoryName: 'Badminton Rackets',
    productType: 'racket',
    brand: 'Yonex',
    price: 4490,
    currency: 'INR',
    quantityUnit: '1 racket',
    rating: 4.9,
    reviewsCount: 35,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-muscle-power-29.webp',
      '/images/products/oriental-sports/yonex-muscle-power-29.jpg',
      '/images/products/badminton_racquet_carbon.webp',
    ],
    description: 'Muscle Power frame technology locates string on rounded archways that eliminate stress-load and fatigue through contact friction.',
    features: [
      'Muscle Power rounded frame channels transfer full energy into the shuttle',
      'High rigidity graphite frame with vibration isolation',
      'Exceptional string bed life and solid hitting feel',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Muscle Power 29',
      'Quantity': '1 racket (1 Nos)',
      'Frame': 'Muscle Power High Modulus Graphite',
    },
    seoTitle: 'Yonex Muscle Power 29 Badminton Racket | Oriental Sports',
    seoDescription: 'Yonex Muscle Power 29 Badminton Racket at ₹4,490. Legendary Muscle Power frame at Oriental Sports Pune.',
  },

  // ==========================================================================
  // 4. BADMINTON — SHUTTLECOCKS (EXCEL INVENTORY)
  // ==========================================================================
  {
    id: 'prod-shuttle-mavis350',
    slug: 'yonex-mavis-350-shuttlecock',
    name: 'Yonex Mavis-350 Nylon Shuttlecocks',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'synthetic-shuttlecocks',
    subcategoryName: 'Nylon / Synthetic Shuttlecocks',
    productType: 'shuttlecock',
    brand: 'Yonex',
    price: 1650,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Yellow',
    rating: 4.9,
    reviewsCount: 110,
    badge: 'BESTSELLER',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-mavis-350.webp',
      '/images/products/oriental-sports/yonex-mavis-350.jpg',
    ],
    description: 'The industry standard precision nylon shuttlecock engineered with natural Portuguese cork base and Wing-Rib lattice design.',
    features: [
      'Precision manufactured nylon skirt with natural cork base',
      'Flight recovery within 0.02 seconds of smash impact',
      'Up to 4-5 times more durable than conventional nylon shuttles',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Mavis-350',
      'Color': 'Yellow',
      'Quantity': '1 piece (1 Nos)',
      'Base': 'Natural Cork Base',
      'Skirt': 'Precision Nylon',
    },
    seoTitle: 'Yonex Mavis-350 Nylon Shuttlecocks | Oriental Sports Pune',
    seoDescription: 'Yonex Mavis-350 Yellow Nylon Shuttlecock at ₹1,650. Genuine Yonex stock at Oriental Sports Camp Pune.',
  },
  {
    id: 'prod-shuttle-mavis350i',
    slug: 'yonex-mavis-350i-shuttlecock',
    name: 'Yonex Mavis-350i Nylon Shuttlecocks',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'synthetic-shuttlecocks',
    subcategoryName: 'Nylon / Synthetic Shuttlecocks',
    productType: 'shuttlecock',
    brand: 'Yonex',
    price: 1650,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Yellow',
    rating: 4.8,
    reviewsCount: 46,
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-mavis-350i.webp',
      '/images/products/oriental-sports/yonex-mavis-350i.jpg',
    ],
    description: 'Precision engineered nylon shuttlecock optimized for Indian playing conditions and club tournament sessions.',
    features: [
      'High-durability synthetic skirt',
      'Consistent flight trajectory and accurate drop distance',
      'Tested for stable rotational recovery',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Mavis-350i',
      'Color': 'Yellow',
      'Quantity': '1 piece (1 Nos)',
    },
    seoTitle: 'Yonex Mavis-350i Shuttlecocks | Oriental Sports Pune',
    seoDescription: 'Yonex Mavis-350i Shuttlecocks in Yellow at ₹1,650. Available at Oriental Sports Pune.',
  },
  {
    id: 'prod-shuttle-mavis600',
    slug: 'yonex-mavis-600-shuttlecock',
    name: 'Yonex Mavis-600 Nylon Shuttlecocks',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'synthetic-shuttlecocks',
    subcategoryName: 'Nylon / Synthetic Shuttlecocks',
    productType: 'shuttlecock',
    brand: 'Yonex',
    price: 1680,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Green / Yellow',
    rating: 4.9,
    reviewsCount: 38,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-mavis-600.webp',
      '/images/products/oriental-sports/yonex-mavis-600.jpg',
    ],
    description: 'Advanced flight profile nylon shuttlecock engineered with feather-like arc and parabolic deceleration.',
    features: [
      'Closest trajectory profile to natural feather shuttlecocks',
      'Reinforced rib structural support for high-impact durability',
      'High visibility Green / Yellow skirt',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Mavis-600',
      'Color': 'Green / Yellow',
      'Quantity': '1 piece (1 Nos)',
    },
    seoTitle: 'Yonex Mavis-600 Nylon Shuttlecocks | Oriental Sports Pune',
    seoDescription: 'Yonex Mavis-600 Nylon Shuttlecock at ₹1,680. Feather-like flight curve at Oriental Sports Pune.',
  },
  {
    id: 'prod-shuttle-mavis500',
    slug: 'yonex-mavis-500-shuttlecock',
    name: 'Yonex Mavis-500 Nylon Shuttlecocks',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'synthetic-shuttlecocks',
    subcategoryName: 'Nylon / Synthetic Shuttlecocks',
    productType: 'shuttlecock',
    brand: 'Yonex',
    price: 1650,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Yellow',
    rating: 4.8,
    reviewsCount: 29,
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-mavis-500.webp',
      '/images/products/oriental-sports/yonex-mavis-500.jpg',
    ],
    description: 'Consistent flight nylon shuttlecock with high rotational stability and rugged club longevity.',
    features: [
      'Tear-resistant synthetic skirt matrix',
      'Solid cork striking cap for crisp sound on impact',
      'Calibrated for standard temperature ranges',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Mavis-500',
      'Color': 'Yellow',
      'Quantity': '1 piece (1 Nos)',
    },
    seoTitle: 'Yonex Mavis-500 Shuttlecock | Oriental Sports Pune',
    seoDescription: 'Yonex Mavis-500 Yellow Shuttlecock at ₹1,650. Verified pricing at Oriental Sports Pune.',
  },
  {
    id: 'prod-shuttle-mavis200i',
    slug: 'mavis-200i-shuttlecock',
    name: 'Mavis-200i Shuttlecock',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'synthetic-shuttlecocks',
    subcategoryName: 'Nylon / Synthetic Shuttlecocks',
    productType: 'shuttlecock',
    brand: 'Mavis',
    price: 750,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Yellow',
    rating: 4.7,
    reviewsCount: 54,
    badge: 'BESTSELLER',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/mavis-200i.webp',
      '/images/products/oriental-sports/mavis-200i.jpg',
    ],
    description: 'Cost-effective synthetic training shuttlecock for academies, warm-ups, and recreational play.',
    features: [
      'Durable yellow synthetic skirt for high contrast against walls and lighting',
      'Solid flight characteristics for drills and practice games',
      'Budget-friendly price point for daily play',
    ],
    specs: {
      'Brand': 'Mavis',
      'Model': 'Mavis-200i',
      'Color': 'Yellow',
      'Quantity': '1 piece (1 Nos)',
    },
    seoTitle: 'Mavis-200i Shuttlecock | Oriental Sports Pune',
    seoDescription: 'Mavis-200i Shuttlecock at ₹750. Quality synthetic training shuttle at Oriental Sports Pune.',
  },
  {
    id: 'prod-shuttle-mavis10',
    slug: 'yonex-mavis-10-shuttlecock',
    name: 'Yonex Mavis-10 Nylon Shuttlecocks',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'synthetic-shuttlecocks',
    subcategoryName: 'Nylon / Synthetic Shuttlecocks',
    productType: 'shuttlecock',
    brand: 'Yonex',
    price: 990,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'Yellow',
    rating: 4.7,
    reviewsCount: 33,
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-mavis-10.webp',
      '/images/products/oriental-sports/yonex-mavis-10.jpg',
    ],
    description: 'Starter nylon shuttlecock offering reliable flight and high skirt elasticity for casual and outdoor badminton.',
    features: [
      'High-elasticity nylon lattice',
      'Smooth aerodynamic skirt curvature',
      'Optimized for recreational matches and backyard games',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'Mavis-10',
      'Color': 'Yellow',
      'Quantity': '1 piece (1 Nos)',
    },
    seoTitle: 'Yonex Mavis-10 Shuttlecock | Oriental Sports Pune',
    seoDescription: 'Yonex Mavis-10 Yellow Shuttlecock at ₹990. Genuine sports inventory at Oriental Sports Pune.',
  },
  {
    id: 'prod-shuttle-as2',
    slug: 'yonex-as2-feather-shuttlecock',
    name: 'Yonex AS2 Feather Shuttlecock',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'feather-shuttlecocks',
    subcategoryName: 'Feather Shuttlecocks',
    productType: 'shuttlecock',
    brand: 'Yonex',
    price: 6060,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'White',
    rating: 5.0,
    reviewsCount: 42,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/oriental-sports/yonex-as2-feather.webp',
      '/images/products/oriental-sports/yonex-as2-feather.jpg',
    ],
    description: 'Tournament-grade Aerosensa AS-2 goose feather shuttlecock engineered for precision flight, accurate speed, and international sanctioned matches.',
    features: [
      'Selected 100% natural goose feathers',
      'Solid dual-layer Portuguese natural cork base',
      'Strictly flight-tested and speed-graded at Yonex facilities',
    ],
    specs: {
      'Brand': 'Yonex',
      'Model': 'AS2 (Aerosensa 2)',
      'Color': 'White',
      'Quantity': '1 piece (1 Nos)',
      'Feather Type': '100% Goose Feather',
    },
    seoTitle: 'Yonex AS2 Feather Shuttlecock | Oriental Sports Pune',
    seoDescription: 'Yonex Aerosensa AS2 Feather Shuttlecock at ₹6,060. Match-grade tournament shuttles at Oriental Sports Pune.',
  },
  {
    id: 'prod-shuttle-acbtr',
    slug: 'acbtr-feather-shuttlecock',
    name: 'ACBTR Shuttlecock',
    category: 'badminton',
    categoryName: 'Badminton',
    subcategory: 'feather-shuttlecocks',
    subcategoryName: 'Feather Shuttlecocks',
    productType: 'shuttlecock',
    brand: 'ACBTR',
    price: 4980,
    currency: 'INR',
    quantityUnit: '1 piece',
    color: 'White',
    rating: 4.8,
    reviewsCount: 21,
    badge: 'MATCH GRADE',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/products/oriental-sports/acbtr-feather.webp',
      '/images/products/oriental-sports/acbtr-feather.jpg',
    ],
    description: 'Match grade white feather shuttlecock designed for club tournaments, precise trajectory, and high-velocity smash durability.',
    features: [
      'Carefully selected white feathers with uniform spine thickness',
      'Multi-layer natural cork base for clean repulsion feel',
      'Stable flight curve and consistent landing precision',
    ],
    specs: {
      'Brand': 'ACBTR',
      'Model': 'ACBTR Match Shuttlecock',
      'Color': 'White',
      'Quantity': '1 piece (1 Nos)',
      'Type': 'Feather Shuttlecock',
    },
    seoTitle: 'ACBTR Feather Shuttlecock | Oriental Sports Pune',
    seoDescription: 'ACBTR Feather Shuttlecock at ₹4,980. Available at Oriental Sports MG Road Camp, Pune.',
  },

  // ==========================================================================
  // 5. PICKLEBALL
  // ==========================================================================
  {
    id: 'prod-pb-01',
    slug: 'oriental-pro-carbon-pickleball-paddle',
    name: 'Toray T700 Raw Carbon Pickleball Paddle',
    category: 'pickleball',
    categoryName: 'Pickleball',
    subcategory: 'pickleball-paddles',
    subcategoryName: 'Pickleball Paddles',
    productType: 'paddle',
    brand: 'Oriental Pro',
    price: 7499,
    originalPrice: 8999,
    rating: 4.9,
    reviewsCount: 38,
    badge: 'BESTSELLER',
    isFeatured: true,
    inStock: true,
    shopifyId: 'gid://shopify/Product/pb01',
    shopifyVariantId: 'gid://shopify/ProductVariant/pb01-v1',
    images: [
      '/images/products/pickleball_paddle_toray.webp',
      '/images/categories/pickleball_category.webp',
    ],
    description: 'Engineered with friction-textured Japanese Toray T700 raw carbon fiber and a 16mm vibration-dampening polypropylene honeycomb core.',
    features: [
      'USA Pickleball approved tournament dimensions',
      'Raw textured Toray T700 carbon face for maximum RPM spin',
      '16mm Reactive Polymer Honeycomb core for giant sweet spot',
    ],
    specs: {
      'Core Thickness': '16 mm Honeycomb Polymer',
      'Surface': 'Toray T700 Raw Textured Carbon',
      'Average Weight': '225 g / 7.9 oz',
    },
    variants: [
      { id: 'v-std', name: '16mm Control Edition', price: 7499, inStock: true },
      { id: 'v-pwr', name: '14mm Power Edition', price: 7499, inStock: true },
    ],
  },
  {
    id: 'prod-pb-02',
    slug: 'dura-fast-40-outdoor-pickleball-pack-6',
    name: 'Dura 40-Hole Outdoor Tournament Pickleballs (Pack of 6)',
    category: 'pickleball',
    categoryName: 'Pickleball',
    subcategory: 'pickleball-balls',
    subcategoryName: 'Pickleball Balls',
    productType: 'ball',
    brand: 'Oriental Match',
    price: 1899,
    originalPrice: 2200,
    rating: 4.8,
    reviewsCount: 54,
    badge: 'MATCH GRADE',
    isFeatured: false,
    inStock: true,
    images: [
      'https://images.unsplash.com/photo-1711996151738-657bd95b7cdb?auto=format&fit=crop&w=800&q=80',
    ],
    description: 'Rotomolded one-piece seamless tournament balls with 40 precision laser-drilled holes for outdoor court play.',
    features: [
      'USAPA tournament approved for sanctioned play',
      'Aerodynamic 40-hole pattern for true flight in windy outdoor conditions',
    ],
    specs: {
      'Holes': '40 Precision Drilled Holes',
      'Diameter': '74 mm',
      'Pack Quantity': '6 Tournament Balls',
    },
  },
  {
    id: 'prod-pb-03',
    slug: 'oriental-portable-pickleball-net-system',
    name: 'Tournament Regulation Quick-Set Portable Pickleball Net',
    category: 'pickleball',
    categoryName: 'Pickleball',
    subcategory: 'pickleball-nets',
    subcategoryName: 'Pickleball Nets',
    productType: 'net',
    brand: 'Oriental Pro',
    price: 11499,
    rating: 4.9,
    reviewsCount: 17,
    badge: 'ORIENTAL EXCLUSIVE',
    isFeatured: false,
    inStock: true,
    images: [
      '/images/categories/pickleball_category.webp',
    ],
    description: 'Official USAPA 22-foot regulation portable net system featuring powder-coated steel interlocking oval tubing.',
    features: [
      '22 ft width x 36 inch side height regulation',
      'Wide oval steel base structure resists tip-over',
    ],
    specs: {
      'Dimensions': '22 Feet x 36 Inches',
      'Frame Material': 'Heavy Gauge Powder-Coated Steel',
    },
  },

  // ==========================================================================
  // 6. TENNIS
  // ==========================================================================
  {
    id: 'prod-ten-01',
    slug: 'pro-tour-300g-graphite-tennis-racquet',
    name: 'Pro Tour 300g High-Modulus Graphite Tennis Racquet',
    category: 'tennis',
    categoryName: 'Tennis',
    subcategory: 'tennis-rackets',
    subcategoryName: 'Tennis Racquets',
    productType: 'racket',
    brand: 'Oriental Pro',
    price: 13999,
    originalPrice: 15500,
    rating: 4.9,
    reviewsCount: 31,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      '/images/products/tennis_racquet_pro.webp',
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80',
    ],
    description: 'Tour balanced 300g unstrung frame featuring high modulus braided carbon fiber and Spin Vortex grommets.',
    features: [
      '100 sq inch head size for a generous sweet spot with pinpoint accuracy',
      'Braided Graphite + Kevlar layup for buttery impact feel',
    ],
    specs: {
      'Head Size': '100 sq. in. / 645 cm²',
      'Unstrung Weight': '300 g / 10.6 oz',
      'String Pattern': '16 Mains x 19 Crosses',
    },
  },
  {
    id: 'prod-ten-02',
    slug: 'all-court-pressurized-tennis-balls-can-of-3',
    name: 'All-Court High-Altitude Pressurized Tennis Balls (Can of 3)',
    category: 'tennis',
    categoryName: 'Tennis',
    subcategory: 'tennis-balls',
    subcategoryName: 'Tennis Balls',
    productType: 'ball',
    brand: 'Oriental Match',
    price: 499,
    rating: 4.8,
    reviewsCount: 62,
    badge: 'BESTSELLER',
    isFeatured: false,
    inStock: true,
    images: [
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80',
    ],
    description: 'ITF approved premium woven felt tennis balls pressurised with pure nitrogen core for prolonged bounce life on hard acrylic courts.',
    features: [
      'ITF tournament certified for sanctioned competition',
      'Extra-duty woven English wool felt for extreme abrasive resistance',
    ],
    specs: {
      'Felt': 'Extra Duty Woven Wool Blend',
      'Core': 'High-Density Natural Rubber Nitrogen Core',
      'Pack Quantity': '3 Balls per Pressurized Metal Can',
    },
  },

  // ==========================================================================
  // 7. TABLE TENNIS
  // ==========================================================================
  {
    id: 'prod-tt-01',
    slug: 'championship-25mm-rollaway-table-tennis-table',
    name: 'Championship 25mm ITTF Standard Rollaway Table Tennis Table',
    category: 'table-tennis',
    categoryName: 'Table Tennis',
    subcategory: 'table-tennis-tables',
    subcategoryName: 'Table Tennis Tables',
    productType: 'table',
    brand: 'Oriental Pro',
    price: 34999,
    originalPrice: 38000,
    rating: 5.0,
    reviewsCount: 15,
    badge: 'MATCH GRADE',
    isFeatured: true,
    inStock: true,
    images: [
      'https://images.unsplash.com/photo-1534158914592-062992fbe900?auto=format&fit=crop&w=800&q=80',
    ],
    description: 'Heavy-duty 25mm multi-coated tournament surface delivering perfectly consistent ball bounce and anti-glare finish across the entire table bed.',
    features: [
      'Official 25mm MDF high-density playing top with repeatable 23-26cm bounce',
      '50mm heavy-gauge steel undercarriage frame with scratch-proof powder coat',
    ],
    specs: {
      'Top Thickness': '25 mm High-Density MDF',
      'Frame Profile': '50 x 20 mm Heavy Gauge Steel',
    },
  },
  {
    id: 'prod-tt-02',
    slug: 'pro-carbon-7-ply-table-tennis-bat',
    name: 'Pro Carbon 7-Ply Offensive Table Tennis Bat with Tension Rubbers',
    category: 'table-tennis',
    categoryName: 'Table Tennis',
    subcategory: 'table-tennis-bats',
    subcategoryName: 'Table Tennis Bats',
    productType: 'bat',
    brand: 'Oriental Match',
    price: 3299,
    rating: 4.8,
    reviewsCount: 27,
    isFeatured: false,
    inStock: true,
    images: [
      'https://images.unsplash.com/photo-1534158914592-062992fbe900?auto=format&fit=crop&w=800&q=80',
    ],
    description: '5 wood + 2 carbon ply offensive blade paired with ITTF-approved 2.1mm high-tension spin rubbers.',
    features: [
      '5-ply pure Ayous wood core bonded with 2 layers of micro-carbon weave',
      'ITTF certified tensor rubber sheets with high friction coefficient',
    ],
    specs: {
      'Blade Layup': '5 Wood + 2 Carbon',
      'Rubber': '2.1 mm High Elastic Tensor Rubbers',
    },
  },

  // ==========================================================================
  // 8. FITNESS
  // ==========================================================================
  {
    id: 'prod-fit-01',
    slug: 'commercial-urethane-hex-dumbbell-pair',
    name: 'Commercial Solid Steel Urethane Hex Dumbbells (Pair)',
    category: 'fitness',
    categoryName: 'Fitness & Conditioning',
    subcategory: 'fitness-weights',
    subcategoryName: 'Weights & Barbells',
    productType: 'fitness',
    brand: 'Oriental Iron',
    price: 4499,
    rating: 4.9,
    reviewsCount: 47,
    badge: 'BESTSELLER',
    isFeatured: true,
    inStock: true,
    images: [
      'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80',
    ],
    description: 'Drop-forged solid steel dumbbells encapsulated in odorless high-grade virgin urethane that will never chip, crack, or damage facility flooring.',
    features: [
      'Precision welded solid steel heads that never loosen or spin',
      'Hard chrome knurled ergonomic handle (32mm diameter) for secure grip',
    ],
    specs: {
      'Head Material': 'Solid Cast Steel Encapsulated in Virgin Urethane',
      'Handle': 'Ergonomic Medium Knurl Hard Chrome',
    },
    variants: [
      { id: 'v-5kg', name: '5 kg Pair', price: 4499, inStock: true },
      { id: 'v-10kg', name: '10 kg Pair', price: 7999, inStock: true },
      { id: 'v-15kg', name: '15 kg Pair', price: 11499, inStock: true },
      { id: 'v-20kg', name: '20 kg Pair', price: 14999, inStock: true },
    ],
    sizes: ['5 kg Pair', '10 kg Pair', '15 kg Pair', '20 kg Pair'],
  },

  // ==========================================================================
  // 9. RECREATION
  // ==========================================================================
  {
    id: 'prod-rec-01',
    slug: 'championship-20mm-birch-carrom-board',
    name: 'Pune Championship 20mm English Birch Carrom Board with Stand',
    category: 'recreation',
    categoryName: 'Recreation & Club Games',
    subcategory: 'recreation-boards',
    subcategoryName: 'Carrom & Club Boards',
    productType: 'board',
    brand: 'Oriental Heritage',
    price: 12999,
    originalPrice: 14500,
    rating: 5.0,
    reviewsCount: 33,
    badge: 'ORIENTAL EXCLUSIVE',
    isFeatured: true,
    inStock: true,
    images: [
      'https://images.unsplash.com/photo-1768518354646-33833e95a24d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1652558973183-a3f046921163?auto=format&fit=crop&w=800&q=80',
    ],
    description: 'Precision milled 20mm waterproof English Birch plywood playing surface framed with 3 x 2 inch seasoned rosewood re-bounce borders.',
    features: [
      'Official All India Carrom Federation (AICF) tournament playing area 29 x 29 inches',
      'Heavy 3 x 2 inch solid hardwood frame with fast rebound natural rubber inlays',
    ],
    specs: {
      'Board Surface': '20 mm Hand-Polished English Birch Ply',
      'Frame Size': '3 x 2 Inch Seasoned Kikar / Rosewood Borders',
    },
  },

  // ==========================================================================
  // 10. ACCESSORIES
  // ==========================================================================
  {
    id: 'prod-acc-01',
    slug: 'oriental-pro-tour-6-racquet-thermal-bag',
    name: 'Oriental Pro Tour 6-Racquet Thermal Gear Bag',
    category: 'accessories',
    categoryName: 'Accessories & Protection',
    subcategory: 'accessories-bags',
    subcategoryName: 'Kit Bags',
    productType: 'bag',
    brand: 'Oriental Pro',
    price: 3999,
    rating: 4.9,
    reviewsCount: 29,
    badge: 'ORIENTAL EXCLUSIVE',
    isFeatured: true,
    inStock: true,
    images: [
      'https://images.unsplash.com/photo-1672223303533-05fddcbf6e6c?auto=format&fit=crop&w=800&q=80',
    ],
    description: 'Crafted with waterproof ballistic nylon and an insulated Thermoguard racquet compartment protecting high-tension strings.',
    features: [
      'Holds up to 6 tennis or 9 badminton racquets safely',
      'ThermoGuard silver foil lining prevents string tension loss',
    ],
    specs: {
      'Material': '1680D Ballistic Cordura Nylon',
      'Dimensions': '76 x 32 x 30 cm',
    },
  },
  {
    id: 'prod-acc-02',
    slug: 'athletic-knee-compression-brace-pair-silicone-ring',
    name: 'Performance Court Knee Compression Sleeves (Pair)',
    category: 'accessories',
    categoryName: 'Accessories & Protection',
    subcategory: 'accessories-guards',
    subcategoryName: 'Protection & Support',
    productType: 'protection',
    brand: 'Oriental Match',
    price: 1599,
    rating: 4.8,
    reviewsCount: 43,
    badge: 'BESTSELLER',
    isFeatured: false,
    inStock: true,
    images: [
      'https://images.unsplash.com/photo-1672223303533-05fddcbf6e6c?auto=format&fit=crop&w=800&q=80',
    ],
    description: '3D circular knitted medical-grade compression sleeve with patella gel ring pad and dual lateral spring stabilizers.',
    features: [
      'Medical grade graduated compression for joint support',
      'Double silicone wave anti-slip strips prevent slipping down the thigh',
    ],
    specs: {
      'Material': '68% Polyamide, 32% Spandex with Silicone Inlays',
      'Package': '1 Pair (Left and Right)',
    },
    sizes: ['Medium (36-42cm)', 'Large (42-48cm)', 'XL (48-54cm)'],
  },
];

const CUSTOM_PRODUCTS: Product[] = (customProductsData as any[]).map((p) => ({
  ...p,
  category: p.category || 'accessories',
  categoryName: p.categoryName || 'Accessories & Protection',
  productType: p.productType || 'gear',
  brand: p.brand || 'Oriental Sports',
  price: Number(p.price) || 0,
  rating: p.rating ?? 4.9,
  reviewsCount: p.reviewsCount ?? 12,
  inStock: p.inStock !== false,
  images: Array.isArray(p.images) && p.images.length > 0 ? p.images : ['/images/products/oriental-sports/sg-scorer-classic.webp'],
  features: Array.isArray(p.features) ? p.features : [p.description || ''],
  specs: p.specs || { 'Brand': p.brand || 'Oriental Sports' },
}));

export const PRODUCTS: Product[] = [
  ...CUSTOM_PRODUCTS,
  ...CORE_PRODUCTS,
  ...GYM_PRODUCTS,
  ...EXERCISE_BIKES,
  ...TABLES_PRODUCTS,
  ...COUGAR_PRODUCTS,
];

let supabaseLiveItems: Product[] = [];
let cloudDeletedSlugs = new Set<string>();

/**
 * Once the built-in catalog has been seeded into Supabase (every seeded row
 * carries `metadata.storefront`), Supabase is the single source of truth:
 * a built-in product with no matching row is deleted, and the old tombstone
 * list / localStorage product caches are ignored. The slug set is persisted
 * so returning visitors get correct first paint before the network fetch.
 */
const CATALOG_STATE_KEY = 'os_live_catalog';
const CATALOG_ROWS_KEY = 'os_live_rows';
const catalogState = { seeded: false, slugs: new Set<string>() };

/** A seeded row's `metadata.storefront` is just the bundled product, so it is
 *  dropped before caching and restored on read. Keeps the cache ~8x smaller. */
function stripRows(rows: any[]): any[] {
  return rows.map((r) => {
    if (!r?.metadata?.storefront) return r;
    const { storefront, ...metadata } = r.metadata;
    return { ...r, metadata: { ...metadata, sf: 1 } };
  });
}
function restoreRows(rows: any[]): any[] {
  return rows.map((r) => {
    if (!r?.metadata?.sf) return r;
    const base = PRODUCTS.find((b) => b.slug === r.slug);
    if (!base) return r;
    const { sf, ...metadata } = r.metadata;
    return { ...r, metadata: { ...metadata, storefront: base } };
  });
}

export async function fetchDeletedProductsTombstone(): Promise<Set<string>> {
  if (catalogState.seeded) return cloudDeletedSlugs;
  try {
    const res = await fetch('https://res.cloudinary.com/kvdrimse/raw/upload/os_deleted_products', {
      cache: 'no-store',
    });
    if (res.ok) {
      const arr = await res.json();
      if (Array.isArray(arr)) {
        const prevSize = cloudDeletedSlugs.size;
        arr.forEach((item) => {
          if (typeof item === 'string' && item.trim()) {
            cloudDeletedSlugs.add(item.toLowerCase().trim());
          }
        });
        if (typeof window !== 'undefined') {
          try {
            const raw = localStorage.getItem('os_deleted_products');
            const localArr: string[] = raw ? JSON.parse(raw) : [];
            const merged = Array.from(new Set([...localArr, ...arr]));
            localStorage.setItem('os_deleted_products', JSON.stringify(merged));

            // Clean custom products in localStorage if any match deleted
            const custRaw = localStorage.getItem('os_custom_products');
            if (custRaw) {
              const cust = JSON.parse(custRaw);
              if (Array.isArray(cust)) {
                const cleaned = cust.filter(
                  (p: any) =>
                    !cloudDeletedSlugs.has(String(p.id || '').toLowerCase().trim()) &&
                    !cloudDeletedSlugs.has(String(p.slug || '').toLowerCase().trim()) &&
                    !cloudDeletedSlugs.has(String(p.name || '').toLowerCase().trim())
                );
                if (cleaned.length !== cust.length) {
                  localStorage.setItem('os_custom_products', JSON.stringify(cleaned));
                }
              }
            }
          } catch {}
          if (cloudDeletedSlugs.size > prevSize) {
            window.dispatchEvent(new CustomEvent('os_catalog_updated'));
          }
        }
      }
    }
  } catch {}
  return cloudDeletedSlugs;
}

export async function fetchLiveSupabaseProducts(): Promise<Product[]> {
  if (typeof window === 'undefined') return [];
  try {
    await fetchDeletedProductsTombstone().catch(() => {});
    const supaUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tvfzfvurqewgvnnhhhad.supabase.co';
    const supaKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_WAr2l8gZ0bvYJSY0x1murQ_OGSoDB50';
    if (!supaUrl || !supaKey) return [];
    const res = await fetch(`${supaUrl}/rest/v1/products?select=*&order=created_at.desc`, {
      headers: {
        apikey: supaKey,
        Authorization: `Bearer ${supaKey}`,
      },
    });
    if (res.ok) {
      applySupabaseRows(await res.json(), true);
    }
  } catch {}
  return supabaseLiveItems;
}

/**
 * Turn raw `products` rows into the live catalog. Runs from the network fetch
 * and, at startup, from the cached rows in localStorage so a returning visitor
 * sees admin-created products on first paint instead of after a round trip.
 */
function applySupabaseRows(data: any[], persist: boolean): void {
  // An empty answer is never trusted as "everything was deleted".
  if (!Array.isArray(data) || data.length === 0) return;
    const seeded = data.some((p: any) => p?.metadata?.storefront);
    if (seeded) {
      catalogState.seeded = true;
      catalogState.slugs = new Set<string>(data.map((p: any) => String(p.slug || '')).filter(Boolean));
      cloudDeletedSlugs.clear();
      if (persist) {
        try {
          localStorage.setItem(
            CATALOG_STATE_KEY,
            JSON.stringify({ seeded: true, slugs: Array.from(catalogState.slugs) })
          );
          localStorage.setItem(CATALOG_ROWS_KEY, JSON.stringify(stripRows(data)));
          localStorage.removeItem('os_deleted_products');
          localStorage.removeItem('os_custom_products');
        } catch {}
      }
    }
    const activeData = data.filter((p: any) => {
      if (seeded) return true;
      const id = String(p.id || '').toLowerCase().trim();
      const slug = String(p.slug || '').toLowerCase().trim();
      const name = String(p.name || '').toLowerCase().trim();
      if (id && cloudDeletedSlugs.has(id)) return false;
      if (slug && cloudDeletedSlugs.has(slug)) return false;
      if (name && cloudDeletedSlugs.has(name)) return false;
      return true;
    });
    supabaseLiveItems = activeData.map((p: any): Product => {
      const status: 'draft' | 'published' | 'archived' =
        p.metadata?.status || (p.in_stock ? 'published' : 'draft');
      const stock_quantity = Number(p.metadata?.stock_quantity ?? (p.in_stock ? 10 : 0));
      const low_stock_threshold = Number(p.metadata?.low_stock_threshold ?? 5);
      const inStock = status === 'published' && stock_quantity > 0;
      const slug = p.slug || 'product';
      const cat = (p.category_slug || 'accessories') as SportCategory;
      const categoryNameMap: Record<string, string> = {
        cricket: 'Cricket',
        badminton: 'Badminton',
        football: 'Football',
        tennis: 'Tennis',
        pickleball: 'Pickleball',
        'table-tennis': 'Table Tennis',
        'gym-equipment': 'Gym & Strength',
        fitness: 'Fitness & Recovery',
        recreation: 'Recreation',
        accessories: 'Accessories & Protection',
      };
      const categoryName = categoryNameMap[cat] || (cat.charAt(0).toUpperCase() + cat.slice(1));
      
      const defaultSubcategoryMap: Record<string, { id: string; name: string }> = {
        tennis: { id: 'tennis-rackets', name: 'Tennis Racquets' },
        cricket: { id: 'cricket-bats', name: 'Cricket Bats' },
        badminton: { id: 'badminton-racquets', name: 'Badminton Racquets' },
        football: { id: 'footballs', name: 'Footballs' },
        pickleball: { id: 'pickleball-paddles', name: 'Pickleball Paddles' },
        'table-tennis': { id: 'table-tennis-tables', name: 'Table Tennis Tables' },
        'gym-equipment': { id: 'gym-strength', name: 'Gym & Strength' },
        fitness: { id: 'fitness-recovery', name: 'Fitness & Recovery' },
        recreation: { id: 'recreation', name: 'Recreation' },
        accessories: { id: 'accessories', name: 'Accessories' },
      };

      const defaultSub = defaultSubcategoryMap[cat] || { id: cat, name: categoryName };
      const subcategory = p.subcategory || defaultSub.id;
      const subcategoryName = p.subcategoryName || defaultSub.name;
      const productType = (p.productType || (cat === 'cricket' ? 'bat' : cat === 'badminton' || cat === 'tennis' ? 'racket' : cat === 'football' ? 'ball' : 'gear')) as any;

      // Specifications entered in the admin: ordered label/value rows.
      const specRows: { label: string; value: string }[] | undefined = Array.isArray(p.metadata?.spec_rows)
        ? p.metadata.spec_rows
            .map((r: any) => ({ label: String(r?.label ?? '').trim(), value: String(r?.value ?? '').trim() }))
            .filter((r: { label: string; value: string }) => r.label && r.value)
        : undefined;
      const enquireWhatsapp = p.metadata?.enquire_whatsapp === true;

      const row: Product = {
        id: p.id || `prod-${slug}`,
        slug,
        name: p.name || 'Product',
        category: cat,
        categoryName,
        subcategory,
        subcategoryName,
        productType,
        brand: p.brand || 'Oriental Sports',
        price: Number(p.price) || 0,
        originalPrice: p.compare_at_price ? Number(p.compare_at_price) : undefined,
        rating: p.rating ?? 4.9,
        reviewsCount: p.review_count ?? p.reviewsCount ?? 12,
        inStock,
        status,
        stock_quantity,
        low_stock_threshold,
        images: Array.isArray(p.images) && p.images.length > 0 ? p.images : ['/images/products/oriental-sports/sg-scorer-classic.webp'],
        imageFit: p.metadata?.image_fit === 'contain' || p.metadata?.image_fit === 'fill' ? p.metadata.image_fit : 'cover',
        videoUrl: p.metadata?.video_url || undefined,
        specSheetUrl: p.metadata?.spec_sheet_url || undefined,
        description: p.description || '',
        features: Array.isArray(p.features) ? p.features : [p.description || ''],
        specs: specRows ? Object.fromEntries(specRows.map((r) => [r.label, r.value])) : (p.specs || { 'Brand': p.brand || 'Oriental Sports' }),
        specRows,
        enquireWhatsapp,
        variants: p.variants,
        sizes: p.sizes,
      };

      // Seeded built-in product: start from its full original record
      // (id, specs, features, sub-category, badges...) and overlay only
      // the fields the admin can edit, so nothing is lost or reshuffled.
      const sf = p.metadata?.storefront as Product | undefined;
      if (!sf) return row;
      const sameCategory = sf.category === cat;
      // Postgres jsonb does not keep object key order, so put the specs
      // back in their original display order (Brand, Model, ...).
      const refSpecs = PRODUCTS.find((b) => b.slug === slug)?.specs;
      const specs: Record<string, string> =
        refSpecs && sf.specs
          ? Object.fromEntries([
              ...Object.keys(refSpecs).filter((k) => k in sf.specs).map((k) => [k, sf.specs[k]]),
              ...Object.keys(sf.specs).filter((k) => !(k in refSpecs)).map((k) => [k, sf.specs[k]]),
            ])
          : sf.specs;
      return {
        ...sf,
        specs: row.specRows ? row.specs : specs,
        specRows: row.specRows,
        enquireWhatsapp: row.enquireWhatsapp,
        slug,
        name: row.name,
        brand: row.brand,
        price: row.price,
        originalPrice: row.originalPrice,
        images: row.images,
        description: row.description || sf.description,
        variants: p.metadata?.sizes_set ? (row.variants ?? []) : row.variants && row.variants.length > 0 ? row.variants : sf.variants,
        sizes: p.metadata?.sizes_set ? (row.sizes ?? []) : row.sizes && row.sizes.length > 0 ? row.sizes : sf.sizes,
        category: cat,
        categoryName: sameCategory ? sf.categoryName : row.categoryName,
        subcategory: sameCategory ? sf.subcategory : row.subcategory,
        subcategoryName: sameCategory ? sf.subcategoryName : row.subcategoryName,
        inStock: row.inStock,
        status: row.status,
        stock_quantity: row.stock_quantity,
        low_stock_threshold: row.low_stock_threshold,
        imageFit: row.imageFit,
        videoUrl: row.videoUrl,
        specSheetUrl: row.specSheetUrl,
      } as Product;
    });
    window.dispatchEvent(new CustomEvent('os_catalog_updated'));
}


if (typeof window !== 'undefined') {
  // Paint from the last known catalog immediately, then refresh from the network.
  try {
    const cachedRows = localStorage.getItem(CATALOG_ROWS_KEY);
    const savedState = localStorage.getItem(CATALOG_STATE_KEY);
    if (cachedRows && savedState) {
      const saved = JSON.parse(savedState);
      if (saved?.seeded) {
        catalogState.seeded = true;
        catalogState.slugs = new Set<string>(saved.slugs || []);
        applySupabaseRows(restoreRows(JSON.parse(cachedRows)), false);
      }
    }
  } catch {}

  fetchDeletedProductsTombstone()
    .then(() => fetchLiveSupabaseProducts())
    .catch(() => {});

  // Supabase Realtime subscription on public.products and oriental_sports_sync broadcast channel
  try {
    const supaUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tvfzfvurqewgvnnhhhad.supabase.co';
    const supaKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_WAr2l8gZ0bvYJSY0x1murQ_OGSoDB50';
    if (supaUrl && supaKey) {
      supabase
        .channel('oriental_sports_sync')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'products' },
          () => {
            fetchDeletedProductsTombstone()
              .then(() => fetchLiveSupabaseProducts())
              .then(() => {
                window.dispatchEvent(new CustomEvent('os_catalog_updated'));
              })
              .catch(() => {});
          }
        )
        .on(
          'broadcast',
          { event: '*' },
          () => {
            fetchDeletedProductsTombstone()
              .then(() => fetchLiveSupabaseProducts())
              .then(() => {
                window.dispatchEvent(new CustomEvent('os_catalog_updated'));
              })
              .catch(() => {});
          }
        )
        .subscribe();
    }
  } catch (err) {
    console.warn('Realtime subscription notice:', err);
  }

  // Safety-net poll: realtime broadcast depends on external config (Supabase
  // Realtime enabled for the products table, correct keys deployed) that
  // isn't verifiable from here. If it silently fails, catalog edits would
  // never reach an already-open tab. This keeps "instant" honest as
  // "within ~45s" even when realtime isn't delivering.
  setInterval(() => {
    fetchDeletedProductsTombstone()
      .then(() => fetchLiveSupabaseProducts())
      .then(() => {
        window.dispatchEvent(new CustomEvent('os_catalog_updated'));
      })
      .catch(() => {});
  }, 45000);
}

export function getAllLiveProducts(): Product[] {
  if (typeof window === 'undefined') {
    return PRODUCTS.filter((p) => !p.status || p.status === 'published');
  }
  if (catalogState.seeded) {
    // Single source of truth: Supabase rows. New products first (newest
    // first), then the built-in catalog in its original order, each swapped
    // for its live row; a built-in with no row has been deleted, and a row
    // that is draft/archived is hidden.
    const rowsBySlug = new Map<string, Product>();
    for (const row of supabaseLiveItems) rowsBySlug.set(row.slug, row);
    const baseSlugs = new Set(PRODUCTS.map((b) => b.slug));
    const out: Product[] = [];
    for (const row of supabaseLiveItems) {
      if (!baseSlugs.has(row.slug) && (!row.status || row.status === 'published')) out.push(row);
    }
    for (const base of PRODUCTS) {
      if (!catalogState.slugs.has(base.slug)) continue;
      const row = rowsBySlug.get(base.slug);
      const live = row ?? base;
      if (live.status && live.status !== 'published') continue;
      out.push(live);
    }
    return out;
  }
  try {
    const deletedRaw = localStorage.getItem('os_deleted_products');
    const deletedArr: string[] = deletedRaw ? JSON.parse(deletedRaw) : [];
    const deletedSet = new Set([
      ...deletedArr.map((x) => String(x).toLowerCase().trim()),
      ...Array.from(cloudDeletedSlugs),
    ]);

    const isDeleted = (p: { id?: string; slug?: string; name?: string }) => {
      if (p.id && deletedSet.has(p.id.toLowerCase().trim())) return true;
      if (p.slug && deletedSet.has(p.slug.toLowerCase().trim())) return true;
      if (p.name && deletedSet.has(p.name.toLowerCase().trim())) return true;
      return false;
    };

    let customItems: any[] = [];
    const raw = localStorage.getItem('os_custom_products');
    if (raw) {
      const stored = JSON.parse(raw);
      if (Array.isArray(stored)) {
        customItems = stored.filter((p: any) => !isDeleted(p));
      }
    }

    // Merge Supabase items if available
    const combinedCustom: any[] = [...customItems];
    const seenCustomIds = new Set<string>();
    const seenCustomSlugs = new Set<string>();
    const seenCustomNames = new Set<string>();

    for (const p of customItems) {
      if (p.id) seenCustomIds.add(String(p.id).toLowerCase().trim());
      if (p.slug) seenCustomSlugs.add(String(p.slug).toLowerCase().trim());
      if (p.name) seenCustomNames.add(String(p.name).toLowerCase().trim());
    }

    if (supabaseLiveItems.length > 0) {
      for (const item of supabaseLiveItems) {
        if (isDeleted(item)) continue;
        const idKey = item.id ? item.id.toLowerCase().trim() : '';
        const slugKey = item.slug ? item.slug.toLowerCase().trim() : '';
        const nameKey = item.name ? item.name.toLowerCase().trim() : '';

        const alreadyExists =
          (idKey && seenCustomIds.has(idKey)) ||
          (slugKey && seenCustomSlugs.has(slugKey)) ||
          (nameKey && seenCustomNames.has(nameKey));

        if (!alreadyExists) {
          combinedCustom.push(item);
          if (idKey) seenCustomIds.add(idKey);
          if (slugKey) seenCustomSlugs.add(slugKey);
          if (nameKey) seenCustomNames.add(nameKey);
        }
      }
    }

    // Track explicit status overrides (e.g. products toggled to draft/archived in admin)
    const hiddenIds = new Set<string>();
    const hiddenSlugs = new Set<string>();
    const hiddenNames = new Set<string>();

    for (const p of combinedCustom) {
      if (p.status === 'draft' || p.status === 'archived') {
        if (p.id) hiddenIds.add(String(p.id).toLowerCase().trim());
        if (p.slug) hiddenSlugs.add(String(p.slug).toLowerCase().trim());
        if (p.name) hiddenNames.add(String(p.name).toLowerCase().trim());
      }
    }

    const isHidden = (p: { id?: string; slug?: string; name?: string }) => {
      if (p.id && hiddenIds.has(p.id.toLowerCase().trim())) return true;
      if (p.slug && hiddenSlugs.has(p.slug.toLowerCase().trim())) return true;
      if (p.name && hiddenNames.has(p.name.toLowerCase().trim())) return true;
      return false;
    };

    const baseFiltered = PRODUCTS.filter(
      (p) =>
        !isDeleted(p) &&
        !isHidden(p) &&
        (!p.status || p.status === 'published')
    );

    // Filter out non-published items from customer view
    const visibleCustom = combinedCustom.filter(
      (p) => (!p.status || p.status === 'published') && !isHidden(p) && !isDeleted(p)
    );

    const mapped: Product[] = visibleCustom.map((p: any): Product => {
      const isAlreadyMapped = Boolean(p.category && p.inStock !== undefined);
      if (isAlreadyMapped) return { ...p, status: 'published' } as Product;

      const cat = (p.category_slug || p.category || 'accessories') as SportCategory;
      const categoryNameMap: Record<string, string> = {
        cricket: 'Cricket',
        badminton: 'Badminton',
        football: 'Football',
        tennis: 'Tennis',
        pickleball: 'Pickleball',
        'table-tennis': 'Table Tennis',
        'gym-equipment': 'Gym & Strength',
        fitness: 'Fitness & Recovery',
        recreation: 'Recreation',
        accessories: 'Accessories & Protection',
      };
      const catName = p.categoryName || categoryNameMap[cat] || (cat.charAt(0).toUpperCase() + cat.slice(1));

      const defaultSubcategoryMap: Record<string, { id: string; name: string }> = {
        tennis: { id: 'tennis-rackets', name: 'Tennis Racquets' },
        cricket: { id: 'cricket-bats', name: 'Cricket Bats' },
        badminton: { id: 'badminton-racquets', name: 'Badminton Racquets' },
        football: { id: 'footballs', name: 'Footballs' },
        pickleball: { id: 'pickleball-paddles', name: 'Pickleball Paddles' },
        'table-tennis': { id: 'table-tennis-tables', name: 'Table Tennis Tables' },
        'gym-equipment': { id: 'gym-strength', name: 'Gym & Strength' },
        fitness: { id: 'fitness-recovery', name: 'Fitness & Recovery' },
        recreation: { id: 'recreation', name: 'Recreation' },
        accessories: { id: 'accessories', name: 'Accessories' },
      };

      const defaultSub = defaultSubcategoryMap[cat] || { id: cat, name: catName };
      const subcategory = p.subcategory || defaultSub.id;
      const subcategoryName = p.subcategoryName || defaultSub.name;
      const inStockVal =
        p.inStock !== undefined
          ? p.inStock
          : p.in_stock !== undefined
          ? Boolean(p.in_stock)
          : true;

      const stableSlug = p.slug || 'product';
      const stockQty = Number(p.stock_quantity ?? p.stockQuantity ?? (inStockVal ? 10 : 0));
      return {
        id: p.id || `prod-${stableSlug}`,
        slug: stableSlug,
        name: p.name || 'Product',
        category: cat,
        categoryName: catName,
        subcategory,
        subcategoryName,
        productType: (p.productType || (cat === 'cricket' ? 'bat' : cat === 'badminton' || cat === 'tennis' ? 'racket' : cat === 'football' ? 'ball' : 'gear')) as any,
        brand: p.brand || 'Oriental Sports',
        price: Number(p.price) || 0,
        originalPrice: p.compare_at_price ? Number(p.compare_at_price) : undefined,
        rating: p.rating ?? 4.9,
        reviewsCount: p.reviewsCount ?? p.review_count ?? 12,
        inStock: inStockVal && stockQty > 0,
        status: 'published',
        stock_quantity: stockQty,
        low_stock_threshold: Number(p.low_stock_threshold ?? 5),
        images: Array.isArray(p.images) && p.images.length > 0 ? p.images : ['/images/products/oriental-sports/sg-scorer-classic.webp'],
        imageFit: p.imageFit === 'contain' || p.imageFit === 'fill' ? p.imageFit : 'cover',
        videoUrl: p.videoUrl || p.video_url || undefined,
        specSheetUrl: p.specSheetUrl || p.spec_sheet_url || undefined,
        description: p.description || '',
        features: Array.isArray(p.features) ? p.features : [p.description || ''],
        specs: p.specs || { 'Brand': p.brand || 'Oriental Sports' },
        variants: p.variants,
        sizes: p.sizes,
      };
    });

    // Deduplicate against baseFiltered by BOTH id, slug, and normalized lowercase name
    const finalProducts: Product[] = [];
    const seenIds = new Set<string>();
    const seenSlugs = new Set<string>();
    const seenNames = new Set<string>();

    const tryAdd = (prod: Product) => {
      const idKey = prod.id ? prod.id.toLowerCase().trim() : '';
      const slugKey = prod.slug ? prod.slug.toLowerCase().trim() : '';
      const nameKey = prod.name ? prod.name.toLowerCase().trim() : '';

      if (
        (idKey && seenIds.has(idKey)) ||
        (slugKey && seenSlugs.has(slugKey)) ||
        (nameKey && seenNames.has(nameKey))
      ) {
        return false;
      }

      if (idKey) seenIds.add(idKey);
      if (slugKey) seenSlugs.add(slugKey);
      if (nameKey) seenNames.add(nameKey);
      finalProducts.push(prod);
      return true;
    };

    for (const p of mapped) {
      tryAdd(p);
    }

    for (const p of baseFiltered) {
      tryAdd(p);
    }

    return finalProducts;
  } catch {}
  return PRODUCTS.filter((p) => !p.status || p.status === 'published');
}

export function getLiveProducts(includeOutOfStock = false): Product[] {
  const all = getAllLiveProducts();
  if (includeOutOfStock) return all;
  return all.filter((p) => p.inStock !== false && (p.stock_quantity === undefined || p.stock_quantity > 0));
}

export function getLiveProductBySlug(slug?: string): Product | undefined {
  if (!slug) return undefined;
  return getAllLiveProducts().find((p) => p.slug === slug || p.id === slug);
}

if (typeof window !== 'undefined') {
  try {
    const handleBroadcastMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PRODUCT_SAVED' && event.data?.product) {
        try {
          const raw = localStorage.getItem('os_custom_products') || '[]';
          const stored = JSON.parse(raw);
          const p = event.data.product;
          const idx = stored.findIndex((x: any) => x.id === p.id || x.slug === p.slug);
          if (idx >= 0) stored[idx] = p; else stored.unshift(p);
          localStorage.setItem('os_custom_products', JSON.stringify(stored));
        } catch {}
        window.dispatchEvent(new CustomEvent('os_catalog_updated'));
      } else if (event.data?.type === 'PRODUCT_STATUS_TOGGLED') {
        try {
          const { productId, status, stockQuantity } = event.data;
          const raw = localStorage.getItem('os_custom_products') || '[]';
          const stored = JSON.parse(raw);
          const idx = stored.findIndex((x: any) => x.id === productId || x.slug === productId);
          if (idx >= 0) {
            stored[idx].status = status;
            if (typeof stockQuantity === 'number') {
              stored[idx].stock_quantity = stockQuantity;
              stored[idx].inStock = status === 'published' && stockQuantity > 0;
            } else {
              stored[idx].inStock = status === 'published';
            }
          } else {
            const orig = PRODUCTS.find((x) => x.id === productId || x.slug === productId);
            if (orig) {
              stored.unshift({
                ...orig,
                status,
                stock_quantity: typeof stockQuantity === 'number' ? stockQuantity : 10,
                inStock: status === 'published' && (typeof stockQuantity === 'number' ? stockQuantity > 0 : true),
              });
            }
          }
          localStorage.setItem('os_custom_products', JSON.stringify(stored));
        } catch {}
        window.dispatchEvent(new CustomEvent('os_catalog_updated'));
      } else if (event.data?.type === 'PRODUCT_DELETED' && (event.data?.id || event.data?.slug)) {
        try {
          const id = event.data.id ? String(event.data.id).toLowerCase().trim() : '';
          const slug = event.data.slug ? String(event.data.slug).toLowerCase().trim() : '';
          if (id) cloudDeletedSlugs.add(id);
          if (slug) cloudDeletedSlugs.add(slug);

          const raw = localStorage.getItem('os_custom_products') || '[]';
          const stored = JSON.parse(raw).filter((x: any) => x.id !== id && x.slug !== id && x.slug !== slug);
          localStorage.setItem('os_custom_products', JSON.stringify(stored));
          const delRaw = localStorage.getItem('os_deleted_products') || '[]';
          const delList: string[] = JSON.parse(delRaw);
          if (id && !delList.includes(id)) delList.push(id);
          if (slug && !delList.includes(slug)) delList.push(slug);
          localStorage.setItem('os_deleted_products', JSON.stringify(delList));
        } catch {}
        fetchDeletedProductsTombstone().catch(() => {});
        window.dispatchEvent(new CustomEvent('os_catalog_updated'));
      } else if (event.data?.type === 'CATALOG_SYNC_REQUESTED' || event.data?.type === 'PRODUCT_UPDATED') {
        fetchDeletedProductsTombstone()
          .then(() => fetchLiveSupabaseProducts())
          .then(() => {
            window.dispatchEvent(new CustomEvent('os_catalog_updated'));
          })
          .catch(() => {});
      }
    };

    const bc = new BroadcastChannel('oriental_sports_catalog');
    bc.onmessage = handleBroadcastMessage;

    const bcSync = new BroadcastChannel('oriental_sports_sync');
    bcSync.onmessage = handleBroadcastMessage;
  } catch {}
}

