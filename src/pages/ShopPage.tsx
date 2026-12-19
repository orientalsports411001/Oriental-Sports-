import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { PRODUCTS, getLiveProducts } from '../data/products';
import { useDisciplines, disciplineFilters } from '../data/liveCategories';
import { STORE_INFO } from '../data/storeInfo';
import { looseIncludes } from '../utils/search';
import { ProductCard } from '../components/products/ProductCard';
import { PageHeader } from '../components/ui/PageHeader';
import { Seo } from '../components/seo/Seo';
import { Product, SportCategory, ProductType } from '../types';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc' | 'rating';

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured Gear' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'rating', label: 'Top Rated' },
];

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-1k', label: 'Under ₹1,000', min: 0, max: 1000 },
  { id: '1k-3k', label: '₹1,000 – ₹3,000', min: 1000, max: 3000 },
  { id: '3k-6k', label: '₹3,000 – ₹6,000', min: 3000, max: 6000 },
  { id: '6k-15k', label: '₹6,000 – ₹15,000', min: 6000, max: 15000 },
  { id: 'above-15k', label: 'Above ₹15,000', min: 15000, max: Infinity },
];

const CRICKET_BAT_SIZES = ['Size 3', 'Size 4', 'Size 5', 'Size 6', 'Size F', 'Standard'];
/** "Size 5" and "Bat 5" are the same bat size, whichever way the admin typed it. */
const sizeKey = (s: string) => s.trim().replace(/^(size|bat)\s+/i, '').toLowerCase();
const hasSize = (p: Product, sz: string) =>
  Boolean(p.sizes?.some((x) => sizeKey(x) === sizeKey(sz)) || p.variants?.some((v) => v.name.includes(sz)));

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="filter-section">
      <button
        className="filter-section-header"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        type="button"
      >
        <span>{title}</span>
        <svg
          className={`filter-chevron ${open ? 'is-open' : ''}`}
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
        >
          <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && <div className="filter-section-body">{children}</div>}
    </div>
  );
}

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const selectedCategory = (searchParams.get('category') as SportCategory | null) ?? 'all';
  const selectedSubcategory = searchParams.get('subcategory') ?? 'all';
  const selectedBrand = searchParams.get('brand') ?? 'all';
  const selectedBatSize = searchParams.get('batSize') ?? 'all';
  const selectedPrice = searchParams.get('price') ?? 'all';
  const searchQuery = searchParams.get('q') ?? '';
  const sortBy = (searchParams.get('sort') as SortKey | null) ?? 'featured';

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [allProducts, setAllProducts] = useState<Product[]>(() => getLiveProducts());
  const disciplines = useDisciplines();

  useEffect(() => {
    const handleUpdate = () => setAllProducts(getLiveProducts());
    // Re-read on mount: the catalog fetch can resolve before this effect
    // attaches, and the event would otherwise be missed.
    handleUpdate();
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('os_catalog_updated', handleUpdate);
    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('os_catalog_updated', handleUpdate);
    };
  }, []);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  const update = useCallback(
    (keyOrUpdates: string | Record<string, string | null>, value?: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (typeof keyOrUpdates === 'string') {
            if (value === null || value === 'all' || value === '' || value === undefined) {
              next.delete(keyOrUpdates);
            } else {
              next.set(keyOrUpdates, value);
            }
          } else {
            Object.entries(keyOrUpdates).forEach(([k, v]) => {
              if (v === null || v === 'all' || v === '' || v === undefined) {
                next.delete(k);
              } else {
                next.set(k, v);
              }
            });
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearAll = useCallback(() => {
    setSearchParams({}, { replace: true });
    setLocalSearch('');
  }, [setSearchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    update('q', localSearch.trim());
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'all') count++;
    if (selectedSubcategory !== 'all') count++;
    if (selectedBrand !== 'all') count++;
    if (selectedBatSize !== 'all') count++;
    if (selectedPrice !== 'all') count++;
    if (searchQuery.trim()) count++;
    return count;
  }, [selectedCategory, selectedSubcategory, selectedBrand, selectedBatSize, selectedPrice, searchQuery]);

  // Compute available subcategories and brands based on current category selection
  const relevantProducts = useMemo(() => {
    return selectedCategory === 'all'
      ? allProducts
      : allProducts.filter((p) => p.category === selectedCategory);
  }, [selectedCategory, allProducts]);

  const availableSubcategories = useMemo(() => {
    const map = new Map<string, string>();
    relevantProducts.forEach((p) => {
      if (p.subcategory && p.subcategoryName) {
        map.set(p.subcategory, p.subcategoryName);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [relevantProducts]);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    relevantProducts.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [relevantProducts]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    allProducts.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + 1));
    return map;
  }, [allProducts]);

  const subcategoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    relevantProducts.forEach((p) => {
      if (p.subcategory) map.set(p.subcategory, (map.get(p.subcategory) ?? 0) + 1);
    });
    return map;
  }, [relevantProducts]);

  const brandCounts = useMemo(() => {
    const map = new Map<string, number>();
    relevantProducts.forEach((p) => {
      if (p.brand) map.set(p.brand, (map.get(p.brand) ?? 0) + 1);
    });
    return map;
  }, [relevantProducts]);

  const priceCounts = useMemo(() => {
    const map = new Map<string, number>();
    PRICE_RANGES.forEach((r) => {
      if (r.id === 'all') {
        map.set('all', relevantProducts.length);
      } else {
        const count = relevantProducts.filter((p) => p.price >= r.min && p.price < r.max).length;
        map.set(r.id, count);
      }
    });
    return map;
  }, [relevantProducts]);

  const priceRange = useMemo(
    () => PRICE_RANGES.find((r) => r.id === selectedPrice) ?? PRICE_RANGES[0],
    [selectedPrice],
  );

  const products = useMemo(() => {
    let list = allProducts.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedSubcategory !== 'all' && p.subcategory !== selectedSubcategory) return false;
      if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;
      
      // Cricket bat size filter
      if (selectedBatSize !== 'all') {
        if (!hasSize(p, selectedBatSize)) return false;
      }

      if (p.price < priceRange.min || p.price >= priceRange.max) return false;

      // Text search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          looseIncludes(p.name, q) ||
          looseIncludes(p.brand, q) ||
          looseIncludes(p.categoryName, q) ||
          looseIncludes(p.subcategoryName, q) ||
          looseIncludes(p.description, q) ||
          (p.specs && Object.values(p.specs).some((v) => looseIncludes(v, q))) ||
          (p.variants && p.variants.some((v) => looseIncludes(v.name, q)));
        if (!matches) return false;
      }

      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });

    return list;
  }, [allProducts, selectedCategory, selectedSubcategory, selectedBrand, selectedBatSize, priceRange, searchQuery, sortBy]);

  // Sport disciplines come from the admin panel, so a new discipline becomes a filter as soon as it has products.
  // The usual bat sizes, plus any other "Bat ..." size an admin has typed (for example "Bat SH").
  const batSizeOptions = useMemo(() => {
    const known = new Set(CRICKET_BAT_SIZES.map(sizeKey));
    const extra: string[] = [];
    for (const p of allProducts) {
      if (p.category !== 'cricket') continue;
      for (const s of p.sizes ?? []) {
        if (/^bat\s/i.test(s) && !known.has(sizeKey(s))) {
          known.add(sizeKey(s));
          extra.push(s);
        }
      }
    }
    return [...CRICKET_BAT_SIZES, ...extra];
  }, [allProducts]);

  const categoriesWithStock = useMemo(() => disciplineFilters(disciplines, allProducts), [disciplines, allProducts]);

  const FilterContent = (
    <>
      {/* Clear all */}
      {activeFilterCount > 0 && (
        <div className="filter-clear-row">
          <span className="filter-active-label">{activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active</span>
          <button type="button" className="filter-clear-btn" onClick={clearAll}>
            Clear all
          </button>
        </div>
      )}

      {/* Sport / Category */}
      <FilterSection title="Sport Discipline">
        <div className="filter-radio-group">
          <label className={`filter-radio ${selectedCategory === 'all' ? 'is-checked' : ''}`}>
            <input
              type="radio"
              name="category"
              value="all"
              checked={selectedCategory === 'all'}
              onChange={() => {
                update({
                  category: null,
                  subcategory: null,
                  brand: null,
                  batSize: null,
                });
              }}
            />
            <span>All Sports</span>
            <span className="filter-count">{allProducts.length}</span>
          </label>
          {categoriesWithStock.map((c) => (
            <label key={c.id} className={`filter-radio ${selectedCategory === c.id ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="category"
                value={c.id}
                checked={selectedCategory === c.id}
                onChange={() => {
                  update({
                    category: c.id,
                    subcategory: null,
                    brand: null,
                    batSize: null,
                  });
                }}
              />
              <span>{c.name}</span>
              <span className="filter-count">{categoryCounts.get(c.id)}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Subcategory */}
      {availableSubcategories.length > 1 && (
        <FilterSection title="Subcategory">
          <div className="filter-radio-group">
            <label className={`filter-radio ${selectedSubcategory === 'all' ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="subcategory"
                value="all"
                checked={selectedSubcategory === 'all'}
                onChange={() => update('subcategory', null)}
              />
              <span>All Subcategories</span>
              <span className="filter-count">{relevantProducts.length}</span>
            </label>
            {availableSubcategories.map((sub) => (
              <label key={sub.id} className={`filter-radio ${selectedSubcategory === sub.id ? 'is-checked' : ''}`}>
                <input
                  type="radio"
                  name="subcategory"
                  value={sub.id}
                  checked={selectedSubcategory === sub.id}
                  onChange={() => update('subcategory', sub.id)}
                />
                <span>{sub.name}</span>
                <span className="filter-count">{subcategoryCounts.get(sub.id) ?? 0}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Brand */}
      {availableBrands.length > 1 && (
        <FilterSection title="Brand">
          <div className="filter-radio-group">
            <label className={`filter-radio ${selectedBrand === 'all' ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="brand"
                value="all"
                checked={selectedBrand === 'all'}
                onChange={() => update('brand', null)}
              />
              <span>All Brands</span>
              <span className="filter-count">{relevantProducts.length}</span>
            </label>
            {availableBrands.map((b) => (
              <label key={b} className={`filter-radio ${selectedBrand === b ? 'is-checked' : ''}`}>
                <input
                  type="radio"
                  name="brand"
                  value={b}
                  checked={selectedBrand === b}
                  onChange={() => update('brand', b)}
                />
                <span>{b}</span>
                <span className="filter-count">{brandCounts.get(b) ?? 0}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Bat Size filter (when cricket is active) */}
      {(selectedCategory === 'cricket' || selectedCategory === 'all') && (
        <FilterSection title="Bat Size" defaultOpen={selectedCategory === 'cricket'}>
          <div className="filter-radio-group">
            <label className={`filter-radio ${selectedBatSize === 'all' ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="batSize"
                value="all"
                checked={selectedBatSize === 'all'}
                onChange={() => update('batSize', null)}
              />
              <span>All Sizes</span>
            </label>
            {batSizeOptions.map((sz) => {
              const count = relevantProducts.filter((p) => hasSize(p, sz)).length;
              return (
                <label key={sz} className={`filter-radio ${selectedBatSize === sz ? 'is-checked' : ''}`}>
                  <input
                    type="radio"
                    name="batSize"
                    value={sz}
                    checked={selectedBatSize === sz}
                    onChange={() => update('batSize', sz)}
                  />
                  <span>{sz}</span>
                  <span className="filter-count">{count}</span>
                </label>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Price Range */}
      <FilterSection title="Price Range">
        <div className="filter-radio-group">
          {PRICE_RANGES.map((r) => (
            <label key={r.id} className={`filter-radio ${selectedPrice === r.id ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="price"
                value={r.id}
                checked={selectedPrice === r.id || (r.id === 'all' && selectedPrice === 'all')}
                onChange={() => update('price', r.id === 'all' ? null : r.id)}
              />
              <span>{r.label}</span>
              <span className="filter-count">{priceCounts.get(r.id) ?? 0}</span>
            </label>
          ))}
        </div>
      </FilterSection>
    </>
  );

  return (
    <div className="shop-page">
      <Seo
        title="Shop Sports Equipment Online | Oriental Sports Pune"
        description={`Verified bats, racquets, footballs, shuttlecocks and court gear across ${disciplines.length} disciplines. Fulfilled directly from our MG Road, Camp, Pune store.`}
        canonicalPath="/shop"
      />
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Products & Equipment' }]}
        title={['Sports equipment', 'catalog']}
        lead={`Verified bats, racquets, footballs, shuttlecocks, and court gear across ${disciplines.length} disciplines. Fulfilled directly from our MG Road, Camp store.`}
        aside={
          <a href={STORE_INFO.whatsappUrl} target="_blank" rel="noreferrer" className="link-arrow">
            Ask on WhatsApp <span className="btn-arrow" aria-hidden="true">→</span>
          </a>
        }
      />

      {/* Category Fast-Rail */}
      <nav className="container" aria-label="Category quick navigation" style={{ paddingBlock: '12px 20px', borderBottom: '1px solid var(--line)' }}>
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: '4px' }}>
          <button
            type="button"
            className="chip"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => {
              update({
                category: null,
                subcategory: null,
                brand: null,
                batSize: null,
              });
            }}
          >
            All Sports ({allProducts.length})
          </button>
          {categoriesWithStock.map((c) => (
            <button
              key={c.id}
              type="button"
              className="chip"
              aria-pressed={selectedCategory === c.id}
              onClick={() => {
                update({
                  category: selectedCategory === c.id ? null : c.id,
                  subcategory: null,
                  brand: null,
                  batSize: null,
                });
              }}
            >
              {c.name} ({categoryCounts.get(c.id) ?? 0})
            </button>
          ))}
        </div>
      </nav>

      {/* Sticky toolbar */}
      <div className="shop-toolbar">
        <div className="container shop-toolbar-inner">
          <div className="shop-toolbar-left">
            {/* Mobile filter trigger */}
            <button
              type="button"
              className="shop-filter-btn"
              onClick={() => setDrawerOpen(true)}
              aria-haspopup="dialog"
              aria-label="Open filters"
            >
              <SlidersHorizontal size={15} />
              Filters
              {activeFilterCount > 0 && (
                <span className="shop-filter-badge">{activeFilterCount}</span>
              )}
            </button>

            {/* Live Search Form */}
            <form onSubmit={handleSearchSubmit} className="shop-search-form">
              <input
                type="search"
                placeholder="Search gear, brand..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                onBlur={() => update('q', localSearch.trim())}
                className="shop-search-input"
              />
              <Search size={14} className="shop-search-icon" />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    update('q', null);
                  }}
                  className="shop-search-clear"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* Active filter pills */}
            <div className="shop-active-pills">
              {selectedCategory !== 'all' && (
                <button type="button" className="active-pill" onClick={() => update({ category: null, subcategory: null })}>
                  {disciplines.find((c) => c.id === selectedCategory)?.name}
                  <X size={11} />
                </button>
              )}
              {selectedSubcategory !== 'all' && (
                <button type="button" className="active-pill" onClick={() => update('subcategory', null)}>
                  {availableSubcategories.find((s) => s.id === selectedSubcategory)?.name || selectedSubcategory}
                  <X size={11} />
                </button>
              )}
              {selectedBrand !== 'all' && (
                <button type="button" className="active-pill" onClick={() => update('brand', null)}>
                  {selectedBrand}
                  <X size={11} />
                </button>
              )}
              {selectedBatSize !== 'all' && (
                <button type="button" className="active-pill" onClick={() => update('batSize', null)}>
                  {selectedBatSize}
                  <X size={11} />
                </button>
              )}
              {selectedPrice !== 'all' && (
                <button type="button" className="active-pill" onClick={() => update('price', null)}>
                  {PRICE_RANGES.find((r) => r.id === selectedPrice)?.label}
                  <X size={11} />
                </button>
              )}
            </div>
          </div>

          <div className="shop-toolbar-right">
            <span className="shop-result-count">{products.length} {products.length === 1 ? 'item' : 'items'}</span>
            <label className="sort-control" aria-label="Sort products">
              <select
                className="select"
                value={sortBy}
                onChange={(e) => update('sort', e.target.value === 'featured' ? null : e.target.value)}
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Main shop layout */}
      <div className="container shop-layout">
        {/* Sidebar — desktop only */}
        <aside className="shop-sidebar" aria-label="Product filters">
          <div className="shop-sidebar-inner">
            <div className="shop-sidebar-head">
              <span className="shop-sidebar-title">Filters</span>
              {activeFilterCount > 0 && (
                <button type="button" className="filter-clear-btn" onClick={clearAll}>
                  Clear all
                </button>
              )}
            </div>
            {FilterContent}
          </div>
        </aside>

        {/* Product grid */}
        <section className="shop-results" aria-live="polite" aria-label="Products">
          {products.length > 0 ? (
            <>
              {selectedCategory !== 'all' && (
                <p className="results-count">
                  {products.length} {products.length === 1 ? 'product' : 'products'} in{' '}
                  {disciplines.find((c) => c.id === selectedCategory)?.name} ·{' '}
                  <Link to={`/shop/${selectedCategory}`}>
                    About {disciplines.find((c) => c.id === selectedCategory)?.name.toLowerCase()} at the Camp store
                  </Link>
                </p>
              )}
              <ul className="product-grid">
                {products.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="empty-state">
              <p className="display d-3">Nothing found.</p>
              <p className="muted">Try adjusting your search or clearing your active filters.</p>
              <button type="button" className="btn btn-primary" onClick={clearAll}>
                Clear all filters
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Mobile filter drawer */}
      {drawerOpen && (
        <div className="filter-drawer-overlay" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
      )}
      <div
        className={`filter-drawer ${drawerOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Product filters"
      >
        <div className="filter-drawer-head">
          <span className="shop-sidebar-title">Filters ({activeFilterCount})</span>
          <button
            type="button"
            className="filter-drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close filters"
          >
            <X size={20} />
          </button>
        </div>
        <div className="filter-drawer-body">
          {FilterContent}
        </div>
        <div className="filter-drawer-foot">
          <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={() => setDrawerOpen(false)}>
            View {products.length} {products.length === 1 ? 'item' : 'items'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
