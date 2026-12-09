import React from 'react';
import { FilterState } from '@/types';
import { RotateCcw } from 'lucide-react';
import './FilterPanel.css';

interface FilterPanelProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  subcategories: string[];
  availableSizes: string[];
  availableColours: string[];
  availableStyles: string[];
  maxPriceBound: number;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onReset,
  subcategories,
  availableSizes,
  availableColours,
  availableStyles,
  maxPriceBound,
}) => {
  const toggleArrayValue = (key: 'sizes' | 'colours' | 'styles', val: string) => {
    const current = filters[key];
    const next = current.includes(val)
      ? current.filter((v) => v !== val)
      : [...current, val];
    onChange({ ...filters, [key]: next });
  };

  return (
    <div className="gg-filters">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: '12px',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '0.88rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Refine Collection
        </span>
        <button
          type="button"
          onClick={onReset}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.78rem',
            color: 'var(--color-walnut)',
            fontWeight: 600,
          }}
        >
          <RotateCcw size={13} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {subcategories.length > 0 && (
        <div className="gg-filter-group">
          <h3 className="gg-filter-group__title">Garment Type</h3>
          <div className="gg-filter-pills">
            <button
              type="button"
              className={`gg-filter-pill ${
                filters.subcategory === 'All' ? 'gg-filter-pill--active' : ''
              }`}
              onClick={() => onChange({ ...filters, subcategory: 'All' })}
            >
              All
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                className={`gg-filter-pill ${
                  filters.subcategory === sub ? 'gg-filter-pill--active' : ''
                }`}
                onClick={() => onChange({ ...filters, subcategory: sub })}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="gg-filter-group">
        <h3 className="gg-filter-group__title">Price Range (₹)</h3>
        <div className="gg-filter-price-row">
          <label>
            <span className="sr-only">Minimum price</span>
            <input
              type="number"
              className="gg-filter-price-input"
              min={0}
              max={filters.priceRange[1]}
              value={filters.priceRange[0]}
              onChange={(e) =>
                onChange({
                  ...filters,
                  priceRange: [Math.max(0, Number(e.target.value) || 0), filters.priceRange[1]],
                })
              }
              placeholder="Min ₹"
            />
          </label>
          <label>
            <span className="sr-only">Maximum price</span>
            <input
              type="number"
              className="gg-filter-price-input"
              min={filters.priceRange[0]}
              max={maxPriceBound}
              value={filters.priceRange[1]}
              onChange={(e) =>
                onChange({
                  ...filters,
                  priceRange: [
                    filters.priceRange[0],
                    Math.min(maxPriceBound, Number(e.target.value) || maxPriceBound),
                  ],
                })
              }
              placeholder="Max ₹"
            />
          </label>
        </div>
      </div>

      {availableSizes.length > 0 && (
        <div className="gg-filter-group">
          <h3 className="gg-filter-group__title">Size</h3>
          <div className="gg-filter-pills">
            {availableSizes.map((size) => (
              <button
                key={size}
                type="button"
                className={`gg-filter-pill ${
                  filters.sizes.includes(size) ? 'gg-filter-pill--active' : ''
                }`}
                onClick={() => toggleArrayValue('sizes', size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {availableColours.length > 0 && (
        <div className="gg-filter-group">
          <h3 className="gg-filter-group__title">Colour</h3>
          <div className="gg-filter-pills">
            {availableColours.map((colour) => (
              <button
                key={colour}
                type="button"
                className={`gg-filter-pill ${
                  filters.colours.includes(colour) ? 'gg-filter-pill--active' : ''
                }`}
                onClick={() => toggleArrayValue('colours', colour)}
              >
                {colour}
              </button>
            ))}
          </div>
        </div>
      )}

      {availableStyles.length > 0 && (
        <div className="gg-filter-group">
          <h3 className="gg-filter-group__title">Style &amp; Occasion</h3>
          <div className="gg-filter-options">
            {availableStyles.map((style) => (
              <label key={style} className="gg-filter-check">
                <input
                  type="checkbox"
                  checked={filters.styles.includes(style)}
                  onChange={() => toggleArrayValue('styles', style)}
                />
                <span>{style}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="gg-filter-group">
        <h3 className="gg-filter-group__title">Discount &amp; Stock</h3>
        <div className="gg-filter-options">
          <label className="gg-filter-check">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
            />
            <span>In Stock Only</span>
          </label>
          {[10, 20, 30].map((pct) => (
            <label key={pct} className="gg-filter-check">
              <input
                type="checkbox"
                checked={filters.minDiscount === pct}
                onChange={(e) =>
                  onChange({ ...filters, minDiscount: e.target.checked ? pct : 0 })
                }
              />
              <span>{pct}% Off &amp; Above</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
