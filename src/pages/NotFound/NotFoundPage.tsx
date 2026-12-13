import React from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { SeoHead } from '@/components/Seo/SeoHead';

export const NotFoundPage: React.FC = () => {
  return (
    <section className="section-pad">
      <SeoHead
        title="Page Not Found | GirlGlow"
        description="The requested GirlGlow page could not be found. Browse our latest collections or search the catalogue."
      />
      <div className="container-narrow">
        <div
          className="gg-panel glass-pearl"
          style={{
            textAlign: 'center',
            padding: 'clamp(36px, 6vw, 68px) clamp(20px, 4vw, 48px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          <span className="editorial-eyebrow">404 · Page Not Found</span>
          <h1 className="editorial-heading" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            This Page Has Moved or Does Not Exist
          </h1>
          <p style={{ maxWidth: '480px', color: 'var(--color-graphite)', lineHeight: 1.65 }}>
            Explore our six curated collections, search by silhouette or tone, or return directly to the GirlGlow homepage.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
            <Link to="/" className="btn-primary">
              <span>Return Home</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link to="/shop" className="btn-secondary">
              All 300 Pieces
            </Link>
            <Link to="/search" className="btn-glass">
              <Search size={15} aria-hidden="true" />
              <span>Search Catalogue</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
