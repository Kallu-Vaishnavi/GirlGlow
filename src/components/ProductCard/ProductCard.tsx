import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { Product } from '@/types';
import { formatINR } from '@/utils/format';
import { useStore } from '@/context/StoreContext';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import { cardEntrance } from '@/motion/variants';
import { useIsMobileViewport } from '@/hooks/useOverlayBehavior';
import { ImageWithFade } from '@/components/Motion/ImageWithFade';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { isInWishlist, toggleWishlist, setQuickViewProduct, addToCart } = useStore();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isMobile = useIsMobileViewport(768);
  const wishlisted = isInWishlist(product.id);
  const isAccessory = product.category === 'accessories';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes.length > 0 ? product.sizes[0] : 'One Size';
    const defaultColour = product.colours[0]?.name || 'Signature';
    addToCart(product, defaultSize, defaultColour, 1, true);
  };

  return (
    <motion.article
      className="gg-card"
      variants={cardEntrance(index, isMobile)}
      initial={prefersReducedMotion ? undefined : 'hidden'}
      whileInView={prefersReducedMotion ? undefined : 'visible'}
      viewport={{ once: true, amount: 0.08 }}
    >
      <div className="gg-card__media">
        <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}>
          <ImageWithFade
            src={product.image}
            alt={`${product.name} — ${product.subcategory}`}
            fallbackLabel={product.name}
            loading="lazy"
            decoding="async"
            className={`gg-card__img ${isAccessory ? 'gg-card__img--contain' : ''}`}
          />
        </Link>

        <div className="gg-card__badges">
          {product.newArrival && <span className="gg-badge gg-badge--new">New</span>}
          {!product.newArrival && product.bestSeller && (
            <span className="gg-badge gg-badge--bestseller">Bestseller</span>
          )}
          {product.discountPercentage > 0 && (
            <span className="gg-badge gg-badge--discount">
              {product.discountPercentage}% Off
            </span>
          )}
        </div>

        <button
          type="button"
          className={`gg-card__wishlist glass-floating ${wishlisted ? 'gg-card__wishlist--active' : ''}`}
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
        >
          <motion.span
            key={wishlisted ? 'filled' : 'outline'}
            initial={prefersReducedMotion ? undefined : { scale: 0.84 }}
            animate={prefersReducedMotion ? undefined : { scale: 1 }}
            transition={{ duration: MOTION_DURATION.icon, ease: MOTION_EASE.precision }}
            style={{ display: 'inline-flex' }}
          >
            <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
          </motion.span>
        </button>

        <div className="gg-card__quick-bar">
          <button
            type="button"
            className="gg-card__quick-btn"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
          >
            <Eye size={14} aria-hidden="true" />
            <span>Quick View</span>
          </button>
          {product.inStock && (
            <button
              type="button"
              className="gg-card__quick-btn"
              onClick={handleQuickAdd}
              aria-label={`Quick add ${product.name} to bag`}
            >
              <ShoppingBag size={14} aria-hidden="true" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>

      <div className="gg-card__body">
        <span className="gg-card__sub">{product.subcategory}</span>
        <Link to={`/product/${product.id}`} className="gg-card__title">
          {product.name}
        </Link>

        {product.colours.length > 0 && (
          <div className="gg-card__swatches" aria-label="Available colours">
            {product.colours.slice(0, 4).map((c) => (
              <span
                key={c.name}
                className="gg-card__swatch"
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        )}

        {product.imageIsRepresentative && (
          <span className="gg-card__rep-note">Representative studio view</span>
        )}

        <div className="gg-card__pricing">
          <span className="gg-card__price">{formatINR(product.sellingPrice)}</span>
          {product.discountPercentage > 0 && (
            <>
              <span className="gg-card__mrp">{formatINR(product.originalPrice)}</span>
              <span className="gg-card__off">{product.discountPercentage}% OFF</span>
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
};
