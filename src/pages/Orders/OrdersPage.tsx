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
        title="Order History | GirlGlow"
        description="View your GirlGlow orders recorded in this browser session."
      />
      <section className="gg-page-header gg-surface-champagne-fade">
        <div className="container">
          <span className="editorial-eyebrow">Your Orders</span>
          <h1 className="gg-page-header__title">Order History</h1>
          <p className="gg-page-header__sub">
            Orders completed in this browser appear below for reference.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-narrow">
          {orders.length === 0 ? (
            <div className="gg-empty-state">
              <Package size={42} strokeWidth={1.3} color="var(--color-walnut)" aria-hidden="true" />
              <h2>No orders recorded yet</h2>
              <p>
                Once you complete checkout, your order summary and reference ID will appear here.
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
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <span
                          className="gg-badge glass-lavender"
                          style={{ color: 'var(--color-soft-black)' }}
                        >
                          {order.status}
                        </span>
                        <span
                          className="gg-badge glass-pearl"
                          style={{ color: 'var(--color-graphite)' }}
                        >
                          {order.paymentStatus}
                        </span>
                      </div>
                      <p style={{ fontWeight: 600, fontSize: '1.05rem', marginTop: '6px' }}>
                        {formatINR(order.totalPayable)}
                      </p>
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                        <Link to={`/account/orders/${order.id}`} style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-deep-lavender)' }}>
                          Order Details
                        </Link>
                        <Link to={`/track-order/${order.id}`} style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-soft-black)' }}>
                          Track Order
                        </Link>
                      </div>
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
