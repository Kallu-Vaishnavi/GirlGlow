import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ProductGrid } from '@/components/ProductGrid/ProductGrid';
import { SeoHead } from '@/components/Seo/SeoHead';

const QUICK_TERMS = [
  'Saree',
  'Anarkali',
  'Kurta',
  'Blazer',
  'Maxi Dress',
  'Blouse',
  'Denim',
  'Shoulder Bag',
  'Lavender',
  'Walnut',
];

export const SearchPage: React.FC = () => {
  const { products, recentSearches, recordSearch, clearSearches } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = searchParams.get('q') || '';
  const [query, setQuery] = useState(initial);

  const applyQuery = (val: string, record = false) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val.trim() }, { replace: true });
      if (record) recordSearch(val.trim());
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.filter((p) => p.featured).slice(0, 24);
    return products.filter((p) => {
      const colourHit = p.colours.some((c) => c.name.toLowerCase().includes(q));
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.replace('-', ' ').includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.style.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        colourHit
      );
    });
  }, [products, query]);

  return (
    <div>
      <SeoHead
        title={query.trim() ? `Search: ${query.trim()} | GirlGlow` : 'Search Catalogue | GirlGlow'}
        description="Search GirlGlow's 300-piece contemporary women's fashion catalogue by garment, category, colour, or style."
      />
      <section className="gg-page-header">
        <div className="container">
          <span className="editorial-eyebrow">Explore Catalogue</span>
          <h1 className="gg-page-header__title">Search GirlGlow</h1>

          <div
            style={{
              marginTop: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              maxWidth: '640px',
              padding: '8px 14px',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-xs)',
            }}
          >
            <Search size={18} color="var(--color-grey)" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => applyQuery(e.target.value)}
              placeholder="Search by garment, category, colour, or style..."
              aria-label="Search GirlGlow catalogue"
              style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', minHeight: '36px' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => applyQuery('')}
                aria-label="Clear search"
                style={{ padding: '4px', color: 'var(--color-grey)' }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
            {QUICK_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                className="gg-chip"
                onClick={() => applyQuery(term, true)}
              >
                {term}
              </button>
            ))}
          </div>

          {recentSearches.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-grey)' }}>
                Recent:
              </span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="gg-chip glass-lavender"
                  onClick={() => applyQuery(term)}
                >
                  {term}
                </button>
              ))}
              <button
                type="button"
                onClick={clearSearches}
                style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-deep-lavender)' }}
              >
                Clear History
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <p style={{ marginBottom: '20px', fontSize: '0.9rem', color: 'var(--color-grey)' }}>
            {query.trim()
              ? `Found ${results.length} matching pieces for "${query.trim()}"`
              : `Showing ${results.length} featured pieces across all 6 collections`}
          </p>

          {results.length === 0 ? (
            <div className="gg-empty-state">
              <h2>No results for &ldquo;{query}&rdquo;</h2>
              <p>Try searching for another colour, fabric, or category such as Saree, Blazer, Dress, or Denim.</p>
              <button type="button" className="btn-primary" onClick={() => applyQuery('')}>
                Clear Search
              </button>
            </div>
          ) : (
            <ProductGrid products={results} />
          )}
        </div>
      </section>
    </div>
  );
};
