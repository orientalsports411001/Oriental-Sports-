import Link from 'next/link';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/require-admin';
import { getCachedProducts, CATEGORIES } from '@/lib/catalog-store';
import { getBrands, DEFAULT_BRANDS } from '@/lib/brands';
import { ProductForm } from '../../product-form';
import { updateProduct, adjustStock, deleteProduct } from '../../actions';
import { DeleteProductButton } from '@/components/products/DeleteProductButton';

export const dynamic = 'force-dynamic';

/** Gym & Strength was enquiry-only before this setting existed, so it counts as ticked until the admin saves the discipline. */
const withEnquireFlag = (list: any[]) =>
  list.map((c) => ({
    slug: c.slug,
    name: c.name,
    enquire_whatsapp: c.metadata?.enquire_whatsapp ?? c.slug === 'gym-equipment',
  }));

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { error?: string; saved?: string };
}) {
  await requireAdmin();

  let product: any = null;
  let categories: any[] = withEnquireFlag(CATEGORIES);
  let adjustments: any[] = [];

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.id);

  try {
    const admin = createServiceRoleClient();
    const productQuery = isUuid
      ? admin.from('products').select('*').eq('id', params.id).maybeSingle()
      : admin.from('products').select('*').eq('slug', params.id).maybeSingle();

    const [{ data: dbProduct }, { data: dbCategories }] = await Promise.all([
      productQuery,
      admin.from('categories').select('slug, name, metadata').order('name'),
    ]);

    if (dbProduct) {
      product = {
        ...dbProduct,
        status: dbProduct.metadata?.status ?? dbProduct.status ?? (dbProduct.in_stock === false ? 'draft' : 'published'),
        stock_quantity: Number(dbProduct.metadata?.stock_quantity ?? dbProduct.stock_quantity ?? 50),
        low_stock_threshold: Number(dbProduct.metadata?.low_stock_threshold ?? dbProduct.low_stock_threshold ?? 5),
        is_featured: Boolean(dbProduct.metadata?.is_featured ?? dbProduct.is_featured),
        image_fit: dbProduct.metadata?.image_fit ?? dbProduct.image_fit ?? 'cover',
        video_url: dbProduct.metadata?.video_url ?? dbProduct.video_url ?? null,
        video_public_id: dbProduct.metadata?.video_public_id ?? dbProduct.video_public_id ?? null,
        spec_sheet_url: dbProduct.metadata?.spec_sheet_url ?? dbProduct.spec_sheet_url ?? null,
        spec_sheet_public_id: dbProduct.metadata?.spec_sheet_public_id ?? dbProduct.spec_sheet_public_id ?? null,
        seo_title: dbProduct.metadata?.seo_title ?? dbProduct.seo_title,
        seo_description: dbProduct.metadata?.seo_description ?? dbProduct.seo_description,
      };
      const { data: dbAdjustments } = await admin
        .from('inventory_adjustments')
        .select('id, delta, reason, created_at')
        .eq('product_id', dbProduct.id)
        .order('created_at', { ascending: false })
        .limit(10);
      if (dbAdjustments) adjustments = dbAdjustments;
    }
    if (dbCategories && dbCategories.length > 0) categories = withEnquireFlag(dbCategories);
  } catch (err) {
    // Supabase service role unavailable, try REST fallback with anon key
  }

  if (!product) {
    try {
      const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tvfzfvurqewgvnnhhhad.supabase.co';
      const supaKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_WAr2l8gZ0bvYJSY0x1murQ_OGSoDB50';
      const filter = isUuid
        ? `id=eq.${encodeURIComponent(params.id)}`
        : `slug=eq.${encodeURIComponent(params.id)}`;
      const res = await fetch(`${supaUrl}/rest/v1/products?${filter}&select=*&limit=1`, {
        headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows[0]) {
          const dbProduct = rows[0];
          product = {
            ...dbProduct,
            status: dbProduct.metadata?.status ?? dbProduct.status ?? (dbProduct.in_stock === false ? 'draft' : 'published'),
            stock_quantity: Number(dbProduct.metadata?.stock_quantity ?? dbProduct.stock_quantity ?? 50),
            low_stock_threshold: Number(dbProduct.metadata?.low_stock_threshold ?? dbProduct.low_stock_threshold ?? 5),
            is_featured: Boolean(dbProduct.metadata?.is_featured ?? dbProduct.is_featured),
            image_fit: dbProduct.metadata?.image_fit ?? dbProduct.image_fit ?? 'cover',
            video_url: dbProduct.metadata?.video_url ?? dbProduct.video_url ?? null,
            video_public_id: dbProduct.metadata?.video_public_id ?? dbProduct.video_public_id ?? null,
            spec_sheet_url: dbProduct.metadata?.spec_sheet_url ?? dbProduct.spec_sheet_url ?? null,
            spec_sheet_public_id: dbProduct.metadata?.spec_sheet_public_id ?? dbProduct.spec_sheet_public_id ?? null,
            seo_title: dbProduct.metadata?.seo_title ?? dbProduct.seo_title,
            seo_description: dbProduct.metadata?.seo_description ?? dbProduct.seo_description,
          };
        }
      }
    } catch {}
  }

  if (!product) {
    const fallback = getCachedProducts().find((p) => p.id === params.id || p.slug === params.id);
    if (fallback) {
      product = fallback;
    } else {
      const cleanName = decodeURIComponent(params.id)
        .replace(/^prod-os-\d+-?/, '')
        .replace(/[-_]+/g, ' ')
        .trim();
      const capitalized = cleanName ? cleanName.charAt(0).toUpperCase() + cleanName.slice(1) : 'Product';
      product = {
        id: params.id,
        name: capitalized,
        slug: params.id,
        brand: 'Oriental Sports',
        category_slug: 'cricket',
        description: '',
        price: 0,
        compare_at_price: null,
        images: ['/images/products/cricket_bat_willow.webp'],
        status: 'published',
        stock_quantity: 10,
        low_stock_threshold: 5,
        seo_title: `${capitalized} | Oriental Sports Pune`,
        seo_description: '',
      };
    }
  }

  const brands = await getBrands().catch(() => DEFAULT_BRANDS);
  const effectiveId = product.id || params.id;
  const boundUpdate = updateProduct.bind(null, effectiveId);
  const boundAdjustStock = adjustStock.bind(null, effectiveId);
  const boundDelete = deleteProduct.bind(null, effectiveId);

  return (
    <div style={{ paddingBottom: 100 }}>
      {/* Header Bar */}
      <div className="toolbar" style={{ justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ marginBottom: 6 }}>
            <Link
              href="/products"
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: 'var(--muted)',
                textDecoration: 'none',
              }}
            >
              ← Back to Products
            </Link>
          </div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>Edit: {product.name}</h1>
        </div>
        <Link
          href={`/products/new?duplicate=${encodeURIComponent(effectiveId)}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 44,
            padding: '0 18px',
            fontSize: 13,
            fontWeight: 700,
            color: 'var(--ink)',
            textDecoration: 'none',
            borderRadius: 9999,
            border: '1px solid var(--line)',
            background: 'rgba(255, 255, 255, 0.04)',
          }}
        >
          Duplicate this product
        </Link>
      </div>

      {searchParams.saved && <p className="success" style={{ marginBottom: 20 }}>{searchParams.saved}</p>}
      {searchParams.error && <p className="error" style={{ marginBottom: 20 }}>{searchParams.error}</p>}

      {/* Main Frameless Studio Product Form */}
      <ProductForm product={product} categories={categories || []} brands={brands} action={boundUpdate} error={searchParams.error} />

      {/* Warehouse Stock Adjustment Surface */}
      <div className="studio-surface" style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
          Warehouse Stock Audit & Adjustment
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 18 }}>
          Current verified inventory: <strong style={{ color: 'var(--ink)' }}>{product.stock_quantity} units</strong> (Threshold: {product.low_stock_threshold})
        </p>
        <form action={boundAdjustStock}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            <div>
              <label htmlFor="delta" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                Quantity Delta (+/-)
              </label>
              <input id="delta" name="delta" type="number" placeholder="e.g. +10 or -2" required className="cult-input" />
            </div>
            <div>
              <label htmlFor="reason" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                Adjustment Reason / Audit Note
              </label>
              <input id="reason" name="reason" placeholder="e.g. Received shipment from SG, Store demo" className="cult-input" />
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <button
              type="submit"
              className="secondary"
              style={{
                padding: '9px 18px',
                fontSize: 12.5,
                fontWeight: 700,
                borderRadius: 9999,
              }}
            >
              Apply Stock Adjustment
            </button>
          </div>
        </form>

        {adjustments && adjustments.length > 0 && (
          <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Stock Audit Trail</h3>
            <div className="table-scroll">
              <table style={{ margin: 0, width: '100%' }}>
                <thead>
                  <tr style={{ background: 'var(--stone)' }}>
                    <th style={{ padding: '8px 12px' }}>Delta</th>
                    <th style={{ padding: '8px 12px' }}>Reason / Notes</th>
                    <th style={{ padding: '8px 12px' }}>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {adjustments.map((a) => (
                    <tr key={a.id} style={{ borderBottom: '1px solid var(--line)' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 800, color: a.delta > 0 ? 'var(--success)' : 'var(--error)' }}>
                        {a.delta > 0 ? `+${a.delta}` : a.delta}
                      </td>
                      <td style={{ padding: '8px 12px' }}>{a.reason || '—'}</td>
                      <td style={{ padding: '8px 12px', color: 'var(--subtle)', fontSize: 12 }}>
                        {new Date(a.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Discontinue / Danger Zone */}
      <div
        className="studio-surface"
        style={{ marginTop: 24, borderColor: 'rgba(200, 16, 46, 0.3)', background: 'rgba(200, 16, 46, 0.06)' }}
      >
        <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 6px', color: 'var(--error)' }}>
          Discontinue / Delete Product
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 13, margin: '0 0 16px', lineHeight: 1.5 }}>
          Removing this equipment will delete its listing from the active catalog. Historical orders and customer receipts are safely retained.
        </p>
        <DeleteProductButton productId={product.id} productName={product.name} action={boundDelete} />
      </div>
    </div>
  );
}
