import { Easing } from 'react-native-reanimated';

/**
 * Motion tokens. Gentle, never bouncy-cartoonish.
 * Every animated component also checks `useReducedMotion()` and swaps
 * movement for a plain fade when the OS setting is on.
 */
export const spring = {
  damping: 18,
  stiffness: 180,
  mass: 1,
} as const;

export const duration = {
  /** taps and presses */
  tap: 160,
  /** screens and elements entering or leaving */
  enter: 280,
  /** calm moments: draw-ins, dissolves */
  calm: 600,
  /** slow, breath-paced transitions */
  breath: 1200,
} as const;

export const easing = {
  /** decelerate into place */
  out: Easing.bezier(0.22, 1, 0.36, 1),
  /** symmetric, for breathing shapes */
  inOut: Easing.bezier(0.45, 0, 0.55, 1),
  linear: Easing.linear,
} as const;

export const enter = {
  /** how far content rises as it fades in (8 to 12px) */
  rise: 10,
  /** delay between staggered siblings */
  stagger: 40,
} as const;

export const press = {
  scale: 0.97,
} as const;

/** Vent mode typing indicator range (ms). */
export const typingDelay = { min: 900, max: 1600 } as const;
