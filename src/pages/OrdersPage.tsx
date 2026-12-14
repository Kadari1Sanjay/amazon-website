import { useState } from 'react';
import { formatINR } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { ProductImage } from '../components/ProductImage';

type OrderTab = 'orders' | 'buy-again' | 'cancelled';

export function OrdersPage() {
  const { products, getProduct, orders, isSignedIn, addToCart, buyNow, cancelOrder, navigate, setActiveModal } = useStore();
  const [tab, setTab] = useState<OrderTab>('orders');
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);

  const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelled');
  const buyAgainProducts = products.slice(0, 8);

  return (
    <div className="flex-1 bg-light-surface">
      <main className="max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-section flex flex-col gap-gutter-lg">
        {/* Breadcrumb & Title */}
        <div className="flex flex-col gap-1">
          <nav aria-label="Breadcrumb" className="text-body-sm text-light-on-surface-muted flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => (isSignedIn ? setActiveModal('signin') : navigate('signin'))}
              className="hover:underline cursor-pointer"
            >
              Your Account
            </button>
            <span>›</span>
            <span className="text-link-hover font-medium">Your Orders</span>
          </nav>
          <h1 className="font-headline text-display-lg-mobile text-light-on-surface">Your Orders</h1>
        </div>

        {/* Filter Tabs */}
        <div role="tablist" className="flex items-center gap-6 border-b border-light-outline text-label-md">
          {[
            { id: 'orders', label: `Orders (${activeOrders.length})` },
            { id: 'buy-again', label: 'Buy Again' },
            { id: 'cancelled', label: `Cancelled Orders (${cancelledOrders.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id as OrderTab)}
              className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'border-amazon-orange text-light-on-surface font-bold'
                  : 'border-transparent text-link-teal hover:text-link-hover'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Buy Again Tab */}
        {tab === 'buy-again' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter-md">
            {buyAgainProducts.map((prod) => (
              <article
                key={prod.id}
                className="border border-light-outline rounded-sm p-3 flex flex-col justify-between gap-2"
              >
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: prod.id })}
                    className="bg-light-surface-subtle aspect-square p-3 flex items-center justify-center w-full cursor-pointer"
                  >
                    <ProductImage src={prod.image} alt={prod.shortTitle} />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: prod.id })}
                    className="text-body-sm text-link-teal hover:underline text-left line-clamp-2 cursor-pointer"
                  >
                    {prod.shortTitle}
                  </button>
                  <span className="font-title text-title-sm text-light-on-surface tabular-nums">
                    {formatINR(prod.price)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => addToCart(prod.id, 1)}
                    className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm py-1.5 cursor-pointer"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow(prod.id, 1)}
                    className="rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm py-1.5 cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Active or Cancelled Orders */
          (() => {
            const list = tab === 'orders' ? activeOrders : cancelledOrders;
            if (list.length === 0) {
              return (
                <div className="border border-light-outline rounded-md p-8 text-center flex flex-col items-center gap-3">
                  <span className="material-symbols-outlined text-display-lg text-light-on-surface-muted" aria-hidden="true">
                    package_2
                  </span>
                  <p className="font-title text-title-md text-light-on-surface">
                    {tab === 'orders'
                      ? 'You have no active orders yet.'
                      : 'You have no cancelled orders.'}
                  </p>
                  <p className="text-body-sm text-light-on-surface-muted">
                    Explore deals or proceed from your Shopping Cart to place an order.
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate('home')}
                      className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-5 py-2 cursor-pointer"
                    >
                      Continue shopping
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('cart')}
                      className="rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-md px-5 py-2 cursor-pointer"
                    >
                      Go to Cart
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div className="flex flex-col gap-gutter-lg">
                {list.map((ord) => (
                  <article key={ord.orderId} className="border border-light-outline rounded-md overflow-hidden">
                    <div className="bg-light-surface-tint px-gutter-lg py-3 border-b border-light-outline flex flex-wrap items-center justify-between gap-4 text-body-sm">
                      <div className="flex flex-wrap items-center gap-6">
                        <div>
                          <div className="text-light-on-surface-muted text-label-sm">Order placed</div>
                          <div className="font-medium text-light-on-surface">{ord.placedAt}</div>
                        </div>
                        <div>
                          <div className="text-light-on-surface-muted text-label-sm">Total</div>
                          <div className="font-title text-light-on-surface tabular-nums">
                            {formatINR(ord.total, true)}
                          </div>
                        </div>
                        <div>
                          <div className="text-light-on-surface-muted text-label-sm">Ship to</div>
                          <div className="text-link-teal">{ord.address.name}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-light-on-surface-muted text-label-sm">Order #</div>
                        <div className="font-mono text-mono-sm text-light-on-surface">{ord.orderId}</div>
                      </div>
                    </div>

                    <div className="p-gutter-lg flex flex-col gap-gutter-md bg-light-surface">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2
                            className={`font-title text-title-md ${
                              ord.status === 'Cancelled' ? 'text-deal-red' : 'text-success'
                            }`}
                          >
                            {ord.status === 'Cancelled'
                              ? 'Order Cancelled'
                              : `Arriving ${ord.deliveryLabel}`}
                          </h2>
                          <p className="text-body-sm text-light-on-surface-muted">
                            Paid via {ord.paymentSummary} · {ord.address.city} {ord.address.pincode}
                          </p>
                        </div>

                        {ord.status !== 'Cancelled' && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setTrackingOrderId((curr) => (curr === ord.orderId ? null : ord.orderId))
                              }
                              className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm px-4 py-1.5 cursor-pointer"
                            >
                              {trackingOrderId === ord.orderId ? 'Hide tracking' : 'Track package'}
                            </button>
                            <button
                              type="button"
                              onClick={() => cancelOrder(ord.orderId)}
                              className="rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-sm px-4 py-1.5 cursor-pointer"
                            >
                              Cancel order
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Shipment Progress Bar */}
                      {ord.status !== 'Cancelled' && (
                        <div className="grid grid-cols-4 gap-2 text-center text-body-sm pt-1">
                          {['Ordered', 'Packed', 'Shipped', 'Out for delivery'].map((stage, idx) => (
                            <div key={stage} className="flex flex-col gap-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  idx <= 1 ? 'bg-success' : 'bg-light-outline'
                                }`}
                              />
                              <span
                                className={
                                  idx <= 1
                                    ? 'text-success font-medium'
                                    : 'text-light-on-surface-muted'
                                }
                              >
                                {stage}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {trackingOrderId === ord.orderId && ord.status !== 'Cancelled' && (
                        <div className="bg-light-surface-subtle border border-light-outline rounded-sm p-3 text-body-sm flex flex-col gap-1.5">
                          <p className="font-title text-light-on-surface">
                            Tracking ID: <span className="font-mono text-mono-sm">AMZIN{ord.orderId.replace(/\D/g, '').slice(0, 10)}</span>
                          </p>
                          <p className="text-success font-medium">
                            • Package packed at Amazon Fulfilment Centre — ready for dispatch to {ord.address.city} ({ord.address.pincode})
                          </p>
                          <p className="text-light-on-surface-muted">
                            • Order confirmed on {ord.placedAt} · Estimated arrival: {ord.deliveryLabel}
                          </p>
                        </div>
                      )}

                      {/* Ordered Items */}
                      <div className="flex flex-col gap-3 border-t border-light-outline pt-gutter-md">
                        {ord.items.map((item) => {
                          const prod = getProduct(item.productId);
                          return (
                            <div
                              key={item.productId}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => navigate('product', { productId: prod.id })}
                                  className="w-16 h-16 bg-light-surface-subtle p-1.5 shrink-0 cursor-pointer"
                                >
                                  <ProductImage src={prod.image} alt={prod.shortTitle} />
                                </button>
                                <div className="flex flex-col gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => navigate('product', { productId: prod.id })}
                                    className="font-title text-title-sm text-link-teal hover:underline text-left cursor-pointer"
                                  >
                                    {prod.shortTitle}
                                  </button>
                                  <span className="text-body-sm text-light-on-surface-muted tabular-nums">
                                    Qty: {item.quantity} · {formatINR(item.price, true)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => addToCart(prod.id, 1)}
                                  className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm px-4 py-1.5 cursor-pointer"
                                >
                                  Add to Cart
                                </button>
                                <button
                                  type="button"
                                  onClick={() => buyNow(prod.id, 1)}
                                  className="rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm px-4 py-1.5 cursor-pointer"
                                >
                                  Buy Again
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            );
          })()
        )}
      </main>
    </div>
  );
}
