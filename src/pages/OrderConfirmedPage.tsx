import { formatINR } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { ProductImage } from '../components/ProductImage';

export function OrderConfirmedPage() {
  const { products, getProduct, lastOrder, orders, address, navigate } = useStore();

  const order = lastOrder ?? orders[0] ?? {
    orderId: '408-9182734-5521004',
    placedAt: 'Today',
    deliveryLabel: 'Tomorrow, 15 Dec',
    address,
    paymentMethod: 'hdfc-card' as const,
    paymentSummary: 'HDFC Credit Card',
    items: [
      { productId: products[0].id, quantity: 1, price: products[0].price },
      { productId: products[3].id, quantity: 1, price: products[3].price },
      { productId: products[2].id, quantity: 1, price: products[2].price },
    ],
    subtotal: 165389,
    bankDiscount: 2000,
    total: 163389,
  };

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-md md:py-section pb-section">
      <section className="bg-light-surface border border-light-outline rounded-md p-gutter-lg md:p-8 flex flex-col gap-gutter-md md:gap-gutter-lg">
        <div className="flex items-start gap-2.5 md:gap-gutter-md border-b border-light-outline pb-gutter-md md:pb-gutter-lg">
          <span
            className="material-symbols-outlined text-headline-lg md:text-display-lg-mobile text-success shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            check_circle
          </span>
          <div className="flex flex-col gap-0.5 md:gap-1">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-success">
              Order placed, thank you!
            </h1>
            <p className="text-body-sm md:text-body-md text-light-on-surface">
              Confirmation will be sent to{' '}
              <span className="font-medium">{order.address.email || 'your email'}</span>.
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-muted pt-1">Order #{order.orderId}</p>
          </div>
        </div>

        {/* Desktop 2-Column Delivery & Payment Info */}
        <div className="hidden md:grid grid-cols-2 gap-gutter-xl border-b border-light-outline pb-gutter-lg">
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-sm text-light-on-surface">Shipping to {order.address.name}</h2>
            <p className="text-body-md text-light-on-surface-muted">
              {order.address.line1}, {order.address.city}, {order.address.state} {order.address.pincode}
            </p>
            {order.address.phone && (
              <p className="text-body-sm text-light-on-surface-muted tabular-nums">Phone: +91 {order.address.phone}</p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-sm text-light-on-surface">Guaranteed delivery</h2>
            <p className="font-title text-headline-sm text-success">{order.deliveryLabel}</p>
            <p className="text-body-sm text-light-on-surface-muted tabular-nums">
              Paid {formatINR(order.total, true)} via {order.paymentSummary}
            </p>
            {'promoCode' in order && order.promoCode && (
              <p className="text-body-sm text-success font-medium tabular-nums">
                Promo {order.promoCode} applied (-{formatINR(order.promoDiscount ?? 0, true)})
              </p>
            )}
            {'gstNumber' in order && order.gstNumber && (
              <p className="text-body-sm text-light-on-surface-muted font-mono text-mono-sm">
                GSTIN: {order.gstNumber}
              </p>
            )}
          </div>
        </div>

        {/* Mobile Compact Delivery & Payment Info */}
        <div className="md:hidden flex flex-col gap-1 border-b border-light-outline pb-gutter-md">
          <p className="font-title text-title-sm text-light-on-surface">
            Guaranteed delivery: <span className="text-success">{order.deliveryLabel}</span>
          </p>
          <p className="text-body-sm text-light-on-surface-muted">
            Shipping to {order.address.name}, {order.address.city} {order.address.pincode}
          </p>
          <p className="text-body-sm text-light-on-surface-muted tabular-nums">
            Paid {formatINR(order.total, true)} via {order.paymentSummary}
          </p>
        </div>

        <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
          <h2 className="font-title text-title-sm md:text-title-md text-light-on-surface">Items in this shipment</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm md:gap-gutter-md">
            {order.items.map((item) => {
              const prod = getProduct(item.productId);
              return (
                <button
                  key={item.productId}
                  type="button"
                  onClick={() => navigate('product', { productId: prod.id })}
                  className="md:border md:border-light-outline md:rounded-sm md:p-3 flex items-center gap-3 text-left hover:bg-light-surface-subtle cursor-pointer"
                >
                  <div className="w-12 h-12 md:w-14 md:h-14 bg-light-surface-subtle p-1 shrink-0">
                    <ProductImage src={prod.image} alt={prod.shortTitle} />
                  </div>
                  <span className="text-body-sm text-light-on-surface line-clamp-2">
                    {prod.shortTitle}
                    {item.quantity > 1 ? ` (×${item.quantity})` : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-sm md:gap-gutter-md pt-gutter-xs md:pt-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center justify-center rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg px-6 py-2.5 shadow-sm transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            Continue shopping
          </button>
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="inline-flex items-center justify-center rounded-md bg-light-surface border border-light-outline-strong text-light-on-surface font-label text-label-md px-5 py-2 hover:bg-light-surface-subtle transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            Review or edit your order
          </button>
        </div>
      </section>
    </main>
  );
}
