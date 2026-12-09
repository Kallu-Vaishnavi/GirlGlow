import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MOTION_EASE } from '@/motion/tokens';
import './IntroSplash.css';

const INTRO_SESSION_KEY = 'girlglow_intro_played_session';

export const IntroSplash: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !window.sessionStorage.getItem(INTRO_SESSION_KEY);
    } catch {
      return false;
    }
  });

  const dismiss = useCallback(() => {
    setVisible(false);
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (prefersReducedMotion) {
      dismiss();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    const timer = window.setTimeout(() => {
      dismiss();
    }, 1550);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [visible, prefersReducedMotion, dismiss]);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="intro-splash"
          role="dialog"
          aria-modal="true"
          aria-label="GirlGlow welcome presentation"
          initial={{ opacity: 1, scale: 1 }}
          exit={{
            opacity: 0,
            scale: 1.02,
            transition: { duration: 0.45, ease: MOTION_EASE.editorial },
          }}
        >
          {/* Stage 1-3: Ambient lavender + champagne reflections */}
          <motion.div
            className="intro-splash__ambient"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, ease: MOTION_EASE.editorial }}
            aria-hidden="true"
          />

          {/* Stage 4: Dark Editorial Liquid Glass Surface */}
          <motion.div
            className="intro-splash__card glass-dark-editorial"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: MOTION_EASE.precision }}
          >
            {/* Stage 7: Controlled diagonal light sweep */}
            <motion.div
              className="intro-splash__sweep"
              aria-hidden="true"
              initial={{ x: '-110%' }}
              animate={{ x: '115%' }}
              transition={{ duration: 1.15, delay: 0.35, ease: MOTION_EASE.precision }}
            />

            <motion.p
              className="intro-splash__eyebrow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.42, delay: 0.18, ease: MOTION_EASE.editorial }}
            >
              Contemporary Women&apos;s Fashion
            </motion.p>

            {/* Stage 5: Masked typography GIRLGLOW reveal */}
            <div style={{ overflow: 'hidden' }}>
              <motion.h1
                className="intro-splash__brand"
                initial={{
                  opacity: 0,
                  letterSpacing: '0.26em',
                  clipPath: 'inset(0 0 100% 0)',
                }}
                animate={{
                  opacity: 1,
                  letterSpacing: '0.16em',
                  clipPath: 'inset(0 0 0% 0)',
                }}
                transition={{ duration: 0.68, delay: 0.24, ease: MOTION_EASE.precision }}
              >
                GIRLGLOW
              </motion.h1>
            </div>

            {/* Stage 6: Tagline staggered upward fade */}
            <motion.p
              className="intro-splash__tagline"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.56, ease: MOTION_EASE.editorial }}
            >
              Wear Your Own Story.
            </motion.p>

            <motion.div
              className="intro-splash__line"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.48, delay: 0.72, ease: MOTION_EASE.precision }}
            />

            <motion.button
              type="button"
              className="intro-splash__skip"
              onClick={dismiss}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.38, delay: 0.82 }}
              aria-label="Enter GirlGlow storefront"
            >
              Enter Storefront
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
