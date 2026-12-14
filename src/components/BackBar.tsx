import { PageView, useStore } from '../store/StoreContext';

const VIEW_LABELS: Record<PageView, string> = {
  home: 'Home',
  search: 'Search Results',
  product: 'Product Details',
  cart: 'Shopping Cart',
  checkout: 'Checkout & Purchase Form',
  'order-confirmed': 'Order Confirmed',
  orders: 'Your Orders',
  signin: 'Sign In',
  signup: 'Create Account',
  admin: 'Admin Dashboard',
};

export function BackBar() {
  const { view, goBack, navigate } = useStore();

  if (view === 'home') return null;

  return (
    <div className="bg-light-surface border-b border-light-outline">
      <div className="max-w-[1500px] mx-auto px-gutter-md md:px-page-margin py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-1 rounded-md border border-light-outline-strong bg-light-surface-tint hover:bg-light-surface-subtle text-light-on-surface font-label text-label-sm px-3 py-1 transition-colors duration-state-change cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              arrow_back
            </span>
            <span>Back</span>
          </button>
          <span className="text-body-sm text-light-on-surface-muted truncate">
            {VIEW_LABELS[view]}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-1 text-body-sm text-link-teal hover:text-link-hover hover:underline cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            home
          </span>
          <span>Home</span>
        </button>
      </div>
    </div>
  );
}
