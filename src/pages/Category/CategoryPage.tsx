import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/context/StoreContext';
import { FilterState, SortOption } from '@/types';
import { ProductGrid } from '@/components/ProductGrid/ProductGrid';
import { FilterPanel } from '@/components/Filters/FilterPanel';
import { SeoHead } from '@/components/Seo/SeoHead';
import { KineticText } from '@/components/Motion/KineticText';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import { useOverlayBehavior } from '@/hooks/useOverlayBehavior';
import './CategoryPage.css';

interface CategoryPageProps {
  mode?: 'category' | 'new-arrivals' | 'all';
}

const CATEGORY_EDITORIAL_NOTES: Record<string, string> = {
  'western-wear': 'Contemporary tailoring in porcelain, sage, soft black, and muted lavender.',
  'ethnic-wear': 'Heritage Indian weaves in pearl, blush, rosewood, and deep forest green.',
  dresses: 'Fluid full-length silhouettes in lavender mist, baby pink, porcelain, and dusty rose.',
  tops: 'Refined shirts, blouses, and knitwear in pure white, light lavender, blush, and charcoal.',
  denim: 'Structured everyday denim in cool whites, muted lavender, graphite, and sage accents.',
  accessories: 'Boutique handbags, silk scarves, and jewelry in porcelain, neutral leather, soft black, and sage.',
};

const MAX_PRICE = 15000;

const INITIAL_FILTERS: FilterState = {
  search: '',
  subcategory: 'All',
  sizes: [],
  colours: [],
  styles: [],
  priceRange: [0, MAX_PRICE],
  inStockOnly: false,
  minDiscount: 0,
  sortBy: 'recommended',
};

