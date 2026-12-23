import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, FileDown, MessageCircle } from 'lucide-react';
import { PRODUCTS, getLiveProducts, getLiveProductBySlug } from '../data/products';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { StickyBuyBar } from '../components/products/StickyBuyBar';
import { ProductCard } from '../components/products/ProductCard';
import { Img } from '../components/ui/Img';
import { STORE_INFO } from '../data/storeInfo';
import { isCloudinaryUrl, getOptimizedImageUrl, generateSrcSet } from '../lib/cloudinary';
import { Seo } from '../components/seo/Seo';
import { SizeSelect } from '../components/products/SizeSelect';
import { getSizeChoice, mustChooseSize, defaultSelection, priceRange, allOptionsSoldOut } from '../utils/sizeOptions';
import { shouldEnquireOnWhatsApp, useDisciplines } from '../data/liveCategories';

/** Studio shots have a -sm.webp twin; Cloudinary shots get auto-scaled srcset. */
const galleryImage = (src: string, alt: string) => {
  if (isCloudinaryUrl(src)) {
    return {
      src: getOptimizedImageUrl(src, { width: 1400 }),
      srcSet: generateSrcSet(src),
      alt,
    };
  }
  if (src.startsWith('/images/') && src.endsWith('.webp')) {
    return { src, srcSet: `${src.replace(/\.webp$/, '-sm.webp')} 560w, ${src} 1024w`, alt };
  }
  if (src.includes('images.unsplash.com')) {
    const base = src.split('?')[0];
    const at = (w: number) => `${base}?auto=format&fit=crop&w=${w}&h=${w}&q=75`;
    return { src: at(1200), srcSet: `${at(600)} 600w, ${at(1200)} 1200w, ${at(1600)} 1600w`, alt };
  }
  return { src, alt };
};

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  useDisciplines(); // re-render when the admin changes which disciplines are enquiry-only

  const [product, setProduct] = useState<Product | undefined>(() => getLiveProductBySlug(slug));
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  // With several sizes nothing is chosen yet: the customer picks, so nobody buys the first size by accident.
  const [selectedVariant, setSelectedVariant] = useState<string>(defaultSelection(product).variant);
  const [selectedSize, setSelectedSize] = useState<string>(defaultSelection(product).size);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const sizeRef = useRef<HTMLButtonElement>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  useEffect(() => {
    const nextProduct = getLiveProductBySlug(slug);
    setProduct(nextProduct);
    setActiveImageIndex(0);
    setSelectedVariant(defaultSelection(nextProduct).variant);
    setSelectedSize(defaultSelection(nextProduct).size);
    setSizeError(null);
    setQuantity(1);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    const handleUpdate = () => setProduct(getLiveProductBySlug(slug));
    // Re-read on mount: the catalog fetch can resolve before this effect
    // attaches, and the event would otherwise be missed.
    handleUpdate();
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('os_catalog_updated', handleUpdate);
    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('os_catalog_updated', handleUpdate);
    };
  }, [slug]);

  if (!product) {
    return (
      <div className="container section empty-state">
        <h1 className="display d-2">Product not found</h1>
        <p className="muted">It may have sold out or moved. Everything we list online is in the shop.</p>
        <Link to="/shop" className="btn btn-primary">Back to the shop</Link>
      </div>
    );
  }

  // Unique images only — some products repeat the same shot.
  const images = [...new Set(product.images)];

  const absoluteImages = images.map((img) =>
    img.startsWith('http') ? img : `https://www.orientalsports.in${img}`
  );
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: absoluteImages,
    description: product.description || product.seoDescription || '',
    sku: product.sku || product.id,
    brand: { '@type': 'Brand', name: product.brand || 'Oriental Sports' },
    ...(product.reviewsCount > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewsCount } }
      : {}),
    offers: {
      '@type': 'Offer',
      url: `https://www.orientalsports.in/product/${product.slug}`,
      priceCurrency: product.currency || 'INR',
      price: product.price,
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: 'Oriental Sports' },
    },
  };
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Shop', item: 'https://www.orientalsports.in/shop' },
      {
        '@type': 'ListItem',
        position: 2,
        name: product.categoryName,
        item: `https://www.orientalsports.in/shop/${product.category}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `https://www.orientalsports.in/product/${product.slug}`,
      },
    ],
  };

  const allLive = getLiveProducts();
  const isDifferent = (p: Product) =>
    p.id !== product.id &&
    p.slug !== product.slug &&
    p.name.toLowerCase() !== product.name.toLowerCase();
  const sameSport = allLive.filter((p) => p.category === product.category && isDifferent(p));
  const related = (sameSport.length > 0 ? sameSport : allLive.filter((p) => p.isFeatured && isDifferent(p))).slice(0, 4);

  // What is actually chosen, judged against the product's current options: a stale pick (the admin changed the
  // sizes) counts as nothing, and a product with exactly one option has it chosen for the customer.
  const sole = defaultSelection(product);
  const optionValues = new Set((getSizeChoice(product)?.options ?? []).map((o) => o.value));
  const effVariant = product?.variants?.length && optionValues.has(selectedVariant) ? selectedVariant : sole.variant;
  const effSize = !product?.variants?.length && optionValues.has(selectedSize) ? selectedSize : sole.size;
  const activeVariantObj = product?.variants?.find((v) => v.name === effVariant);
  const currentPrice =
    activeVariantObj?.price !== undefined
      ? activeVariantObj.price
      : (product?.price ?? 0) + (activeVariantObj?.priceDelta || 0);

  // An option the admin gave its own price carries its own MRP (or none): the product's MRP belongs to a different size.
  const hasOwnPrice = Boolean(activeVariantObj && typeof activeVariantObj.price === 'number' && 'originalPrice' in activeVariantObj);
  const currentOriginalPrice = hasOwnPrice ? (activeVariantObj!.originalPrice ?? undefined) : activeVariantObj?.originalPrice || product?.originalPrice;
  // Options with different prices and none chosen yet: say "From" instead of quoting one size's price.
  const range = priceRange(product);
  const showFrom = Boolean(range?.varies && !activeVariantObj);
  const discount =
    currentOriginalPrice && currentOriginalPrice > currentPrice
      ? Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100)
      : null;

  const isAvailableInStock = allOptionsSoldOut(product) ? false : activeVariantObj !== undefined ? activeVariantObj.inStock : (product?.inStock ?? false);
  // Enquiry-only: ticked on the product, or its discipline is set to
  // "Enquire on WhatsApp" in the admin. Online checkout is replaced with a
  // spec-sheet download (when there is one) and a direct enquiry.
  const enquireOnly = shouldEnquireOnWhatsApp(product);
  const specRows = product.specRows ?? Object.entries(product.specs ?? {}).map(([label, value]) => ({ label, value }));

  const sizeChoice = getSizeChoice(product);
  const needsChoice = mustChooseSize(product);
  const chosenSize = effVariant || effSize;

  /** True when buying can go ahead; otherwise points the customer at the dropdown. */
  const requireSize = () => {
    if (!needsChoice || chosenSize) return true;
    setSizeError(`Please select a ${sizeChoice?.kind === 'variant' ? 'size or option' : 'size'} first.`);
    sizeRef.current?.focus();
    sizeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  };

  const handleAddToCart = () => {
    if (!product || !requireSize()) return;
    addToCart(product, quantity, effVariant, effSize);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1600);
  };

  const handleBuyNow = () => {
    if (!requireSize()) return;
    addToCart(product, quantity, effVariant, effSize);
    navigate('/checkout');
  };

  const getWhatsAppProductInquiry = () => {
    const text = `Hello Oriental Sports Pune, I am inquiring about the ${product.name}${chosenSize ? ` (${chosenSize})` : ''} (Price: ₹${currentPrice}) from your website. Is this available at your MG Road Camp store for pickup today?`;
    return `https://wa.me/919890990022?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="pdp">
      <Seo
        title={product.seoTitle || `${product.name} | ${product.brand || 'Oriental Sports'} | Oriental Sports Pune`}
        description={
          product.seoDescription ||
          product.description?.slice(0, 157) ||
          `${product.name} by ${product.brand}, available at Oriental Sports, Camp, Pune. ₹${product.price.toLocaleString('en-IN')}.`
        }
        canonicalPath={`/product/${product.slug}`}
        image={absoluteImages[0]}
        jsonLd={[productJsonLd, breadcrumbJsonLd]}
      />
      <div className="container">
        <nav aria-label="Breadcrumb" className="crumbs pdp-crumbs">
          <ol>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/shop">Shop</Link></li>
            <li><Link to={`/shop/${product.category}`}>{product.categoryName}</Link></li>
            {product.subcategoryName && (
              <li><Link to={`/shop?category=${product.category}&subcategory=${product.subcategory}`}>{product.subcategoryName}</Link></li>
            )}
            <li><span aria-current="page">{product.name}</span></li>
          </ol>
        </nav>

        <div className="pdp-grid">
          <div className="pdp-gallery">
            <div className="pdp-stage">
              <Img
                image={galleryImage(images[activeImageIndex] ?? images[0], product.name)}
                priority
                sizes="(min-width: 1024px) 55vw, 100vw"
                objectFit={product.imageFit}
              />
              {product.badge && <span className="badge badge-dark pdp-badge">{product.badge}</span>}
            </div>

            {images.length > 1 && (
              <div className="pdp-thumbs" role="group" aria-label="Product images">
                {images.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    className={`pdp-thumb ${idx === activeImageIndex ? 'is-active' : ''}`}
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`Show image ${idx + 1} of ${images.length}`}
                    aria-pressed={idx === activeImageIndex}
                  >
                    <Img image={galleryImage(img, '')} sizes="88px" objectFit={product.imageFit} />
                  </button>
                ))}
              </div>
            )}

            {product.videoUrl && (
              <video
                src={product.videoUrl}
                controls
                playsInline
                className="pdp-video"
                style={{ width: '100%', borderRadius: 16, marginTop: 16, background: '#000' }}
              />
            )}
          </div>

          <div className="pdp-info">
            <div className="pdp-info-sticky">
              <p className="eyebrow">{[product.brand, product.categoryName, product.subcategoryName].filter(Boolean).join(' · ')}</p>
              <h1 className="pdp-title">{product.name}</h1>

              <div className="pdp-price">
                {showFrom && <span className="pdp-price-from">From</span>}
                <span className="pdp-price-now">₹{(showFrom ? range!.min : currentPrice).toLocaleString('en-IN')}</span>
                {discount && !showFrom && (
                  <>
                    <s className="price-was">₹{currentOriginalPrice!.toLocaleString('en-IN')}</s>
                    <span className="price-off">{discount}% off</span>
                  </>
                )}
              </div>
              <p className="pdp-tax">{product.priceLabel ?? 'Inclusive of all taxes'}{product.quantityUnit ? ` · Unit: ${product.quantityUnit}` : ''}</p>

              <p className={`pdp-stock ${isAvailableInStock ? 'is-in' : ''}`}>
                <span className="status-dot" aria-hidden="true" />
                {product.availabilityNote ?? (isAvailableInStock ? 'In stock at the Camp store' : 'Currently out of stock')}
              </p>

              {sizeChoice && needsChoice && (
                <SizeSelect
                  id="pdp-size"
                  label={sizeChoice.label}
                  options={sizeChoice.options}
                  value={sizeChoice.kind === 'variant' ? effVariant : effSize}
                  onChange={(v) => {
                    if (sizeChoice.kind === 'variant') setSelectedVariant(v);
                    else setSelectedSize(v);
                    setSizeError(null);
                  }}
                  showPrice={sizeChoice.kind === 'variant'}
                  error={sizeError}
                  selectRef={sizeRef}
                />
              )}
              {sizeChoice && !needsChoice && (
                <p className="pdp-option pdp-size-single">
                  <span className="field-label">{sizeChoice.label}</span> {sizeChoice.options[0].label}
                </p>
              )}

              {enquireOnly ? (
                <>
                  {product.specSheetUrl && (
                    <a
                      href={product.specSheetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary btn-block"
                      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                    >
                      <FileDown size={18} /> Download PDF
                    </a>
                  )}
                  <a
                    href={getWhatsAppProductInquiry()}
                    target="_blank"
                    rel="noreferrer"
                    className={`btn ${product.specSheetUrl ? 'btn-outline' : 'btn-primary'} btn-block`}
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: product.specSheetUrl ? 10 : 0 }}
                  >
                    <MessageCircle size={18} /> Enquire on WhatsApp
                  </a>
                </>
              ) : (
                <>
                  <div className="pdp-buy">
                    <div className="qty" role="group" aria-label="Quantity">
                      <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity">
                        <Minus size={16} />
                      </button>
                      <output aria-live="polite">{quantity}</output>
                      <button type="button" onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity">
                        <Plus size={16} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={!isAvailableInStock}
                      className={`btn btn-primary pdp-add ${addedAnimation ? 'is-added' : ''}`}
                    >
                      {addedAnimation ? 'Added to bag' : isAvailableInStock ? 'Add to bag' : 'Out of stock'}
                    </button>
                  </div>
                  <button type="button" onClick={handleBuyNow} disabled={!isAvailableInStock} className="btn btn-outline btn-block">
                    Buy now
                  </button>
                  <a href={getWhatsAppProductInquiry()} target="_blank" rel="noreferrer" className="link-arrow pdp-whatsapp">
                    Ask the store on WhatsApp <span className="btn-arrow" aria-hidden="true">→</span>
                  </a>
                </>
              )}

              <dl className="pdp-promises">
                <div>
                  <dt>Delivery</dt>
                  <dd>Free within Pune on orders above ₹2,000. <Link to="/shipping">Shipping</Link></dd>
                </div>
                <div>
                  <dt>Replacement</dt>
                  <dd>7 days on manufacturing defects. <Link to="/returns">Returns</Link></dd>
                </div>
                <div>
                  <dt>Pick-up</dt>
                  <dd>Collect from {STORE_INFO.addressLine1}, {STORE_INFO.locality}.</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {(product.description.trim() || specRows.length > 0) && (
          <section className="pdp-details" aria-label="Product details">
            {product.description.trim() && (
              <div className="pdp-details-block">
                <h2 className="pdp-details-title">Product description</h2>
                <p className="pdp-description">{product.description}</p>
              </div>
            )}
            {specRows.length > 0 && (
              <div className="pdp-details-block pdp-specs">
                <h2 className="pdp-details-title">Specifications</h2>
                <table>
                  <tbody>
                    {specRows.map((r, i) => (
                      <tr key={`${r.label}-${i}`}>
                        <th scope="row">{r.label}</th>
                        <td>{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {related.length > 0 && (
          <section className="pdp-related" aria-labelledby="related-title">
            <div className="section-bar">
              <h2 id="related-title" className="display d-3">
                {sameSport.length > 0 ? `More ${product.categoryName.toLowerCase()}` : 'From the store'}
              </h2>
              <Link to="/shop" className="link-arrow">
                All gear <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
            <ul className="product-grid">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {!enquireOnly && (
        <StickyBuyBar
          product={{ ...product, price: currentPrice }}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          inStock={isAvailableInStock}
        />
      )}
    </div>
  );
};
