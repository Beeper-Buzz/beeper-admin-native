import { describe, expect, it } from 'vitest';
import { COLOR_TOKENS, contrastFailures, contrastRatio, counterDark, counterLight } from './color';
import { counterTheme, defineTheme, paletteToCssVars, resolveFontScale } from './theme';

describe('palettes', () => {
  it.each([
    ['light', counterLight],
    ['dark', counterDark],
  ] as const)('%s defines every token', (_name, palette) => {
    expect(Object.keys(palette).sort()).toEqual([...COLOR_TOKENS].sort());
  });

  it.each([
    ['light', counterLight],
    ['dark', counterDark],
  ] as const)('%s meets WCAG contrast for every required pair', (_name, palette) => {
    expect(contrastFailures(palette)).toEqual([]);
  });

  it('computes contrast like WCAG', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
  });
});

describe('defineTheme', () => {
  it('overrides values and keeps the rest', () => {
    const t = defineTheme({ name: 'acme', dark: { accent: '#FF008A' }, defaultScheme: 'dark' });
    expect(t.dark.accent).toBe('#FF008A');
    expect(t.dark.ink).toBe(counterTheme.dark.ink);
    expect(t.light).toEqual(counterLight);
    expect(t.defaultScheme).toBe('dark');
  });

  it('keeps an accent font and font scales, and leaves them out when unset', () => {
    const t = defineTheme({
      name: 'acme',
      fonts: { ui: 'Acme_400Regular', accent: 'AcmePixel_400Regular' },
      fontScale: { accent: 0.75 },
    });
    expect(t.fonts).toEqual({ ui: 'Acme_400Regular', accent: 'AcmePixel_400Regular' });
    expect(t.fontScale).toEqual({ accent: 0.75 });
    const plain = defineTheme({ name: 'plain' });
    expect(plain.fonts).toBeUndefined();
    expect(plain.fontScale).toBeUndefined();
  });

  it('rejects a font scale that is not a positive number', () => {
    expect(() => defineTheme({ name: 'acme', fontScale: { ui: 0 } })).toThrow('fontScale.ui');
    expect(() => defineTheme({ name: 'acme', fontScale: { accent: Number.NaN } })).toThrow(
      'fontScale.accent',
    );
  });

  it('resolves every role to 1 unless the theme scales it', () => {
    expect(resolveFontScale()).toEqual({ display: 1, ui: 1, mono: 1, accent: 1 });
    expect(resolveFontScale({ ui: 0.88, accent: 0.62 })).toEqual({
      display: 1,
      ui: 0.88,
      mono: 1,
      accent: 0.62,
    });
  });

  it('emits kebab-case CSS variables', () => {
    expect(paletteToCssVars(counterLight)).toMatchObject({
      '--color-ink-muted': '#5F656D',
      '--color-on-accent': '#1C1503',
    });
  });
});
