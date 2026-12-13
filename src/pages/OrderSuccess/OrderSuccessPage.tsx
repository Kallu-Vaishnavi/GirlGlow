import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Package, Truck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatDateTime, formatINR } from '@/utils/format';
import { MOTION_EASE } from '@/motion/tokens';
import { SeoHead } from '@/components/Seo/SeoHead';

export const OrderSuccessPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useStore();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <section className="section-pad">
        <SeoHead title="Order Not Found | GirlGlow" description="Locate your GirlGlow order details." />
        <div className="container-narrow">
          <div className="gg-panel glass-pearl gg-empty-state">
            <Package size={40} strokeWidth={1.3} color="var(--color-deep-lavender)" aria-hidden="true" />
            <h1>Order Reference Not Found</h1>
            <p>
              We could not locate order <strong>{orderId}</strong> in this browser&apos;s storage. Orders created locally are stored per browser and device.
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/track-order" className="btn-primary">
                Look Up Order ID
              </Link>
              <Link to="/orders" className="btn-secondary">
                View Order History
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const isCod = order.paymentStatus === 'COD Payable';

  return (
    <section className="section-pad">
      <SeoHead
        title={`Order ${order.id} Confirmed | GirlGlow`}
        description={`Confirmation summary for GirlGlow order ${order.id}.`}
      />
      <div className="container-narrow">
        <div
          className="gg-panel glass-pearl"
          style={{
            padding: 'clamp(28px, 5vw, 52px)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <motion.svg
            width="68"
            height="68"
            viewBox="0 0 68 68"
            fill="none"
            aria-hidden="true"
            initial={prefersReducedMotion ? undefined : { scale: 0.85, opacity: 0 }}
            animate={prefersReducedMotion ? undefined : { scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: MOTION_EASE.precision }}
          >
            <circle
              cx="34"
              cy="34"
              r="31"
              fill="rgba(220, 229, 216, 0.72)"
              stroke="#344C3C"
              strokeWidth="2"
            />
            <motion.path
              d="M21 35L30 44L47 26"
              stroke="#344C3C"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={60}
              initial={prefersReducedMotion ? false : { strokeDashoffset: 60 }}
              animate={prefersReducedMotion ? false : { strokeDashoffset: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: MOTION_EASE.editorial }}
            />
          </motion.svg>

          <span className="editorial-eyebrow">
            {isCod ? 'Cash on Delivery Order Recorded' : 'Order Recorded (Simulated Online Payment UI)'}
          </span>
          <h1 className="editorial-heading" style={{ fontSize: 'clamp(1.9rem, 3.8vw, 2.75rem)' }}>
            Thank you, {order.customerName}
          </h1>
          <p style={{ maxWidth: '560px', color: 'var(--color-graphite)', lineHeight: 1.65 }}>
            {isCod
              ? `Your Cash on Delivery order ${order.id} has been recorded in this browser. No external courier dispatch or payment gateway is connected.`
              : `Your order ${order.id} has been recorded with status "${order.paymentStatus}". No payment gateway was contacted and no card or UPI account was charged.`}
          </p>

          <div
            className="glass-lavender"
            style={{
              width: '100%',
              maxWidth: '580px',
              padding: '20px',
              borderRadius: 'var(--radius-xs)',
              textAlign: 'left',
              marginTop: '6px',
            }}
          >
            <div className="gg-summary-row">
              <span>Order Reference</span>
              <strong>{order.id}</strong>
            </div>
            <div className="gg-summary-row">
              <span>Placed On</span>
              <span>{formatDateTime(order.createdAt)}</span>
            </div>
            <div className="gg-summary-row">
              <span>Order Status</span>
              <span className="gg-badge glass-sage">{order.status}</span>
            </div>
            <div className="gg-summary-row">
              <span>Payment Status</span>
              <span className="gg-badge glass-pearl">{order.paymentStatus}</span>
            </div>
            <div className="gg-summary-row">
              <span>Delivering To</span>
              <span style={{ textAlign: 'right', maxWidth: '300px' }}>
                {order.shippingAddress.line1}, {order.shippingAddress.city} — {order.shippingAddress.pincode}
              </span>
            </div>
            <div className="gg-summary-row">
              <span>Items</span>
              <span>{order.items.reduce((s, i) => s + i.quantity, 0)}</span>
            </div>
            <div className="gg-summary-row gg-summary-total">
              <span>Total Amount</span>
              <span>{formatINR(order.totalPayable)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginTop: '10px' }}>
            <Link to={`/account/orders/${order.id}`} className="btn-primary">
              <Package size={15} aria-hidden="true" />
              <span>View My Order</span>
            </Link>
            <Link to={`/track-order/${order.id}`} className="btn-secondary">
              <Truck size={15} aria-hidden="true" />
              <span>Track My Order</span>
            </Link>
            <Link to="/new-arrivals" className="btn-glass">
              <span>Continue Shopping</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
