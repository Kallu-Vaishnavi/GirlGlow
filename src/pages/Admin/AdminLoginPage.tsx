import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { EDITORIAL_MEDIA } from '@/data/categories';
import { isValidEmail, normalizeEmail } from '@/utils/auth';
import { SeoHead } from '@/components/Seo/SeoHead';
import '@/pages/Auth/AuthPage.css';

export const AdminLoginPage: React.FC = () => {
  const { adminAuthenticated, adminSignIn } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (adminAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (!password) {
      setError('Please enter your administrator password.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    window.setTimeout(() => {
      const res = adminSignIn(cleanEmail, password);
      if (!res.ok) {
        setError(res.error || 'Invalid administrator credentials.');
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
      navigate('/admin', { replace: true });
    }, 300);
  };

  return (
    <div className="gg-auth-page">
      <SeoHead
        title="Admin Sign In | GirlGlow"
        description="Local merchandising and order management sign in for GirlGlow."
        canonicalPath="/admin/login"
      />
      <div className="container">
        <div className="gg-auth-shell">
          <aside className="gg-auth-visual" aria-label="GirlGlow Merchandising Studio">
            <img
              src={EDITORIAL_MEDIA.ethnicBanner}
              alt="GirlGlow seasonal atelier collection"
              className="gg-auth-visual__img"
            />
            <div className="gg-auth-visual__scrim" />
            <div className="gg-auth-visual__content">
              <span className="gg-auth-visual__eyebrow">GirlGlow Backoffice</span>
              <h2 className="gg-auth-visual__title">Merchandising &amp; Order Console.</h2>
              <p className="gg-auth-visual__copy">
                Manage catalogue pricing, inventory availability, coupon rules, order status transitions, and local return requests.
              </p>
              <div className="gg-auth-visual__pill glass-dark-editorial">
                <ShieldCheck size={16} color="var(--color-lavender-mist)" aria-hidden="true" />
                <span>Isolated local session workspace</span>
              </div>
            </div>
          </aside>

          <section className="gg-auth-form-panel glass-pearl" aria-label="Admin authentication">
            <div className="gg-auth-head">
              <span className="editorial-eyebrow">Restricted Workspace</span>
              <h1 className="gg-auth-head__title">Admin Sign In</h1>
              <p className="gg-auth-head__sub">
                Enter your GirlGlow administrator credentials to access catalogue and order controls.
              </p>
            </div>

            <form className="gg-auth-form" onSubmit={handleSubmit} noValidate>
              {error && (
                <div className="gg-auth-alert gg-auth-alert--error" role="alert">
                  <AlertCircle size={17} color="var(--color-rosewood)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div className="gg-field">
                <label htmlFor="admin-email">Administrator Email</label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  className="gg-input"
                  placeholder="admin@girlglow.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="gg-field">
                <label htmlFor="admin-password">Password</label>
                <div className="gg-input-wrap">
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="gg-input gg-input--with-toggle"
                    placeholder="Enter administrator password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    className="gg-password-toggle"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="gg-auth-spinner" aria-hidden="true" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <Lock size={15} aria-hidden="true" />
                    <span>Sign In to Admin Suite</span>
                  </>
                )}
              </button>
            </form>

            <div className="gg-auth-disclosure glass-lavender">
              <span>
                <strong>Client-Side Security Limitation:</strong> This frontend-only admin panel stores overrides in browser storage and is not secured by server-side RBAC.
              </span>
              <div style={{ marginTop: '6px' }}>
                <button
                  type="button"
                  className="gg-auth-text-link"
                  onClick={() => {
                    setEmail('admin@girlglow.in');
                    setPassword('AtelierAdmin@2026');
                    setError('');
                  }}
                >
                  Fill local preview admin credentials (admin@girlglow.in)
                </button>
              </div>
            </div>

            <div className="gg-auth-footer-switch">
              <span>Customer storefront?</span>
              <Link to="/login" className="gg-auth-text-link">
                Customer Sign In
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
