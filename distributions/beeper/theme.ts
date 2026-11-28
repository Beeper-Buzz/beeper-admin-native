import { defineTheme } from '@instincts/spree-ui';

/** Beeper Δ8 tokens, from BeeperNative tailwind.config.js / ThemeObject.ts (fork spec §4). */
export const theme = defineTheme({
  name: 'beeper',
  defaultScheme: 'dark',
  dark: {
    bg: '#000000',
    surface: '#111111',
    surfaceSunk: '#1A1A1A',
    ink: '#F1F0E8',
    inkMuted: '#999999',
    line: '#333333',
    accent: '#FF008A',
    // White on hot pink is 3.7:1; black passes AA.
    onAccent: '#000000',
    accentInk: '#FF69B4',
    positive: '#33FF66',
    attention: '#FFB400',
    critical: '#FF5252',
    info: '#55C1FF',
    neutral: '#999999',
  },
  light: { accent: '#FF008A', onAccent: '#000000', accentInk: '#A3005A' },
  // Michroma for titles and text; Press Start 2P for the specialties (labels, badges, counts,
  // bylines and meta lines, small headings); IBM Plex Mono keeps money and SKUs in columns.
  fonts: {
    display: 'Michroma_400Regular',
    ui: 'Michroma_400Regular',
    mono: 'IBMPlexMono_400Regular',
    accent: 'PressStart2P_400Regular',
  },
  // Measured with the fonts' advance widths against the upstream families the layouts were drawn
  // for (Geist, Geist Mono, Bricolage Grotesque):
  // - ui 0.86: Michroma is 1.39x as wide as Geist; this holds it to 1.2x, with x-height still 91%
  //   of Geist's. The widest tab label, "Customers", is 62pt at 10pt x 0.86.
  // - accent 0.62: Press Start 2P is 1.67x as wide as Geist Mono and its caps fill the em. Labels
  //   come out the width they were in Geist Mono, and footnote meta lines land on 8pt, the font's
  //   own pixel grid (2 or 3 device pixels per font pixel), so the most common size stays crisp.
  // - display 0.85: Michroma is 1.3x as wide as Bricolage Grotesque Bold; Home's hero "$12,345.67"
  //   at 44pt is 361pt wide unscaled, past the 343pt a 375pt screen has, and 307pt at 0.85.
  fontScale: { display: 0.85, ui: 0.86, accent: 0.62 },
});
