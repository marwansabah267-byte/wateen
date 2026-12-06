import type { Palette } from './palette';

/**
 * لوحة ألوان وتين لاستخدامها في JS (الأيقونات، SVG، الظلال).
 * brand/mint/navy/snow تُحدَّث في مكانها عند تغيير المظهر من لوحة الإدارة (applyPalette).
 */
export const colors = {
  navy: { 950: '#0B1120', 900: '#0F172A', 800: '#1E293B', 700: '#334155' },
  brand: { 50: '#EEF3FF', 100: '#DCE6FD', 200: '#B9CCFB', 500: '#2F54C8', 600: '#1E40AF', 700: '#1E3A8A' },
  mint: { 50: '#ECFDF5', 100: '#D1FAE5', 200: '#A7F3D0', 500: '#10B981', 600: '#059669', 700: '#047857' },
  snow: '#F8FAFC',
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
