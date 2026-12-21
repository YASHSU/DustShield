import type { Transition, Variants } from 'framer-motion';

/** Bouncy but quick spring used for most UI movement. */
export const SPRING: Transition = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 };
export const SOFT_SPRING: Transition = { type: 'spring', stiffness: 260, damping: 26 };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: SOFT_SPRING },
};

export const staggerParent = (stagger = 0.06, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});
