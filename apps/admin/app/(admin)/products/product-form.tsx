'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImageGallery } from '@/components/products/ImageGallery';
import { SingleFileUpload, UploadedFile } from '@/components/products/SingleFileUpload';
import { SeoEditor } from '@/components/seo/SeoEditor';


interface Category {
  id?: string;
  name: string;
  slug: string;
  /** The discipline is set to "Enquire on WhatsApp" for every product in it. */
  enquire_whatsapp?: boolean;
}

interface SpecRow {
  label: string;
  value: string;
}

/** Quick-add groups for the Sizes box. Sizes themselves are free text: type anything. */
const SIZE_PRESETS = [
  { label: 'Clothing XS–XL', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
  { label: 'Bat 3–SH–F', sizes: ['Bat 3', 'Bat 4', 'Bat 5', 'Bat 6', 'Bat SH', 'Bat F'] },
  { label: 'Shoes UK 6–11', sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'] },
];

/** Split "S, M, L" (or one per line) into clean, trimmed sizes. */
function splitSizes(raw: string): string[] {
  return raw
    .split(/[,\n]/)
    .map((s) => s.replace(/\s+/g, ' ').trim().slice(0, 30))
    .filter(Boolean);
}

/** One size the customer can pick, with an optional price of its own. Blank price = the product's selling price. */
interface SizeRow {
  label: string;
  price: string;
  mrp: string;
  soldOut: boolean;
}

/** Append sizes (by label) to rows, ignoring duplicates (case-insensitive), capped at 40. */
function appendRows(rows: SizeRow[], labels: string[]): SizeRow[] {
  const out = [...rows];
  const seen = new Set(out.map((r) => r.label.trim().toLowerCase()));
  for (const l of labels) {
    if (out.length >= 40) break;
    if (seen.has(l.toLowerCase())) continue;
    seen.add(l.toLowerCase());
    out.push({ label: l, price: '', mrp: '', soldOut: false });
  }
  return out;
}

/** The product's sizes as editable rows, using the same rule as the website: an admin-saved list wins, else the original catalogue's. */
function initialSizeRows(data: any): SizeRow[] {
  const base = Number(data?.price) || 0;
  const own: any[] = Array.isArray(data?.variants) ? data.variants : [];
  const legacy: any[] = Array.isArray(data?.metadata?.storefront?.variants) ? data.metadata.storefront.variants : [];
  const variants = data?.metadata?.sizes_set ? own : own.length > 0 ? own : legacy;
  if (variants.length > 0) {
    const rows: SizeRow[] = [];
    const seen = new Set<string>();
    for (const v of variants) {
      const label = String(v?.name ?? '').trim();
      if (!label || seen.has(label.toLowerCase())) continue;
      seen.add(label.toLowerCase());
      const price = typeof v.price === 'number' ? v.price : typeof v.priceDelta === 'number' && v.priceDelta !== 0 ? base + v.priceDelta : null;
      rows.push({
        label,
        price: price !== null ? String(price) : '',
        mrp: typeof v.originalPrice === 'number' ? String(v.originalPrice) : '',
        soldOut: v.inStock === false,
      });
    }
    return rows;
  }
  const stored: any[] = Array.isArray(data?.sizes) ? data.sizes : Array.isArray(data?.metadata?.storefront?.sizes) ? data.metadata.storefront.sizes : [];
  return appendRows([], stored.map((s) => String(s).replace(/\s+/g, ' ').trim()).filter(Boolean));
}

/** Discount percent between an MRP and a selling price, to one decimal ("10", "12.5"). */
function discountPct(mrp: number, sell: number): string {
  if (!(mrp > 0) || !(sell > 0) || mrp <= sell) return '';
  return String(Math.round(((mrp - sell) / mrp) * 1000) / 10);
}

const SPEC_SUGGESTIONS = ["Material", "Weight", "Dimensions", "Colour", "Size", "Warranty"];

interface ProductFormProps {
  initialData?: any;
  product?: any;
  categories: Category[];
  /** Brand tags: defaults, saved brands and brands already used by products. */
  brands?: string[];
  /** Set when this form is a copy of another product (name of the original). */
  duplicateOf?: string;
  action: (formData: FormData) => Promise<void>;
  error?: string | null;
}

const ATHLETIC_BRANDS = [
  'SG',
  'Yonex',
  'Li-Ning',
  'Nivia',
  'Cosco',
  'Oriental Pro',
  'Oriental Infrastructure',
];

export function ProductForm({ initialData, product: productProp, categories, brands, duplicateOf, action, error }: ProductFormProps) {
  const data = initialData || productProp;
  const isDuplicate = Boolean(duplicateOf);
  const [activeTab, setActiveTab] = useState<'details' | 'pricing' | 'media' | 'seo'>('details');
  const [showPreviewOnMobile, setShowPreviewOnMobile] = useState(false);

  // Form State
  const [name, setName] = useState(data?.name || '');
  const [slug, setSlug] = useState(
    data?.slug ||
      (isDuplicate ? String(data?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : '')
  );
  const [brand, setBrand] = useState(data?.brand || 'SG');
  const [categorySlug, setCategorySlug] = useState(data?.category_slug || 'cricket');
  const [description, setDescription] = useState(data?.description || '');
  const [price, setPrice] = useState(data?.price ? String(data.price) : '');
  const [compareAtPrice, setCompareAtPrice] = useState(
    data?.compare_at_price ? String(data.compare_at_price) : ''
  );
  const [discountInput, setDiscountInput] = useState<string>(() =>
    discountPct(Number(data?.compare_at_price) || 0, Number(data?.price) || 0)
  );
  const [images, setImages] = useState<string[]>(data?.images || []);
  const [imageFit, setImageFit] = useState<'cover' | 'contain' | 'fill'>(data?.image_fit || 'cover');
  const [video, setVideo] = useState<UploadedFile | null>(
    data?.video_url ? { url: data.video_url, publicId: isDuplicate ? undefined : data.video_public_id } : null
  );
  const [specSheet, setSpecSheet] = useState<UploadedFile | null>(
    data?.spec_sheet_url ? { url: data.spec_sheet_url, publicId: isDuplicate ? undefined : data.spec_sheet_public_id } : null
  );
  const [status, setStatus] = useState<string>(data?.status || 'published');
  const [stockQuantity, setStockQuantity] = useState<number>(data?.stock_quantity ?? 10);
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(data?.low_stock_threshold ?? 5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);
  // A plain state check isn't enough: two rapid clicks can both read
  // isSubmitting===false before the first click's setState re-renders. A
  // ref mutates synchronously, so it reliably blocks the second call.
  const submitLockRef = useRef(false);

  // SEO State
  const [seoTitle, setSeoTitle] = useState(data?.seo_title || '');
  const [seoDescription, setSeoDescription] = useState(data?.seo_description || '');
  const [seoCanonical, setSeoCanonical] = useState(data?.seo_canonical_url || '');

  // Sizes: a free-form list per product (S, M, Bat 5, UK 9 ...). New products start with none.
  // Optionally each size has its own price, MRP and a sold-out flag.
  const [sizeRows, setSizeRows] = useState<SizeRow[]>(() => initialSizeRows(data));
  const [pricedMode, setPricedMode] = useState<boolean>(() => initialSizeRows(data).some((r) => r.price || r.mrp || r.soldOut));
  const [sizeDraft, setSizeDraft] = useState('');
  // Only sent when edited (a copy always sends it, since the new product has no stored list yet)
  const [sizesDirty, setSizesDirty] = useState(isDuplicate);
  const addSizes = (labels: string[]) => {
    if (labels.length === 0) return;
    setSizeRows((cur) => appendRows(cur, labels));
    setSizesDirty(true);
  };
  const commitSizeDraft = () => {
    addSizes(splitSizes(sizeDraft));
    setSizeDraft('');
  };
  const updateSizeRow = (i: number, patch: Partial<SizeRow>) => {
    setSizeRows((cur) => cur.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
    setSizesDirty(true);
  };

  // Brand tags: saved brands, plus a way to add a new one and save it for next time
  const [brandList, setBrandList] = useState<string[]>(() => {
    const base = brands && brands.length > 0 ? brands : ATHLETIC_BRANDS;
    const current = String(data?.brand || '').trim();
    return current && !base.some((b) => b.toLowerCase() === current.toLowerCase()) ? [...base, current] : base;
  });
  const [addingBrand, setAddingBrand] = useState(false);
  const [newBrand, setNewBrand] = useState('');
  const [brandBusy, setBrandBusy] = useState(false);
  const [brandNote, setBrandNote] = useState<{ ok: boolean; text: string } | null>(null);

  const saveNewBrand = async () => {
    const name = newBrand.replace(/\s+/g, ' ').trim();
    if (name.length < 2) {
      setBrandNote({ ok: false, text: 'Type at least 2 characters.' });
      return;
    }
    setBrandBusy(true);
    setBrandNote(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/api/brands`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        setBrandList(Array.isArray(json.brands) && json.brands.length > 0 ? json.brands : [...brandList, json.brand]);
        setBrand(json.brand);
        setNewBrand('');
        setAddingBrand(false);
        setBrandNote({ ok: true, text: json.added ? `"${json.brand}" saved and selected.` : `"${json.brand}" already exists, so it was selected.` });
      } else {
        setBrandNote({ ok: false, text: json?.error || 'Could not save the brand. Please try again.' });
      }
    } catch {
      setBrandNote({ ok: false, text: 'Could not reach the server. Check your connection and try again.' });
    }
    setBrandBusy(false);
  };

  // Specifications: separate from the description, shown as a table under it on the product page.
  const [specRows, setSpecRows] = useState<SpecRow[]>(() => {
    const saved = data?.metadata?.spec_rows;
    if (Array.isArray(saved)) return saved.map((r: any) => ({ label: String(r?.label ?? ''), value: String(r?.value ?? '') }));
    const builtIn = data?.metadata?.storefront?.specs;
    if (builtIn && typeof builtIn === 'object') return Object.entries(builtIn).map(([label, value]) => ({ label, value: String(value) }));
    return [];
  });
  // Only sent when edited, so an untouched built-in product keeps its original specification order.
  const [specsDirty, setSpecsDirty] = useState(isDuplicate);
  const changeSpecs = (next: SpecRow[]) => {
    setSpecRows(next);
    setSpecsDirty(true);
  };

  // "Enquire on WhatsApp" instead of Add to bag, for this product only
  const [enquireWhatsapp, setEnquireWhatsapp] = useState<boolean>(data?.metadata?.enquire_whatsapp === true);
  const selectedDiscipline = categories.find((c) => c.slug === categorySlug);
  const disciplineEnquires = Boolean(selectedDiscipline?.enquire_whatsapp);

  // MRP, discount % and selling price move together: type a discount and the selling price is worked out;
  // type a selling price (or change the MRP) and the discount is worked out.
  const onDiscountChange = (v: string) => {
    setDiscountInput(v);
    const pct = Number(v);
    const mrp = Number(compareAtPrice);
    if (v.trim() !== '' && mrp > 0 && pct >= 0 && pct < 100) setPrice(String(Math.round(mrp * (1 - pct / 100))));
  };
  const onPriceChange = (v: string) => {
    setPrice(v);
    setDiscountInput(discountPct(Number(compareAtPrice), Number(v)));
  };
  const onMrpChange = (v: string) => {
    setCompareAtPrice(v);
    setDiscountInput(discountPct(Number(v), Number(price)));
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!data?.slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      );
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const savedMsg = urlParams.get('saved');
        if (savedMsg) {
          setSavedSuccess(savedMsg);
          urlParams.delete('saved');
          const cleanSearch = urlParams.toString();
          window.history.replaceState(null, '', window.location.pathname + (cleanSearch ? `?${cleanSearch}` : ''));
        }
      } catch {}

      // Clean up deprecated localStorage probe cache if present
      try {
        localStorage.removeItem('os_custom_products');
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (!savedSuccess) return;
    const timer = setTimeout(() => {
      setSavedSuccess(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [savedSuccess]);

  const tabs = [
    { id: 'details', label: 'Basic Info & Specs' },
    { id: 'pricing', label: 'Pricing & Stock' },
    { id: 'media', label: `Media (${images.length}/5)` },
    { id: 'seo', label: 'Search & SEO' },
  ] as const;

  const primaryImage = images[0] || '/images/products/oriental-sports/sg-scorer-classic.webp';
  const numPrice = Number(price) || 0;
  const numCompare = Number(compareAtPrice) || 0;
  const discountPercent = numCompare > numPrice ? Math.round(((numCompare - numPrice) / numCompare) * 100) : 0;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;
    submitLockRef.current = true;

    setSaveError(null);

    // 1. Strict Form Validation
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setSaveError('Product Name is required (minimum 2 characters).');
      setActiveTab('details');
      submitLockRef.current = false;
      return;
    }

    const trimmedDesc = description.trim();
    if (!trimmedDesc || trimmedDesc.length < 5) {
      setSaveError('Product Description is required (minimum 5 characters).');
      setActiveTab('details');
      submitLockRef.current = false;
      return;
    }

    const numericPrice = Number(price);
    if (!price || isNaN(numericPrice) || numericPrice <= 0) {
      setSaveError('Product Price is required and must be a valid number greater than ₹0.');
      setActiveTab('pricing');
      submitLockRef.current = false;
      return;
    }

    if (!images || images.length === 0) {
      setSaveError('At least 1 product image is required. Please upload or add an image in the Media tab.');
      setActiveTab('media');
      submitLockRef.current = false;
      return;
    }

    if (!categorySlug) {
      setSaveError('Please select a Sport Discipline / Category.');
      setActiveTab('details');
      submitLockRef.current = false;
      return;
    }

    if (pricedMode) {
      const bad = sizeRows.find((r) => (r.price.trim() !== '' && !(Number(r.price) > 0)) || (r.mrp.trim() !== '' && !(Number(r.mrp) > 0)));
      if (bad) {
        setSaveError(`Check the price for size "${bad.label}": it must be a number above 0, or left blank.`);
        setActiveTab('details');
        submitLockRef.current = false;
        return;
      }
    }

    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    formData.set('productId', data?.id || '');
    formData.set('originalSlug', data?.slug || '');
    formData.set('name', trimmedName);
    formData.set('slug', slug || trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    formData.set('category_slug', categorySlug || 'cricket');
    formData.set('brand', brand || 'Oriental Sports');
    formData.set('description', trimmedDesc);
    formData.set('price', String(numericPrice));
    formData.set('compare_at_price', compareAtPrice || '');
    formData.set('stock_quantity', String(stockQuantity ?? 10));
    formData.set('low_stock_threshold', String(lowStockThreshold || 5));
    formData.set('status', status || 'published');
    const finalImages = images.slice(0, 5);
    formData.set('images', finalImages.join('\n'));
    formData.set('images_json', JSON.stringify(finalImages));
    formData.set('image_fit', imageFit);
    formData.set('video_url', video?.url || '');
    formData.set('video_public_id', video?.publicId || '');
    formData.set('spec_sheet_url', specSheet?.url || '');
    formData.set('spec_sheet_public_id', specSheet?.publicId || '');
    const pendingSizes = splitSizes(sizeDraft);
    if (sizesDirty || pendingSizes.length > 0) {
      const rows = appendRows(sizeRows, pendingSizes);
      const num = (s: string) => (s.trim() === '' ? null : Number(s));
      formData.set(
        'size_rows_json',
        JSON.stringify(
          rows.map((r) =>
            pricedMode
              ? { label: r.label.trim(), price: num(r.price), mrp: num(r.mrp), soldOut: r.soldOut }
              : { label: r.label.trim(), price: null, mrp: null, soldOut: false }
          )
        )
      );
    }
    formData.set('seo_title', seoTitle || `${trimmedName} | Oriental Sports Pune`);
    formData.set('seo_description', seoDescription || trimmedDesc || '');
    formData.set('seo_canonical_url', seoCanonical || '');
    formData.set('enquire_whatsapp', enquireWhatsapp ? '1' : '0');
    if (specsDirty) formData.set('specs_json', JSON.stringify(specRows));

    // 1. Clean up deprecated localStorage probe storage
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('os_custom_products');
      } catch {}
    }

    // 2. Persist to authoritative server REST endpoint (Supabase + all-products.json)
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const endpoints = [
      '/api/products/save',
      `${basePath}/api/products/save`,
      '/admin/api/products/save',
      'http://localhost:3000/api/products/save',
    ];

    let saveSuccess = false;
    let supabaseSynced = true;
    let conflictMessage: string | null = null;
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: 'POST',
          body: formData,
        });
        if (res.status === 409) {
          const j = await res.json().catch(() => null);
          conflictMessage = j?.error || 'A product with this web address already exists.';
          break;
        }
        if (res.ok) {
          const resJson = await res.json().catch(() => null);
          if (resJson?.success) {
            saveSuccess = true;
            supabaseSynced = resJson.supabaseSynced !== false;
            break;
          }
        }
      } catch {}
    }

    if (!saveSuccess) {
      setSaveError(conflictMessage || 'Failed to save product to the database. Please check your connection and try again.');
      if (conflictMessage) setActiveTab('details');
      setIsSubmitting(false);
      submitLockRef.current = false;
      return;
    }

    // Broadcast update across tabs
    if (typeof window !== 'undefined') {
      try {
        const bc = new BroadcastChannel('oriental_sports_catalog');
        bc.postMessage({ type: 'PRODUCT_SAVED', slug, name: trimmedName });
        bc.close();
      } catch {}
      try {
        window.dispatchEvent(new CustomEvent('os_catalog_updated'));
      } catch {}
    }

    const flashMessage = supabaseSynced
      ? `Product "${trimmedName}" saved successfully!`
      : `Product "${trimmedName}" saved locally, but live site sync failed — it may take a moment to appear on the storefront.`;

    setSavedSuccess(`${supabaseSynced ? '✓' : '⚠'} ${flashMessage}`);

    // Store one-time flash toast in sessionStorage so it NEVER lingers or repeats on hard refresh
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('os_admin_flash_toast', flashMessage);
      } catch {}
      setTimeout(() => {
        window.location.href = `${basePath}/dashboard`;
      }, 400);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      action={action}
      style={{ position: 'relative' }}
    >
      {(error || saveError) && <p className="error" style={{ marginBottom: 20 }}>{saveError || error}</p>}

      {savedSuccess && (
        <div
          style={{
            padding: '14px 20px',
            borderRadius: 14,
            background: 'rgba(46, 107, 60, 0.22)',
            border: '1px solid rgba(74, 222, 128, 0.45)',
            color: '#4ADE80',
            fontSize: 14,
            fontWeight: 700,
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            boxShadow: '0 4px 16px rgba(46, 107, 60, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>✓</span>
            <span>{savedSuccess}</span>
          </div>

          <button
            type="button"
            onClick={() => setSavedSuccess(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#4ADE80',
              cursor: 'pointer',
              fontSize: 14,
              padding: '2px 6px',
              opacity: 0.7,
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Pill Tab Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div className="cult-pill-tabs" style={{ margin: 0, flex: 1, minWidth: 280 }}>
          {tabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className="cult-tab-btn"
                style={{
                  color: isActive ? 'var(--ivory)' : 'var(--muted)',
                  zIndex: 1,
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabBadge"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'var(--ink)',
                      borderRadius: 9999,
                      zIndex: -1,
                    }}
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Fluid Responsive Workspace */}
      <div className="product-editor-layout">
        
        {/* Left / Main Column: Seamless Studio Surface */}
        <div>
          {/* Tab 1: Basic Info & Specs */}
          <div style={{ display: activeTab === 'details' ? 'block' : 'none' }}>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              <div className="studio-surface">
                <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                    Product Identity
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                    Core branding, athletic discipline, and public storefront title.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Title & Slug Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <label htmlFor="name" style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>
                          Product Title
                        </label>
                        <span style={{ fontSize: 11, color: 'var(--subtle)' }}>{name.length}/120</span>
                      </div>
                      <input
                        id="name"
                        name="name"
                        value={name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="e.g. SG Scorer Classic Cricket Bat"
                        className="cult-input"
                        style={{ fontWeight: 600 }}
                      />
                    </div>

                    <div>
                      <div style={{ marginBottom: 6 }}>
                        <label htmlFor="slug" style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>
                          URL Handle (Slug)
                        </label>
                      </div>
                      <input
                        id="slug"
                        name="slug"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="sg-scorer-classic-cricket-bat"
                        className="cult-input"
                      />
                      <div style={{ fontSize: 11, color: 'var(--subtle)', marginTop: 4 }}>
                        Public link: <code>/product/{slug || '...'}</code>
                      </div>
                    </div>
                  </div>

                  {/* Category & Brand Selection */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
                    <div>
                      <label htmlFor="category_slug" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                        Sport Discipline
                      </label>
                      <select
                        id="category_slug"
                        name="category_slug"
                        value={categorySlug}
                        onChange={(e) => setCategorySlug(e.target.value)}
                        className="cult-input"
                        style={{ cursor: 'pointer' }}
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="brand" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                        Equipment Brand
                      </label>
                      <input
                        id="brand"
                        name="brand"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        placeholder="e.g. SG, Yonex, Li-Ning"
                        className="cult-input"
                      />
                    </div>
                  </div>

                  {/* Brand Quick Pills */}
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--subtle)', display: 'block', marginBottom: 8 }}>
                      Quick Brand Tag
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {brandList.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBrand(b)}
                          className={`cult-pill-chip ${brand.toLowerCase() === b.toLowerCase() ? 'is-active' : ''}`}
                          style={{ minHeight: 44 }}
                        >
                          {b}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setAddingBrand((v) => !v);
                          setBrandNote(null);
                        }}
                        className="cult-pill-chip"
                        aria-expanded={addingBrand}
                        style={{ borderStyle: 'dashed', minHeight: 44 }}
                      >
                        + New brand
                      </button>
                    </div>

                    {addingBrand && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
                        <input
                          type="text"
                          value={newBrand}
                          onChange={(e) => setNewBrand(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              saveNewBrand();
                            }
                          }}
                          maxLength={40}
                          placeholder="New brand name, e.g. Stiga"
                          aria-label="New brand name"
                          className="cult-input"
                          style={{ flex: '1 1 220px', minHeight: 44 }}
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={saveNewBrand}
                          disabled={brandBusy}
                          className="cult-pill-chip is-active"
                          style={{ minHeight: 44, minWidth: 44 }}
                        >
                          {brandBusy ? 'Saving…' : 'Save brand'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingBrand(false);
                            setNewBrand('');
                            setBrandNote(null);
                          }}
                          className="cult-pill-chip"
                          style={{ minHeight: 44, minWidth: 44 }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                    {brandNote && (
                      <p role="status" style={{ margin: '8px 0 0', fontSize: 13, fontWeight: 600, color: brandNote.ok ? '#4ADE80' : '#F87171' }}>
                        {brandNote.text}
                      </p>
                    )}
                  </div>

                  {/* Editorial Description */}
                  <div>
                    <label htmlFor="description" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                      Product Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      rows={6}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What the product is, who it is for and how it plays. Put sizes, weights and materials in Specifications below."
                      className="cult-input"
                      style={{ lineHeight: 1.6, resize: 'vertical' }}
                    />
                  </div>
                </div>
              </div>

              {/* Specifications — separate from the description */}
              <div className="studio-surface">
                <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                    Specifications
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                    Shown as a table under the description on the product page. One row per detail, for example Material: Kashmir willow.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {specRows.length === 0 && (
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                      No specifications yet. Add a row, or start from a suggestion below.
                    </p>
                  )}
                  {specRows.map((row, i) => (
                    <div key={i} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) => changeSpecs(specRows.map((r, idx) => (idx === i ? { ...r, label: e.target.value } : r)))}
                        placeholder="Label (Material)"
                        aria-label={`Specification ${i + 1} label`}
                        maxLength={80}
                        className="cult-input"
                        style={{ flex: '1 1 160px', minHeight: 44 }}
                      />
                      <input
                        type="text"
                        value={row.value}
                        onChange={(e) => changeSpecs(specRows.map((r, idx) => (idx === i ? { ...r, value: e.target.value } : r)))}
                        placeholder="Value (Kashmir willow)"
                        aria-label={`Specification ${i + 1} value`}
                        maxLength={400}
                        className="cult-input"
                        style={{ flex: '2 1 240px', minHeight: 44 }}
                      />
                      <button
                        type="button"
                        onClick={() => changeSpecs(specRows.filter((_, idx) => idx !== i))}
                        aria-label={`Remove specification ${i + 1}`}
                        className="cult-pill-chip"
                        style={{ minHeight: 44, minWidth: 44 }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
                  <button
                    type="button"
                    onClick={() => changeSpecs([...specRows, { label: '', value: '' }])}
                    disabled={specRows.length >= 60}
                    className="cult-pill-chip is-active"
                    style={{ minHeight: 44 }}
                  >
                    + Add specification
                  </button>
                  {SPEC_SUGGESTIONS.filter((s) => !specRows.some((r) => r.label.toLowerCase() === s.toLowerCase())).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => changeSpecs([...specRows, { label: s, value: '' }])}
                      className="cult-pill-chip"
                      style={{ minHeight: 44 }}
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Buy button: Add to bag, or Enquire on WhatsApp */}
              <div className="studio-surface">
                <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                    Buy Button
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                    Choose how customers act on this product on the website.
                  </p>
                </div>

                <label
                  htmlFor="enquire_whatsapp"
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 12, minHeight: 44, cursor: 'pointer', textTransform: 'none', letterSpacing: 'normal', fontWeight: 400 }}
                >
                  <input
                    id="enquire_whatsapp"
                    type="checkbox"
                    checked={enquireWhatsapp || disciplineEnquires}
                    disabled={disciplineEnquires}
                    onChange={(e) => setEnquireWhatsapp(e.target.checked)}
                    style={{ width: 20, height: 20, marginTop: 2, flexShrink: 0 }}
                  />
                  <span style={{ fontSize: 14, color: 'var(--ink)' }}>
                    <strong>Enquire on WhatsApp instead of Add to bag</strong>
                    <br />
                    <span style={{ fontSize: 13, color: 'var(--subtle)' }}>
                      {disciplineEnquires
                        ? `Already on for every product in ${selectedDiscipline?.name}. Change it under Disciplines & Categories.`
                        : 'Customers see an Enquire on WhatsApp button for this product, with the product name filled into the message.'}
                    </span>
                  </span>
                </label>
              </div>

              {/* Sizes: a free-form list per product, optionally priced per size */}
              <div className="studio-surface">
                <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                    Sizes
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                    Type any size this product comes in, for example S, M, L, Bat 5, Bat SH, UK 9 or a racket grip. Customers pick one from a dropdown on the product page. Leave empty if it has no sizes.
                  </p>
                </div>

                {sizeRows.length > 0 && !pricedMode && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }} aria-label="Sizes on this product">
                    {sizeRows.map((r, i) => (
                      <button
                        key={r.label}
                        type="button"
                        onClick={() => {
                          setSizeRows((cur) => cur.filter((_, idx) => idx !== i));
                          setSizesDirty(true);
                        }}
                        aria-label={`Remove size ${r.label}`}
                        className="cult-pill-chip is-active"
                        style={{ minHeight: 44 }}
                      >
                        {r.label} <span aria-hidden="true">×</span>
                      </button>
                    ))}
                  </div>
                )}

                {sizeRows.length > 0 && pricedMode && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }} aria-label="Sizes with their prices">
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--subtle)' }}>
                      Leave Price blank to use this product's Selling Price{Number(price) > 0 ? ` (₹${Number(price).toLocaleString('en-IN')})` : ''}. Fill MRP to show a discount for that size. Tick Sold out to stop a size being bought.
                    </p>
                    {sizeRows.map((r, i) => {
                      const sell = Number(r.price) > 0 ? Number(r.price) : Number(price) || 0;
                      const off = Number(r.mrp) > sell && sell > 0 ? Math.round(((Number(r.mrp) - sell) / Number(r.mrp)) * 100) : 0;
                      return (
                        <div key={i} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', padding: 12, borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
                          <input
                            type="text"
                            value={r.label}
                            onChange={(e) => updateSizeRow(i, { label: e.target.value })}
                            aria-label={`Size ${i + 1} name`}
                            maxLength={30}
                            className="cult-input"
                            style={{ flex: '1 1 100%', minHeight: 44, fontWeight: 700 }}
                          />
                          <input
                            type="number"
                                                        step="1"
                            value={r.mrp}
                            onChange={(e) => updateSizeRow(i, { mrp: e.target.value })}
                            placeholder="MRP"
                            aria-label={`MRP for size ${r.label}`}
                            className="cult-input"
                            style={{ flex: '1 1 96px', minHeight: 44, minWidth: 0 }}
                          />
                          <input
                            type="number"
                                                        step="1"
                            value={r.price}
                            onChange={(e) => updateSizeRow(i, { price: e.target.value })}
                            placeholder="Price ₹"
                            aria-label={`Price for size ${r.label}`}
                            className="cult-input"
                            style={{ flex: '1 1 96px', minHeight: 44, minWidth: 0 }}
                          />
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, fontSize: 13, color: 'var(--ink)', cursor: 'pointer', textTransform: 'none', letterSpacing: 'normal', fontWeight: 600 }}>
                            <input
                              type="checkbox"
                              checked={r.soldOut}
                              onChange={(e) => updateSizeRow(i, { soldOut: e.target.checked })}
                              style={{ width: 20, height: 20 }}
                            />
                            Sold out
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setSizeRows((cur) => cur.filter((_, idx) => idx !== i));
                              setSizesDirty(true);
                            }}
                            aria-label={`Remove size ${r.label}`}
                            className="cult-pill-chip"
                            style={{ minHeight: 44, minWidth: 44 }}
                          >
                            Remove
                          </button>
                          {off > 0 && (
                            <span style={{ flexBasis: '100%', fontSize: 12, fontWeight: 700, color: 'var(--gold-ink)' }}>
                              {off}% off for {r.label}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <input
                    type="text"
                    value={sizeDraft}
                    onChange={(e) => setSizeDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        commitSizeDraft();
                      }
                    }}
                    placeholder="Type a size, press Enter"
                    aria-label="Add a size"
                    maxLength={120}
                    className="cult-input"
                    style={{ flex: '1 1 260px', minHeight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={commitSizeDraft}
                    disabled={!sizeDraft.trim()}
                    className="cult-pill-chip is-active"
                    style={{ minHeight: 44, minWidth: 44 }}
                  >
                    Add size
                  </button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--subtle)' }}>
                    Quick add
                  </span>
                  {SIZE_PRESETS.map((p) => (
                    <button key={p.label} type="button" onClick={() => addSizes(p.sizes)} className="cult-pill-chip" style={{ minHeight: 44 }}>
                      + {p.label}
                    </button>
                  ))}
                  {sizeRows.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSizeRows([]);
                        setSizesDirty(true);
                      }}
                      className="cult-pill-chip"
                      style={{ minHeight: 44 }}
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <label
                  htmlFor="priced_sizes"
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginTop: 20, minHeight: 44, cursor: 'pointer', textTransform: 'none', letterSpacing: 'normal', fontWeight: 400 }}
                >
                  <input
                    id="priced_sizes"
                    type="checkbox"
                    checked={pricedMode}
                    onChange={(e) => {
                      if (!e.target.checked && sizeRows.some((r) => r.price || r.mrp || r.soldOut)) {
                        // switching off drops the per-size prices, so make that an explicit choice
                        setSizeRows((cur) => cur.map((r) => ({ ...r, price: '', mrp: '', soldOut: false })));
                      }
                      setPricedMode(e.target.checked);
                      setSizesDirty(true);
                    }}
                    style={{ width: 20, height: 20, marginTop: 2, flexShrink: 0 }}
                  />
                  <span style={{ fontSize: 14, color: 'var(--ink)' }}>
                    <strong>Set a price, or mark sold out, per size</strong>
                    <br />
                    <span style={{ fontSize: 13, color: 'var(--subtle)' }}>
                      For items where the size changes the price, such as weights or nets. The website shows "From" the lowest price, then the exact price once a size is picked.
                    </span>
                  </span>
                </label>
              </div>
            </motion.div>
          </div>

          {/* Tab 2: Pricing & Inventory */}
          <div style={{ display: activeTab === 'pricing' ? 'block' : 'none' }}>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              <div className="studio-surface">
                <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                    Pricing Structure
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                    Customer selling price and optional compare-at MRP discount strike.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
                  <div>
                    <label htmlFor="compare_at_price" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                      MRP (₹ INR)
                    </label>
                    <input
                      id="compare_at_price"
                      name="compare_at_price"
                      type="number"
                      step="1"
                      min="0"
                      value={compareAtPrice}
                      onChange={(e) => onMrpChange(e.target.value)}
                      placeholder="3499"
                      className="cult-input"
                    />
                  </div>

                  <div>
                    <label htmlFor="discount_percent" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                      Discount %
                    </label>
                    <input
                      id="discount_percent"
                      type="number"
                      step="0.1"
                      min="0"
                      max="99"
                      value={discountInput}
                      onChange={(e) => onDiscountChange(e.target.value)}
                      disabled={!(Number(compareAtPrice) > 0)}
                      placeholder={Number(compareAtPrice) > 0 ? '10' : 'Enter MRP first'}
                      className="cult-input"
                    />
                  </div>

                  <div>
                    <label htmlFor="price" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                      Selling Price (₹ INR)
                    </label>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      step="1"
                      min="0"
                      value={price}
                      onChange={(e) => onPriceChange(e.target.value)}
                      placeholder="2899"
                      className="cult-input"
                      style={{ fontSize: 16, fontWeight: 700 }}
                    />
                  </div>
                </div>
                <p style={{ margin: '10px 0 0', fontSize: 12.5, color: 'var(--subtle)' }}>
                  Enter the MRP, then either a discount % (the selling price is worked out) or the selling price (the discount % is worked out).
                  {Number(compareAtPrice) > 0 && Number(price) > 0 && Number(compareAtPrice) <= Number(price)
                    ? ' The MRP is not higher than the selling price, so no discount will show on the website.'
                    : ''}
                </p>

                {discountPercent > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: 'var(--gold-ink)',
                        background: 'rgba(201,162,39,0.15)',
                        padding: '4px 12px',
                        borderRadius: 9999,
                      }}
                    >
                      ✓ Customer saves {discountPercent}% off MRP
                    </span>
                  </div>
                )}
              </div>

              {/* Warehouse Stock Surface */}
              <div className="studio-surface">
                <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                    Warehouse Stock & Status
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                    Manage physical on-hand units and automated restock warning triggers.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
                  <div>
                    <label htmlFor="stock_quantity" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                      Available Physical Units
                    </label>
                    <input
                      id="stock_quantity"
                      name="stock_quantity"
                      type="number"
                      min="0"
                      value={stockQuantity}
                      onChange={(e) => setStockQuantity(Number(e.target.value))}
                      className="cult-input"
                      style={{ fontSize: 16, fontWeight: 700 }}
                    />
                  </div>

                  <div>
                    <label htmlFor="low_stock_threshold" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                      Low-Stock Warning Trigger
                    </label>
                    <input
                      id="low_stock_threshold"
                      name="low_stock_threshold"
                      type="number"
                      min="1"
                      value={lowStockThreshold}
                      onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                      className="cult-input"
                    />
                  </div>
                </div>

                <div style={{ marginTop: 20 }}>
                  <label htmlFor="status" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                    Storefront Visibility
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="cult-input"
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="published">Published — Live on Oriental Sports Store</option>
                    <option value="draft">Draft — Internal review only</option>
                    <option value="archived">Archived — Discontinued</option>
                  </select>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Tab 3: Media Gallery */}
          <div style={{ display: activeTab === 'media' ? 'block' : 'none' }}>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              <div className="studio-surface">
                <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                    Photography & Media Assets
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                    Upload up to 5 high-resolution product photos. Drag or rearrange with ‹ › to set the primary storefront cover.
                  </p>
                </div>

                <ImageGallery
                  images={images.slice(0, 5).map((img) => ({ url: img }))}
                  onChange={(newImgs) => setImages(newImgs.slice(0, 5).map((g) => g.url))}
                />

                <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>
                    How Photos Fill Their Frame
                  </label>
                  <p style={{ margin: '0 0 14px', fontSize: 12.5, color: 'var(--subtle)' }}>
                    Applies to every photo of this product, on the storefront and the product page.
                    Most products should stay on <strong>Fill Frame</strong>. Switch to <strong>Show Whole Photo</strong>
                    only if the item is tall and narrow (a racket, a rod) and Fill Frame is cropping into it.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {(
                      [
                        { v: 'cover', label: 'Fill Frame', hint: 'Object Cover — crops to fill, the default' },
                        { v: 'contain', label: 'Show Whole Photo', hint: 'Object Contain — no cropping, may letterbox' },
                        { v: 'fill', label: 'Stretch to Fit', hint: 'Object Fill — no cropping or gaps, can distort' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => setImageFit(opt.v)}
                        aria-pressed={imageFit === opt.v}
                        style={{
                          flex: '1 1 160px',
                          minHeight: 44,
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: imageFit === opt.v ? '1.5px solid var(--ink)' : '1px solid rgba(17,17,17,0.12)',
                          background: imageFit === opt.v ? 'var(--ink)' : 'var(--stone)',
                          color: imageFit === opt.v ? 'var(--ivory)' : 'var(--ink)',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{opt.label}</div>
                        <div style={{ fontSize: 11, opacity: 0.75, marginTop: 2 }}>{opt.hint}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                  <SingleFileUpload
                    kind="video"
                    value={video}
                    onChange={setVideo}
                    label="Product Video (optional)"
                    hint="A short clip shown on the product page, under the photos — in use, assembly, or a close-up of texture/mechanism."
                    accept="video/*"
                    maxBytes={100 * 1024 * 1024}
                    maxLabel="100MB"
                  />
                </div>

                <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                  <SingleFileUpload
                    kind="pdf"
                    value={specSheet}
                    onChange={setSpecSheet}
                    label="Spec Sheet (PDF, optional)"
                    hint="For Gym & Strength products, uploading this replaces Add to Cart / Buy Now on the storefront with a Download PDF button."
                    accept="application/pdf"
                    maxBytes={10 * 1024 * 1024}
                    maxLabel="10MB"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Tab 4: SEO & Social Meta */}
          <div style={{ display: activeTab === 'seo' ? 'block' : 'none' }}>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              <div className="studio-surface">
                <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                    Search Engine Optimization (SEO)
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--subtle)' }}>
                    Customize Google search SERP title, meta description, and canonical URL.
                  </p>
                </div>

                <SeoEditor
                  productId={data?.id}
                  slug={slug}
                  name={name}
                  brand={brand}
                  categoryName={categories.find((c) => c.slug === categorySlug)?.name || categorySlug}
                  description={description}
                  price={numPrice}
                  sizes={sizeRows.map((r) => r.label)}
                  variants={[]}
                  images={images}
                  initial={{
                    seoTitle: seoTitle,
                    seoDescription: seoDescription,
                    seoKeywords: [],
                    ogTitle: seoTitle || name,
                    ogDescription: seoDescription || description,
                    imageAltText: {},
                  }}
                  onChange={({ seoTitle: t, seoDescription: d }) => {
                    setSeoTitle(t);
                    setSeoDescription(d);
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Column / Live Storefront Preview (Smooth Squircle, Responsive) */}
        <div
          style={{
            display: showPreviewOnMobile ? 'block' : undefined,
          }}
          className={!showPreviewOnMobile ? 'hide-on-mobile' : ''}
        >
          <div
            style={{
              background: '#141414',
              borderRadius: 24,
              overflow: 'hidden',
              boxShadow: '0 12px 36px -6px rgba(0, 0, 0, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              position: 'sticky',
              top: 24,
            }}
          >
            <div
              style={{
                padding: '12px 18px',
                background: 'rgba(255, 255, 255, 0.03)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--subtle)' }}>
                Live Storefront Card
              </span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 9999,
                  background: status === 'published' ? 'rgba(46,107,60,0.12)' : 'rgba(201,162,39,0.15)',
                  color: status === 'published' ? 'var(--success)' : 'var(--gold-ink)',
                }}
              >
                {status}
              </span>
            </div>

            {/* Photo Preview Container */}
            <div
              style={{
                position: 'relative',
                height: 220,
                background: '#FAF9F5',
                display: 'grid',
                placeItems: 'center',
                overflow: 'hidden',
                padding: 16,
              }}
            >
              {primaryImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={primaryImage}
                  alt={name || 'Preview'}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/products/oriental-sports/sg-scorer-classic.webp';
                  }}
                />
              ) : (
                <span style={{ color: 'var(--subtle)', fontSize: 13, fontWeight: 700 }}>No Image</span>
              )}

              {discountPercent > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    background: 'var(--ink)',
                    color: 'var(--ivory)',
                    fontSize: 10,
                    fontWeight: 900,
                    letterSpacing: '0.06em',
                    padding: '3px 8px',
                    borderRadius: 9999,
                  }}
                >
                  SAVE {discountPercent}%
                </div>
              )}

              <div
                style={{
                  position: 'absolute',
                  bottom: 12,
                  left: 12,
                  background: 'rgba(255, 255, 255, 0.94)',
                  backdropFilter: 'blur(8px)',
                  padding: '3px 10px',
                  borderRadius: 9999,
                  fontSize: 10,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--ink)',
                  border: '1px solid rgba(0,0,0,0.08)',
                }}
              >
                {brand || 'Oriental Sports'}
              </div>
            </div>

            {/* Card Content Simulation */}
            <div style={{ padding: '20px 22px' }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--gold-ink)', marginBottom: 4 }}>
                {categorySlug || 'Gear'} · Camp Pune
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 10px', color: 'var(--ink)', lineHeight: 1.3 }}>
                {name || 'Product Title'}
              </h3>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 14 }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
                  ₹{Number(price || 0).toLocaleString('en-IN')}
                </span>
                {numCompare > numPrice && (
                  <span style={{ fontSize: 13, color: 'var(--subtle)', textDecoration: 'line-through' }}>
                    ₹{numCompare.toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'rgba(17,17,17,0.04)',
                  fontSize: 12,
                }}
              >
                <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Stock On Hand:</span>
                <span style={{ fontWeight: 800, color: stockQuantity === 0 ? 'var(--error)' : 'var(--ink)' }}>
                  {stockQuantity} Units
                </span>
              </div>

              <div style={{ marginTop: 12, fontSize: 11, color: 'var(--subtle)' }}>
                Storefront route: <code>/product/{slug || '...'}</code>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Hidden Fields for Server Action - Guaranteed state across all tabs */}
      <input type="hidden" name="productId" value={data?.id || ''} />
      <input type="hidden" name="originalSlug" value={data?.slug || ''} />
      <input type="hidden" name="name" value={name} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="category_slug" value={categorySlug} />
      <input type="hidden" name="brand" value={brand} />
      <input type="hidden" name="description" value={description} />
      <input type="hidden" name="price" value={price} />
      <input type="hidden" name="compare_at_price" value={compareAtPrice} />
      <input type="hidden" name="stock_quantity" value={stockQuantity} />
      <input type="hidden" name="low_stock_threshold" value={lowStockThreshold} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="images" value={images.join('\n')} />
      <input type="hidden" name="images_json" value={JSON.stringify(images)} />
      <input type="hidden" name="image_fit" value={imageFit} />
      <input type="hidden" name="video_url" value={video?.url || ''} />
      <input type="hidden" name="video_public_id" value={video?.publicId || ''} />
      <input type="hidden" name="spec_sheet_url" value={specSheet?.url || ''} />
      <input type="hidden" name="spec_sheet_public_id" value={specSheet?.publicId || ''} />
      <input type="hidden" name="seo_canonical_url" value={seoCanonical} />
      <input type="hidden" name="seo_title" value={seoTitle} />
      <input type="hidden" name="seo_description" value={seoDescription} />

      {/* Clean Sticky Floating Action Bar */}
      <div className="cult-floating-bar" style={{ gap: 14, justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: savedSuccess ? '#4ADE80' : '#2E6B3C',
              boxShadow: savedSuccess ? '0 0 0 4px rgba(74,222,128,0.35)' : '0 0 0 3px rgba(46,107,60,0.3)',
              flexShrink: 0,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#FFFFFF',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {name ? `Editing: ${name}` : 'Product Editor'}
            </span>
            {savedSuccess && (
              <span style={{ fontSize: 11, color: '#4ADE80', fontWeight: 600 }}>
                ✓ Saved successfully
              </span>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            padding: '10px 28px',
            borderRadius: 9999,
            background: isSubmitting ? 'rgba(255,255,255,0.2)' : '#FFFFFF',
            color: '#111111',
            fontSize: 13,
            fontWeight: 800,
            border: 'none',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            flexShrink: 0,
            boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
            transition: 'all 0.2s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {isSubmitting
            ? (savedSuccess ? '✓ Saved! Moving to Dashboard...' : 'Saving Product...')
            : 'Save Product'}
        </button>
      </div>
    </form>
  );
}
