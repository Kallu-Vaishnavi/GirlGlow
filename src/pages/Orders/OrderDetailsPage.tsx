import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Package, RotateCcw, Truck, XCircle } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatDateTime, formatINR } from '@/utils/format';
import { canCustomerCancel, canCustomerReturn } from '@/utils/orders';
import { SeoHead } from '@/components/Seo/SeoHead';

export const OrderDetailsPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders, requestOrderCancellation, requestOrderReturn } = useStore();
  const [actionMode, setActionMode] = useState<'none' | 'cancel' | 'return'>('none');
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState('');

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <section className="section-pad">
        <SeoHead title="Order Not Found | GirlGlow" description="View details for your GirlGlow order." />
        <div className="container-narrow gg-panel gg-empty-state">
          <Package size={40} strokeWidth={1.3} color="var(--color-deep-lavender)" aria-hidden="true" />
          <h1>Order Not Found</h1>
          <p>We could not find order {orderId} in this browser session.</p>
          <Link to="/orders" className="btn-primary">
            Back to Order History
          </Link>
        </div>
      </section>
    );
  }

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setFeedback('Please provide a brief reason before submitting.');
      return;
    }
    const res =
      actionMode === 'cancel'
        ? requestOrderCancellation(order.id, reason)
        : requestOrderReturn(order.id, reason);

    if (!res.ok) {
      setFeedback(res.error || 'Unable to update order right now.');
      return;
    }
    setFeedback('');
    setReason('');
    setActionMode('none');
  };

  return (
    <div>
      <SeoHead title={`Order ${order.id} | GirlGlow`} description={`Details for GirlGlow order ${order.id}.`} />
      <section className="gg-page-header gg-surface-champagne-fade">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px' }}>
          <div>
            <Link to="/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-deep-lavender)' }}>
              <ArrowLeft size={14} aria-hidden="true" />
              <span>All Orders</span>
            </Link>
            <h1 className="gg-page-header__title" style={{ marginTop: '8px' }}>Order #{order.id}</h1>
            <p className="gg-page-header__sub">
              Placed on {formatDateTime(order.createdAt)} · {order.paymentMethod}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <span className="gg-badge glass-lavender" style={{ padding: '8px 14px' }}>
              Status: {order.status}
            </span>
            <span className="gg-badge glass-pearl" style={{ padding: '8px 14px' }}>
              Payment: {order.paymentStatus}
            </span>
            <Link to={`/track-order/${order.id}`} className="btn-secondary">
              <Truck size={15} aria-hidden="true" />
              <span>Track Order</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container gg-two-col">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="gg-panel">
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '14px' }}>
                Purchased Pieces ({order.items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    style={{
                      display: 'flex',
                      gap: '14px',
                      alignItems: 'center',
                      paddingBottom: '12px',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{
                        width: '68px',
                        height: '85px',
                        objectFit: 'cover',
                        objectPosition: 'top center',
                        border: '1px solid var(--color-border)',
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <Link to={`/product/${item.productId}`} style={{ fontWeight: 600 }}>
                        {item.name}
                      </Link>
                      <p style={{ fontSize: '0.82rem', color: 'var(--color-grey)' }}>
                        Size: {item.size} · Colour: {item.colour} · Qty: {item.quantity}
                      </p>
                    </div>
                    <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                  </div>
                ))}
              </div>
            </div>

            {(canCustomerCancel(order.status) || canCustomerReturn(order.status)) && (
              <div className="gg-panel">
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: '10px' }}>
                  Order Requests
                </h2>
                {actionMode === 'none' ? (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {canCustomerCancel(order.status) && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setActionMode('cancel');
                          setFeedback('');
                        }}
                      >
                        <XCircle size={15} aria-hidden="true" />
                        <span>Request Cancellation</span>
                      </button>
                    )}
                    {canCustomerReturn(order.status) && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setActionMode('return');
                          setFeedback('');
                        }}
                      >
                        <RotateCcw size={15} aria-hidden="true" />
                        <span>Request Return</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleActionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <label htmlFor="order-action-reason" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                      {actionMode === 'cancel' ? 'Reason for cancellation *' : 'Reason for return *'}
                    </label>
                    <input
                      id="order-action-reason"
                      className="gg-input"
                      placeholder={actionMode === 'cancel' ? 'e.g. Ordered incorrect size' : 'e.g. Size exchange or fit preference'}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                    {feedback && (
                      <p role="alert" style={{ color: 'var(--color-error)', fontSize: '0.82rem' }}>
                        {feedback}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button type="submit" className="btn-primary">
                        {actionMode === 'cancel' ? 'Confirm Cancellation' : 'Submit Return Request'}
                      </button>
                      <button type="button" className="btn-secondary" onClick={() => setActionMode('none')}>
                        Close
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          <aside className="gg-panel glass-floating" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem' }}>Summary &amp; Delivery</h2>
            <div className="glass-pearl" style={{ padding: '12px', borderRadius: 'var(--radius-xs)' }}>
              <span className="editorial-eyebrow">Shipping Snapshot</span>
              <p style={{ fontWeight: 600, marginTop: '4px' }}>{order.shippingAddress.fullName}</p>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-graphite)' }}>
                {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--color-graphite)' }}>
                {order.shippingAddress.phone} · {order.customerEmail}
              </p>
            </div>

            <div>
              <div className="gg-summary-row">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              {order.couponDiscount > 0 && (
                <div className="gg-summary-row" style={{ color: 'var(--color-success)' }}>
                  <span>Coupon ({order.couponCode})</span>
                  <span>-{formatINR(order.couponDiscount)}</span>
                </div>
              )}
              <div className="gg-summary-row">
                <span>Shipping</span>
                <span>{order.shippingFee === 0 ? 'Complimentary' : formatINR(order.shippingFee)}</span>
              </div>
              <div className="gg-summary-row gg-summary-total">
                <span>Total</span>
                <span>{formatINR(order.totalPayable)}</span>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
