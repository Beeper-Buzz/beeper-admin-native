import { counterTheme, defineTheme, type Theme } from '@instincts/spree-ui';
import { render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { ListRow } from '@/components/list-row';
import { Badge, EmptyState } from '@/components/primitives';
import { Label, Text } from '@/components/text';
import { AppThemeProvider, headerFonts, nativeFont, resolveTheme } from '@/theme/theme';

/** Font roles: the accent slot, its fallback, and per-role size scaling. */
const pixel = defineTheme({
  name: 'pixel',
  fonts: { ui: 'Wide_400Regular', accent: 'Pixel_400Regular' },
  fontScale: { ui: 0.9, accent: 0.75 },
});

function styleOf(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style);
}

function renderWith(theme: Theme, ui: ReactElement) {
  return render(<AppThemeProvider theme={theme}>{ui}</AppThemeProvider>);
}

describe('resolveTheme', () => {
  it('falls back to the ui font for accent, with every scale at 1, when the distribution sets neither', () => {
    const t = resolveTheme(counterTheme, 'light');
    expect(t.fonts.accent).toBe('Geist_400Regular');
    expect(t.fonts.accent).toBe(t.fonts.ui);
    expect(t.hasAccentFont).toBe(false);
    expect(t.fontScale).toEqual({ display: 1, ui: 1, mono: 1, accent: 1 });
  });

  it("uses the distribution's accent font and scales", () => {
    const t = resolveTheme(pixel, 'light');
    expect(t.fonts.accent).toBe('Pixel_400Regular');
    expect(t.fonts.uiSemibold).toBe('Wide_400Regular');
    expect(t.hasAccentFont).toBe(true);
    expect(t.fontScale).toEqual({ display: 1, ui: 0.9, mono: 1, accent: 0.75 });
  });

  it('falls back to ui when only an accent scale is set', () => {
    const t = resolveTheme(defineTheme({ name: 'x', fontScale: { accent: 0.5 } }), 'light');
    expect(t.fonts.accent).toBe('Geist_400Regular');
    expect(t.hasAccentFont).toBe(false);
  });
});

describe('Text', () => {
  it('keeps the upstream families and sizes in the default distribution', async () => {
    await renderWith(
      counterTheme,
      <>
        <Text>Body</Text>
        <Text font="display" size="title1">
          Title
        </Text>
        <Text accent font="mono" size="footnote">
          Meta
        </Text>
        <Label>Section</Label>
        <Badge tone="positive" label="Paid" />
      </>,
    );
    expect(styleOf('Body')).toMatchObject({ fontFamily: 'Geist_400Regular', fontSize: 15, lineHeight: 21 });
    expect(styleOf('Title')).toMatchObject({
      fontFamily: 'BricolageGrotesque_700Bold',
      fontSize: 32,
      lineHeight: 35,
      letterSpacing: -0.64,
    });
    expect(styleOf('Meta')).toMatchObject({
      fontFamily: 'GeistMono_400Regular',
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    });
    expect(styleOf('Section')).toMatchObject({
      fontFamily: 'GeistMono_400Regular',
      fontSize: 12,
      letterSpacing: 1,
      textTransform: 'uppercase',
    });
    expect(styleOf('Paid')).toMatchObject({ fontFamily: 'Geist_500Medium', fontSize: 12 });
  });

  it('font="accent" is the ui font when the distribution names no accent', async () => {
    await renderWith(counterTheme, <Text font="accent">Count</Text>);
    expect(styleOf('Count')).toMatchObject({ fontFamily: 'Geist_400Regular', fontSize: 15 });
  });

  it("resolves the accent role to the distribution's accent font, scaled", async () => {
    await renderWith(
      pixel,
      <>
        <Text font="accent">Count</Text>
        <Text accent font="display" size="title3">
          Card
        </Text>
      </>,
    );
    expect(styleOf('Count')).toMatchObject({
      fontFamily: 'Pixel_400Regular',
      fontSize: 11.25,
      lineHeight: 16,
    });
    // The accent role drops display's tight leading and negative tracking.
    expect(styleOf('Card')).toMatchObject({ fontFamily: 'Pixel_400Regular', fontSize: 15, letterSpacing: 0 });
  });

  it('scales the ui role', async () => {
    await renderWith(pixel, <Text size="callout">Body</Text>);
    expect(styleOf('Body')).toMatchObject({ fontFamily: 'Wide_400Regular', fontSize: 15.3, lineHeight: 21 });
  });
});

describe('shared components use the accent font', () => {
  it('Label, Badge, ListRow subtitles and details, and EmptyState titles', async () => {
    await renderWith(
      pixel,
      <>
        <Label>Section</Label>
        <Badge tone="attention" label="Unfulfilled" />
        <ListRow title="Row title" subtitle="by Ada" detail="3 variants" />
        <EmptyState title="Nothing here" body="Body copy" />
      </>,
    );
    expect(styleOf('Section')).toMatchObject({ fontFamily: 'Pixel_400Regular', fontSize: 9 });
    expect(styleOf('Unfulfilled')).toMatchObject({ fontFamily: 'Pixel_400Regular', fontSize: 9 });
    expect(styleOf('by Ada')).toMatchObject({ fontFamily: 'Pixel_400Regular', fontSize: 9.75 });
    expect(styleOf('3 variants')).toMatchObject({ fontFamily: 'Pixel_400Regular', fontSize: 9 });
    expect(styleOf('Nothing here')).toMatchObject({ fontFamily: 'Pixel_400Regular', fontSize: 15 });
    // Titles and body copy stay on the ui font.
    expect(styleOf('Row title')).toMatchObject({ fontFamily: 'Wide_400Regular', fontSize: 13.5 });
    expect(styleOf('Body copy')).toMatchObject({ fontFamily: 'Wide_400Regular' });
  });
});

describe('native text', () => {
  it('leaves header and tab label sizes to the system when nothing is scaled', () => {
    const t = resolveTheme(counterTheme, 'light');
    expect(headerFonts(t)).toEqual({
      headerTitleStyle: { fontFamily: 'Geist_600SemiBold' },
      headerLargeTitleStyle: { fontFamily: 'BricolageGrotesque_700Bold' },
    });
    expect(nativeFont(t, t.fonts.uiMedium, 'ui', 'tabLabel')).toEqual({ fontFamily: 'Geist_500Medium' });
  });

  it('sizes them from the system size when the role is scaled', () => {
    const t = resolveTheme(defineTheme({ name: 'x', fontScale: { ui: 0.5, display: 0.5 } }), 'light');
    expect(headerFonts(t)).toEqual({
      headerTitleStyle: { fontFamily: 'Geist_600SemiBold', fontSize: 8.5 },
      headerLargeTitleStyle: { fontFamily: 'BricolageGrotesque_700Bold', fontSize: 17 },
    });
    expect(nativeFont(t, t.fonts.uiMedium, 'ui', 'tabLabel')).toEqual({
      fontFamily: 'Geist_500Medium',
      fontSize: 5,
    });
  });
});
