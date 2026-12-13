import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'framer-motion';
import {
  Menu,
  X,
  Search,
  Heart,
  User,
  ShoppingBag,
  ChevronRight,
  LayoutDashboard,
  Truck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { CategorySlug } from '@/types';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import { dropdownVariants } from '@/motion/variants';
import { useOverlayBehavior } from '@/hooks/useOverlayBehavior';
import './Header.css';

const NAV_LINKS: Array<{ label: string; to: string; categorySlug?: CategorySlug }> = [
  { label: 'Home', to: '/' },
  { label: 'New Arrivals', to: '/new-arrivals' },
  { label: 'Western Wear', to: '/category/western-wear', categorySlug: 'western-wear' },
  { label: 'Ethnic Wear', to: '/category/ethnic-wear', categorySlug: 'ethnic-wear' },
  { label: 'Dresses', to: '/category/dresses', categorySlug: 'dresses' },
  { label: 'Tops', to: '/category/tops', categorySlug: 'tops' },
  { label: 'Denim', to: '/category/denim', categorySlug: 'denim' },
  { label: 'Accessories', to: '/category/accessories', categorySlug: 'accessories' },
];

export const Header: React.FC = () => {
  const { categories, cartCount, wishlist, user, setCartDrawerOpen, setSearchOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMegaSlug, setActiveMegaSlug] = useState<CategorySlug | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const location = useLocation();

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  useOverlayBehavior(mobileMenuOpen, closeMobileMenu);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveMegaSlug(null);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!activeMegaSlug) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMegaSlug(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMegaSlug]);

  const activeCategory = activeMegaSlug
    ? categories.find((c) => c.slug === activeMegaSlug)
    : null;

  return (
    <>
      <motion.header
        className={`gg-header ${scrolled ? 'gg-header--scrolled glass-elevated' : ''}`}
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
        animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
        onMouseLeave={() => setActiveMegaSlug(null)}
      >
        <div className="gg-announcement">
          Complimentary express shipping over ₹2,999 · Use code GLOW10 for 10% off
        </div>

        <div className="container gg-header__inner">
          <div className="gg-header__left">
            <button
              type="button"
              className="gg-header__menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileMenuOpen ? (
                  <motion.span
                    key="close-icon"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: MOTION_DURATION.micro }}
                    style={{ display: 'inline-flex' }}
                  >
                    <X size={22} aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu-icon"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: MOTION_DURATION.micro }}
                    style={{ display: 'inline-flex' }}
                  >
                    <Menu size={22} aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <Link to="/" className="gg-header__logo" aria-label="GirlGlow Home">
              <span className="gg-header__logo-word">GIRLGLOW</span>
              <span className="gg-header__logo-sub">Wear Your Own Story</span>
            </Link>
          </div>

          <nav className="gg-nav" aria-label="Primary categories">
            {NAV_LINKS.map((item) => {
              const isCurrent =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onMouseEnter={() => setActiveMegaSlug(item.categorySlug ?? null)}
                  onFocus={() => setActiveMegaSlug(item.categorySlug ?? null)}
                  className={`gg-nav__link ${isCurrent ? 'gg-nav__link--active' : ''}`}
                >
                  {item.label}
                  {isCurrent && (
                    <motion.span
                      layoutId="desktopNavUnderline"
                      className="gg-nav__active-bar"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { duration: MOTION_DURATION.dropdown, ease: MOTION_EASE.precision }
                      }
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="gg-header__actions">
            <button
              type="button"
              className="gg-icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search collection"
              title="Search"
            >
              <Search size={20} aria-hidden="true" />
            </button>

            <Link
              to="/wishlist"
              className="gg-icon-btn"
              aria-label={`Wishlist (${wishlist.length} items)`}
              title="Wishlist"
            >
              <Heart size={20} aria-hidden="true" />
              <AnimatePresence mode="popLayout">
                {wishlist.length > 0 && (
                  <motion.span
                    key={wishlist.length}
                    className="gg-icon-btn__badge"
                    initial={prefersReducedMotion ? undefined : { scale: 0.75, opacity: 0 }}
                    animate={prefersReducedMotion ? undefined : { scale: 1, opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { scale: 0.75, opacity: 0 }}
                    transition={{ duration: MOTION_DURATION.icon, ease: MOTION_EASE.precision }}
                  >
                    {wishlist.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <Link
              to={user.loggedIn ? '/account' : '/login'}
              className="gg-icon-btn gg-header__account-desktop"
              aria-label={user.loggedIn ? 'My Account' : 'Sign In'}
              title={user.loggedIn ? 'My Account' : 'Sign In'}
            >
              <User size={20} aria-hidden="true" />
            </Link>

            <button
              type="button"
              className="gg-icon-btn"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Shopping bag (${cartCount} items)`}
              title="Shopping Bag"
            >
              <ShoppingBag size={20} aria-hidden="true" />
              <AnimatePresence mode="popLayout">
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    className="gg-icon-btn__badge"
                    initial={prefersReducedMotion ? undefined : { scale: 0.75, opacity: 0 }}
                    animate={prefersReducedMotion ? undefined : { scale: 1, opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { scale: 0.75, opacity: 0 }}
                    transition={{ duration: MOTION_DURATION.icon, ease: MOTION_EASE.precision }}
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: '2px',
              background:
                'linear-gradient(90deg, var(--color-deep-lavender), var(--color-dusty-rose), var(--color-eucalyptus))',
              transformOrigin: '0% 50%',
              scaleX: scrollYProgress,
              opacity: scrolled ? 0.85 : 0,
              transition: 'opacity 200ms ease',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Desktop Editorial Mega Menu */}
        <AnimatePresence>
          {activeCategory && (
            <motion.div
              className="gg-megamenu glass-translucent"
              variants={dropdownVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="container gg-megamenu__grid">
                <div>
                  <span className="editorial-eyebrow">{activeCategory.tagline}</span>
                  <h3
                    className="editorial-heading"
                    style={{ fontSize: '1.85rem', marginTop: '6px' }}
                  >
                    {activeCategory.name}
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--color-grey)', marginTop: '8px' }}>
                    {activeCategory.description}
                  </p>
                  <Link
                    to={`/category/${activeCategory.slug}`}
                    className="btn-secondary"
                    style={{ marginTop: '14px', minHeight: '38px', padding: '8px 18px' }}
                    onClick={() => setActiveMegaSlug(null)}
                  >
                    View All {activeCategory.name}
                  </Link>
                </div>

                <div>
                  <span className="editorial-eyebrow" style={{ display: 'block', marginBottom: '10px' }}>
                    Curated Silhouettes
                  </span>
                  <div className="gg-megamenu__subs">
                    {activeCategory.subcategories.map((sub, idx) => (
                      <motion.div
                        key={sub}
                        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                        animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                        transition={{
                          duration: MOTION_DURATION.micro,
                          delay: idx * 0.025,
                          ease: MOTION_EASE.editorial,
                        }}
                      >
                        <Link
                          to={`/category/${activeCategory.slug}?sub=${encodeURIComponent(sub)}`}
                          className="gg-megamenu__sublink"
                          onClick={() => setActiveMegaSlug(null)}
                        >
                          {sub}
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <Link
                  to={`/category/${activeCategory.slug}`}
                  className="gg-megamenu__preview"
                  onClick={() => setActiveMegaSlug(null)}
                >
                  <img src={activeCategory.cardImage} alt={activeCategory.name} />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              className="gg-mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_DURATION.dropdown }}
              onClick={closeMobileMenu}
              aria-hidden="true"
            />
            <motion.aside
              className="gg-mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: MOTION_DURATION.drawer, ease: MOTION_EASE.precision }}
            >
              <div className="gg-mobile-drawer__head">
                <span className="gg-header__logo-word">GIRLGLOW</span>
                <button
                  type="button"
                  className="gg-icon-btn"
                  onClick={closeMobileMenu}
                  aria-label="Close navigation menu"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              <nav className="gg-mobile-drawer__nav" aria-label="Mobile categories">
                {NAV_LINKS.map((item, idx) => (
                  <motion.div
                    key={item.to}
                    initial={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                    animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
                    transition={{
                      duration: MOTION_DURATION.button,
                      delay: 0.05 + idx * 0.028,
                      ease: MOTION_EASE.editorial,
                    }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `gg-mobile-drawer__link ${
                          isActive ? 'gg-mobile-drawer__link--active' : ''
                        }`
                      }
                    >
                      <span>{item.label}</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              <div className="gg-mobile-drawer__foot">
                <Link to="/search" className="gg-mobile-drawer__utility">
                  <Search size={18} aria-hidden="true" />
                  <span>Search Catalogue</span>
                </Link>
                <Link to={user.loggedIn ? '/account' : '/login'} className="gg-mobile-drawer__utility">
                  <User size={18} aria-hidden="true" />
                  <span>{user.loggedIn ? 'My Account & Orders' : 'Sign In / Create Account'}</span>
                </Link>
                <Link to="/wishlist" className="gg-mobile-drawer__utility">
                  <Heart size={18} aria-hidden="true" />
                  <span>Wishlist ({wishlist.length})</span>
                </Link>
                <Link to="/cart" className="gg-mobile-drawer__utility">
                  <ShoppingBag size={18} aria-hidden="true" />
                  <span>Shopping Bag ({cartCount})</span>
                </Link>
                <Link to="/shop" className="gg-mobile-drawer__utility">
                  <ShoppingBag size={18} aria-hidden="true" />
                  <span>Shop All 300 Pieces</span>
                </Link>
                <Link to="/track-order" className="gg-mobile-drawer__utility">
                  <Truck size={18} aria-hidden="true" />
                  <span>Track Order</span>
                </Link>
                <Link to="/admin" className="gg-mobile-drawer__utility">
                  <LayoutDashboard size={18} aria-hidden="true" />
                  <span>Merchandising Overview</span>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
