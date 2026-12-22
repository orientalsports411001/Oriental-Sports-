export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category_id?: string;
  category_slug: string;
  description: string;
  price: number;
  compare_at_price?: number | null;
  images: string[];
  /** How this product's photos fill their frame on the storefront. Defaults
   *  to 'cover' (crops to fill) when unset — every existing product's
   *  current display is unchanged. */
  image_fit?: 'cover' | 'contain' | 'fill';
  video_url?: string | null;
  video_public_id?: string | null;
  spec_sheet_url?: string | null;
  spec_sheet_public_id?: string | null;
  status: 'draft' | 'published' | 'archived';
  stock_quantity: number;
  low_stock_threshold: number;
  is_featured: boolean;
  seo_title?: string;
  seo_description?: string;
  seo_canonical_url?: string;
  created_at: string;
  updated_at: string;
}

export interface AdminOrder {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status:
    | 'pending'
    | 'paid'
    | 'confirmed'
    | 'processing'
    | 'shipped'
    | 'in_transit'
    | 'ready_for_pickup'
    | 'delivered'
    | 'cancelled'
    | 'failed'
    | string;
  total_amount: number;
  subtotal: number;
  shipping: number;
  tax: number;
  payment_method: string;
  tracking_number?: string;
  carrier?: string;
  created_at: string;
  /** Stamped on every admin-side change; used to pick the newest copy when merging local and cloud state. */
  updated_at?: string;
  shipping_address: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    landmark?: string;
  };
  items: {
    product_name: string;
    price: number;
    quantity: number;
    selected_variant?: string;
    selected_size?: string;
  }[];
}

import allProductsData from './all-products.json';
import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { uploadCloudJson, fetchCloudJson } from './cloud-storage';
import { createServiceRoleClient } from './supabase/server';

const TMP_CACHE_FILE = path.join(
  process.platform === 'win32' ? process.env.TEMP || 'C:\\Windows\\Temp' : '/tmp',
  'os-admin-products-cache.json'
);

// Overridable only so tests can run against a throwaway blob.
const ORDERS_BLOB_ID = process.env.OS_ORDERS_BLOB_ID || 'os_admin_orders';

// A durable record of product ids/slugs deleted from the admin. Needed
// because removeProduct()'s own Supabase delete can fail silently (e.g. an
// invalid service-role key returns 401, which the caller never checks) —
// without a separate tombstone that every product read filters against, a
// product deleted here keeps reappearing on the next page load the moment
// its still-intact Supabase row gets merged back in.
const DELETED_PRODUCTS_BLOB_ID = process.env.OS_DELETED_PRODUCTS_BLOB_ID || 'os_deleted_products';
let deletedProductKeysCache = new Set<string>();

const TMP_ORDERS_CACHE_FILE = path.join(
  process.platform === 'win32' ? process.env.TEMP || 'C:\\Windows\\Temp' : '/tmp',
  'os-admin-orders-cache.json'
);

function readDiskCache(): AdminProduct[] | null {
  try {
    if (fs.existsSync(TMP_CACHE_FILE)) {
      const content = fs.readFileSync(TMP_CACHE_FILE, 'utf-8');
      const list = JSON.parse(content);
      if (Array.isArray(list) && list.length > 0) return list;
    }
  } catch {}
  return null;
}

function writeDiskCache(items: AdminProduct[]) {
  try {
    fs.writeFileSync(TMP_CACHE_FILE, JSON.stringify(items), 'utf-8');
  } catch {}
}

const BANNED_DUMMY_ORDERS = new Set([
  'OS-9281',
  'OS-9282',
  'OS-9283',
  'OS-9284',
  'OS-9285',
  'ord-2026-1001',
  'ord-2026-1002',
  'ord-2026-1003',
  'ord-2026-1004',
  'ord-2026-1005',
  'ord-2026-5625',
  'OS-2026-5625',
  // Hardcoded storefront demo order (was injected into every browser and synced here as if real).
  'OS-2026-8812',
  'ord-2026-8812',
]);

function readOrdersDiskCache(): AdminOrder[] | null {
  try {
    if (fs.existsSync(TMP_ORDERS_CACHE_FILE)) {
      const content = fs.readFileSync(TMP_ORDERS_CACHE_FILE, 'utf-8');
      const list = JSON.parse(content);
      if (Array.isArray(list) && list.length > 0) {
        return list.filter((o) => !BANNED_DUMMY_ORDERS.has(o.order_number) && !BANNED_DUMMY_ORDERS.has(o.id));
      }
    }
  } catch {}
  return null;
}

