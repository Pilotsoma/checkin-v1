/** 4pt grid. Use `space(n)` or the named steps; never raw numbers in components. */
export const GRID = 4;
export const space = (steps: number) => steps * GRID;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
  /** horizontal padding for every screen */
  screen: 24,
  /** vertical gap between sections */
  section: 40,
} as const;

export const radii = {
  input: 12,
  chip: 12,
  card: 20,
  pill: 999,
} as const;

/** Minimum touch target (pt). */
export const hitTarget = 48;

export const borderWidth = {
  hairline: 1,
  strong: 1.5,
} as const;

/** Icons: one set (Lucide), one stroke weight. */
export const icon = {
  strokeWidth: 1.75,
  size: { sm: 18, md: 22, lg: 28 },
} as const;

/** Widest a column of content should get on tablets and desktop web. */
export const maxContentWidth = 560;
