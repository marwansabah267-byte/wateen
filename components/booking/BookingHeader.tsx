import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { BOOKING_STEPS } from '@/data/wateenData';
import type { BookingStep } from '@/store/bookingStore';

/** رأس مسار الحجز: إغلاق، رقم الخطوة، وشريط التقدّم (الخطوات المكتملة قابلة للضغط) */
export function BookingHeader({ step, onClose, onStepPress }: { step: BookingStep; onClose: () => void; onStepPress: (s: BookingStep) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="border-b border-slate-100 bg-white px-4 pb-3" style={{ paddingTop: insets.top + 8 }}>
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Text className="text-xs text-slate-500">
            الخطوة {step} من {BOOKING_STEPS.length}
          </Text>
          <Text weight="bold" className="text-lg" accessibilityRole="header">
            {BOOKING_STEPS[step - 1]}
          </Text>
        </View>
        <IconButton icon="x" label="إغلاق الحجز" onPress={onClose} />
      </View>
      <View className="mt-3 flex-row gap-1.5" accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: 5, now: step }}>
        {BOOKING_STEPS.map((label, i) => {
          const s = (i + 1) as BookingStep;
          const done = s < step;
          const current = s === step;
          return (
            <Pressable
              key={label}
              disabled={!done}
              onPress={() => onStepPress(s)}
              accessibilityRole="button"
              accessibilityLabel={`${done ? 'العودة إلى' : ''} ${label}`}
              accessibilityState={{ disabled: !done, selected: current }}
              className="flex-1 gap-1.5"
              hitSlop={{ top: 8, bottom: 8 }}
            >
              <View className={`h-1.5 rounded-full ${done ? 'bg-mint-500' : current ? 'bg-navy-900' : 'bg-slate-200'}`} />
              <Text
                numberOfLines={1}
                weight={current ? 'semibold' : 'regular'}
                className={`text-center text-[10px] ${current ? 'text-navy-900' : done ? 'text-mint-700' : 'text-slate-400'}`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
