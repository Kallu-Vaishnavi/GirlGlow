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
            <Route path="/new-arrivals" element={<CategoryPage mode="new-arrivals" />} />
            <Route path="/category/:slug" element={<CategoryPage mode="category" />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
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
