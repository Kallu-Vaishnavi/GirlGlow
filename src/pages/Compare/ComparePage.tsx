import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, Trash2, ShoppingBag } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatINR } from '@/utils/format';
import { SeoHead } from '@/components/Seo/SeoHead';

export const ComparePage: React.FC = () => {
  const { products, compareIds, toggleCompare, clearCompare, addToCart } = useStore();

  const items = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div>
      <SeoHead
        title="Compare Pieces | GirlGlow"
        description="Side-by-side comparison of fabrics, fit notes, sizing, colours, and pricing across selected GirlGlow pieces."
        canonicalPath="/compare"
      />
      <section className="gg-page-header gg-surface-lavender-blush">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '16px',
          }}
        >
          <div>
            <span className="editorial-eyebrow">Side-by-Side Selection</span>
            <h1 className="gg-page-header__title">Compare Pieces</h1>
            <p className="gg-page-header__sub">
              Compare prices, materials, care notes, sizes, and colours side by side before adding to bag.
            </p>
          </div>
          {items.length > 0 && (
            <button type="button" className="btn-secondary" onClick={clearCompare}>
              Clear Comparison
            </button>
          )}
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {items.length === 0 ? (
            <div className="gg-empty-state">
              <Scale size={42} strokeWidth={1.3} color="var(--color-walnut)" aria-hidden="true" />
              <h2>No pieces selected to compare</h2>
              <p>
                Tap Compare on any product detail page or quick view to inspect up to four pieces side by side.
              </p>
              <Link to="/shop" className="btn-primary">
                Browse Catalogue
              </Link>
            </div>
          ) : (
            <div className="gg-panel" style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  minWidth: `${Math.max(580, items.length * 230)}px`,
                  fontSize: '0.88rem',
                }}
              >
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border-strong)' }}>
                    <th style={{ textAlign: 'left', padding: '12px', width: '160px' }}>Attribute</th>
                    {items.map((item) => (
                      <th key={item.id} style={{ textAlign: 'left', padding: '12px', verticalAlign: 'top' }}>
                        <Link to={`/product/${item.id}`} style={{ display: 'block', marginBottom: '10px' }}>
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{
                              width: '100%',
                              maxWidth: '180px',
                              aspectRatio: '4 / 5',
                              objectFit: item.category === 'accessories' ? 'contain' : 'cover',
                              objectPosition: item.category === 'accessories' ? 'center' : 'top center',
                              border: '1px solid var(--color-border)',
                              backgroundColor: 'var(--color-white)',
                            }}
                          />
                        </Link>
                        <Link
                          to={`/product/${item.id}`}
                          style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 500 }}
                        >
                          {item.name}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>Price</td>
                    {items.map((item) => (
                      <td key={item.id} style={{ padding: '12px' }}>
                        <strong>{formatINR(item.sellingPrice)}</strong>
                        {item.discountPercentage > 0 && (
                          <span style={{ marginLeft: '8px', fontSize: '0.78rem', color: 'var(--color-rosewood)' }}>
                            {item.discountPercentage}% OFF (MRP {formatINR(item.originalPrice)})
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>Collection</td>
                    {items.map((item) => (
                      <td key={item.id} style={{ padding: '12px' }}>
                        {item.category.replace('-', ' ')} · {item.subcategory}
                      </td>
                    ))}
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>Fabric &amp; Care</td>
                    {items.map((item) => (
                      <td key={item.id} style={{ padding: '12px', color: 'var(--color-graphite)' }}>
                        {item.fabricCare}
                      </td>
                    ))}
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>Fit Notes</td>
                    {items.map((item) => (
                      <td key={item.id} style={{ padding: '12px', color: 'var(--color-graphite)' }}>
                        {item.fitNotes}
                      </td>
                    ))}
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>Sizes</td>
                    {items.map((item) => (
                      <td key={item.id} style={{ padding: '12px' }}>
                        {item.sizes.join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>Colours</td>
                    {items.map((item) => (
                      <td key={item.id} style={{ padding: '12px' }}>
                        {item.colours.map((c) => c.name).join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>Availability</td>
                    {items.map((item) => (
                      <td
                        key={item.id}
                        style={{
                          padding: '12px',
                          fontWeight: 600,
                          color: item.inStock ? 'var(--color-deep-forest)' : 'var(--color-rosewood)',
                        }}
                      >
                        {item.inStock ? `In Stock (${item.stockCount})` : 'Out of Stock'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ padding: '12px', fontWeight: 600 }}>Actions</td>
                    {items.map((item) => (
                      <td key={item.id} style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ minHeight: '38px', padding: '8px 12px', fontSize: '0.72rem' }}
                            disabled={!item.inStock}
                            onClick={() =>
                              addToCart(
                                item,
                                item.sizes[0] || 'One Size',
                                item.colours[0]?.name || 'Signature',
                                1,
                                true
                              )
                            }
                          >
                            <ShoppingBag size={14} aria-hidden="true" />
                            <span>Add to Bag</span>
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ minHeight: '38px', padding: '8px 10px', fontSize: '0.72rem' }}
                            onClick={() => toggleCompare(item)}
                            aria-label={`Remove ${item.name} from comparison`}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
