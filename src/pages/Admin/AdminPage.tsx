import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { PRODUCTS } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import { formatDateShort, formatINR } from '@/utils/format';
import { SeoHead } from '@/components/Seo/SeoHead';

const BASELINE_SAMPLE_ORDERS = [
  {
    id: 'GG-SAMPLE-4821',
    customer: 'Meera Krishnan',
    date: '2026-12-04T11:20:00Z',
    itemsCount: 2,
    total: 8498,
    status: 'Sample Delivered',
  },
  {
    id: 'GG-SAMPLE-4822',
    customer: 'Riya Deshmukh',
    date: '2026-12-06T15:45:00Z',
    itemsCount: 3,
    total: 6147,
    status: 'Sample Shipped',
  },
  {
    id: 'GG-SAMPLE-4823',
    customer: 'Sana Merchant',
    date: '2026-12-08T09:10:00Z',
    itemsCount: 1,
    total: 4299,
    status: 'Sample Confirmed',
  },
];

export const AdminPage: React.FC = () => {
  const { orders } = useStore();

  const stats = useMemo(() => {
    const inStockCount = PRODUCTS.filter((p) => p.inStock).length;
    const categoryBreakdown = CATEGORIES.map((cat) => {
      const catProducts = PRODUCTS.filter((p) => p.category === cat.slug);
      const avgPrice =
        catProducts.reduce((sum, p) => sum + p.sellingPrice, 0) /
        Math.max(1, catProducts.length);
      const totalStock = catProducts.reduce((sum, p) => sum + p.stockCount, 0);
      return {
        slug: cat.slug,
        name: cat.name,
        count: catProducts.length,
        inStock: catProducts.filter((p) => p.inStock).length,
        avgPrice,
        totalStock,
      };
    });

    const sampleOrderRevenue =
      BASELINE_SAMPLE_ORDERS.reduce((s, o) => s + o.total, 0) +
      orders.reduce((s, o) => s + o.totalPayable, 0);

    return {
      totalProducts: PRODUCTS.length,
      inStockCount,
      totalSampleOrders: BASELINE_SAMPLE_ORDERS.length + orders.length,
      sampleOrderRevenue,
      categoryBreakdown,
    };
  }, [orders]);

  return (
    <div>
      <SeoHead
        title="Admin Overview (Demo Sample Data) | GirlGlow"
        description="Frontend-only sample merchandising overview for GirlGlow's 300-SKU catalogue and local demo orders."
      />
      <section className="gg-page-header gg-surface-lavender-blush">
        <div className="container">
          <span className="editorial-eyebrow">Frontend-Only Merchandising Demonstration</span>
          <h1 className="gg-page-header__title">Admin Overview (Sample Data)</h1>
          <p className="gg-page-header__sub">
            All catalogue counts, inventory metrics, and sample orders shown below are local demonstration data — not a live or authenticated backend console.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <div className="gg-notice" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <ShieldAlert size={18} aria-hidden="true" />
            <span>
              <strong>Demo Notice:</strong> Metrics reflect the static 300-SKU frontend catalogue combined with local browser demo orders.
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '16px',
            }}
          >
            <div className="gg-panel glass-pearl">
              <span className="editorial-eyebrow">Total Sample Products</span>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '8px' }}>
                {stats.totalProducts}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                {stats.inStockCount} currently in stock
              </p>
            </div>
            <div className="gg-panel glass-lavender">
              <span className="editorial-eyebrow">Active Categories</span>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '8px' }}>
                {CATEGORIES.length}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                50+ SKUs per category
              </p>
            </div>
            <div className="gg-panel glass-blush">
              <span className="editorial-eyebrow">Sample Order Count</span>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '8px' }}>
                {stats.totalSampleOrders}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                {orders.length} placed in this session
              </p>
            </div>
            <div className="gg-panel glass-sage">
              <span className="editorial-eyebrow">Sample Revenue (Demo)</span>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '8px' }}>
                {formatINR(stats.sampleOrderRevenue)}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                Simulated INR volume
              </p>
            </div>
          </div>

          <div className="gg-panel" style={{ overflowX: 'auto' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', marginBottom: '16px' }}>
              Category &amp; Inventory Breakdown (Sample)
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>Category</th>
                  <th style={{ padding: '10px 8px' }}>SKUs</th>
                  <th style={{ padding: '10px 8px' }}>In Stock</th>
                  <th style={{ padding: '10px 8px' }}>Total Units</th>
                  <th style={{ padding: '10px 8px' }}>Avg. Selling Price</th>
                </tr>
              </thead>
              <tbody>
                {stats.categoryBreakdown.map((row) => (
                  <tr key={row.slug} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 600 }}>
                      <Link to={`/category/${row.slug}`} style={{ color: 'var(--color-walnut)' }}>
                        {row.name}
                      </Link>
                    </td>
                    <td style={{ padding: '12px 8px' }}>{row.count}</td>
                    <td style={{ padding: '12px 8px' }}>{row.inStock}</td>
                    <td style={{ padding: '12px 8px' }}>{row.totalStock}</td>
                    <td style={{ padding: '12px 8px' }}>{formatINR(row.avgPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="gg-panel" style={{ overflowX: 'auto' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', marginBottom: '16px' }}>
              Recent Demo Orders
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>Order ID</th>
                  <th style={{ padding: '10px 8px' }}>Customer</th>
                  <th style={{ padding: '10px 8px' }}>Date</th>
                  <th style={{ padding: '10px 8px' }}>Items</th>
                  <th style={{ padding: '10px 8px' }}>Amount</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-ivory)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 600 }}>{o.id}</td>
                    <td style={{ padding: '12px 8px' }}>{o.customerName}</td>
                    <td style={{ padding: '12px 8px' }}>{formatDateShort(o.createdAt)}</td>
                    <td style={{ padding: '12px 8px' }}>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td style={{ padding: '12px 8px' }}>{formatINR(o.totalPayable)}</td>
                    <td style={{ padding: '12px 8px' }}>{o.status}</td>
                  </tr>
                ))}
                {BASELINE_SAMPLE_ORDERS.map((o) => (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 600 }}>{o.id}</td>
                    <td style={{ padding: '12px 8px' }}>{o.customer}</td>
                    <td style={{ padding: '12px 8px' }}>{formatDateShort(o.date)}</td>
                    <td style={{ padding: '12px 8px' }}>{o.itemsCount}</td>
                    <td style={{ padding: '12px 8px' }}>{formatINR(o.total)}</td>
                    <td style={{ padding: '12px 8px' }}>{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
