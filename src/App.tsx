import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { StoreProvider } from '@/context/StoreContext';
import { Header } from '@/components/Header/Header';
import { Footer } from '@/components/Footer/Footer';
import { MobileTabBar } from '@/components/Navigation/MobileTabBar';
import { IntroSplash } from '@/components/IntroSplash/IntroSplash';
import { CartDrawer } from '@/components/CartDrawer/CartDrawer';
import { QuickViewModal } from '@/components/QuickViewModal/QuickViewModal';
import { SearchOverlay } from '@/components/Search/SearchOverlay';
import { CompareBar } from '@/components/CompareBar/CompareBar';
import { Toast } from '@/components/Toast/Toast';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { ProductSkeletonGrid } from '@/components/Motion/ProductSkeleton';
import { pageTransitionVariants } from '@/motion/variants';
import { HomePage } from '@/pages/Home/HomePage';

const CategoryPage = lazy(() =>
  import('@/pages/Category/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const ProductDetailsPage = lazy(() =>
  import('@/pages/ProductDetails/ProductDetailsPage').then((m) => ({
    default: m.ProductDetailsPage,
  }))
);
const SearchPage = lazy(() =>
  import('@/pages/Search/SearchPage').then((m) => ({ default: m.SearchPage }))
);
const WishlistPage = lazy(() =>
  import('@/pages/Wishlist/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const CartPage = lazy(() =>
  import('@/pages/Cart/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('@/pages/Checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const AccountPage = lazy(() =>
  import('@/pages/Account/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const OrdersPage = lazy(() =>
  import('@/pages/Orders/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const AdminPage = lazy(() =>
  import('@/pages/Admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const AdminLoginPage = lazy(() =>
  import('@/pages/Admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AuthPage = lazy(() =>
  import('@/pages/Auth/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const ComparePage = lazy(() =>
  import('@/pages/Compare/ComparePage').then((m) => ({ default: m.ComparePage }))
);
const OrderSuccessPage = lazy(() =>
  import('@/pages/OrderSuccess/OrderSuccessPage').then((m) => ({ default: m.OrderSuccessPage }))
);
const OrderDetailsPage = lazy(() =>
  import('@/pages/Orders/OrderDetailsPage').then((m) => ({ default: m.OrderDetailsPage }))
);
const TrackOrderPage = lazy(() =>
  import('@/pages/TrackOrder/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFound/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const variants = pageTransitionVariants(prefersReducedMotion);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <Suspense
          fallback={
            <div className="container section-pad">
              <ProductSkeletonGrid count={8} />
            </div>
          }
        >
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<CategoryPage mode="all" />} />
            <Route path="/new-arrivals" element={<CategoryPage mode="new-arrivals" />} />
            <Route path="/category/:slug" element={<CategoryPage mode="category" />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/track-order/:orderId" element={<TrackOrderPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/account/orders/:orderId" element={<OrderDetailsPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/forgot-password" element={<AuthPage mode="forgot-password" />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <IntroSplash />
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />
            <main style={{ flex: 1 }}>
              <ErrorBoundary>
                <AnimatedRoutes />
              </ErrorBoundary>
            </main>
            <Footer />
          </div>
          <MobileTabBar />
          <CompareBar />
          <CartDrawer />
          <QuickViewModal />
          <SearchOverlay />
          <Toast />
        </BrowserRouter>
      </StoreProvider>
    </MotionConfig>
  );
};

export default App;
