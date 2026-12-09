import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { PRODUCTS } from '@/data/products';
import { formatINR } from '@/utils/format';
import { SeoHead } from '@/components/Seo/SeoHead';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';

export const WishlistPage: React.FC = () => {
  const { wishlist, toggleWishlist, moveWishlistToCart } = useStore();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const items = useMemo(
    () =>
      wishlist
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [wishlist]
  );

  return (
    <div>
      <SeoHead
        title="Wishlist | GirlGlow"
        description="View your saved GirlGlow pieces and move them seamlessly to your shopping bag."
      />
      <section className="gg-page-header gg-surface-lavender-blush">
        <div className="container">
          <span className="editorial-eyebrow">Saved Pieces</span>
          <h1 className="gg-page-header__title">Your Wishlist</h1>
          <p className="gg-page-header__sub">
            Curate silhouettes you love and move them to your shopping bag whenever you are ready.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {items.length === 0 ? (
            <motion.div
              className="gg-empty-state"
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
            >
              <Heart size={42} strokeWidth={1.3} color="var(--color-walnut)" aria-hidden="true" />
              <h2>Your wishlist is waiting for your story</h2>
              <p>
                Tap the heart icon on any garment or accessory to keep your favourite pieces in one place.
              </p>
              <Link to="/new-arrivals" className="btn-primary">
                Explore New Arrivals
              </Link>
            </motion.div>
          ) : (
            <div className="gg-grid">
              <AnimatePresence>
                {items.map((product) => (
                  <motion.article
                    key={product.id}
                    layout={!prefersReducedMotion}
                    initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
                    animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
                    className="gg-card"
                  >
                    <div className="gg-card__media">
                      <Link to={`/product/${product.id}`}>
                        <img
                          src={product.image}
                          alt={product.name}
                          className={`gg-card__img ${
                            product.category === 'accessories' ? 'gg-card__img--contain' : ''
                          }`}
                        />
                      </Link>
                    </div>
                    <div className="gg-card__body">
                      <span className="gg-card__sub">{product.subcategory}</span>
                      <Link to={`/product/${product.id}`} className="gg-card__title">
                        {product.name}
                      </Link>
                      <div className="gg-card__pricing">
                        <span className="gg-card__price">{formatINR(product.sellingPrice)}</span>
                        {product.discountPercentage > 0 && (
                          <span className="gg-card__mrp">
                            {formatINR(product.originalPrice)}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                        <button
                          type="button"
                          className="btn-primary"
                          style={{
                            flex: 1,
                            minHeight: '40px',
                            padding: '8px 12px',
                            fontSize: '0.72rem',
                          }}
                          onClick={() => moveWishlistToCart(product)}
                          disabled={!product.inStock}
                        >
                          <ShoppingBag size={14} aria-hidden="true" />
                          <span>{product.inStock ? 'Move to Bag' : 'Out of Stock'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ minHeight: '40px', padding: '8px 12px' }}
                          onClick={() => toggleWishlist(product.id, product.name)}
                          aria-label={`Remove ${product.name} from wishlist`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
