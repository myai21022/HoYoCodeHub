import type { Transition, Variants } from 'motion/react';

/**
 * Apple-inspired interruptible spring physics presets.
 * Only animates GPU-composited properties (transform, opacity, filter).
 */
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 480,
  damping: 34,
  mass: 0.8,
};

export const SPRING_FLUID: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 30,
  mass: 0.9,
};

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 28,
  mass: 1,
};

export const SPRING_CELEBRATE: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 20,
  mass: 0.7,
};

export const SPRING_ARCHIVE: Transition = {
  type: 'spring',
  stiffness: 240,
  damping: 30,
  mass: 1.05,
};

export const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Directional panel transition between Active and Expired views.
 * custom = 1 slides right-to-left (Active -> Expired)
 * custom = -1 slides left-to-right (Expired -> Active)
 */
export const STATUS_PANEL_VARIANTS: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 28 : -28,
    filter: 'blur(4px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.32,
      ease: EASE_APPLE,
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -24 : 24,
    filter: 'blur(3px)',
    transition: {
      duration: 0.2,
      ease: EASE_APPLE,
    },
  }),
};

/**
 * Active code card cascade entry — crisp lift with soft focus arrival.
 */
export const ACTIVE_CARD_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    y: 14,
    scale: 0.982,
    filter: 'blur(4px)',
  },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      delay: Math.min(index * 0.032, 0.28),
      duration: 0.38,
      ease: EASE_APPLE,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.94,
    y: -8,
    filter: 'blur(3px)',
    transition: {
      duration: 0.2,
      ease: EASE_APPLE,
    },
  },
};

/**
 * Expired code card archive entry — calmer, lower-bounce weighted settle.
 */
export const EXPIRED_CARD_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    y: 10,
    scale: 0.985,
  },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(index * 0.028, 0.24),
      ...SPRING_ARCHIVE,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: {
      duration: 0.18,
      ease: EASE_APPLE,
    },
  },
};

/**
 * Stamp settle animation for expired badges.
 */
export const STAMP_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    scale: 1.24,
    rotate: -9,
  },
  animate: {
    opacity: 1,
    scale: 1,
    rotate: -2,
    transition: {
      delay: 0.12,
      type: 'spring',
      stiffness: 380,
      damping: 24,
      mass: 0.85,
    },
  },
};

/**
 * iOS Sheet modal transition.
 */
export const SHEET_BACKDROP_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.22 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

export const SHEET_SURFACE_VARIANTS: Variants = {
  initial: { opacity: 0, y: 36, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1, transition: SPRING_GENTLE },
  exit: { opacity: 0, y: 24, scale: 0.97, transition: { duration: 0.18, ease: EASE_APPLE } },
};
