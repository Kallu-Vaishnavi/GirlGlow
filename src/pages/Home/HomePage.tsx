import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { EDITORIAL_MEDIA } from '@/data/categories';
import { useStore } from '@/context/StoreContext';
import { ProductGrid } from '@/components/ProductGrid/ProductGrid';
import { ProductCard } from '@/components/ProductCard/ProductCard';
import { CategoryCard } from '@/components/CategoryCard/CategoryCard';
import { SeoHead } from '@/components/Seo/SeoHead';
import { KineticText } from '@/components/Motion/KineticText';
import { AmbientSilkCanvas } from '@/components/Motion/AmbientSilkCanvas';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import { editorialReveal } from '@/motion/variants';
import { useIsMobileViewport } from '@/hooks/useOverlayBehavior';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const { products, categories } = useStore();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isMobile = useIsMobileViewport(768);
  const heroRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion || isMobile ? [0, 0] : [0, 34]
  );

  const [email, setEmail] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.NEWSLETTER, '')
  );
  const [newsletterError, setNewsletterError] = useState('');

  const newArrivals = useMemo(
    () => products.filter((p) => p.newArrival).slice(0, 8),
    [products]
  );
  const bestSellers = useMemo(
    () => products.filter((p) => p.bestSeller).slice(0, 4),
    [products]
  );
  const westernHighlights = useMemo(
    () => products.filter((p) => p.category === 'western-wear').slice(0, 4),
    [products]
  );
  const trendingNow = useMemo(() => {
    const slugs = ['dresses', 'ethnic-wear', 'western-wear', 'denim', 'tops', 'accessories'];
    const picked: typeof products = [];
    for (const s of slugs) {
      const items = products.filter((p) => p.category === s && p.trending && !p.newArrival);
      if (items[0]) picked.push(items[0]);
    }
    const extra = products.filter((p) => p.trending && !p.newArrival && !picked.includes(p));
    return [...picked, ...extra].slice(0, 8);
  }, [products]);

  const scrollTrack = (dir: -1 | 1) => {
    trackRef.current?.scrollBy({ left: dir * 320, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [products]);

  const sectionVariant = editorialReveal(isMobile);

  const sectionRevealProps = prefersReducedMotion
    ? {}
    : {
        variants: sectionVariant,
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, amount: 0.14 },
      };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setSubscribedEmail(cleaned);
    writeStorage(STORAGE_KEYS.NEWSLETTER, cleaned);
    setEmail('');
  };

  return (
    <div>
      <SeoHead
        title="GirlGlow — Wear Your Own Story | Contemporary Women's Fashion"
        description="Discover contemporary women's fashion, modest silk sarees, Anarkalis, tailored blazers, dresses, denim, and accessories at GirlGlow."
        canonicalPath="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'GirlGlow',
          slogan: 'Wear Your Own Story.',
        }}
      />
      {/* 1. Main Fashion Hero with staggered editorial reveal & subtle desktop parallax */}
      <section ref={heroRef} className="gg-hero" aria-label="GirlGlow signature collection hero">
        <motion.img
          src={EDITORIAL_MEDIA.heroPinkSaree}
          alt="Model wearing a modest soft blush-pink handloom silk saree with gold zari border"
          className="gg-hero__media"
          fetchPriority="high"
          style={{ y: heroParallaxY }}
          initial={prefersReducedMotion ? undefined : { opacity: 0.35, scale: 1.035 }}
          animate={prefersReducedMotion ? undefined : { opacity: 1, scale: 1 }}
          transition={{ duration: MOTION_DURATION.hero, ease: MOTION_EASE.editorial }}
        />
        <div className="gg-hero__scrim" />
        <AmbientSilkCanvas />
        <motion.div
          className="gg-hero__caption-badge glass-dark-editorial"
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
          animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.78, ease: MOTION_EASE.editorial }}
        >
          <span className="editorial-eyebrow" style={{ color: 'var(--color-lavender-mist)' }}>
            Look 01 · Signature
          </span>
          <p style={{ fontSize: '0.8rem', color: 'rgba(252, 250, 253, 0.9)', marginTop: '4px' }}>
            Modest blush-pink handloom silk saree with zari border
          </p>
        </motion.div>
        <div className="container">
          <div className="gg-hero__content">
            <motion.p
              className="gg-hero__eyebrow"
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: MOTION_EASE.editorial }}
            >
              2026 Signature Atelier Edit
            </motion.p>
            <KineticText
              text="GIRLGLOW"
              as="h1"
              mode="chars"
              className="gg-hero__title"
              delay={0.22}
              inView={false}
            />
            <KineticText
              text="Wear Your Own Story."
              as="p"
              mode="words"
              className="gg-hero__tagline"
              delay={0.38}
              inView={false}
            />
            <motion.p
              className="gg-hero__copy"
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.48, ease: MOTION_EASE.editorial }}
            >
              Discover pieces that make every moment yours. Thoughtfully tailored ethnic
              heritage and contemporary silhouettes designed with poise.
            </motion.p>
            <div className="gg-hero__actions">
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.58, ease: MOTION_EASE.editorial }}
              >
                <Link to="/category/ethnic-wear" className="btn-glass">
                  SHOP COLLECTION
                </Link>
              </motion.div>
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.68, ease: MOTION_EASE.editorial }}
              >
                <Link
                  to="/new-arrivals"
                  className="btn-secondary"
                  style={{
                    backgroundColor: 'rgba(216, 201, 232, 0.18)',
                    borderColor: 'rgba(233, 225, 242, 0.72)',
                    color: 'var(--color-white)',
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  EXPLORE NEW ARRIVALS
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. New Arrivals */}
      <motion.section className="section-pad" {...sectionRevealProps}>
        <div className="container">
          <div className="gg-section-head">
            <div>
              <span className="editorial-eyebrow">Just Arrived</span>
              <h2 className="gg-section-title">New Arrivals</h2>
            </div>
            <Link to="/new-arrivals" className="gg-section-link">
              <span>View All New Arrivals</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <ProductGrid products={newArrivals} />
        </div>
      </motion.section>

      {/* 3. Shop by Category — Champagne-to-Pearl Tonal Surface */}
      <motion.section
        className="section-pad gg-surface-champagne-fade"
        {...sectionRevealProps}
      >
        <div className="container">
          <div className="gg-section-head">
            <div>
              <span className="editorial-eyebrow">Six Signature Houses</span>
              <KineticText
                text="Shop by Category"
                as="h2"
                mode="words"
                className="gg-section-title"
              />
            </div>
            <Link to="/search" className="gg-section-link">
              <span>Browse All 300 Pieces</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="gg-cat-grid">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.slug}
                category={category}
                count={categoryCounts[category.slug] || 50}
                index={index}
              />
            ))}
          </div>
        </div>
      </motion.section>

      {/* 4. Best Sellers */}
      <motion.section className="section-pad" {...sectionRevealProps}>
        <div className="container">
          <div className="gg-section-head">
            <div>
              <span className="editorial-eyebrow">Most Loved</span>
              <h2 className="gg-section-title">Best Sellers</h2>
            </div>
            <Link to="/category/dresses" className="gg-section-link">
              <span>Shop Signature Dresses</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <ProductGrid products={bestSellers} />
        </div>
      </motion.section>

      {/* 5. Ethnic Elegance Editorial Banner — Burgundy & Champagne */}
      <section className="gg-editorial-banner gg-surface-burgundy-editorial">
        <motion.img
          src={EDITORIAL_MEDIA.ethnicBanner}
          alt="Women wearing ivory embroidered Anarkali suit and muted sage silk kurta palazzo set"
          className="gg-editorial-banner__img"
          loading="lazy"
          initial={
            prefersReducedMotion
              ? undefined
              : { opacity: 0.4, scale: 1.04, clipPath: 'inset(4% 0 4% 0)' }
          }
          whileInView={
            prefersReducedMotion
              ? undefined
              : { opacity: 1, scale: 1, clipPath: 'inset(0% 0 0% 0)' }
          }
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: MOTION_DURATION.section, ease: MOTION_EASE.editorial }}
        />
        <div className="gg-editorial-banner__scrim" />
        <div className="container">
          <motion.div
            className="gg-editorial-banner__box"
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: MOTION_DURATION.section, delay: 0.12, ease: MOTION_EASE.editorial }}
          >
            <span className="editorial-eyebrow" style={{ color: 'var(--color-blush-pink)' }}>
              Heritage &amp; Grace
            </span>
            <h2
              className="editorial-heading"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: 'var(--color-white)', marginTop: '10px' }}
            >
              Ethnic Elegance
            </h2>
            <p style={{ marginTop: '14px', color: 'rgba(252, 250, 253, 0.9)', lineHeight: 1.7 }}>
              Handloom silk sarees, fluid organza dupattas, and intricately embroidered
              Anarkali silhouettes crafted for weddings, celebrations, and luminous evenings.
            </p>
            <div style={{ marginTop: '24px' }}>
              <Link to="/category/ethnic-wear" className="btn-glass">
                Explore Ethnic Wear
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. Western Collection (Asymmetric Editorial Split) */}
      <motion.section className="section-pad" {...sectionRevealProps}>
        <div className="container">
          <div className="gg-section-head">
            <div>
              <span className="editorial-eyebrow">Modern Tailoring</span>
              <h2 className="gg-section-title">Western Collection</h2>
            </div>
            <Link to="/category/western-wear" className="gg-section-link">
              <span>Shop Western Wear</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="gg-western-split">
            <div className="gg-western-feature">
              <img
                src={EDITORIAL_MEDIA.westernBanner}
                alt="Model wearing warm-champagne linen blazer and pleated wide-leg trousers"
                loading="lazy"
              />
              <div className="gg-western-feature__scrim" />
              <div className="gg-western-feature__text">
                <span className="editorial-eyebrow" style={{ color: 'var(--color-lavender-mist)' }}>
                  Workwear &amp; Separates
                </span>
                <h3
                  className="editorial-heading"
                  style={{ fontSize: '2rem', color: 'var(--color-white)', marginTop: '6px' }}
                >
                  Poised Structure
                </h3>
                <p style={{ marginTop: '8px', fontSize: '0.9rem', color: 'rgba(252, 250, 253, 0.88)' }}>
                  Breathable linen blazers, crisp poplin shirts, and fluid wide-leg trousers.
                </p>
                <Link
                  to="/category/western-wear"
                  className="btn-glass"
                  style={{ marginTop: '16px' }}
                >
                  Discover Tailoring
                </Link>
              </div>
            </div>

            <div className="gg-western-pair">
              {westernHighlights.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* 7. Trending Now — Horizontal Editorial Storytelling */}
      <motion.section
        className="section-pad gg-surface-lavender-blush"
        {...sectionRevealProps}
      >
        <div className="container">
          <div className="gg-section-head">
            <div>
              <span className="editorial-eyebrow">07 · Seasonal Spotlight</span>
              <KineticText
                text="Trending Now"
                as="h2"
                mode="words"
                className="gg-section-title"
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <div className="gg-horizontal-controls" aria-label="Scroll trending showcase">
                <button
                  type="button"
                  className="gg-horizontal-nav-btn glass-floating"
                  onClick={() => scrollTrack(-1)}
                  aria-label="Scroll trending left"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="gg-horizontal-nav-btn glass-floating"
                  onClick={() => scrollTrack(1)}
                  aria-label="Scroll trending right"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
              <Link to="/category/denim" className="gg-section-link">
                <span>Explore Denim &amp; Tops</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div ref={trackRef} className="gg-horizontal-track" role="region" aria-label="Trending looks">
            {trendingNow.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </motion.section>

      {/* 8. Style Inspiration — Asymmetric Magazine Triptych */}
      <motion.section className="section-pad" {...sectionRevealProps}>
        <div className="container">
          <div className="gg-section-head">
            <div>
              <span className="editorial-eyebrow">Editorial Lookbook</span>
              <KineticText
                text="Style Inspiration"
                as="h2"
                mode="words"
                className="gg-section-title"
              />
            </div>
          </div>

          <div className="gg-inspiration-grid">
            <Link to="/category/dresses" className="gg-lookbook-card">
              <div className="gg-lookbook-card__img">
                <span className="gg-lookbook-card__tag glass-floating">Look 01 · Lavender</span>
                <img
                  src={EDITORIAL_MEDIA.lookbookDresses}
                  alt="Muted lavender pleated maxi dress lookbook"
                  loading="lazy"
                />
              </div>
              <div className="gg-lookbook-card__body">
                <span className="editorial-eyebrow">Occasion Fluidity</span>
                <h3 className="editorial-heading" style={{ fontSize: '1.45rem' }}>
                  Soft Pleated Silhouettes
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-grey)' }}>
                  Full-length modest dresses in muted lavender, pearl ivory, and champagne chiffon.
                </p>
              </div>
            </Link>

            <Link to="/category/denim" className="gg-lookbook-card">
              <div className="gg-lookbook-card__img">
                <span className="gg-lookbook-card__tag glass-floating">Look 02 · Denim</span>
                <img
                  src={EDITORIAL_MEDIA.lookbookDenim}
                  alt="Classic straight-fit blue denim paired with crisp poplin shirt"
                  loading="lazy"
                />
              </div>
              <div className="gg-lookbook-card__body">
                <span className="editorial-eyebrow">Everyday Foundations</span>
                <h3 className="editorial-heading" style={{ fontSize: '1.45rem' }}>
                  Tailored Denim &amp; Poplin
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-grey)' }}>
                  Mid-wash straight-fit denim paired with crisp cotton shirting for effortless poise.
                </p>
              </div>
            </Link>

            <Link to="/category/accessories" className="gg-lookbook-card">
              <div className="gg-lookbook-card__img">
                <span className="gg-lookbook-card__tag glass-floating">Look 03 · Walnut</span>
                <img
                  src={EDITORIAL_MEDIA.lookbookAccessories}
                  alt="Walnut structured leather shoulder bag with gold hardware"
                  loading="lazy"
                />
              </div>
              <div className="gg-lookbook-card__body">
                <span className="editorial-eyebrow">Finishing Accents</span>
                <h3 className="editorial-heading" style={{ fontSize: '1.45rem' }}>
                  Walnut Leather &amp; Brushed Gold
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-grey)' }}>
                  Structured shoulder bags, woven totes, and warm metallic accents built to endure.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* 9. Brand Story — Sticky Editorial Storytelling */}
      <motion.section className="section-pad gg-brand-story" {...sectionRevealProps}>
        <div className="container gg-brand-story__grid">
          <div className="gg-brand-story__sticky">
            <span className="editorial-eyebrow">The GirlGlow Philosophy</span>
            <KineticText
              text="Wear Your Own Story."
              as="h2"
              mode="words"
              className="editorial-heading"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)', marginTop: '10px' }}
            />
            <p style={{ marginTop: '16px', color: 'var(--color-charcoal)', lineHeight: 1.75 }}>
              Founded as a modern women&apos;s wardrobe house, GirlGlow bridges Indian textile
              grace with clean contemporary tailoring. From hand-draped silk sarees to structured
              linen blazers, every garment is conceived for quiet confidence, thoughtful modesty,
              and lasting comfort.
            </p>
            <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/category/western-wear" className="btn-primary">
                Explore Collections
              </Link>
              <Link to="/account" className="btn-secondary">
                Member Atelier
              </Link>
            </div>
          </div>

          <div className="gg-brand-pillars">
            <div className="gg-pillar">
              <span className="editorial-eyebrow">01 · Craft</span>
              <h3 className="editorial-heading" style={{ fontSize: '1.3rem', marginTop: '6px' }}>
                Intentional Fabrics
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-grey)', marginTop: '6px' }}>
                Handloom silks, breathable linen, combed cotton, and soft-drape georgettes.
              </p>
            </div>
            <div className="gg-pillar">
              <span className="editorial-eyebrow">02 · Fit</span>
              <h3 className="editorial-heading" style={{ fontSize: '1.3rem', marginTop: '6px' }}>
                Modest Proportions
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-grey)', marginTop: '6px' }}>
                Thoughtful necklines, balanced hemlines, and inclusive sizing from XS to XXL.
              </p>
            </div>
            <div className="gg-pillar">
              <span className="editorial-eyebrow">03 · Palette</span>
              <h3 className="editorial-heading" style={{ fontSize: '1.3rem', marginTop: '6px' }}>
                Editorial Restraint
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-grey)', marginTop: '6px' }}>
                Light lavender, pearl white, blush pink, deep black, and restrained sage green.
              </p>
            </div>
            <div className="gg-pillar">
              <span className="editorial-eyebrow">04 · Versatility</span>
              <h3 className="editorial-heading" style={{ fontSize: '1.3rem', marginTop: '6px' }}>
                Day to Celebration
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-grey)', marginTop: '6px' }}>
                Pieces styled to transition effortlessly from studio mornings to festive evenings.
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 10. Newsletter Subscription with focus & confirmation transitions */}
      <section className="section-pad gg-newsletter" aria-label="Newsletter subscription">
        <div className="container gg-newsletter__inner">
          <div style={{ maxWidth: '480px' }}>
            <span className="editorial-eyebrow">Private Dispatches</span>
            <h2 className="editorial-heading" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', marginTop: '6px' }}>
              Join the GirlGlow Journal
            </h2>
            <p style={{ marginTop: '8px', fontSize: '0.9rem', color: 'var(--color-charcoal)' }}>
              Receive seasonal lookbooks, early capsule previews, and styling notes.
            </p>
          </div>

          {subscribedEmail ? (
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '14px 20px',
                backgroundColor: 'var(--color-ivory-pure)',
                border: '1px solid var(--color-border-strong)',
              }}
            >
              <Check size={18} color="var(--color-success)" aria-hidden="true" />
              <span style={{ fontSize: '0.9rem' }}>
                Subscribed as <strong>{subscribedEmail}</strong>. Your preference is saved locally in this browser.
              </span>
            </motion.div>
          ) : (
            <form className="gg-newsletter__form" onSubmit={handleSubscribe} noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
              />
              <button type="submit" className="btn-primary">
                Subscribe
              </button>
              {newsletterError && (
                <motion.p
                  role="alert"
                  initial={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                  animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                  style={{ width: '100%', fontSize: '0.82rem', color: 'var(--color-error)' }}
                >
                  {newsletterError}
                </motion.p>
              )}
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
