/**
 * Centralized GirlGlow Motion Tokens
 * Aligns Framer Motion and CSS transitions to one unified luxury editorial language.
 */

export const MOTION_EASE = {
  editorial: [0.22, 1, 0.36, 1] as const,
  precision: [0.16, 1, 0.3, 1] as const,
  standard: [0.4, 0, 0.2, 1] as const,
};

export const MOTION_DURATION = {
  micro: 0.15,
  button: 0.18,
  icon: 0.2,
  hover: 0.24,
  dropdown: 0.26,
  card: 0.32,
  modal: 0.3,
  drawer: 0.36,
  page: 0.36,
  section: 0.62,
  hero: 0.95,
  intro: 1.65,
} as const;

export const MOTION_DISTANCE = {
  subtle: 6,
  card: 12,
  section: 18,
  hero: 22,
} as const;
