import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useStore } from '@/lib/store';
import { colors, palette, type ColorScheme, type SemanticColors } from './colors';
import * as motion from './motion';
import { raised } from './shadows';
import { borderWidth, hitTarget, icon, maxContentWidth, radii, space, spacing } from './spacing';
import { fontFamily, fontSize, maxFontScale, textStyles } from './typography';

export { colors, palette } from './colors';
export * as motion from './motion';
export { borderWidth, hitTarget, icon, maxContentWidth, radii, space, spacing } from './spacing';
export { fontFamily, fontSize, maxFontScale, textStyles, type TextVariant } from './typography';
export type { ColorScheme, SemanticColors } from './colors';

export type Theme = {
  scheme: ColorScheme;
  colors: SemanticColors;
  palette: typeof palette;
  spacing: typeof spacing;
  space: typeof space;
  radii: typeof radii;
  hitTarget: number;
  borderWidth: typeof borderWidth;
  icon: typeof icon;
  maxContentWidth: number;
  text: typeof textStyles;
  fontFamily: typeof fontFamily;
  fontSize: typeof fontSize;
  maxFontScale: typeof maxFontScale;
  motion: typeof motion;
  shadow: { raised: ReturnType<typeof raised> };
};

export function buildTheme(scheme: ColorScheme): Theme {
  const c = colors[scheme];
  return {
    scheme,
    colors: c,
    palette,
    spacing,
    space,
    radii,
    hitTarget,
    borderWidth,
    icon,
    maxContentWidth,
    text: textStyles,
    fontFamily,
    fontSize,
    maxFontScale,
    motion,
    shadow: { raised: raised(c.shadow) },
  };
}

const themes = { light: buildTheme('light'), dark: buildTheme('dark') };
const ThemeContext = createContext<Theme>(themes.light);

/** Resolves the user's theme preference (system / light / dark) into a theme. */
export function ThemeProvider({ children, forceScheme }: { children: ReactNode; forceScheme?: ColorScheme }) {
  const system = useColorScheme();
  const { settings } = useStore();
  const pref = settings.theme;
  const scheme: ColorScheme = forceScheme ?? (pref === 'system' ? (system === 'dark' ? 'dark' : 'light') : pref);
  const value = useMemo(() => themes[scheme], [scheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

/** Build styles from the current theme, memoized per scheme. */
export function useStyles<T>(factory: (t: Theme) => T): T {
  const theme = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => factory(theme), [theme]);
}
