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
    }, 1500);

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
          {/* Stage 1: Controlled ambient lavender & blush illumination */}
          <motion.div
            className="intro-splash__ambient"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.75, ease: MOTION_EASE.editorial }}
            aria-hidden="true"
          />

          <motion.div
            className="intro-splash__card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: MOTION_EASE.precision }}
          >
            <motion.p
              className="intro-splash__eyebrow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.2, ease: MOTION_EASE.editorial }}
            >
              Contemporary Women&apos;s Fashion
            </motion.p>

            {/* Stage 2: Refined GIRLGLOW reveal with letter-spacing settle */}
            <motion.h1
              className="intro-splash__brand"
              initial={{ opacity: 0, letterSpacing: '0.26em' }}
              animate={{ opacity: 1, letterSpacing: '0.16em' }}
              transition={{ duration: 0.7, delay: 0.28, ease: MOTION_EASE.precision }}
            >
              GIRLGLOW
            </motion.h1>

            {/* Stage 3: Tagline staggered upward fade */}
            <motion.p
              className="intro-splash__tagline"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.62, ease: MOTION_EASE.editorial }}
            >
              Wear Your Own Story.
            </motion.p>

            <motion.div
              className="intro-splash__line"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.78, ease: MOTION_EASE.precision }}
            />

            <motion.button
              type="button"
              className="intro-splash__skip"
              onClick={dismiss}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.88 }}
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
