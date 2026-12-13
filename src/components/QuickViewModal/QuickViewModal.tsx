import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Heart, ShoppingBag, ArrowRight, Scale } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatINR } from '@/utils/format';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import { modalPanelVariants } from '@/motion/variants';
import { useOverlayBehavior } from '@/hooks/useOverlayBehavior';
import './QuickViewModal.css';

export const QuickViewModal: React.FC = () => {
  const {
    products,
    compareIds,
    toggleCompare,
    quickViewProduct: rawQuickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();
  const quickViewProduct = rawQuickViewProduct
    ? products.find((p) => p.id === rawQuickViewProduct.id) || rawQuickViewProduct
    : null;
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColour, setSelectedColour] = useState<string>('');
  const [sizeError, setSizeError] = useState(false);

  const closeModal = useCallback(() => setQuickViewProduct(null), [setQuickViewProduct]);
  useOverlayBehavior(Boolean(quickViewProduct), closeModal);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes.length === 1 ? quickViewProduct.sizes[0] : '');
      setSelectedColour(quickViewProduct.colours[0]?.name || 'Signature');
      setSizeError(false);
    }
  }, [quickViewProduct]);

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <motion.div
          className="gg-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.dropdown, ease: MOTION_EASE.standard }}
          onClick={closeModal}
        >
          <motion.div
            className="gg-modal glass-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${quickViewProduct.name}`}
            variants={prefersReducedMotion ? undefined : modalPanelVariants}
            initial={prefersReducedMotion ? undefined : 'hidden'}
            animate={prefersReducedMotion ? undefined : 'visible'}
            exit={prefersReducedMotion ? undefined : 'exit'}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gg-modal__close"
              onClick={closeModal}
              aria-label="Close quick view"
            >
              <X size={18} aria-hidden="true" />
            </button>

            <motion.div
              className="gg-modal__media"
              initial={prefersReducedMotion ? undefined : { opacity: 0 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1 }}
              transition={{ duration: MOTION_DURATION.card, delay: 0.04 }}
            >
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
                className={quickViewProduct.category === 'accessories' ? 'contain' : ''}
              />
            </motion.div>

            <motion.div
              className="gg-modal__body"
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.card, delay: 0.1, ease: MOTION_EASE.editorial }}
            >
              <span className="editorial-eyebrow">{quickViewProduct.subcategory}</span>
              <h2 className="gg-modal__title">{quickViewProduct.name}</h2>

              <div className="gg-modal__prices">
                <span className="gg-modal__price">{formatINR(quickViewProduct.sellingPrice)}</span>
                {quickViewProduct.discountPercentage > 0 && (
                  <>
                    <span className="gg-modal__mrp">
                      {formatINR(quickViewProduct.originalPrice)}
                    </span>
                    <span className="gg-card__off">
                      {quickViewProduct.discountPercentage}% OFF
                    </span>
                  </>
                )}
              </div>

              <p className="gg-modal__desc">{quickViewProduct.description}</p>

              {quickViewProduct.colours.length > 0 && (
                <div>
                  <p style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '8px' }}>
                    Colour: {selectedColour}
                  </p>
                  <div className="gg-colour-pills">
                    {quickViewProduct.colours.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        className={`gg-colour-pill ${
                          selectedColour === c.name ? 'gg-colour-pill--active' : ''
                        }`}
                        onClick={() => setSelectedColour(c.name)}
                      >
                        <span className="gg-colour-dot" style={{ backgroundColor: c.hex }} />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quickViewProduct.sizes.length > 0 && (
                <div>
                  <p style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '8px' }}>
                    Select Size
                  </p>
                  <div className="gg-size-pills">
                    {quickViewProduct.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        className={`gg-size-pill ${
                          selectedSize === size ? 'gg-size-pill--active' : ''
                        }`}
                        onClick={() => {
                          setSelectedSize(size);
                          setSizeError(false);
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  {sizeError && (
                    <p style={{ color: 'var(--color-error)', fontSize: '0.78rem', marginTop: '6px' }}>
                      Please choose a size before adding to bag.
                    </p>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', marginTop: 'auto', paddingTop: '8px' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1 }}
                  disabled={!quickViewProduct.inStock}
                  onClick={() => {
                    const requiresSize =
                      quickViewProduct.sizes.length > 0 &&
                      quickViewProduct.sizes[0] !== 'One Size';
                    if (requiresSize && !selectedSize) {
                      setSizeError(true);
                      return;
                    }
                    addToCart(
                      quickViewProduct,
                      selectedSize || quickViewProduct.sizes[0] || 'One Size',
                      selectedColour,
                      1,
                      true
                    );
                    closeModal();
                  }}
                >
                  <ShoppingBag size={16} aria-hidden="true" />
                  <span>{quickViewProduct.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  style={{ paddingInline: '16px' }}
                  onClick={() => toggleWishlist(quickViewProduct.id, quickViewProduct.name)}
                  aria-label="Toggle wishlist"
                >
                  <Heart
                    size={16}
                    fill={isInWishlist(quickViewProduct.id) ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  className={`btn-secondary ${compareIds.includes(quickViewProduct.id) ? 'glass-lavender' : ''}`}
                  style={{ paddingInline: '14px' }}
                  onClick={() => toggleCompare(quickViewProduct)}
                  aria-label="Compare piece"
                  title="Compare"
                >
                  <Scale size={16} aria-hidden="true" />
                </button>
              </div>

              <Link
                to={`/product/${quickViewProduct.id}`}
                onClick={closeModal}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'var(--color-walnut)',
                  marginTop: '4px',
                }}
              >
                <span>View Full Product Details</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
