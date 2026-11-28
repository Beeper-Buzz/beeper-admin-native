import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { contrastFailures, resolveFontScale } from '@instincts/spree-ui';
import { describe, expect, it } from 'vitest';
import { theme } from './theme';

describe('Beeper theme', () => {
  it('passes the upstream contrast checks in both schemes', () => {
    expect(contrastFailures(theme.dark)).toEqual([]);
    expect(contrastFailures(theme.light)).toEqual([]);
  });

  it('uses Michroma for text and titles and Press Start 2P as the accent', () => {
    expect(theme.fonts).toEqual({
      display: 'Michroma_400Regular',
      ui: 'Michroma_400Regular',
      mono: 'IBMPlexMono_400Regular',
      accent: 'PressStart2P_400Regular',
    });
  });

  it('loads every font the theme names, and only those, from files that exist', () => {
    // index.ts requires .ttf assets for Metro, so read it rather than import it.
    const assets = [
      ...readFileSync(new URL('./index.ts', import.meta.url), 'utf8').matchAll(
        /(\w+): require\('([^']+)'\)/g,
      ),
    ];
    expect(assets.map(([, family]) => family).sort()).toEqual(
      [...new Set(Object.values(theme.fonts ?? {}))].sort(),
    );
    const require = createRequire(import.meta.url);
    for (const [, family, file] of assets) {
      expect(file).toContain(`/${family}.ttf`);
      expect(() => require.resolve(file as string)).not.toThrow();
    }
  });

  it('shrinks the wide families and leaves mono alone', () => {
    expect(resolveFontScale(theme.fontScale)).toEqual({ display: 0.85, ui: 0.86, mono: 1, accent: 0.62 });
  });
});
