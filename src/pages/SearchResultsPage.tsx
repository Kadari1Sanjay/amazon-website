import { useEffect, useMemo, useState } from 'react';
import { formatINR } from '../data/catalog';
import { searchCatalogProducts } from '../utils/searchProducts';
import { useStore } from '../store/StoreContext';
import { ProductImage } from '../components/ProductImage';

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.3 && rating - full < 0.8;
  return (
    <span className="flex text-amazon-orange" aria-label={`${rating} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((idx) => {
        const icon = idx < full ? 'star' : idx === full && hasHalf ? 'star_half' : 'star';
        const filled = idx < full;
        return (
          <span
            key={idx}
            className="material-symbols-outlined text-title-sm"
            style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            {icon}
          </span>
        );
      })}
    </span>
  );
}

const DEPARTMENT_OPTIONS = [
  { id: 'All', label: 'All Departments' },
  { id: 'Mobiles', label: 'Mobiles & Phones' },
  { id: 'Computers & Laptops', label: 'Computers & Laptops' },
  { id: 'Electronics', label: 'Electronics & TVs' },
  { id: 'Fashion', label: 'Fashion & Dresses' },
  { id: 'Home & Kitchen', label: 'Home, Kitchen & Chairs' },
  { id: 'Books & Beauty', label: 'Books & Beauty' },
];

const QUICK_CATEGORY_FILTERS = [
  { label: 'All', query: '', dept: 'All' },
  { label: 'All Dresses', query: 'dress', dept: 'Fashion' },
  { label: 'Men’s Dresses', query: 'men dress', dept: 'Fashion' },
  { label: 'Women’s Dresses', query: 'women dress', dept: 'Fashion' },
  { label: 'Handbags', query: 'handbag', dept: 'Fashion' },
  { label: 'Phones', query: 'phones', dept: 'Mobiles' },
  { label: 'Laptops', query: 'laptops', dept: 'Computers & Laptops' },
  { label: 'Desktops', query: 'desktops', dept: 'Computers & Laptops' },
  { label: 'Cameras', query: 'camera', dept: 'Electronics' },
  { label: 'Gaming', query: 'gaming', dept: 'Electronics' },
  { label: 'Shirts', query: 'shirt', dept: 'Fashion' },
  { label: 'Headphones', query: 'headphones', dept: 'Electronics' },
  { label: 'Smart TVs', query: 'tv', dept: 'Electronics' },
  { label: 'Home & Kitchen', query: '', dept: 'Home & Kitchen' },
  { label: 'Books & Beauty', query: '', dept: 'Books & Beauty' },
];

const PRICE_RANGES = [
  { id: 'under-1000', label: 'Under ₹1,000' },
  { id: '1000-5000', label: '₹1,000 - ₹5,000' },
  { id: '5000-20000', label: '₹5,000 - ₹20,000' },
  { id: 'over-20000', label: 'Over ₹20,000' },
] as const;

export function SearchResultsPage() {
  const { products, searchFilters, setSearchFilters, resetFilters, navigate, addToCart, buyNow } = useStore();
  const [page, setPage] = useState(1);
  const [showMobileFilterSheet, setShowMobileFilterSheet] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [
    searchFilters.query,
    searchFilters.department,
    searchFilters.sortBy,
    searchFilters.deliveryToday,
    searchFilters.deliveryTomorrow,
    searchFilters.primeOnly,
    searchFilters.minRating,
    searchFilters.priceRange,
    searchFilters.minDiscount,
    searchFilters.brands,
  ]);

  const baseMatchedProducts = useMemo(
    () => searchCatalogProducts(products, searchFilters.query, searchFilters.department),
    [products, searchFilters.query, searchFilters.department]
  );

  const brandOptions = useMemo(() => {
    const source = baseMatchedProducts.length > 0 ? baseMatchedProducts : products;
    return Array.from(new Set(source.map((p) => p.brand))).slice(0, 12);
  }, [baseMatchedProducts, products]);

  const filteredProducts = useMemo(() => {
    let list = baseMatchedProducts.filter((p) => {
      if (searchFilters.deliveryToday && p.deliveryDay !== 'today') return false;
      if (searchFilters.deliveryTomorrow && p.deliveryDay !== 'tomorrow' && p.deliveryDay !== 'today') return false;
      if (searchFilters.primeOnly && !p.isPrime) return false;
      if (searchFilters.minRating > 0 && p.rating < searchFilters.minRating) return false;
      if (searchFilters.brands.length > 0 && !searchFilters.brands.includes(p.brand)) return false;

      if (searchFilters.priceRange === 'under-1000' && p.price >= 1000) return false;
      if (searchFilters.priceRange === '1000-5000' && (p.price < 1000 || p.price > 5000)) return false;
      if (searchFilters.priceRange === '5000-20000' && (p.price < 5000 || p.price > 20000)) return false;
      if (searchFilters.priceRange === 'over-20000' && p.price <= 20000) return false;

      if (searchFilters.minDiscount > 0 && p.discountPercent < searchFilters.minDiscount) return false;

      return true;
    });

    if (searchFilters.sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (searchFilters.sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (searchFilters.sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [baseMatchedProducts, searchFilters]);

  const toggleBrand = (brand: string) => {
    setPage(1);
    setSearchFilters((prev) => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter((b) => b !== brand)
        : [...prev.brands, brand],
    }));
  };

  const selectDepartment = (dept: string) => {
    setPage(1);
    setSearchFilters((prev) => ({
      ...prev,
      query: '',
      department: dept,
      brands: [],
    }));
  };

  const selectQuickCategory = (item: { query: string; dept: string }) => {
    setPage(1);
    setSearchFilters((prev) => ({
      ...prev,
      query: item.query,
      department: item.dept,
      brands: [],
    }));
  };

  const clearAllIncludingCategory = () => {
    setPage(1);
    setSearchFilters({
      query: '',
      department: 'All',
      sortBy: 'featured',
      deliveryToday: false,
      deliveryTomorrow: false,
      primeOnly: false,
      minRating: 0,
      brands: [],
      priceRange: 'all',
      minDiscount: 0,
    });
  };

  const hasSidebarFilters =
    searchFilters.deliveryToday ||
    searchFilters.deliveryTomorrow ||
    searchFilters.primeOnly ||
    searchFilters.minRating > 0 ||
    searchFilters.brands.length > 0 ||
    searchFilters.priceRange !== 'all' ||
    searchFilters.minDiscount > 0;

  const hasAnyFilter = hasSidebarFilters || searchFilters.department !== 'All' || Boolean(searchFilters.query.trim());

  const queryDisplay =
    searchFilters.query.trim() ||
    (searchFilters.department !== 'All' ? searchFilters.department : 'All Products');

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="flex-1 flex flex-col bg-light-surface">
      {/* Desktop Results Count Bar */}
      <div className="hidden md:block bg-light-surface border-b border-light-outline shadow-xs">
        <div className="max-w-[1500px] mx-auto px-page-margin py-2 flex items-center justify-between text-body-md">
          <p className="text-light-on-surface tabular-nums">
            {filteredProducts.length > 0
              ? `1-${pagedProducts.length} of ${filteredProducts.length} results for `
              : '0 results for '}
            <span className="font-title text-title-sm text-link-hover">&quot;{queryDisplay}&quot;</span>
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-label-sm text-light-on-surface-muted">
              Sort by:
            </label>
            <select
              id="sort-select"
              value={searchFilters.sortBy}
              onChange={(e) =>
                setSearchFilters((prev) => ({
                  ...prev,
                  sortBy: e.target.value as typeof prev.sortBy,
                }))
              }
              className="rounded-md border border-light-outline bg-light-surface-tint text-label-sm text-light-on-surface py-1 pl-2 pr-7 cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Avg. Customer Review</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Category Filter Pills Strip (Works on Desktop & Mobile) */}
      <div className="bg-light-surface-subtle border-b border-light-outline">
        <div className="max-w-[1500px] mx-auto px-gutter-md md:px-page-margin py-2 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-label-sm">
          <button
            type="button"
            onClick={() => setShowMobileFilterSheet((s) => !s)}
            className="lg:hidden inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface border border-light-outline-strong text-light-on-surface font-medium cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              tune
            </span>
            <span>Filters</span>
          </button>

          {QUICK_CATEGORY_FILTERS.map((cat) => {
            const isSelected =
              cat.query
                ? searchFilters.query.toLowerCase() === cat.query.toLowerCase()
                : !searchFilters.query && searchFilters.department === cat.dept;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => selectQuickCategory(cat)}
                className={`px-3 py-1 rounded-full border transition-colors cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-squid-ink text-on-squid-ink border-squid-ink font-semibold'
                    : 'bg-light-surface border-light-outline text-light-on-surface hover:border-amazon-orange'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile & Tablet Full Filter Drawer */}
      {showMobileFilterSheet && (
        <div className="lg:hidden bg-light-surface-subtle border-b border-light-outline p-gutter-md flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-sm text-light-on-surface">Filter &amp; Sort</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  clearAllIncludingCategory();
                  setShowMobileFilterSheet(false);
                }}
                className="text-body-sm text-link-teal cursor-pointer"
              >
                Reset all
              </button>
              <button
                type="button"
                onClick={() => setShowMobileFilterSheet(false)}
                className="rounded-md bg-squid-ink text-on-squid-ink px-3 py-1 text-label-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <label htmlFor="mobile-sort-select" className="text-label-sm text-light-on-surface">
              Sort by:
            </label>
            <select
              id="mobile-sort-select"
              value={searchFilters.sortBy}
              onChange={(e) =>
                setSearchFilters((prev) => ({
                  ...prev,
                  sortBy: e.target.value as typeof prev.sortBy,
                }))
              }
              className="flex-1 rounded-sm border border-light-outline-strong bg-light-surface text-body-sm py-1.5 px-2"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Avg. Customer Review</option>
            </select>
          </div>

          {/* Department */}
          <div className="flex flex-col gap-1.5">
            <span className="font-title text-label-sm text-light-on-surface">Department</span>
            <div className="flex flex-wrap gap-2">
              {DEPARTMENT_OPTIONS.map((dep) => (
                <button
                  key={dep.id}
                  type="button"
                  onClick={() => selectDepartment(dep.id)}
                  className={`px-2.5 py-1 rounded-xs border text-body-sm cursor-pointer ${
                    searchFilters.department === dep.id && !searchFilters.query
                      ? 'border-amazon-orange bg-light-surface font-semibold'
                      : 'border-light-outline bg-light-surface'
                  }`}
                >
                  {dep.label}
                </button>
              ))}
            </div>
          </div>

          {/* Delivery, Prime & Rating */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSearchFilters((p) => ({ ...p, primeOnly: !p.primeOnly }))}
              className={`px-3 py-1 rounded-full border text-label-sm font-semibold cursor-pointer ${
                searchFilters.primeOnly
                  ? 'bg-prime-blue/15 border-prime-blue text-prime-blue'
                  : 'bg-light-surface border-light-outline text-prime-blue'
              }`}
            >
              prime
            </button>
            <button
              type="button"
              onClick={() => setSearchFilters((p) => ({ ...p, deliveryToday: !p.deliveryToday }))}
              className={`px-3 py-1 rounded-full border text-label-sm cursor-pointer ${
                searchFilters.deliveryToday
                  ? 'bg-amazon-orange/15 border-amazon-orange font-semibold'
                  : 'bg-light-surface border-light-outline'
              }`}
            >
              Get It Today
            </button>
            <button
              type="button"
              onClick={() => setSearchFilters((p) => ({ ...p, minRating: p.minRating === 4 ? 0 : 4 }))}
              className={`px-3 py-1 rounded-full border text-label-sm cursor-pointer ${
                searchFilters.minRating === 4
                  ? 'bg-amazon-orange/15 border-amazon-orange font-semibold'
                  : 'bg-light-surface border-light-outline'
              }`}
            >
              4★ &amp; Up
            </button>
          </div>

          {/* Price */}
          <div className="flex flex-col gap-1.5">
            <span className="font-title text-label-sm text-light-on-surface">Price</span>
            <div className="flex flex-wrap gap-2">
              {PRICE_RANGES.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() =>
                    setSearchFilters((p) => ({
                      ...p,
                      priceRange: p.priceRange === pr.id ? 'all' : pr.id,
                    }))
                  }
                  className={`px-2.5 py-1 rounded-xs border text-body-sm tabular-nums cursor-pointer ${
                    searchFilters.priceRange === pr.id
                      ? 'border-amazon-orange bg-light-surface font-semibold'
                      : 'border-light-outline bg-light-surface'
                  }`}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          {/* Discount */}
          <div className="flex flex-col gap-1.5">
            <span className="font-title text-label-sm text-light-on-surface">Discount</span>
            <div className="flex flex-wrap gap-2">
              {[10, 25, 40].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() =>
                    setSearchFilters((p) => ({ ...p, minDiscount: p.minDiscount === pct ? 0 : pct }))
                  }
                  className={`px-2.5 py-1 rounded-xs border text-body-sm cursor-pointer ${
                    searchFilters.minDiscount === pct
                      ? 'border-amazon-orange bg-light-surface font-semibold'
                      : 'border-light-outline bg-light-surface'
                  }`}
                >
                  {pct}% Off+
                </button>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div className="flex flex-col gap-1.5">
            <span className="font-title text-label-sm text-light-on-surface">Brands</span>
            <div className="flex flex-wrap gap-2">
              {brandOptions.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => toggleBrand(b)}
                  className={`px-2.5 py-1 rounded-xs border text-body-sm cursor-pointer ${
                    searchFilters.brands.includes(b)
                      ? 'border-amazon-orange bg-light-surface font-semibold'
                      : 'border-light-outline bg-light-surface'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Search Grid */}
      <main className="flex-1 max-w-[1500px] w-full mx-auto px-gutter-md md:px-page-margin py-gutter-md md:py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        {/* Left Filter Sidebar (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-3 xl:col-span-2 flex-col gap-gutter-lg pr-gutter-md border-r border-light-outline/60">
          {hasAnyFilter && (
            <button
              type="button"
              onClick={clearAllIncludingCategory}
              className="text-body-sm text-link-teal hover:text-link-hover text-left font-medium cursor-pointer"
            >
              ‹ Clear all filters
            </button>
          )}

          {/* Department */}
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-sm text-light-on-surface">Department</h2>
            {DEPARTMENT_OPTIONS.map((dep) => {
              const active = searchFilters.department === dep.id && !searchFilters.query;
              return (
                <button
                  key={dep.id}
                  type="button"
                  onClick={() => selectDepartment(dep.id)}
                  className={`text-body-sm hover:text-link-hover text-left cursor-pointer ${
                    active ? 'font-bold text-link-hover' : 'text-light-on-surface'
                  }`}
                >
                  {dep.label}
                </button>
              );
            })}
          </div>

          {/* Delivery & Prime */}
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title text-title-sm text-light-on-surface">Delivery Day</h2>
            <label className="flex items-center gap-2 text-body-sm cursor-pointer">
              <input
                type="checkbox"
                checked={searchFilters.primeOnly}
                onChange={(e) => {
                  setPage(1);
                  setSearchFilters((p) => ({ ...p, primeOnly: e.target.checked }));
                }}
                className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal"
              />
              <span className="font-title text-prime-blue">prime</span>
            </label>
            <label className="flex items-center gap-2 text-body-sm cursor-pointer">
              <input
                type="checkbox"
                checked={searchFilters.deliveryToday}
                onChange={(e) => {
                  setPage(1);
                  setSearchFilters((p) => ({ ...p, deliveryToday: e.target.checked }));
                }}
                className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal"
              />
              <span>Get It Today</span>
            </label>
            <label className="flex items-center gap-2 text-body-sm cursor-pointer">
              <input
                type="checkbox"
                checked={searchFilters.deliveryTomorrow}
                onChange={(e) => {
                  setPage(1);
                  setSearchFilters((p) => ({ ...p, deliveryTomorrow: e.target.checked }));
                }}
                className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal"
              />
              <span>Get It by Tomorrow</span>
            </label>
          </div>

          {/* Customer Review */}
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title text-title-sm text-light-on-surface">Customer Review</h2>
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setSearchFilters((p) => ({ ...p, minRating: p.minRating === 4 ? 0 : 4 }));
              }}
              className={`flex items-center gap-1 text-body-sm hover:text-link-hover text-left cursor-pointer ${
                searchFilters.minRating === 4 ? 'font-bold text-link-hover' : ''
              }`}
            >
              <StarRating rating={4} />
              <span>&amp; Up</span>
            </button>
          </div>

          {/* Brands */}
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title text-title-sm text-light-on-surface">Brands</h2>
            {brandOptions.map((brand) => (
              <label key={brand} className="flex items-center gap-2 text-body-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={searchFilters.brands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal"
                />
                <span>{brand}</span>
              </label>
            ))}
          </div>

          {/* Price */}
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-sm text-light-on-surface">Price</h2>
            {PRICE_RANGES.map((pr) => (
              <button
                key={pr.id}
                type="button"
                onClick={() => {
                  setPage(1);
                  setSearchFilters((p) => ({
                    ...p,
                    priceRange: p.priceRange === pr.id ? 'all' : pr.id,
                  }));
                }}
                className={`text-body-sm hover:text-link-hover tabular-nums text-left cursor-pointer ${
                  searchFilters.priceRange === pr.id ? 'font-bold text-link-hover' : 'text-light-on-surface'
                }`}
              >
                {pr.label}
              </button>
            ))}
          </div>

          {/* Discount */}
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-sm text-light-on-surface">Discount</h2>
            {[10, 25, 40].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => {
                  setPage(1);
                  setSearchFilters((p) => ({ ...p, minDiscount: p.minDiscount === pct ? 0 : pct }));
                }}
                className={`text-body-sm hover:text-link-hover text-left cursor-pointer ${
                  searchFilters.minDiscount === pct ? 'font-bold text-link-hover' : 'text-light-on-surface'
                }`}
              >
                {pct}% Off or more
              </button>
            ))}
          </div>
        </aside>

        {/* Results List */}
        <section className="lg:col-span-9 xl:col-span-10 flex flex-col gap-gutter-md md:gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {searchFilters.query.trim()
                ? `Results for "${searchFilters.query.trim()}"`
                : searchFilters.department !== 'All'
                  ? searchFilters.department
                  : 'All Products'}
            </h1>

            {/* Active Filter Summary Chips */}
            {hasSidebarFilters && (
              <div className="flex flex-wrap items-center gap-1.5 text-label-sm">
                {searchFilters.brands.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => toggleBrand(b)}
                    className="px-2.5 py-0.5 rounded-full bg-light-surface-tint border border-amazon-orange text-light-on-surface cursor-pointer"
                  >
                    {b} ×
                  </button>
                ))}
                {searchFilters.priceRange !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSearchFilters((p) => ({ ...p, priceRange: 'all' }))}
                    className="px-2.5 py-0.5 rounded-full bg-light-surface-tint border border-amazon-orange text-light-on-surface cursor-pointer"
                  >
                    {PRICE_RANGES.find((r) => r.id === searchFilters.priceRange)?.label} ×
                  </button>
                )}
                {searchFilters.minDiscount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearchFilters((p) => ({ ...p, minDiscount: 0 }))}
                    className="px-2.5 py-0.5 rounded-full bg-light-surface-tint border border-amazon-orange text-light-on-surface cursor-pointer"
                  >
                    {searchFilters.minDiscount}%+ off ×
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-link-teal hover:underline ml-1 cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>

          {pagedProducts.length === 0 ? (
            <div className="bg-light-surface border border-light-outline rounded-sm p-8 text-center flex flex-col items-center gap-3">
              <p className="font-title text-title-md text-light-on-surface">
                No products matched &quot;{queryDisplay}&quot; with your current filters.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {hasSidebarFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-full border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-md px-5 py-2 cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearAllIncludingCategory}
                  className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-5 py-2 cursor-pointer"
                >
                  Browse all {products.length} products
                </button>
              </div>
            </div>
          ) : (
            pagedProducts.map((product) => (
              <article
                key={product.id}
                className="bg-light-surface border border-light-outline rounded-sm p-gutter-md md:p-gutter-lg flex md:grid md:grid-cols-12 gap-gutter-md md:gap-gutter-lg"
              >
                {/* Image */}
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: product.id })}
                  className="w-28 md:w-auto md:col-span-3 bg-light-surface-subtle p-2 md:p-4 flex items-center justify-center rounded-xs shrink-0 cursor-pointer"
                >
                  <ProductImage src={product.image} alt={product.shortTitle} className="h-28 md:h-44 object-contain" />
                </button>

                {/* Info */}
                <div className="flex-1 md:col-span-9 flex flex-col gap-1 md:gap-gutter-xs min-w-0">
                  {product.isAmazonsChoice && (
                    <span className="inline-flex w-fit items-center rounded-xs bg-slate-navy text-on-slate-navy px-1.5 md:px-2 py-0.5 font-label text-label-sm">
                      Amazon&apos;s <span className="text-amazon-orange ml-1">Choice</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: product.id })}
                    className="text-left cursor-pointer"
                  >
                    <h2 className="font-title text-title-sm md:text-headline-sm text-light-on-surface hover:text-link-hover line-clamp-2">
                      {product.title}
                    </h2>
                  </button>

                  <div className="flex items-center gap-1.5 text-body-sm">
                    <span className="md:hidden text-light-on-surface font-title tabular-nums">{product.rating}</span>
                    <span className="hidden md:flex">
                      <StarRating rating={product.rating} />
                    </span>
                    <span
                      className="md:hidden material-symbols-outlined text-title-sm text-amazon-orange"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      star
                    </span>
                    <span className="text-link-teal tabular-nums">
                      {product.reviewCount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {product.boughtLastMonth && (
                    <p className="hidden md:block text-body-sm text-light-on-surface-muted">{product.boughtLastMonth}</p>
                  )}

                  {product.isLimitedDeal && (
                    <div className="hidden md:flex items-center gap-gutter-sm pt-1">
                      <span className="inline-flex items-center rounded-xs bg-deal-red text-on-deal-red px-2 py-0.5 font-label text-label-sm">
                        Limited time deal
                      </span>
                    </div>
                  )}

                  <div className="flex items-baseline gap-2 pt-1 tabular-nums flex-wrap">
                    <span className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
                      {formatINR(product.price)}
                    </span>
                    {product.mrp > product.price && (
                      <span className="text-body-sm text-light-on-surface-muted">
                        <span className="hidden md:inline">M.R.P: </span>
                        <span className="line-through">{formatINR(product.mrp)}</span>
                        <span className="hidden md:inline"> ({product.discountPercent}% off)</span>
                      </span>
                    )}
                  </div>

                  <p className="text-body-sm text-light-on-surface">
                    <span className="font-title text-prime-blue">prime</span> FREE delivery{' '}
                    <span className="font-title">{product.deliveryDateLabel}</span>
                  </p>

                  <div className="pt-1.5 md:pt-gutter-sm flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(product.id, 1)}
                      className="flex-1 sm:flex-none rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm px-5 py-1.5 cursor-pointer transition-colors duration-state-change"
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => buyNow(product.id, 1)}
                      className="flex-1 sm:flex-none rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm px-5 py-1.5 cursor-pointer transition-opacity duration-state-change"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}

          {/* Pagination */}
          {filteredProducts.length > 0 && totalPages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-center py-gutter-lg">
              <div className="inline-flex items-center border border-light-outline rounded-md overflow-hidden text-label-md">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 text-light-on-surface-muted bg-light-surface-subtle border-r border-light-outline disabled:opacity-50 cursor-pointer"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`px-4 py-2 border-r border-light-outline cursor-pointer ${
                      n === safePage
                        ? 'font-title text-light-on-surface bg-light-surface font-bold'
                        : 'text-light-on-surface hover:bg-light-surface-tint'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 text-light-on-surface hover:bg-light-surface-tint disabled:opacity-50 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </section>
      </main>
    </div>
  );
}
