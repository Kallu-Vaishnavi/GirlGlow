import React from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatDateShort, formatINR } from '@/utils/format';
import { SeoHead } from '@/components/Seo/SeoHead';

export const OrdersPage: React.FC = () => {
  const { orders } = useStore();

  return (
    <div>
      <SeoHead
        title="Order History (Demo) | GirlGlow"
        description="View locally stored GirlGlow demonstration orders placed in your browser."
      />
      <section className="gg-page-header">
        <div className="container">
          <span className="editorial-eyebrow">Local Demonstration History</span>
          <h1 className="gg-page-header__title">Order History</h1>
          <p className="gg-page-header__sub">
            Orders placed during this browser session are stored in LocalStorage for demonstration.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-narrow">
          {orders.length === 0 ? (
            <div className="gg-empty-state">
              <Package size={42} strokeWidth={1.3} color="var(--color-walnut)" aria-hidden="true" />
              <h2>No demo orders yet</h2>
              <p>
                Complete our frontend checkout demonstration to see your simulated orders appear here.
              </p>
              <Link to="/new-arrivals" className="btn-primary">
                Shop New Arrivals
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {orders.map((order) => (
                <article key={order.id} className="gg-panel">
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: '12px',
                      paddingBottom: '14px',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <div>
                      <span className="editorial-eyebrow">Order #{order.id}</span>
                      <p style={{ fontSize: '0.86rem', color: 'var(--color-grey)', marginTop: '4px' }}>
                        Placed on {formatDateShort(order.createdAt)} · {order.paymentMethod}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span
                        className="gg-badge"
                        style={{
                          backgroundColor: 'var(--color-champagne)',
                          color: 'var(--color-charcoal)',
                        }}
                      >
                        {order.status}
                      </span>
                      <p style={{ fontWeight: 600, fontSize: '1.05rem', marginTop: '6px' }}>
                        {formatINR(order.totalPayable)}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '14px' }}>
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${idx}`}
                        style={{ display: 'flex', gap: '14px', alignItems: 'center' }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: '58px',
                            height: '72px',
                            objectFit: 'cover',
                            objectPosition: 'top center',
                            border: '1px solid var(--color-border)',
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <Link
                            to={`/product/${item.productId}`}
                            style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem', fontWeight: 500 }}
                          >
                            {item.name}
                          </Link>
                          <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                            Size: {item.size} · Colour: {item.colour} · Qty: {item.quantity}
                          </p>
                        </div>
                        <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
