import { ActivityIndicator, Pressable, View, type PressableProps } from 'react-native';
import { colors } from '@/constants/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'primary' | 'brand' | 'mint' | 'light' | 'glass' | 'outline' | 'ghost' | 'soft';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, { box: string; text: string; icon: string }> = {
  primary: { box: 'bg-navy-900', text: 'text-white', icon: colors.white },
  brand: { box: 'bg-brand-600', text: 'text-white', icon: colors.white },
  mint: { box: 'bg-mint-600', text: 'text-white', icon: colors.white },
  light: { box: 'bg-white', text: 'text-brand-700', icon: colors.brand[700] },
  glass: { box: 'border border-white/40 bg-white/10', text: 'text-white', icon: colors.white },
  outline: { box: 'border border-slate-200 bg-white', text: 'text-navy-900', icon: colors.navy[900] },
  ghost: { box: 'bg-transparent', text: 'text-navy-900', icon: colors.navy[900] },
  soft: { box: 'bg-mint-50', text: 'text-mint-700', icon: colors.mint[700] },
};

const SIZES: Record<Size, { box: string; text: string; icon: number }> = {
  sm: { box: 'h-10 px-3.5 rounded-xl gap-1.5', text: 'text-sm', icon: 16 },
  md: { box: 'h-12 px-5 rounded-xl gap-2', text: 'text-[15px]', icon: 18 },
  lg: { box: 'h-14 px-6 rounded-2xl gap-2', text: 'text-base', icon: 20 },
};

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  /** أيقونة بعد النص (مثل سهم التقدم) */
  trailingIcon?: IconName;
  loading?: boolean;
  block?: boolean;
  className?: string;
}

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  trailingIcon,
  loading,
  block,
  disabled,
  className = '',
  ...rest
}: ButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      className={`flex-row items-center justify-center ${s.box} ${off ? 'bg-slate-200' : v.box} ${block ? 'self-stretch' : ''} ${className}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'light' ? colors.navy[900] : colors.white} />
      ) : (
        <View className="flex-row items-center gap-2">
          {icon && <Icon name={icon} size={s.icon} color={off ? colors.slate[400] : v.icon} />}
          <Text weight="semibold" className={`${s.text} ${off ? 'text-slate-400' : v.text}`}>
            {label}
          </Text>
          {trailingIcon && <Icon name={trailingIcon} size={s.icon} color={off ? colors.slate[400] : v.icon} />}
        </View>
      )}
    </Pressable>
  );
}

/** زر أيقونة مربع */
export function IconButton({
  icon,
  label,
  onPress,
  variant = 'outline',
  size = 40,
}: {
  icon: IconName;
  label: string;
  onPress?: () => void;
  variant?: 'outline' | 'dark' | 'glass';
  size?: number;
}) {
  const box = variant === 'dark' ? 'bg-navy-900' : variant === 'glass' ? 'bg-white/10' : 'border border-slate-300 bg-white';
  const color = variant === 'outline' ? colors.navy[900] : colors.white;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      className={`items-center justify-center rounded-xl ${box}`}
      style={({ pressed }) => ({ width: size, height: size, opacity: pressed ? 0.8 : 1 })}
    >
      <Icon name={icon} size={Math.round(size * 0.48)} color={color} />
    </Pressable>
  );
}
