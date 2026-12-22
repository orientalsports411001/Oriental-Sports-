import Link from 'next/link';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/require-admin';
import { CATEGORIES } from '@/lib/catalog-store';
import { getBrands, DEFAULT_BRANDS } from '@/lib/brands';
import { ProductForm } from '../product-form';
import { createProduct } from '../actions';

export const dynamic = 'force-dynamic';

/** Gym & Strength was enquiry-only before this setting existed, so it counts as ticked until the admin saves the discipline. */
const withEnquireFlag = (list: any[]) =>
  list.map((c) => ({
    slug: c.slug,
    name: c.name,
    enquire_whatsapp: c.metadata?.enquire_whatsapp ?? c.slug === 'gym-equipment',
  }));

export default async function NewProductPage({ searchParams }: { searchParams: { error?: string; duplicate?: string } }) {
  await requireAdmin();

  let categories: any[] = withEnquireFlag(CATEGORIES);
  try {
    const admin = createServiceRoleClient();
    const { data: dbCategories } = await admin.from('categories').select('slug, name, metadata').order('name');
    if (dbCategories && dbCategories.length > 0) {
      categories = withEnquireFlag(dbCategories);
    }
  } catch (err) {
    // fallback to CATEGORIES
  }

  const brands = await getBrands().catch(() => DEFAULT_BRANDS);

  // "Duplicate": start the form from a copy of an existing product.
  let initialData: any = undefined;
  let duplicateOf: string | undefined;
  let duplicateMissing = false;
  if (searchParams.duplicate) {
    try {
      const admin = createServiceRoleClient();
      const key = searchParams.duplicate;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key);
      const { data: src } = isUuid
        ? await admin.from('products').select('*').eq('id', key).maybeSingle()
        : await admin.from('products').select('*').eq('slug', key).maybeSingle();
      if (src) {
        const m = src.metadata ?? {};
        duplicateOf = src.name;
        initialData = {
          // No id and no slug: it saves as a brand-new product. Photos are shared with the original (same files).
          name: `${src.name} (Copy)`,
          brand: src.brand,
          category_slug: src.category_slug,
          description: src.description,
          price: src.price,
          compare_at_price: src.compare_at_price,
          images: src.images ?? [],
          sizes: Array.isArray(src.sizes) ? src.sizes : Array.isArray(m.storefront?.sizes) ? m.storefront.sizes : [],
          // Priced options, by the same rule the website uses (an admin-saved list wins, else the original catalogue's)
          variants: m.sizes_set
            ? (src.variants ?? [])
            : Array.isArray(src.variants) && src.variants.length > 0
              ? src.variants
              : Array.isArray(m.storefront?.variants)
                ? m.storefront.variants
                : [],
          image_fit: m.image_fit ?? 'cover',
          // Video / PDF are kept, but without their Cloudinary ids, so deleting them here can never delete the original's file.
          video_url: m.video_url ?? null,
          spec_sheet_url: m.spec_sheet_url ?? null,
          // A copy starts hidden with no stock, so it cannot go live as an identical twin by accident.
          status: 'draft',
          stock_quantity: 0,
          low_stock_threshold: m.low_stock_threshold ?? 5,
          metadata: {
            spec_rows: m.spec_rows,
            storefront: m.storefront?.specs ? { specs: m.storefront.specs } : undefined,
            enquire_whatsapp: m.enquire_whatsapp === true,
          },
        };
      } else {
        duplicateMissing = true;
      }
    } catch {
      duplicateMissing = true;
    }
  }

  return (
    <div>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
            <Link href="/products" style={{ fontWeight: 600 }}>← Back to Products Catalog</Link>
          </div>
          <h1 style={{ marginBottom: 0 }}>{duplicateOf ? 'Duplicate Product' : 'Create New Product'}</h1>
        </div>
      </div>

      {duplicateOf && (
        <p className="success" style={{ margin: '16px 0 0' }}>
          Copy of <strong>{duplicateOf}</strong>. Change the title and anything else that differs, then save. It starts as Hidden (draft) with 0 stock, so it will not show on the website until you publish it.
        </p>
      )}
      {duplicateMissing && <p className="error" style={{ margin: '16px 0 0' }}>Could not find the product to duplicate, so this is a blank form.</p>}

      <ProductForm
        key={duplicateOf || 'new'}
        initialData={initialData}
        duplicateOf={duplicateOf}
        categories={categories}
        brands={brands}
        action={createProduct}
        error={searchParams.error}
      />
    </div>
  );
}
