import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { checkAdmin } from '@/lib/require-admin';
import { revalidateAdminNav } from '@/lib/nav-counts';
import { getCachedProducts } from '@/lib/catalog-store';
import { broadcastRealtimeEvent } from '@/lib/supabase/broadcast';

function fail(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

export async function POST(req: Request) {
  const auth = await checkAdmin();
  if (!auth.ok) return fail(auth.error, auth.reason === 'unauthenticated' ? 401 : 403);

  try {
    const body = req.headers.get('content-type')?.includes('form')
      ? Object.fromEntries(await req.formData())
      : await req.json().catch(() => null);
    const productId = String(body?.productId || body?.id || '').trim();
    if (!productId) return fail('Product ID is required.', 400);
    if (body.status != null && !['published', 'draft', 'archived'].includes(body.status)) {
      return fail('Invalid product status.', 400);
    }
    const quantity = body.stockQuantity ?? body.stock_quantity;
    if (quantity != null && (!Number.isSafeInteger(Number(quantity)) || Number(quantity) < 0)) {
      return fail('Invalid stock quantity.', 400);
    }

    const admin = createServiceRoleClient();
    const isUuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(productId);
    const cached = isUuid ? undefined : getCachedProducts().find(p => p.id === productId || p.slug === productId);
    const { data: row, error: lookupError } = await admin.from('products')
      .select('id, metadata, updated_at, in_stock')
      .eq(isUuid ? 'id' : 'slug', cached?.slug || productId).maybeSingle();
    if (lookupError) throw lookupError;
    if (!row && !cached) return fail('Product no longer exists. Refresh the catalog.', 404);

    const current = row?.metadata?.status ?? (row ? (row.in_stock ? 'published' : 'draft') : cached?.status);
    const status = body.status ?? (current === 'published' ? 'draft' : 'published');
    const metadata = {
      ...(row ? row.metadata : {
        stock_quantity: cached?.stock_quantity ?? 10,
        low_stock_threshold: cached?.low_stock_threshold ?? 5,
      }),
      status,
      ...(quantity != null ? { stock_quantity: Number(quantity) } : {}),
    };
    const changes = {
      metadata,
      in_stock: status === 'published' && Number(metadata.stock_quantity ?? 1) > 0,
      updated_at: new Date().toISOString(),
    };

    // Avoid overwriting metadata from an edit made after the lookup.
    let write;
    if (row) {
      const update = admin.from('products').update(changes).eq('id', row.id);
      write = row.updated_at == null ? update.is('updated_at', null) : update.eq('updated_at', row.updated_at);
    } else if (cached) {
      const { name, slug, category_slug, brand, description, price, compare_at_price, images } = cached;
      write = admin.from('products').insert({
        name, slug, category_slug, brand, description, price, compare_at_price, images, ...changes,
      });
    } else {
      return fail('Product not found.', 404);
    }

    const { data: product, error } = await write.select('*').maybeSingle();
    if (error) throw error;
    if (!product || product.metadata?.status !== status) {
      return fail('Product changed. Refresh the catalog and retry.', 409);
    }

    revalidateAdminNav();
    revalidatePath('/products');
    revalidatePath(`/products/${product.id}/edit`);
    await broadcastRealtimeEvent('product_updated', {
      product: { ...product, status, stock_quantity: metadata.stock_quantity },
      productId: product.id, status, stock_quantity: metadata.stock_quantity,
    });
    return NextResponse.json({ success: true, productId: product.id, status });
  } catch (err) {
    console.error('[products/toggle-visibility]', err);
    return fail('Could not save product status. Try again.', 500);
  }
}
