import React, { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Trash2, ShoppingBag, Minus, Plus } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatINR } from '@/utils/format';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import { useOverlayBehavior } from '@/hooks/useOverlayBehavior';
import './CartDrawer.css';

const FREE_SHIPPING_THRESHOLD = 2999;

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const closeDrawer = useCallback(() => setCartDrawerOpen(false), [setCartDrawerOpen]);
  useOverlayBehavior(isCartDrawerOpen, closeDrawer);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <>
          <motion.div
            className="gg-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATION.dropdown }}
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <motion.aside
            className="gg-drawer glass-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: MOTION_DURATION.drawer, ease: MOTION_EASE.precision }}
          >
            <div className="gg-drawer__head">
              <h2 className="gg-drawer__title">Shopping Bag ({cartCount})</h2>
              <button
                type="button"
                className="gg-icon-btn"
                onClick={closeDrawer}
                aria-label="Close shopping bag"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {cart.length > 0 && (
              <div className={`gg-drawer__shipping ${remaining === 0 ? 'gg-drawer__shipping--unlocked' : ''}`}>
                {remaining === 0 ? (
                  <span>You have unlocked complimentary standard shipping.</span>
                ) : (
                  <span>
                    Add <strong>{formatINR(remaining)}</strong> more for complimentary
                    shipping.
                  </span>
                )}
                <div className="gg-drawer__progress">
                  <div
                    className="gg-drawer__progress-bar"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="gg-drawer__body">
              {cart.length === 0 ? (
                <motion.div
                  className="gg-drawer__empty"
                  initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
                  animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                  transition={{ duration: MOTION_DURATION.card }}
                >
                  <ShoppingBag size={36} strokeWidth={1.3} aria-hidden="true" />
                  <p>Your GirlGlow bag is currently empty.</p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      closeDrawer();
                      navigate('/new-arrivals');
                    }}
                  >
                    Explore New Arrivals
                  </button>
                </motion.div>
              ) : (
                <AnimatePresence initial={false}>
                  {cart.map((item) => (
                    <motion.div
                      key={item.key}
                      layout={!prefersReducedMotion}
                      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
                      animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
                      transition={{ duration: MOTION_DURATION.button, ease: MOTION_EASE.editorial }}
                      className="gg-drawer-item"
                    >
                      <Link
                        to={`/product/${item.productId}`}
                        className="gg-drawer-item__img-wrap"
                        onClick={closeDrawer}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="gg-drawer-item__img"
                          style={
                            item.category === 'accessories'
                              ? { objectFit: 'contain', objectPosition: 'center' }
                              : undefined
                          }
                        />
                      </Link>

                      <div className="gg-drawer-item__info">
                        <div className="gg-drawer-item__top">
                          <Link
                            to={`/product/${item.productId}`}
                            className="gg-drawer-item__name"
                            onClick={closeDrawer}
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${item.name}`}
                            style={{ color: 'var(--color-grey)', padding: '4px' }}
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>

                        <span className="gg-drawer-item__meta">
                          Size: {item.size} · Colour: {item.colour}
                        </span>

                        <div className="gg-drawer-item__bottom">
                          <div className="gg-qty">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} aria-hidden="true" />
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} aria-hidden="true" />
                            </button>
                          </div>

                          <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {cart.length > 0 && (
              <div className="gg-drawer__foot">
                <div className="gg-drawer__subtotal">
                  <span>Bag Subtotal</span>
                  <strong>{formatINR(cartSubtotal)}</strong>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-grey)' }}>
                  Apply code <strong>GLOW10</strong> at checkout for 10% off qualifying orders.
                </p>
                <div className="gg-drawer__actions">
                  <Link to="/cart" className="btn-secondary" onClick={closeDrawer}>
                    View Bag
                  </Link>
                  <Link to="/checkout" className="btn-primary" onClick={closeDrawer}>
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
