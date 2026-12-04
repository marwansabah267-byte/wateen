import { Text as RNText, type TextProps } from 'react-native';
import { fonts, type FontWeight } from '@/constants/theme';

export interface AppTextProps extends TextProps {
  className?: string;
  /** وزن خط IBM Plex Sans Arabic (300–700) */
  weight?: FontWeight;
}

/**
 * نص التطبيق الأساسي بخط IBM Plex Sans Arabic.
 * نستخدم عائلة الخط المناسبة لكل وزن بدلاً من fontWeight حتى لا يُركَّب الخط عريضاً صناعياً على أندرويد.
 */
const HAS_COLOR = /(^|\s)text-(navy|brand|mint|slate|white|black|amber|red|snow|emerald|teal|transparent)\b/;

export function Text({ weight = 'regular', className = '', style, ...rest }: AppTextProps) {
  // اللون الافتراضي navy-900 فقط إذا لم يُحدَّد لون آخر (لتجنّب تعارض ترتيب الأصناف)
  const cls = HAS_COLOR.test(className) ? className : `text-navy-900 ${className}`;
  return (
    <RNText
      className={cls}
      style={[{ fontFamily: fonts[weight] }, style]}
      {...rest}
    />
  );
}

const LRI = '⁦';
const PDI = '⁩';

/**
 * يعزل نصاً من اليسار لليمين (أرقام الجوال، الوحدات الطبية، الأرقام المرجعية، المبالغ)
 * داخل سياق عربي باستخدام محارف العزل الثنائي الاتجاه — تعمل على iOS وأندرويد والويب.
 */
export const ltr = (s: string | number) => `${LRI}${s}${PDI}`;

/** مكوّن نص LTR معزول (مثل dir="ltr" في الويب). */
export function Ltr({ children, ...rest }: AppTextProps & { children: string | number }) {
  return <Text {...rest}>{ltr(children)}</Text>;
}
