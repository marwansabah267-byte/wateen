import type { Palette } from './palette';

/**
 * لوحة ألوان نبض+ لاستخدامها في JS (الأيقونات، SVG، الظلال).
 * brand/mint/navy/snow تُحدَّث في مكانها عند تغيير المظهر من لوحة الإدارة (applyPalette).
 */
export const colors = {
  navy: { 950: '#050608', 900: '#0E1116', 800: '#1C2028', 700: '#3A404B' },
  brand: { 50: '#EAF4FB', 100: '#D3E8F6', 200: '#A9D1EE', 500: '#1E8BD0', 600: '#1167A8', 700: '#0A4F86' },
  mint: { 50: '#EEFBF3', 100: '#D6F5E2', 200: '#ADEBC6', 500: '#34C27A', 600: '#1FA463', 700: '#17804D' },
  snow: '#F6FAFD',
  white: '#FFFFFF',
  slate: { 100: '#F1F5F9', 200: '#E2E8F0', 300: '#CBD5E1', 400: '#94A3B8', 500: '#64748B', 600: '#475569' },
  amber: { 50: '#FFFBEB', 400: '#FBBF24', 600: '#D97706', 700: '#B45309', 800: '#92400E' },
  red: { 50: '#FEF2F2', 500: '#EF4444', 600: '#DC2626' },
} as const;

/** يطبّق لوحة ألوان جديدة على كائن colors في مكانه */
export function applyPalette(p: Palette) {
  const c = colors as unknown as Record<string, unknown>;
  Object.assign(c.brand as object, p.brand);
  Object.assign(c.mint as object, p.mint);
  Object.assign(c.navy as object, p.navy);
  c.snow = p.snow;
}

export const fonts = {
  light: 'IBMPlexSansArabic_300Light',
  regular: 'IBMPlexSansArabic_400Regular',
  medium: 'IBMPlexSansArabic_500Medium',
  semibold: 'IBMPlexSansArabic_600SemiBold',
  bold: 'IBMPlexSansArabic_700Bold',
} as const;

export type FontWeight = keyof typeof fonts;

export const shadows = {
  soft: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  lift: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
} as const;
