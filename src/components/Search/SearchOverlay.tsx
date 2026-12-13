import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatINR } from '@/utils/format';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import { useOverlayBehavior } from '@/hooks/useOverlayBehavior';
import './SearchOverlay.css';

const SUGGESTIONS = [
  'Saree',
  'Anarkali',
  'Maxi Dress',
  'Blazer',
  'Straight-Fit Denim',
  'Shoulder Bag',
  'Lavender',
  'Blush',
  'Kurta Set',
];

export const SearchOverlay: React.FC = () => {
  const {
    products,
    recentSearches,
    recordSearch,
    clearSearches,
    isSearchOpen,
    setSearchOpen,
  } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const closeSearch = useCallback(() => setSearchOpen(false), [setSearchOpen]);
  useOverlayBehavior(isSearchOpen, closeSearch);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isSearchOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.filter((p) => p.featured).slice(0, 8);
    return products.filter((p) => {
      const colourMatch = p.colours.some((c) => c.name.toLowerCase().includes(q));
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.replace('-', ' ').includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.style.toLowerCase().includes(q) ||
        colourMatch
      );
    });
  }, [products, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) recordSearch(query.trim());
    closeSearch();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          className="gg-search-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.dropdown }}
          onClick={closeSearch}
        >
          <motion.div
            className="gg-search-panel glass-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Search GirlGlow catalogue"
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: -12, scale: 0.99 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: MOTION_DURATION.modal, ease: MOTION_EASE.precision }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}
            >
              <span className="editorial-eyebrow">Search Catalogue</span>
              <button
                type="button"
                className="gg-icon-btn"
                onClick={closeSearch}
                aria-label="Close search"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form className="gg-search-bar" onSubmit={handleSubmit}>
              <Search size={18} color="var(--color-grey)" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sarees, blazers, maxi dresses, denim, blush, walnut..."
                aria-label="Search products"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  style={{ padding: '4px', color: 'var(--color-grey)' }}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
              <button type="submit" className="btn-primary" style={{ minHeight: '36px', padding: '6px 14px' }}>
                Search
              </button>
            </form>

            {recentSearches.length > 0 && (
              <div
                className="gg-search-suggestions"
                aria-label="Recent searches"
                style={{ alignItems: 'center', marginTop: '12px' }}
              >
                <span style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-grey)' }}>
                  Recent:
                </span>
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="gg-chip glass-lavender"
                    onClick={() => setQuery(term)}
                  >
                    {term}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearSearches}
                  style={{ fontSize: '0.72rem', color: 'var(--color-deep-lavender)', fontWeight: 600, marginLeft: '4px' }}
                >
                  Clear History
                </button>
              </div>
            )}

            <div className="gg-search-suggestions" aria-label="Collection suggestions">
              {SUGGESTIONS.map((term, idx) => (
                <motion.button
                  key={term}
                  type="button"
                  className="gg-chip"
                  onClick={() => setQuery(term)}
                  initial={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                  animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                  transition={{
                    duration: MOTION_DURATION.micro,
                    delay: idx * 0.02,
                    ease: MOTION_EASE.editorial,
                  }}
                >
                  {term}
                </motion.button>
              ))}
            </div>

            {matches.length === 0 ? (
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.card }}
                style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--color-grey)' }}
              >
                <p>No pieces found matching &ldquo;{query}&rdquo;.</p>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: '14px' }}
                  onClick={() => setQuery('')}
                >
                  Clear Search
                </button>
              </motion.div>
            ) : (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '18px',
                  }}
                >
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                    {query
                      ? `Showing ${Math.min(8, matches.length)} of ${matches.length} matching pieces`
                      : 'Curated Suggestions'}
                  </span>
                  {query && (
                    <Link
                      to={`/search?q=${encodeURIComponent(query.trim())}`}
                      onClick={closeSearch}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: 'var(--color-walnut)',
                      }}
                    >
                      <span>View all {matches.length}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                </div>

                <div className="gg-search-results">
                  {matches.slice(0, 8).map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
                      animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                      transition={{
                        duration: MOTION_DURATION.button,
                        delay: idx * 0.025,
                        ease: MOTION_EASE.editorial,
                      }}
                    >
                      <Link
                        to={`/product/${item.id}`}
                        className="gg-search-item"
                        onClick={closeSearch}
                      >
                        <img src={item.image} alt={item.name} loading="lazy" />
                        <div className="gg-search-item__info">
                          <span className="gg-search-item__name">{item.name}</span>
                          <span className="gg-search-item__price">
                            {formatINR(item.sellingPrice)}
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