function writeOrdersDiskCache(items: AdminOrder[]) {
  try {
    fs.writeFileSync(TMP_ORDERS_CACHE_FILE, JSON.stringify(items), 'utf-8');
  } catch {}
}

export const INITIAL_PRODUCTS: AdminProduct[] = allProductsData as AdminProduct[];

export const INITIAL_ORDERS: AdminOrder[] = [];

export const CATEGORIES = [
  { slug: 'cricket', name: 'Cricket' },
  { slug: 'badminton', name: 'Badminton' },
  { slug: 'football', name: 'Football' },
  { slug: 'tennis', name: 'Tennis' },
  { slug: 'pickleball', name: 'Pickleball' },
  { slug: 'table-tennis', name: 'Table Tennis' },
  { slug: 'gym-equipment', name: 'Gym & Strength' },
  { slug: 'fitness', name: 'Fitness & Recovery' },
  { slug: 'recreation', name: 'Recreation' },
  { slug: 'accessories', name: 'Accessories' },
];

// Persistent in-memory store for local development session
let productsCache: AdminProduct[] = [...INITIAL_PRODUCTS];
let ordersCache: AdminOrder[] = [...INITIAL_ORDERS];

export function getCachedProducts(): AdminProduct[] {
  const disk = readDiskCache() || [];

  // Map to hold unified products keyed by id and slug
  const productMap = new Map<string, AdminProduct>();

  // 1. Base 131 items from all-products.json
  for (const p of INITIAL_PRODUCTS) {
    productMap.set(p.id, p);
    if (p.slug) productMap.set(p.slug, p);
  }

  // 2. Overlay disk cache items (if any modifications or new items)
  for (const p of disk) {
    const existing = productMap.get(p.id) || (p.slug ? productMap.get(p.slug) : undefined);
    const merged = existing ? { ...existing, ...p } : p;
    productMap.set(p.id, merged);
    if (p.slug) productMap.set(p.slug, merged);
  }

  // 3. Overlay in-memory cache items (current process mutations)
  for (const p of productsCache) {
    const existing = productMap.get(p.id) || (p.slug ? productMap.get(p.slug) : undefined);
    const merged = existing ? { ...existing, ...p } : p;
    productMap.set(p.id, merged);
    if (p.slug) productMap.set(p.slug, merged);
  }

  // 4. Overlay customProducts.json if present
  try {
    const root = getRepoRoot();
    const srcCustomPath = path.join(root, 'src', 'data', 'customProducts.json');
    if (fs.existsSync(srcCustomPath)) {
      const content = fs.readFileSync(srcCustomPath, 'utf-8');
      const list = JSON.parse(content);
      if (Array.isArray(list)) {
        for (const item of list) {
          const id = item.id || `prod-os-${item.slug}`;
          const existing = productMap.get(id) || (item.slug ? productMap.get(item.slug) : undefined);
          const mapped: AdminProduct = {
            id,
            name: item.name || existing?.name || 'Product',
            slug: item.slug || existing?.slug || id,
            brand: item.brand || existing?.brand || 'Oriental Sports',
            category_slug: item.subcategory || item.category || existing?.category_slug || 'cricket',
            description: item.description || existing?.description || '',
            price: Number(item.price ?? existing?.price ?? 0),
            compare_at_price: item.originalPrice ?? item.compare_at_price ?? existing?.compare_at_price ?? null,
            images: Array.isArray(item.images) && item.images.length > 0 ? item.images : (existing?.images || []),
            status: item.status || (item.inStock === false ? 'draft' : existing?.status || 'published'),
            stock_quantity: Number(item.stockQuantity ?? item.stock_quantity ?? (item.inStock === false ? 0 : existing?.stock_quantity ?? 10)),
            low_stock_threshold: Number(item.lowStockThreshold ?? item.low_stock_threshold ?? existing?.low_stock_threshold ?? 5),
            is_featured: Boolean(item.isFeatured ?? existing?.is_featured),
            seo_title: item.seoTitle || existing?.seo_title,
            seo_description: item.seoDescription || existing?.seo_description,
            created_at: item.createdAt || existing?.created_at || new Date().toISOString(),
            updated_at: item.updatedAt || existing?.updated_at || new Date().toISOString(),
          };
          productMap.set(id, mapped);
          if (mapped.slug) productMap.set(mapped.slug, mapped);
        }
      }
    }
  } catch {}

  // Deduplicate into unified array
  const unified: AdminProduct[] = [];
  const seen = new Set<string>();

  // Any newly created items (not part of INITIAL_PRODUCTS) appear at top
  const allCandidates = [...productsCache, ...disk];
  for (const c of allCandidates) {
    const key = c.id || c.slug;
    if (key && !seen.has(key)) {
      const resolved = productMap.get(c.id) || (c.slug ? productMap.get(c.slug) : undefined) || c;
      const isBase = INITIAL_PRODUCTS.some((b) => b.id === resolved.id || b.slug === resolved.slug);
      if (!isBase) {
        seen.add(resolved.id);
        if (resolved.slug) seen.add(resolved.slug);
        unified.push(resolved);
      }
    }
  }

  // Base 131 items (with their latest overlaid values)
  for (const base of INITIAL_PRODUCTS) {
    const key = base.id || base.slug;
    if (key && !seen.has(key)) {
      const resolved = productMap.get(base.id) || (base.slug ? productMap.get(base.slug) : undefined) || base;
      seen.add(resolved.id);
      if (resolved.slug) seen.add(resolved.slug);
      unified.push(resolved);
    }
  }

  // Include products that exist only in customProducts.json / overlays
  const leftovers = new Map<string, AdminProduct>();
  for (const p of productMap.values()) {
    leftovers.set(p.id || p.slug, p);
  }
  for (const p of leftovers.values()) {
    if ((p.id && seen.has(p.id)) || (p.slug && seen.has(p.slug))) continue;
    if (p.id) seen.add(p.id);
    if (p.slug) seen.add(p.slug);
    unified.unshift(p);
  }

  productsCache = unified;
  return unified;
}

