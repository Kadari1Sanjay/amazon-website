import React, { useEffect, useMemo, useState } from 'react';
import { formatINR } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { ProductImage } from '../components/ProductImage';

const PRODUCT_VARIANTS: Record<string, string[]> = {
  'sony-wh1000xm5': ['Black', 'Platinum Silver', 'Midnight Blue'],
  'iphone-16-pro': ['Natural Titanium · 256 GB', 'Black Titanium · 256 GB', 'Desert Titanium · 512 GB'],
  'samsung-s24-ultra': ['Titanium Gray · 256 GB', 'Titanium Black · 512 GB', 'Titanium Violet · 256 GB'],
  'oneplus-13r-5g': ['Astral Trail · 12GB / 256GB', 'Nebula Noir · 16GB / 512GB'],
  'pixel-9-pro': ['Hazel · 256 GB', 'Obsidian · 256 GB', 'Porcelain · 512 GB'],
  'macbook-air-m3': ['Midnight · 16GB / 256GB', 'Starlight · 16GB / 512GB', 'Space Grey · 16GB / 256GB'],
  'dell-xps-15-laptop': ['16GB RAM · 1TB SSD · RTX 4050', '32GB RAM · 1TB SSD · RTX 4060'],
  'asus-rog-strix-laptop': ['16GB RAM · RTX 4060', '32GB RAM · RTX 4070'],
  'hp-pavilion-desktop': ['Core i7 · 16GB / 1TB + 27" Monitor', 'Core i5 · 16GB / 512GB + 24" Monitor'],
  'custom-rtx-desktop': ['RTX 4070 · 32GB DDR5', 'RTX 4070 Ti · 64GB DDR5'],
  'floral-midi-dress': ['Size XS', 'Size S', 'Size M', 'Size L', 'Size XL'],
  'ethnic-anarkali-dress': ['Size S', 'Size M', 'Size L', 'Size XL', 'Size XXL'],
  'allen-solly-shirt': ['Size 38 (S)', 'Size 40 (M)', 'Size 42 (L)', 'Size 44 (XL)'],
  'running-shoes-prime': ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
  'echo-dot-5th-gen': ['Charcoal', 'Deep Sea Blue', 'Glacier White'],
  'amazfit-smartwatch': ['Midnight Black', 'Petal Pink', 'Lavender Purple'],
};

