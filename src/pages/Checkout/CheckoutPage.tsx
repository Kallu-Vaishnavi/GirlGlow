import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Loader2,
  MapPin,
  ShieldAlert,
  Tag,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { validateCoupon } from '@/data/coupons';
import {
  calculateTotalsInPaise,
  formatINR,
  isValidIndianPhone,
  isValidIndianPincode,
} from '@/utils/format';
import { isValidEmail } from '@/utils/auth';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import { SeoHead } from '@/components/Seo/SeoHead';

type CheckoutStep = 1 | 2 | 3;

const PAYMENT_OPTIONS = [
  {
    id: 'Cash on Delivery (COD)',
    title: 'Cash on Delivery (COD)',
    detail: 'Pay upon delivery. Recorded immediately as a confirmed COD order in this storefront.',
    simulatedOnline: false,
  },
  {
    id: 'UPI (Simulated Preview)',
    title: 'UPI',
    detail: 'Frontend payment UI preview — records order as Pending Verification without charging.',
    simulatedOnline: true,
  },
  {
    id: 'Debit / Credit Card (Simulated Preview)',
    title: 'Debit / Credit Card',
    detail: 'Frontend payment UI preview — no card numbers or CVVs are requested or stored.',
    simulatedOnline: true,
  },
  {
    id: 'Net Banking (Simulated Preview)',
    title: 'Net Banking',
    detail: 'Frontend payment UI preview — no bank credentials collected.',
    simulatedOnline: true,
  },
  {
    id: 'Wallets (Simulated Preview)',
    title: 'Digital Wallets',
    detail: 'Frontend payment UI preview — simulated online selection without charge.',
    simulatedOnline: true,
  },
];