/**
 * The durable set of deleted product ids/slugs — see DELETED_PRODUCTS_BLOB_ID
 * above. Exported so pages can also filter a *direct* Supabase product read
 * against it: this cache only prunes products that flow through this
 * module, but a page that queries Supabase on its own would otherwise
 * resurrect a "deleted" product whenever its Supabase row wasn't actually
 * removed (the exact failure mode a bad service-role key causes).
 */
/**
 * Wrapped in React's per-request `cache()` below: every admin page and the
 * shared layout call this (directly or via getCachedProductsAsync), and
 * without memoization each one fired its own round trip to Cloudinary for
 * the exact same blob on every single request.
 */
async function getDeletedProductKeysAsyncImpl(): Promise<Set<string>> {
  try {
    const cloud = await fetchCloudJson<string[]>(DELETED_PRODUCTS_BLOB_ID);
    if (Array.isArray(cloud)) {
      deletedProductKeysCache = new Set(cloud.map((k) => String(k).toLowerCase().trim()).filter(Boolean));
    }
  } catch {}
  return deletedProductKeysCache;
}
export const getDeletedProductKeysAsync = cache(getDeletedProductKeysAsyncImpl);

async function markProductsDeleted(keys: (string | undefined)[]) {
  const exact = await fetchCloudJson<string[]>(DELETED_PRODUCTS_BLOB_ID, { exact: true });
  const current = new Set<string>(
    Array.isArray(exact)
      ? exact.map((k) => String(k).toLowerCase().trim()).filter(Boolean)
      : Array.from(deletedProductKeysCache)
  );
  for (const k of keys) {
    if (k && k.trim()) current.add(k.toLowerCase().trim());
  }
  deletedProductKeysCache = current;
  await uploadCloudJson(DELETED_PRODUCTS_BLOB_ID, Array.from(current)).catch(() => false);
}

export async function unmarkProductsDeleted(keys: (string | undefined)[]) {
  const normalized = keys.filter((k): k is string => Boolean(k && k.trim())).map((k) => k.toLowerCase().trim());
  if (normalized.length === 0) return;

  const exact = await fetchCloudJson<string[]>(DELETED_PRODUCTS_BLOB_ID, { exact: true });
  const current = new Set<string>(
    Array.isArray(exact)
      ? exact.map((k) => String(k).toLowerCase().trim()).filter(Boolean)
      : Array.from(deletedProductKeysCache)
  );
  let changed = false;
  for (const k of normalized) {
    if (current.delete(k)) changed = true;
  }
  if (changed) {
    deletedProductKeysCache = current;
    await uploadCloudJson(DELETED_PRODUCTS_BLOB_ID, Array.from(current)).catch(() => false);
  }
}

