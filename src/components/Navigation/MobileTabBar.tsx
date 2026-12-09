import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Home, Search, Sparkles, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import './MobileTabBar.css';

export const MobileTabBar: React.FC = () => {
  const { pathname } = useLocation();
  const { cartCount, wishlist, setCartDrawerOpen, setSearchOpen } = useStore();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const isHome = pathname === '/';
  const isExplore = pathname === '/new-arrivals' || pathname.startsWith('/category/');
  const isWishlist = pathname === '/wishlist';

  const pillTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: MOTION_DURATION.dropdown, ease: MOTION_EASE.precision };

  return (
    <nav className="gg-mobile-tabbar glass-floating" aria-label="Quick mobile navigation">
      <Link
        to="/"
        className={`gg-mobile-tab ${isHome ? 'gg-mobile-tab--active' : ''}`}
      >
        {isHome && (
          <motion.span
            layoutId="mobileTabActivePill"
            className="gg-mobile-tab__pill"
            transition={pillTransition}
          />
        )}
        <Home size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>Home</span>
      </Link>

      <button
        type="button"
        className="gg-mobile-tab"
        onClick={() => setSearchOpen(true)}
        aria-label="Open search"
      >
        <Search size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>Search</span>
      </button>

      <Link
        to="/new-arrivals"
        className={`gg-mobile-tab ${isExplore ? 'gg-mobile-tab--active' : ''}`}
      >
        {isExplore && (
          <motion.span
            layoutId="mobileTabActivePill"
            className="gg-mobile-tab__pill"
            transition={pillTransition}
          />
        )}
        <Sparkles size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>Explore</span>
      </Link>

      <Link
        to="/wishlist"
        className={`gg-mobile-tab ${isWishlist ? 'gg-mobile-tab--active' : ''}`}
      >
        {isWishlist && (
          <motion.span
            layoutId="mobileTabActivePill"
            className="gg-mobile-tab__pill"
            transition={pillTransition}
          />
        )}
        <Heart size={18} strokeWidth={1.75} aria-hidden="true" />
        {wishlist.length > 0 && (
          <span className="gg-mobile-tab__badge">{wishlist.length}</span>
        )}
        <span>Saved</span>
      </Link>

      <button
        type="button"
        className="gg-mobile-tab"
        onClick={() => setCartDrawerOpen(true)}
        aria-label={`Open shopping bag (${cartCount})`}
      >
        <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
        {cartCount > 0 && <span className="gg-mobile-tab__badge">{cartCount}</span>}
        <span>Bag</span>
      </button>
    </nav>
  );
};
