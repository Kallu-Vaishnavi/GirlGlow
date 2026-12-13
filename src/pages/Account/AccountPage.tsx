import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { User, MapPin, Heart, Package, LogOut, Plus, Trash2, LayoutDashboard } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatDateShort, formatINR } from '@/utils/format';
import { SeoHead } from '@/components/Seo/SeoHead';

export const AccountPage: React.FC = () => {
  const {
    user,
    addresses,
    orders,
    wishlist,
    updateUserProfile,
    signOut,
    addAddress,
    removeAddress,
    setDefaultAddress,
  } = useStore();
  const navigate = useNavigate();

  const [nameInput, setNameInput] = useState(user.name);
  const [phoneInput, setPhoneInput] = useState(user.phone);

  useEffect(() => {
    setNameInput(user.name);
    setPhoneInput(user.phone);
  }, [user.name, user.phone]);

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine1.trim() || !addrCity.trim() || !addrState.trim() || !addrPin.trim()) return;
    addAddress({
      label: addrLabel.trim() || 'Saved',
      fullName: user.name,
      phone: user.phone,
      line1: addrLine1.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      pincode: addrPin.trim(),
      isDefault: addresses.length === 0,
    });
    setAddrLine1('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
    setShowAddrForm(false);
  };

  if (!user.loggedIn) {
    return <Navigate to="/login" state={{ from: '/account' }} replace />;
  }

  return (
    <div>
      <SeoHead
        title="My Account | GirlGlow"
        description="Manage your GirlGlow profile details, saved delivery addresses, wishlist, and order history."
      />
      <section className="gg-page-header gg-surface-champagne-fade">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '16px', alignItems: 'flex-end' }}>
          <div>
            <span className="editorial-eyebrow">GirlGlow Atelier Member</span>
            <h1 className="gg-page-header__title">Welcome, {user.name}</h1>
            <p className="gg-page-header__sub">
              Member since {user.memberSince} · {user.email}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/admin" className="btn-secondary">
              <LayoutDashboard size={15} aria-hidden="true" />
              <span>Merchandising Overview</span>
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                signOut();
                navigate('/login');
              }}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '24px' }}>
          {/* Quick stats */}
          <div className="gg-panel" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <User size={18} color="var(--color-walnut)" aria-hidden="true" />
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem' }}>Profile Details</h2>
            </div>
            <div className="gg-field">
              <label htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                className="gg-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
            </div>
            <div className="gg-field">
              <label htmlFor="prof-phone">Phone</label>
              <input
                id="prof-phone"
                className="gg-input"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (!nameInput.trim()) return;
                updateUserProfile({ name: nameInput.trim(), phone: phoneInput.trim() });
              }}
            >
              Save Profile Changes
            </button>
          </div>

          {/* Saved Addresses */}
          <div className="gg-panel" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MapPin size={18} color="var(--color-walnut)" aria-hidden="true" />
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem' }}>Saved Addresses</h2>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: '36px', padding: '6px 12px', fontSize: '0.72rem' }}
                onClick={() => setShowAddrForm((v) => !v)}
              >
                <Plus size={14} aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>

            {showAddrForm && (
              <form onSubmit={handleAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', backgroundColor: 'var(--color-ivory)', border: '1px solid var(--color-border)' }}>
                <input className="gg-input" placeholder="Label (Home / Studio)" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} />
                <input className="gg-input" placeholder="Address Line 1 *" value={addrLine1} onChange={(e) => setAddrLine1(e.target.value)} required />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input className="gg-input" placeholder="City *" value={addrCity} onChange={(e) => setAddrCity(e.target.value)} required />
                  <input className="gg-input" placeholder="State *" value={addrState} onChange={(e) => setAddrState(e.target.value)} required />
                </div>
                <input className="gg-input" placeholder="PIN Code *" value={addrPin} onChange={(e) => setAddrPin(e.target.value)} required />
                <button type="submit" className="btn-primary" style={{ minHeight: '38px' }}>Save Address</button>
              </form>
            )}

            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={addr.isDefault ? 'glass-lavender' : 'glass-ultra-clear'}
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-xs)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.86rem' }}>
                    {addr.label} {addr.isDefault && '· Default'}
                  </strong>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr.id)}
                        style={{ fontSize: '0.75rem', color: 'var(--color-walnut)', fontWeight: 600 }}
                      >
                        Make Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeAddress(addr.id)}
                      aria-label={`Remove ${addr.label} address`}
                      style={{ color: 'var(--color-grey)' }}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-grey)', marginTop: '4px' }}>
                  {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
                </p>
              </div>
            ))}
          </div>

          {/* Orders & Wishlist Overview */}
          <div className="gg-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Package size={18} color="var(--color-walnut)" aria-hidden="true" />
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem' }}>Activity Summary</h2>
            </div>

            <div className="gg-summary-row">
              <span>Orders Placed</span>
              <strong>{orders.length}</strong>
            </div>
            <div className="gg-summary-row">
              <span>Saved Wishlist Pieces</span>
              <strong>{wishlist.length}</strong>
            </div>

            {orders.slice(0, 2).map((o) => (
              <div key={o.id} className="glass-ultra-clear" style={{ padding: '10px 12px', borderRadius: 'var(--radius-xs)', fontSize: '0.82rem' }}>
                <strong>{o.id}</strong> · {formatDateShort(o.createdAt)} · {formatINR(o.totalPayable)}
              </div>
            ))}

            <div style={{ display: 'flex', gap: '10px', marginTop: 'auto', flexWrap: 'wrap' }}>
              <Link to="/orders" className="btn-secondary" style={{ flex: 1 }}>
                <Package size={15} aria-hidden="true" />
                <span>Orders</span>
              </Link>
              <Link to="/wishlist" className="btn-secondary" style={{ flex: 1 }}>
                <Heart size={15} aria-hidden="true" />
                <span>Wishlist</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
