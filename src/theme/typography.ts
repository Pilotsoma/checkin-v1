import type { TextStyle } from 'react-native';

/**
 * Two families, two weights (400 and 600) app-wide.
 * - Fraunces Soft: display moments (greeting, exercise titles, vent replies).
 * - Figtree: everything else.
 * Font files are loaded in src/theme/fonts.ts.
 */
export const fontFamily = {
  display: 'FrauncesSoft-Regular',
  displayItalic: 'FrauncesSoft-Italic',
  /** only for the "Check-In" wordmark */
  wordmark: 'FrauncesSoft-SemiBold',
  body: 'Figtree_400Regular',
  bodyStrong: 'Figtree_600SemiBold',
} as const;

/** The type scale: 13 / 15 / 17 / 20 / 26 / 34 / 44 */
export const fontSize = {
  xs: 13,
  sm: 15,
  md: 17,
  lg: 20,
  xl: 26,
  xxl: 34,
  display: 44,
} as const;

const lh = (size: number, ratio: number) => Math.round(size * ratio);

/** Named text styles. Components pick one of these instead of setting sizes. */
export const textStyles = {
  display: {
    fontFamily: fontFamily.display,
    fontSize: fontSize.display,
    lineHeight: lh(fontSize.display, 1.1),
    letterSpacing: -1,
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: fontSize.xxl,
    lineHeight: lh(fontSize.xxl, 1.15),
    letterSpacing: -0.75,
  },
  heading: {
    fontFamily: fontFamily.display,
    fontSize: fontSize.xl,
    lineHeight: lh(fontSize.xl, 1.2),
    letterSpacing: -0.5,
  },
  reply: {
    fontFamily: fontFamily.display,
    fontSize: fontSize.lg,
    lineHeight: lh(fontSize.lg, 1.4),
    letterSpacing: -0.2,
  },
  lead: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.lg,
    lineHeight: lh(fontSize.lg, 1.45),
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.md,
    lineHeight: lh(fontSize.md, 1.45),
  },
  bodyStrong: {
    fontFamily: fontFamily.bodyStrong,
    fontSize: fontSize.md,
    lineHeight: lh(fontSize.md, 1.45),
  },
  /** the vent writing space: Figtree 19 */
  writing: {
    fontFamily: fontFamily.body,
    fontSize: 19,
    lineHeight: lh(19, 1.5),
  },
  label: {
    fontFamily: fontFamily.bodyStrong,
    fontSize: fontSize.sm,
    lineHeight: lh(fontSize.sm, 1.35),
  },
  small: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    lineHeight: lh(fontSize.sm, 1.45),
  },
  caption: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    lineHeight: lh(fontSize.xs, 1.4),
  },
  overline: {
    fontFamily: fontFamily.bodyStrong,
    fontSize: fontSize.xs,
    lineHeight: lh(fontSize.xs, 1.4),
    letterSpacing: 0.4,
  },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textStyles;

/** Cap how far display type grows with OS font scaling so layouts hold. */
export const maxFontScale: Partial<Record<TextVariant, number>> = {
  display: 1.4,
  title: 1.5,
  heading: 1.6,
};
