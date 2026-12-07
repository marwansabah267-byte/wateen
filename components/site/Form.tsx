import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

export interface FieldProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  /** حقول لاتينية/رقمية (الهاتف، البريد، الروابط) تُكتب من اليسار */
  ltrInput?: boolean;
}

export function Field({ label, error, hint, optional, ltrInput, multiline, style, ...rest }: FieldProps) {
  return (
    <View className="gap-1.5">
      <Text weight="semibold" className="text-[14px] text-navy-900">
        {label}
        {optional ? <Text className="text-[12px] text-slate-400"> (اختياري)</Text> : null}
      </Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.slate[400]}
        multiline={multiline}
        className={`rounded-xl border bg-white px-4 text-[15px] text-navy-900 ${error ? 'border-red-500' : 'border-slate-200'}`}
        style={[
          { fontFamily: fonts.regular, minHeight: multiline ? 110 : 50, paddingVertical: multiline ? 12 : 0, textAlignVertical: multiline ? 'top' : 'center' },
          ltrInput ? { textAlign: 'left', writingDirection: 'ltr' } : { textAlign: 'right' },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <View className="flex-row items-center gap-1">
          <Icon name="circle-alert" size={14} color={colors.red[600]} />
          <Text className="text-[12px] text-red-600">{error}</Text>
        </View>
      ) : hint ? (
        <Text className="text-[12px] text-slate-500">{hint}</Text>
      ) : null}
    </View>
  );
}

/** اختيار من خيارات (واحد أو متعدد) على شكل أزرار */
export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
  multi,
  error,
  optional,
}: {
  label?: string;
  options: readonly T[] | { value: T; label: string }[];
  value: T | T[] | null;
  onChange: (v: T) => void;
  multi?: boolean;
  error?: string;
  optional?: boolean;
}) {
  const list = (options as readonly (T | { value: T; label: string })[]).map((o) => (typeof o === 'string' ? { value: o as T, label: o as string } : o));
  const isOn = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <View className="gap-1.5">
      {label && (
        <Text weight="semibold" className="text-[14px] text-navy-900">
          {label}
          {optional ? <Text className="text-[12px] text-slate-400"> (اختياري)</Text> : null}
        </Text>
      )}
      <View className="flex-row flex-wrap gap-2" accessibilityRole={multi ? undefined : 'radiogroup'}>
        {list.map((o) => {
          const on = isOn(o.value);
          return (
            <Pressable
              key={o.value}
              onPress={() => onChange(o.value)}
              accessibilityRole={multi ? 'checkbox' : 'radio'}
              accessibilityState={multi ? { checked: on } : { selected: on }}
              className={`flex-row items-center gap-1.5 rounded-xl border px-3.5 py-2.5 ${on ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white'}`}
            >
              {on && <Icon name="check" size={14} color={colors.brand[600]} />}
              <Text weight={on ? 'semibold' : 'regular'} className={`text-[14px] ${on ? 'text-brand-700' : 'text-navy-800'}`}>
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text className="text-[12px] text-red-600">{error}</Text> : null}
    </View>
  );
}

export function Checkbox({ checked, onChange, children, error }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; error?: string }) {
  return (
    <View className="gap-1">
      <Pressable onPress={() => onChange(!checked)} accessibilityRole="checkbox" accessibilityState={{ checked }} className="flex-row items-start gap-3">
        <View className={`mt-0.5 h-5 w-5 items-center justify-center rounded-md border ${checked ? 'border-brand-600 bg-brand-600' : error ? 'border-red-500' : 'border-slate-300 bg-white'}`}>
          {checked && <Icon name="check" size={14} color={colors.white} />}
        </View>
        <View className="flex-1">{children}</View>
      </Pressable>
      {error ? <Text className="text-[12px] text-red-600">{error}</Text> : null}
    </View>
  );
}

/** بطاقة بيضاء بحدود ناعمة لتجميع حقول النماذج */
export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <View className={`rounded-3xl border border-slate-100 bg-white p-5 ${className}`}>{children}</View>;
}
