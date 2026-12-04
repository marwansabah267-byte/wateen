import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { colors, shadows } from '@/constants/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type ToastType = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

const useToastStore = create<{ items: ToastItem[]; push: (m: string, t: ToastType) => void; drop: (id: number) => void }>((set, get) => ({
  items: [],
  // إشعار واحد ظاهر في كل مرة: الأحدث يحل محل السابق حتى لا تتكدّس فوق الرأس
  push: (message, type) => set({ items: [{ id: Date.now() + Math.random(), message, type }] }),
  drop: (id) => set({ items: get().items.filter((t) => t.id !== id) }),
}));

/** إشعار مؤقت أعلى الشاشة (لا يغطي الأشرطة السفلية العائمة): toast('تمت الإضافة') */
export const toast = (message: string, type: ToastType = 'success') => useToastStore.getState().push(message, type);

const STYLE: Record<ToastType, { bg: string; icon: IconName }> = {
  success: { bg: colors.navy[900], icon: 'circle-check' },
  error: { bg: colors.red[600], icon: 'circle-alert' },
  info: { bg: colors.brand[700], icon: 'info' },
};

function ToastRow({ item }: { item: ToastItem }) {
  const drop = useToastStore((s) => s.drop);
  useEffect(() => {
    const t = setTimeout(() => drop(item.id), 3200);
    return () => clearTimeout(t);
  }, [item.id, drop]);
  const s = STYLE[item.type];
  return (
    <Animated.View entering={FadeInUp.duration(250)} exiting={FadeOutUp.duration(200)} accessibilityLiveRegion="polite" style={{ maxWidth: 420, alignSelf: 'stretch' }}>
      {/* التنسيق على View عادي: أصناف NativeWind لا تُطبَّق على Animated.View */}
      <View className="flex-row items-center gap-3 rounded-2xl px-4 py-3" style={[{ backgroundColor: s.bg }, shadows.lift]}>
        <Icon name={s.icon} size={18} color={colors.white} />
        <Text weight="medium" className="flex-1 text-sm text-white">
          {item.message}
        </Text>
      </View>
    </Animated.View>
  );
}

export function ToastHost() {
  const items = useToastStore((s) => s.items);
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" className="absolute inset-x-4 items-center gap-2" style={{ top: insets.top + 10 }}>
      {items.map((t) => (
        <ToastRow key={t.id} item={t} />
      ))}
    </View>
  );
}
