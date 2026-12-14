import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatINR } from '../data/catalog';
import { searchCatalogProducts } from '../utils/searchProducts';
import { useStore } from '../store/StoreContext';
import { ProductImage } from './ProductImage';

const DEPARTMENTS = [
  { label: 'Bestsellers', query: '', dept: 'All' },
  { label: "Today's Deals", query: '', dept: 'All' },
  { label: 'Mobiles', query: '', dept: 'Mobiles' },
  { label: 'Laptops', query: 'laptops', dept: 'Computers & Laptops' },
  { label: 'Desktops', query: 'desktops', dept: 'Computers & Laptops' },
  { label: 'Electronics', query: '', dept: 'Electronics' },
  { label: 'Fashion', query: '', dept: 'Fashion' },
  { label: 'Women’s Dresses', query: 'women dress', dept: 'Fashion' },
  { label: 'Men’s Dresses', query: 'men dress', dept: 'Fashion' },
  { label: 'Home & Kitchen', query: '', dept: 'Home & Kitchen' },
  { label: 'Books & Beauty', query: '', dept: 'Books & Beauty' },
];

export function Header() {
  const {
    view,
    products,
    searchFilters,
    totalCartCount,
    isSignedIn,
    isAdminAuthenticated,
    userName,
    language,
    setLanguage,
    address,
    navigate,
    setActiveModal,
  } = useStore();

  const [inputValue, setInputValue] = useState(
    view === 'search' ? searchFilters.query : ''
  );
  const [selectedDept, setSelectedDept] = useState(
    view === 'search' && searchFilters.department !== 'All'
      ? searchFilters.department
      : 'All'
  );
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const mobileSearchWrapRef = useRef<HTMLDivElement>(null);

  const resolveDepartment = (dept: string) => {
    if (dept === 'Dresses' || dept === 'Mens Dresses') return 'Fashion';
    if (dept === 'Laptops' || dept === 'Desktops') return 'Computers & Laptops';
    return dept || 'All';
  };

  useEffect(() => {
    if (view === 'search') {
      const qLower = searchFilters.query.trim().toLowerCase();
      setInputValue(searchFilters.query);
      if ((qLower === 'men dress' || qLower === 'men dresses') && searchFilters.department === 'Fashion') {
        setSelectedDept('Mens Dresses');
      } else if ((qLower === 'dress' || qLower === 'women dress') && searchFilters.department === 'Fashion') {
        setSelectedDept('Dresses');
      } else if (qLower === 'laptops' && searchFilters.department === 'Computers & Laptops') {
        setSelectedDept('Laptops');
      } else if (qLower === 'desktops' && searchFilters.department === 'Computers & Laptops') {
        setSelectedDept('Desktops');
      } else {
        setSelectedDept(searchFilters.department || 'All');
      }
    } else if (view === 'home') {
      setInputValue('');
      setSelectedDept('All');
    }
  }, [view, searchFilters.query, searchFilters.department]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = searchWrapRef.current?.contains(target) ?? false;
      const inMobile = mobileSearchWrapRef.current?.contains(target) ?? false;
      if (!inDesktop && !inMobile) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    const q = inputValue.trim();
    if (!q) return [];
    const deptForSearch = resolveDepartment(selectedDept);
    const direct = searchCatalogProducts(products, q, deptForSearch);
    if (direct.length > 0) return direct.slice(0, 6);
    if (deptForSearch !== 'All') {
      return searchCatalogProducts(products, q, 'All').slice(0, 6);
    }
    return [];
  }, [inputValue, selectedDept, products]);

  const handleDepartmentChange = (value: string) => {
    setSelectedDept(value);
    setShowSuggestions(false);
    if (value === 'Mens Dresses') {
      setInputValue('men dress');
      navigate('search', { query: 'men dress', department: 'Fashion' });
      return;
    }
    if (value === 'Dresses') {
      setInputValue('dress');
      navigate('search', { query: 'dress', department: 'Fashion' });
      return;
    }
    if (value === 'Laptops') {
      setInputValue('laptops');
      navigate('search', { query: 'laptops', department: 'Computers & Laptops' });
      return;
    }
    if (value === 'Desktops') {
      setInputValue('desktops');
      navigate('search', { query: 'desktops', department: 'Computers & Laptops' });
      return;
    }
    setInputValue('');
    navigate('search', { query: '', department: value });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    const trimmed = inputValue.trim();
    navigate('search', {
      query: trimmed,
      department: resolveDepartment(selectedDept),
    });
  };

  const showMobileSearchBar = view === 'home' || view === 'search' || view === 'product';

  return (
    <>
      {/* Desktop Header */}
      <header id="top" className="hidden md:block bg-squid-ink text-on-squid-ink sticky top-0 z-30">
        <div className="max-w-[1500px] mx-auto px-gutter-lg py-gutter-sm flex items-center gap-gutter-md">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-baseline gap-0.5 px-gutter-sm py-1 rounded-xs border border-transparent hover:border-on-squid-ink shrink-0 cursor-pointer"
          >
            <span className="font-headline text-headline-lg text-on-squid-ink tracking-tight">amazon</span>
            <span className="font-body text-body-sm text-amazon-orange font-semibold">.in</span>
          </button>

          {/* Deliver To */}
          <button
            type="button"
            onClick={() => setActiveModal('location')}
            className="flex items-center gap-1 px-gutter-sm py-1 rounded-xs border border-transparent hover:border-on-squid-ink text-left shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md text-on-squid-ink" aria-hidden="true">
              location_on
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-label-sm text-on-footer-deep whitespace-nowrap">
                Delivering to {address.city} {address.pincode}
              </span>
              <span className="text-title-sm text-on-squid-ink whitespace-nowrap">Update location</span>
            </div>
          </button>

          {/* Search Bar with Live Suggestions */}
          <div ref={searchWrapRef} className="relative flex-1">
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="flex items-stretch rounded-sm overflow-hidden bg-light-surface focus-within:ring-2 focus-within:ring-amazon-orange"
            >
              <label htmlFor="desktop-dept-select" className="sr-only">
                Department
              </label>
              <select
                id="desktop-dept-select"
                value={selectedDept}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className="bg-light-surface-tint text-light-on-surface-muted px-gutter-md border-0 border-r border-light-outline text-label-sm cursor-pointer focus:ring-0"
              >
                <option value="All">All</option>
                <option value="Mobiles">Mobiles &amp; Phones</option>
                <option value="Computers & Laptops">Computers &amp; Laptops</option>
                <option value="Laptops">Laptops</option>
                <option value="Desktops">Desktops</option>
                <option value="Electronics">Electronics &amp; TVs</option>
                <option value="Fashion">Fashion</option>
                <option value="Dresses">All Dresses</option>
                <option value="Mens Dresses">Men&apos;s Dresses</option>
                <option value="Home & Kitchen">Home &amp; Kitchen</option>
                <option value="Books & Beauty">Books &amp; Beauty</option>
              </select>
              <input
                id="search-input-01"
                type="search"
                aria-label="Search Amazon.in"
                placeholder="Search phones, laptops, desktops, dresses, TVs, books..."
                value={inputValue}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setShowSuggestions(true);
                }}
                className="flex-1 border-0 bg-light-surface text-light-on-surface placeholder-light-on-surface-muted font-body text-body-md px-gutter-md py-2 focus:ring-0 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Go"
                className="bg-search-amber text-on-search-amber px-gutter-lg flex items-center justify-center hover:bg-amazon-orange transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                  search
                </span>
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-light-surface text-light-on-surface border border-light-outline rounded-sm shadow-xl z-40 overflow-hidden">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setShowSuggestions(false);
                      navigate('product', { productId: item.id });
                    }}
                    className="w-full px-3 py-2 flex items-center gap-3 hover:bg-light-surface-tint text-left border-b border-light-outline/50 last:border-b-0 cursor-pointer"
                  >
                    <div className="w-9 h-9 bg-light-surface-subtle p-1 shrink-0 rounded-xs">
                      <ProductImage src={item.image} alt={item.shortTitle} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-body-sm font-medium text-light-on-surface truncate">{item.shortTitle}</p>
                      <p className="text-body-sm text-light-on-surface-muted">in {item.category}</p>
                    </div>
                    <span className="font-title text-title-sm text-light-on-surface tabular-nums shrink-0">
                      {formatINR(item.price)}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setShowSuggestions(false);
                    navigate('search', {
                      query: inputValue.trim(),
                      department: resolveDepartment(selectedDept),
                    });
                  }}
                  className="w-full px-3 py-2 bg-light-surface-subtle hover:bg-light-surface-tint text-body-sm text-link-teal font-medium text-left cursor-pointer"
                >
                  See all results for &quot;{inputValue.trim()}&quot; ›
                </button>
              </div>
            )}
          </div>

          {/* Language */}
          <button
            type="button"
            onClick={() => setLanguage(language === 'EN' ? 'HI' : 'EN')}
            aria-label="Switch language"
            className="hidden lg:flex items-center gap-1 px-gutter-sm py-2 rounded-xs border border-transparent hover:border-on-squid-ink shrink-0 cursor-pointer"
          >
            <span className="font-label text-label-md text-on-squid-ink">{language}</span>
            <span className="material-symbols-outlined text-title-sm text-on-footer-deep" aria-hidden="true">
              arrow_drop_down
            </span>
          </button>

          {/* Account & Lists */}
          <button
            type="button"
            onClick={() => (isSignedIn ? setActiveModal('signin') : navigate('signin'))}
            className="flex flex-col px-gutter-sm py-1 rounded-xs border border-transparent hover:border-on-squid-ink leading-tight shrink-0 text-left cursor-pointer"
          >
            <span className="text-label-sm text-on-footer-deep whitespace-nowrap">
              {isSignedIn ? `Hello, ${userName}` : 'Hello, sign in'}
            </span>
            <span className="text-title-sm text-on-squid-ink flex items-center whitespace-nowrap">
              Account &amp; Lists
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                arrow_drop_down
              </span>
            </span>
          </button>

          {/* Returns & Orders */}
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="flex flex-col px-gutter-sm py-1 rounded-xs border border-transparent hover:border-on-squid-ink leading-tight shrink-0 text-left cursor-pointer"
          >
            <span className="text-label-sm text-on-footer-deep whitespace-nowrap">Returns</span>
            <span className="text-title-sm text-on-squid-ink whitespace-nowrap">&amp; Orders</span>
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={() => navigate('cart')}
            aria-label={`Shopping cart with ${totalCartCount} items`}
            className="flex items-end gap-1 px-gutter-sm py-1 rounded-xs border border-transparent hover:border-on-squid-ink shrink-0 cursor-pointer"
          >
            <div className="relative flex items-center">
              <span className="material-symbols-outlined text-display-lg-mobile text-on-squid-ink" aria-hidden="true">
                shopping_cart
              </span>
              <span
                role="status"
                className="absolute -top-1 left-3 bg-squid-ink px-1 rounded-full font-title text-title-sm text-amazon-orange tabular-nums"
              >
                {totalCartCount}
              </span>
            </div>
            <span className="font-title text-title-sm text-on-squid-ink pb-0.5">Cart</span>
          </button>
        </div>

        {/* Secondary Department Nav */}
        <nav aria-label="Departments" className="bg-slate-navy text-on-slate-navy">
          <div className="max-w-[1500px] mx-auto px-gutter-lg py-1.5 flex items-center gap-gutter-lg overflow-x-auto text-label-md whitespace-nowrap">
            <button
              type="button"
              onClick={() => setActiveModal('departments')}
              className="flex items-center gap-1 font-title text-title-sm hover:underline shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                menu
              </span>
              <span>All</span>
            </button>
            {DEPARTMENTS.map((dep) => {
              const isActive =
                view === 'search' &&
                (dep.query
                  ? searchFilters.query.toLowerCase() === dep.query.toLowerCase()
                  : !searchFilters.query && searchFilters.department === dep.dept && dep.label === dep.dept);
              return (
                <button
                  key={dep.label}
                  type="button"
                  onClick={() => navigate('search', { query: dep.query, department: dep.dept })}
                  className={`hover:underline shrink-0 cursor-pointer ${
                    isActive ? 'font-semibold underline text-search-amber' : ''
                  }`}
                >
                  {dep.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigate('admin')}
              className={`ml-auto inline-flex items-center gap-1 rounded-xs px-2 py-0.5 text-label-sm shrink-0 cursor-pointer ${
                isAdminAuthenticated
                  ? 'bg-amazon-orange text-squid-ink font-semibold'
                  : 'border border-on-slate-navy/30 text-on-slate-navy hover:border-amazon-orange hover:text-search-amber'
              }`}
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>{isAdminAuthenticated ? 'Admin Dashboard' : 'Admin'}</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Header */}
      <div className="md:hidden">
        <header className="bg-squid-ink text-on-squid-ink sticky top-0 z-30">
          <div className="px-gutter-md py-gutter-sm flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                aria-label="Menu"
                onClick={() => setActiveModal('departments')}
                className="p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-lg text-on-squid-ink" aria-hidden="true">
                  menu
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="flex items-baseline gap-0.5 cursor-pointer"
              >
                <span className="font-headline text-headline-md text-on-squid-ink tracking-tight">amazon</span>
                <span className="font-body text-body-sm text-amazon-orange font-semibold">.in</span>
              </button>
            </div>
            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => (isSignedIn ? setActiveModal('signin') : navigate('signin'))}
                className="text-label-md text-on-squid-ink whitespace-nowrap cursor-pointer"
              >
                {isSignedIn ? `${userName} ›` : 'Sign in ›'}
              </button>
              <button
                type="button"
                onClick={() => navigate('cart')}
                aria-label={`Cart with ${totalCartCount} items`}
                className="relative flex items-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-lg text-on-squid-ink" aria-hidden="true">
                  shopping_cart
                </span>
                <span className="ml-0.5 font-title text-title-sm text-amazon-orange tabular-nums">
                  {totalCartCount}
                </span>
              </button>
            </div>
          </div>
        </header>

        {showMobileSearchBar && (
          <div ref={mobileSearchWrapRef} className="bg-squid-ink px-gutter-md pb-gutter-sm relative">
            <form onSubmit={handleSearchSubmit} role="search" className="flex items-stretch rounded-md overflow-hidden bg-light-surface">
              <input
                type="search"
                aria-label="Search Amazon.in"
                placeholder="Search phones, laptops, dresses..."
                value={inputValue}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setShowSuggestions(true);
                }}
                className="flex-1 border-0 bg-light-surface text-light-on-surface placeholder-light-on-surface-muted text-body-md px-gutter-md py-2 focus:ring-0 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="bg-search-amber text-on-search-amber px-3 flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  search
                </span>
              </button>
            </form>
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-3 right-3 top-full mt-0.5 bg-light-surface text-light-on-surface border border-light-outline rounded-sm shadow-xl z-40 overflow-hidden">
                {suggestions.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setShowSuggestions(false);
                      navigate('product', { productId: item.id });
                    }}
                    className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-light-surface-tint text-left border-b border-light-outline/50 last:border-b-0 cursor-pointer"
                  >
                    <div className="w-8 h-8 bg-light-surface-subtle p-1 shrink-0 rounded-xs">
                      <ProductImage src={item.image} alt={item.shortTitle} />
                    </div>
                    <span className="flex-1 text-body-sm font-medium text-light-on-surface truncate">
                      {item.shortTitle}
                    </span>
                    <span className="font-title text-label-sm text-light-on-surface tabular-nums shrink-0">
                      {formatINR(item.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setActiveModal('location')}
          className="w-full bg-slate-navy text-on-slate-navy px-gutter-md py-2 flex items-center gap-1.5 text-label-sm cursor-pointer text-left"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            location_on
          </span>
          <span>
            Deliver to {address.city} {address.pincode}
          </span>
        </button>
      </div>
    </>
  );
}
