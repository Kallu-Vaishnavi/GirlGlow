import { Variants } from 'framer-motion';
import { MOTION_DISTANCE, MOTION_DURATION, MOTION_EASE } from './tokens';

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOTION_DURATION.card, ease: MOTION_EASE.editorial },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE.standard },
  },
};

export const editorialReveal = (isMobile = false): Variants => ({
  hidden: {
    opacity: 0,
    y: isMobile ? MOTION_DISTANCE.subtle : MOTION_DISTANCE.section,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: isMobile ? MOTION_DURATION.card : MOTION_DURATION.section,
      ease: MOTION_EASE.editorial,
    },
  },
});

export const cardEntrance = (index = 0, isMobile = false): Variants => ({
  hidden: {
    opacity: 0,
    y: isMobile ? 6 : MOTION_DISTANCE.card,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.card,
      delay: Math.min(index, 7) * 0.04,
      ease: MOTION_EASE.editorial,
    },
  },
});

export const modalPanelVariants: Variants = {
  hidden: { opacity: 0, scale: 0.97, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.modal, ease: MOTION_EASE.precision },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: 6,
    transition: { duration: MOTION_DURATION.button, ease: MOTION_EASE.standard },
  },
};

export const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.dropdown, ease: MOTION_EASE.precision },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE.standard },
  },
};

export const pageTransitionVariants = (reduced = false): Variants => ({
  initial: reduced ? { opacity: 1 } : { opacity: 0, y: MOTION_DISTANCE.subtle },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: reduced ? 0.01 : MOTION_DURATION.page,
      ease: MOTION_EASE.editorial,
    },
  },
  exit: reduced
    ? { opacity: 1 }
    : {
        opacity: 0,
        transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE.standard },
      },
});
