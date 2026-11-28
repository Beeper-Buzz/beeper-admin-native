import { type FontScaleRole, MAX_HERO_FONT_SCALE, type TypeStep, typeScale } from '@instincts/spree-ui';
import { Text as RNText, type TextProps } from 'react-native';
import { type ResolvedTheme, useTheme } from '@/theme/theme';

type Font = 'display' | 'ui' | 'uiMedium' | 'uiSemibold' | 'mono' | 'monoMedium' | 'accent';
type Tone = 'ink' | 'muted' | 'accent' | 'positive' | 'attention' | 'critical' | 'info';

export interface AppTextProps extends TextProps {
  size?: TypeStep;
  /** `accent` always uses the accent font (the ui font when the distribution names none). */
  font?: Font;
  tone?: Tone;
  /**
   * Specialty text: section labels, badges and pills, counts, bylines and meta lines, small
   * headings. Uses the distribution's accent font and `fontScale.accent` when it names one;
   * otherwise `font`, so the upstream look is unchanged.
   */
  accent?: boolean;
}

const TONE = {
  ink: 'ink',
  muted: 'inkMuted',
  accent: 'accentInk',
  positive: 'positive',
  attention: 'attention',
  critical: 'critical',
  info: 'info',
} as const;

const ROLE: Record<Exclude<Font, 'accent'>, FontScaleRole> = {
  display: 'display',
  ui: 'ui',
  uiMedium: 'ui',
  uiSemibold: 'ui',
  mono: 'mono',
  monoMedium: 'mono',
};

/** The family, size multiplier and role-specific metrics a Text resolves to. */
export function resolveTextFont(
  t: Pick<ResolvedTheme, 'fonts' | 'fontScale' | 'hasAccentFont'>,
  font: Font,
  accent = false,
): { family: string; scale: number; display: boolean; mono: boolean } {
  if (font === 'accent' || (accent && t.hasAccentFont)) {
    // An unset accent font is the ui font, so it takes the ui scale.
    const role = t.hasAccentFont ? 'accent' : 'ui';
    return { family: t.fonts.accent, scale: t.fontScale[role], display: false, mono: false };
  }
  const role = ROLE[font];
  return {
    family: t.fonts[font],
    scale: t.fontScale[role],
    display: role === 'display',
    mono: role === 'mono',
  };
}

export function Text({ size = 'body', font = 'ui', tone = 'ink', accent, style, ...rest }: AppTextProps) {
  const theme = useTheme();
  const resolved = resolveTextFont(theme, font, accent);
  const fontSize = typeScale[size] * resolved.scale;
  return (
    <RNText
      maxFontSizeMultiplier={size === 'hero' ? MAX_HERO_FONT_SCALE : undefined}
      style={[
        {
          fontFamily: resolved.family,
          fontSize,
          lineHeight: Math.round(fontSize * (resolved.display ? 1.08 : 1.4)),
          color: theme.colors[TONE[tone]],
          letterSpacing: resolved.display ? -0.02 * fontSize : 0,
          fontVariant: resolved.mono ? ['tabular-nums'] : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
}

/** Small uppercase section label ("SALES TODAY"): mono, or the distribution's accent font. */
export function Label(props: Omit<AppTextProps, 'size' | 'font' | 'accent'>) {
  return (
    <Text
      size="caption"
      font="mono"
      tone="muted"
      accent
      {...props}
      style={[{ letterSpacing: 1, textTransform: 'uppercase' }, props.style]}
    />
  );
}
