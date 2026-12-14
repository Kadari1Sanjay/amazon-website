import { useState } from 'react';
import { formatINR, IMAGES } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { ProductImage } from '../components/ProductImage';

export function CartPage() {
  const {
    getProduct,
    cart,
    savedForLater,
    selectedSubtotal,
    selectedItemCount,
    updateCartQty,
    toggleCartSelection,
    toggleCartGift,
    setAllSelectedCartGift,
    toggleSelectAllCart,
    removeFromCart,
    saveForLater,
    moveToCartFromSaved,
    addToCart,
    buyNow,
    navigate,
    showToast,
  } = useStore();

  const [emiExpanded, setEmiExpanded] = useState(false);

  const allSelected = cart.length > 0 && cart.every((i) => i.selected);
  const selectedItems = cart.filter((i) => i.selected);
  const orderHasGift = selectedItems.length > 0 && selectedItems.some((i) => i.isGift);

  const handleProceedToBuy = () => {
    if (selectedItemCount === 0) {
      showToast('Select at least one item to proceed to checkout');
      return;
    }
    navigate('checkout');
  };

  return (
    <div className="flex-1">
      {/* Mobile Top Subtotal & Proceed */}
      <section className="md:hidden bg-light-surface p-gutter-lg flex flex-col gap-gutter-sm border-b border-light-outline">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="font-body text-headline-sm text-light-on-surface">Subtotal</span>
          <span className="font-headline text-display-lg-mobile text-light-on-surface">
            {formatINR(selectedSubtotal, true)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-body-sm text-success">
          <span
            className="material-symbols-outlined text-title-md"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            check_circle
          </span>
          <span>Your order is eligible for FREE Delivery.</span>
        </div>
        <button
          type="button"
          onClick={handleProceedToBuy}
          className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm cursor-pointer"
        >
          Proceed to Buy ({selectedItemCount} {selectedItemCount === 1 ? 'item' : 'items'})
        </button>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={toggleSelectAllCart}
            className="text-body-sm text-link-teal hover:underline text-left cursor-pointer"
          >
            {allSelected ? 'Deselect all items' : 'Select all items'}
          </button>
        )}
      </section>

      {/* Main Cart Layout */}
      <main className="max-w-[1500px] w-full mx-auto px-0 md:px-page-margin py-gutter-sm md:py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-sm md:gap-gutter-xl items-start">
        {/* Left Column: Cart Items */}
        <section className="lg:col-span-9 flex flex-col gap-gutter-sm md:gap-0 md:bg-light-surface md:p-gutter-xl">
          {/* Desktop Cart Header */}
          <div className="hidden md:flex border-b border-light-outline pb-gutter-md items-end justify-between">
            <div>
              <h1 className="font-headline text-display-lg-mobile text-light-on-surface">Shopping Cart</h1>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={toggleSelectAllCart}
                  className="text-body-sm text-link-teal hover:underline cursor-pointer"
                >
                  {allSelected ? 'Deselect all items' : 'Select all items'}
                </button>
              )}
            </div>
            <span className="text-body-sm text-light-on-surface-muted">Price</span>
          </div>

          {cart.length === 0 ? (
            <div className="bg-light-surface p-8 text-center flex flex-col items-center gap-4">
              <span className="material-symbols-outlined text-display-lg text-light-on-surface-muted" aria-hidden="true">
                shopping_cart
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">Your Amazon Cart is empty.</h2>
              <p className="text-body-md text-light-on-surface-muted">
                Browse today&apos;s deals or search for electronics, smartphones, and home appliances.
              </p>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-6 py-2 cursor-pointer"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm md:gap-gutter-lg md:pt-gutter-lg">
              {cart.map((item) => {
                const product = getProduct(item.productId);
                return (
                  <article
                    key={item.productId}
                    className="bg-light-surface p-gutter-lg md:p-0 md:pb-gutter-lg md:border-b md:border-light-outline flex flex-col sm:flex-row gap-gutter-sm md:gap-gutter-lg"
                  >
                    <div className="flex gap-gutter-md items-center shrink-0">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={() => toggleCartSelection(item.productId)}
                        aria-label={`Select ${product.shortTitle}`}
                        className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: product.id })}
                        className="w-24 h-24 md:w-36 md:h-36 bg-light-surface-subtle p-1 md:p-2 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <ProductImage src={product.image} alt={product.shortTitle} />
                      </button>

                      {/* Mobile right-of-image summary */}
                      <div className="md:hidden flex-1 flex flex-col gap-0.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => navigate('product', { productId: product.id })}
                          className="text-left cursor-pointer"
                        >
                          <h2 className="font-title text-title-sm text-light-on-surface line-clamp-2">
                            {product.shortTitle}
                          </h2>
                        </button>
                        <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                          {formatINR(product.price, true)}
                        </span>
                        <span className="text-body-sm text-success">In stock</span>
                        <span className="text-body-sm text-prime-blue font-title">prime</span>
                      </div>
                    </div>

                    {/* Desktop item details */}
                    <div className="hidden md:flex flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-gutter-md">
                        <button
                          type="button"
                          onClick={() => navigate('product', { productId: product.id })}
                          className="text-left cursor-pointer"
                        >
                          <h2 className="font-title text-title-md text-light-on-surface hover:text-link-hover">
                            {product.title}
                          </h2>
                        </button>
                        <span className="font-headline text-headline-md text-light-on-surface tabular-nums shrink-0">
                          {formatINR(product.price, true)}
                        </span>
                      </div>
                      <span className="text-body-sm text-success font-medium">In stock</span>
                      <span className="text-body-sm text-light-on-surface-muted">Eligible for FREE Shipping</span>
                      {product.isPrime && <span className="font-title text-body-sm text-prime-blue">prime</span>}
                      <label className="flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={item.isGift}
                          onChange={() => toggleCartGift(item.productId)}
                          className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal"
                        />
                        <span>
                          This will be a gift{' '}
                          <button
                            type="button"
                            onClick={() => showToast('Gift wrap & message available at checkout')}
                            className="text-link-teal hover:underline cursor-pointer"
                          >
                            Learn more
                          </button>
                        </span>
                      </label>
                      <div className="flex flex-wrap items-center gap-gutter-md pt-2 text-body-sm">
                        <div className="inline-flex items-center border border-light-outline-strong rounded-full px-3 py-1 gap-3 bg-light-surface-subtle">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateCartQty(item.productId, -1)}
                            className="font-title text-light-on-surface cursor-pointer px-1"
                          >
                            -
                          </button>
                          <span className="font-title text-light-on-surface tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateCartQty(item.productId, 1)}
                            className="font-title text-light-on-surface cursor-pointer px-1"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-light-outline">|</span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          className="text-link-teal hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                        <span className="text-light-outline">|</span>
                        <button
                          type="button"
                          onClick={() => saveForLater(item.productId)}
                          className="text-link-teal hover:underline cursor-pointer"
                        >
                          Save for later
                        </button>
                        <span className="text-light-outline">|</span>
                        <button
                          type="button"
                          onClick={() => navigate('search', { query: '', department: product.category })}
                          className="text-link-teal hover:underline cursor-pointer"
                        >
                          See more like this
                        </button>
                      </div>
                    </div>

                    {/* Mobile action buttons */}
                    <div className="md:hidden flex items-center gap-3 pt-1">
                      <div className="inline-flex items-center border border-light-outline-strong rounded-full px-3 py-1 gap-3 bg-light-surface-subtle text-body-sm">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateCartQty(item.productId, -1)}
                          className="cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-title tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateCartQty(item.productId, 1)}
                          className="cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="px-3 py-1 rounded-md border border-light-outline text-body-sm text-light-on-surface cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => saveForLater(item.productId)}
                        className="px-3 py-1 rounded-md border border-light-outline text-body-sm text-light-on-surface cursor-pointer"
                      >
                        Save for later
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Desktop Subtotal Bottom Right */}
          {cart.length > 0 && (
            <div className="hidden md:block text-right font-headline text-headline-md text-light-on-surface tabular-nums pt-gutter-lg">
              Subtotal ({selectedItemCount} {selectedItemCount === 1 ? 'item' : 'items'}):{' '}
              <span className="font-bold">{formatINR(selectedSubtotal, true)}</span>
            </div>
          )}

          {/* Saved For Later Section */}
          {savedForLater.length > 0 && (
            <div className="bg-light-surface p-gutter-lg md:p-0 md:pt-8 md:mt-6 md:border-t md:border-light-outline flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Saved for later ({savedForLater.length} {savedForLater.length === 1 ? 'item' : 'items'})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-gutter-md">
                {savedForLater.map((pid) => {
                  const prod = getProduct(pid);
                  return (
                    <div key={pid} className="border border-light-outline rounded-sm p-3 flex flex-col gap-2">
                      <div className="h-28 bg-light-surface-subtle p-2 flex items-center justify-center">
                        <ProductImage src={prod.image} alt={prod.shortTitle} />
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: prod.id })}
                        className="font-title text-title-sm text-light-on-surface hover:text-link-hover text-left line-clamp-2 cursor-pointer"
                      >
                        {prod.shortTitle}
                      </button>
                      <span className="font-headline text-title-md text-light-on-surface tabular-nums">
                        {formatINR(prod.price, true)}
                      </span>
                      <button
                        type="button"
                        onClick={() => moveToCartFromSaved(pid)}
                        className="mt-auto rounded-full border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-sm py-1.5 cursor-pointer"
                      >
                        Move to cart
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Checkout Box + Recommendations (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-gutter-xl">
          <div className="bg-light-surface p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-start gap-2 text-body-sm text-success">
              <span
                className="material-symbols-outlined text-title-md shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                check_circle
              </span>
              <p>
                Your order is eligible for <span className="font-title">FREE Delivery</span>. Choose FREE Delivery
                option at checkout.
              </p>
            </div>
            <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
              Subtotal ({selectedItemCount} {selectedItemCount === 1 ? 'item' : 'items'}):{' '}
              <span className="font-bold">{formatINR(selectedSubtotal, true)}</span>
            </p>
            <label className="flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={orderHasGift}
                onChange={(e) => setAllSelectedCartGift(e.target.checked)}
                className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal"
              />
              <span>This order contains a gift</span>
            </label>
            <button
              type="button"
              onClick={handleProceedToBuy}
              className="w-full inline-flex items-center justify-center rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg px-6 py-2.5 shadow-sm transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              Proceed to Buy
            </button>
            <div className="border border-light-outline rounded-sm">
              <button
                type="button"
                onClick={() => setEmiExpanded((v) => !v)}
                className="w-full p-3 flex items-center justify-between text-body-sm cursor-pointer"
              >
                <span>EMI Available</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {emiExpanded ? 'expand_less' : 'expand_more'}
                </span>
              </button>
              {emiExpanded && (
                <div className="px-3 pb-3 text-body-sm text-light-on-surface-muted border-t border-light-outline pt-2 tabular-nums">
                  No Cost EMI available on HDFC, ICICI &amp; SBI Credit Cards starting at{' '}
                  {formatINR(Math.round(selectedSubtotal / 12))}/month.
                </div>
              )}
            </div>
          </div>

          {/* Frequently Bought Together */}
          <div className="bg-light-surface p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface">Pair with your cart</h2>
            <div className="flex gap-gutter-md items-start">
              <div className="w-16 h-16 bg-light-surface-subtle p-1 shrink-0">
                <ProductImage src={IMAGES.smartwatch} alt="Amazfit Smartwatch" />
              </div>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: 'amazfit-smartwatch' })}
                  className="text-body-sm text-link-teal hover:underline line-clamp-2 text-left cursor-pointer"
                >
                  Amazfit Active AMOLED Smartwatch
                </button>
                <span className="text-title-sm text-light-on-surface tabular-nums">₹8,999.00</span>
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => addToCart('amazfit-smartwatch', 1)}
                    className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm px-3 py-1 cursor-pointer"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow('amazfit-smartwatch', 1)}
                    className="rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm px-3 py-1 cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
            <div className="flex gap-gutter-md items-start">
              <div className="w-16 h-16 bg-light-surface-subtle p-1 shrink-0">
                <ProductImage src={IMAGES.airFryer} alt="Philips Air Fryer" />
              </div>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: 'philips-air-fryer' })}
                  className="text-body-sm text-link-teal hover:underline line-clamp-2 text-left cursor-pointer"
                >
                  Philips Digital Air Fryer 4.1L
                </button>
                <span className="text-title-sm text-light-on-surface tabular-nums">₹7,799.00</span>
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => addToCart('philips-air-fryer', 1)}
                    className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm px-3 py-1 cursor-pointer"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow('philips-air-fryer', 1)}
                    className="rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm px-3 py-1 cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