export function ProductDetailPage() {
  const {
    selectedProductId,
    products,
    getProduct,
    address,
    wishlist,
    reviews,
    toggleWishlist,
    addToCart,
    buyNow,
    addProductReview,
    markReviewHelpful,
    navigate,
    setActiveModal,
  } = useStore();

  const product = getProduct(selectedProductId);
  const gallery = product.gallery ?? [
    { label: 'Front view', image: product.image, zoomStyle: 'scale-100' },
    { label: 'Detail view', image: product.image, zoomStyle: 'scale-110 -rotate-2' },
    { label: 'In box', image: product.image, zoomStyle: 'scale-105 rotate-2' },
  ];
  const variants = PRODUCT_VARIANTS[product.id] ?? [];

  const [activeThumb, setActiveThumb] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(variants[0] ?? '');
  const [quantity, setQuantity] = useState(1);
  const [isGift, setIsGift] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    setActiveThumb(0);
    setQuantity(1);
    setIsGift(false);
  }, [selectedProductId]);

  // Review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');

  const isWishlisted = wishlist.includes(product.id);

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product.id),
    [reviews, product.id]
  );

  const relatedProducts = useMemo(
    () => products.filter((p) => p.id !== product.id).slice(0, 4),
    [products, product.id]
  );

  const effectiveVariant = variants.includes(selectedVariant) ? selectedVariant : variants[0];

  const handleBuyNow = () => {
    buyNow(product.id, quantity, isGift, effectiveVariant);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewBody.trim()) return;
    addProductReview({
      productId: product.id,
      rating: reviewRating,
      title: reviewTitle,
      body: reviewBody,
    });
    setReviewTitle('');
    setReviewBody('');
    setReviewRating(5);
    setShowReviewForm(false);
  };

  return (
    <div className="flex-1 bg-light-surface">
      <main className="max-w-[1500px] w-full mx-auto px-gutter-lg md:px-page-margin py-gutter-lg flex flex-col gap-gutter-md md:gap-gutter-lg pb-section">
        {/* Desktop Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="hidden md:flex text-body-sm text-light-on-surface-muted items-center gap-1.5 flex-wrap"
        >
          {product.breadcrumbs.map((crumb, idx) => (
            <span key={crumb} className="flex items-center gap-1.5">
              {idx > 0 && <span>›</span>}
              {idx < product.breadcrumbs.length - 1 ? (
                <button
                  type="button"
                  onClick={() => navigate('search', { query: '', department: product.category })}
                  className="hover:underline cursor-pointer"
                >
                  {crumb}
                </button>
              ) : (
                <span className="text-light-on-surface font-medium">{crumb}</span>
              )}
            </span>
          ))}
        </nav>

        {/* Mobile Header Store & Rating Row */}
        <div className="md:hidden flex items-center justify-between text-body-sm">
          <button
            type="button"
            onClick={() => navigate('search', { query: '', department: 'All', brand: product.brand })}
            className="text-link-teal cursor-pointer"
          >
            {product.storeName}
          </button>
          <a
            href="#customer-reviews"
            className="font-title text-light-on-surface tabular-nums flex items-center gap-0.5"
          >
            {product.rating}{' '}
            <span
              className="material-symbols-outlined text-title-sm text-amazon-orange"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              star
            </span>{' '}
            <span className="text-link-teal font-body ml-1 hover:underline">
              ({(product.reviewCount + productReviews.length).toLocaleString('en-IN')})
            </span>
          </a>
        </div>

        {/* Mobile Product Title */}
        <h1 className="md:hidden font-title text-title-md text-light-on-surface">{product.title}</h1>

        {/* 3-Column PDP Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg md:gap-gutter-xl items-start">
          {/* Left Column: Product Gallery */}
          <div className="lg:col-span-5 flex gap-gutter-md">
            <div className="hidden md:flex flex-col gap-gutter-sm shrink-0">
              {gallery.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  aria-label={item.label}
                  onClick={() => setActiveThumb(idx)}
                  className={`w-14 h-14 rounded-sm p-1 bg-light-surface cursor-pointer ${
                    activeThumb === idx
                      ? 'border-2 border-link-teal'
                      : 'border border-light-outline hover:border-link-teal'
                  }`}
                >
                  <ProductImage
                    src={item.image}
                    alt={item.label}
                    className={`w-full h-full object-contain ${item.zoomStyle ?? ''}`}
                  />
                </button>
              ))}
            </div>

            <div
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              className="flex-1 bg-light-surface-subtle rounded-sm p-4 md:p-6 flex flex-col items-center justify-center overflow-hidden"
            >
              <div
                className={`transition-transform duration-200 ${
                  isZoomed ? 'scale-110' : gallery[activeThumb]?.zoomStyle ?? 'scale-100'
                }`}
              >
                <ProductImage
                  src={gallery[activeThumb]?.image ?? product.image}
                  alt={product.shortTitle}
                  className="h-60 md:h-auto md:max-h-[420px] w-full object-contain"
                />
              </div>

              {/* Mobile Carousel Dots */}
              <div className="md:hidden flex items-center gap-1.5 pt-3">
                {gallery.map((g, idx) => (
                  <button
                    key={g.label}
                    type="button"
                    aria-label={`View ${g.label}`}
                    onClick={() => setActiveThumb(idx)}
                    className={`w-2 h-2 rounded-full cursor-pointer ${
                      activeThumb === idx ? 'bg-link-teal' : 'bg-light-outline'
                    }`}
                  />
                ))}
              </div>

              <span className="hidden md:block text-body-sm text-light-on-surface-muted pt-3">
                {isZoomed ? 'Zoomed view' : 'Roll over image to zoom in'}
              </span>
            </div>
          </div>

          {/* Center Column: Product Details */}
          <div className="lg:col-span-4 flex flex-col gap-gutter-md">
            {/* Desktop Title & Ratings */}
            <div className="hidden md:flex flex-col gap-1 border-b border-light-outline pb-gutter-md">
              <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
                {product.title}
              </h1>
              <button
                type="button"
                onClick={() => navigate('search', { query: '', department: 'All', brand: product.brand })}
                className="text-body-sm text-link-teal hover:text-link-hover hover:underline text-left cursor-pointer"
              >
                {product.storeName}
              </button>
              <div className="flex items-center gap-2 text-body-sm pt-1">
                <span className="font-title text-light-on-surface tabular-nums">{product.rating}</span>
                <span className="flex text-amazon-orange">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-title-sm"
                      style={i < Math.floor(product.rating) ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {i < Math.floor(product.rating) ? 'star' : i === Math.floor(product.rating) ? 'star_half' : 'star'}
                    </span>
                  ))}
                </span>
                <a href="#customer-reviews" className="text-link-teal hover:underline tabular-nums">
                  {(product.reviewCount + productReviews.length).toLocaleString('en-IN')} ratings
                </a>
              </div>
              <div className="flex items-center gap-2 pt-1">
                {product.isAmazonsChoice && (
                  <span className="inline-flex items-center rounded-xs bg-slate-navy text-on-slate-navy px-2 py-0.5 font-label text-label-sm">
                    Amazon&apos;s <span className="text-amazon-orange ml-1">Choice</span>
                  </span>
                )}
                {product.boughtLastMonth && (
                  <span className="text-body-sm text-light-on-surface-muted">{product.boughtLastMonth}</span>
                )}
              </div>
            </div>

            {/* Pricing Block */}
            <div className="flex flex-col gap-1 border-b border-light-outline pb-gutter-md">
              {product.isLimitedDeal && (
                <span
                  role="status"
                  className="inline-flex w-fit items-center rounded-xs bg-deal-red text-on-deal-red px-2 py-0.5 font-label text-label-sm"
                >
                  Limited time deal
                </span>
              )}
              <div className="flex items-baseline gap-2 pt-1 tabular-nums">
                {product.discountPercent > 0 && (
                  <span className="font-body text-headline-md md:text-headline-lg text-deal-red">
                    -{product.discountPercent}%
                  </span>
                )}
                <span className="font-headline text-display-lg-mobile text-light-on-surface">
                  {formatINR(product.price)}
                </span>
              </div>
              <p className="text-body-sm text-light-on-surface-muted tabular-nums">
                M.R.P.: <span className="line-through">{formatINR(product.mrp)}</span>
                <span className="md:hidden"> · Inclusive of all taxes</span>
              </p>
              <p className="hidden md:block text-body-sm text-light-on-surface">Inclusive of all taxes</p>
              <p className="hidden md:block text-body-sm text-light-on-surface">
                <span className="font-title">EMI</span> starts at {formatINR(product.emiStartsAt)}. No Cost EMI available
              </p>
            </div>

            {/* Interactive Style / Edition Variants */}
            {variants.length > 0 && (
              <div className="flex flex-col gap-2 border-b border-light-outline pb-gutter-md">
                <p className="text-body-sm text-light-on-surface-muted">
                  Edition: <span className="font-title text-light-on-surface">{effectiveVariant}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {variants.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedVariant(opt)}
                      className={`px-3 py-1.5 rounded-sm border text-body-sm transition-colors cursor-pointer ${
                        effectiveVariant === opt
                          ? 'border-amazon-orange bg-light-surface-tint font-semibold text-light-on-surface'
                          : 'border-light-outline bg-light-surface hover:bg-light-surface-subtle text-light-on-surface'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mobile & Tablet Delivery, Quantity & Buy CTA */}
            <div className="lg:hidden flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <p className="text-body-md text-light-on-surface">
                  <span className="text-prime-blue font-title">prime</span> FREE delivery{' '}
                  <span className="font-title">{product.deliveryDateLabel}</span>
                </p>
                <p className="font-title text-title-md text-success">In stock</p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="pdp-qty-mobile" className="text-body-sm text-light-on-surface">
                    Qty:
                  </label>
                  <select
                    id="pdp-qty-mobile"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="rounded-md border border-light-outline bg-light-surface-tint text-body-sm py-1 pl-2 pr-7 cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="flex items-center gap-1.5 text-body-sm text-light-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isGift}
                    onChange={(e) => setIsGift(e.target.checked)}
                    className="rounded-xs border-light-outline-strong text-link-teal"
                  />
                  <span>Gift option</span>
                </label>
              </div>
              <div className="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => addToCart(product.id, quantity, isGift, effectiveVariant)}
                  className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm cursor-pointer"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-lg py-2.5 shadow-sm cursor-pointer"
                >
                  Buy Now
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="w-full rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-md py-2 cursor-pointer"
                >
                  {isWishlisted ? 'Saved in Wish List' : 'Add to Wish List'}
                </button>
              </div>
            </div>

            {/* Bank & Partner Offers (Desktop) */}
            <div className="hidden md:flex flex-col gap-gutter-sm border-b border-light-outline pb-gutter-md">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-title-md text-amazon-orange" aria-hidden="true">
                  sell
                </span>
                <h2 className="font-title text-title-sm text-light-on-surface">Offers</h2>
              </div>
              <div className="grid grid-cols-3 gap-gutter-sm">
                <div className="border border-light-outline rounded-sm p-2.5 shadow-xs flex flex-col gap-1">
                  <span className="font-title text-label-sm text-light-on-surface">Bank Offer</span>
                  <p className="text-body-sm text-light-on-surface-muted">
                    Upto ₹2,000 discount on HDFC Credit Cards
                  </p>
                </div>
                <div className="border border-light-outline rounded-sm p-2.5 shadow-xs flex flex-col gap-1">
                  <span className="font-title text-label-sm text-light-on-surface">No Cost EMI</span>
                  <p className="text-body-sm text-light-on-surface-muted">
                    Upto ₹1,349 EMI interest savings
                  </p>
                </div>
                <div className="border border-light-outline rounded-sm p-2.5 shadow-xs flex flex-col gap-1">
                  <span className="font-title text-label-sm text-light-on-surface">Partner Offer</span>
                  <p className="text-body-sm text-light-on-surface-muted">
                    Get GST invoice &amp; save up to 28%
                  </p>
                </div>
              </div>
            </div>

            {/* Trust Icons (Desktop) */}
            <div className="hidden md:grid grid-cols-4 gap-2 text-center border-b border-light-outline pb-gutter-md">
              <div className="flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-headline-md text-link-teal" aria-hidden="true">
                  autorenew
                </span>
                <span className="text-body-sm text-link-teal">7 days Replacement</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-headline-md text-link-teal" aria-hidden="true">
                  local_shipping
                </span>
                <span className="text-body-sm text-link-teal">Free Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-headline-md text-link-teal" aria-hidden="true">
                  verified_user
                </span>
                <span className="text-body-sm text-link-teal">1 Year Warranty</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-headline-md text-link-teal" aria-hidden="true">
                  payments
                </span>
                <span className="text-body-sm text-link-teal">Pay on Delivery</span>
              </div>
            </div>

            {/* About this item */}
            <div className="flex flex-col gap-gutter-xs border-t md:border-t-0 border-light-outline pt-gutter-md md:pt-0">
              <h2 className="font-title text-title-sm md:text-title-md text-light-on-surface">About this item</h2>
              <ul className="list-disc pl-5 text-body-sm md:text-body-md text-light-on-surface flex flex-col gap-1.5 text-pretty">
                {product.aboutBullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Sticky Buy Box (Desktop) */}
          <aside className="hidden lg:flex lg:col-span-3 border border-light-outline rounded-md p-gutter-xl bg-light-surface flex-col gap-gutter-md lg:sticky lg:top-28">
            <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {formatINR(product.price)}
            </div>
            <p className="text-body-sm text-light-on-surface">
              <span className="text-link-teal">FREE delivery</span>{' '}
              <span className="font-title">{product.deliveryDateLabel}</span>. Order within{' '}
              <span className="text-success font-medium">4 hrs 12 mins</span>.
            </p>
            <button
              type="button"
              onClick={() => setActiveModal('location')}
              className="flex items-start gap-1 text-body-sm text-link-teal hover:underline text-left cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                location_on
              </span>
              <span>
                Delivering to {address.city} {address.pincode} - Update location
              </span>
            </button>
            <p className="font-title text-headline-sm text-success">In stock</p>
            <div className="text-body-sm grid grid-cols-2 gap-y-1 text-light-on-surface-muted">
              <span>Ships from</span>
              <span className="text-light-on-surface">Amazon</span>
              <span>Sold by</span>
              <span className="text-link-teal">{product.seller}</span>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="pdp-qty" className="text-body-sm text-light-on-surface">
                Quantity:
              </label>
              <select
                id="pdp-qty"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="rounded-md border border-light-outline bg-light-surface-tint text-body-sm py-1 pl-2 pr-7 cursor-pointer"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => addToCart(product.id, quantity, isGift, effectiveVariant)}
                className="w-full inline-flex items-center justify-center rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg px-6 py-2.5 shadow-sm transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Add to Cart
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full inline-flex items-center justify-center rounded-full bg-cta-orange text-on-cta-orange font-label text-label-lg px-6 py-2.5 shadow-sm transition-opacity duration-state-change ease-state-change hover:opacity-90 cursor-pointer"
              >
                Buy Now
              </button>
            </div>

            <div className="flex items-center gap-2 text-body-sm text-link-teal">
              <span className="material-symbols-outlined text-title-md text-light-on-surface-muted" aria-hidden="true">
                lock
              </span>
              <span>Secure transaction</span>
            </div>

            <label className="flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={isGift}
                onChange={(e) => setIsGift(e.target.checked)}
                className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal"
              />
              <span>Add gift options</span>
            </label>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="w-full inline-flex items-center justify-center rounded-md bg-light-surface border border-light-outline-strong text-light-on-surface font-label text-label-md px-4 py-1.5 hover:bg-light-surface-subtle transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              {isWishlisted ? 'Saved in Wish List' : 'Add to Wish List'}
            </button>
          </aside>
        </div>

        {/* Customers Also Viewed */}
        <section className="border-t border-light-outline pt-6 mt-4 flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">Customers also viewed</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
            {relatedProducts.map((rel) => (
              <article
                key={rel.id}
                className="border border-light-outline rounded-sm p-3 flex flex-col justify-between gap-2.5 hover:bg-light-surface-subtle/50"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: rel.id })}
                  className="flex flex-col gap-2 text-left cursor-pointer"
                >
                  <div className="bg-light-surface-subtle aspect-square p-3 flex items-center justify-center w-full">
                    <ProductImage src={rel.image} alt={rel.shortTitle} />
                  </div>
                  <span className="text-body-sm text-link-teal hover:text-link-hover line-clamp-2 font-medium">
                    {rel.shortTitle}
                  </span>
                  <span className="font-title text-title-sm text-light-on-surface tabular-nums">
                    {formatINR(rel.price)}
                  </span>
                </button>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => addToCart(rel.id, 1)}
                    className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm py-1.5 cursor-pointer"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow(rel.id, 1)}
                    className="rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm py-1.5 cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Customer Reviews Section */}
        <section
          id="customer-reviews"
          className="border-t border-light-outline pt-6 mt-2 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl"
        >
          {/* Left Rating Summary */}
          <div className="lg:col-span-4 flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">Customer reviews</h2>
            <div className="flex items-center gap-2">
              <span className="flex text-amazon-orange">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined text-headline-sm"
                    style={i < Math.floor(product.rating) ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {i < Math.floor(product.rating) ? 'star' : 'star_half'}
                  </span>
                ))}
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {product.rating} out of 5
              </span>
            </div>
            <p className="text-body-sm text-light-on-surface-muted tabular-nums">
              {(product.reviewCount + productReviews.length).toLocaleString('en-IN')} global ratings
            </p>

            {/* Rating Bars */}
            <div className="flex flex-col gap-1.5 text-body-sm tabular-nums">
              {[
                { stars: 5, pct: 74 },
                { stars: 4, pct: 16 },
                { stars: 3, pct: 5 },
                { stars: 2, pct: 2 },
                { stars: 1, pct: 3 },
              ].map((bar) => (
                <div key={bar.stars} className="flex items-center gap-3">
                  <span className="text-link-teal w-11 shrink-0">{bar.stars} star</span>
                  <div className="flex-1 h-4 bg-light-surface-tint border border-light-outline rounded-xs overflow-hidden">
                    <div className="h-full bg-amazon-orange" style={{ width: `${bar.pct}%` }} />
                  </div>
                  <span className="text-light-on-surface-muted w-9 text-right">{bar.pct}%</span>
                </div>
              ))}
            </div>

            <div className="border-t border-light-outline pt-4 flex flex-col gap-2">
              <h3 className="font-title text-title-sm text-light-on-surface">Review this product</h3>
              <p className="text-body-sm text-light-on-surface-muted">Share your thoughts with other customers</p>
              <button
                type="button"
                onClick={() => setShowReviewForm((v) => !v)}
                className="w-full rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-md py-1.5 cursor-pointer"
              >
                {showReviewForm ? 'Cancel review' : 'Write a product review'}
              </button>
            </div>
          </div>

          {/* Right Review List + Form */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {showReviewForm && (
              <form
                onSubmit={handleSubmitReview}
                className="border border-light-outline rounded-md p-gutter-lg bg-light-surface-subtle flex flex-col gap-gutter-md"
              >
                <h3 className="font-title text-title-md text-light-on-surface">Write your review</h3>
                <div className="flex items-center gap-2">
                  <span className="text-body-sm font-medium text-light-on-surface">Overall rating:</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`${star} stars`}
                        onClick={() => setReviewRating(star)}
                        className="text-amazon-orange cursor-pointer"
                      >
                        <span
                          className="material-symbols-outlined text-headline-md"
                          style={star <= reviewRating ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          star
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Add a headline (e.g. Great build quality and battery life)"
                  className="rounded-sm border border-light-outline-strong bg-light-surface px-3 py-2 text-body-md"
                />
                <textarea
                  required
                  rows={3}
                  value={reviewBody}
                  onChange={(e) => setReviewBody(e.target.value)}
                  placeholder="What did you like or dislike about this product?"
                  className="rounded-sm border border-light-outline-strong bg-light-surface px-3 py-2 text-body-md"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-5 py-2 cursor-pointer"
                  >
                    Submit review
                  </button>
                </div>
              </form>
            )}

            <h3 className="font-title text-title-md text-light-on-surface">Top reviews from India</h3>
            {productReviews.length === 0 ? (
              <p className="text-body-md text-light-on-surface-muted">
                No written reviews yet for this product. Be the first to review it!
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-lg">
                {productReviews.map((rev) => (
                  <article key={rev.id} className="border-b border-light-outline pb-gutter-lg flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-body-sm">
                      <span className="material-symbols-outlined text-headline-sm text-light-on-surface-muted" aria-hidden="true">
                        account_circle
                      </span>
                      <span className="font-medium text-light-on-surface">{rev.author}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="flex text-amazon-orange">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <span
                            key={i}
                            className="material-symbols-outlined text-title-sm"
                            style={i < rev.rating ? { fontVariationSettings: "'FILL' 1" } : undefined}
                            aria-hidden="true"
                          >
                            star
                          </span>
                        ))}
                      </span>
                      <h4 className="font-title text-title-sm text-light-on-surface">{rev.title}</h4>
                    </div>
                    <p className="text-body-sm text-light-on-surface-muted">
                      Reviewed in India on {rev.date}
                      {rev.verified && (
                        <>
                          {' · '}
                          <span className="text-link-hover font-semibold">Verified Purchase</span>
                        </>
                      )}
                    </p>
                    <p className="text-body-md text-light-on-surface pt-1 text-pretty">{rev.body}</p>
                    <div className="flex items-center gap-3 pt-1 text-body-sm">
                      <button
                        type="button"
                        onClick={() => markReviewHelpful(rev.id)}
                        className="px-3 py-1 rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface cursor-pointer"
                      >
                        Helpful {rev.helpfulCount > 0 ? `(${rev.helpfulCount})` : ''}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
