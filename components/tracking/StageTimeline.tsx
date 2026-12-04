import { View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { TRACK_STAGES } from '@/data/wateenData';

/** شريط المراحل الست من التأكيد حتى جاهزية التقرير */
export function StageTimeline({ stage }: { stage: number }) {
  return (
    <View>
      {TRACK_STAGES.map((s, i) => {
        const done = i < stage;
        const current = i === stage;
        const last = i === TRACK_STAGES.length - 1;
        return (
          <View
            key={s.title}
            className="flex-row gap-3"
            accessible
            accessibilityLabel={`${s.title}، ${done ? 'مكتملة' : current ? 'المرحلة الحالية' : 'قادمة'}`}
          >
            <View className="items-center">
              <View
                className={`h-9 w-9 items-center justify-center rounded-full ${
                  done ? 'bg-mint-500' : current ? 'bg-navy-900' : 'border border-slate-200 bg-white'
                }`}
              >
                <Icon name={done ? 'check' : s.icon} size={16} color={done || current ? colors.white : colors.slate[400]} strokeWidth={done ? 3 : 1.9} />
              </View>
              {!last && <View className={`w-0.5 flex-1 ${done ? 'bg-mint-500' : 'bg-slate-200'}`} style={{ minHeight: 18 }} />}
            </View>
            <View className={`flex-1 ${last ? '' : 'pb-4'}`}>
              <View className="flex-row items-center gap-2">
                <Text weight={current ? 'bold' : 'semibold'} className={`text-sm ${done || current ? 'text-navy-900' : 'text-slate-400'}`}>
                  {s.title}
                </Text>
                {current && (
                  <View className="rounded-full bg-mint-50 px-2 py-0.5">
                    <Text weight="semibold" className="text-[10px] text-mint-700">
                      الآن
                    </Text>
                  </View>
                )}
              </View>
              <Text className={`mt-0.5 text-xs ${done || current ? 'text-slate-500' : 'text-slate-400'}`}>{s.desc}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
