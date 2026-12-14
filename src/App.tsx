import { StoreProvider, useStore } from './store/StoreContext';
import { Header } from './components/Header';
import { BackBar } from './components/BackBar';
import { Footer } from './components/Footer';
import { Modals } from './components/Modals';
import { HomePage } from './pages/HomePage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmedPage } from './pages/OrderConfirmedPage';
import { AuthPage } from './pages/AuthPage';
import { OrdersPage } from './pages/OrdersPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function StorefrontShell() {
  const { view } = useStore();

  if (view === 'admin') {
    return (
      <>
        <AdminDashboardPage />
        <Modals />
      </>
    );
  }

  if (view === 'signin' || view === 'signup') {
    return (
      <>
        <AuthPage />
        <Modals />
      </>
    );
  }

  if (view === 'checkout') {
    return (
      <>
        <CheckoutPage />
        <Modals />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-canvas text-light-on-surface font-body">
      <Header />
      <BackBar />
      {view === 'home' && <HomePage />}
      {view === 'search' && <SearchResultsPage />}
      {view === 'product' && <ProductDetailPage />}
      {view === 'cart' && <CartPage />}
      {view === 'order-confirmed' && <OrderConfirmedPage />}
      {view === 'orders' && <OrdersPage />}
      <Footer compact={view === 'order-confirmed'} />
      <Modals />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StorefrontShell />
    </StoreProvider>
  );
}
