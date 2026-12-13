import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Scale, X, ArrowRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import './CompareBar.css';

export const CompareBar: React.FC = () => {
  const { products, compareIds, clearCompare } = useStore();
  const { pathname } = useLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const isDiscoveryRoute =
    pathname === '/' ||
    pathname === '/shop' ||
    pathname === '/new-arrivals' ||
    pathname.startsWith('/category/') ||
    pathname === '/search' ||
    pathname === '/wishlist' ||
    pathname.startsWith('/product/');

  const compared = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <AnimatePresence>
      {isDiscoveryRoute && compared.length > 0 && (
        <motion.div
          className="gg-compare-bar glass-floating"
          role="region"
          aria-label="Product comparison tray"
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
          animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
          transition={{ duration: MOTION_DURATION.dropdown, ease: MOTION_EASE.precision }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <Scale size={17} color="var(--color-deep-lavender)" aria-hidden="true" />
            <div className="gg-compare-bar__thumbs">
              {compared.map((item) => (
                <img
                  key={item.id}
                  src={item.image}
                  alt={item.name}
                  className="gg-compare-bar__thumb"
                />
              ))}
            </div>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {compared.length} / 4
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Link
              to="/compare"
              className="btn-primary"
              style={{ minHeight: '36px', padding: '6px 14px', fontSize: '0.7rem' }}
            >
              <span>Compare</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="gg-icon-btn"
              style={{ width: '34px', height: '34px' }}
              onClick={clearCompare}
              aria-label="Clear comparison tray"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
