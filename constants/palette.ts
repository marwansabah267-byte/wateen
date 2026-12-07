/**
 * توليد درجات الألوان من الألوان الأساسية التي يختارها المدير، وتحويلها لمتغيرات CSS تستخدمها NativeWind.
 * ملف نقي (بدون React Native) حتى يُختبر في Node.
 */
export type Shades = Record<string, string>;

export const DEFAULT_PALETTE = {
  navy: { 950: '#050608', 900: '#0E1116', 800: '#1C2028', 700: '#3A404B' },
  brand: { 50: '#EAF4FB', 100: '#D3E8F6', 200: '#A9D1EE', 500: '#1E8BD0', 600: '#1167A8', 700: '#0A4F86' },
  mint: { 50: '#EEFBF3', 100: '#D6F5E2', 200: '#ADEBC6', 500: '#34C27A', 600: '#1FA463', 700: '#17804D' },
  snow: '#F6FAFD',
} as const;

/** مفاتيح المظهر في لوحة الإدارة ← اللون الأساسي لكل مجموعة */
export const THEME_DEFAULTS = {
  primary: DEFAULT_PALETTE.brand[600],
  secondary: DEFAULT_PALETTE.mint[500],
  dark: DEFAULT_PALETTE.navy[900],
  background: DEFAULT_PALETTE.snow,
};
export type ThemeKey = keyof typeof THEME_DEFAULTS;

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
export const isHex = (v: unknown): v is string => typeof v === 'string' && HEX.test(v.trim());

function rgb(hex: string): [number, number, number] {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
const toHex = (c: number[]) => `#${c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
/** مزج نحو الأبيض (t>0) أو الأسود (t<0) */
function mix(hex: string, t: number): string {
  const c = rgb(hex);
  const target = t >= 0 ? 255 : 0;
  const k = Math.abs(t);
  return toHex(c.map((x) => x + (target - x) * k));
}

const same = (a: string, b: string) => a.trim().toLowerCase().replace('#', '') === b.toLowerCase().replace('#', '');

export function buildPalette(theme: Partial<Record<string, unknown>> | undefined) {
  const pick = (k: ThemeKey) => (isHex(theme?.[k]) ? (theme![k] as string).trim() : THEME_DEFAULTS[k]);
  const p = pick('primary');
  const s = pick('secondary');
  const d = pick('dark');
  const bg = pick('background');
  const brand: Shades = same(p, THEME_DEFAULTS.primary)
    ? { ...DEFAULT_PALETTE.brand }
    : { 50: mix(p, 0.93), 100: mix(p, 0.85), 200: mix(p, 0.7), 500: mix(p, 0.15), 600: toHex(rgb(p)), 700: mix(p, -0.2) };
  const mint: Shades = same(s, THEME_DEFAULTS.secondary)
    ? { ...DEFAULT_PALETTE.mint }
    : { 50: mix(s, 0.92), 100: mix(s, 0.82), 200: mix(s, 0.64), 500: toHex(rgb(s)), 600: mix(s, -0.18), 700: mix(s, -0.32) };
  const navy: Shades = same(d, THEME_DEFAULTS.dark)
    ? { ...DEFAULT_PALETTE.navy }
    : { 950: mix(d, -0.3), 900: toHex(rgb(d)), 800: mix(d, 0.1), 700: mix(d, 0.2) };
  const snow = same(bg, THEME_DEFAULTS.background) ? DEFAULT_PALETTE.snow : toHex(rgb(bg));
  return { brand, mint, navy, snow };
}

export type Palette = ReturnType<typeof buildPalette>;

/** متغيرات CSS بصيغة "R G B" ليعمل معها معامل الشفافية (bg-mint-500/15) */
export function cssVars(p: Palette): Record<string, string> {
  const v: Record<string, string> = {};
  const ch = (hex: string) => rgb(hex).join(' ');
  for (const g of ['brand', 'mint', 'navy'] as const) for (const [k, hex] of Object.entries(p[g])) v[`--${g}-${k}`] = ch(hex);
  v['--snow'] = ch(p.snow);
  return v;
}
