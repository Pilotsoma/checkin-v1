/**
 * Check-In color tokens.
 *
 * `palette` is the raw brand palette. Components never use it directly:
 * they read semantic colors from `useTheme().colors`, which switch with
 * light/dark mode. Every text/background pairing used in the app is
 * checked for WCAG AA in src/theme/__tests__/contrast.test.ts.
 */
export const palette = {
  sky: '#4BAEF2', // brand blue, the logo background
  skySoft: '#DCEEFD', // tinted surfaces, selected states
  skyMist: '#F3F9FF', // app background (light)
  ink: '#12233A', // navy: primary text, heart outline
  inkSoft: '#4A5B70', // secondary text
  cloud: '#FFFFFF', // cards, heart fill
  warm: '#FFB59E', // used rarely: the completion pulse only
  line: '#D6E4F2', // hairlines and borders

  // dark mode
  night: '#0E1A2B',
  nightSurface: '#16263B',
  nightRaised: '#1C3552',
  nightText: '#EAF3FC',
  nightTextSoft: '#A8BBD0',
  nightLine: '#26394F',
} as const;

export type ColorScheme = 'light' | 'dark';

export type SemanticColors = {
  /** screen background */
  bg: string;
  /** cards, sheets, inputs */
  surface: string;
  /** selected chips/cards, reply bubbles */
  surfaceTint: string;
  /** primary text */
  text: string;
  /** secondary text */
  textSoft: string;
  /** 1px borders and dividers */
  line: string;
  /** strong border for selected / focused states */
  lineStrong: string;
  /** brand blue fills (primary button, breathing shapes, progress) */
  accent: string;
  /** text placed on `accent` (white fails AA here, so it is navy) */
  onAccent: string;
  /** the heart mark */
  heartFill: string;
  heartStroke: string;
  /** used once: the "you did it" pulse */
  warm: string;
  /** dimmed backdrop behind sheets */
  scrim: string;
  /** subtle shadow tint */
  shadow: string;
};

export const colors: Record<ColorScheme, SemanticColors> = {
  light: {
    bg: palette.skyMist,
    surface: palette.cloud,
    surfaceTint: palette.skySoft,
    text: palette.ink,
    textSoft: palette.inkSoft,
    line: palette.line,
    lineStrong: palette.ink,
    accent: palette.sky,
    onAccent: palette.ink,
    heartFill: palette.cloud,
    heartStroke: palette.ink,
    warm: palette.warm,
    scrim: 'rgba(18, 35, 58, 0.36)',
    shadow: 'rgba(18, 35, 58, 0.08)',
  },
  dark: {
    bg: palette.night,
    surface: palette.nightSurface,
    surfaceTint: palette.nightRaised,
    text: palette.nightText,
    textSoft: palette.nightTextSoft,
    line: palette.nightLine,
    lineStrong: palette.nightText,
    accent: palette.sky,
    onAccent: palette.ink,
    heartFill: palette.cloud,
    heartStroke: palette.ink,
    warm: palette.warm,
    scrim: 'rgba(4, 10, 18, 0.6)',
    shadow: 'rgba(0, 0, 0, 0.32)',
  },
};
