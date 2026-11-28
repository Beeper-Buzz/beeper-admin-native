import { type ColorScheme, counterDark, counterLight, type Palette } from './color';

export interface ThemeFonts {
  /** Screen titles and the hero money figure. */
  display: string;
  /** Body, titles and controls. */
  ui: string;
  /** Money, SKUs and other figures that line up in columns. */
  mono: string;
  /**
   * Specialty text: section labels, badges and pills, counts, bylines and meta lines, small
   * headings below the screen title. Falls back to `ui`; with no accent font, those components
   * keep the upstream families.
   */
  accent: string;
}

export const FONT_SCALE_ROLES = ['display', 'ui', 'mono', 'accent'] as const;
export type FontScaleRole = (typeof FONT_SCALE_ROLES)[number];
/**
 * Size multipliers per font role, applied to the type scale (and the native header and tab
 * labels), so a wide or tall family can be shrunk without screens changing. Default 1.
 */
export type ThemeFontScale = Partial<Record<FontScaleRole, number>>;

export interface Theme {
  name: string;
  light: Palette;
  dark: Palette;
  /** Which scheme the app opens in when the device has no preference. */
  defaultScheme: ColorScheme;
  fonts?: Partial<ThemeFonts>;
  fontScale?: ThemeFontScale;
}

export const counterTheme: Theme = {
  name: 'counter',
  light: counterLight,
  dark: counterDark,
  defaultScheme: 'light',
};

export interface ThemeOverrides {
  name: string;
  light?: Partial<Palette>;
  dark?: Partial<Palette>;
  defaultScheme?: ColorScheme;
  fonts?: Partial<ThemeFonts>;
  fontScale?: ThemeFontScale;
}

/** Every role's multiplier, 1 where the theme sets none. Throws on a scale that isn't a positive number. */
export function resolveFontScale(scale: ThemeFontScale = {}): Record<FontScaleRole, number> {
  return Object.fromEntries(
    FONT_SCALE_ROLES.map((role) => {
      const value = scale[role] ?? 1;
      if (!Number.isFinite(value) || value <= 0)
        throw new Error(`fontScale.${role} must be a positive number, got ${value}`);
      return [role, value];
    }),
  ) as Record<FontScaleRole, number>;
}

/** Build a distribution theme by overriding token values on top of "The Counter". */
export function defineTheme(overrides: ThemeOverrides, base: Theme = counterTheme): Theme {
  const theme: Theme = {
    name: overrides.name,
    light: { ...base.light, ...overrides.light },
    dark: { ...base.dark, ...overrides.dark },
    defaultScheme: overrides.defaultScheme ?? base.defaultScheme,
  };
  const fonts = { ...base.fonts, ...overrides.fonts };
  if (Object.keys(fonts).length) theme.fonts = fonts;
  const fontScale = { ...base.fontScale, ...overrides.fontScale };
  if (Object.keys(fontScale).length) {
    resolveFontScale(fontScale);
    theme.fontScale = fontScale;
  }
  return theme;
}

/** CSS variables for NativeWind `vars()` / web: `--color-ink: #15181C`. */
export function paletteToCssVars(palette: Palette): Record<`--color-${string}`, string> {
  return Object.fromEntries(
    Object.entries(palette).map(([k, v]) => [
      `--color-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
      v,
    ]),
  ) as Record<`--color-${string}`, string>;
}
