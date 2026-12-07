import type { ReactNode } from 'react';
import { useWindowDimensions, View, type ViewProps } from 'react-native';
import { router, type Href } from 'expo-router';
import { Text } from '@/components/ui/Text';

/** عرض الشاشة: واسع (حاسوب)، متوسط (لوحي)، ضيق (جوال) */
export function useBreakpoint() {
  const { width } = useWindowDimensions();
  return { width, wide: width >= 1000, medium: width >= 680, narrow: width < 680 };
}

export const go = (path: string) => router.push(path as Href);

/** حاوية بعرض أقصى ومحاذاة وسطية كما في المواقع */
export function Container({ children, className = '', ...rest }: ViewProps & { className?: string; children: ReactNode }) {
  return (
    <View className={`w-full self-center px-5 ${className}`} style={{ maxWidth: 1180 }} {...rest}>
      {children}
    </View>
  );
}

export function SectionTitle({ eyebrow, title, subtitle, center = true, dark }: { eyebrow?: string; title: string; subtitle?: string; center?: boolean; dark?: boolean }) {
  const align = center ? 'items-center' : 'items-start';
  return (
    <View className={`${align} gap-2`}>
      {eyebrow && (
        <View className={`rounded-full px-3 py-1 ${dark ? 'bg-white/10' : 'bg-mint-50'}`}>
          <Text weight="semibold" className={`text-xs ${dark ? 'text-mint-200' : 'text-mint-700'}`}>
            {eyebrow}
          </Text>
        </View>
      )}
      <Text weight="bold" className={`text-[26px] leading-[40px] ${center ? 'text-center' : ''} ${dark ? 'text-white' : 'text-navy-900'}`}>
        {title}
      </Text>
      {subtitle && (
        <Text className={`max-w-[640px] text-[15px] leading-7 ${center ? 'text-center' : ''} ${dark ? 'text-slate-300' : 'text-slate-500'}`}>{subtitle}</Text>
      )}
    </View>
  );
}

/** شبكة متجاوبة: عدد الأعمدة حسب عرض الشاشة */
export function Grid({ children, cols, gap = 16 }: { children: ReactNode[]; cols: number; gap?: number }) {
  const rows: ReactNode[][] = [];
  children.forEach((c, i) => {
    if (i % cols === 0) rows.push([]);
    rows[rows.length - 1].push(c);
  });
  return (
    <View style={{ gap }}>
      {rows.map((r, i) => (
        <View key={i} className="flex-row" style={{ gap }}>
          {r.map((c, j) => (
            <View key={j} style={{ flex: 1, minWidth: 0 }}>
              {c}
            </View>
          ))}
          {Array.from({ length: cols - r.length }).map((_, k) => (
            <View key={`pad${k}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}
