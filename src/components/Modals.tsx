import React, { useEffect, useState } from 'react';
import { formatINR } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { ProductImage } from './ProductImage';

export function Modals() {
  const {
    activeModal,
    setActiveModal,
    getProduct,
    address,
    updateAddress,
    isSignedIn,
    isAdminAuthenticated,
    userName,
    signOut,
    navigate,
    orders,
    wishlist,
    toggleWishlist,
    addToCart,
    toastMessage,
  } = useStore();

  const [cityInput, setCityInput] = useState(address.city);
  const [pincodeInput, setPincodeInput] = useState(address.pincode);
  const [line1Input, setLine1Input] = useState(address.line1);

  useEffect(() => {
    if (activeModal === 'location') {
      setCityInput(address.city);
      setPincodeInput(address.pincode);
      setLine1Input(address.line1);
    }
  }, [activeModal, address.city, address.pincode, address.line1]);

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    updateAddress({
      ...address,
      city: cityInput.trim() || 'Bengaluru',
      pincode: pincodeInput.trim() || '560001',
      line1: line1Input.trim() || address.line1,
    });
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-squid-ink text-on-squid-ink px-4 py-2.5 rounded-md shadow-lg border border-amazon-orange/40 flex items-center gap-2 text-body-sm max-w-sm"
        >
          <span
            className="material-symbols-outlined text-title-md text-amazon-orange shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Location Modal */}
      {activeModal === 'location' && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4" onClick={() => setActiveModal(null)}>
          <div
            className="bg-light-surface border border-light-outline rounded-md w-full max-w-md overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-light-surface-tint px-5 py-3.5 border-b border-light-outline flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Choose your location</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActiveModal(null)}
                className="text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveLocation} className="p-5 flex flex-col gap-4">
              <p className="text-body-sm text-light-on-surface-muted">
                Select a delivery location to see product availability and delivery options
              </p>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { city: 'Bengaluru', pin: '560001', line: '42, 12th Main Road, HAL 2nd Stage, Indiranagar', state: 'KARNATAKA' },
                  { city: 'Mumbai', pin: '400001', line: '18, Marine Drive, Churchgate', state: 'MAHARASHTRA' },
                  { city: 'New Delhi', pin: '110001', line: '7, Connaught Place, Block B', state: 'DELHI' },
                ].map((preset) => (
                  <button
                    key={preset.pin}
                    type="button"
                    onClick={() => {
                      setCityInput(preset.city);
                      setPincodeInput(preset.pin);
                      setLine1Input(preset.line);
                      updateAddress({
                        ...address,
                        city: preset.city,
                        pincode: preset.pin,
                        line1: preset.line,
                        state: preset.state,
                      });
                    }}
                    className={`border rounded-sm p-2 text-left text-body-sm cursor-pointer transition-colors ${
                      address.pincode === preset.pin
                        ? 'border-amazon-orange bg-light-surface-tint font-semibold'
                        : 'border-light-outline hover:bg-light-surface-subtle'
                    }`}
                  >
                    <div className="text-light-on-surface">{preset.city}</div>
                    <div className="text-light-on-surface-muted tabular-nums">{preset.pin}</div>
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-label-sm text-light-on-surface">Street Address</label>
                <input
                  type="text"
                  value={line1Input}
                  onChange={(e) => setLine1Input(e.target.value)}
                  className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-label-sm text-light-on-surface">City</label>
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-label-sm text-light-on-surface">PIN Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value)}
                    className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm tabular-nums"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md py-2 cursor-pointer"
              >
                Apply
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sign In / Account Modal */}
      {activeModal === 'signin' && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4" onClick={() => setActiveModal(null)}>
          <div
            className="bg-light-surface border border-light-outline rounded-md w-full max-w-sm overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-light-surface-tint px-5 py-3.5 border-b border-light-outline flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">
                {isSignedIn ? `Your Account (${userName})` : 'Sign in to Amazon.in'}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActiveModal(null)}
                className="text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="p-5 flex flex-col gap-4">
              {isSignedIn ? (
                <>
                  <p className="text-body-sm text-light-on-surface-muted">
                    Signed in as <span className="font-title text-light-on-surface">{address.name}</span> · {address.city}{' '}
                    {address.pincode}
                  </p>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        navigate('orders');
                      }}
                      className="w-full text-left px-3 py-2 border border-light-outline rounded-sm hover:bg-light-surface-subtle text-body-md cursor-pointer"
                    >
                      Your Orders ({orders.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModal('wishlist')}
                      className="w-full text-left px-3 py-2 border border-light-outline rounded-sm hover:bg-light-surface-subtle text-body-md cursor-pointer"
                    >
                      Your Wish List ({wishlist.length})
                    </button>
                    {isAdminAuthenticated && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModal(null);
                          navigate('admin');
                        }}
                        className="w-full text-left px-3 py-2 border border-amazon-orange bg-light-surface-tint rounded-sm hover:bg-light-surface-subtle text-body-md font-semibold text-squid-ink cursor-pointer"
                      >
                        Admin Dashboard &amp; Analytics
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={signOut}
                    className="w-full rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-md py-2 cursor-pointer"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <p className="text-body-sm text-light-on-surface-muted">
                    Sign in to access your orders, wish list, and saved addresses, or create a new Amazon.in account.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      navigate('signin');
                    }}
                    className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md py-2 cursor-pointer"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      navigate('signup');
                    }}
                    className="w-full rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-md py-2 cursor-pointer"
                  >
                    Create your Amazon account
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Departments Drawer */}
      {activeModal === 'departments' && (
        <div className="fixed inset-0 z-50 bg-black/55 flex" onClick={() => setActiveModal(null)}>
          <aside
            className="bg-light-surface w-80 max-w-[85vw] h-full flex flex-col shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-navy text-on-slate-navy px-5 py-3.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  if (isSignedIn) {
                    setActiveModal('signin');
                  } else {
                    setActiveModal(null);
                    navigate('signin');
                  }
                }}
                className="flex items-center gap-2 font-title text-title-md hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">account_circle</span>
                <span>{isSignedIn ? `Hello, ${userName}` : 'Hello, sign in'}</span>
              </button>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setActiveModal(null)}
                className="text-on-slate-navy cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="p-4 flex flex-col gap-4 text-body-md">
              <div>
                <h3 className="font-title text-title-sm text-light-on-surface px-2 pb-2">Shop by Category</h3>
                {[
                  { label: 'All Categories', dept: 'All', query: '' },
                  { label: 'Mobiles & Smartphones', dept: 'Mobiles', query: '' },
                  { label: 'Laptops', dept: 'Computers & Laptops', query: 'laptops' },
                  { label: 'Desktops & PCs', dept: 'Computers & Laptops', query: 'desktops' },
                  { label: 'Electronics, TVs & Audio', dept: 'Electronics', query: '' },
                  { label: 'Women’s Dresses & Ethnic Wear', dept: 'Fashion', query: 'women dress' },
                  { label: 'Men’s Dresses, Kurtas & Suits', dept: 'Fashion', query: 'men dress' },
                  { label: 'Fashion, Shirts & Footwear', dept: 'Fashion', query: '' },
                  { label: 'Home, Kitchen & Furniture', dept: 'Home & Kitchen', query: '' },
                  { label: 'Books & Beauty', dept: 'Books & Beauty', query: '' },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      navigate('search', { query: item.query, department: item.dept });
                    }}
                    className="w-full flex items-center justify-between px-2 py-2.5 rounded-sm hover:bg-light-surface-tint text-left cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <span className="material-symbols-outlined text-title-md text-light-on-surface-muted" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                ))}
              </div>
              <div className="border-t border-light-outline pt-3">
                <h3 className="font-title text-title-sm text-light-on-surface px-2 pb-2">Programs &amp; Account</h3>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    navigate('orders');
                  }}
                  className="w-full text-left px-2 py-2.5 rounded-sm hover:bg-light-surface-tint cursor-pointer"
                >
                  Your Orders ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('wishlist');
                  }}
                  className="w-full text-left px-2 py-2.5 rounded-sm hover:bg-light-surface-tint cursor-pointer"
                >
                  Your Wish List ({wishlist.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    navigate('cart');
                  }}
                  className="w-full text-left px-2 py-2.5 rounded-sm hover:bg-light-surface-tint cursor-pointer"
                >
                  Shopping Cart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    navigate('admin');
                  }}
                  className="w-full flex items-center justify-between text-left px-2 py-2.5 rounded-sm hover:bg-light-surface-tint font-medium text-link-teal cursor-pointer"
                >
                  <span>{isAdminAuthenticated ? 'Admin Analytics Dashboard' : 'Store Admin Login'}</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    admin_panel_settings
                  </span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Orders Modal */}
      {activeModal === 'orders' && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4" onClick={() => setActiveModal(null)}>
          <div
            className="bg-light-surface border border-light-outline rounded-md w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-light-surface-tint px-5 py-3.5 border-b border-light-outline flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Your Orders</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActiveModal(null)}
                className="text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex flex-col gap-4">
              {orders.length === 0 ? (
                <div className="text-center py-8 flex flex-col items-center gap-3">
                  <span className="material-symbols-outlined text-display-lg text-light-on-surface-muted" aria-hidden="true">
                    package_2
                  </span>
                  <p className="text-body-md text-light-on-surface-muted">
                    You have not placed any orders yet in this session.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      navigate('cart');
                    }}
                    className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-5 py-2 cursor-pointer"
                  >
                    Go to Shopping Cart
                  </button>
                </div>
              ) : (
                orders.map((ord) => (
                  <div key={ord.orderId} className="border border-light-outline rounded-md overflow-hidden">
                    <div className="bg-light-surface-subtle px-4 py-2.5 border-b border-light-outline flex flex-wrap items-center justify-between gap-2 text-body-sm">
                      <div>
                        <span className="text-light-on-surface-muted">ORDER PLACED: </span>
                        <span className="font-medium text-light-on-surface">{ord.placedAt}</span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-muted">TOTAL: </span>
                        <span className="font-title text-light-on-surface tabular-nums">{formatINR(ord.total, true)}</span>
                      </div>
                      <div className="font-mono text-mono-sm text-light-on-surface-muted">#{ord.orderId}</div>
                    </div>
                    <div className="p-4 flex flex-col gap-3">
                      <p className="text-body-sm font-title text-success">
                        Arriving {ord.deliveryLabel} · Paid via {ord.paymentSummary}
                      </p>
                      <div className="flex flex-col gap-2">
                        {ord.items.map((it) => {
                          const prod = getProduct(it.productId);
                          return (
                            <div key={it.productId} className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-light-surface-subtle p-1 shrink-0">
                                <ProductImage src={prod.image} alt={prod.shortTitle} />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveModal(null);
                                  navigate('product', { productId: prod.id });
                                }}
                                className="text-body-sm text-link-teal hover:underline text-left cursor-pointer"
                              >
                                {prod.shortTitle} (Qty: {it.quantity})
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Wish List Modal */}
      {activeModal === 'wishlist' && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4" onClick={() => setActiveModal(null)}>
          <div
            className="bg-light-surface border border-light-outline rounded-md w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-light-surface-tint px-5 py-3.5 border-b border-light-outline flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Your Wish List ({wishlist.length})</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActiveModal(null)}
                className="text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex flex-col gap-3">
              {wishlist.length === 0 ? (
                <p className="text-body-md text-light-on-surface-muted text-center py-6">
                  Your Wish List is empty. Save items from any product page!
                </p>
              ) : (
                wishlist.map((pid) => {
                  const prod = getProduct(pid);
                  return (
                    <div key={pid} className="border border-light-outline rounded-sm p-3 flex items-center gap-3">
                      <div className="w-16 h-16 bg-light-surface-subtle p-1 shrink-0">
                        <ProductImage src={prod.image} alt={prod.shortTitle} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveModal(null);
                            navigate('product', { productId: prod.id });
                          }}
                          className="font-title text-title-sm text-link-teal hover:underline text-left line-clamp-1 cursor-pointer"
                        >
                          {prod.shortTitle}
                        </button>
                        <div className="text-title-sm text-light-on-surface tabular-nums">{formatINR(prod.price)}</div>
                        <div className="flex items-center gap-2 pt-1.5">
                          <button
                            type="button"
                            onClick={() => addToCart(prod.id, 1)}
                            className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm px-3 py-1 cursor-pointer"
                          >
                            Add to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(prod.id)}
                            className="text-body-sm text-light-on-surface-muted hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
