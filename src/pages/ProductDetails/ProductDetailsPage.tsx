import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Star,
  Heart,
  ShoppingBag,
  Check,
  Truck,
  RotateCcw,
  Sparkles,
  Minus,
  Plus,
  ChevronRight,
  Ruler,
  Scale,
  Maximize2,
  X,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatINR } from '@/utils/format';
import { ProductGrid } from '@/components/ProductGrid/ProductGrid';
import { SeoHead } from '@/components/Seo/SeoHead';
import { SizeGuideModal } from '@/components/Modal/SizeGuideModal';
import { Button } from '@/components/Buttons/Button';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import './ProductDetailsPage.css';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    products,
    categories,
    recentlyViewed,
    compareIds,
    recordRecentlyViewed,
    toggleCompare,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);
  const categoryInfo = useMemo(
    () => categories.find((c) => c.slug === product?.category),
    [categories, product]
  );

  const [activeImg, setActiveImg] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColour, setSelectedColour] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [sizeError, setSizeError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveImg(product.image);
      setSelectedSize(product.sizes.length === 1 ? product.sizes[0] : '');
      setSelectedColour(product.colours[0]?.name || 'Signature');
      setQuantity(1);
      setSizeError(false);
      setJustAdded(false);
      setLightboxOpen(false);
      setZoomed(false);
      recordRecentlyViewed(product.id);
    }
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [product?.id, prefersReducedMotion]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  const completeTheLook = useMemo(() => {
    if (!product) return [];
    const targetCat = product.category === 'accessories' ? 'dresses' : 'accessories';
    const secondaryCat = product.category === 'tops' ? 'denim' : 'western-wear';
    const picks = [
      ...products.filter((p) => p.category === targetCat && p.inStock).slice(0, 2),
      ...products.filter((p) => p.category === secondaryCat && p.inStock).slice(0, 2),
    ].filter((p) => p.id !== product.id);
    return picks.slice(0, 4);
  }, [products, product]);

  const recentlyViewedProducts = useMemo(() => {
    if (!product) return [];
    return recentlyViewed
      .filter((vid) => vid !== product.id)
      .map((vid) => products.find((p) => p.id === vid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [products, recentlyViewed, product]);

  if (!product) {
    return (
      <section className="section-pad">
        <div className="container gg-empty-state">
          <h1>Piece Not Found</h1>
          <p>The item you are looking for may have moved or is no longer in the catalogue.</p>
          <Link to="/" className="btn-primary">
            Return Home
          </Link>
        </div>
      </section>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const compared = compareIds.includes(product.id);
  const requiresSize = product.sizes.length > 0 && product.sizes[0] !== 'One Size';
  const gallery = product.gallery.length > 0 ? product.gallery : [product.image];
  const activeColourHex =
    product.colours.find((c) => c.name === selectedColour)?.hex ||
    product.colours[0]?.hex ||
    '#E9E1F2';

  const handleAdd = (buyNow = false) => {
    if (requiresSize && !selectedSize) {
      setSizeError(true);
      return;
    }
    addToCart(
      product,
      selectedSize || product.sizes[0] || 'One Size',
      selectedColour,
      quantity,
      !buyNow
    );
    if (buyNow) {
      navigate('/checkout');
    } else {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1400);
    }
  };

  return (
    <div>
      <SeoHead
        title={`${product.name} | GirlGlow`}
        description={product.description}
        ogType="product"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          sku: product.sku,
          category: categoryInfo?.name || product.category,
          description: product.description,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: product.sellingPrice,
            availability: product.inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        }}
      />
      <section style={{ paddingBlock: '16px', borderBottom: '1px solid var(--color-border)' }}>
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap',
            fontSize: '0.8rem',
            color: 'var(--color-grey)',
          }}
        >
          <Link to="/">Home</Link>
          <ChevronRight size={13} aria-hidden="true" />
          {categoryInfo && (
            <>
              <Link to={`/category/${categoryInfo.slug}`}>{categoryInfo.name}</Link>
              <ChevronRight size={13} aria-hidden="true" />
            </>
          )}
          <span style={{ color: 'var(--color-charcoal)' }}>{product.name}</span>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="gg-pdp">
            <motion.div
              className="gg-pdp__gallery"
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
            >
              <div
                className="gg-pdp__main-media"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${activeColourHex}26 0%, var(--color-porcelain-silk) 76%)`,
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeImg || product.image}
                    src={activeImg || product.image}
                    alt={product.name}
                    className={product.category === 'accessories' ? 'contain' : ''}
                    initial={prefersReducedMotion ? undefined : { opacity: 0.4 }}
                    animate={prefersReducedMotion ? undefined : { opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0.4 }}
                    transition={{ duration: MOTION_DURATION.hover, ease: MOTION_EASE.editorial }}
                  />
                </AnimatePresence>
                {product.imageIsRepresentative && (
                  <span className="gg-pdp__gallery-badge glass-floating">
                    Representative Studio View
                  </span>
                )}
                <button
                  type="button"
                  className="gg-card__wishlist glass-floating"
                  style={{ top: '14px', right: '14px' }}
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open full-screen gallery view"
                  title="Zoom & Fullscreen Gallery"
                >
                  <Maximize2 size={16} aria-hidden="true" />
                </button>
              </div>

              {gallery.length > 1 && (
                <div className="gg-pdp__thumbs">
                  {gallery.map((src, index) => (
                    <button
                      key={`${src}-${index}`}
                      type="button"
                      className={`gg-pdp__thumb ${
                        activeImg === src ? 'gg-pdp__thumb--active' : ''
                      }`}
                      onClick={() => setActiveImg(src)}
                      aria-label={`View image ${index + 1}`}
                    >
                      <img src={src} alt={`${product.name} view ${index + 1}`} />
                    </button>
                  ))}
                </div>
              )}

              {product.imageIsRepresentative && (
                <p style={{ fontSize: '0.78rem', color: 'var(--color-grey)', fontStyle: 'italic' }}>
                  Note: {product.imageNote || 'Representative studio photograph depicting this garment silhouette and tone.'}
                </p>
              )}
            </motion.div>

            <motion.div
              className="gg-pdp__info"
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.card, delay: 0.08, ease: MOTION_EASE.editorial }}
            >
              <span className="editorial-eyebrow">
                {categoryInfo?.name} · {product.subcategory} · SKU {product.sku}
              </span>
              <h1 className="gg-pdp__title">{product.name}</h1>

              <div className="gg-pdp__rating">
                <Star size={15} fill="var(--color-walnut)" color="var(--color-walnut)" aria-hidden="true" />
                <span>
                  <strong>{product.rating.toFixed(1)}</strong> ({product.reviewCount} ratings)
                </span>
                <span>·</span>
                <span style={{ color: product.inStock ? 'var(--color-success)' : 'var(--color-error)', fontWeight: 600 }}>
                  {product.inStock ? `In Stock (${product.stockCount} available)` : 'Currently Out of Stock'}
                </span>
              </div>

              <div className="gg-pdp__prices">
                <span className="gg-pdp__price">{formatINR(product.sellingPrice)}</span>
                {product.discountPercentage > 0 && (
                  <>
                    <span className="gg-pdp__mrp">{formatINR(product.originalPrice)}</span>
                    <span className="gg-badge gg-badge--discount">
                      {product.discountPercentage}% OFF
                    </span>
                  </>
                )}
              </div>

              <p style={{ color: 'var(--color-grey)', lineHeight: 1.7 }}>{product.description}</p>

              {product.colours.length > 0 && (
                <div>
                  <p style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '8px' }}>
                    Colour: {selectedColour}
                  </p>
                  <div className="gg-colour-pills">
                    {product.colours.map((c) => (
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

              {product.sizes.length > 0 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <p style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                      Select Size {requiresSize ? '*' : ''}
                    </p>
                    {requiresSize && (
                      <Button
                        type="button"
                        variant="text"
                        onClick={() => setSizeGuideOpen(true)}
                        style={{ minHeight: '30px', padding: '2px 8px', fontSize: '0.75rem' }}
                      >
                        <Ruler size={14} aria-hidden="true" />
                        <span>Size Guide</span>
                      </Button>
                    )}
                  </div>
                  <div className="gg-size-pills">
                    {product.sizes.map((size) => (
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
                    <motion.p
                      role="alert"
                      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                      animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                      style={{ color: 'var(--color-error)', fontSize: '0.82rem', marginTop: '6px', fontWeight: 600 }}
                    >
                      Please select a size before adding this piece to your bag.
                    </motion.p>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Quantity</span>
                <div className="gg-qty">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={quantity}
                      initial={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                      animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                      transition={{ duration: MOTION_DURATION.micro }}
                    >
                      {quantity}
                    </motion.span>
                  </AnimatePresence>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="gg-pdp__actions">
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1, minWidth: '170px' }}
                  disabled={!product.inStock}
                  onClick={() => handleAdd(false)}
                >
                  {justAdded ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={16} aria-hidden="true" />
                      <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, minWidth: '150px' }}
                  disabled={!product.inStock}
                  onClick={() => handleAdd(true)}
                >
                  Buy Now
                </button>

                <button
                  type="button"
                  className={`btn-secondary ${wishlisted ? 'glass-blush' : ''}`}
                  style={{ paddingInline: '16px' }}
                  onClick={() => toggleWishlist(product.id, product.name)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart
                    size={18}
                    fill={wishlisted ? 'currentColor' : 'none'}
                    color={wishlisted ? 'var(--color-rosewood)' : 'currentColor'}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  className={`btn-secondary ${compared ? 'glass-lavender' : ''}`}
                  style={{ paddingInline: '14px' }}
                  onClick={() => toggleCompare(product)}
                  aria-label={compared ? 'Remove from compare' : 'Add to compare'}
                  title={compared ? 'Compared' : 'Compare Piece'}
                >
                  <Scale size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="gg-pdp__meta-box">
                <div className="gg-pdp__meta-item">
                  <Sparkles size={17} color="var(--color-walnut)" aria-hidden="true" />
                  <div>
                    <strong>Fabric &amp; Fit</strong>
                    <p style={{ color: 'var(--color-grey)' }}>
                      {product.fabricCare} · {product.fitNotes}
                    </p>
                  </div>
                </div>
                <div className="gg-pdp__meta-item">
                  <Truck size={17} color="var(--color-walnut)" aria-hidden="true" />
                  <div>
                    <strong>Delivery Information</strong>
                    <p style={{ color: 'var(--color-grey)' }}>
                      Estimated dispatch in 2–4 business days. Complimentary shipping on orders above ₹2,999.
                    </p>
                  </div>
                </div>
                <div className="gg-pdp__meta-item">
                  <RotateCcw size={17} color="var(--color-walnut)" aria-hidden="true" />
                  <div>
                    <strong>Return &amp; Exchange Policy</strong>
                    <p style={{ color: 'var(--color-grey)' }}>
                      14-day unworn exchange or return with original GirlGlow atelier tags intact.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {completeTheLook.length > 0 && (
            <div style={{ marginTop: 'clamp(48px, 6vw, 76px)' }}>
              <div style={{ marginBottom: '24px' }}>
                <span className="editorial-eyebrow">Curated Pairing</span>
                <h2 className="editorial-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginTop: '6px' }}>
                  Complete the Look
                </h2>
              </div>
              <ProductGrid products={completeTheLook} />
            </div>
          )}

          {related.length > 0 && (
            <div style={{ marginTop: 'clamp(48px, 6vw, 76px)' }}>
              <div style={{ marginBottom: '24px' }}>
                <span className="editorial-eyebrow">Styled Alongside</span>
                <h2 className="editorial-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginTop: '6px' }}>
                  You May Also Love
                </h2>
              </div>
              <ProductGrid products={related} />
            </div>
          )}

          {recentlyViewedProducts.length > 0 && (
            <div style={{ marginTop: 'clamp(48px, 6vw, 76px)' }}>
              <div style={{ marginBottom: '24px' }}>
                <span className="editorial-eyebrow">Your Session History</span>
                <h2 className="editorial-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginTop: '6px' }}>
                  Recently Viewed
                </h2>
              </div>
              <ProductGrid products={recentlyViewedProducts} />
            </div>
          )}
        </div>
      </section>
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        isDenim={product.category === 'denim'}
      />

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            className="gg-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setLightboxOpen(false);
              setZoomed(false);
            }}
            style={{ zIndex: 1450 }}
          >
            <motion.div
              className="glass-modal"
              role="dialog"
              aria-modal="true"
              aria-label={`Full-screen view of ${product.name}`}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                width: 'min(820px, 94vw)',
                maxHeight: '90vh',
                padding: '16px',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>{product.name}</strong>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ minHeight: '36px', padding: '6px 12px', fontSize: '0.72rem' }}
                    onClick={() => setZoomed((z) => !z)}
                  >
                    <ZoomIn size={14} aria-hidden="true" />
                    <span>{zoomed ? 'Reset Zoom' : 'Inspect 1.6x'}</span>
                  </button>
                  <button
                    type="button"
                    className="gg-icon-btn"
                    onClick={() => {
                      setLightboxOpen(false);
                      setZoomed(false);
                    }}
                    aria-label="Close fullscreen gallery"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div style={{ overflow: 'auto', maxHeight: '72vh', textAlign: 'center', background: 'var(--color-white)' }}>
                <img
                  src={activeImg || product.image}
                  alt={product.name}
                  style={{
                    maxHeight: zoomed ? 'none' : '70vh',
                    width: zoomed ? '145%' : 'auto',
                    marginInline: 'auto',
                    transition: 'width 240ms var(--ease-editorial)',
                    cursor: zoomed ? 'zoom-out' : 'zoom-in',
                  }}
                  onClick={() => setZoomed((z) => !z)}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
