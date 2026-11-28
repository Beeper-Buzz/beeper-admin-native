import {
  type ColorScheme,
  counterTheme,
  type FontScaleRole,
  fonts,
  type Palette,
  resolveFontScale,
  type Theme,
} from '@instincts/spree-ui';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { Platform, useColorScheme } from 'react-native';

export interface ResolvedTheme {
  scheme: ColorScheme;
  colors: Palette;
  fonts: {
    display: string;
    displayMedium: string;
    ui: string;
    uiMedium: string;
    uiSemibold: string;
    mono: string;
    monoMedium: string;
    /** The distribution's accent font, or the ui font when it names none. */
    accent: string;
  };
  /** Whether the distribution names an accent font; without one, `<Text accent>` keeps its own font. */
  hasAccentFont: boolean;
  /** Size multiplier per font role (1 unless the distribution's `fontScale` sets it). */
  fontScale: Record<FontScaleRole, number>;
}

/** Build the runtime theme from a distribution theme and the colour scheme. */
export function resolveTheme(theme: Theme, scheme: ColorScheme): ResolvedTheme {
  const ui = theme.fonts?.ui
    ? { ui: theme.fonts.ui, uiMedium: theme.fonts.ui, uiSemibold: theme.fonts.ui }
    : {};
  const resolved = {
    ...fonts,
    ...(theme.fonts?.display ? { display: theme.fonts.display, displayMedium: theme.fonts.display } : {}),
    ...ui,
    ...(theme.fonts?.mono ? { mono: theme.fonts.mono, monoMedium: theme.fonts.mono } : {}),
  };
  return {
    scheme,
    colors: theme[scheme],
    fonts: { ...resolved, accent: theme.fonts?.accent ?? resolved.ui },
    hasAccentFont: !!theme.fonts?.accent,
    fontScale: resolveFontScale(theme.fontScale),
  };
}

const ThemeContext = createContext<ResolvedTheme | null>(null);

export function AppThemeProvider({ theme = counterTheme, children }: { theme?: Theme; children: ReactNode }) {
  const system = useColorScheme();
  const scheme: ColorScheme = system === 'dark' || system === 'light' ? system : theme.defaultScheme;
  const value = useMemo(() => resolveTheme(theme, scheme), [scheme, theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ResolvedTheme {
  const t = useContext(ThemeContext);
  if (!t) throw new Error('useTheme must be used inside AppThemeProvider');
  return t;
}

/** System point sizes of the native text the app styles but does not size itself. */
const SYSTEM_SIZE = {
  headerTitle: Platform.OS === 'ios' ? 17 : 20,
  headerLargeTitle: 34,
  tabLabel: Platform.OS === 'ios' ? 10 : 12,
} as const;

/**
 * A family for native text (header titles, tab labels), with a font size only when the theme
 * scales the role, so an unscaled theme keeps the system's sizes.
 */
export function nativeFont(
  t: ResolvedTheme,
  family: string,
  role: FontScaleRole,
  kind: keyof typeof SYSTEM_SIZE,
): { fontFamily: string; fontSize?: number } {
  const scale = t.fontScale[role];
  return scale === 1 ? { fontFamily: family } : { fontFamily: family, fontSize: SYSTEM_SIZE[kind] * scale };
}

/** Stack header title styles in the theme's fonts. */
export function headerFonts(t: ResolvedTheme) {
  return {
    headerTitleStyle: nativeFont(t, t.fonts.uiSemibold, 'ui', 'headerTitle'),
    headerLargeTitleStyle: nativeFont(t, t.fonts.display, 'display', 'headerLargeTitle'),
  };
}