export const CategoryPage: React.FC<CategoryPageProps> = ({ mode = 'category' }) => {
  const { products, categories } = useStore();
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const initialSub = searchParams.get('sub') || 'All';
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...INITIAL_FILTERS,
    subcategory: initialSub,
  }));
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const closeMobileFilters = useCallback(() => setMobileFilterOpen(false), []);
  useOverlayBehavior(mobileFilterOpen, closeMobileFilters);

  const categoryInfo = useMemo(
    () => categories.find((c) => c.slug === slug),
    [categories, slug]
  );

  useEffect(() => {
    const subParam = searchParams.get('sub') || 'All';
    setFilters({ ...INITIAL_FILTERS, subcategory: subParam });
  }, [slug, mode, searchParams]);

  const baseProducts = useMemo(() => {
    if (mode === 'new-arrivals') {
      return products.filter((p) => p.newArrival);
    }
    if (mode === 'all' || !slug) {
      return products;
    }
    return products.filter((p) => p.category === slug);
  }, [products, slug, mode]);

  const facets = useMemo(() => {
    const subcategories = Array.from(new Set(baseProducts.map((p) => p.subcategory)));
    const sizes = Array.from(new Set(baseProducts.flatMap((p) => p.sizes)));
    const colours = Array.from(
      new Set(baseProducts.flatMap((p) => p.colours.map((c) => c.name)))
    ).slice(0, 12);
    const styles = Array.from(new Set(baseProducts.map((p) => p.style)));
    return { subcategories, sizes, colours, styles };
  }, [baseProducts]);

  const filteredProducts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = baseProducts.filter((p) => {
      if (q) {
        const matchesQuery =
          p.name.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.style.toLowerCase().includes(q) ||
          p.colours.some((c) => c.name.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }
      if (filters.subcategory !== 'All' && p.subcategory !== filters.subcategory) {
        return false;
      }
      if (
        filters.priceRange[0] > p.sellingPrice ||
        filters.priceRange[1] < p.sellingPrice
      ) {
        return false;
      }
      if (
        filters.sizes.length > 0 &&
        !filters.sizes.some((s) => p.sizes.includes(s))
      ) {
        return false;
      }
      if (
        filters.colours.length > 0 &&
        !filters.colours.some((c) => p.colours.some((pc) => pc.name === c))
      ) {
        return false;
      }
      if (filters.styles.length > 0 && !filters.styles.includes(p.style)) {
        return false;
      }
      if (filters.inStockOnly && !p.inStock) {
        return false;
      }
      if (filters.minDiscount > 0 && p.discountPercentage < filters.minDiscount) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (filters.sortBy) {
      case 'newest':
        sorted.sort((a, b) => Number(b.newArrival) - Number(a.newArrival));
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case 'discount-desc':
        sorted.sort((a, b) => b.discountPercentage - a.discountPercentage);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }
    return sorted;
  }, [baseProducts, filters]);

  const title =
    mode === 'new-arrivals'
      ? 'New Arrivals'
      : categoryInfo?.name || 'All Collections';

  const description =
    mode === 'new-arrivals'
      ? 'Freshly released seasonal silhouettes, refined weaves, and elevated everyday essentials.'
      : categoryInfo?.description ||
        'Explore our complete contemporary women’s fashion catalogue.';

  const bannerImg =
    categoryInfo?.bannerImage || baseProducts[0]?.image || categories[0]?.bannerImage;

  return (
    <div data-page-theme={slug || 'home'}>
      <SeoHead title={`${title} | GirlGlow`} description={description} />
      <section className="gg-cat-hero">
        {bannerImg && (
          <img src={bannerImg} alt={title} className="gg-cat-hero__bg" />
        )}
        <div className="gg-cat-hero__scrim" />
        <div className="container gg-cat-hero__content">
          <span className="editorial-eyebrow" style={{ color: 'var(--color-champagne)' }}>
            {mode === 'new-arrivals' ? 'Seasonal Drop' : categoryInfo?.tagline || 'GirlGlow Edit'}
          </span>
          <KineticText
            text={title}
            as="h1"
            mode="words"
            className="gg-cat-hero__title"
            inView={false}
          />
          <p className="gg-cat-hero__desc">{description}</p>
        </div>
      </section>

      <div className="gg-cat-theme-strip">
        <div className="container gg-cat-theme-strip__inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="gg-cat-theme-pill">
              {mode === 'new-arrivals' ? '2026 Drop' : `${title} Edit`}
            </span>
            {slug && CATEGORY_EDITORIAL_NOTES[slug] && (
              <span>{CATEGORY_EDITORIAL_NOTES[slug]}</span>
            )}
          </div>
          <span>
            {baseProducts.length} Curated Pieces · {facets.subcategories.length} Silhouettes
          </span>
        </div>
      </div>

      <section className="section-pad">
        <div className="container gg-cat-layout">
          <aside className="gg-cat-sidebar" aria-label="Collection filters">
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(INITIAL_FILTERS)}
              subcategories={facets.subcategories}
              availableSizes={facets.sizes}
              availableColours={facets.colours}
              availableStyles={facets.styles}
              maxPriceBound={MAX_PRICE}
            />
          </aside>

          <div>
            <div className="gg-cat-toolbar">
              <div className="gg-cat-toolbar__left">
                <button
                  type="button"
                  className="btn-secondary gg-filter-toggle-btn"
                  style={{ minHeight: '40px', padding: '8px 14px' }}
                  onClick={() => setMobileFilterOpen(true)}
                >
                  <SlidersHorizontal size={15} aria-hidden="true" />
                  <span>Filters</span>
                </button>
                <span style={{ fontSize: '0.88rem', color: 'var(--color-grey)' }}>
                  Showing <strong>{filteredProducts.length}</strong> of {baseProducts.length} pieces
                </span>
              </div>

              <div className="gg-cat-toolbar__right">
                <div className="gg-cat-search">
                  <Search size={15} color="var(--color-grey)" aria-hidden="true" />
                  <input
                    type="search"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    placeholder={`Search in ${title}...`}
                    aria-label={`Search within ${title}`}
                  />
                </div>

                <label>
                  <span className="sr-only">Sort products</span>
                  <select
                    className="gg-sort-select"
                    value={filters.sortBy}
                    onChange={(e) =>
                      setFilters({ ...filters, sortBy: e.target.value as SortOption })
                    }
                  >
                    <option value="recommended">Recommended</option>
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="discount-desc">Highest Discount</option>
                    <option value="rating-desc">Best Rated</option>
                  </select>
                </label>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="gg-empty-state">
                <h2>No matching pieces found</h2>
                <p>Try clearing one or more filters to explore the full {title} collection.</p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <ProductGrid products={filteredProducts} />
            )}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {mobileFilterOpen && (
          <>
            <motion.div
              className="gg-mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_DURATION.dropdown }}
              onClick={closeMobileFilters}
            />
            <motion.aside
              className="gg-filter-drawer glass-translucent"
              role="dialog"
              aria-modal="true"
              aria-label="Filter collection"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: MOTION_DURATION.drawer, ease: MOTION_EASE.precision }}
            >
              <div className="gg-sheet-grab" aria-hidden="true" />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                }}
              >
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>
                  Filters
                </strong>
                <button
                  type="button"
                  className="gg-icon-btn"
                  onClick={closeMobileFilters}
                  aria-label="Close filters"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              <FilterPanel
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(INITIAL_FILTERS)}
                subcategories={facets.subcategories}
                availableSizes={facets.sizes}
                availableColours={facets.colours}
                availableStyles={facets.styles}
                maxPriceBound={MAX_PRICE}
              />

              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: '20px', width: '100%' }}
                onClick={closeMobileFilters}
              >
                Apply Filters ({filteredProducts.length})
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