export function filterDeletedProducts<T extends { id?: string; slug?: string }>(
  products: T[],
  deletedKeys: Set<string>
): T[] {
  if (deletedKeys.size === 0) return products;
  return products.filter((p) => {
    const idKey = p.id ? String(p.id).toLowerCase().trim() : '';
    const slugKey = p.slug ? String(p.slug).toLowerCase().trim() : '';
    return !(idKey && deletedKeys.has(idKey)) && !(slugKey && deletedKeys.has(slugKey));
  });
}

/**
 * Returns the canonical base catalog (131 static products) minus durable
 * Cloudinary tombstones. Live / created / edited products come exclusively
 * from Supabase (`getLiveSupabaseProducts()`), ensuring 1:1 parity with the
 * storefront (`orientalsports.in`) with zero shadow-blob or /tmp drift.
 */
async function getCachedProductsAsyncImpl(): Promise<AdminProduct[]> {
  // Once the built-in catalog is seeded into Supabase (rows carry
  // metadata.storefront), Supabase alone decides what exists: the static
  // 131 must not be merged back in, or a deleted product would reappear.
  const rows = await getLiveSupabaseProducts();
  if (rows.some((r: any) => r?.metadata?.storefront)) return [];
  const deletedKeys = await getDeletedProductKeysAsync();
  return filterDeletedProducts(INITIAL_PRODUCTS, deletedKeys);
}
export const getCachedProductsAsync = cache(getCachedProductsAsyncImpl);

/** Full rows including `images`: only for pages that actually render product photos. */
/**
 * A seeded built-in product keeps its full original record in
 * `metadata.storefront`. Edit/save paths rebuild `metadata` from form
 * fields, so they must carry this over or the edit would erase the product's
 * specs/features/sub-category.
 */
export async function getStorefrontMetadata(keys: (string | null | undefined)[]): Promise<unknown | undefined> {
  const wanted = keys.filter((k): k is string => Boolean(k && String(k).trim()));
  if (wanted.length === 0) return undefined;
  const rows = await getLiveSupabaseProducts();
  for (const key of wanted) {
    const row = rows.find((r: any) => r?.id === key || r?.slug === key);
    if (row?.metadata?.storefront) return row.metadata.storefront;
  }
  return undefined;
}

/** The stored `metadata` of an existing row (by id or slug), so a save can carry forward keys the form did not send. */
export async function getRowMetadata(keys: (string | null | undefined)[]): Promise<Record<string, any> | undefined> {
  const wanted = keys.filter((k): k is string => Boolean(k && String(k).trim()));
  if (wanted.length === 0) return undefined;
  const rows = await getLiveSupabaseProducts();
  for (const k of wanted) {
    const row = rows.find((r: any) => r?.id === k || r?.slug === k);
    if (row) return row.metadata ?? {};
  }
  return undefined;
}

