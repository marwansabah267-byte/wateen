import type { ReactNode } from 'react';
import { Platform, Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors, fonts } from '@/constants/theme';

const WEB_NO_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

/** رسالة خطأ عربية تحت الحقل */
export function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <View className="mt-1.5 flex-row items-center gap-1.5" accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Icon name="circle-alert" size={14} color={colors.red[600]} />
      <Text weight="medium" className="flex-1 text-xs text-red-600">
        {msg}
      </Text>
    </View>
  );
}

export function Field({
  label,
  optional,
  hint,
  error,
  children,
}: {
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-1.5">
      <Text weight="semibold" className="text-[13px] text-navy-800">
        {label}
        {optional ? <Text className="text-xs text-slate-400"> (اختياري)</Text> : <Text className="text-xs text-red-500"> *</Text>}
      </Text>
      {children}
      {error ? <FieldError msg={error} /> : hint ? <Text className="text-[11px] text-slate-500">{hint}</Text> : null}
    </View>
  );
}

export interface InputProps extends TextInputProps {
  error?: boolean;
  icon?: IconName;
  /** حقل أرقام/لاتيني: محاذاة واتجاه من اليسار لليمين */
  ltrInput?: boolean;
  className?: string;
}

export function Input({ error, icon, ltrInput, multiline, style, className = '', ...rest }: InputProps) {
  return (
    <View
      className={`flex-row items-center gap-2 rounded-2xl border bg-white px-3.5 ${
        error ? 'border-red-500 bg-red-50' : 'border-slate-200'
      } ${multiline ? 'items-start py-2.5' : ''} ${className}`}
    >
      {icon && <Icon name={icon} size={18} color={error ? colors.red[500] : colors.slate[400]} style={multiline ? { marginTop: 2 } : undefined} />}
      <TextInput
        placeholderTextColor={colors.slate[400]}
        multiline={multiline}
        className={`flex-1 text-[15px] text-navy-900 ${multiline ? 'min-h-[72px]' : 'h-12'}`}
        style={[
          { fontFamily: fonts.regular },
          ltrInput ? { writingDirection: 'ltr', textAlign: 'right' } : null,
          multiline ? { textAlignVertical: 'top' } : null,
          WEB_NO_OUTLINE,
          style,
        ]}
        {...rest}
      />
    </View>
  );
}

/** بطاقة اختيار (راديو) بأيقونة وعنوان ووصف */
export function OptionCard({
  active,
  icon,
  title,
  desc,
  trailing,
  onPress,
  disabled,
  error,
  compact,
}: {
  active: boolean;
  icon?: IconName;
  title: string;
  desc?: string;
  trailing?: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  error?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: active, disabled }}
      accessibilityLabel={desc ? `${title}، ${desc}` : title}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-2xl border-2 ${compact ? 'p-3' : 'p-4'} ${
        active ? 'border-mint-500 bg-mint-50' : error ? 'border-red-200 bg-white' : 'border-slate-200 bg-white'
      } ${disabled ? 'opacity-50' : ''}`}
    >
      {icon && (
        <View className={`h-10 w-10 items-center justify-center rounded-xl ${active ? 'bg-mint-500' : 'bg-slate-100'}`}>
          <Icon name={icon} size={20} color={active ? colors.white : colors.navy[800]} />
        </View>
      )}
      <View className="flex-1">
        <Text weight="semibold" className="text-sm">
          {title}
        </Text>
        {desc ? <Text className="mt-0.5 text-xs text-slate-500">{desc}</Text> : null}
      </View>
      {trailing}
      <View className={`h-5 w-5 items-center justify-center rounded-full border-2 ${active ? 'border-mint-500 bg-mint-500' : 'border-slate-300'}`}>
        {active && <Icon name="check" size={12} color={colors.white} strokeWidth={3} />}
      </View>
    </Pressable>
  );
}

/** مربع موافقة */
export function CheckRow({
  checked,
  onToggle,
  children,
  error,
}: {
  checked: boolean;
  onToggle: () => void;
  children: ReactNode;
  error?: string;
}) {
  return (
    <View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={onToggle}
        className={`flex-row items-start gap-3 rounded-2xl border p-3.5 ${
          error ? 'border-red-300 bg-red-50' : checked ? 'border-mint-200 bg-mint-50' : 'border-slate-200 bg-white'
        }`}
      >
        <View
          className={`mt-0.5 h-5 w-5 items-center justify-center rounded-md border-2 ${
            checked ? 'border-mint-500 bg-mint-500' : error ? 'border-red-500' : 'border-slate-300'
          }`}
        >
          {checked && <Icon name="check" size={12} color={colors.white} strokeWidth={3} />}
        </View>
        <View className="flex-1">{children}</View>
      </Pressable>
      <FieldError msg={error} />
    </View>
  );
}

/** مفتاح ثنائي/متعدد القيم */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string; icon?: IconName }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View className="flex-row gap-1 rounded-2xl bg-slate-100 p-1" accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.id)}
            className={`h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl ${active ? 'bg-white' : ''}`}
            style={active ? { shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 } : undefined}
          >
            {o.icon && <Icon name={o.icon} size={16} color={active ? colors.navy[900] : colors.slate[500]} />}
            <Text weight={active ? 'semibold' : 'medium'} className={`text-[13px] ${active ? 'text-navy-900' : 'text-slate-500'}`}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** عنوان الخطوة */
export function StepTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View className="mb-1">
      <Text weight="bold" className="text-xl">
        {title}
      </Text>
      {subtitle ? <Text className="mt-1 text-[13px] leading-6 text-slate-500">{subtitle}</Text> : null}
    </View>
  );
}

/** قسم داخل الخطوة */
export function Section({ title, icon, children, action }: { title: string; icon?: IconName; children: ReactNode; action?: ReactNode }) {
  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-2">
        {icon && <Icon name={icon} size={16} color={colors.mint[600]} />}
        <Text weight="bold" className="flex-1 text-[15px]">
          {title}
        </Text>
        {action}
      </View>
      {children}
    </View>
  );
}
