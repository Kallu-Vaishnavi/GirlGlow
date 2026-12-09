import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, Copy, Check } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatINR } from '@/utils/format';
import { SeoHead } from '@/components/Seo/SeoHead';
import { ConfirmDialog } from '@/components/Modal/ConfirmDialog';
import { Button } from '@/components/Buttons/Button';

const FREE_SHIPPING_THRESHOLD = 2999;

export const CartPage: React.FC = () => {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart, clearCart, showToast } = useStore();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const shippingFee = cartSubtotal >= FREE_SHIPPING_THRESHOLD || cartSubtotal === 0 ? 0 : 149;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText('GLOW10');
    } catch {
      // Fallback silently if clipboard unavailable
    }
    setCopiedCode(true);
    showToast('Copied promo code GLOW10.', 'success');
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div>
      <SeoHead
        title="Shopping Bag | GirlGlow"
        description="Review items in your GirlGlow shopping bag, adjust quantities, and proceed to demo checkout."
      />
      <section className="gg-page-header gg-surface-champagne-fade">
        <div className="container">
          <span className="editorial-eyebrow">Your Selection</span>
          <h1 className="gg-page-header__title">Shopping Bag</h1>
          <p className="gg-page-header__sub">
            Review your selected pieces, adjust sizes or quantities, and proceed to our frontend checkout demonstration.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {cart.length === 0 ? (
            <div className="gg-empty-state">
              <ShoppingBag size={42} strokeWidth={1.3} color="var(--color-walnut)" aria-hidden="true" />
              <h2>Your shopping bag is empty</h2>
              <p>
                Discover contemporary western tailoring, festive sarees, dresses, denim, and accessories.
              </p>
              <Link to="/" className="btn-primary">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="gg-two-col">
              <div className="gg-panel" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 500 }}>
                    Items ({cart.reduce((s, i) => s + i.quantity, 0)})
                  </h2>
                  <Button
                    type="button"
                    variant="text"
                    onClick={() => setConfirmClearOpen(true)}
                  >
                    Clear Bag
                  </Button>
                </div>

                {cart.map((item) => (
                  <div
                    key={item.key}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '96px 1fr',
                      gap: '16px',
                      paddingBottom: '18px',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <Link
                      to={`/product/${item.productId}`}
                      style={{
                        aspectRatio: '4 / 5',
                        backgroundColor: 'var(--color-ivory)',
                        border: '1px solid var(--color-border)',
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: item.category === 'accessories' ? 'contain' : 'cover',
                          objectPosition: item.category === 'accessories' ? 'center' : 'top center',
                        }}
                      />
                    </Link>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                        <Link
                          to={`/product/${item.productId}`}
                          style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 500 }}
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Remove ${item.name}`}
                          style={{ color: 'var(--color-grey)', padding: '4px' }}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>

                      <p style={{ fontSize: '0.84rem', color: 'var(--color-grey)' }}>
                        Size: <strong>{item.size}</strong> · Colour: <strong>{item.colour}</strong>
                      </p>
                      <p style={{ fontSize: '0.84rem', color: 'var(--color-grey)' }}>
                        Unit Price: {formatINR(item.unitPrice)}
                      </p>

                      <div
                        style={{
                          marginTop: 'auto',
                          paddingTop: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '10px',
                        }}
                      >
                        <div className="gg-qty">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>

                        <strong style={{ fontSize: '1.04rem' }}>
                          {formatINR(item.unitPrice * item.quantity)}
                        </strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <aside className="gg-panel glass-floating" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 500 }}>
                  Bag Summary
                </h2>

                <div className="gg-summary-row">
                  <span>Subtotal</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                <div className="gg-summary-row">
                  <span>Estimated Shipping</span>
                  <span>{shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}</span>
                </div>
                <div className="gg-summary-row gg-summary-total">
                  <span>Estimated Total</span>
                  <span>{formatINR(cartSubtotal + shippingFee)}</span>
                </div>

                <div className="gg-notice" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                  <span>
                    Apply demo coupon <strong>GLOW10</strong> at checkout for 10% off orders above ₹1,499.
                  </span>
                  <Button
                    type="button"
                    variant="tertiary"
                    success={copiedCode}
                    successLabel="Copied"
                    onClick={handleCopyCode}
                    style={{ minHeight: '34px', padding: '5px 12px', fontSize: '0.7rem' }}
                  >
                    {copiedCode ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    <span>Copy GLOW10</span>
                  </Button>
                </div>

                <Link to="/checkout" className="btn-primary" style={{ width: '100%' }}>
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/new-arrivals" className="btn-secondary" style={{ width: '100%' }}>
                  Continue Browsing
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear Shopping Bag?"
        description="This removes all currently saved items from your local shopping bag."
        confirmLabel="Clear Bag"
        cancelLabel="Keep Items"
        onConfirm={clearCart}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