export const CheckoutPage: React.FC = () => {
  const { cart, coupons, user, addresses, placeOrder } = useStore();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const defaultAddr = user.loggedIn
    ? addresses.find((a) => a.isDefault) ?? addresses[0]
    : undefined;

  const [step, setStep] = useState<CheckoutStep>(1);

  const [fullName, setFullName] = useState(
    defaultAddr?.fullName || (user.loggedIn ? user.name : '')
  );
  const [email, setEmail] = useState(user.loggedIn ? user.email : '');
  const [phone, setPhone] = useState(
    defaultAddr?.phone || (user.loggedIn ? user.phone : '')
  );
  const [line1, setLine1] = useState(defaultAddr?.line1 || '');
  const [line2, setLine2] = useState(defaultAddr?.line2 || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [state, setState] = useState(defaultAddr?.state || '');
  const [pincode, setPincode] = useState(defaultAddr?.pincode || '');
  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Studio'>('Home');

  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0].id);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const [stepError, setStepError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const prelimTotals = calculateTotalsInPaise(cart, 0);
  const activeCouponResult = appliedCode
    ? validateCoupon(appliedCode, prelimTotals.subtotalRupees, coupons)
    : { valid: false, discountAmount: 0, message: '' };

  const discountAmount = activeCouponResult.valid
    ? activeCouponResult.discountAmount
    : 0;
  const {
    subtotalRupees,
    shippingFeeRupees,
    totalRupees: finalPayable,
  } = calculateTotalsInPaise(cart, discountAmount);

  const applySavedAddress = (addrId: string) => {
    const picked = addresses.find((a) => a.id === addrId);
    if (!picked) return;
    setFullName(picked.fullName);
    setPhone(picked.phone);
    setLine1(picked.line1);
    setLine2(picked.line2 || '');
    setCity(picked.city);
    setState(picked.state);
    setPincode(picked.pincode);
    setStepError('');
  };

  const validateDeliveryStep = (): boolean => {
    if (!fullName.trim() || fullName.trim().length < 2) {
      setStepError('Please enter your full name.');
      return false;
    }
    if (!email.trim() || !isValidEmail(email)) {
      setStepError('Please enter a valid email address for order confirmation.');
      return false;
    }
    if (!isValidIndianPhone(phone)) {
      setStepError('Please enter a valid 10-digit Indian mobile number.');
      return false;
    }
    if (!isValidIndianPincode(pincode)) {
      setStepError('Please enter a valid 6-digit Indian PIN code.');
      return false;
    }
    if (!line1.trim() || !city.trim() || !state.trim()) {
      setStepError('Please complete your street address, city, and state.');
      return false;
    }
    setStepError('');
    return true;
  };

  const handleApplyCoupon = () => {
    const result = validateCoupon(couponInput, subtotalRupees, coupons);
    setCouponFeedback({ valid: result.valid, message: result.message });
    if (result.valid && result.coupon) {
      setAppliedCode(result.coupon.code);
    } else {
      setAppliedCode('');
    }
  };

  const handlePlaceOrder = () => {
    if (isSubmitting) return;
    if (!validateDeliveryStep()) {
      setStep(1);
      return;
    }
    setStepError('');
    setIsSubmitting(true);

    window.setTimeout(() => {
      const result = placeOrder({
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          image: item.image,
          size: item.size,
          colour: item.colour,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        subtotal: subtotalRupees,
        couponCode: activeCouponResult.valid ? appliedCode : undefined,
        couponDiscount: discountAmount,
        shippingFee: shippingFeeRupees,
        totalPayable: finalPayable,
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        shippingAddress: {
          label: addressType,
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

      if (!result.ok || !result.order) {
        setStepError(result.error || 'Unable to place your order. Please try again.');
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      navigate(`/order-success/${result.order.id}`, { replace: true });
    }, 320);
  };

  const selectedPaymentInfo =
    PAYMENT_OPTIONS.find((p) => p.id === paymentMethod) ?? PAYMENT_OPTIONS[0];

  return (
    <div>
      <SeoHead
        title="Checkout | GirlGlow"
        description="Complete delivery details, select Cash on Delivery or preview payment, apply promo codes such as GLOW10, and confirm your GirlGlow order."
        canonicalPath="/checkout"
      />
      <section className="gg-page-header gg-surface-champagne-fade">
        <div className="container">
          <span className="editorial-eyebrow">Secure Storefront Flow</span>
          <h1 className="gg-page-header__title">Checkout</h1>
          <p className="gg-page-header__sub">
            Review delivery details, select a payment method, and confirm your GirlGlow order.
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
            {[
              { n: 1 as CheckoutStep, label: '1 · Delivery Information' },
              { n: 2 as CheckoutStep, label: '2 · Payment Selection' },
              { n: 3 as CheckoutStep, label: '3 · Order Review' },
            ].map((item) => {
              const active = step === item.n;
              const done = step > item.n;
              return (
                <button
                  key={item.n}
                  type="button"
                  onClick={() => {
                    if (item.n < step || (item.n === 2 && validateDeliveryStep()) || (item.n === 3 && validateDeliveryStep())) {
                      setStep(item.n);
                    }
                  }}
                  className={`gg-badge ${
                    done ? 'glass-sage' : active ? 'glass-lavender' : 'glass-pearl'
                  }`}
                  style={{
                    padding: '8px 14px',
                    fontSize: '0.72rem',
                    borderColor: active ? 'var(--color-deep-lavender)' : undefined,
                  }}
                >
                  {done && <Check size={12} style={{ marginRight: '5px' }} aria-hidden="true" />}
                  {item.label}
                </button>
              );
            })}
            <span className="gg-badge glass-pearl" style={{ padding: '8px 14px', fontSize: '0.72rem', color: 'var(--color-grey)' }}>
              4 · Confirmation
            </span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {cart.length === 0 ? (
            <div className="gg-empty-state">
              <h2>Your shopping bag is empty</h2>
              <p>Add pieces to your bag before proceeding to checkout.</p>
              <Link to="/new-arrivals" className="btn-primary">
                Browse Collection
              </Link>
            </div>
          ) : (
            <div className="gg-two-col">
              <div className="gg-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {stepError && (
                  <div
                    role="alert"
                    className="gg-notice"
                    style={{
                      background: 'rgba(246, 221, 229, 0.65)',
                      borderLeftColor: 'var(--color-rosewood)',
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'center',
                    }}
                  >
                    <AlertCircle size={17} color="var(--color-rosewood)" aria-hidden="true" />
                    <span style={{ fontWeight: 500 }}>{stepError}</span>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step-1"
                      initial={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                      animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: 8 }}
                      transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }}>
                          Step 1 · Delivery Information
                        </h2>
                        {!user.loggedIn && (
                          <Link
                            to="/login"
                            state={{ from: '/checkout' }}
                            className="gg-auth-text-link"
                            style={{ fontSize: '0.8rem', fontWeight: 600 }}
                          >
                            Sign in for saved addresses
                          </Link>
                        )}
                      </div>

                      {user.loggedIn && addresses.length > 0 && (
                        <div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-grey)' }}>
                            Use a saved address:
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                            {addresses.map((addr) => (
                              <button
                                key={addr.id}
                                type="button"
                                className="gg-chip glass-lavender"
                                onClick={() => applySavedAddress(addr.id)}
                              >
                                <MapPin size={12} style={{ display: 'inline', marginRight: '5px' }} aria-hidden="true" />
                                {addr.label} ({addr.pincode})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="gg-form-grid">
                        <div className="gg-field">
                          <label htmlFor="chk-name">Full Name *</label>
                          <input
                            id="chk-name"
                            className="gg-input"
                            placeholder="Ananya Rao"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                          />
                        </div>
                        <div className="gg-field">
                          <label htmlFor="chk-email">Email Address *</label>
                          <input
                            id="chk-email"
                            type="email"
                            className="gg-input"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                        <div className="gg-field">
                          <label htmlFor="chk-phone">Indian Mobile Number *</label>
                          <input
                            id="chk-phone"
                            type="tel"
                            className="gg-input"
                            placeholder="+91 98450 21490"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                        </div>
                        <div className="gg-field">
                          <label htmlFor="chk-pin">PIN Code (6 digits) *</label>
                          <input
                            id="chk-pin"
                            className="gg-input"
                            placeholder="560038"
                            maxLength={6}
                            value={pincode}
                            onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          />
                        </div>
                        <div className="gg-field gg-field--full">
                          <label htmlFor="chk-line1">Address Line 1 *</label>
                          <input
                            id="chk-line1"
                            className="gg-input"
                            placeholder="House / Flat No., Street Name"
                            value={line1}
                            onChange={(e) => setLine1(e.target.value)}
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
                            placeholder="Bengaluru"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                          />
                        </div>
                        <div className="gg-field">
                          <label htmlFor="chk-state">State *</label>
                          <input
                            id="chk-state"
                            className="gg-input"
                            placeholder="Karnataka"
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>
                          Address Type
                        </span>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {(['Home', 'Work', 'Studio'] as const).map((type) => (
                            <button
                              key={type}
                              type="button"
                              className={`gg-size-pill ${addressType === type ? 'gg-size-pill--active' : ''}`}
                              onClick={() => setAddressType(type)}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => {
                            if (validateDeliveryStep()) setStep(2);
                          }}
                        >
                          <span>Continue to Payment</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step-2"
                      initial={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                      animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: 8 }}
                      transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
                    >
                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }}>
                        Step 2 · Payment Method Selection
                      </h2>

                      <div className="gg-notice" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                        <span>
                          <strong>Payment Security Notice:</strong> GirlGlow operates without a live payment gateway in this frontend environment. Card numbers, CVVs, and UPI PINs are never collected or stored. Cash on Delivery runs as a confirmed local order; online selections record orders as <em>Pending Verification (Simulated)</em>.
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {PAYMENT_OPTIONS.map((opt) => {
                          const selected = paymentMethod === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={selected ? 'glass-lavender' : 'glass-ultra-clear'}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '12px',
                                padding: '14px',
                                borderRadius: 'var(--radius-xs)',
                                cursor: 'pointer',
                              }}
                            >
                              <input
                                type="radio"
                                name="paymentMethod"
                                checked={selected}
                                onChange={() => setPaymentMethod(opt.id)}
                                style={{ marginTop: '4px', accentColor: 'var(--color-soft-black)' }}
                              />
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                  <strong>{opt.title}</strong>
                                  <span
                                    className={`gg-badge ${opt.simulatedOnline ? 'glass-pearl' : 'glass-sage'}`}
                                    style={{ fontSize: '0.62rem' }}
                                  >
                                    {opt.simulatedOnline ? 'Simulated UI' : 'Local Confirmed'}
                                  </span>
                                </div>
                                <p style={{ fontSize: '0.82rem', color: 'var(--color-graphite)', marginTop: '4px' }}>
                                  {opt.detail}
                                </p>
                              </div>
                            </label>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                        <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                          <ArrowLeft size={15} aria-hidden="true" />
                          <span>Back to Delivery</span>
                        </button>
                        <button type="button" className="btn-primary" onClick={() => setStep(3)}>
                          <span>Review Order</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step-3"
                      initial={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                      animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: 8 }}
                      transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
                    >
                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }}>
                        Step 3 · Review &amp; Confirm Order
                      </h2>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                        <div className="glass-pearl" style={{ padding: '14px', borderRadius: 'var(--radius-xs)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="editorial-eyebrow">Delivering To ({addressType})</span>
                            <button type="button" onClick={() => setStep(1)} style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-deep-lavender)' }}>
                              Edit
                            </button>
                          </div>
                          <p style={{ fontWeight: 600, marginTop: '6px' }}>{fullName}</p>
                          <p style={{ fontSize: '0.84rem', color: 'var(--color-graphite)' }}>
                            {line1}{line2 ? `, ${line2}` : ''}, {city}, {state} — {pincode}
                          </p>
                          <p style={{ fontSize: '0.82rem', color: 'var(--color-graphite)', marginTop: '4px' }}>
                            {phone} · {email}
                          </p>
                        </div>

                        <div className="glass-pearl" style={{ padding: '14px', borderRadius: 'var(--radius-xs)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="editorial-eyebrow">Payment Selection</span>
                            <button type="button" onClick={() => setStep(2)} style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-deep-lavender)' }}>
                              Change
                            </button>
                          </div>
                          <p style={{ fontWeight: 600, marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <CreditCard size={15} aria-hidden="true" />
                            <span>{selectedPaymentInfo.title}</span>
                          </p>
                          <p style={{ fontSize: '0.82rem', color: 'var(--color-graphite)', marginTop: '4px' }}>
                            Status on creation: <strong>{selectedPaymentInfo.simulatedOnline ? 'Pending Verification (Simulated)' : 'COD Payable'}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="glass-pearl" style={{ padding: '14px', borderRadius: 'var(--radius-xs)' }}>
                        <span className="editorial-eyebrow">Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                          {cart.map((item) => (
                            <div
                              key={item.key}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                                paddingBottom: '8px',
                                borderBottom: '1px solid var(--color-border)',
                                fontSize: '0.86rem',
                              }}
                            >
                              <div>
                                <strong>{item.name}</strong>
                                <p style={{ fontSize: '0.78rem', color: 'var(--color-grey)' }}>
                                  {item.size} · {item.colour} × {item.quantity}
                                </p>
                              </div>
                              <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                        <button type="button" className="btn-secondary" onClick={() => setStep(2)} disabled={isSubmitting}>
                          <ArrowLeft size={15} aria-hidden="true" />
                          <span>Back to Payment</span>
                        </button>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={handlePlaceOrder}
                          disabled={isSubmitting}
                          style={{ minWidth: '220px' }}
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 size={16} className="gg-auth-spinner" aria-hidden="true" />
                              <span>Confirming Order...</span>
                            </>
                          ) : (
                            <span>
                              {selectedPaymentInfo.simulatedOnline
                                ? `Record Order (${formatINR(finalPayable)})`
                                : `Place COD Order (${formatINR(finalPayable)})`}
                            </span>
                          )}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <aside className="gg-panel glass-floating" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem' }}>
                  Order Summary
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '260px', overflowY: 'auto' }}>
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
                    role="status"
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
                    <span>{formatINR(subtotalRupees)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="gg-summary-row" style={{ color: 'var(--color-success)' }}>
                      <span>Coupon ({appliedCode})</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="gg-summary-row">
                    <span>Shipping</span>
                    <span>{shippingFeeRupees === 0 ? 'Complimentary' : formatINR(shippingFeeRupees)}</span>
                  </div>
                  <div className="gg-summary-row gg-summary-total">
                    <span>Total Payable</span>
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