export const getLiveSupabaseProducts = cache(async (): Promise<any[]> => {
  try {
    const admin = createServiceRoleClient();
    const { data, error } = await admin.from('products').select('*');
    if (!error && Array.isArray(data) && data.length > 0) return data;
  } catch {}

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tvfzfvurqewgvnnhhhad.supabase.co';
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_WAr2l8gZ0bvYJSY0x1murQ_OGSoDB50';
    const res = await fetch(`${url}/rest/v1/products?select=*&order=created_at.desc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch {}

  return [];
});

function getRepoRoot(): string {
  const candidates = [
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '..', '..'),
    path.resolve(process.cwd(), 'apps', 'admin'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'src', 'data', 'products.ts'))) {
      return c;
    }
  }
  return process.cwd();
}

function toStorefrontFormat(p: AdminProduct) {
  const CATEGORY_NAMES: Record<string, string> = {
    cricket: 'Cricket',
    badminton: 'Badminton',
    football: 'Football',
    tennis: 'Tennis',
    pickleball: 'Pickleball',
    'table-tennis': 'Table Tennis',
    squash: 'Squash',
    fitness: 'Fitness & Recovery',
    'gym-equipment': 'Gym & Strength',
    volleyball: 'Volleyball',
    recreation: 'Recreation',
    accessories: 'Accessories & Protection',
  };

  const category = (p.category_slug || 'accessories');
  const categoryName = CATEGORY_NAMES[category] || 'Sports Gear';
  const safeImages = Array.isArray(p.images) && p.images.length > 0
    ? p.images
    : ['/images/products/oriental-sports/sg-scorer-classic.webp'];

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category,
    categoryName,
    subcategory: p.category_slug,
    subcategoryName: categoryName,
    productType: (category === 'cricket' ? 'bat' : category === 'badminton' || category === 'tennis' ? 'racket' : category === 'football' ? 'ball' : 'gear'),
    brand: p.brand || 'Oriental Sports',
    price: Number(p.price) || 0,
    originalPrice: p.compare_at_price ? Number(p.compare_at_price) : undefined,
    currency: 'INR',
    rating: 4.9,
    reviewsCount: 16,
    badge: 'NEW',
    isFeatured: Boolean(p.is_featured),
    status: p.status || 'published',
    stockQuantity: Number(p.stock_quantity ?? 10),
    lowStockThreshold: Number(p.low_stock_threshold ?? 5),
    inStock: p.status === 'published' && (p.stock_quantity ?? 10) > 0,
    images: safeImages,
    gallery: safeImages,
    imageFit: p.image_fit || 'cover',
    description: p.description || `${p.name} available at Oriental Sports Pune.`,
    features: p.description ? [p.description] : ['Match quality performance gear', 'Inspected by Oriental Sports Camp'],
    specs: {
      'Brand': p.brand || 'Oriental Sports',
      'Stock': `${p.stock_quantity ?? 10} units in stock`,
      'Discipline': categoryName,
    },
    seoTitle: p.seo_title || `${p.name} | Oriental Sports Pune`,
    seoDescription: p.seo_description || p.description || '',
    createdAt: p.created_at || new Date().toISOString(),
    updatedAt: p.updated_at || new Date().toISOString(),
  };
}

function syncToCatalogFiles(items: AdminProduct[], singleUpdated?: AdminProduct) {
  try {
    const root = getRepoRoot();
    
    // 1. Persist to apps/admin/lib/all-products.json
    const adminJsonPath = path.join(root, 'apps', 'admin', 'lib', 'all-products.json');
    if (fs.existsSync(adminJsonPath)) {
      fs.writeFileSync(adminJsonPath, JSON.stringify(items, null, 2), 'utf-8');
    }

    // 2. Persist custom products to src/data/customProducts.json
    const srcCustomPath = path.join(root, 'src', 'data', 'customProducts.json');
    fs.mkdirSync(path.dirname(srcCustomPath), { recursive: true });
    let customList: any[] = [];
    if (fs.existsSync(srcCustomPath)) {
      try {
        customList = JSON.parse(fs.readFileSync(srcCustomPath, 'utf-8'));
        if (!Array.isArray(customList)) customList = [];
      } catch {}
    }

    if (singleUpdated) {
      const storefrontFormat = toStorefrontFormat(singleUpdated);
      const origSlug = (singleUpdated as any).originalSlug;
      const idx = customList.findIndex(
        (p: any) =>
          p.id === singleUpdated.id ||
          p.slug === singleUpdated.slug ||
          (origSlug && p.slug === origSlug)
      );
      if (idx >= 0) {
        customList[idx] = storefrontFormat;
      } else {
        customList.unshift(storefrontFormat);
      }
      // Deduplicate customList
      const sIds = new Set<string>();
      const sSlugs = new Set<string>();
      customList = customList.filter((item: any) => {
        if (!item) return false;
        if (item.id && sIds.has(item.id)) return false;
        if (item.slug && sSlugs.has(item.slug)) return false;
        if (item.id) sIds.add(item.id);
        if (item.slug) sSlugs.add(item.slug);
        return true;
      });
    }

    fs.writeFileSync(srcCustomPath, JSON.stringify(customList, null, 2), 'utf-8');

    // 3. Mirror to apps/storefront/data/customProducts.json if exists
    const sfCustomPath = path.join(root, 'apps', 'storefront', 'data', 'customProducts.json');
    if (fs.existsSync(path.dirname(sfCustomPath))) {
      fs.writeFileSync(sfCustomPath, JSON.stringify(customList, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Failed to sync catalog files:', err);
  }
}

export function saveProduct(
  product: Partial<AdminProduct> & { name: string; originalSlug?: string }
): AdminProduct {
  const disk = readDiskCache();
  if (disk) productsCache = disk;

  const existingIndex = productsCache.findIndex(
    (p) =>
      (product.id && p.id === product.id) ||
      (product.originalSlug && p.slug === product.originalSlug) ||
      (product.slug && p.slug === product.slug)
  );
  const now = new Date().toISOString();

  let result: AdminProduct;
  if (existingIndex >= 0) {
    const updated: AdminProduct = {
      ...productsCache[existingIndex],
      ...product,
      updated_at: now,
    };
    productsCache[existingIndex] = updated;
    result = updated;
  } else {
    const newProduct: AdminProduct = {
      id: product.id || `prod-os-${Date.now()}`,
      name: product.name,
      slug: product.slug || product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      brand: product.brand || 'Oriental Sports',
      category_slug: product.category_slug || 'cricket',
      description: product.description || '',
      price: Number(product.price || 0),
      compare_at_price: product.compare_at_price ? Number(product.compare_at_price) : null,
      images: product.images && product.images.length > 0 ? product.images : ['/images/products/cricket_bat_willow.webp'],
      status: product.status || 'published',
      stock_quantity: Number(product.stock_quantity ?? 10),
      low_stock_threshold: Number(product.low_stock_threshold ?? 5),
      is_featured: Boolean(product.is_featured),
      seo_title: product.seo_title || `${product.name} | Oriental Sports Pune`,
      seo_description: product.seo_description || product.description?.slice(0, 150) || '',
      created_at: now,
      updated_at: now,
    };
    productsCache.unshift(newProduct);
    result = newProduct;
  }

  // Deduplicate productsCache in-place so duplicate entries are never retained
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  productsCache = productsCache.filter((p) => {
    if (!p) return false;
    if (seenIds.has(p.id) || seenSlugs.has(p.slug)) return false;
    seenIds.add(p.id);
    seenSlugs.add(p.slug);
    return true;
  });

  writeDiskCache(productsCache);
  syncToCatalogFiles(productsCache, result);

  return result;
}

export async function removeProduct(id: string): Promise<boolean> {
  const disk = readDiskCache();
  if (disk) productsCache = disk;

  const removedProduct = productsCache.find((p) => p.id === id || p.slug === id);
  const initialLength = productsCache.length;
  productsCache = productsCache.filter((p) => p.id !== id && p.slug !== id);
  writeDiskCache(productsCache);

  try {
    const root = getRepoRoot();
    const adminJsonPath = path.join(root, 'apps', 'admin', 'lib', 'all-products.json');
    if (fs.existsSync(adminJsonPath)) {
      fs.writeFileSync(adminJsonPath, JSON.stringify(productsCache, null, 2), 'utf-8');
    }
    const srcCustomPath = path.join(root, 'src', 'data', 'customProducts.json');
    if (fs.existsSync(srcCustomPath)) {
      const customList = JSON.parse(fs.readFileSync(srcCustomPath, 'utf-8'));
      if (Array.isArray(customList)) {
        const filtered = customList.filter((p: any) => p.id !== id && p.slug !== id);
        fs.writeFileSync(srcCustomPath, JSON.stringify(filtered, null, 2), 'utf-8');
      }
    }
    const sfCustomPath = path.join(root, 'apps', 'storefront', 'data', 'customProducts.json');
    if (fs.existsSync(sfCustomPath)) {
      const customList = JSON.parse(fs.readFileSync(sfCustomPath, 'utf-8'));
      if (Array.isArray(customList)) {
        const filtered = customList.filter((p: any) => p.id !== id && p.slug !== id);
        fs.writeFileSync(sfCustomPath, JSON.stringify(filtered, null, 2), 'utf-8');
      }
    }
  } catch {}

  await markProductsDeleted([id, removedProduct?.id, removedProduct?.slug]);

  // Purge from Supabase REST directly as defense-in-depth
  try {
    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tvfzfvurqewgvnnhhhad.supabase.co';
    const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_WAr2l8gZ0bvYJSY0x1murQ_OGSoDB50';
    const headers = { apikey: supaKey, Authorization: `Bearer ${supaKey}` };
    const targets = [id, removedProduct?.id, removedProduct?.slug].filter(Boolean) as string[];
    await Promise.all(
      targets.map((t) => {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t);
        const url = isUuid
          ? `${supaUrl}/rest/v1/products?id=eq.${encodeURIComponent(t)}`
          : `${supaUrl}/rest/v1/products?slug=eq.${encodeURIComponent(t)}`;
        return fetch(url, { method: 'DELETE', headers }).catch(() => {});
      })
    );
  } catch {}

  return productsCache.length < initialLength;
}

export function toggleProductVisibility(
  idOrSlug: string,
  newStatus: 'published' | 'draft' | 'archived',
  newStockQuantity?: number
): AdminProduct | null {
  const current = getCachedProducts();
  const index = current.findIndex((p) => p.id === idOrSlug || p.slug === idOrSlug);
  if (index === -1) return null;

  const updates: Partial<AdminProduct> = {
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  if (typeof newStockQuantity === 'number') {
    updates.stock_quantity = newStockQuantity;
  }

  const updated: AdminProduct = {
    ...current[index],
    ...updates,
  };

  current[index] = updated;
  productsCache = [...current];
  writeDiskCache(productsCache);
  syncToCatalogFiles(productsCache, updated);

  return updated;
}

export function getCachedOrders(): AdminOrder[] {
  const disk = readOrdersDiskCache();
  if (disk && Array.isArray(disk) && disk.length > 0) {
    const orderMap = new Map<string, AdminOrder>();
    // Disk orders first
    for (const o of disk) {
      orderMap.set(o.order_number || o.id, o);
    }
    // In-memory cache orders
    for (const o of ordersCache) {
      if (!orderMap.has(o.order_number || o.id)) {
        orderMap.set(o.order_number || o.id, o);
      }
    }
    // Initial orders
    for (const o of INITIAL_ORDERS) {
      if (!orderMap.has(o.order_number || o.id)) {
        orderMap.set(o.order_number || o.id, o);
      }
    }
    ordersCache = Array.from(orderMap.values());
  }
  return ordersCache.filter((o) => !BANNED_DUMMY_ORDERS.has(o.order_number) && !BANNED_DUMMY_ORDERS.has(o.id));
}

/**
 * @param exact  Resolve the cloud blob's exact current version (Admin API)
 *   instead of the CDN URL. Required before any read-modify-write: a stale
 *   view re-uploaded as the whole list silently erases every order it
 *   doesn't contain (this is how real orders were disappearing).
 */
/**
 * Wrapped in React's per-request `cache()` below. Every call site that reads
 * (not read-modify-writes) calls this with no arguments, so they all share
 * one memoized Cloudinary round trip per request; `{ exact: true }` callers
 * (save/update paths, which must never act on a stale version) pass an
 * explicit argument and so get their own uncached call, as before.
 */
async function getCachedOrdersAsyncImpl(opts: { exact?: boolean } = {}): Promise<AdminOrder[]> {
  const local = getCachedOrders();
  const orderMap = new Map<string, AdminOrder>();

  for (const o of local) {
    if (!BANNED_DUMMY_ORDERS.has(o.order_number) && !BANNED_DUMMY_ORDERS.has(o.id)) {
      orderMap.set(o.order_number || o.id, o);
    }
  }

  try {
    const cloudOrders = await fetchCloudJson<AdminOrder[]>(ORDERS_BLOB_ID, { exact: opts.exact });
    if (Array.isArray(cloudOrders) && cloudOrders.length > 0) {
      for (const o of cloudOrders) {
        if (!BANNED_DUMMY_ORDERS.has(o.order_number) && !BANNED_DUMMY_ORDERS.has(o.id)) {
          const key = o.order_number || o.id;
          const existing = orderMap.get(key);
          if (!existing) {
            orderMap.set(key, o);
          } else {
            // Newest copy wins; on a tie (or no timestamps) the cloud copy
            // wins, as before. A stale cloud read must never clobber a newer
            // local status change.
            const localTs = new Date(existing.updated_at || 0).getTime();
            const cloudTs = new Date(o.updated_at || 0).getTime();
            orderMap.set(key, localTs > cloudTs ? { ...o, ...existing } : { ...existing, ...o });
          }
        }
      }
    }
  } catch {}

  const merged = Array.from(orderMap.values());
  if (merged.length > 0) {
    ordersCache = merged;
    writeOrdersDiskCache(merged);
    return merged;
  }

  return local;
}
export const getCachedOrdersAsync = cache(getCachedOrdersAsyncImpl);

export type SaveAdminOrderResult = AdminOrder & {
  isNew: boolean;
  statusChanged: boolean;
};

export async function saveAdminOrder(
  order: Partial<AdminOrder> & { order_number: string }
): Promise<SaveAdminOrderResult> {
  // Hydrate from the cross-lambda cloud store first — on a cold serverless
  // instance ordersCache/disk are both empty, and writing straight from
  // that empty state would overwrite the shared Cloudinary blob with just
  // this one order, wiping every order synced by other instances.
  await getCachedOrdersAsync({ exact: true });

  const existingIndex = ordersCache.findIndex(
    (o) => (order.id && o.id === order.id) || o.order_number === order.order_number
  );
  const now = new Date().toISOString();

  let result: AdminOrder;
  let isNew = false;
  let statusChanged = false;

  if (existingIndex >= 0) {
    const existing = ordersCache[existingIndex];
    const targetStatus = order.status || existing.status;
    statusChanged = Boolean(targetStatus && targetStatus !== existing.status);

    const updated: AdminOrder = {
      ...existing,
      ...order,
      // Keep the original id once set, even if the caller passed a
      // different one (e.g. Supabase's own id for the same order_number).
      id: existing.id,
      items: order.items && order.items.length > 0 ? order.items : existing.items,
      shipping_address: order.shipping_address || existing.shipping_address,
      total_amount: order.total_amount ? Number(order.total_amount) : existing.total_amount,
      subtotal: order.subtotal ? Number(order.subtotal) : existing.subtotal,
      // Storefront re-syncs and Supabase heals must not roll a status the
      // admin already advanced back to its creation value.
      status:
        existing.updated_at && order.status === 'confirmed'
          ? existing.status
          : order.status ?? existing.status,
      updated_at: now,
    };
    ordersCache[existingIndex] = updated;
    result = updated;
  } else {
    isNew = true;
    const newOrder: AdminOrder = {
      id: order.id || `ord-${Date.now()}`,
      order_number: order.order_number,
      user_id: order.user_id || 'usr-guest',
      customer_name: order.customer_name || 'Customer',
      customer_email: order.customer_email || '',
      customer_phone: order.customer_phone || '',
      status: order.status || 'confirmed',
      total_amount: Number(order.total_amount || 0),
      subtotal: Number(order.subtotal || order.total_amount || 0),
      shipping: Number(order.shipping || 0),
      tax: Number(order.tax || 0),
      payment_method: order.payment_method || 'Razorpay / UPI',
      tracking_number: order.tracking_number,
      carrier: order.carrier,
      created_at: order.created_at || now,
      shipping_address: order.shipping_address || {
        fullName: order.customer_name || 'Customer',
        phone: order.customer_phone || '',
        addressLine1: 'Camp Flagship Store Pickup',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
      },
      items: order.items || [],
    };
    ordersCache.unshift(newOrder);
    result = newOrder;
  }

  writeOrdersDiskCache(ordersCache);
  // Awaited so the serverless function doesn't exit (e.g. via a Server
  // Action redirect()) before the cross-lambda cloud write lands — a
  // fire-and-forget upload here was silently dropped on Vercel, leaving
  // the customer-facing order sync endpoint reading stale data.
  await uploadCloudJson(ORDERS_BLOB_ID, ordersCache).catch(() => false);
  return Object.assign(result, { isNew, statusChanged });
}

export async function updateOrder(id: string, updates: Partial<AdminOrder>): Promise<AdminOrder | null> {
  // Hydrate from the shared cloud store (not just this instance's /tmp disk,
  // which can be stale on a warm serverless instance) before modifying and
  // re-uploading the whole list.
  await getCachedOrdersAsync({ exact: true });

  const index = ordersCache.findIndex((o) => o.id === id || o.order_number === id);
  if (index === -1) return null;
  ordersCache[index] = { ...ordersCache[index], ...updates, updated_at: new Date().toISOString() };
  writeOrdersDiskCache(ordersCache);
  await uploadCloudJson(ORDERS_BLOB_ID, ordersCache).catch(() => false);
  return ordersCache[index];
}
