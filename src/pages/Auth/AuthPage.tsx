import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { EDITORIAL_MEDIA } from '@/data/categories';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import {
  evaluatePasswordStrength,
  isValidEmail,
  normalizeEmail,
} from '@/utils/auth';
import { SeoHead } from '@/components/Seo/SeoHead';
import './AuthPage.css';

export type AuthMode = 'login' | 'register' | 'forgot-password';

interface AuthPageProps {
  mode: AuthMode;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
  general?: string;
}

const CAMPAIGN_COPY: Record<
  AuthMode,
  { eyebrow: string; title: string; copy: string; img: string; alt: string; pill: string }
> = {
  login: {
    eyebrow: 'GirlGlow Atelier',
    title: 'Welcome Back to Your Wardrobe.',
    copy: 'Access your curated wishlist, saved delivery addresses, and order history in one refined space.',
    img: EDITORIAL_MEDIA.westernBanner,
    alt: 'Model wearing warm champagne tailored linen blazer',
    pill: 'Curated modest silhouettes crafted with poise.',
  },
  register: {
    eyebrow: 'Join GirlGlow',
    title: 'Craft Your Personal Edit.',
    copy: 'Create a member profile for this browser session to organise wishlist favourites, addresses, and local orders.',
    img: EDITORIAL_MEDIA.ethnicBanner,
    alt: 'Models wearing ivory Anarkali and muted sage silk kurta palazzo set',
    pill: '6 Signature Categories · 300 Curated Pieces',
  },
  'forgot-password': {
    eyebrow: 'Account Assistance',
    title: 'Thoughtful Support Always.',
    copy: 'Verify recovery options or return directly to Sign In with clear guidance.',
    img: EDITORIAL_MEDIA.lookbookDresses,
    alt: 'Model wearing muted lavender pleated maxi dress',
    pill: 'Transparent security & honest local session handling.',
  },
};

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const { user, signIn, registerAccount } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/account';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [recoverySubmittedEmail, setRecoverySubmittedEmail] = useState<string | null>(
    null
  );

  // Reset form validation states cleanly on route switch without leaking stale errors
  useEffect(() => {
    setErrors({});
    setIsSubmitting(false);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setRecoverySubmittedEmail(null);
  }, [mode]);

  if (user.loggedIn && (mode === 'login' || mode === 'register')) {
    return <Navigate to={redirectTo} replace />;
  }

  const campaign = CAMPAIGN_COPY[mode];
  const strength = evaluatePasswordStrength(password);

  const handlePrefillPreview = () => {
    setEmail('ananya.rao@girlglow.in');
    setPassword('Glow@2026');
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = fullName.trim();
    const cleanEmail = normalizeEmail(email);
    const nextErrors: FormErrors = {};

    if (mode === 'register') {
      if (!cleanName) {
        nextErrors.fullName = 'Please enter your full name.';
      } else if (cleanName.length < 2) {
        nextErrors.fullName = 'Full name must be at least 2 characters.';
      }
    }

    if (!cleanEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!isValidEmail(cleanEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (mode === 'login') {
      if (!password) {
        nextErrors.password = 'Please enter your password.';
      } else if (password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters.';
      }
    }

    if (mode === 'register') {
      if (!password) {
        nextErrors.password = 'Please enter a password.';
      } else if (password.length < 8) {
        nextErrors.password = 'Use at least 8 characters with letters and a number.';
      }
      if (!confirmPassword) {
        nextErrors.confirmPassword = 'Please confirm your password.';
      } else if (password !== confirmPassword) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
      if (!acceptTerms) {
        nextErrors.terms = 'Please confirm acceptance of the Terms of Service and Privacy Policy.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    window.setTimeout(() => {
      if (mode === 'login') {
        const result = signIn(cleanEmail, password, rememberMe);
        if (!result.ok) {
          setErrors({ general: result.error || 'Unable to complete your request. Please try again.' });
          setIsSubmitting(false);
          return;
        }
        setIsSubmitting(false);
        navigate(redirectTo, { replace: true });
        return;
      }

      if (mode === 'register') {
        const result = registerAccount(cleanName, cleanEmail, password);
        if (!result.ok) {
          setErrors({ general: result.error || 'Unable to create your account right now.' });
          setIsSubmitting(false);
          return;
        }
        setIsSubmitting(false);
        navigate('/account', { replace: true });
        return;
      }

      // Honest password-recovery disclosure: no mail server or identity provider is connected
      setIsSubmitting(false);
      setRecoverySubmittedEmail(cleanEmail);
    }, 360);
  };

  const pageTitle =
    mode === 'login'
      ? 'Sign In | GirlGlow'
      : mode === 'register'
      ? 'Create Account | GirlGlow'
      : 'Reset Password | GirlGlow';

  const pageDesc =
    mode === 'login'
      ? 'Sign in to your GirlGlow account to access saved pieces, addresses, and local order history.'
      : mode === 'register'
      ? 'Create a GirlGlow storefront session profile for saved items and checkout.'
      : 'Check GirlGlow password recovery options and return to sign in.';

  return (
    <div className="gg-auth-page">
      <SeoHead title={pageTitle} description={pageDesc} canonicalPath={`/${mode}`} />

      <div className="container">
        <div className="gg-auth-shell">
          {/* Editorial Visual Campaign Panel */}
          <aside className="gg-auth-visual" aria-label="GirlGlow editorial showcase">
            <AnimatePresence mode="wait">
              <motion.img
                key={campaign.img}
                src={campaign.img}
                alt={campaign.alt}
                className="gg-auth-visual__img"
                initial={prefersReducedMotion ? undefined : { opacity: 0.45, scale: 1.02 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0.45 }}
                transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
              />
            </AnimatePresence>
            <div className="gg-auth-visual__scrim" />
            <div className="gg-auth-visual__content">
              <span className="gg-auth-visual__eyebrow">{campaign.eyebrow}</span>
              <h2 className="gg-auth-visual__title">{campaign.title}</h2>
              <p className="gg-auth-visual__copy">{campaign.copy}</p>
              <div className="gg-auth-visual__pill glass-dark-editorial">
                <Sparkles size={16} color="var(--color-lavender-mist)" aria-hidden="true" />
                <span>{campaign.pill}</span>
              </div>
            </div>
          </aside>

          {/* Elevated Pearl-Lavender Glass Auth Panel */}
          <section className="gg-auth-form-panel glass-pearl" aria-label="Customer authentication">
            {mode !== 'forgot-password' && (
              <div className="gg-auth-tabs" role="tablist" aria-label="Account view">
                <Link
                  to="/login"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`gg-auth-tab ${mode === 'login' ? 'gg-auth-tab--active' : ''}`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={`gg-auth-tab ${mode === 'register' ? 'gg-auth-tab--active' : ''}`}
                >
                  Create Account
                </Link>
              </div>
            )}

            <div className="gg-auth-head">
              <span className="editorial-eyebrow">GirlGlow Account</span>
              <h1 className="gg-auth-head__title">
                {mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                  ? 'Create Your Account'
                  : 'Password Recovery'}
              </h1>
              <p className="gg-auth-head__sub">
                {mode === 'login'
                  ? 'Enter your email address and password to access your GirlGlow profile.'
                  : mode === 'register'
                  ? 'Complete your profile details below to begin your curated GirlGlow session.'
                  : 'Enter your account email to check password recovery availability.'}
              </p>
            </div>

            {mode === 'forgot-password' && recoverySubmittedEmail ? (
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div className="gg-notice" role="status" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Info size={18} color="var(--color-deep-lavender)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  <div>
                    <strong style={{ display: 'block', marginBottom: '4px' }}>
                      Email Recovery Unavailable in Local Storefront
                    </strong>
                    <p style={{ color: 'var(--color-graphite)', lineHeight: 1.6 }}>
                      This storefront operates without a live authentication server or outbound mail
                      service, so a reset email has not been sent. Please return to Sign In or create a
                      fresh session account.
                    </p>
                  </div>
                </div>

                <Link to="/login" className="btn-primary" style={{ width: '100%' }}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>Return to Sign In</span>
                </Link>
                <Link to="/register" className="btn-secondary" style={{ width: '100%' }}>
                  Create Session Account
                </Link>
              </motion.div>
            ) : (
              <form className="gg-auth-form" onSubmit={handleSubmit} noValidate>
                {errors.general && (
                  <div className="gg-auth-alert gg-auth-alert--error" role="alert">
                    <AlertCircle size={17} color="var(--color-rosewood)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                    <span>{errors.general}</span>
                  </div>
                )}

                {mode === 'register' && (
                  <div className="gg-field">
                    <label htmlFor="auth-name">Full Name</label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      className={`gg-input ${errors.fullName ? 'gg-input--error' : ''}`}
                      placeholder="Ananya Rao"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'auth-name-err' : undefined}
                      disabled={isSubmitting}
                    />
                    {errors.fullName && (
                      <p id="auth-name-err" role="alert" className="gg-field-error">
                        {errors.fullName}
                      </p>
                    )}
                  </div>
                )}

                <div className="gg-field">
                  <label htmlFor="auth-email">Email Address</label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    className={`gg-input ${errors.email ? 'gg-input--error' : ''}`}
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email || errors.general) {
                        setErrors((prev) => ({ ...prev, email: undefined, general: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'auth-email-err' : undefined}
                    disabled={isSubmitting}
                  />
                  {errors.email && (
                    <p id="auth-email-err" role="alert" className="gg-field-error">
                      {errors.email}
                    </p>
                  )}
                </div>

                {mode !== 'forgot-password' && (
                  <div className="gg-field">
                    <div className="gg-auth-row">
                      <label htmlFor="auth-password">Password</label>
                      {mode === 'login' && (
                        <Link to="/forgot-password" className="gg-auth-text-link">
                          Forgot password?
                        </Link>
                      )}
                    </div>
                    <div className="gg-input-wrap">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        className={`gg-input gg-input--with-toggle ${errors.password ? 'gg-input--error' : ''}`}
                        placeholder={mode === 'login' ? 'Enter your password' : 'At least 8 characters'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errors.password || errors.general) {
                            setErrors((prev) => ({ ...prev, password: undefined, general: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={errors.password ? 'auth-password-err' : undefined}
                        disabled={isSubmitting}
                      />
                      <button
                        type="button"
                        className="gg-password-toggle"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        disabled={isSubmitting}
                      >
                        {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p id="auth-password-err" role="alert" className="gg-field-error">
                        {errors.password}
                      </p>
                    )}

                    {mode === 'register' && password.length > 0 && (
                      <div className="gg-strength-meter" aria-live="polite">
                        <div className="gg-strength-bars">
                          {[1, 2, 3, 4].map((step) => (
                            <span
                              key={step}
                              className={`gg-strength-bar ${
                                strength.score >= step ? `gg-strength-bar--${strength.tone}` : ''
                              }`}
                            />
                          ))}
                        </div>
                        <span className="gg-strength-label">
                          Password strength: <strong>{strength.label}</strong>
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {mode === 'register' && (
                  <div className="gg-field">
                    <label htmlFor="auth-confirm-password">Confirm Password</label>
                    <div className="gg-input-wrap">
                      <input
                        id="auth-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className={`gg-input gg-input--with-toggle ${errors.confirmPassword ? 'gg-input--error' : ''}`}
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (errors.confirmPassword) {
                            setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.confirmPassword)}
                        aria-describedby={errors.confirmPassword ? 'auth-confirm-err' : undefined}
                        disabled={isSubmitting}
                      />
                      <button
                        type="button"
                        className="gg-password-toggle"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        aria-pressed={showConfirmPassword}
                        disabled={isSubmitting}
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={17} aria-hidden="true" />
                        ) : (
                          <Eye size={17} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p id="auth-confirm-err" role="alert" className="gg-field-error">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                )}

                {mode === 'login' && (
                  <label className="gg-checkbox-label">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      disabled={isSubmitting}
                    />
                    <span>Keep me signed in on this device</span>
                  </label>
                )}

                {mode === 'register' && (
                  <div>
                    <label className="gg-checkbox-label">
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => {
                          setAcceptTerms(e.target.checked);
                          if (errors.terms) setErrors((prev) => ({ ...prev, terms: undefined }));
                        }}
                        aria-invalid={Boolean(errors.terms)}
                        disabled={isSubmitting}
                      />
                      <span>
                        I agree to the GirlGlow Terms of Service and understand account preferences are stored locally in this browser.
                      </span>
                    </label>
                    {errors.terms && (
                      <p role="alert" className="gg-field-error" style={{ marginTop: '6px' }}>
                        {errors.terms}
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: '100%', marginTop: '4px' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="gg-auth-spinner" aria-hidden="true" />
                      <span>
                        {mode === 'login'
                          ? 'Signing In...'
                          : mode === 'register'
                          ? 'Creating Account...'
                          : 'Checking Recovery...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock size={15} aria-hidden="true" />
                      <span>
                        {mode === 'login'
                          ? 'Sign In'
                          : mode === 'register'
                          ? 'Create Account'
                          : 'Continue'}
                      </span>
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="gg-auth-disclosure glass-lavender">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <ShieldCheck size={16} color="var(--color-deep-lavender)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div>
                  {mode === 'login' ? (
                    <>
                      <span>
                        Client-side preview session: no external backend is connected, and passwords
                        are never saved in plaintext. Registered accounts persist for the active
                        browser session.
                      </span>
                      <div style={{ marginTop: '6px' }}>
                        <button
                          type="button"
                          className="gg-auth-text-link"
                          onClick={handlePrefillPreview}
                        >
                          Fill local preview credentials (ananya.rao@girlglow.in)
                        </button>
                      </div>
                    </>
                  ) : (
                    <span>
                      Client-side storefront architecture: this interface validates inputs locally
                      without connecting to a live database or identity server.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="gg-auth-footer-switch">
              {mode === 'login' && (
                <>
                  <span>New to GirlGlow?</span>
                  <Link to="/register" className="gg-auth-text-link">
                    Create an account
                  </Link>
                </>
              )}
              {mode === 'register' && (
                <>
                  <span>Already have a GirlGlow account?</span>
                  <Link to="/login" className="gg-auth-text-link">
                    Sign in
                  </Link>
                </>
              )}
              {mode === 'forgot-password' && !recoverySubmittedEmail && (
                <>
                  <span>Remembered your password?</span>
                  <Link to="/login" className="gg-auth-text-link">
                    Back to Sign In
                  </Link>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
