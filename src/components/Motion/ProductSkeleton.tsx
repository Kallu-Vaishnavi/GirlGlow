import React from 'react';
import './ProductSkeleton.css';

interface ProductSkeletonGridProps {
  count?: number;
}

export const ProductSkeletonGrid: React.FC<ProductSkeletonGridProps> = ({ count = 8 }) => {
  return (
    <div className="gg-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="gg-skeleton-card">
          <div className="gg-skeleton-card__media gg-skeleton-shimmer" />
          <div className="gg-skeleton-card__body">
            <div className="gg-skeleton-line gg-skeleton-line--short gg-skeleton-shimmer" />
            <div className="gg-skeleton-line gg-skeleton-line--title gg-skeleton-shimmer" />
            <div className="gg-skeleton-line gg-skeleton-line--price gg-skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
};
