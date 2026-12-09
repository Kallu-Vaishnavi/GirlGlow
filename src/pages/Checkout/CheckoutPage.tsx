import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Tag, ShieldAlert } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { validateCoupon } from '@/data/coupons';
import { formatINR } from '@/utils/format';
import { DemoOrder } from '@/types';
import { SeoHead } from '@/components/Seo/SeoHead';

const FREE_SHIPPING_THRESHOLD = 2999;

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotal, user, addresses, placeDemoOrder } = useStore();
  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];

  const [fullName, setFullName] = useState(defaultAddr?.fullName || user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(defaultAddr?.phone || user.phone);
  const [line1, setLine1] = useState(defaultAddr?.line1 || '');
  const [line2, setLine2] = useState(defaultAddr?.line2 || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [state, setState] = useState(defaultAddr?.state || '');
  const [pincode, setPincode] = useState(defaultAddr?.pincode || '');
  const [paymentMethod, setPaymentMethod] = useState('Demo UPI / Card Simulation');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [formError, setFormError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<DemoOrder | null>(null);

  const activeCouponResult = appliedCode
    ? validateCoupon(appliedCode, cartSubtotal)
    : { valid: false, discountAmount: 0, message: '' };

  const discountAmount = activeCouponResult.valid ? activeCouponResult.discountAmount : 0;
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const shippingFee =
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD || discountedSubtotal === 0 ? 0 : 149;
  const finalPayable = discountedSubtotal + shippingFee;

  const handleApplyCoupon = () => {
    const result = validateCoupon(couponInput, cartSubtotal);
    setCouponFeedback({ valid: result.valid, message: result.message });
    if (result.valid && result.coupon) {
      setAppliedCode(result.coupon.code);
    } else {
      setAppliedCode('');
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !line1.trim() || !city.trim() || !state.trim() || !/^\d{6}$/.test(pincode.trim())) {
      setFormError('Please complete all required delivery details and enter a valid 6-digit PIN code.');
      return;
    }
    setFormError('');

    const created = placeDemoOrder({
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        image: item.image,
        size: item.size,
        colour: item.colour,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      subtotal: cartSubtotal,
      couponCode: activeCouponResult.valid ? appliedCode : undefined,
      couponDiscount: discountAmount,
      shippingFee,
      totalPayable: finalPayable,
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      shippingAddress: {
        label: 'Checkout Address',
        fullName: fullName.trim(),
        phone: phone.trim(),
        line1: line1.trim(),
        line2: line2.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
      },
      paymentMethod,
    });

    setCompletedOrder(created);
  };

  if (completedOrder) {
    return (
      <section className="section-pad">
        <div className="container-narrow">
          <div className="gg-panel" style={{ textAlign: 'center', padding: 'clamp(28px, 5vw, 52px)' }}>
            <CheckCircle2
              size={44}
              color="var(--color-success)"
              style={{ marginInline: 'auto' }}
              aria-hidden="true"
            />
            <p className="editorial-eyebrow" style={{ marginTop: '14px' }}>
              Frontend Demonstration Order Recorded
            </p>
            <h1 className="editorial-heading" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', marginTop: '8px' }}>
              Thank you, {completedOrder.customerName}
            </h1>
            <p style={{ color: 'var(--color-grey)', marginTop: '10px', maxWidth: '540px', marginInline: 'auto' }}>
              Your simulated order <strong>{completedOrder.id}</strong> has been saved locally in your browser. No real payment was charged.
            </p>

            <div
              style={{
                marginTop: '24px',
                padding: '18px',
                backgroundColor: 'var(--color-ivory)',
                border: '1px solid var(--color-border)',
                textAlign: 'left',
                maxWidth: '520px',
                marginInline: 'auto',
              }}
            >
              <div className="gg-summary-row">
                <span>Order Reference</span>
                <strong>{completedOrder.id}</strong>
              </div>
              <div className="gg-summary-row">
                <span>Status</span>
                <span>{completedOrder.status}</span>
              </div>
              <div className="gg-summary-row">
                <span>Items</span>
                <span>{completedOrder.items.reduce((s, i) => s + i.quantity, 0)}</span>
              </div>
              <div className="gg-summary-row gg-summary-total">
                <span>Demo Total</span>
                <span>{formatINR(completedOrder.totalPayable)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '24px' }}>
              <Link to="/orders" className="btn-primary">
                View Demo Order History
              </Link>
              <Link to="/" className="btn-secondary">
                Return to Storefront
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div>
      <SeoHead
        title="Checkout (Demo) | GirlGlow"
        description="Frontend checkout demonstration for GirlGlow with GLOW10 coupon validation and local order confirmation."
      />
      <section className="gg-page-header gg-surface-champagne-fade">
        <div className="container">
          <span className="editorial-eyebrow">Frontend Checkout Demonstration</span>
          <h1 className="gg-page-header__title">Checkout</h1>
          <p className="gg-page-header__sub">
            This is a local frontend checkout simulation. No real payment gateway is connected and no real payments are processed.
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '18px',
            }}
            aria-label="Checkout progress"
          >
            <span className="gg-badge glass-lavender" style={{ padding: '7px 14px', fontSize: '0.7rem' }}>
              1 · Delivery Details
            </span>
            <span className="gg-badge glass-lavender" style={{ padding: '7px 14px', fontSize: '0.7rem' }}>
              2 · Promo &amp; Payment (Demo)
            </span>
            <span className="gg-badge glass-pearl" style={{ padding: '7px 14px', fontSize: '0.7rem', color: 'var(--color-grey)' }}>
              3 · Confirmation
            </span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {cart.length === 0 ? (
            <div className="gg-empty-state">
              <h2>Your shopping bag is empty</h2>
              <p>Add pieces to your bag before checking out.</p>
              <Link to="/new-arrivals" className="btn-primary">
                Browse Collection
              </Link>
            </div>
          ) : (
            <div className="gg-two-col">
              <form className="gg-panel" onSubmit={handleSubmitOrder} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="gg-notice" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  <span>
                    <strong>Demonstration Mode:</strong> Submitting this form creates a local demo order in LocalStorage. No real payment is collected.
                  </span>
                </div>

                <div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '14px' }}>
                    1. Customer &amp; Delivery Details
                  </h2>
                  <div className="gg-form-grid">
                    <div className="gg-field">
                      <label htmlFor="chk-name">Full Name *</label>
                      <input
                        id="chk-name"
                        className="gg-input"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="gg-field">
                      <label htmlFor="chk-email">Email Address *</label>
                      <input
                        id="chk-email"
                        type="email"
                        className="gg-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="gg-field">
                      <label htmlFor="chk-phone">Phone Number *</label>
                      <input
                        id="chk-phone"
                        className="gg-input"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="gg-field">
                      <label htmlFor="chk-pin">PIN Code (6 digits) *</label>
                      <input
                        id="chk-pin"
                        className="gg-input"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="560038"
                        required
                      />
                    </div>
                    <div className="gg-field gg-field--full">
                      <label htmlFor="chk-line1">Address Line 1 *</label>
                      <input
                        id="chk-line1"
                        className="gg-input"
                        value={line1}
                        onChange={(e) => setLine1(e.target.value)}
                        required
                      />
                    </div>
                    <div className="gg-field gg-field--full">
                      <label htmlFor="chk-line2">Landmark / Apartment (Optional)</label>
                      <input
                        id="chk-line2"
                        className="gg-input"
                        value={line2}
                        onChange={(e) => setLine2(e.target.value)}
                      />
                    </div>
                    <div className="gg-field">
                      <label htmlFor="chk-city">City *</label>
                      <input
                        id="chk-city"
                        className="gg-input"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                      />
                    </div>
                    <div className="gg-field">
                      <label htmlFor="chk-state">State *</label>
                      <input
                        id="chk-state"
                        className="gg-input"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '12px' }}>
                    2. Payment Method (Simulated)
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[
                      'Demo UPI / Card Simulation',
                      'Cash on Delivery (Demo)',
                      'Demo NetBanking Simulation',
                    ].map((opt) => (
                      <label
                        key={opt}
                        className={paymentMethod === opt ? 'glass-lavender' : 'glass-ultra-clear'}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '12px',
                          borderRadius: 'var(--radius-xs)',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === opt}
                          onChange={() => setPaymentMethod(opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {formError && (
                  <p role="alert" style={{ color: 'var(--color-error)', fontSize: '0.86rem', fontWeight: 600 }}>
                    {formError}
                  </p>
                )}

                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                  Place Demo Order ({formatINR(finalPayable)})
                </button>
              </form>

              <aside className="gg-panel glass-floating" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem' }}>
                  Order Summary
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '280px', overflowY: 'auto' }}>
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '12px',
                        paddingBottom: '10px',
                        borderBottom: '1px solid var(--color-border)',
                        fontSize: '0.86rem',
                      }}
                    >
                      <div>
                        <p style={{ fontWeight: 600 }}>{item.name}</p>
                        <p style={{ color: 'var(--color-grey)', fontSize: '0.78rem' }}>
                          {item.size} · {item.colour} × {item.quantity}
                        </p>
                      </div>
                      <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <label htmlFor="coupon-code" className="sr-only">
                    Coupon Code
                  </label>
                  <input
                    id="coupon-code"
                    className="gg-input"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Try GLOW10 or STORY15"
                  />
                  <button type="button" className="btn-secondary" onClick={handleApplyCoupon}>
                    <Tag size={15} aria-hidden="true" />
                    <span>Apply</span>
                  </button>
                </div>

                {couponFeedback && (
                  <p
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: couponFeedback.valid ? 'var(--color-success)' : 'var(--color-error)',
                    }}
                  >
                    {couponFeedback.message}
                  </p>
                )}

                <div>
                  <div className="gg-summary-row">
                    <span>Bag Subtotal</span>
                    <span>{formatINR(cartSubtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="gg-summary-row" style={{ color: 'var(--color-success)' }}>
                      <span>Coupon ({appliedCode})</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="gg-summary-row">
                    <span>Shipping</span>
                    <span>{shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}</span>
                  </div>
                  <div className="gg-summary-row gg-summary-total">
                    <span>Final Payable (Demo)</span>
                    <span>{formatINR(finalPayable)}</span>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
