import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, Search, ShieldAlert, Truck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { OrderStatus } from '@/types';
import { formatDateTime, formatINR } from '@/utils/format';
import { SeoHead } from '@/components/Seo/SeoHead';

const MILESTONES: OrderStatus[] = [
  'Placed',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

const BRANCH_STATUSES: OrderStatus[] = [
  'Cancelled',
  'Delivery Failed',
  'Return Requested',
  'Return Approved',
  'Returned',
];

export const TrackOrderPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useStore();
  const navigate = useNavigate();

  const [lookup, setLookup] = useState(orderId || '');
  useEffect(() => {
    setLookup(orderId || '');
  }, [orderId]);

  const activeOrder = orderId ? orders.find((o) => o.id === orderId) : orders[0];

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookup.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/track-order/${encodeURIComponent(cleaned)}`);
  };

  const milestoneIndex = activeOrder
    ? MILESTONES.indexOf(activeOrder.status)
    : -1;
  const isBranch = activeOrder ? BRANCH_STATUSES.includes(activeOrder.status) : false;

  return (
    <div>
      <SeoHead
        title={orderId ? `Track Order ${orderId} | GirlGlow` : 'Track Order | GirlGlow'}
        description="Track locally recorded status milestones and event history for your GirlGlow order."
      />
      <section className="gg-page-header gg-surface-lavender-blush">
        <div className="container">
          <span className="editorial-eyebrow">Local Status History</span>
          <h1 className="gg-page-header__title">Track Your Order</h1>
          <p className="gg-page-header__sub">
            Inspect recorded order status milestones and updates synced from this storefront&apos;s local order ledger.
          </p>

          <form
            onSubmit={handleLookup}
            style={{
              marginTop: '18px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              maxWidth: '520px',
            }}
          >
            <label htmlFor="track-order-id" className="sr-only">
              Order ID
            </label>
            <input
              id="track-order-id"
              className="gg-input"
              placeholder="Enter Order ID (e.g. GG-123456)"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              style={{ flex: 1, minWidth: '220px' }}
            />
            <button type="submit" className="btn-primary">
              <Search size={15} aria-hidden="true" />
              <span>Track</span>
            </button>
          </form>

          {orders.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-grey)' }}>
                Your recorded orders:
              </span>
              {orders.slice(0, 5).map((o) => (
                <Link
                  key={o.id}
                  to={`/track-order/${o.id}`}
                  className={`gg-chip ${activeOrder?.id === o.id ? 'glass-lavender' : ''}`}
                >
                  {o.id}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section-pad">
        <div className="container-narrow">
          <div className="gg-notice" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '22px' }}>
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <span>
              <strong>Frontend Tracking Scope:</strong> Milestones reflect local checkout creation, customer cancellation/return requests, and Admin updates saved in this browser. Live courier AWBs and carrier API feeds are not connected.
            </span>
          </div>

          {!activeOrder ? (
            <div className="gg-panel gg-empty-state">
              <Truck size={42} strokeWidth={1.3} color="var(--color-deep-lavender)" aria-hidden="true" />
              <h2>{orderId ? `Order "${orderId}" Not Found` : 'No Orders Recorded Yet'}</h2>
              <p>
                {orderId
                  ? 'Verify your Order Reference ID or check the list of orders placed in this browser.'
                  : 'Place an order via checkout to view step-by-step local tracking updates here.'}
              </p>
              <Link to={orderId ? '/orders' : '/new-arrivals'} className="btn-primary">
                {orderId ? 'View Order History' : 'Browse Collection'}
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="gg-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid var(--color-border)' }}>
                  <div>
                    <span className="editorial-eyebrow">Order #{activeOrder.id}</span>
                    <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', marginTop: '4px' }}>
                      Current Status: {activeOrder.status}
                    </h2>
                    <p style={{ fontSize: '0.84rem', color: 'var(--color-grey)' }}>
                      Payment: <strong>{activeOrder.paymentStatus}</strong> · Total: <strong>{formatINR(activeOrder.totalPayable)}</strong>
                    </p>
                  </div>
                  <Link to={`/account/orders/${activeOrder.id}`} className="btn-secondary">
                    Manage Order Details
                  </Link>
                </div>

                {isBranch ? (
                  <div className="glass-blush" style={{ marginTop: '18px', padding: '16px', borderRadius: 'var(--radius-xs)' }}>
                    <strong>Lifecycle Update: {activeOrder.status}</strong>
                    {(activeOrder.cancellationReason || activeOrder.returnReason) && (
                      <p style={{ fontSize: '0.86rem', marginTop: '4px' }}>
                        Reason: {activeOrder.cancellationReason || activeOrder.returnReason}
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      marginTop: '20px',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                      gap: '10px',
                    }}
                  >
                    {MILESTONES.map((stepStatus, idx) => {
                      const reached = milestoneIndex >= idx;
                      const current = milestoneIndex === idx;
                      return (
                        <div
                          key={stepStatus}
                          className={
                            current
                              ? 'glass-lavender'
                              : reached
                              ? 'glass-sage'
                              : 'glass-ultra-clear'
                          }
                          style={{
                            padding: '12px',
                            borderRadius: 'var(--radius-xs)',
                            opacity: reached ? 1 : 0.62,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                            {reached ? (
                              <CheckCircle2 size={15} color="var(--color-deep-forest)" aria-hidden="true" />
                            ) : (
                              <Clock size={15} color="var(--color-grey)" aria-hidden="true" />
                            )}
                            <strong style={{ fontSize: '0.78rem' }}>{stepStatus}</strong>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="gg-panel">
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: '14px' }}>
                  Recorded Event Log
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[...activeOrder.trackingEvents].reverse().map((evt) => (
                    <div
                      key={evt.id}
                      className="glass-pearl"
                      style={{
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-xs)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.88rem' }}>{evt.status}</strong>
                        <p style={{ fontSize: '0.82rem', color: 'var(--color-graphite)' }}>{evt.note}</p>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: '0.76rem', color: 'var(--color-grey)' }}>
                        <div>{formatDateTime(evt.timestamp)}</div>
                        <div>Updated by {evt.actor}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
