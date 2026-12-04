import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { colors } from '@/constants/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** عنصر قابل للطي (الأسئلة الشائعة، السياسات) */
export function Accordion({ title, icon, children, defaultOpen = false }: { title: string; icon?: IconName; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <View className={`overflow-hidden rounded-2xl border ${open ? 'border-mint-200 bg-white' : 'border-slate-100 bg-white'}`}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        className="flex-row items-center gap-3 p-4"
      >
        {icon && <Icon name={icon} size={18} color={colors.mint[600]} />}
        <Text weight="semibold" className="flex-1 text-[13px] leading-6">
          {title}
        </Text>
        <View className={`h-7 w-7 items-center justify-center rounded-full ${open ? 'bg-mint-500' : 'bg-slate-100'}`}>
          <Icon name={open ? 'minus' : 'plus'} size={14} color={open ? colors.white : colors.navy[800]} />
        </View>
      </Pressable>
      {open && (
        <Animated.View entering={FadeIn.duration(200)} className="px-4 pb-4">
          {children}
        </Animated.View>
      )}
    </View>
  );
}
