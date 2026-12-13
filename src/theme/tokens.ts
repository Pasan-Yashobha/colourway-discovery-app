/**
 * Every colour, space, radius and text style lives here (assignment: theme tokens in one place).
 *
 * Design idea: each world region owns one saturated colour. A country tile is
 * painted in its region's colour, so scrolling the list reads like a colour map.
 */
export const regionColors = {
  Africa: '#B45309',
  Americas: '#BE123C',
  Asia: '#6D28D9',
  Europe: '#1D4ED8',
  Oceania: '#0F766E',
  Antarctic: '#475569',
  Other: '#334155',
} as const;

export type Region = keyof typeof regionColors;

export const palettes = {
  light: {
    background: '#F2F5FA',
    surface: '#FFFFFF',
    surfaceAlt: '#E6ECF5',
    text: '#14172F',
    textMuted: '#566079',
    border: '#D5DCE8',
    primary: '#3730A3',
    onPrimary: '#FFFFFF',
    danger: '#B91C1C',
    dangerSurface: '#FDE8E8',
    info: '#1E40AF',
    infoSurface: '#E0E9FF',
    onTile: '#FFFFFF',
    scrim: 'rgba(255,255,255,0.22)',
    scrimStrong: 'rgba(255,255,255,0.92)',
  },
  dark: {
    background: '#0D1224',
    surface: '#171D35',
    surfaceAlt: '#222A47',
    text: '#EEF1FA',
    textMuted: '#9AA4C2',
    border: '#2B3454',
    primary: '#A5B4FC',
    onPrimary: '#0D1224',
    danger: '#FCA5A5',
    dangerSurface: '#3B1D26',
    info: '#BFD0FF',
    infoSurface: '#1B2750',
    onTile: '#FFFFFF',
    scrim: 'rgba(255,255,255,0.22)',
    scrimStrong: 'rgba(255,255,255,0.92)',
  },
} as const;

export type Palette = { [K in keyof typeof palettes.light]: string };
export type ThemeMode = keyof typeof palettes;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radii = { sm: 10, md: 16, lg: 24, pill: 999 } as const;

/** 48 covers both the iOS 44 pt and Android 48 dp minimum touch targets. */
export const MIN_TOUCH = 48;

export const typography = {
  display: { fontSize: 34, lineHeight: 38, fontWeight: '800', letterSpacing: -1 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.5 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
} as const;

export type TypographyVariant = keyof typeof typography;
